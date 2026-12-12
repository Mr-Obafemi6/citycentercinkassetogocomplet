// Prix en FCFA. guests = capacité d'après le lit (1 grand lit ou 2 lits = 2 personnes).
// Les textes sont en français : la traduction anglaise vient du dictionnaire i18n.
export const ROOMS = [
  {
    name: 'Chambre beige',
    tag: 'Beige',
    type: 'Chambre',
    guests: 2,
    price: 15000,
    eq: 'Grand lit · Télévision · Bureau · Fauteuil',
    desc: 'Chambre aux murs beiges avec un grand lit, un bureau avec télévision et un fauteuil en cuir.',
    photos: [1753, 1755, 1756, 1775],
  },
  {
    name: 'Chambre bleue',
    tag: 'Bleue',
    type: 'Chambre',
    guests: 2,
    price: 17500,
    eq: 'Grand lit · Télévision',
    desc: 'Chambre aux murs bleu-gris avec un grand lit et une télévision murale.',
    photos: [1794, 1792, 1795, 1796, 1804, 1801],
  },
  {
    name: 'Chambre grise',
    tag: 'Deux lits',
    type: 'Chambre',
    guests: 2,
    price: 22500,
    eq: 'Deux lits · Télévision',
    desc: 'Chambre aux murs gris avec deux lits, une télévision et un portemanteau.',
    photos: [1798, 1800],
  },
  {
    name: 'Chambre aux lits colorés',
    tag: 'Lits colorés',
    type: 'Chambre',
    guests: 2,
    price: 22500,
    eq: 'Deux lits',
    desc: 'Chambre avec deux lits aux couvertures colorées.',
    photos: [1841, 1842, 1844],
  },
  {
    name: 'Chambre et salon',
    tag: 'Salon',
    type: 'Chambre et salon',
    guests: 2,
    price: 25000,
    eq: 'Grand lit · Coin salon',
    desc: 'Chambre avec un grand lit et un coin salon avec canapés en cuir, aux murs verts.',
    photos: [1805, 1806],
  },
  {
    name: 'Chambre beige avec climatiseur',
    tag: 'Climatiseur',
    type: 'Chambre',
    guests: 2,
    price: 35000,
    eq: 'Grand lit · Télévision · Bureau · Fauteuils · Climatiseur',
    desc: 'Chambre avec un grand lit, un bureau avec télévision, des fauteuils en cuir, des rideaux et un climatiseur.',
    photos: [1763, 1764, 1765],
  },
];

// Chambres mises en avant sur la page d'accueil.
export const FEATURED_ROOMS = ['Chambre beige', 'Chambre bleue', 'Chambre et salon'];

// Message WhatsApp prêt à envoyer pour une chambre.
// `tf(fr, en)` traduit les contenus venus de la base (repli sur `t`).
export function roomBookingText(room, lang, tf) {
  const tr = (fr, en) => (tf ? tf(fr, en) : fr);
  const price = room.price != null ? `${room.price.toLocaleString('fr-FR')} FCFA`.replace(/[\u202f\u00a0]/g, ' ') : null;
  if (lang === 'en') {
    return [
      `Hello, I would like to book: ${tr(room.name, room.nameEn)}.`,
      room.guests != null ? `- Capacity: ${room.guests} guests` : null,
      `- Features: ${tr(room.eq, room.eqEn)}`,
      price ? `- Rate: ${price} / night` : '- Rate: please let me know the price per night',
      '- Dates: (to be specified)',
      'Could you please confirm availability and the next steps? Thank you.',
    ]
      .filter(Boolean)
      .join('\n');
  }
  return [
    `Bonjour, je souhaite réserver : ${tr(room.name, room.nameEn)}.`,
    room.guests != null ? `- Capacité : ${room.guests} personnes` : null,
    `- Équipements : ${tr(room.eq, room.eqEn)}`,
    price ? `- Tarif : ${price} / nuit` : "- Tarif : merci de m'indiquer le prix par nuit",
    '- Dates souhaitées : (à préciser)',
    'Pouvez-vous me confirmer la disponibilité et la marche à suivre ? Merci.',
  ]
    .filter(Boolean)
    .join('\n');
}
