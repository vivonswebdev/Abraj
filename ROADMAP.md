# ROADMAP Abraj

Statuts : À FAIRE, EN COURS, BLOQUÉ, IMPLÉMENTÉ NON VÉRIFIÉ, TERMINÉ ET TESTÉ.

| Tâche | Statut | Preuve, blocage ou prochaine action |
|---|---|---|
| Dépôt GitHub relié à Vercel | TERMINÉ ET TESTÉ | Chaque envoi sur `main` met à jour abraj3d.vercel.app |
| Trajets, escalators, choix ascenseur ou escalator | TERMINÉ ET TESTÉ | `node tests/trajets.mjs` : 9858 trajets, 0 défaut, avec le parking et la voiture aux deux niveaux |
| Textes en 4 langues | TERMINÉ ET TESTÉ | `node tests/textes.mjs` : 164 376 textes, 0 défaut (clés, phrases vides, « monte » ou « descends » dans le bon sens). Relecture par un arabophone et un néerlandophone conseillée |
| Parking aux niveaux -1 (B1) et -2 (B2), et « Ma voiture » | TERMINÉ ET TESTÉ | Niveaux donnés par Youssef, sur place, le 01/01/2027. Parcours complet dans un navigateur : trajet vers chaque niveau, place enregistrée, retrouvée après rechargement, effacée |
| Emplacement du parking dans l'étage, et arrêt des ascenseurs à B1 | BLOQUÉ | Déduits : le parking est dessiné au fond, derrière les ascenseurs de l'Horloge. À corriger avec une photo du panneau ou du plan affiché au parking (`LIEUX.parking` et `arrets` dans `donnees.js`) |
| Escalators P9 à P11 et B2 vers l'esplanade | BLOQUÉ | Signalés par un seul visiteur. À confirmer sur place |
| Escalator B1 vers GF | BLOQUÉ | Déduit, non signalé : l'app propose l'ascenseur d'abord et le dit. À confirmer sur place |
| Place exacte des ascenseurs | BLOQUÉ | Déduite de la place des tours. À corriger avec des photos ou un plan |
| « Ma vue » | TERMINÉ ET TESTÉ | Calcul comparé à la scène 3D sur 47 fenêtres : 39 identiques, 8 écarts expliqués (minarets, angle de plus de 82°) |
| Numéros d'étage des chambres | BLOQUÉ | Le premier étage de chambres de chaque hôtel n'est pas connu. L'app compte donc depuis le premier étage de chambres |
| « À voir » | TERMINÉ ET TESTÉ | Parcours complet dans un navigateur. Prix et horaires relevés en ligne, à vérifier sur place |
| Sans réseau et installation | TERMINÉ ET TESTÉ | Coupure du réseau, réouverture du guide et de « Ma vue », passage à une nouvelle version |
| Plein écran, petits écrans, paysage, ordinateur, arabe de droite à gauche | TERMINÉ ET TESTÉ | Captures en 320x568, 360x640, 375x667, 390x844, 844x390 et 1280x800. Sur petit téléphone, la colonne des étages défile |
| Fluidité sur un vrai iPhone et un vrai Android | IMPLÉMENTÉ NON VÉRIFIÉ | Testé seulement dans un navigateur d'ordinateur. Prochaine action : ouvrir l'app sur le téléphone |
