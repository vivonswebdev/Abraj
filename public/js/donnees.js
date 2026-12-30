// Tours de l'Horloge (Abraj al-Bait) : étages, tours, ascenseurs et sources.
// Repère du relevé de La Mecque : mètres, x vers l'est, y vers le nord. Le Haram est au nord des tours.
// Les contours viennent d'OpenStreetMap ; la place exacte des ascenseurs et des escalators est déduite de l'emplacement des tours.

// zf : hauteur vraie dans la tour fermée ; zo : hauteur quand la maquette s'ouvre (étages écartés pour se lire)
export const NIVEAUX = [
  { id: 'B2', n: -2, zf: -13, zo: -58 },
  { id: 'B1', n: -1, zf: -6.5, zo: -30 },
  { id: 'P0', n: 0, zf: .3, zo: 0 },
  { id: 'P1', n: 1, zf: 7.2, zo: 30 },
  { id: 'P2', n: 2, zf: 14.4, zo: 52 },
  { id: 'P3', n: 3, zf: 21.6, zo: 76 },
  { id: 'P4', n: 4, zf: 28.8, zo: 100 },
  { id: 'P5', n: 5, zf: 36, zo: 124 },
  { id: 'P6', n: 6, zf: 43.2, zo: 144 },
  { id: 'P7', n: 7, zf: 50.4, zo: 160 },
  { id: 'P8', n: 8, zf: 57.6, zo: 178 },
  { id: 'P9', n: 9, zf: 64.8, zo: 204 },
  { id: 'P10', n: 10, zf: 72, zo: 230 },
  { id: 'P11', n: 11, zf: 79.2, zo: 258 },
];
export const parId = Object.fromEntries(NIVEAUX.map(n => [n.id, n]));
export const HAUT = 300; // base des chambres, maquette ouverte

// Contours : socle commun, ailes est et ouest (jusqu'au 7e niveau), langue de parvis vers la porte 1
export const SOCLE = [[-190.8, -392.7], [-158.5, -407.4], [-160.3, -452.3], [-161.7, -470.4], [-159.9, -486], [-154.5, -485.6], [-129.5, -502.6], [-109, -506.8], [-29.2, -506.8], [-16.6, -503.2], [13.9, -490.6], [36.4, -486.2], [10.4, -422.9], [2.7, -394.6], [12.6, -391.1], [10.8, -381], [-15.8, -305.3], [-45.7, -329.3], [-102.9, -327.6], [-137.5, -300.3]];
export const AILE_EST = [[30, -470], [17, -438], [44.2, -436.6], [87.2, -423], [115.6, -444.9], [117, -453.9], [108.5, -464.6], [40.7, -485.4]];
export const AILE_OUEST = [[-180.6, -428.1], [-220, -420.1], [-249.3, -452.5], [-240.1, -463.3], [-177.7, -475.8], [-160, -470], [-159, -432]];
export const PARVIS = [[-88, -326], [-45, -328], [-12, -186], [-62, -178]];
export const PORTE1 = [-36, -172], PORTAIL = [-66, -322];

// Tours. a : ascenseur du bas (niveau du Haram ↔ réception) ; b : ascenseur des chambres.
// rec : étage de la réception ; sur : 2 plusieurs sources concordent, 1 une seule source, 0 inconnu
export const TOURS = [
  { id: 'zamzam', hotel: 'Pullman Zamzam', nom: 'Zamzam', ar: 'زمزم', c: '#3f8cf0', cote: 'fondDroite', rec: 'P11', sur: 2, a: { s: [-117, -440], n: [1, 0] }, b: { s: [-141, -462], n: [0, 1] }, lob: [[-158, -402], [-108, -402], [-108, -478], [-158, -478]], arrets: ['B2', 'P0', 'P3', 'P4', 'P9', 'P10', 'P11'] },
  { id: 'hajar', hotel: 'Mövenpick Hajar', nom: 'Hajar', ar: 'هاجر', c: '#f28a2e', cote: 'fondGauche', rec: 'P11', sur: 2, a: { s: [-23, -440], n: [-1, 0] }, b: { s: [6, -466], n: [0, 1] }, lob: [[-32, -416], [8, -416], [28, -480], [-32, -480]], arrets: ['B2', 'P0', 'P3', 'P4', 'P9', 'P10', 'P11'] },
  { id: 'horloge', hotel: 'Fairmont', nom: 'Horloge', ar: 'الساعة', c: '#e6bb45', cote: 'fond', rec: 'M2', sur: 2, a: { s: [-70, -462], n: [0, 1], l: 20 }, b: { s: [-70, -496], n: [0, 1], l: 24 }, lob: [[-106, -466], [-34, -466], [-34, -504], [-106, -504]], arrets: ['B2', 'P0', 'S2', 'M2'] },
  { id: 'marwa', hotel: 'Al Marwa Rayhaan', nom: 'Marwa', ar: 'المروة', c: '#e561a4', cote: 'gauche', rec: 'P11', sur: 2, a: { s: [-26, -376], n: [-1, 0] }, b: { s: [-13, -350], n: [0, -1] }, lob: [[-40, -326], [-16, -310], [8, -380], [6, -394], [-40, -394]], arrets: ['B2', 'P0', 'P3', 'P4', 'P9', 'P10', 'P11'] },
  { id: 'safa', hotel: 'Raffles Makkah Palace', nom: 'Safa', ar: 'الصفا', c: '#a583f2', cote: 'droite', rec: 'P11', sur: 2, a: { s: [-117, -376], n: [1, 0] }, b: { s: [-138, -346], n: [0, -1] }, lob: [[-136, -306], [-104, -328], [-104, -394], [-158, -386]], arrets: ['B2', 'P0', 'P3', 'P4', 'P9', 'P10', 'P11'] },
  { id: 'qibla', hotel: 'Swissôtel Makkah', nom: 'Qibla', ar: 'القبلة', c: '#ef5350', cote: 'ajyad', rec: 'P5', sur: 1, un: 1, a: { s: [74, -456], n: [0, 1] }, lob: [[46, -440], [86, -427], [112, -446], [106, -462], [44, -480]], arrets: ['P0', 'P5'] },
  { id: 'maqam', hotel: 'Swissôtel Al Maqam', nom: 'Maqam', ar: 'المقام', c: '#a9cf3d', cote: 'khalil', rec: null, sur: 0, a: { s: [-216, -452], n: [0, 1] }, b: { s: [-190, -456], n: [0, 1] }, lob: [[-184, -431], [-219, -424], [-245, -452], [-238, -460], [-180, -472]], arrets: ['B2', 'P0', 'P5'] },
];
export const tour = id => TOURS.find(t => t.id === id);
// M2 et S2 sont les numéros propres au Fairmont ; un voyageur situe M2 « environ 8 étages plus haut »
export const FAIRMONT = { M2: 'P8', S2: 'P6' };
export const niveauReel = id => parId[FAIRMONT[id] || id];

// Lieux communs : x, y, étage
export const LIEUX = {
  haram: { p: PORTE1, n: 'P0' },
  portail: { p: PORTAIL, n: 'P0' },
  manger: { p: [-92, -412], n: 'P3' },
  wc: { p: [-48, -414], n: 'P4' },
  priereH: { p: [-74, -346], n: 'P9' },
  priereF: { p: [-74, -346], n: 'P10' },
  musee: { p: [-84, -474], n: 'P9' },
  taxi: { p: [-70, -392], n: 'B2' },
};
export const MUSEE = { s: [-45, -462], n: [0, 1] }; // ascenseurs réservés au musée
// Escalators du centre commercial : un par étage, P0 à P4 ; puis entre les réceptions et les salles de prière
export const ESCALATORS = [
  { de: 'P0', a: 'P1', x: -78, y0: -388, y1: -418 }, { de: 'P1', a: 'P2', x: -62, y0: -418, y1: -388 },
  { de: 'P2', a: 'P3', x: -78, y0: -388, y1: -418 }, { de: 'P3', a: 'P4', x: -62, y0: -418, y1: -388 },
  { de: 'P9', a: 'P10', x: -78, y0: -388, y1: -418 }, { de: 'P10', a: 'P11', x: -62, y0: -418, y1: -388 },
];

export const SOURCES = [
  ['The Clock Towers, centre commercial', 'https://theclocktowers.com/shopping-center/'],
  ['Accor, Swissôtel Makkah', 'https://all.accor.com/hotel/A5B9/index.en.shtml'],
  ['TravAir, entrées des deux Swissôtel', 'https://travair.co.uk/blog/swissotel-makkah-vs-al-maqam-entrances'],
  ['Hotels in Makkah, Swissôtel Makkah', 'https://www.hotelsinmakkah.com/blog/swissotel-makkah-location/'],
  ['Tripadvisor, Pullman Zamzam', 'https://www.tripadvisor.com/ShowUserReviews-g293993-d2590226-r670881808-Pullman_Zamzam_Makkah-Mecca_Makkah_Province.html'],
  ['Tripadvisor, Mövenpick Hajar', 'https://www.tripadvisor.com/Hotel_Feature-g293993-d1382757-zft6216-Movenpick_Hotel_Residences_Hajar_Tower_Makkah.html'],
  ['Tripadvisor, Al Marwa Rayhaan', 'https://www.tripadvisor.com/ShowUserReviews-g293993-d1595290-r578319827-Al_Marwa_Rayhaan_by_Rotana-Mecca_Makkah_Province.html'],
  ['Tripadvisor, Fairmont', 'https://www.tripadvisor.com/ShowUserReviews-g293993-d1933375-r237114317-Makkah_Clock_Royal_Tower_A_Fairmont_Hotel-Mecca_Makkah_Province.html'],
  ['UmrahMyWay, musée de l’Horloge', 'https://umrahmyway.com/clock-tower-museum-makkah/'],
];
