# Abraj

Application web pour se repérer dans les tours de l'Horloge (Abraj Al-Bait), à La Mecque : https://abraj3d.vercel.app

- **Guide** : maquette 3D des tours, des étages et des escalators, trajets pas à pas par l'ascenseur ou l'escalator, parking et place de la voiture, « Perdu ? ».
- **Boutiques** : pharmacies, coiffeur, laveries, distributeurs, carte SIM, supermarché et restaurants, avec leur étage, leur place sur la maquette et le chemin pour y aller.
- **Ma vue** : le paysage depuis chaque chambre, selon l'hôtel, l'étage, le côté de la fenêtre et l'heure, et si la Kaaba est visible.
- **À voir** : terrasses et salles face au Haram, avec leur vue simulée et le chemin pour y monter.

Français, arabe, anglais, néerlandais. Installable, et utilisable sans réseau après la première ouverture. Aucune donnée n'est envoyée : la tour, la fenêtre et la place de parking restent dans le téléphone.

## Organisation

Site statique, sans compilation. Tout est dans `public/`.

| Fichier | Rôle |
|---|---|
| `js/donnees.js` | Étages, tours, ascenseurs, escalators, lieux, points de vue, sources |
| `js/plan.js` | Plan simplifié de B2 à P4 : blocs, atrium, couloirs, rampes, escaliers de secours, et chemin à pied d'un point à un autre |
| `js/boutiques.js`, `js/enseignes.js` | Commerces utiles : genre, étage, place, pictogrammes, et leurs enseignes sur la maquette |
| `js/trajet.js` | Calcul des trajets et des deux variantes (ascenseur ou escalator) |
| `js/textes.js`, `js/textes-lieux.js`, `js/textes-boutiques.js` | Tous les textes, une langue par bloc |
| `js/app.js`, `js/ecran-vue.js` | Écrans |
| `js/maquette.js`, `js/dedans.js`, `js/decor.js`, `js/visiteur.js`, `js/base.js`, `js/releve.js` | Maquette 3D des tours |
| `js/vue-calcul.js`, `js/fenetre.js` | Ce que voit une fenêtre, et le paysage |
| `haram/` | Le Haram et la ville, repris de Ziyara 3D (`vivonswebdev/ziyara3d`, version 8ed814e). `three.js` et `hotels.js` y sont propres à cette app |
| `outils/version.mjs` | Prépare `public/sw.js` (mode sans réseau). Lancé par Vercel à chaque mise en ligne |

## Essayer et vérifier

```sh
node outils/version.mjs            # prépare le mode sans réseau
python3 -m http.server -d public   # puis http://localhost:8000
node tests/trajets.mjs             # tous les trajets, dans les trois modes, et aucun chemin dans un mur
node tests/textes.mjs              # tous les textes, dans les quatre langues
```

Chaque envoi sur `main` met le site en ligne. Pour revenir en arrière : Vercel, projet `abraj`, Deployments, choisir une version précédente, puis « Promote to Production ».

## Licences

Contours des tours et des bâtiments : © OpenStreetMap contributors, ODbL. three.js 0.170 : licence MIT. Lettres El Messiri et Readex Pro : SIL Open Font License 1.1.
