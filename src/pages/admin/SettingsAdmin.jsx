import { useEffect, useState } from 'react';
import { useContent } from '../../context/ContentContext';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { AdminError, SetupNotice } from '../../components/admin/ui';

const FIELDS = [
  { key: 'name', label: "Nom de l'établissement", type: 'text', col: 'col-md-6' },
  { key: 'email', label: 'E-mail de contact', type: 'email', col: 'col-md-6' },
  { key: 'phone', label: 'Téléphone affiché', type: 'text', col: 'col-md-6' },
  { key: 'whatsapp', label: 'Numéro WhatsApp', type: 'text', col: 'col-md-6' },
  {
    key: 'address',
    label: 'Adresse postale',
    type: 'text',
    col: 'col-12',
  },
  {
    key: 'instagram',
    label: 'Page Instagram (URL complète)',
    type: 'url',
    col: 'col-md-6',
  },
  {
    key: 'facebook',
    label: 'Page Facebook (URL complète)',
    type: 'url',
    col: 'col-md-6',
  },
  {
    key: 'mapsShort',
    label: 'Lien court Google Maps',
    type: 'url',
    col: 'col-md-6',
    hint: 'Utilisé par le bouton « Voir sur Google Maps ».',
  },
  {
    key: 'directions',
    label: 'Lien « Itinéraire »',
    type: 'url',
    col: 'col-md-6',
    hint: 'Lien Google Maps directions vers les coordonnées.',
  },
  {
    key: 'mapEmbed',
    label: 'Adresse de la carte intégrée (iframe)',
    type: 'text',
    col: 'col-12',
    hint: 'Adresse « output=embed » de Google Maps affichée sur les pages Contact et Emplacement.',
  },
];

export default function SettingsAdmin() {
  const { settings, refresh } = useContent();
  const [values, setValues] = useState({ ...settings });
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setValues((current) => ({ ...settings, ...current, ...settings }));
  }, [settings]);

  const load = async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    const { data, error: queryError } = await supabase.from('settings').select('*');
    if (queryError) {
      setError(queryError.message);
    } else if (data) {
      const stored = Object.fromEntries(data.map((row) => [row.key, row.value]));
      setValues((current) => ({ ...current, ...stored }));
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const update = (key, value) => {
    setSaved(false);
    setValues((current) => ({ ...current, [key]: value }));
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSaved(false);

    const rows = FIELDS.map((field) => ({
      key: field.key,
      value: String(values[field.key] ?? '').trim(),
    }));

    const { error: upsertError } = await supabase
      .from('settings')
      .upsert(rows, { onConflict: 'key' });

    setSaving(false);

    if (upsertError) {
      setError(upsertError.message);
      return;
    }

    setSaved(true);
    await refresh();
  };

  if (!isSupabaseConfigured) return <SetupNotice />;

  return (
    <>
      <AdminError message={error} onRetry={load} />

      {loading ? (
        <div className="admin-card text-center py-4">
          <div className="spinner-border text-danger" role="status" aria-label="Chargement" />
        </div>
      ) : (
        <form className="admin-card" onSubmit={save}>
          <h2>Coordonnées & réseaux sociaux</h2>
          <p className="sub">
            Ces informations sont utilisées dans le pied de page, la page Contact, la page
            Emplacement et les boutons WhatsApp du site.
          </p>

          <div className="row g-3">
            {FIELDS.map((field) => (
              <div className={field.col} key={field.key}>
                <label className="form-label" htmlFor={`set-${field.key}`}>
                  {field.label}
                </label>
                <input
                  id={`set-${field.key}`}
                  type={field.type}
                  className="form-control"
                  value={values[field.key] ?? ''}
                  onChange={(event) => update(field.key, event.target.value)}
                />
                {field.hint && <div className="form-text">{field.hint}</div>}
              </div>
            ))}
          </div>

          <div className="d-flex flex-wrap align-items-center gap-3 mt-4">
            <button type="submit" className="btn btn-cch" disabled={saving}>
              {saving ? 'Enregistrement…' : 'Enregistrer les paramètres'}
            </button>
            {saved && (
              <span className="text-success small">
                <i className="bi bi-check2-circle me-1" aria-hidden="true" />
                Paramètres enregistrés.
              </span>
            )}
          </div>
        </form>
      )}
    </>
  );
}
