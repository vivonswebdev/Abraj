// Tours de l'Horloge (Abraj al-Bait) : étages, tours, ascenseurs, escalators, lieux et sources.
// Repère du relevé de La Mecque : mètres, x vers l'est, y vers le nord. Le Haram est au nord des tours.
// Les contours viennent d'OpenStreetMap. Les ascenseurs du bas, les escalators et les couloirs de B2 à P4 sont à leur place relevée (voir plan.js) ;
// restent estimés : tout ce qui est au-dessus de P4, les ascenseurs des deux Swissôtel et le parking.

// GF : nom écrit sur les panneaux du centre commercial pour le niveau du Haram (G, 0 ou P0 sur certains ascenseurs)
// zf : hauteur vraie dans la tour fermée ; zo : hauteur quand la maquette s'ouvre (étages écartés pour se lire)
export const NIVEAUX = [
  { id: 'B2', n: -2, zf: -13, zo: -58 },
  { id: 'B1', n: -1, zf: -6.5, zo: -30 },
  { id: 'GF', n: 0, zf: .3, zo: 0 },
  { id: 'P1', n: 1, zf: 6.4, zo: 30 },
  { id: 'P2', n: 2, zf: 12.4, zo: 52 },
  { id: 'P3', n: 3, zf: 18.4, zo: 76 },
  { id: 'P4', n: 4, zf: 24.4, zo: 100 },
  { id: 'P5', n: 5, zf: 30.4, zo: 124 },
  { id: 'P6', n: 6, zf: 36.4, zo: 144 },
  { id: 'P7', n: 7, zf: 42.4, zo: 160 },
  { id: 'P8', n: 8, zf: 48.4, zo: 178 },
  { id: 'P9', n: 9, zf: 54.4, zo: 204 },
  { id: 'P10', n: 10, zf: 60.4, zo: 230 },
  { id: 'P11', n: 11, zf: 66.4, zo: 258 },
  { id: 'P12', n: 12, zf: 72.4, zo: 276 },
  { id: 'P13', n: 13, zf: 78.4, zo: 298 },
];
export const parId = Object.fromEntries(NIVEAUX.map(n => [n.id, n]));
export const HAUT = 338; // base des chambres, maquette ouverte

// Contours : socle commun, ailes est et ouest (jusqu'au 7e niveau), langue de parvis vers la porte 1 et palier de l'escalator qui monte du B2
export const SOCLE = [[-190.8, -392.7], [-158.5, -407.4], [-160.3, -452.3], [-161.7, -470.4], [-159.9, -486], [-154.5, -485.6], [-129.5, -502.6], [-109, -506.8], [-29.2, -506.8], [-16.6, -503.2], [13.9, -490.6], [36.4, -486.2], [10.4, -422.9], [2.7, -394.6], [12.6, -391.1], [10.8, -381], [-15.8, -305.3], [-45.7, -329.3], [-102.9, -327.6], [-137.5, -300.3]];
export const AILE_EST = [[30, -470], [17, -438], [44.2, -436.6], [87.2, -423], [115.6, -444.9], [117, -453.9], [108.5, -464.6], [40.7, -485.4]];
export const AILE_OUEST = [[-180.6, -428.1], [-220, -420.1], [-249.3, -452.5], [-240.1, -463.3], [-177.7, -475.8], [-160, -470], [-160, -438], [-140, -438], [-140, -425], [-160, -427]];
export const PARVIS = [[-80, -311], [-43, -311], [-28.2, -252], [-4, -256], [-3, -240], [-25, -239], [-12, -186], [-62, -178]];
export const PORTE1 = [-36, -172], PORTAIL = [-62, -314];

// Un groupe d'ascenseurs. s : milieu de la rangée ; n : où s'ouvrent ses portes ; l : longueur ; nb : nombre de portes ; p : demi-profondeur ;
// d : distance des portes au point d'attente ; e : rangée d'en face, de l'autre côté du même couloir ; az : d'où la caméra regarde
export const attente = L => [L.s[0] + L.n[0] * (L.d || 12), L.s[1] + L.n[1] * (L.d || 12)];

// Tours. a : ascenseur du bas (niveau du Haram ↔ réception) ; b : ascenseur des chambres.
// sansAcces : étage où ses ascenseurs s'arrêtent, mais sur un îlot au milieu de la route : on n'y envoie personne à pied
// rec : étage de la réception ; sur : 2 plusieurs sources concordent, 1 une seule source, 0 inconnu
// ch : chambres, de la première à la dernière hauteur de fenêtre, et nombre d'étages estimé (étages de la tour moins ceux du socle)
export const TOURS = [
  { id: 'zamzam', hotel: 'Pullman Zamzam', nom: 'Zamzam', ar: 'زمزم', c: '#3f8cf0', cote: 'fondDroite', rec: 'P11', sur: 2, a: { s: [-115.1, -419.2], n: [1, 0], l: 11.6, nb: 4, p: 2.2, d: 6.6, az: 0, e: { s: [-102.1, -416.4], l: 17.4, nb: 6 } }, b: { s: [-141, -462], n: [0, 1] }, lob: [[-158, -402], [-98, -402], [-98, -478], [-158, -478]], arrets: ['B2', 'B1', 'GF', 'P3', 'P4', 'P9', 'P10', 'P11'], ch: { z0: 84, z1: 272, n: 44 } },
  { id: 'hajar', hotel: 'Mövenpick Hajar', nom: 'Hajar', ar: 'هاجر', c: '#f28a2e', cote: 'fondGauche', rec: 'P11', sur: 2, a: { s: [-23.7, -414.9], n: [1, 0], l: 17.4, nb: 6, p: 2.2, d: 6.3, az: 0, e: { s: [-11.3, -414.9], l: 17.4, nb: 6 } }, b: { s: [6, -466], n: [0, 1] }, lob: [[-32, -401], [0, -401], [28, -480], [-32, -480]], arrets: ['B2', 'B1', 'GF', 'P3', 'P4', 'P9', 'P10', 'P11'], ch: { z0: 84, z1: 272, n: 44 } },
  { id: 'horloge', hotel: 'Fairmont', nom: 'Horloge', ar: 'الساعة', c: '#e6bb45', cote: 'fond', rec: 'M2', sur: 2, a: { s: [-40.4, -482.6], n: [0, -1], l: 14.7, nb: 5, p: 2.2, d: 6.4, az: -1.57, e: { s: [-41.2, -495.3], l: 19.5, nb: 6 } }, b: { s: [-78, -497], n: [0, 1], l: 24 }, lob: [[-106, -466], [-34, -466], [-34, -504], [-106, -504]], arrets: ['B2', 'GF', 'S2', 'M2'], sansAcces: ['B2'], ch: { z0: 84, z1: 350, n: 64 } },
  { id: 'marwa', hotel: 'Al Marwa Rayhaan', nom: 'Marwa', ar: 'المروة', c: '#e561a4', cote: 'gauche', rec: 'P11', sur: 2, a: { s: [-24.5, -383.2], n: [1, 0], l: 9.5, nb: 3, p: 2.2, d: 7.1, az: 0, e: { s: [-10.1, -383.2], l: 9.5, nb: 3 } }, b: { s: [-13, -350], n: [0, -1] }, lob: [[-40, -326], [-16, -310], [8, -380], [6, -394], [-40, -394]], arrets: ['B2', 'B1', 'GF', 'P3', 'P4', 'P9', 'P10', 'P11'], ch: { z0: 84, z1: 226, n: 33 } },
  { id: 'safa', hotel: 'Raffles Makkah Palace', nom: 'Safa', ar: 'الصفا', c: '#a583f2', cote: 'droite', rec: 'P11', sur: 2, a: { s: [-115, -382], n: [1, 0], l: 16, nb: 5, p: 2.2, d: 6.5, az: 0, e: { s: [-101.8, -382], l: 16, nb: 5 } }, b: { s: [-138, -346], n: [0, -1] }, lob: [[-136, -306], [-98, -330], [-98, -392], [-158, -386]], arrets: ['B2', 'B1', 'GF', 'P3', 'P4', 'P9', 'P10', 'P11'], ch: { z0: 84, z1: 226, n: 33 } },
  { id: 'qibla', hotel: 'Swissôtel Makkah', nom: 'Qibla', ar: 'القبلة', c: '#ef5350', cote: 'ajyad', rec: 'P5', sur: 1, un: 1, a: { s: [74, -456], n: [0, 1] }, lob: [[46, -440], [86, -427], [112, -446], [106, -462], [44, -480]], arrets: ['GF', 'P5'], ch: { z0: 55, z1: 209, n: 38 } },
  { id: 'maqam', hotel: 'Swissôtel Al Maqam', nom: 'Maqam', ar: 'المقام', c: '#a9cf3d', cote: 'khalil', rec: 'P5', sur: 2, a: { s: [-216, -452], n: [0, 1] }, b: { s: [-190, -456], n: [0, 1] }, lob: [[-184, -431], [-219, -424], [-245, -452], [-238, -460], [-180, -472]], arrets: ['B2', 'B1', 'GF', 'P4', 'P5'], ch: { z0: 55, z1: 209, n: 38 } },
];
export const tour = id => TOURS.find(t => t.id === id);
// M2 et S2 sont les numéros propres au Fairmont ; un voyageur situe M2 « environ 8 étages plus haut »
export const FAIRMONT = { M2: 'P8', S2: 'P6' };
export const niveauReel = id => parId[FAIRMONT[id] || id];

// Lieux communs : x, y, étage
export const LIEUX = {
  haram: { p: PORTE1, n: 'GF' }, portail: { p: PORTAIL, n: 'GF' }, infos: { p: [-58.7, -411], n: 'GF' }, courses: { p: [-112, -362], n: 'P1' },
  manger: { p: [-76, -347], n: 'P3' }, wc: { p: [-130.4, -422], n: 'P3' }, priereH: { p: [-74, -346], n: 'P9' }, priereF: { p: [-74, -346], n: 'P10' },
  musee: { p: [-84, -474], n: 'P9' }, taxi: { p: [-67.8, -409], n: 'B2' }, parking: { p: [-3, -459], n: 'B2' }, shorfa: { p: [-70, -350], n: 'P11' }, p13: { p: [-74, -344], n: 'P13' },
};
export const WC = ['P3', 'P4']; // toilettes : même endroit aux deux étages, derrière les ascenseurs de Zamzam
export const PARKING = ['B1', 'B2']; // niveaux -1 et -2 : il descend jusqu'au -2, relevé sur place par Youssef le 1er janvier 2027. Le plan montre la rampe ronde des voitures côté Mövenpick, pas les places : endroit à confirmer
export const MUSEE = { s: [-115.7, -407.4], n: [1, 0], l: 3.6, nb: 1, p: 2.2, d: 6.6, az: 0, arrets: ['GF', 'P9'] }; // porte noire réservée au musée, photographiée à cet endroit
export const VUE = { s: [-115.4, -411.3], n: [1, 0], l: 3.6, nb: 1, p: 2.2, d: 6.6, az: 0, arrets: ['GF', 'P13'] }; // à côté, sous la bannière du café de P13
export const VITRES = [{ id: 'vitres', s: [-50, -382.8], n: [1, 0], l: 7, nb: 2, p: 2, d: 4.9, arrets: ['GF', 'P1', 'P2', 'P3', 'P4'] }, { id: 'verre', s: [-75.3, -407.5], n: [-1, 0], l: 7, nb: 2, p: 2, d: 4.9, arrets: ['GF', 'P1', 'P2', 'P3', 'P4'] }]; // ascenseurs vitrés du centre commercial, au bord de l'atrium

// Escalators. p0 : pied ; p1 : tête ; sur : 2 sur le plan, 1 signalé par un seul visiteur, place estimée ; monte : on ne sait qu'il monte
// ou : centre (atrium), droite et gauche (passages, en venant du Haram), fond (galerie du sud), bord (sortie du B2), estime (place inconnue)
export const ESCALATORS = [
  { de: 'B2', a: 'B1', p0: [-127, -397.4], p1: [-112.5, -397.4], ou: 'droite', sur: 2 },
  { de: 'B1', a: 'GF', p0: [-127, -397.4], p1: [-112.5, -397.4], ou: 'droite', sur: 2 }, { de: 'B1', a: 'GF', p0: [-116.3, -470.9], p1: [-102.3, -465.1], ou: 'fond', sur: 2 },
  { de: 'GF', a: 'P1', p0: [-71, -369.7], p1: [-73.8, -386.5], ou: 'centre', sur: 2 }, { de: 'GF', a: 'P1', p0: [-52.6, -413.9], p1: [-47.7, -397.2], ou: 'centre', sur: 2 },
  { de: 'P1', a: 'P2', p0: [-84, -397.6], p1: [-99.5, -397.6], ou: 'droite', sur: 2 }, { de: 'P1', a: 'P2', p0: [-39.2, -396.4], p1: [-22.8, -396.4], ou: 'gauche', sur: 2 },
  { de: 'P2', a: 'P3', p0: [-84, -397.6], p1: [-99.5, -397.6], ou: 'droite', sur: 2 }, { de: 'P2', a: 'P3', p0: [-39.2, -396.4], p1: [-22.8, -396.4], ou: 'gauche', sur: 2 },
  { de: 'P3', a: 'P4', p0: [-112.9, -397.5], p1: [-128.4, -397.5], ou: 'droite', sur: 2 },
  { de: 'P9', a: 'P10', p0: [-76, -388], p1: [-76, -372], ou: 'estime', sur: 1 }, { de: 'P10', a: 'P11', p0: [-48, -372], p1: [-48, -388], ou: 'estime', sur: 1 },
  { de: 'B2', a: 'GF', p0: [-19.6, -306], p1: [-12, -255], ou: 'bord', sur: 2, monte: 1 },
];

// Points de vue. p, n, h : place, direction et hauteur estimées, pour la vue simulée ; but : destination du guidage ; carte : recherche Google Maps ; site : visite 3D
export const VUES = [
  { id: 'moment', but: 'p13', p: [-74, -327], n: [.12, .99], h: 80 }, { id: 'terrasse', but: 'musee', p: [-69, -455], n: [.12, .99], h: 426 }, { id: 'shorfa', but: 'shorfa', p: [-74, -326], n: [.12, .99], h: 68 }, { id: 'albayt', but: 'albayt', p: [-29, -314], n: [-.2, .98], h: 68 }, { id: 'viewterrace', but: 'terrasseF' }, { id: 'prieres', but: 'priereH', p: [-74, -327], n: [.12, .99], h: 56 },
  { id: 'sky', groupe: 'pres', carte: 'Address Jabal Omar Makkah' }, { id: 'omar', groupe: 'pres', carte: 'Jabal Omar Makkah restaurants' },
  { id: 'hira', groupe: 'visites', carte: 'Jabal al-Nour Makkah', site: 'hira' }, { id: 'thawr', groupe: 'visites', carte: 'Jabal Thawr Makkah', site: 'thawr' }, { id: 'arafat', groupe: 'visites', carte: 'Mount Arafat', site: 'arafat' }, { id: 'mina', groupe: 'visites', carte: 'Mina Makkah', site: 'mina' },
];

export const SOURCES = [
  ['Scribd, plan du centre commercial tel que construit', 'https://www.scribd.com/document/977563726/Abraj-Al-Bait-Mall-Layout'],
  ['The Clock Towers, centre commercial', 'https://theclocktowers.com/shopping-center/'],
  ['darbiya, le centre commercial étage par étage, et les boutiques', 'https://www.darbiya.com/saudi-arabia/makkah/shops/clock-tower-mall'],
  ['Fresha, coiffeur 30 Degrees', 'https://www.fresha.com/a/30-degrees-clock-tower-makkah-clock-towers-jwfcg8h7'],
  ['Agence de presse saoudienne, ascenseurs et escalators', 'https://www.spa.gov.sa/1041779'],
  ['Tripadvisor, escalator du B2 et salles de prière', 'https://www.tripadvisor.com/ShowUserReviews-g293993-d2590226-r273225689-Pullman_Zamzam_Makkah-Mecca_Makkah_Province.html'],
  ['Tripadvisor, ascenseurs vitrés', 'https://www.tripadvisor.com/ShowUserReviews-g293993-d3533520-r454685227-Abraj_Al_Bait_Towers-Mecca_Makkah_Province.html'],
  ['Tripadvisor, Pullman Zamzam', 'https://www.tripadvisor.com/ShowUserReviews-g293993-d2590226-r670881808-Pullman_Zamzam_Makkah-Mecca_Makkah_Province.html'],
  ['Tripadvisor, Mövenpick Hajar', 'https://www.tripadvisor.com/Hotel_Feature-g293993-d1382757-zft6216-Movenpick_Hotel_Residences_Hajar_Tower_Makkah.html'],
  ['Tripadvisor, Al Marwa Rayhaan', 'https://www.tripadvisor.com/ShowUserReviews-g293993-d1595290-r578319827-Al_Marwa_Rayhaan_by_Rotana-Mecca_Makkah_Province.html'],
  ['Tripadvisor, Fairmont', 'https://www.tripadvisor.com/ShowUserReviews-g293993-d1933375-r237114317-Makkah_Clock_Royal_Tower_A_Fairmont_Hotel-Mecca_Makkah_Province.html'],
  ['Tripadvisor, réception du Swissôtel Al Maqam', 'https://www.tripadvisor.com/ShowUserReviews-g293993-d12346302-r981894132-Swissotel_Al_Maqam_Makkah-Mecca_Makkah_Province.html'],
  ['KONE, ascenseurs et escalators du socle', 'https://kone.co.uk/stories-and-references/references/makkah-clock-royal-tower.aspx'],
  ['Accor, Swissôtel Makkah', 'https://all.accor.com/hotel/A5B9/index.en.shtml'],
  ['TravAir, entrées des deux Swissôtel', 'https://travair.co.uk/blog/swissotel-makkah-vs-al-maqam-entrances'],
  ['Hotels in Makkah, Swissôtel Makkah', 'https://www.hotelsinmakkah.com/blog/swissotel-makkah-location/'],
  ['UmrahMyWay, musée et terrasse de l’Horloge', 'https://umrahmyway.com/clock-tower-museum-makkah/'],
  ['Beyond Makkah, Cafe Moment', 'https://beyondmakkah.com/ar/visit/food/cafe-moment'],
  ['Mama Ghazzel, étage 13', 'https://www.mama-ghazzel.com/makkah'],
  ['Hujjaj Umrah Taxi, restaurants avec vue', 'https://hujjajumrahtaxi.com/where-to-eat-in-makkah'],
  ['Welcome Saudi, The View Terrace', 'https://welcomesaudi.com/restaurant/the-view-terrace-fairmont-clock-royal-tower-makkah'],
  ['Arab News, Sky Mussallah', 'https://arabnews.com/node/2445761/amp'],
  ['Guinness World Records, salle de prière suspendue', 'https://guinnessworldrecords.com/world-records/760073-highest-prayer-room-within-a-skybridge'],
  ['Travksa, restaurants de La Mecque', 'https://www.travksa.com/2021/09/The-best-restaurants-in-Mecca.html'],
  ['Traveldiv, entrée du parking', 'https://www.traveldiv.com/%D8%A7%D9%81%D8%B6%D9%84-%D9%88-%D8%A7%D8%AC%D9%85%D9%84-%D9%81%D9%86%D8%A7%D8%AF%D9%82-%D9%85%D9%83%D8%A9/'],
  ['Ask Makkah, tarif du parking', 'https://www.tiktok.com/@ask.makkah/video/7609102433297403156'],
  ['Wikipédia, hauteur et étages des tours', 'https://en.wikipedia.org/wiki/The_Clock_Towers'],
];
