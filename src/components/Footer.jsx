import { Link } from 'react-router-dom';
import { useContent } from '../context/ContentContext';
import { NAV } from '../data/site';
import { useLang } from '../i18n/LanguageContext';
import { greeting, waLink } from '../lib/whatsapp';

export default function Footer() {
  const { lang, t } = useLang();
  const { settings } = useContent();
  const whatsapp = waLink(greeting(lang));

  return (
    <footer id="contact">
      <div className="container">
        <div className="row g-4">
          <div className="col-md-6 col-lg-5">
            <h3>{settings.name || t('City Center Hôtel')}</h3>
            <p>
              {t(settings.address)}
              <br />
              {settings.phone} / {settings.whatsapp}
              <br />
              {settings.email}
            </p>
            <div className="group-credit">
              <span>{t('Un établissement du')}</span>
              <img
                className="group-logo"
                src="/img/groupe-boukari-blanc.png"
                alt="Groupe Boukari S.A."
                width={71}
                height={52}
                loading="lazy"
              />
            </div>
          </div>

          <div className="col-6 col-lg-3">
            <h3>{t('Explorer')}</h3>
            <p className="social foot-links">
              {NAV.filter((item) => item.to !== '/').map((item) => (
                <Link key={item.to} to={item.to}>
                  {t(item.label)}
                </Link>
              ))}
            </p>
          </div>

          <div className="col-6 col-lg-4">
            <h3>{t('Suivez-nous')}</h3>
            <p className="social">
              <a href={settings.instagram} rel="noopener noreferrer" target="_blank">
                <i className="bi bi-instagram ig" aria-hidden="true" />
                Instagram
              </a>
              <a href={settings.facebook} rel="noopener noreferrer" target="_blank">
                <i className="bi bi-facebook fb" aria-hidden="true" />
                Facebook
              </a>
              <a className="wa-link" href={whatsapp} target="_blank" rel="noopener noreferrer">
                <i className="bi bi-whatsapp wa-i" aria-hidden="true" />
                WhatsApp
              </a>
            </p>
          </div>
        </div>

        <div className="copy">
          <span>{t('© 2026 City Center Hôtel. Tous droits réservés.')}</span>
          <Link className="admin-access" to="/connexion">
            <i className="bi bi-lock" aria-hidden="true" /> {t('Espace administrateur')}
          </Link>
        </div>
      </div>
    </footer>
  );
}
