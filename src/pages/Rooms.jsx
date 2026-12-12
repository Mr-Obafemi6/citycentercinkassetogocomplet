import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import RoomCard from '../components/RoomCard';
import RoomModal from '../components/RoomModal';
import { useContent } from '../context/ContentContext';
import { formatFcfa } from '../lib/whatsapp';
import { useLang } from '../i18n/LanguageContext';

const INCLUDED = [
  { icon: 'bi-wifi', label: 'Wi-Fi gratuit' },
  { icon: 'bi-cup-hot', label: 'Petit-déjeuner inclus' },
  { icon: 'bi-water', label: 'Piscine et salle de sport' },
  { icon: 'bi-car-front', label: 'Parking' },
  { icon: 'bi-shield-check', label: 'Sécurité de nuit' },
  { icon: 'bi-lightning-charge', label: 'Groupe électrogène' },
];

const ROOM_PHOTOS = [
  { id: 1751, alt: "Décoration d'une chambre" },
  { id: 1752, alt: 'Clé magnétique' },
  { id: 1777, alt: 'Porte-carte de la chambre' },
  { id: 1757, alt: 'Salle de bain' },
  { id: 1760, alt: 'Salle de bain' },
  { id: 1788, alt: 'Couloir des chambres' },
  { id: 1789, alt: 'Couloir des chambres' },
  { id: 1790, alt: 'Couloir des chambres' },
  { id: 1808, alt: 'Couloir des chambres' },
];

const DEFAULTS = { type: '', capacity: '0', maxPrice: 40000, sort: 'asc' };

export default function Rooms() {
  const { t } = useLang();
  const { rooms } = useContent();
  const [type, setType] = useState(DEFAULTS.type);
  const [capacity, setCapacity] = useState(DEFAULTS.capacity);
  const [maxPrice, setMaxPrice] = useState(DEFAULTS.maxPrice);
  const [sort, setSort] = useState(DEFAULTS.sort);
  const [selected, setSelected] = useState(null);

  const types = useMemo(
    () => [...new Set(rooms.map((room) => room.type).filter(Boolean))],
    [rooms]
  );

  const visible = useMemo(() => {
    return rooms.filter((room) => {
      if (type && room.type !== type) return false;
      if (room.guests != null && room.guests < Number(capacity)) return false;
      if (room.price != null && room.price > Number(maxPrice)) return false;
      return true;
    }).sort((a, b) =>
      sort === 'asc' ? (a.price ?? 0) - (b.price ?? 0) : (b.price ?? 0) - (a.price ?? 0)
    );
  }, [rooms, type, capacity, maxPrice, sort]);

  const reset = () => {
    setType(DEFAULTS.type);
    setCapacity(DEFAULTS.capacity);
    setMaxPrice(DEFAULTS.maxPrice);
    setSort(DEFAULTS.sort);
  };

  return (
    <>
      <Seo
        title={t('Chambres & suites à Cinkassé – City Center Hôtel')}
        description={t(
          'Chambres du City Center Hôtel à Cinkassé, Togo : découvrez les photos de chaque type de chambre et réservez par WhatsApp.'
        )}
        path="/chambres"
      />

      <header className="page-head">
        <div className="container">
          <h1>{t('Chambres & suites')}</h1>
          <p className="mb-0">
            {t('Découvrez nos types de chambres en photos, puis réservez par WhatsApp.')}
          </p>
        </div>
      </header>

      <section className="pt-5 room-list-section">
        <div className="container">
          <form
            className="filters row g-3 align-items-end"
            id="filters"
            aria-label={t('Filtres')}
            onSubmit={(event) => event.preventDefault()}
          >
            <div className="col-6 col-lg-3">
              <label htmlFor="fType">{t('Type')}</label>
              <select
                id="fType"
                className="form-select"
                value={type}
                onChange={(event) => setType(event.target.value)}
              >
                <option value="">{t('Tous')}</option>
                {types.map((roomType) => (
                  <option value={roomType} key={roomType}>{t(roomType)}</option>
                ))}
              </select>
            </div>

            <div className="col-6 col-lg-2">
              <label htmlFor="fCap">{t('Personnes')}</label>
              <select
                id="fCap"
                className="form-select"
                value={capacity}
                onChange={(event) => setCapacity(event.target.value)}
              >
                <option value="0">{t('Toutes')}</option>
                <option value="2">{t('2 ou plus')}</option>
                <option value="3">{t('3 ou plus')}</option>
                <option value="4">{t('4 ou plus')}</option>
              </select>
            </div>

            <div className="col-12 col-lg-4">
              <label htmlFor="fPrice">
                <i className="bi bi-cash-coin money" aria-hidden="true" /> <span>{t('Prix max :')}</span>{' '}
                <b id="priceOut">{formatFcfa(maxPrice)}</b>
              </label>
              <input
                id="fPrice"
                type="range"
                className="form-range"
                min="10000"
                max="40000"
                step="2500"
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
              />
            </div>

            <div className="col-6 col-lg-2">
              <label htmlFor="fSort">{t('Trier')}</label>
              <select
                id="fSort"
                className="form-select"
                value={sort}
                onChange={(event) => setSort(event.target.value)}
              >
                <option value="asc">{t('Prix croissant')}</option>
                <option value="desc">{t('Prix décroissant')}</option>
              </select>
            </div>

            <div className="col-6 col-lg-1">
              <button type="button" className="btn btn-cch w-100 px-2" onClick={reset}>
                {t('Effacer')}
              </button>
            </div>
          </form>

          <p id="count" className="my-4 small" role="status">
            {visible.length} {t(visible.length > 1 ? 'hébergements' : 'hébergement')}
          </p>

          <div className="row g-4" id="list">
            {visible.map((room) => (
              <div className="col-md-6 col-lg-4" key={room.id || room.name}>
                <RoomCard room={room} onDetails={setSelected} />
              </div>
            ))}
          </div>

          {visible.length === 0 && (
            <div id="empty" className="text-center py-5">
              <h3>{t('Aucune chambre ne correspond')}</h3>
              <p>{t('Augmentez le prix maximum ou retirez un filtre.')}</p>
              <button className="btn btn-cch" type="button" onClick={reset}>
                {t('Effacer les filtres')}
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="pt-0 pb-4">
        <div className="container">
          <h2>{t('Inclus dans votre séjour')}</h2>
          <ul className="incl row g-3">
            {INCLUDED.map((item) => (
              <li className="col-6 col-md-4 col-lg-2" key={item.label}>
                <div>
                  <i className={`bi ${item.icon}`} aria-hidden="true" />
                  <span>{t(item.label)}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="pt-0">
        <div className="container">
          <h2>{t('Autres photos des chambres')}</h2>
          <p>{t('Couloirs, décoration et détails des chambres.')}</p>
          <div className="masonry rooms-masonry">
            {ROOM_PHOTOS.map((photo) => (
              <Link to="/galerie" key={photo.id}>
                <img src={`/img/thumbs/${photo.id}.jpg`} alt={t(photo.alt)} loading="lazy" />
              </Link>
            ))}
          </div>
          <Link className="btn btn-cch mt-3" to="/galerie">
            {t('Voir toute la galerie')}
          </Link>
        </div>
      </section>

      <RoomModal room={selected} onClose={() => setSelected(null)} />
    </>
  );
}
