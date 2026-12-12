import { useEffect, useMemo, useState } from 'react';
import Modal from 'react-bootstrap/Modal';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { AdminError, EmptyState, SetupNotice, formatDate } from '../../components/admin/ui';

const STATUS = {
  nouvelle: { label: 'Nouvelle', className: 'bg-danger' },
  confirmee: { label: 'Confirmée', className: 'bg-success' },
  annulee: { label: 'Annulée', className: 'bg-secondary' },
};

const GOAL = {
  'Demande de réservation': 'Demande de réservation',
  'Demande depuis la chambre': 'Chambre',
  Autre: 'Autre',
};

const nights = (row) => {
  if (!row.check_in || !row.check_out) return null;
  const value = Math.round((new Date(row.check_out) - new Date(row.check_in)) / 864e5);
  return value > 0 ? value : null;
};

export default function ReservationsAdmin() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('');
  const [selected, setSelected] = useState(null);

  const load = async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    const { data, error: queryError } = await supabase
      .from('reservations')
      .select('*')
      .order('created_at', { ascending: false });
    if (queryError) setError(queryError.message);
    else setRows(data || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const visible = useMemo(
    () => (filter ? rows.filter((row) => (row.status || 'nouvelle') === filter) : rows),
    [rows, filter]
  );

  const pending = rows.filter((row) => (row.status || 'nouvelle') === 'nouvelle').length;

  const setStatus = async (row, status) => {
    const { error: patchError } = await supabase.from('reservations').update({ status }).eq('id', row.id);
    if (patchError) {
      setError(patchError.message);
      return;
    }
    setSelected((current) => (current && current.id === row.id ? { ...current, status } : current));
    await load();
  };

  const remove = async (row) => {
    if (!window.confirm(`Supprimer définitivement la demande de ${row.name || 'ce client'} ?`)) return;
    const { error: deleteError } = await supabase.from('reservations').delete().eq('id', row.id);
    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    if (selected?.id === row.id) setSelected(null);
    await load();
  };

  if (!isSupabaseConfigured) return <SetupNotice />;

  return (
    <>
      <AdminError message={error} onRetry={load} />

      <div className="admin-card">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <div>
            <h2 className="mb-0">Demandes de réservation</h2>
            <p className="sub mb-0">
              {rows.length} demande(s) · {pending} à traiter.
            </p>
          </div>
          <select
            className="form-select"
            style={{ maxWidth: 220 }}
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="">Toutes les demandes</option>
            <option value="nouvelle">Nouvelles</option>
            <option value="confirmee">Confirmées</option>
            <option value="annulee">Annulées</option>
          </select>
        </div>

        {loading ? (
          <div className="text-center py-4">
            <div className="spinner-border text-danger" role="status" aria-label="Chargement" />
          </div>
        ) : visible.length === 0 ? (
          <EmptyState icon="bi-calendar2-week" title="Aucune réservation">
            Les demandes envoyées depuis le formulaire de réservation apparaîtront ici.
          </EmptyState>
        ) : (
          <div className="table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Dates</th>
                  <th>Voyageurs</th>
                  <th>Statut</th>
                  <th>Reçu</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((row) => {
                  const status = STATUS[row.status] || STATUS.nouvelle;
                  const stay = nights(row);
                  return (
                    <tr key={row.id} className={!row.status || row.status === 'nouvelle' ? 'fw-semibold' : ''}>
                      <td>
                        {row.name || 'Client'}
                        {row.phone && <div className="small text-muted fw-normal">{row.phone}</div>}
                      </td>
                      <td>
                        {formatDate(row.check_in, false)} → {formatDate(row.check_out, false)}
                        {stay && <div className="small text-muted fw-normal">{stay} nuit(s)</div>}
                      </td>
                      <td>
                        {row.adults ?? 0} adulte(s)
                        {row.children ? `, ${row.children} enfant(s)` : ''}
                      </td>
                      <td>
                        <span className={`badge ${status.className}`}>{status.label}</span>
                      </td>
                      <td className="small text-muted">{formatDate(row.created_at)}</td>
                      <td>
                        <div className="actions">
                          <button type="button" className="btn btn-sm btn-outline-dark" onClick={() => setSelected(row)}>
                            <i className="bi bi-eye" aria-hidden="true" /> Voir
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => remove(row)}
                            title="Supprimer"
                          >
                            <i className="bi bi-trash" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal show={selected != null} onHide={() => setSelected(null)} size="lg" centered scrollable>
        <Modal.Header closeButton closeLabel="Fermer">
          <Modal.Title as="h3" className="modal-title">
            Réservation — {selected?.name || 'Client'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selected && (
            <>
              <dl className="row mb-3 small">
                <dt className="col-sm-4">Séjour</dt>
                <dd className="col-sm-8">
                  {formatDate(selected.check_in, false)} → {formatDate(selected.check_out, false)}
                  {nights(selected) ? ` (${nights(selected)} nuit(s))` : ''}
                </dd>
                <dt className="col-sm-4">Voyageurs</dt>
                <dd className="col-sm-8">
                  {selected.adults ?? 0} adulte(s)
                  {selected.children ? `, ${selected.children} enfant(s)` : ''}
                </dd>
                <dt className="col-sm-4">Chambre souhaitée</dt>
                <dd className="col-sm-8">{selected.room_name || '—'}</dd>
                <dt className="col-sm-4">Nom</dt>
                <dd className="col-sm-8">{selected.name || '—'}</dd>
                <dt className="col-sm-4">E-mail</dt>
                <dd className="col-sm-8">
                  {selected.email ? <a href={`mailto:${selected.email}`}>{selected.email}</a> : '—'}
                </dd>
                <dt className="col-sm-4">Téléphone</dt>
                <dd className="col-sm-8">{selected.phone || '—'}</dd>
                <dt className="col-sm-4">Reçue le</dt>
                <dd className="col-sm-8">{formatDate(selected.created_at)}</dd>
              </dl>
              {selected.message && (
                <div className="border rounded p-3 bg-light" style={{ whiteSpace: 'pre-wrap' }}>
                  {selected.message}
                </div>
              )}
            </>
          )}
        </Modal.Body>
        <Modal.Footer className="justify-content-between">
          <div className="actions">
            <button
              type="button"
              className="btn btn-sm btn-outline-success"
              onClick={() => setStatus(selected, 'confirmee')}
            >
              <i className="bi bi-check2" aria-hidden="true" /> Confirmer
            </button>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setStatus(selected, 'annulee')}>
              <i className="bi bi-x-lg" aria-hidden="true" /> Annuler
            </button>
            <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => remove(selected)}>
              <i className="bi bi-trash" aria-hidden="true" /> Supprimer
            </button>
          </div>
          <button type="button" className="btn btn-cch" onClick={() => setSelected(null)}>
            Fermer
          </button>
        </Modal.Footer>
      </Modal>
    </>
  );
}
