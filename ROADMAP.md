# ROADMAP Abraj

Statuts : À FAIRE, EN COURS, BLOQUÉ, IMPLÉMENTÉ NON VÉRIFIÉ, TERMINÉ ET TESTÉ.

| Tâche | Statut | Preuve, blocage ou prochaine action |
|---|---|---|
| Dépôt GitHub relié à Vercel | TERMINÉ ET TESTÉ | Chaque envoi sur `main` met à jour abraj3d.vercel.app |
| Trajets, escalators, choix ascenseur ou escalator | TERMINÉ ET TESTÉ | `node tests/trajets.mjs` : 9858 trajets, 0 défaut, avec le parking et la voiture aux deux niveaux. Au B2, aucun trajet ne traverse la route |
| Vraies positions de B2 à P4 : ascenseurs, escalators, couloirs, atrium, rampes, escaliers de secours, toilettes | TERMINÉ ET TESTÉ | Relevées le 01/01/2027 sur un plan « tel que construit » (Scribd, mis en ligne par un particulier), calées sur OpenStreetMap (écart de 3,4 m au plus sur les angles) et recoupées avec cinq photos localisées de décembre 2026. Le test contrôle 7812 points : aucun chemin ne passe dans un mur ou dans le vide |
| Textes en 4 langues | TERMINÉ ET TESTÉ | `node tests/textes.mjs` : 165 728 textes, 0 défaut (clés, phrases vides, « monte » ou « descends » dans le bon sens). Relecture par un arabophone et un néerlandophone conseillée |
| Parking aux niveaux -1 (B1) et -2 (B2), et « Ma voiture » | TERMINÉ ET TESTÉ | Niveaux donnés par Youssef, sur place, le 01/01/2027. Parcours complet dans un navigateur : trajet vers chaque niveau, place enregistrée, retrouvée après rechargement, effacée |
| Emplacement du parking dans l'étage | BLOQUÉ | Le plan montre la rampe ronde des voitures côté Mövenpick, mais aucune place de parking à B1 ni à B2. Il est donc dessiné près de cette rampe. À corriger avec une photo du panneau ou du plan affiché au parking (`LIEUX.parking` dans `donnees.js`) |
| Escalators P9 à P11 | BLOQUÉ | Signalés par un seul visiteur, absents du plan (il s'arrête à P4). Place à confirmer |
| Escalator du B2 à l'esplanade | IMPLÉMENTÉ NON VÉRIFIÉ | Sur le plan, au nord-est, et signalé par un visiteur. À confirmer sur place : est-il ouvert, et dans quel sens ? |
| Ascenseur du musée et ascenseur de P13 | IMPLÉMENTÉ NON VÉRIFIÉ | Placés d'après la position d'une photo (porte noire, bannière du café), à droite du centre. À confirmer sur place |
| Ascenseurs des deux Swissôtel, ascenseurs des chambres, étages au-dessus de P4 | BLOQUÉ | Hors du plan : places estimées. À corriger avec des photos |
| Commerces par étage | À FAIRE | Le centre annonce 625 boutiques. Prochaine action : commencer par les commerces utiles (pharmacies, change, laveries, téléphonie), avec l'accord du centre ou de darbiya.com, qui tient un relevé de 187 boutiques. Les blocs de `plan.js` sont prêts à les recevoir. Un numéro comme G1-6-37 semble indiquer le B1, la zone 6, la boutique 37 : à vérifier sur d'autres enseignes |
| « Ma vue » | TERMINÉ ET TESTÉ | Calcul comparé à la scène 3D sur 47 fenêtres : 39 identiques, 8 écarts expliqués (minarets, angle de plus de 82°) |
| Numéros d'étage des chambres | BLOQUÉ | Le premier étage de chambres de chaque hôtel n'est pas connu. L'app compte donc depuis le premier étage de chambres |
| « À voir » | TERMINÉ ET TESTÉ | Parcours complet dans un navigateur. Prix et horaires relevés en ligne, à vérifier sur place |
| Sans réseau et installation | TERMINÉ ET TESTÉ | Coupure du réseau, réouverture du guide et de « Ma vue », passage à une nouvelle version |
| Plein écran, petits écrans, paysage, ordinateur, arabe de droite à gauche | TERMINÉ ET TESTÉ | Captures en 320x568, 360x640, 375x667, 390x844, 844x390 et 1280x800. Sur petit téléphone, la colonne des étages défile |
| Fluidité sur un vrai iPhone et un vrai Android | IMPLÉMENTÉ NON VÉRIFIÉ | Testé seulement dans un navigateur d'ordinateur. Prochaine action : ouvrir l'app sur le téléphone |
