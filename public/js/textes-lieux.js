// Textes de « Ma vue » et « À voir », une langue par bloc.
export const LIEUX_T = {
  fr: {
    onglets: { guide: 'Guide', boutiques: 'Boutiques', vue: 'Ma vue', voir: 'À voir' },
    mv: {
      titre: 'Ma vue', charge: 'Préparation de la vue', echec: 'La vue n’a pas pu se charger.', hotels: 'Hôtel', etage: n => `Étage ${n}`, sur: n => `sur ${n}`, haut: h => `${h} m de haut`, plus: 'Un étage plus haut', moins: 'Un étage plus bas', mieux: 'Meilleure vue', plan: 'Plan de la tour : place de ta fenêtre', touche: 'Touche le côté de ta fenêtre', approcher: 'Approcher la Kaaba', large: 'Vue normale', plein: 'Plein écran', quitter: 'Quitter le plein écran', kaaba: 'Kaaba', tourner: 'Tourner vers la Kaaba', heure: 'Heure de la vue',
      heures: { direct: 'Maintenant', matin: 'Matin', apres: 'Après-midi', coucher: 'Coucher', nuit: 'Nuit' }, dirs: ['en face', 'à gauche', 'à droite', 'tout à gauche', 'tout à droite', 'derrière toi'],
      verdict: { kaaba: 'Tu vois la Kaaba', partie: 'Tu vois une partie de la Kaaba', haram: 'Tu vois le Haram, pas la Kaaba', cachee: 'Le Haram est caché', dos: 'Ta fenêtre tourne le dos au Haram' },
      loin: (d, m) => `${d}, à ${m} m.`, tour: n => `La tour ${n}`, voisin: 'Un immeuble voisin', socle: 'Le bas des tours', devant: q => `${q} cache la Kaaba. Monte ou change de côté.`, toit: 'Le toit de la mosquée cache la Kaaba. Monte plus haut.', autre: 'Choisis un autre côté sur le plan.', qibla: d => `Qibla : ${d}.`, cestQibla: 'C’est ta Qibla.', note: 'Vue simulée, hauteur estimée. Compte les étages à partir du premier étage de chambres. Pour prier, vérifie la flèche de la chambre.',
    },
    av: {
      titre: 'Voir le Haram d’en haut', note: 'Touche un lieu pour découvrir sa vue, simulée.', yAller: 'Y aller', itineraire: 'Itinéraire', visite3d: 'Visite 3D', pres: 'Près du Haram', visites: 'Autour de La Mecque',
      l: {
        moment: ['Café Moment', 'P13', 'Café face au Haram. Un minimum de 150 riyals est signalé près de la vitre, 80 ailleurs. Au même étage, Mama Ghazzel est ouvert 24 h sur 24.'],
        terrasse: ['Terrasse de l’Horloge', 'Musée, entrée à P9', 'Un balcon au-dessus du Haram et de la Kaaba. Terrasse : 150 riyals, 100 de 4 à 12 ans. Avec le musée : 200. De 9 h à 23 h, le vendredi dès 14 h.'],
        shorfa: ['Al Shorfa', 'P11', 'Restaurant avec une vue directe sur la Kaaba.'], albayt: ['Al Bayt', 'P11, hôtel Al Marwa Rayhaan', 'Restaurant avec une terrasse.'],
        viewterrace: ['The View Terrace', 'M4, hôtel Fairmont', 'Restaurant sur une terrasse en plein air. À partir d’environ 200 riyals.'], prieres: ['Salles de prière', 'P9 hommes, P10 femmes', 'Grandes salles face au Haram. Un avis dit celle des hommes réservée aux clients des hôtels.'],
        sky: ['Sky Mussallah', 'Hôtel Address Jabal Omar, 36e étage', 'Une salle de prière suspendue entre deux tours, avec vue sur la Kaaba. Demande l’accès à la réception.'], omar: ['Restaurants de Jabal Omar', 'À l’ouest du Haram', 'Address, Oasis au Hyatt Regency (vue partielle) et Sahtein au Hilton.'],
        hira: ['Grotte de Hira', 'Jabal an-Nour', 'Là où la Révélation a commencé. La montée se fait à pied.'], thawr: ['Grotte de Thawr', 'Jabal Thawr', 'Là où le Prophète ﷺ s’est abrité pendant l’Hégire.'], arafat: ['Arafat', 'À l’est de La Mecque', 'La plaine où les pèlerins se rassemblent pendant le Hajj.'], mina: ['Mina', 'Sur la route d’Arafat', 'La vallée des tentes et les Jamarat.'],
      },
    },
  },
  ar: {
    onglets: { guide: 'الدليل', boutiques: 'متاجر', vue: 'إطلالتي', voir: 'أماكن' },
    mv: {
      titre: 'إطلالتي', charge: 'جارٍ تجهيز الإطلالة', echec: 'تعذّر تحميل الإطلالة.', hotels: 'الفندق', etage: n => `الدور ${n}`, sur: n => `من ${n}`, haut: h => `ارتفاع ${h} م`, plus: 'دور أعلى', moins: 'دور أدنى', mieux: 'أفضل إطلالة', plan: 'مخطط البرج: مكان نافذتك', touche: 'المس جهة نافذتك', approcher: 'قرّب الكعبة', large: 'العرض العادي', plein: 'ملء الشاشة', quitter: 'الخروج من ملء الشاشة', kaaba: 'الكعبة', tourner: 'توجّه نحو الكعبة', heure: 'وقت الإطلالة',
      heures: { direct: 'الآن', matin: 'صباحًا', apres: 'عصرًا', coucher: 'الغروب', nuit: 'ليلًا' }, dirs: ['أمامك', 'يسارًا', 'يمينًا', 'أقصى اليسار', 'أقصى اليمين', 'خلفك'],
      verdict: { kaaba: 'ترى الكعبة', partie: 'ترى جزءًا من الكعبة', haram: 'ترى الحرم دون الكعبة', cachee: 'الحرم محجوب', dos: 'نافذتك في الجهة المعاكسة للحرم' },
      loin: (d, m) => `${d}، على بعد ${m} مترًا.`, tour: n => `برج ${n}`, voisin: 'مبنى مجاور', socle: 'قاعدة الأبراج', devant: q => `الكعبة محجوبة خلف ${q}. اصعد أو غيّر الجهة.`, toit: 'سطح المسجد يحجب الكعبة. اصعد أكثر.', autre: 'اختر جهة أخرى على المخطط.', qibla: d => `القبلة: ${d}.`, cestQibla: 'وهي قبلتك.', note: 'إطلالة بالمحاكاة وارتفاع تقديري. عُدّ الأدوار من أول دور للغرف. وللصلاة تأكد من سهم القبلة في الغرفة.',
    },
    av: {
      titre: 'شاهد الحرم من الأعلى', note: 'المس مكانًا لترى إطلالته بالمحاكاة.', yAller: 'خذني إليه', itineraire: 'الطريق', visite3d: 'جولة ثلاثية الأبعاد', pres: 'قرب الحرم', visites: 'حول مكة',
      l: {
        moment: ['كافيه مومنت', 'P13', 'مقهى مقابل الحرم. ذُكر حد أدنى قدره 150 ريالًا قرب الزجاج و80 في غيره. وفي الدور نفسه ماما غزل، مفتوح على مدار الساعة.'],
        terrasse: ['شرفة برج الساعة', 'المتحف، المدخل في P9', 'شرفة تطل على الحرم والكعبة. الشرفة: 150 ريالًا، و100 من 4 إلى 12 سنة. ومع المتحف: 200. من 9 صباحًا إلى 11 مساءً، والجمعة من 2 ظهرًا.'],
        shorfa: ['الشرفة', 'P11', 'مطعم يطل مباشرة على الكعبة.'], albayt: ['البيت', 'P11، فندق المروة ريحان', 'مطعم له شرفة.'],
        viewterrace: ['ذا فيو تراس', 'M4، فندق فيرمونت', 'مطعم على شرفة في الهواء الطلق. من نحو 200 ريال.'], prieres: ['المصليات', 'P9 للرجال، P10 للنساء', 'قاعات كبيرة مقابل الحرم. وذكر أحد الآراء أن مصلى الرجال لنزلاء الفنادق.'],
        sky: ['المصلى المعلّق', 'فندق العنوان جبل عمر، الدور 36', 'مصلى معلّق بين برجين يطل على الكعبة. اسأل الاستقبال عن الدخول.'], omar: ['مطاعم جبل عمر', 'غرب الحرم', 'العنوان، وأوايسس في حياة ريجنسي (إطلالة جزئية)، وصحتين في هيلتون.'],
        hira: ['غار حراء', 'جبل النور', 'حيث بدأ نزول الوحي. الصعود سيرًا على الأقدام.'], thawr: ['غار ثور', 'جبل ثور', 'حيث أوى النبي ﷺ أثناء الهجرة.'], arafat: ['عرفات', 'شرق مكة', 'حيث يجتمع الحجاج يوم عرفة.'], mina: ['منى', 'على طريق عرفات', 'وادي الخيام والجمرات.'],
      },
    },
  },
  en: {
    onglets: { guide: 'Guide', boutiques: 'Shops', vue: 'My view', voir: 'See' },
    mv: {
      titre: 'My view', charge: 'Preparing the view', echec: 'The view could not load.', hotels: 'Hotel', etage: n => `Floor ${n}`, sur: n => `of ${n}`, haut: h => `${h} m up`, plus: 'One floor up', moins: 'One floor down', mieux: 'Best view', plan: 'Plan of the tower: where your window is', touche: 'Tap your window’s side', approcher: 'Zoom in on the Kaaba', large: 'Normal view', plein: 'Full screen', quitter: 'Leave full screen', kaaba: 'Kaaba', tourner: 'Turn towards the Kaaba', heure: 'Time of the view',
      heures: { direct: 'Now', matin: 'Morning', apres: 'Afternoon', coucher: 'Sunset', nuit: 'Night' }, dirs: ['straight ahead', 'to your left', 'to your right', 'far left', 'far right', 'behind you'],
      verdict: { kaaba: 'You can see the Kaaba', partie: 'You can see part of the Kaaba', haram: 'You can see the Haram, not the Kaaba', cachee: 'The Haram is hidden', dos: 'Your window faces away from the Haram' },
      loin: (d, m) => `${d}, ${m} m away.`, tour: n => `The ${n} tower`, voisin: 'A nearby building', socle: 'The base of the towers', devant: q => `${q} hides the Kaaba. Go higher or change sides.`, toit: 'The mosque roof hides the Kaaba. Go higher.', autre: 'Pick another side on the plan.', qibla: d => `Qibla: ${d}.`, cestQibla: 'That is your Qibla.', note: 'Simulated view, estimated height. Count the floors from the first floor of rooms. Before praying, check the arrow in your room.',
    },
    av: {
      titre: 'See the Haram from above', note: 'Tap a place to see its simulated view.', yAller: 'Take me there', itineraire: 'Directions', visite3d: '3D visit', pres: 'Near the Haram', visites: 'Around Makkah',
      l: {
        moment: ['Café Moment', 'P13', 'A café facing the Haram. A minimum spend of 150 riyals is reported by the window, 80 elsewhere. On the same floor, Mama Ghazzel is open 24 hours.'],
        terrasse: ['Clock Tower terrace', 'Museum, entrance on P9', 'A balcony above the Haram and the Kaaba. Terrace: 150 riyals, 100 for ages 4 to 12. With the museum: 200. From 9 am to 11 pm, Fridays from 2 pm.'],
        shorfa: ['Al Shorfa', 'P11', 'A restaurant looking straight onto the Kaaba.'], albayt: ['Al Bayt', 'P11, Al Marwa Rayhaan hotel', 'A restaurant with a terrace.'],
        viewterrace: ['The View Terrace', 'M4, Fairmont hotel', 'A restaurant on an open-air terrace. From about 200 riyals.'], prieres: ['Prayer halls', 'P9 men, P10 women', 'Large halls facing the Haram. One review says the men’s hall is for hotel guests.'],
        sky: ['Sky Mussallah', 'Address Jabal Omar hotel, 36th floor', 'A prayer room hung between two towers, overlooking the Kaaba. Ask for access at reception.'], omar: ['Jabal Omar restaurants', 'West of the Haram', 'Address, Oasis at the Hyatt Regency (partial view) and Sahtein at the Hilton.'],
        hira: ['Cave of Hira', 'Jabal an-Nour', 'Where the Revelation began. You climb up on foot.'], thawr: ['Cave of Thawr', 'Jabal Thawr', 'Where the Prophet ﷺ took shelter during the Hijrah.'], arafat: ['Arafat', 'East of Makkah', 'The plain where pilgrims gather during Hajj.'], mina: ['Mina', 'On the way to Arafat', 'The valley of tents and the Jamarat.'],
      },
    },
  },
  nl: {
    onglets: { guide: 'Gids', boutiques: 'Winkels', vue: 'Mijn uitzicht', voir: 'Te zien' },
    mv: {
      titre: 'Mijn uitzicht', charge: 'Het uitzicht wordt klaargezet', echec: 'Het uitzicht kon niet laden.', hotels: 'Hotel', etage: n => `Verdieping ${n}`, sur: n => `van ${n}`, haut: h => `${h} m hoog`, plus: 'Een verdieping hoger', moins: 'Een verdieping lager', mieux: 'Beste uitzicht', plan: 'Plan van de toren: de plaats van je raam', touche: 'Tik op de kant van je raam', approcher: 'Inzoomen op de Kaaba', large: 'Normaal beeld', plein: 'Volledig scherm', quitter: 'Volledig scherm sluiten', kaaba: 'Kaaba', tourner: 'Draai naar de Kaaba', heure: 'Tijdstip van het uitzicht',
      heures: { direct: 'Nu', matin: 'Ochtend', apres: 'Middag', coucher: 'Avondrood', nuit: 'Nacht' }, dirs: ['recht voor je', 'links van je', 'rechts van je', 'helemaal links', 'helemaal rechts', 'achter je'],
      verdict: { kaaba: 'Je ziet de Kaaba', partie: 'Je ziet een deel van de Kaaba', haram: 'Je ziet de Haram, niet de Kaaba', cachee: 'De Haram is niet te zien', dos: 'Je raam kijkt weg van de Haram' },
      loin: (d, m) => `${d}, op ${m} m.`, tour: n => `De toren ${n}`, voisin: 'Een gebouw ernaast', socle: 'De voet van de torens', devant: q => `${q} staat voor de Kaaba. Ga hoger of kies een andere kant.`, toit: 'Het dak van de moskee verbergt de Kaaba. Ga hoger.', autre: 'Kies een andere kant op het plan.', qibla: d => `Qibla: ${d}.`, cestQibla: 'Dat is je Qibla.', note: 'Gesimuleerd uitzicht, geschatte hoogte. Tel de verdiepingen vanaf de eerste verdieping met kamers. Controleer voor het gebed de pijl in je kamer.',
    },
    av: {
      titre: 'De Haram van bovenaf', note: 'Tik op een plek voor het gesimuleerde uitzicht.', yAller: 'Breng me', itineraire: 'Route', visite3d: '3D-bezoek', pres: 'Bij de Haram', visites: 'Rond Mekka',
      l: {
        moment: ['Café Moment', 'P13', 'Café tegenover de Haram. Bij het raam wordt een minimum van 150 riyal gemeld, elders 80. Op dezelfde verdieping is Mama Ghazzel dag en nacht open.'],
        terrasse: ['Terras van de klok', 'Museum, ingang op P9', 'Een balkon boven de Haram en de Kaaba. Terras: 150 riyal, 100 van 4 tot 12 jaar. Met het museum: 200. Van 9 tot 23 uur, op vrijdag vanaf 14 uur.'],
        shorfa: ['Al Shorfa', 'P11', 'Restaurant met rechtstreeks zicht op de Kaaba.'], albayt: ['Al Bayt', 'P11, hotel Al Marwa Rayhaan', 'Restaurant met een terras.'],
        viewterrace: ['The View Terrace', 'M4, hotel Fairmont', 'Restaurant op een terras in de openlucht. Vanaf ongeveer 200 riyal.'], prieres: ['Gebedszalen', 'P9 mannen, P10 vrouwen', 'Grote zalen tegenover de Haram. Volgens een beoordeling is die van de mannen voor hotelgasten.'],
        sky: ['Sky Mussallah', 'Hotel Address Jabal Omar, 36e verdieping', 'Een gebedszaal tussen twee torens, met zicht op de Kaaba. Vraag toegang aan de receptie.'], omar: ['Restaurants van Jabal Omar', 'Ten westen van de Haram', 'Address, Oasis in het Hyatt Regency (gedeeltelijk zicht) en Sahtein in het Hilton.'],
        hira: ['Grot van Hira', 'Jabal an-Nour', 'Waar de Openbaring begon. Je klimt te voet naar boven.'], thawr: ['Grot van Thawr', 'Jabal Thawr', 'Waar de Profeet ﷺ schuilde tijdens de Hidjra.'], arafat: ['Arafat', 'Ten oosten van Mekka', 'De vlakte waar pelgrims tijdens de Hadj samenkomen.'], mina: ['Mina', 'Op weg naar Arafat', 'Het dal van de tenten en de Jamarat.'],
      },
    },
  },
};
