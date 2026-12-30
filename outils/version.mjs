// Prépare public/sw.js : la liste des fichiers de l'app et une version calculée sur leur contenu. Lancé par Vercel à chaque mise en ligne.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const racine = join(fileURLToPath(new URL('.', import.meta.url)), '..'), P = join(racine, 'public'), HORS = new Set(['sw.js', 'partage.jpg']);
const lire = d => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? lire(join(d, e.name)) : [join(d, e.name)]), f = lire(P).filter(q => !HORS.has(relative(P, q))).sort();
const h = createHash('sha256'); let t = 0; for (const q of f) { const c = readFileSync(q); t += c.length; h.update(relative(P, q)).update(c); } const modele = readFileSync(join(racine, 'outils', 'sw.modele.js'), 'utf8'); h.update(modele);
const liste = f.map(q => '/' + relative(P, q).split(sep).join('/')).map(u => u === '/index.html' ? '/' : u), v = h.digest('hex').slice(0, 12);
writeFileSync(join(P, 'sw.js'), modele.replace('__VERSION__', v).replace('__FICHIERS__', JSON.stringify(liste))); console.log(`version ${v} : ${liste.length} fichiers, ${Math.round(t / 1024)} Ko`);
