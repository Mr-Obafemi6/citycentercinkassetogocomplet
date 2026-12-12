import Carousel from 'react-bootstrap/Carousel';
import { Link } from 'react-router-dom';
import { roomBookingText } from '../data/rooms';
import { formatFcfa, waLink } from '../lib/whatsapp';
import { useLang } from '../i18n/LanguageContext';

const BEDS = ['Grand lit', 'Deux lits', 'King bed', 'Twin beds'];

function roomFeatures(room, lang) {
  const source = lang === 'en' && room.eqEn ? room.eqEn : room.eq;
  const features = String(source || '')
    .split('·')
    .map((feature) => feature.trim())
    .filter(Boolean);
  const bedIndex = features.findIndex((feature) => BEDS.includes(feature));
  const bed = bedIndex === -1 ? null : features.splice(bedIndex, 1)[0];
  return { bed, amenities: features };
}

function amenityIcon(feature) {
  if (feature === 'Télévision' || feature === 'TV') return 'bi-tv';
  if (feature === 'Bureau' || feature === 'Desk') return 'bi-briefcase';
  if (feature === 'Fauteuil' || feature === 'Fauteuils' || feature === 'Armchairs') return 'bi-person-workspace';
  if (feature === 'Climatiseur' || feature === 'Air conditioning') return 'bi-snow';
  if (feature === 'Coin salon' || feature === 'Lounge area') return 'bi-house-heart';
  return 'bi-check2';
}

// Les photos statiques sont des identifiants numériques ; celles téléversées
// depuis l'admin sont des adresses complètes.
export const photoUrl = (photo) => {
  if (typeof photo === 'string' && (photo.startsWith('/') || photo.startsWith('http'))) return photo;
  return `/img/photos/${photo}.jpg`;
};

export function capacityText(room, t) {
  return `${room.guests} ${t('personnes')}`;
}

export function priceText(room, t) {
  return room.price != null ? `${formatFcfa(room.price)} / ${t('nuit')}` : t('Prix sur demande');
}

export function RoomPhotos({ room, t, tf }) {
  const label = tf ? tf(room.name, room.nameEn) : t(room.name);
  return (
    <Carousel interval={null} indicators={false} controls keyboard wrap>
      {room.photos.map((photo, index) => (
        <Carousel.Item key={photo}>
          <img
            src={photoUrl(photo)}
            alt={`${label} – ${index + 1}/${room.photos.length}`}
            loading={index === 0 ? 'eager' : 'lazy'}
          />
        </Carousel.Item>
      ))}
    </Carousel>
  );
}

export default function RoomCard({ room, onDetails, detailsTo, showBooking = true }) {
  const { lang, t, tf } = useLang();
  const { bed, amenities } = roomFeatures(room, lang);
  const tr = (fr, en) => tf(fr, en);

  return (
    <article className="room room-card">
      <div className="ph room-car">
        <RoomPhotos room={room} t={t} tf={tf} />
        <span className="tag glass">{tr(room.tag, room.tagEn)}</span>
        <span className="count glass">
          {room.photos.length} {t('photos')}
        </span>
      </div>

      <div className="room-card-content">
        <h3>{tr(room.name, room.nameEn)}</h3>
        <div className="room-card-meta">
          {room.guests != null && (
            <span>
              <i className="bi bi-people" aria-hidden="true" />
              {capacityText(room, t)}
            </span>
          )}
          {bed && (
            <span>
              <i
                className={`bi ${bed === 'Deux lits' || bed === 'Twin beds' ? 'bi-columns-gap' : 'bi-moon-stars'}`}
                aria-hidden="true"
              />
              {t(bed)}
            </span>
          )}
        </div>

        {amenities.length > 0 && (
          <ul className="room-card-amenities" aria-label={t('Équipements')}>
            {amenities.map((feature) => (
              <li key={feature}>
                <i className={`bi ${amenityIcon(feature)}`} aria-hidden="true" />
                {t(feature)}
              </li>
            ))}
          </ul>
        )}

        <div className="room-card-bottom">
          <div className="room-card-price">
            <span>{t('À partir de')}</span>
            <strong>{room.price != null ? formatFcfa(room.price) : t('Prix sur demande')}</strong>
            {room.price != null && <small>{t('Par nuit')}</small>}
          </div>

          {detailsTo ? (
            <Link className="btn btn-cch room-card-action" to={detailsTo}>
              {t('Découvrir la chambre →')}
            </Link>
          ) : (
            <button type="button" className="btn btn-cch room-card-action" onClick={() => onDetails(room)}>
              {t('Découvrir la chambre →')}
            </button>
          )}

          {showBooking && (
            <a
              className="btn btn-cch out room-card-booking"
              href={waLink(roomBookingText(room, lang, tf))}
              target="_blank"
              rel="noopener noreferrer"
            >
              <i className="bi bi-whatsapp" aria-hidden="true" /> {t('Réserver')}
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
