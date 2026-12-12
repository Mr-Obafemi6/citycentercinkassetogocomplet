import Carousel from 'react-bootstrap/Carousel';
import { Link } from 'react-router-dom';
import { roomBookingText } from '../data/rooms';
import { formatFcfa, waLink } from '../lib/whatsapp';
import { useLang } from '../i18n/LanguageContext';

function roomFeatures(room) {
  const features = room.eq.split('·').map((feature) => feature.trim());
  const bedIndex = features.findIndex((feature) => feature === 'Grand lit' || feature === 'Deux lits');
  const bed = bedIndex === -1 ? null : features.splice(bedIndex, 1)[0];
  return { bed, amenities: features };
}

function amenityIcon(feature) {
  if (feature === 'Télévision') return 'bi-tv';
  if (feature === 'Bureau') return 'bi-briefcase';
  if (feature === 'Fauteuil' || feature === 'Fauteuils') return 'bi-person-workspace';
  if (feature === 'Climatiseur') return 'bi-snow';
  if (feature === 'Coin salon') return 'bi-house-heart';
  return 'bi-check2';
}

export function capacityText(room, t) {
  return `${room.guests} ${t('personnes')}`;
}

export function priceText(room, t) {
  return room.price != null ? `${formatFcfa(room.price)} / ${t('nuit')}` : t('Prix sur demande');
}

export function RoomPhotos({ room, t }) {
  return (
    <Carousel interval={null} indicators={false} controls keyboard wrap>
      {room.photos.map((id, index) => (
        <Carousel.Item key={id}>
          <img
            src={`/img/photos/${id}.jpg`}
            alt={`${t(room.name)} – ${index + 1}/${room.photos.length}`}
            loading={index === 0 ? 'eager' : 'lazy'}
          />
        </Carousel.Item>
      ))}
    </Carousel>
  );
}

export default function RoomCard({ room, onDetails, detailsTo, showBooking = true }) {
  const { lang, t } = useLang();
  const { bed, amenities } = roomFeatures(room);

  return (
    <article className="room room-card">
      <div className="ph room-car">
        <RoomPhotos room={room} t={t} />
        <span className="tag glass">{t(room.tag)}</span>
        <span className="count glass">
          {room.photos.length} {t('photos')}
        </span>
      </div>

      <div className="room-card-content">
        <h3>{t(room.name)}</h3>
        <div className="room-card-meta">
          {room.guests != null && (
            <span>
              <i className="bi bi-people" aria-hidden="true" />
              {capacityText(room, t)}
            </span>
          )}
          {bed && (
            <span>
              <i className={`bi ${bed === 'Deux lits' ? 'bi-columns-gap' : 'bi-moon-stars'}`} aria-hidden="true" />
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
              href={waLink(roomBookingText(room, lang, t))}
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
