// Photos : /img/photos/ID.jpg (grande) et /img/thumbs/ID.jpg (miniature).
// Pour en ajouter : déposez les 2 fichiers dans public/img puis ajoutez l'ID dans la catégorie.
export const GROUPS = {
  'Piscine & jardin': [1648, 1649, 1653, 1654, 1655, 1657, 1658, 1664, 1785, 1786, 1787],
  Bâtiment: [1660, 1661, 1666, 1667, 1668, 1679, 1680, 1682, 1683, 1840],
  'Réception & salon': [1684, 1686, 1687, 1688, 1690, 1692, 1750],
  Chambres: [
    1751, 1752, 1753, 1755, 1756, 1763, 1764, 1765, 1772, 1775, 1777, 1788, 1789, 1790, 1792, 1794,
    1795, 1796, 1798, 1800, 1801, 1804, 1805, 1806, 1808, 1841, 1842, 1844,
  ],
  'Salles de bain': [1757, 1759, 1760, 1761, 1770, 1771],
  Restaurant: [1809, 1810, 1811, 1812, 1814, 1815, 1816, 1820, 1822, 1823, 1824, 1825, 1831, 1832, 1834, 1835, 1837],
  'Pâtisserie & crèmerie': [1669, 1670, 1671, 1673, 1676, 1681],
  Supermarché: [1694, 1696, 1697, 1698, 1700, 1702, 1704, 1706, 1708, 1710, 1711, 1712, 1713, 1715, 1716, 1717, 1718, 1719, 1720, 1721],
  'Salle de conférence': [1778, 1779, 1780, 1781, 1783, 1784],
  'Station-service': [1725, 1726, 1728, 1730, 1733, 1838],
  'Canal+ & pièces auto': [1722, 1723, 1724, 1734, 1735, 1736, 1737, 1738, 1740, 1741, 1742],
  Garage: [1743, 1744, 1745, 1746, 1748, 1749],
};

export const CAPS = {
  1679: "Enseigne de l'hôtel",
  1682: "Panneau de l'hôtel",
  1801: 'Chambre 309',
  1772: 'Coffre-fort de la chambre',
  1752: 'Clé magnétique',
  1777: 'Porte-carte de la chambre',
  1751: "Décoration d'une chambre",
  1840: 'Extincteur',
  1750: 'Magazine Entrepreneurs',
  1790: 'Couloir des chambres',
  1788: 'Couloir des chambres',
  1789: 'Couloir des chambres',
  1808: 'Couloir des chambres',
  1692: "L'équipe de la réception",
  1690: "L'équipe de la réception",
  1815: "L'équipe du restaurant",
  1816: "L'équipe du restaurant",
  1820: "L'équipe du restaurant",
  1822: "L'équipe du restaurant",
  1823: "L'équipe du restaurant",
  1676: "L'équipe de la pâtisserie",
  1694: "L'équipe du supermarché",
  1733: 'Bouteilles de gaz',
  1838: 'Pompes de la station-service',
  1722: 'Point de vente Canal+',
  1723: 'Point de vente Canal+',
  1724: 'Point de vente Canal+',
};

export const ITEMS = Object.entries(GROUPS).flatMap(([cat, ids]) =>
  ids.map((id) => ({
    id,
    src: `/img/photos/${id}.jpg`,
    thumb: `/img/thumbs/${id}.jpg`,
    cat,
    alt: CAPS[id] || cat,
    cap: CAPS[id] || cat,
  }))
);

export const CATEGORIES = ['Tout', ...new Set(ITEMS.map((item) => item.cat))];
