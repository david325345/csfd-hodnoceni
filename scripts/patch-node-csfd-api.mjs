// Oprava názvu v node-csfd-api (spouští se po instalaci balíčků, `postinstall`).
//
// Knihovna bere český název z nadpisu stránky a usekne ho na první „(“:
// `h1.innerText.split('(')[0]` — z „Další (ne)zdary Cliffa Boothe“ zbude „Další“, z „(Ne)bezpečná dohoda“
// prázdný řetězec. Závorka v nadpisu má odříznout jen kód dílu („Pilot (S01E01)“) nebo typ na konci, proto se
// odstraní jen závorky NA KONCI nadpisu a závorka uvnitř názvu zůstane.
//
// Když knihovna změní kód a úprava nesedí, instalace neselže (jen varování) — chybu odhalí test/title.test.js.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const OLD = 'el.querySelector("h1").innerText.split(`(`)[0].trim()';
const NEW = 'el.querySelector("h1").innerText.replace(/\\s+/g, " ").replace(/(\\s*\\([^()]*\\))+\\s*$/, "").trim() /* csfd-ratings: jen závorky na konci */';
const MARK = '/* csfd-ratings: jen závorky na konci */';

const files = ['helpers/movie.helper.js', 'helpers/movie.helper.cjs'];
let patched = 0;
for (const f of files) {
  const path = new URL(`../node_modules/node-csfd-api/${f}`, import.meta.url);
  if (!existsSync(path)) continue;
  const src = readFileSync(path, 'utf8');
  if (src.includes(MARK)) { patched++; continue; }
  if (!src.includes(OLD)) { console.warn(`[patch-node-csfd-api] ${f}: kód getMovieTitle se změnil, úprava názvu se nepoužila`); continue; }
  writeFileSync(path, src.replace(OLD, NEW));
  patched++;
}
console.log(`[patch-node-csfd-api] název z nadpisu: upraveno ${patched}/${files.length} souborů`);
