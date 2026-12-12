import { NavLink, Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import NoIndex from '../NoIndex';
import { useAuth } from '../../context/AuthContext';

const LINKS = [
  { to: '/admin', end: true, icon: 'bi-speedometer2', label: 'Tableau de bord' },
  { to: '/admin/chambres', icon: 'bi-door-open', label: 'Chambres & prix' },
  { to: '/admin/galerie', icon: 'bi-images', label: 'Galerie photos' },
  { to: '/admin/messages', icon: 'bi-envelope', label: 'Messages' },
  { to: '/admin/reservations', icon: 'bi-calendar-check', label: 'Réservations' },
  { to: '/admin/parametres', icon: 'bi-gear', label: 'Paramètres' },
];

const TITLES = {
  '/admin': ['Tableau de bord', "Vue d'ensemble de votre site et des demandes récentes."],
  '/admin/chambres': ['Chambres & prix', 'Ajoutez, modifiez ou masquez les chambres du site.'],
  '/admin/galerie': ['Galerie photos', 'Gérez les photos affichées dans la galerie publique.'],
  '/admin/messages': ['Messages', 'Messages envoyés depuis le formulaire de contact.'],
  '/admin/reservations': ['Réservations', 'Demandes de réservation envoyées depuis le site.'],
  '/admin/parametres': ['Paramètres', 'Coordonnées, réseaux sociaux et carte du site.'],
};

export default function AdminLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [title, subtitle] = TITLES[pathname] || ['Administration', 'Gestion du site.'];

  const logout = async () => {
    await signOut();
    navigate('/connexion', { replace: true });
  };

  return (
    <div className="admin-shell">
      <NoIndex />
      <aside className="admin-sidebar">
        <Link className="admin-brand" to="/admin">
          <img src="/img/logo-clair.png" alt="City Center Hôtel" />
          <span>
            <strong>City Center</strong>
            <small>Administration</small>
          </span>
        </Link>

        <nav className="admin-nav" aria-label="Navigation administrateur">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => (isActive ? 'active' : undefined)}
            >
              <i className={`bi ${link.icon}`} aria-hidden="true" />
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <Link to="/" target="_blank" rel="noopener noreferrer">
            <i className="bi bi-box-arrow-up-right" aria-hidden="true" />
            <span>Voir le site</span>
          </Link>
          <button type="button" onClick={logout}>
            <i className="bi bi-box-arrow-left" aria-hidden="true" />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <div className="admin-topbar">
          <div>
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>
          <div className="admin-user" title={user?.email || ''}>
            <i className="bi bi-person-circle me-1" aria-hidden="true" />
            {user?.email || 'Administrateur'}
          </div>
        </div>

        <Outlet />
      </main>
    </div>
  );
}
