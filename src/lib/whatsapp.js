// Numéro WhatsApp de l'hôtel (format international, sans + ni espaces).
// Il peut être remplacé depuis l'espace administrateur (paramètres).
export const DEFAULT_WA_NUMBER = '22897995353';

let waNumber = DEFAULT_WA_NUMBER;

export const setWaNumber = (value) => {
  const digits = String(value || '').replace(/\D/g, '');
  waNumber = digits || DEFAULT_WA_NUMBER;
};

export const waLink = (text) => `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;

export const greeting = (lang) =>
  lang === 'en'
    ? 'Hello, I would like some information about City Center Hotel.'
    : "Bonjour, j'aimerais avoir des informations sur City Center Hôtel.";

// Les prix sont affichés avec des espaces insécables en français ; WhatsApp les
// reçoit avec des espaces simples pour rester lisibles partout.
export const formatFcfa = (value) => `${Number(value).toLocaleString('fr-FR')} FCFA`;
export const formatFcfaPlain = (value) => formatFcfa(value).replace(/[\u202f\u00a0]/g, ' ');
