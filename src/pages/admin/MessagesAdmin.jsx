import { useEffect, useMemo, useState } from 'react';
import Modal from 'react-bootstrap/Modal';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { AdminError, EmptyState, SetupNotice, formatDate } from '../../components/admin/ui';

const STATUS = {
  nouveau: { label: 'Nouveau', className: 'bg-danger' },
  lu: { label: 'Lu', className: 'bg-warning text-dark' },
  traite: { label: 'Traité', className: 'bg-success' },
  archive: { label: 'Archivé', className: 'bg-secondary' },
};

const SUBJECTS = {
  Réservation: 'Réservation',
  'Question générale': 'Question générale',
  'Événement ou séminaire': 'Événement ou séminaire',
  Autre: 'Autre',
};

export default function MessagesAdmin() {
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
      .from('contact_messages')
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
    () => (filter ? rows.filter((row) => (row.status || 'nouveau') === filter) : rows),
    [rows, filter]
  );

  const unread = rows.filter((row) => (row.status || 'nouveau') === 'nouveau').length;

  const setStatus = async (row, status) => {
    const { error: patchError } = await supabase
      .from('contact_messages')
      .update({ status })
      .eq('id', row.id);
    if (patchError) {
      setError(patchError.message);
      return;
    }
    setSelected((current) => (current && current.id === row.id ? { ...current, status } : current));
    await load();
  };

  const open = (row) => {
    setSelected(row);
    if ((row.status || 'nouveau') === 'nouveau') setStatus(row, 'lu');
  };

  const remove = async (row) => {
    if (!window.confirm(`Supprimer définitivement le message de ${row.name} ?`)) return;
    const { error: deleteError } = await supabase.from('contact_messages').delete().eq('id', row.id);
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
            <h2 className="mb-0">Boîte de réception</h2>
            <p className="sub mb-0">
              {rows.length} message(s) · {unread} non lu(s).
            </p>
          </div>
          <select
            className="form-select"
            style={{ maxWidth: 220 }}
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="">Tous les messages</option>
            <option value="nouveau">Nouveaux</option>
            <option value="lu">Lus</option>
            <option value="traite">Traités</option>
            <option value="archive">Archivés</option>
          </select>
        </div>

        {loading ? (
          <div className="text-center py-4">
            <div className="spinner-border text-danger" role="status" aria-label="Chargement" />
          </div>
        ) : visible.length === 0 ? (
          <EmptyState icon="bi-envelope-open" title="Aucun message">
            Les messages envoyés depuis le formulaire de contact apparaîtront ici.
          </EmptyState>
        ) : (
          <div className="table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Expéditeur</th>
                  <th>Sujet</th>
                  <th>Statut</th>
                  <th>Reçu</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((row) => {
                  const status = STATUS[row.status] || STATUS.nouveau;
                  return (
                    <tr key={row.id} className={!row.status || row.status === 'nouveau' ? 'fw-semibold' : ''}>
                      <td>
                        {row.name}
                        <div className="small text-muted fw-normal">{row.email}</div>
                      </td>
                      <td>{SUBJECTS[row.subject] || row.subject || '—'}</td>
                      <td>
                        <span className={`badge ${status.className}`}>{status.label}</span>
                      </td>
                      <td className="small text-muted">{formatDate(row.created_at)}</td>
                      <td>
                        <div className="actions">
                          <button type="button" className="btn btn-sm btn-outline-dark" onClick={() => open(row)}>
                            <i className="bi bi-eye" aria-hidden="true" /> Lire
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
            {selected?.name}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selected && (
            <>
              <dl className="row mb-3 small">
                <dt className="col-sm-3">E-mail</dt>
                <dd className="col-sm-9">
                  <a href={`mailto:${selected.email}`}>{selected.email}</a>
                </dd>
                <dt className="col-sm-3">Téléphone</dt>
                <dd className="col-sm-9">{selected.phone || '—'}</dd>
                <dt className="col-sm-3">Sujet</dt>
                <dd className="col-sm-9">{SUBJECTS[selected.subject] || selected.subject || '—'}</dd>
                <dt className="col-sm-3">Reçu le</dt>
                <dd className="col-sm-9">{formatDate(selected.created_at)}</dd>
                <dt className="col-sm-3">Langue</dt>
                <dd className="col-sm-9">{selected.lang === 'en' ? 'Anglais' : 'Français'}</dd>
              </dl>
              <div className="border rounded p-3 bg-light" style={{ whiteSpace: 'pre-wrap' }}>
                {selected.message}
              </div>
            </>
          )}
        </Modal.Body>
        <Modal.Footer className="justify-content-between">
          <div className="actions">
            <button type="button" className="btn btn-sm btn-outline-success" onClick={() => setStatus(selected, 'traite')}>
              <i className="bi bi-check2" aria-hidden="true" /> Marquer traité
            </button>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setStatus(selected, 'archive')}>
              <i className="bi bi-archive" aria-hidden="true" /> Archiver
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
