import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import BookingForm from '../components/BookingForm';
import RoomCard from '../components/RoomCard';
import { useContent } from '../context/ContentContext';
import { useLang } from '../i18n/LanguageContext';
import { greeting, waLink } from '../lib/whatsapp';

const SERVICES = [
  { title: 'Piscine', to: '/equipements#piscine', image: '/img/photos/1655.jpg' },
  { title: 'Restaurant', to: '/equipements#restaurant', image: '/img/photos/1810.jpg' },
  { title: 'Pâtisserie', to: '/equipements#patisserie', image: '/img/photos/1669.jpg' },
  { title: 'Salle de sport', to: '/equipements', icon: 'bi-heart-pulse' },
  { title: 'Supermarché', to: '/equipements#supermarche', image: '/img/photos/1706.jpg' },
];

export default function Home() {
  const { lang, t } = useLang();
  const { rooms } = useContent();
  const highlighted = rooms.filter((room) => room.featured);
  const featured = (highlighted.length > 0 ? highlighted : rooms).slice(0, 3);

  return (
    <>
      <Seo
        title={t('City Center Hôtel – Hôtel à Cinkassé, Togo')}
        description={t(
          'City Center Hôtel à Cinkassé (Togo) : chambres, piscine, restaurant, pâtisserie, salle de sport et supermarché.'
        )}
        path="/"
      />

      <header className="hero">
        <div className="container text-white">
          <h1>{t('Le confort au cœur de Cinkassé')}</h1>
          <p className="my-4">
            {t(
              'Chambres, piscine, restaurant, pâtisserie, salle de sport et supermarché : tout au même endroit, à Cinkassé, ville frontière entre le Togo et le Burkina Faso.'
            )}
          </p>
        </div>
        <BookingForm />
      </header>

      <div className="container">
        <div className="svc" id="experiences">
          {SERVICES.map((service) => (
            <Link
              key={service.title}
              className={`svc-tile${service.image ? '' : ' no-photo'}`}
              to={service.to}
              style={service.image ? { backgroundImage: `url(${service.image})` } : undefined}
            >
              {service.icon && <i className={`bi ${service.icon}`} aria-hidden="true" />}
              <h3>{t(service.title)}</h3>
            </Link>
          ))}
        </div>
      </div>

      <section>
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <h2>{t('Tout au même endroit')}</h2>
              <p>
                {t(
                  'Au City Center Hôtel, vous trouvez de quoi dormir, manger, vous détendre et faire vos courses sans changer de lieu : chambres, piscine, restaurant, pâtisserie, salle de sport et supermarché.'
                )}
              </p>
              <p />
              <Link className="btn btn-cch" to="/a-propos">
                {t('Notre histoire')}
              </Link>
            </div>
            <div className="col-lg-6">
              <img
                className="w-100 intro-img"
                src="/img/photos/1649.jpg"
                alt={t("Piscine et façade de l'hôtel")}
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>

      <section id="chambres" className="pt-0 featured-rooms">
        <div className="container">
          <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-5">
            <h2>{t('Chambres & suites')}</h2>
            <Link className="btn btn-cch" to="/chambres">
              {t('Voir tout')}
            </Link>
          </div>
          <div className="row g-4">
            {featured.map((room) => (
              <div className="col-12 col-md-6 col-lg-4" key={room.id || room.name}>
                <RoomCard room={room} detailsTo="/chambres" showBooking={false} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="pt-0">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6 order-lg-2">
              <img
                className="w-100 intro-img wide"
                src="/img/photos/1810.jpg"
                alt={t('Salle du restaurant')}
                loading="lazy"
              />
            </div>
            <div className="col-lg-6">
              <h2>{t('Restaurant & pâtisserie')}</h2>
              <p>
                {t(
                  "Un repas au restaurant, une viennoiserie ou un gâteau de la pâtisserie : tout est sur place, dans l'hôtel."
                )}
              </p>
              <Link className="btn btn-cch" to="/galerie">
                {t('Voir la galerie')}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="pt-0">
        <div className="container">
          <div className="cta">
            <div>
              <h2>{t('Une question ? Réservez par WhatsApp')}</h2>
              <p>{t('La réception vous répond et confirme votre séjour.')}</p>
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
