import { useEffect, useMemo, useState } from 'react';
import { useContent } from '../../context/ContentContext';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { AdminError, EmptyState, SetupNotice } from '../../components/admin/ui';

const EMPTY = {
  id: null,
  src: '',
  thumb: '',
  category_fr: '',
  category_en: '',
  caption_fr: '',
  caption_en: '',
  sort_order: 0,
};

export default function GalleryAdmin() {
  const { refresh } = useContent();
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({ ...EMPTY });
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [filter, setFilter] = useState('');

  const load = async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    const { data, error: queryError } = await supabase
      .from('gallery_items')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });
    if (queryError) setError(queryError.message);
    else setRows(data || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const categories = useMemo(
    () => [...new Set(rows.map((row) => row.category_fr).filter(Boolean))],
    [rows]
  );

  const visible = filter ? rows.filter((row) => row.category_fr === filter) : rows;

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const reset = () => setForm({ ...EMPTY });

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');

    const payload = {
      src: form.src.trim(),
      thumb: form.thumb.trim() || form.src.trim(),
      category_fr: form.category_fr.trim() || 'Galerie',
      category_en: form.category_en.trim() || null,
      caption_fr: form.caption_fr.trim() || null,
      caption_en: form.caption_en.trim() || null,
      sort_order: Number(form.sort_order) || 0,
    };

    const query = form.id
      ? supabase.from('gallery_items').update(payload).eq('id', form.id)
      : supabase.from('gallery_items').insert(payload);

    const { error: saveError } = await query;
    setSaving(false);

    if (saveError) {
      setError(saveError.message);
      return;
    }

    reset();
    await load();
    refresh();
  };

  const edit = (row) =>
    setForm({
      id: row.id,
      src: row.src || '',
      thumb: row.thumb || '',
      category_fr: row.category_fr || '',
      category_en: row.category_en || '',
      caption_fr: row.caption_fr || '',
      caption_en: row.caption_en || '',
      sort_order: row.sort_order || 0,
    });

  const remove = async (row) => {
    if (!window.confirm('Supprimer définitivement cette photo de la galerie ?')) return;
    const { error: deleteError } = await supabase.from('gallery_items').delete().eq('id', row.id);
    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    await load();
    refresh();
  };

  const upload = async (files) => {
    if (!files?.length) return;
    setUploading(true);
    setError('');

    for (const file of files) {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
      const path = `gallery/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName}`;
      const { error: uploadError } = await supabase.storage.from('media').upload(path, file, {
        cacheControl: '31536000',
        upsert: false,
      });

      if (uploadError) {
        setError(`Téléversement impossible : ${uploadError.message}`);
        break;
      }

      const { data } = supabase.storage.from('media').getPublicUrl(path);

      const { error: insertError } = await supabase.from('gallery_items').insert({
        src: data.publicUrl,
        thumb: data.publicUrl,
        category_fr: form.category_fr.trim() || 'Galerie',
        category_en: form.category_en.trim() || null,
        caption_fr: form.caption_fr.trim() || null,
        caption_en: form.caption_en.trim() || null,
        sort_order: Number(form.sort_order) || 0,
      });

      if (insertError) {
        setError(insertError.message);
        break;
      }
    }

    setUploading(false);
    await load();
    refresh();
  };

  if (!isSupabaseConfigured) return <SetupNotice />;

  return (
    <>
      <AdminError message={error} onRetry={load} />

      <div className="admin-card mb-4">
        <h2>{form.id ? 'Modifier la photo' : 'Ajouter une photo'}</h2>
        <p className="sub">
          Téléversez une image ou indiquez son adresse. Les photos ajoutées apparaissent
          immédiatement dans la galerie publique.
        </p>

        <form className="row g-3" onSubmit={save}>
          <div className="col-md-6">
            <label className="form-label">Adresse de l'image *</label>
            <input
              className="form-control"
              value={form.src}
              onChange={(event) => update('src', event.target.value)}
              placeholder="/img/photos/1661.jpg ou https://…"
              required
            />
          </div>
          <div className="col-md-6">
            <label className="form-label">Miniature (facultatif)</label>
            <input
              className="form-control"
              value={form.thumb}
              onChange={(event) => update('thumb', event.target.value)}
              placeholder="Laissez vide pour utiliser l'image"
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">Catégorie (français) *</label>
            <input
              className="form-control"
              list="galleryCategories"
              value={form.category_fr}
              onChange={(event) => update('category_fr', event.target.value)}
              placeholder="Piscine & jardin"
              required
            />
            <datalist id="galleryCategories">
              {categories.map((category) => (
                <option key={category} value={category} />
              ))}
            </datalist>
          </div>
          <div className="col-md-6">
            <label className="form-label">Catégorie (anglais)</label>
            <input
              className="form-control"
              value={form.category_en}
              onChange={(event) => update('category_en', event.target.value)}
              placeholder="Pool & garden"
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">Légende (français)</label>
            <input
              className="form-control"
              value={form.caption_fr}
              onChange={(event) => update('caption_fr', event.target.value)}
              placeholder="La piscine"
            />
          </div>
          <div className="col-md-6">
            <label className="form-label">Légende (anglais)</label>
            <input
              className="form-control"
              value={form.caption_en}
              onChange={(event) => update('caption_en', event.target.value)}
              placeholder="The pool"
            />
          </div>

          <div className="col-md-3">
            <label className="form-label">Ordre</label>
            <input
              type="number"
              className="form-control"
              value={form.sort_order}
              onChange={(event) => update('sort_order', event.target.value)}
            />
          </div>

          <div className="col-md-9">
            <label className="form-label">Téléverser des images</label>
            <input
              type="file"
              accept="image/*"
              multiple
              className="form-control"
              onChange={(event) => {
                upload(event.target.files);
                event.target.value = '';
              }}
              disabled={uploading}
            />
            {uploading && <div className="form-text">Téléversement en cours…</div>}
          </div>

          <div className="col-12 d-flex gap-2">
            <button type="submit" className="btn btn-cch" disabled={saving || uploading || !form.src.trim()}>
              {saving ? 'Enregistrement…' : form.id ? 'Enregistrer les modifications' : 'Ajouter la photo'}
            </button>
            {form.id && (
              <button type="button" className="btn btn-outline-secondary" onClick={reset}>
                Annuler
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="admin-card">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <div>
            <h2 className="mb-0">Photos de la galerie</h2>
            <p className="sub mb-0">{rows.length} photo(s) au total.</p>
          </div>
          <select className="form-select" style={{ maxWidth: 260 }} value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="">Toutes les catégories</option>
            {categories.map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="text-center py-4">
            <div className="spinner-border text-danger" role="status" aria-label="Chargement" />
          </div>
        ) : visible.length === 0 ? (
          <EmptyState icon="bi-images" title="Aucune photo">
            Ajoutez votre première photo avec le formulaire ci-dessus.
          </EmptyState>
        ) : (
          <div className="admin-thumb-grid">
            {visible.map((row) => (
              <div className="thumb" key={row.id}>
                <img src={row.thumb || row.src} alt={row.caption_fr || row.category_fr || ''} loading="lazy" />
                <button type="button" onClick={() => remove(row)} title="Supprimer" aria-label="Supprimer">
                  <i className="bi bi-trash" aria-hidden="true" />
                </button>
                <span>{row.caption_fr || row.category_fr}</span>
              </div>
            ))}
          </div>
        )}

        {visible.length > 0 && (
          <div className="mt-3 small text-muted">
            Cliquez sur une photo pour la modifier :{' '}
            <div className="d-flex flex-wrap gap-2 mt-2">
              {visible.slice(0, 12).map((row) => (
                <button key={row.id} type="button" className="btn btn-sm btn-outline-secondary" onClick={() => edit(row)}>
                  {row.caption_fr || row.category_fr || 'Photo'}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
