import Seo from '../components/Seo';
import { useContent } from '../context/ContentContext';
import { useLang } from '../i18n/LanguageContext';

const PHOTOS = [
  { id: 1679, alt: "Enseigne de l'hôtel" },
  { id: 1666, alt: '' },
  { id: 1725, alt: '' },
];

export default function Location() {
  const { t } = useLang();
  const { settings } = useContent();

  return (
    <>
      <Seo
        title={t('Emplacement – City Center Hôtel, Cinkassé')}
        description={t(
          'Où trouver le City Center Hôtel : à Cinkassé, ville frontière entre le Togo et le Burkina Faso. Adresse, téléphone et itinéraire.'
        )}
        path="/emplacement"
      />

      <header className="page-head">
        <div className="container">
          <h1>{t('Emplacement')}</h1>
          <p className="mb-0">{t('À Cinkassé, ville frontière entre le Togo et le Burkina Faso.')}</p>
        </div>
      </header>

      <section className="pt-5">
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-7">
              <iframe
                className="map-frame"
                title={t('Carte : City Center Hôtel, Cinkassé')}
                src={settings.mapEmbed}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
            <div className="col-lg-5">
              <div className="info">
                <h3>{t('Coordonnées')}</h3>
                <dl>
                  <dt>{t('Adresse')}</dt>
                  <dd>{t(settings.address)}</dd>
                  <dt>{t('Téléphone')}</dt>
                  <dd>{settings.phone}</dd>
                  <dt>WhatsApp</dt>
                  <dd>{settings.whatsapp}</dd>
                  <dt>{t('E-mail')}</dt>
                  <dd>{settings.email}</dd>
                </dl>
                <div className="d-flex flex-wrap gap-2">
                  <a className="btn btn-cch" href={settings.directions} target="_blank" rel="noopener noreferrer">
                    <i className="bi bi-geo-alt" aria-hidden="true" /> <span>{t('Itinéraire')}</span>
                  </a>
                  <a className="btn btn-cch out" href={settings.mapsShort} target="_blank" rel="noopener noreferrer">
                    <i className="bi bi-map" aria-hidden="true" /> <span>{t('Voir sur Google Maps')}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="pt-0 pb-5">
        <div className="container">
          <h2>{t("Repérer l'hôtel")}</h2>
          <p>{t("L'hôtel se reconnaît à son bâtiment gris et rouge et à son enseigne.")}</p>
          <div className="row g-3">
            {PHOTOS.map((photo) => (
              <div className="col-6 col-lg-3" key={photo.id}>
                <img
                  className="eq-img"
                  src={`/img/photos/${photo.id}.jpg`}
                  alt={photo.alt ? t(photo.alt) : ''}
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
