export function SetupNotice() {
  return (
    <div className="admin-card">
      <h2>Configuration requise</h2>
      <p className="sub">
        L'espace administrateur a besoin d'une base de données Supabase pour fonctionner.
      </p>
      <ol className="mb-3">
        <li>
          Créez un projet gratuit sur <strong>supabase.com</strong>.
        </li>
        <li>
          Ouvrez <strong>SQL Editor</strong> et exécutez le contenu de{' '}
          <code>supabase/schema.sql</code>, puis <code>supabase/seed.sql</code>.
        </li>
        <li>
          Dans <strong>Project Settings → API</strong>, copiez l'URL du projet et la clé{' '}
          <code>anon public</code>.
        </li>
        <li>
          Ajoutez-les dans <code>.env.local</code> (et dans Vercel) sous les noms{' '}
          <code>VITE_SUPABASE_URL</code> et <code>VITE_SUPABASE_ANON_KEY</code>, puis redéployez.
        </li>
        <li>
          Créez votre compte administrateur dans <strong>Authentication → Users</strong>.
        </li>
      </ol>
      <p className="small text-muted mb-0">
        Le site public continue de fonctionner avec le contenu actuel en attendant la configuration.
      </p>
    </div>
  );
}

export function EmptyState({ icon = 'bi-inbox', title, children }) {
  return (
    <div className="admin-empty">
      <i className={`bi ${icon}`} aria-hidden="true" />
      <h3 className="h5">{title}</h3>
      {children && <p className="mb-0">{children}</p>}
    </div>
  );
}

export function AdminError({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="alert alert-danger d-flex flex-wrap justify-content-between align-items-center gap-2">
      <span>
        <i className="bi bi-exclamation-triangle me-2" aria-hidden="true" />
        {message}
      </span>
      {onRetry && (
        <button type="button" className="btn btn-sm btn-outline-danger" onClick={onRetry}>
          Réessayer
        </button>
      )}
    </div>
  );
}

export const formatDate = (value, withTime = true) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  });
};

export const formatMoney = (value) =>
  value == null || value === '' ? '—' : `${Number(value).toLocaleString('fr-FR')} FCFA`;
