// Textes des commerces utiles, une langue par bloc. l : [nom, où c'est, ce qu'il faut savoir s'il y a quelque chose à savoir]
// Pour les boutiques du dehors, « où c'est » se lit après « à droite des tours » ou « longe les tours ».
export const BOUTIQUES_T = {
  fr: {
    titre: 'Boutiques utiles', tout: 'Tout', note: 'Étages et places de décembre 2026, à 10 ou 20 m près. Vérifie les horaires sur place.', dehors: 'Dehors', cote: 'À droite des tours en venant du Haram.', parHaram: 'Longe les tours par la droite, sans entrer.', parSortie: 'En sortant, tourne à gauche et longe les tours.',
    demander: 'Le centre a aussi un bureau de change, un centre médical et une garderie, mais leur place n’est pas confirmée. Demande au comptoir d’information, à GF.',
    genres: { pharmacie: 'Pharmacie', coiffeur: 'Coiffeur', laverie: 'Laverie', argent: 'Distributeur', sim: 'Carte SIM', courses: 'Courses', manger: 'Manger' },
    l: {
      halawani: ['Pharmacie Halawani', 'À gauche du centre, dans le passage vers les ascenseurs Al Marwa.'], zahrat: ['Pharmacie Zahrat Alrawdah', 'C’est vers le milieu.', 'Fauteuils roulants en vitrine.'], nahdi: ['Pharmacie Nahdi', 'C’est tout au bout, à côté d’AlBaik.', 'Fauteuils roulants en vitrine. Une autre Nahdi est signalée à GF, près d’un escalator.'],
      coiffeur: ['Coiffeur 30 Degrees', 'Juste à gauche de l’entrée, en venant du Haram.', 'Salon pour hommes, ouvert jour et nuit d’après sa page de réservation. Compte 20 à 40 riyals.'],
      zamzamL: ['Laverie Zamzam', 'Dans le souk, côté Haram.', 'Lavage et repassage.'], meccaL: ['Laverie Mecca', 'Dans le souk, après le centre, vers le fond.', 'Lavage et repassage.'], parisL: ['Laverie Paris', 'Dans le souk, tout au fond.'],
      rajhi: ['Distributeurs Al Rajhi', 'C’est au premier angle.', 'Retraits et dépôts.'], snb: ['Distributeurs SNB AlAhli', 'Au pied des escalators de droite.', 'Une table de Corans est à côté.'], mobily: ['Boutique Mobily', 'C’est au début.', 'Pour une carte SIM, apporte ton passeport.'],
      bindawood: ['Supermarché Bin Dawood', 'À droite du centre, en venant du Haram.', 'Eau, courses et valises.'], albaik: ['AlBaik', 'C’est tout au bout, à côté de la pharmacie Nahdi.', 'Poulet et plats rapides.'], resto: ['Restaurants de P3 et P4', 'Sur tout l’étage, autour du centre.', 'Burger King est à P3.'],
    },
  },
  ar: {
    titre: 'متاجر تفيدك', tout: 'الكل', note: 'الأدوار والأماكن من ديسمبر 2026، بفارق 10 إلى 20 مترًا. تأكد من أوقات العمل في المكان.', dehors: 'في الخارج', cote: 'على يمين الأبراج وأنت قادم من الحرم.', parHaram: 'امشِ بمحاذاة الأبراج من جهة اليمين دون أن تدخل.', parSortie: 'عند الخروج انعطف يسارًا وامشِ بمحاذاة الأبراج.',
    demander: 'في المركز أيضًا مكتب صرافة ومركز طبي وحضانة أطفال، لكن أماكنها غير مؤكدة. اسأل مكتب الاستعلامات في GF.',
    genres: { pharmacie: 'صيدلية', coiffeur: 'حلاق', laverie: 'مغسلة', argent: 'صراف آلي', sim: 'شريحة جوال', courses: 'بقالة', manger: 'طعام' },
    l: {
      halawani: ['صيدلية حلواني', 'على يسار الوسط، في الممر المؤدي إلى مصاعد المروة ريحان.'], zahrat: ['صيدلية زهرة الروضة', 'في منتصف الواجهة تقريبًا.', 'كراسٍ متحركة معروضة في الواجهة.'], nahdi: ['صيدلية النهدي', 'في آخر الواجهة، بجانب البيك.', 'كراسٍ متحركة معروضة في الواجهة. وذُكر فرع آخر للنهدي في GF قرب سلّم كهربائي.'],
      coiffeur: ['حلاق 30 درجة', 'على يسار المدخل مباشرة وأنت قادم من الحرم.', 'صالون للرجال، مفتوح ليلًا ونهارًا حسب صفحة الحجز. السعر بين 20 و40 ريالًا.'],
      zamzamL: ['مغسلة زمزم', 'في السوق، من جهة الحرم.', 'غسيل وكيّ.'], meccaL: ['مغسلة مكة', 'في السوق، بعد الوسط باتجاه آخر الممر.', 'غسيل وكيّ.'], parisL: ['مغسلة باريس', 'في السوق، في آخر الممر.'],
      rajhi: ['صرافات الراجحي', 'عند الزاوية الأولى.', 'سحب وإيداع.'], snb: ['صرافات البنك الأهلي', 'أسفل السلالم الكهربائية اليمنى.', 'بجانبها طاولة للمصاحف.'], mobily: ['فرع موبايلي', 'في أول الواجهة.', 'لشراء شريحة أحضر جواز سفرك.'],
      bindawood: ['سوبرماركت بن داود', 'على يمين الوسط وأنت قادم من الحرم.', 'ماء ومواد غذائية وحقائب سفر.'], albaik: ['البيك', 'في آخر الواجهة، بجانب صيدلية النهدي.', 'دجاج ووجبات سريعة.'], resto: ['مطاعم P3 وP4', 'في الدور كله حول الوسط.', 'برجر كنج في P3.'],
    },
  },
  en: {
    titre: 'Useful shops', tout: 'All', note: 'Floors and spots from December 2026, within 10 to 20\u00a0m. Check opening hours on site.', dehors: 'Outside', cote: 'On the right of the towers, coming from the Haram.', parHaram: 'Follow the towers on their right-hand side, without going in.', parSortie: 'Once outside, turn left and follow the towers.',
    demander: 'The mall also has a money exchange, a medical centre and a nursery, but where they are is not confirmed. Ask at the information desk on GF.',
    genres: { pharmacie: 'Pharmacy', coiffeur: 'Barber', laverie: 'Laundry', argent: 'Cash machine', sim: 'SIM card', courses: 'Groceries', manger: 'Food' },
    l: {
      halawani: ['Halawani Pharmacy', 'Left of the centre, in the passage to the Al Marwa lifts.'], zahrat: ['Zahrat Alrawdah Pharmacy', 'It is about halfway along.', 'Wheelchairs on display.'], nahdi: ['Nahdi Pharmacy', 'It is right at the end, next to AlBaik.', 'Wheelchairs on display. Another Nahdi is reported on GF, near an escalator.'],
      coiffeur: ['30 Degrees barber', 'Just left of the entrance, coming from the Haram.', 'Men’s salon, open day and night according to its booking page. Allow 20 to 40 riyals.'],
      zamzamL: ['Zamzam Laundry', 'In the souq, on the Haram side.', 'Washing and ironing.'], meccaL: ['Mecca Laundry', 'In the souq, past the centre, towards the back.', 'Washing and ironing.'], parisL: ['Paris Laundry', 'In the souq, right at the back.'],
      rajhi: ['Al Rajhi cash machines', 'They are at the first corner.', 'Withdrawals and deposits.'], snb: ['SNB AlAhli cash machines', 'At the foot of the right-hand escalators.', 'There is a table of Qur’ans beside them.'], mobily: ['Mobily shop', 'It is near the start.', 'For a SIM card, bring your passport.'],
      bindawood: ['Bin Dawood supermarket', 'Right of the centre, coming from the Haram.', 'Water, groceries and suitcases.'], albaik: ['AlBaik', 'It is right at the end, next to Nahdi Pharmacy.', 'Chicken and fast food.'], resto: ['Restaurants on P3 and P4', 'All over the floor, around the centre.', 'Burger King is on P3.'],
    },
  },
  nl: {
    titre: 'Handige winkels', tout: 'Alles', note: 'Verdiepingen en plekken van december 2026, op 10 tot 20\u00a0m nauwkeurig. Controleer de openingstijden ter plaatse.', dehors: 'Buiten', cote: 'Rechts van de torens als je van de Haram komt.', parHaram: 'Loop rechts langs de torens, zonder naar binnen te gaan.', parSortie: 'Ga buiten naar links en loop langs de torens.',
    demander: 'Het centrum heeft ook een wisselkantoor, een medisch centrum en kinderopvang, maar hun plek is niet bevestigd. Vraag het aan de infobalie op GF.',
    genres: { pharmacie: 'Apotheek', coiffeur: 'Kapper', laverie: 'Wasserij', argent: 'Geldautomaat', sim: 'Simkaart', courses: 'Boodschappen', manger: 'Eten' },
    l: {
      halawani: ['Apotheek Halawani', 'Links van het midden, in de doorgang naar de liften van Al Marwa.'], zahrat: ['Apotheek Zahrat Alrawdah', 'Ongeveer halverwege.', 'Rolstoelen in de etalage.'], nahdi: ['Apotheek Nahdi', 'Helemaal aan het einde, naast AlBaik.', 'Rolstoelen in de etalage. Er is nog een Nahdi gemeld op GF, bij een roltrap.'],
      coiffeur: ['Kapper 30 Degrees', 'Vlak links van de ingang als je van de Haram komt.', 'Herensalon, volgens de boekingspagina dag en nacht open. Reken op 20 tot 40 riyal.'],
      zamzamL: ['Wasserij Zamzam', 'In de soek, aan de kant van de Haram.', 'Wassen en strijken.'], meccaL: ['Wasserij Mecca', 'In de soek, voorbij het midden, naar achteren.', 'Wassen en strijken.'], parisL: ['Wasserij Paris', 'In de soek, helemaal achteraan.'],
      rajhi: ['Geldautomaten Al Rajhi', 'Bij de eerste hoek.', 'Opnemen en storten.'], snb: ['Geldautomaten SNB AlAhli', 'Onder aan de rechter roltrappen.', 'Ernaast staat een tafel met Korans.'], mobily: ['Winkel van Mobily', 'Vlak na het begin.', 'Neem voor een simkaart je paspoort mee.'],
      bindawood: ['Supermarkt Bin Dawood', 'Rechts van het midden als je van de Haram komt.', 'Water, boodschappen en koffers.'], albaik: ['AlBaik', 'Helemaal aan het einde, naast apotheek Nahdi.', 'Kip en fastfood.'], resto: ['Restaurants op P3 en P4', 'Op de hele verdieping, rond het midden.', 'Burger King zit op P3.'],
    },
  },
};
