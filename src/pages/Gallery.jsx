import { useEffect, useRef, useState } from 'react';
import Modal from 'react-bootstrap/Modal';
import Seo from '../components/Seo';
import { CATEGORIES, ITEMS } from '../data/gallery';
import { useLang } from '../i18n/LanguageContext';

export default function Gallery() {
  const { t } = useLang();
  const [category, setCategory] = useState('Tout');
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const touchStart = useRef(null);

  const shown = category === 'Tout' ? ITEMS : ITEMS.filter((item) => item.cat === category);
  const current = shown[index];

  const move = (delta) => {
    setIndex((value) => (value + delta + shown.length) % shown.length);
  };

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'ArrowLeft') move(-1);
      if (event.key === 'ArrowRight') move(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, shown.length]);

  const openAt = (photoIndex) => {
    setIndex(photoIndex);
    setOpen(true);
  };

  const chooseCategory = (next) => {
    setCategory(next);
    setIndex(0);
  };

  const onTouchStart = (event) => {
    touchStart.current = event.touches[0].clientX;
  };

  const onTouchEnd = (event) => {
    if (touchStart.current == null) return;
    const dx = event.changedTouches[0].clientX - touchStart.current;
    if (Math.abs(dx) > 50) move(dx < 0 ? 1 : -1);
    touchStart.current = null;
  };

  return (
    <>
      <Seo
        title={t('Galerie photos – City Center Hôtel')}
        description={t(
          'Photos du City Center Hôtel à Cinkassé : chambres, piscine, restaurant, supermarché, station-service et plus.'
        )}
        path="/galerie"
      />

      <header className="page-head">
        <div className="container">
          <h1>{t('Galerie')}</h1>
          <p className="mb-0">
            {t(
              "Découvrez tout l'hôtel en photos : chambres, restaurant, piscine, supermarché, station-service et plus."
            )}
          </p>
        </div>
      </header>

      <section className="pt-5">
        <div className="container">
          <div id="pills" className="d-flex flex-wrap gap-2 mb-4" role="group" aria-label={t('Catégories')}>
            {CATEGORIES.map((cat) => (
              <button
                type="button"
                key={cat}
                className={`btn btn-cch${cat === category ? ' fill' : ''}`}
                aria-pressed={cat === category}
                onClick={() => chooseCategory(cat)}
              >
                {t(cat)}
              </button>
            ))}
          </div>

          <div id="grid" className="masonry">
            {shown.map((item, photoIndex) => (
              <button
                type="button"
                className="g-item"
                key={`${item.cat}-${item.id}`}
                onClick={() => openAt(photoIndex)}
                aria-label={`${t('Agrandir :')} ${t(item.cap)}`}
              >
                <img src={item.thumb} decoding="async" alt={t(item.alt)} loading="lazy" />
                <span className="g-cap glass">{t(item.cap)}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <Modal
        show={open}
        onHide={() => setOpen(false)}
        fullscreen
        className="modal-lb"
        aria-label={t('Visionneuse photo')}
      >
        <button
          type="button"
          className="lb-btn lb-close"
          onClick={() => setOpen(false)}
          aria-label={t('Fermer')}
        >
          &times;
        </button>
        <button
          type="button"
          className="lb-btn lb-prev"
          onClick={() => move(-1)}
          aria-label={t('Photo précédente')}
          hidden={shown.length < 2}
        >
          &#8249;
        </button>
        <button
          type="button"
          className="lb-btn lb-next"
          onClick={() => move(1)}
          aria-label={t('Photo suivante')}
          hidden={shown.length < 2}
        >
          &#8250;
        </button>

        <figure className="lb-stage" id="lbStage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          {current && (
            <>
              <img id="lbImg" src={current.src} alt={t(current.alt)} />
              <figcaption>
                <span id="lbCap">{t(current.cap)}</span>{' '}
                <small id="lbCount">
                  {index + 1} / {shown.length}
                </small>
              </figcaption>
            </>
          )}
        </figure>
      </Modal>
    </>
  );
}
