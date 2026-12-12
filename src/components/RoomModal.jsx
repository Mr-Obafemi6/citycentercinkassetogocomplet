import Modal from 'react-bootstrap/Modal';
import { roomBookingText } from '../data/rooms';
import { waLink } from '../lib/whatsapp';
import { useLang } from '../i18n/LanguageContext';
import { RoomPhotos, capacityText, priceText } from './RoomCard';

export default function RoomModal({ room, onClose }) {
  const { lang, t, tf } = useLang();
  const tr = (fr, en) => tf(fr, en);

  return (
    <Modal show={room != null} onHide={onClose} size="lg" centered scrollable>
      <Modal.Header closeButton closeLabel={t('Fermer')}>
        <Modal.Title as="h3" className="modal-title">
          {room ? tr(room.name, room.nameEn) : ''}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div id="roomBody">
          {room && (
            <>
              <RoomPhotos key={room.name} room={room} t={t} tf={tf} />
              <p className="mt-3 mb-2">{tr(room.desc, room.descEn)}</p>
              <dl className="rd">
                <dt>{t('Capacité')}</dt>
                <dd>{capacityText(room, t)}</dd>
                <dt>{t('Dans la chambre')}</dt>
                <dd>{tr(room.eq, room.eqEn)}</dd>
                <dt>{t('Tarif')}</dt>
                <dd>{priceText(room, t)}</dd>
              </dl>
              <a
                className="btn btn-cch w-100 mt-2"
                href={waLink(roomBookingText(room, lang, tf))}
                target="_blank"
                rel="noopener noreferrer"
              >
                <i className="bi bi-whatsapp" aria-hidden="true" /> {t('Réserver')}
              </a>
            </>
          )}
        </div>
      </Modal.Body>
    </Modal>
  );
}
