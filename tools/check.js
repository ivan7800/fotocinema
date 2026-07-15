const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const exists = (file) => fs.existsSync(path.join(root, file));
const fail = (message) => { console.error(`✖ ${message}`); process.exitCode = 1; };
const ok = (message) => console.log(`✓ ${message}`);

for (const file of ['index.html', 'css/styles.css', 'js/app.js', 'manifest.webmanifest', 'sw.js', 'README.md', 'LICENSE', '.nojekyll']) {
  exists(file) ? ok(`${file} existe`) : fail(`${file} no existe`);
}

const index = read('index.html');
const app = read('js/app.js');
const sw = read('sw.js');

try { new Function(app); ok('js/app.js no tiene errores de sintaxis'); } catch (error) { fail(`js/app.js falla sintaxis: ${error.message}`); }
try { JSON.parse(read('manifest.webmanifest')); ok('manifest.webmanifest es JSON válido'); } catch (error) { fail(`manifest.webmanifest inválido: ${error.message}`); }

const idMatches = [...index.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
const ids = new Set(idMatches);
const referencedIds = [...app.matchAll(/\$\(['\"]#([A-Za-z][A-Za-z0-9_-]+)['\"]\)/g)].map((m) => m[1]);
for (const id of referencedIds) {
  if (!ids.has(id) && id !== 'themeColorMeta') fail(`JS referencia #${id}, pero no existe en index.html`);
}
ok('IDs principales de JS encontrados en HTML');

for (const href of [...index.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]).filter((v) => !v.startsWith('http') && !v.startsWith('#'))) {
  if (!exists(href)) fail(`Recurso referenciado no existe: ${href}`);
}
ok('Recursos de index.html existen');

for (const asset of [...sw.matchAll(/'\.\/([^']+)'/g)].map((m) => m[1]).filter(Boolean)) {
  if (asset !== '' && !exists(asset)) fail(`Service Worker cachea recurso inexistente: ${asset}`);
}
ok('Recursos del Service Worker existen');

if (!index.includes('Content-Security-Policy')) fail('Falta Content-Security-Policy'); else ok('CSP presente');
if (!app.includes('1.9.0-premium-ii')) fail('Versión final no encontrada en app.js'); else ok('Versión final encontrada');

if (!process.exitCode) console.log('\nFotoCinema 404 Final: comprobación correcta.');
