import Seo from '../components/Seo';
import { useLang } from '../i18n/LanguageContext';
import { greeting, waLink } from '../lib/whatsapp';

const SECTIONS = [
  {
    id: 'piscine',
    title: 'Piscine & jardin',
    text: "Une piscine au milieu d'un jardin, avec des paillotes pour se détendre et une aire de jeux pour les enfants.",
    photos: [1785, 1655, 1657, 1653],
  },
  {
    id: 'restaurant',
    title: 'Restaurant',
    text: 'Un bar-restaurant sur place, dans une salle claire et décorée.',
    photos: [1810, 1837, 1811, 1809],
    white: true,
  },
  {
    id: 'patisserie',
    title: 'Pâtisserie & crèmerie',
    text: 'Des gâteaux et des produits frais, présentés en vitrine et au réfrigérateur.',
    photos: [1673, 1676, 1669, 1670],
    alts: { 1676: "L'équipe de la pâtisserie" },
  },
  {
    id: 'supermarche',
    title: 'Supermarché',
    text: "Un supermarché bien approvisionné : boissons, produits d'hygiène, papeterie, snacks et produits surgelés.",
    photos: [1706, 1708, 1717, 1696],
    white: true,
  },
  {
    id: 'conference',
    title: 'Salle de conférence',
    text: "Une salle équipée de fauteuils et d'une table de réunion pour vos séminaires et réunions.",
    photos: [1780, 1779, 1783, 1778],
  },
  {
    id: 'station',
    title: 'Station-service',
    text: 'Une station-service sur le site, avec des bouteilles de gaz.',
    photos: [1725, 1726, 1730, 1733],
    white: true,
    alts: { 1733: 'Bouteilles de gaz' },
  },
  {
    id: 'garage',
    title: 'Pièces auto & garage',
    text: 'Huiles, pneus, filtres et batteries en boutique, et un garage pour réparer les véhicules.',
    photos: [1735, 1740, 1743, 1746],
  },
  {
    id: 'canal',
    title: 'Canal+',
    text: 'Un point de vente Canal+ sur le site.',
    photos: [1722, 1723, 1724],
    white: true,
    alts: { 1722: 'Point de vente Canal+', 1723: 'Point de vente Canal+', 1724: 'Point de vente Canal+' },
  },
];

export default function Facilities() {
  const { lang, t } = useLang();

  return (
    <>
      <Seo
        title={t('Équipements & services – City Center Hôtel')}
        description={t(
          'Piscine, restaurant, pâtisserie, supermarché, salle de conférence, station-service et garage : les équipements du City Center Hôtel à Cinkassé.'
        )}
        path="/equipements"
      />

      <header className="page-head">
        <div className="container">
          <h1>{t('Équipements')}</h1>
          <p className="mb-0">{t('Tout ce que propose le City Center Hôtel, sur un seul site.')}</p>
        </div>
      </header>

      {SECTIONS.map((section) => (
        <section
          key={section.id}
          id={section.id}
          className={section.white ? 'bg-white' : undefined}
          style={{ padding: '56px 0' }}
        >
          <div className="container">
            <h2>{t(section.title)}</h2>
            <p>{t(section.text)}</p>
            <div className="row g-3">
              {section.photos.map((photo) => (
                <div className="col-6 col-lg-3" key={photo}>
                  <img
                    className="eq-img"
                    src={`/img/photos/${photo}.jpg`}
                    alt={section.alts?.[photo] ? t(section.alts[photo]) : ''}
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      ))}

      <section className="pt-0" style={{ paddingBottom: '88px' }}>
        <div className="container">
          <div className="cta">
            <div>
              <h2>{t('Une question sur nos services ?')}</h2>
              <p>{t('Écrivez-nous sur WhatsApp, la réception vous répond.')}</p>
            </div>
            <a
              className="btn btn-cch wa-link"
              href={waLink(greeting(lang))}
              target="_blank"
              rel="noopener noreferrer"
            >
              <i className="bi bi-whatsapp" aria-hidden="true" /> <span>{t('Écrire sur WhatsApp')}</span>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
