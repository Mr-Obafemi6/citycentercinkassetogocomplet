import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Seo from '../components/Seo';
import { useContent } from '../context/ContentContext';
import { useLang } from '../i18n/LanguageContext';
import { supabase } from '../lib/supabase';
import { waLink } from '../lib/whatsapp';

const FIELDS = ['name', 'email', 'phone', 'subject', 'message', 'consent'];

// Libellés envoyés au gérant (toujours en français, quelle que soit la langue du visiteur).
const SUBJECTS = {
  booking: 'Réservation',
  question: 'Question générale',
  event: 'Événement ou séminaire',
  other: 'Autre',
};

// Chaque règle renvoie un message d'erreur (en français) ou '' si le champ est valide.
const RULES = {
  name: (value) => (value.trim().length < 2 ? 'Entrez votre nom (2 caractères minimum).' : ''),
  email: (value) =>
    !value.trim()
      ? 'Entrez votre adresse e-mail.'
      : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())
        ? "Cette adresse e-mail n'est pas valide."
        : '',
  phone: (value) =>
    value.trim() !== '' && !/^\+?[\d\s().-]{7,20}$/.test(value.trim()) ? "Ce numéro n'est pas valide." : '',
  subject: (value) => (!value ? 'Choisissez un sujet.' : ''),
  message: (value) => (value.trim().length < 10 ? 'Écrivez votre message (10 caractères minimum).' : ''),
  consent: (_value, values) => (!values.consent ? 'Vous devez accepter pour envoyer le message.' : ''),
};

const validate = (name, values) => RULES[name](values[name], values);

const fieldClass = (name, errors, touched, values) => {
  if (errors[name]) return ' is-invalid';
  const filled = name === 'consent' ? values.consent : String(values[name]).trim() !== '';
  return touched[name] && filled ? ' is-valid' : '';
};

export default function Contact() {
  const { lang, t } = useLang();
  const { settings } = useContent();
  const [searchParams] = useSearchParams();
  const room = searchParams.get('room');
  const sentPanel = useRef(null);

  const [values, setValues] = useState(() => ({
    name: '',
    email: '',
    phone: '',
    subject: room ? 'booking' : '',
    message: room ? `${t('Je souhaite réserver :')} ${t(room)}.` : '',
    consent: false,
    website: '',
  }));
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  const [waUrl, setWaUrl] = useState('#');

  useEffect(() => {
    if (sent) sentPanel.current?.focus();
  }, [sent]);

  const update = (name, value) => {
    const next = { ...values, [name]: value };
    setValues(next);
    if (touched[name] || name === 'consent' || name === 'subject') {
      setTouched((current) => ({ ...current, [name]: true }));
      setErrors((current) => ({ ...current, [name]: validate(name, next) }));
    }
  };

  const blur = (name) => {
    setTouched((current) => ({ ...current, [name]: true }));
    setErrors((current) => ({ ...current, [name]: validate(name, values) }));
  };

  const whatsappText = () =>
    [
      'Nouveau message depuis le site City Center Hôtel',
      '',
      `Nom : ${values.name.trim()}`,
      `E-mail : ${values.email.trim()}`,
      `Téléphone : ${values.phone.trim() || '—'}`,
      `Sujet : ${SUBJECTS[values.subject]}`,
      `Langue du visiteur : ${lang === 'en' ? 'English' : 'Français'}`,
      '',
      'Message :',
      values.message.trim(),
    ].join('\n');

  const onSubmit = (event) => {
    event.preventDefault();
    setTouched(Object.fromEntries(FIELDS.map((name) => [name, true])));
    const nextErrors = Object.fromEntries(FIELDS.map((name) => [name, validate(name, values)]));
    setErrors(nextErrors);

    const firstInvalid = FIELDS.find((name) => nextErrors[name]);
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      return;
    }

    // Anti-spam : le champ caché "website" doit rester vide.
    if (values.website) return;

    // Enregistrement dans l'espace administrateur (si Supabase est configuré).
    // WhatsApp reste le canal principal : on n'attend pas la réponse.
    if (supabase) {
      supabase
        .from('contact_messages')
        .insert({
          name: values.name.trim(),
          email: values.email.trim(),
          phone: values.phone.trim() || null,
          subject: SUBJECTS[values.subject] || values.subject,
          message: values.message.trim(),
          lang,
          status: 'nouveau',
        })
        .then(({ error }) => {
          if (error) console.warn('Message non enregistré :', error.message);
        });
    }

    const url = waLink(whatsappText());
    window.open(url, '_blank', 'noopener');
    setWaUrl(url);
    setSent(true);
  };

  const reset = () => {
    setValues({
      name: '',
      email: '',
      phone: '',
      subject: '',
      message: '',
      consent: false,
      website: '',
    });
    setTouched({});
    setErrors({});
    setSent(false);
    window.setTimeout(() => document.getElementById('name')?.focus(), 0);
  };

  const feedback = (name) => (
    <div className={`invalid-feedback${errors[name] ? ' d-block' : ''}`} id={`${name}Err`}>
      {errors[name] ? t(errors[name]) : ''}
    </div>
  );

  return (
    <>
      <Seo
        title={t('Contact et réservation – City Center Hôtel')}
        description={t(
          'Contactez le City Center Hôtel à Cinkassé (Togo) par WhatsApp pour une réservation, une question ou un événement.'
        )}
        path="/contact"
      />

      <header className="page-head">
        <div className="container">
          <h1>{t('Contact')}</h1>
          <p className="mb-0">
            {t('Une question, une demande de réservation ou un événement à organiser : écrivez-nous.')}
          </p>
        </div>
      </header>

      <section className="pt-5">
        <div className="container">
          <div className="row g-5">
            <div className="col-lg-7">
              {sent ? (
                <div className="cform text-center" role="status" tabIndex={-1} ref={sentPanel}>
                  <h2>{t('Votre message est prêt')}</h2>
                  <p>
                    {t(
                      "WhatsApp s'est ouvert avec votre message. Appuyez sur « Envoyer » dans WhatsApp pour le transmettre à la réception."
                    )}
                  </p>
                  <div className="d-flex flex-wrap gap-2 justify-content-center">
                    <a className="btn btn-cch" href={waUrl} target="_blank" rel="noopener noreferrer">
                      <i className="bi bi-whatsapp" aria-hidden="true" /> <span>{t('Ouvrir WhatsApp')}</span>
                    </a>
                    <button type="button" className="btn btn-cch" onClick={reset}>
                      {t('Écrire un autre message')}
                    </button>
                  </div>
                </div>
              ) : (
                <form id="contactForm" className="cform" noValidate onSubmit={onSubmit}>
                  <h2>{t('Écrivez-nous')}</h2>
                  <p className="small">{t('Tous les champs sont obligatoires, sauf le téléphone.')}</p>

                  <div className="hp" aria-hidden="true">
                    <input
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      value={values.website}
                      onChange={(event) => update('website', event.target.value)}
                    />
                  </div>

                  <div className="mb-4">
                    <label htmlFor="name">{t('Nom complet')}</label>
                    <input
                      id="name"
                      name="name"
                      className={`form-control${fieldClass('name', errors, touched, values)}`}
                      autoComplete="name"
                      aria-describedby="nameErr"
                      aria-invalid={!!errors.name}
                      value={values.name}
                      onChange={(event) => update('name', event.target.value)}
                      onBlur={() => blur('name')}
                    />
                    {feedback('name')}
                  </div>

                  <div className="row">
                    <div className="col-md-6 mb-4">
                      <label htmlFor="email">{t('E-mail')}</label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        className={`form-control${fieldClass('email', errors, touched, values)}`}
                        autoComplete="email"
                        aria-describedby="emailErr"
                        aria-invalid={!!errors.email}
                        value={values.email}
                        onChange={(event) => update('email', event.target.value)}
                        onBlur={() => blur('email')}
                      />
                      {feedback('email')}
                    </div>
                    <div className="col-md-6 mb-4">
                      <label htmlFor="phone">{t('Téléphone (facultatif)')}</label>
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        className={`form-control${fieldClass('phone', errors, touched, values)}`}
                        autoComplete="tel"
                        aria-describedby="phoneErr"
                        aria-invalid={!!errors.phone}
                        value={values.phone}
                        onChange={(event) => update('phone', event.target.value)}
                        onBlur={() => blur('phone')}
                      />
                      {feedback('phone')}
                    </div>
                  </div>

                  <div className="mb-4">
                    <label htmlFor="subject">{t('Sujet')}</label>
                    <select
                      id="subject"
                      name="subject"
                      className={`form-select${fieldClass('subject', errors, touched, values)}`}
                      aria-describedby="subjectErr"
                      aria-invalid={!!errors.subject}
                      value={values.subject}
                      onChange={(event) => update('subject', event.target.value)}
                      onBlur={() => blur('subject')}
                    >
                      <option value="">{t('Choisir un sujet')}</option>
                      <option value="booking">{t('Réservation')}</option>
                      <option value="question">{t('Question générale')}</option>
                      <option value="event">{t('Événement ou séminaire')}</option>
                      <option value="other">{t('Autre')}</option>
                    </select>
                    {feedback('subject')}
                  </div>

                  <div className="mb-4">
                    <label htmlFor="message">{t('Message')}</label>
                    <textarea
                      id="message"
                      name="message"
                      rows={5}
                      maxLength={1000}
                      className={`form-control${fieldClass('message', errors, touched, values)}`}
                      aria-describedby="messageErr"
                      aria-invalid={!!errors.message}
                      value={values.message}
                      onChange={(event) => update('message', event.target.value)}
                      onBlur={() => blur('message')}
                    />
                    <div className="d-flex justify-content-between">
                      {feedback('message')}
                      <small id="count" className="ms-auto">
                        {values.message.length} / 1000
                      </small>
                    </div>
                  </div>

                  <div className="form-check mb-4">
                    <input
                      id="consent"
                      name="consent"
                      type="checkbox"
                      className={`form-check-input${fieldClass('consent', errors, touched, values)}`}
                      aria-describedby="consentErr"
                      aria-invalid={!!errors.consent}
                      checked={values.consent}
                      onChange={(event) => update('consent', event.target.checked)}
                      onBlur={() => blur('consent')}
                    />
                    <label htmlFor="consent" className="form-check-label small">
                      {t("J'accepte que mes informations soient utilisées pour répondre à ma demande.")}
                    </label>
                    {feedback('consent')}
                  </div>

                  <button className="btn btn-cch fill" type="submit">
                    <i className="bi bi-whatsapp" aria-hidden="true" /> <span>{t('Envoyer sur WhatsApp')}</span>
                  </button>
                </form>
              )}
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
              </div>
              <div className="mt-4">
                <iframe
                  className="map-frame"
                  title={t('Carte : City Center Hôtel, Cinkassé')}
                  src={settings.mapEmbed}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
