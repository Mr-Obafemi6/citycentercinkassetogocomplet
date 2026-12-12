import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { NAV } from '../data/site';
import { useLang } from '../i18n/LanguageContext';

export default function Navbar({ inner = false }) {
  const { lang, setLang, t } = useLang();
  const [solid, setSolid] = useState(inner);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    if (inner) {
      setSolid(true);
      return undefined;
    }
    const onScroll = () => setSolid(window.scrollY > 60);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, [inner]);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <nav
      id="nav"
      className={`navbar navbar-expand-xl fixed-top navbar-dark${inner ? ' inner' : ''}${solid ? ' solid' : ''}`}
    >
      <div className="container">
        <Link className="navbar-brand logo" to="/" onClick={() => setOpen(false)}>
          <img className="logo-img" src="/img/logo-clair.png" alt="Logo City Center Hôtel" width={84} height={44} />
          <span>
            City <b>Center</b>
          </span>
          <span className="logo-sep" aria-hidden="true" />
          <img className="logo-group" src="/img/groupe-boukari-blanc.png" alt="Groupe Boukari S.A." width={60} height={44} />
        </Link>

        <button
          className="navbar-toggler border-0"
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="menu"
          aria-label={t('Menu')}
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className={`collapse navbar-collapse${open ? ' show' : ''}`} id="menu">
          <ul className="navbar-nav mx-auto gap-xl-2">
            {NAV.map((item) => (
              <li className="nav-item" key={item.to}>
                <NavLink
                  className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setOpen(false)}
                >
                  {t(item.label)}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="lang" id="lang">
            <button
              type="button"
              className={lang === 'fr' ? 'on' : ''}
              aria-label="Français"
              aria-pressed={lang === 'fr'}
              onClick={() => setLang('fr')}
            >
              <i className="flag flag-fr" />
              FR
            </button>
            <span aria-hidden="true">|</span>
            <button
              type="button"
              className={lang === 'en' ? 'on' : ''}
              aria-label="English"
              aria-pressed={lang === 'en'}
              onClick={() => setLang('en')}
            >
              <i className="flag flag-en" />
              EN
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
