import { useState } from 'react';
import { useLang } from '../i18n/LanguageContext';
import { supabase } from '../lib/supabase';
import { waLink } from '../lib/whatsapp';

const today = new Date().toISOString().split('T')[0];

export default function BookingForm() {
  const { lang, t } = useLang();
  const [arrival, setArrival] = useState('');
  const [departure, setDeparture] = useState('');
  const [adults, setAdults] = useState('2');
  const [children, setChildren] = useState('0');
  const [feedback, setFeedback] = useState(null);

  const onArrival = (event) => {
    const value = event.target.value;
    setArrival(value);
    setFeedback(null);
    if (departure && value && departure <= value) setDeparture('');
  };

  const bookingText = (nights) => {
    const en = lang === 'en';
    const fmtDate = (value) =>
      new Date(`${value}T00:00`).toLocaleDateString(en ? 'en-GB' : 'fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    const adultsCount = Number(adults);
    const childrenCount = Number(children);
    const s = nights > 1 ? 's' : '';

    if (en) {
      const kids = childrenCount ? ` and ${childrenCount} child${childrenCount > 1 ? 'ren' : ''}` : '';
      return `Hello, I would like to book from ${fmtDate(arrival)} to ${fmtDate(departure)} (${nights} night${s}) for ${adultsCount} adult${adultsCount > 1 ? 's' : ''}${kids}. Could you please confirm availability and rates? Thank you.`;
    }
    const kids = childrenCount ? ` et ${childrenCount} enfant${childrenCount > 1 ? 's' : ''}` : '';
    return `Bonjour, je souhaite réserver du ${fmtDate(arrival)} au ${fmtDate(departure)} (${nights} nuit${s}) pour ${adultsCount} adulte${adultsCount > 1 ? 's' : ''}${kids}. Pouvez-vous me confirmer la disponibilité et les tarifs ? Merci.`;
  };

  const onSubmit = (event) => {
    event.preventDefault();
    if (!arrival || !departure) {
      setFeedback({ error: t("Choisissez vos dates d'arrivée et de départ.") });
      return;
    }
    const nights = Math.round((new Date(departure) - new Date(arrival)) / 864e5);
    if (nights < 1) {
      setFeedback({ error: t("Le départ doit être après l'arrivée.") });
      return;
    }

    // Enregistrement de la demande dans l'espace administrateur (si configuré).
    if (supabase) {
      supabase
        .from('reservations')
        .insert({
          check_in: arrival,
          check_out: departure,
          adults: Number(adults),
          children: Number(children),
          message: bookingText(nights),
          lang,
          status: 'nouvelle',
        })
        .then(({ error }) => {
          if (error) console.warn('Réservation non enregistrée :', error.message);
        });
    }

    const url = waLink(bookingText(nights));
    window.open(url, '_blank', 'noopener');
    setFeedback({ url });
  };

  return (
    <form id="bookForm" className="book glass container" noValidate onSubmit={onSubmit}>
      <div className="row g-3 align-items-end">
        <div className="col-6 col-lg">
          <label htmlFor="arr">{t('Arrivée')}</label>
          <input
            id="arr"
            type="date"
            className="form-control"
            value={arrival}
            min={today}
            onChange={onArrival}
            required
          />
        </div>
        <div className="col-6 col-lg">
          <label htmlFor="dep">{t('Départ')}</label>
          <input
            id="dep"
            type="date"
            className="form-control"
            value={departure}
            min={arrival || today}
            onChange={(event) => {
              setDeparture(event.target.value);
              setFeedback(null);
            }}
            required
          />
        </div>
        <div className="col-6 col-lg">
          <label htmlFor="adu">{t('Adultes')}</label>
          <select id="adu" className="form-select" value={adults} onChange={(event) => setAdults(event.target.value)}>
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="4">4</option>
          </select>
        </div>
        <div className="col-6 col-lg">
          <label htmlFor="enf">{t('Enfants')}</label>
          <select id="enf" className="form-select" value={children} onChange={(event) => setChildren(event.target.value)}>
            <option value="0">0</option>
            <option value="1">1</option>
            <option value="2">2</option>
          </select>
        </div>
        <div className="col-12 col-lg-auto">
          <button className="btn btn-cch fill w-100" type="submit">
            <i className="bi bi-whatsapp" aria-hidden="true" /> <span>{t('Demander la disponibilité')}</span>
          </button>
        </div>
      </div>

      <div id="bookMsg" className="small mt-2" role="status">
        {feedback?.error}
        {feedback?.url && (
          <>
            {t('Ouverture de WhatsApp : envoyez le message pour confirmer votre demande.')}{' '}
            <a className="text-white" href={feedback.url} target="_blank" rel="noopener noreferrer">
              {t('Ouvrir WhatsApp')}
            </a>
          </>
        )}
      </div>
    </form>
  );
}
