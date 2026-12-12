import { useEffect, useState } from 'react';
import Modal from 'react-bootstrap/Modal';
import { useContent } from '../../context/ContentContext';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { AdminError, EmptyState, SetupNotice, formatMoney } from '../../components/admin/ui';

const EMPTY = {
  id: null,
  slug: '',
  name_fr: '',
  name_en: '',
  tag_fr: '',
  tag_en: '',
  type_fr: 'Chambre',
  type_en: '',
  guests: 2,
  price: 15000,
  eq_fr: '',
  eq_en: '',
  desc_fr: '',
  desc_en: '',
  photosText: '',
  featured: false,
  published: true,
  sort_order: 0,
};

const slugify = (value) =>
  String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export default function RoomsAdmin() {
  const { refresh } = useContent();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    const { data, error: queryError } = await supabase
      .from('rooms')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('name_fr', { ascending: true });
    if (queryError) setError(queryError.message);
    else setRows(data || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const openNew = () => setEditing({ ...EMPTY });
  const openEdit = (row) =>
    setEditing({
      ...EMPTY,
      ...row,
      photosText: Array.isArray(row.photos) ? row.photos.join('\n') : '',
    });

  const updateField = (field, value) => setEditing((current) => ({ ...current, [field]: value }));

  const save = async (event) => {
    event.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError('');

    const photos = editing.photosText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const payload = {
      slug: editing.slug?.trim() || slugify(editing.name_fr),
      name_fr: editing.name_fr.trim(),
      name_en: editing.name_en.trim() || null,
      tag_fr: editing.tag_fr.trim() || null,
      tag_en: editing.tag_en.trim() || null,
      type_fr: editing.type_fr.trim() || 'Chambre',
      type_en: editing.type_en.trim() || null,
      guests: Number(editing.guests) || 2,
      price: editing.price === '' ? null : Number(editing.price),
      eq_fr: editing.eq_fr.trim() || null,
      eq_en: editing.eq_en.trim() || null,
      desc_fr: editing.desc_fr.trim() || null,
      desc_en: editing.desc_en.trim() || null,
      photos,
      featured: Boolean(editing.featured),
      published: Boolean(editing.published),
      sort_order: Number(editing.sort_order) || 0,
    };

    const query = editing.id
      ? supabase.from('rooms').update(payload).eq('id', editing.id)
      : supabase.from('rooms').insert(payload);

    const { error: saveError } = await query;
    setSaving(false);

    if (saveError) {
      setError(saveError.message);
      return;
    }

    setEditing(null);
    await load();
    refresh();
  };

  const remove = async (row) => {
    if (!window.confirm(`Supprimer définitivement « ${row.name_fr} » ?`)) return;
    const { error: deleteError } = await supabase.from('rooms').delete().eq('id', row.id);
    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    await load();
    refresh();
  };

  const toggle = async (row, field) => {
    const { error: patchError } = await supabase
      .from('rooms')
      .update({ [field]: !row[field] })
      .eq('id', row.id);
    if (patchError) {
      setError(patchError.message);
      return;
    }
    await load();
    refresh();
  };

  const uploadPhotos = async (files) => {
    if (!files?.length) return;
    setUploading(true);
    setError('');
    const urls = [];

    for (const file of files) {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
      const path = `rooms/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName}`;
      const { error: uploadError } = await supabase.storage.from('media').upload(path, file, {
        cacheControl: '31536000',
        upsert: false,
      });

      if (uploadError) {
        setError(`Téléversement impossible : ${uploadError.message}`);
        break;
      }

      const { data } = supabase.storage.from('media').getPublicUrl(path);
      urls.push(data.publicUrl);
    }

    if (urls.length > 0) {
      setEditing((current) => ({
        ...current,
        photosText: [...current.photosText.split('\n').map((line) => line.trim()).filter(Boolean), ...urls].join('\n'),
      }));
    }
    setUploading(false);
  };

  if (!isSupabaseConfigured) return <SetupNotice />;

  return (
    <>
      <AdminError message={error} onRetry={load} />

      <div className="admin-card">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <div>
            <h2 className="mb-0">Liste des chambres</h2>
            <p className="sub mb-0">{rows.length} chambre(s) enregistrée(s).</p>
          </div>
          <button type="button" className="btn btn-cch" onClick={openNew}>
            <i className="bi bi-plus-lg me-1" aria-hidden="true" /> Nouvelle chambre
          </button>
        </div>

        {loading ? (
          <div className="text-center py-4">
            <div className="spinner-border text-danger" role="status" aria-label="Chargement" />
          </div>
        ) : rows.length === 0 ? (
          <EmptyState icon="bi-door-open" title="Aucune chambre">
            Ajoutez votre première chambre pour qu'elle apparaisse sur le site.
          </EmptyState>
        ) : (
          <div className="table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Photo</th>
                  <th>Nom</th>
                  <th>Type</th>
                  <th>Capacité</th>
                  <th>Prix / nuit</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td>
                      {row.photos?.[0] ? (
                        <img className="admin-thumb" src={row.photos[0]} alt="" />
                      ) : (
                        <span className="text-muted small">—</span>
                      )}
                    </td>
                    <td>
                      <strong>{row.name_fr}</strong>
                      {row.name_en && <div className="small text-muted">{row.name_en}</div>}
                      {row.featured && <span className="badge bg-warning text-dark mt-1">Accueil</span>}
                    </td>
                    <td>{row.type_fr || '—'}</td>
                    <td>{row.guests ?? '—'}</td>
                    <td>{formatMoney(row.price)}</td>
                    <td>
                      <span className={`badge ${row.published ? 'bg-success' : 'bg-secondary'}`}>
                        {row.published ? 'En ligne' : 'Masquée'}
                      </span>
                    </td>
                    <td>
                      <div className="actions">
                        <button type="button" className="btn btn-sm btn-outline-dark" onClick={() => openEdit(row)}>
                          <i className="bi bi-pencil" aria-hidden="true" /> Modifier
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary"
                          onClick={() => toggle(row, 'published')}
                          title={row.published ? 'Masquer du site' : 'Publier sur le site'}
                        >
                          <i className={`bi ${row.published ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary"
                          onClick={() => toggle(row, 'featured')}
                          title={row.featured ? "Ne plus afficher sur l'accueil" : "Afficher sur l'accueil"}
                        >
                          <i className={`bi ${row.featured ? 'bi-star-fill' : 'bi-star'}`} aria-hidden="true" />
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
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal show={editing != null} onHide={() => setEditing(null)} size="lg" centered scrollable>
        <form onSubmit={save}>
          <Modal.Header closeButton closeLabel="Fermer">
            <Modal.Title as="h3" className="modal-title">
              {editing?.id ? 'Modifier la chambre' : 'Nouvelle chambre'}
            </Modal.Title>
          </Modal.Header>

          <Modal.Body>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Nom (français) *</label>
                <input
                  className="form-control"
                  value={editing?.name_fr || ''}
                  onChange={(event) => updateField('name_fr', event.target.value)}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Nom (anglais)</label>
                <input
                  className="form-control"
                  value={editing?.name_en || ''}
                  onChange={(event) => updateField('name_en', event.target.value)}
                />
              </div>

              <div className="col-md-4">
                <label className="form-label">Badge (français)</label>
                <input
                  className="form-control"
                  value={editing?.tag_fr || ''}
                  onChange={(event) => updateField('tag_fr', event.target.value)}
                  placeholder="Beige, Climatiseur…"
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Type (français)</label>
                <input
                  className="form-control"
                  value={editing?.type_fr || ''}
                  onChange={(event) => updateField('type_fr', event.target.value)}
                  placeholder="Chambre"
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Capacité (personnes)</label>
                <input
                  type="number"
                  min="1"
                  className="form-control"
                  value={editing?.guests ?? 2}
                  onChange={(event) => updateField('guests', event.target.value)}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Prix par nuit (FCFA)</label>
                <input
                  type="number"
                  min="0"
                  step="500"
                  className="form-control"
                  value={editing?.price ?? ''}
                  onChange={(event) => updateField('price', event.target.value)}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Ordre d'affichage</label>
                <input
                  type="number"
                  className="form-control"
                  value={editing?.sort_order ?? 0}
                  onChange={(event) => updateField('sort_order', event.target.value)}
                />
              </div>

              <div className="col-12">
                <label className="form-label">Équipements (français)</label>
                <input
                  className="form-control"
                  value={editing?.eq_fr || ''}
                  onChange={(event) => updateField('eq_fr', event.target.value)}
                  placeholder="Grand lit · Télévision · Bureau"
                />
                <div className="form-text">Séparez les équipements par « · ».</div>
              </div>
              <div className="col-12">
                <label className="form-label">Équipements (anglais)</label>
                <input
                  className="form-control"
                  value={editing?.eq_en || ''}
                  onChange={(event) => updateField('eq_en', event.target.value)}
                  placeholder="King bed · TV · Desk"
                />
              </div>

              <div className="col-12">
                <label className="form-label">Description (français)</label>
                <textarea
                  className="form-control"
                  rows={3}
                  value={editing?.desc_fr || ''}
                  onChange={(event) => updateField('desc_fr', event.target.value)}
                />
              </div>
              <div className="col-12">
                <label className="form-label">Description (anglais)</label>
                <textarea
                  className="form-control"
                  rows={3}
                  value={editing?.desc_en || ''}
                  onChange={(event) => updateField('desc_en', event.target.value)}
                />
              </div>

              <div className="col-12">
                <label className="form-label">Photos (une adresse par ligne)</label>
                <textarea
                  className="form-control font-monospace"
                  rows={4}
                  value={editing?.photosText || ''}
                  onChange={(event) => updateField('photosText', event.target.value)}
                  placeholder="/img/photos/1753.jpg"
                />
                <div className="d-flex flex-wrap align-items-center gap-2 mt-2">
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="form-control form-control-sm"
                    style={{ maxWidth: 320 }}
                    onChange={(event) => {
                      uploadPhotos(event.target.files);
                      event.target.value = '';
                    }}
                    disabled={uploading}
                  />
                  {uploading && <span className="small text-muted">Téléversement…</span>}
                </div>
              </div>

              <div className="col-md-6">
                <div className="form-check form-switch mt-2">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="roomPublished"
                    checked={Boolean(editing?.published)}
                    onChange={(event) => updateField('published', event.target.checked)}
                  />
                  <label className="form-check-label" htmlFor="roomPublished">
                    Visible sur le site
                  </label>
                </div>
                <div className="form-check form-switch">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="roomFeatured"
                    checked={Boolean(editing?.featured)}
                    onChange={(event) => updateField('featured', event.target.checked)}
                  />
                  <label className="form-check-label" htmlFor="roomFeatured">
                    Mettre en avant sur l'accueil
                  </label>
                </div>
              </div>

              <div className="col-md-6">
                <label className="form-label">Identifiant URL (facultatif)</label>
                <input
                  className="form-control"
                  value={editing?.slug || ''}
                  onChange={(event) => updateField('slug', event.target.value)}
                  placeholder={slugify(editing?.name_fr) || 'chambre-beige'}
                />
              </div>
            </div>
          </Modal.Body>

          <Modal.Footer>
            <button type="button" className="btn btn-outline-secondary" onClick={() => setEditing(null)}>
              Annuler
            </button>
            <button type="submit" className="btn btn-cch" disabled={saving}>
              {saving ? 'Enregistrement…' : 'Enregistrer'}
            </button>
          </Modal.Footer>
        </form>
      </Modal>
    </>
  );
}
