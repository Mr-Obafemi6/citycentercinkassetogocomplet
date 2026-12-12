import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import NoIndex from '../components/NoIndex';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { session, signIn, configured } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const from = location.state?.from?.pathname || '/admin';

  if (session) return <Navigate to={from} replace />;

  const onSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      await signIn(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      const message = String(err?.message || '');
      setError(
        /invalid login credentials/i.test(message)
          ? 'E-mail ou mot de passe incorrect.'
          : message || 'Connexion impossible. Réessayez.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-page">
      <NoIndex />
      <div className="login-card">
        <div className="login-logo">
          <img src="/img/logo.png" alt="Logo City Center Hôtel" />
          <div>
            <strong>City Center</strong>
            <small>Espace administrateur</small>
          </div>
        </div>

        <h1>Connexion</h1>
        <p className="lead">Accédez à la gestion du site, des chambres et des réservations.</p>

        {!configured ? (
          <div className="login-note">
            <strong>Supabase n'est pas encore configuré.</strong>
            <br />
            Ajoutez <code>VITE_SUPABASE_URL</code> et <code>VITE_SUPABASE_ANON_KEY</code> dans le
            fichier <code>.env.local</code>, puis redémarrez le serveur. Voir le fichier{' '}
            <code>README.md</code> pour la procédure complète.
          </div>
        ) : (
          <form onSubmit={onSubmit} noValidate>
            <div className="mb-3">
              <label htmlFor="loginEmail" className="form-label">
                Adresse e-mail
              </label>
              <input
                id="loginEmail"
                type="email"
                className="form-control"
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="loginPassword" className="form-label">
                Mot de passe
              </label>
              <div className="input-group">
                <input
                  id="loginPassword"
                  type={showPassword ? 'text' : 'password'}
                  className="form-control"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                >
                  <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true" />
                </button>
              </div>
            </div>

            {error && (
              <div className="alert alert-danger py-2 small" role="alert">
                {error}
              </div>
            )}

            <button className="btn btn-cch w-100" type="submit" disabled={busy}>
              {busy ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                  Connexion…
                </>
              ) : (
                <>
                  <i className="bi bi-box-arrow-in-right me-2" aria-hidden="true" />
                  Se connecter
                </>
              )}
            </button>
          </form>
        )}

        <Link className="login-back" to="/">
          <i className="bi bi-arrow-left me-1" aria-hidden="true" /> Retour au site
        </Link>
      </div>
    </div>
  );
}
