// Commerces utiles des tours : genre, étage, place. Les noms et les phrases sont dans textes-boutiques.js.
// Étages et positions GPS lus sur les fiches de darbiya.com (passage du 17 décembre 2026) ; 30 Degrees : Fresha et le récit d'un visiteur de 2026.
// Un GPS de téléphone se trompe de 10 à 20 m : chaque point est ramené à la boutique la plus proche sur le plan, ou sur la façade.
// Aucune dépendance. Repère : mètres, x vers l'est, y vers le nord, comme donnees.js.
// p : où l'on arrive à pied ; e : où se pose l'enseigne ; dehors : le long de la façade ouest, sans entrer ; but : trajet qui existait déjà

// façade ouest (bord extérieur sur OpenStreetMap), de l'angle nord (s = 0) à l'angle sud (s = 109) ; m : distance devant le mur
const FACADE = (s, m) => [+(-146 - .505 * s - .8634 * m).toFixed(1), +(-293 - .8634 * s + .505 * m).toFixed(1)];
const dehors = s => ({ n: 'GF', dehors: 1, p: FACADE(s, 10), e: FACADE(s, 6) });

export const GENRES = ['pharmacie', 'coiffeur', 'laverie', 'argent', 'sim', 'courses', 'manger'];
export const TEINTE = { pharmacie: '#1f9d63', coiffeur: '#c2474a', laverie: '#2f6fd0', argent: '#b9801f', sim: '#8156b8', courses: '#5f8f2f', manger: '#d9702b' };
export const BOUTIQUES = [
  { id: 'halawani', g: 'pharmacie', nom: 'Halawani', ar: 'حلواني', n: 'GF', p: [-41, -362.9], e: [-36.5, -369.3] },
  { id: 'zahrat', g: 'pharmacie', nom: 'Zahrat Alrawdah', ar: 'زهرة الروضة', ...dehors(73) },
  { id: 'nahdi', g: 'pharmacie', nom: 'Nahdi', ar: 'النهدي', ...dehors(94) },
  { id: 'coiffeur', g: 'coiffeur', nom: '30 Degrees', ar: '30 درجة', n: 'GF', p: [-38, -323.4], e: [-37, -330.5] },
  { id: 'zamzamL', g: 'laverie', nom: 'Zamzam Laundry', ar: 'مغسلة زمزم', n: 'B1', p: [-79.3, -349], e: [-73.8, -349] },
  { id: 'meccaL', g: 'laverie', nom: 'Mecca Laundry', ar: 'مغسلة مكة', n: 'B1', p: [-90.9, -427], e: [-95.3, -423.6] },
  { id: 'parisL', g: 'laverie', nom: 'Paris Laundry', ar: 'مغسلة باريس', n: 'B1', p: [-98.2, -461.5], e: [-103.2, -455.4] },
  { id: 'rajhi', g: 'argent', nom: 'Al Rajhi', ar: 'الراجحي', ...dehors(4) },
  { id: 'snb', g: 'argent', nom: 'SNB AlAhli', ar: 'البنك الأهلي', n: 'B1', p: [-122.5, -393.3], e: [-125.5, -388.2] },
  { id: 'mobily', g: 'sim', nom: 'Mobily', ar: 'موبايلي', ...dehors(38) },
  { id: 'bindawood', g: 'courses', nom: 'Bin Dawood', ar: 'بن داود', n: 'P1', but: 'courses', p: [-112, -362], e: [-121, -358] },
  { id: 'albaik', g: 'manger', nom: 'AlBaik', ar: 'البيك', ...dehors(104.5) },
  { id: 'resto', g: 'manger', nom: '', ar: '', n: 'P3', but: 'manger', p: [-76, -347], e: null },
];
export const boutique = id => BOUTIQUES.find(b => b.id === id);

// Pictogrammes dessinés ici, sans logo : les mêmes sur les boutons et sur la maquette (carré de 24, au trait)
export const PICTO = {
  pharmacie: 'M9.2 3.6h5.6v5.6h5.6v5.6h-5.6v5.6H9.2v-5.6H3.6V9.2h5.6z',
  coiffeur: 'M3.6 6.6a2.7 2.7 0 1 0 5.4 0a2.7 2.7 0 1 0-5.4 0M3.6 17.4a2.7 2.7 0 1 0 5.4 0a2.7 2.7 0 1 0-5.4 0M8.5 8.2 20.2 18.4M8.5 15.8 20.2 5.6',
  laverie: 'M4.6 3.2h14.8v17.6H4.6zM7.4 13.4a4.6 4.6 0 1 0 9.2 0a4.6 4.6 0 1 0-9.2 0M7.9 6.2h.1M11.2 6.2h5M7.7 13.6c1.5-1.2 2.9-1.2 4.3 0s2.8 1.2 4.3 0',
  argent: 'M2.9 6.2h18.2v11.6H2.9zM9.3 12a2.7 2.7 0 1 0 5.4 0a2.7 2.7 0 1 0-5.4 0M6.1 12h.1M17.8 12h.1',
  sim: 'M6 3.4h8.2L18.4 7.6v13H6zM9 11.6h6.4v5.8H9zM12.2 11.6v5.8M9 14.5h6.4',
  courses: 'M3 5h2.4l2.2 10.5h9.6L19.5 8H6.2M7.7 19.2a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0-2.6 0M14.7 19.2a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0-2.6 0',
  manger: 'M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21v-7M17 14c-2 0-3-1.8-3-5.5S15.3 3 17 3z',
};
