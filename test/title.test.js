// Český název z nadpisu stránky ČSFD: závorka uvnitř názvu zůstane, odřízne se jen závorka na konci
// (kód dílu, typ). Bez úpravy z scripts/patch-node-csfd-api.mjs knihovna usekne název na první „(“ —
// „Další (ne)zdary Cliffa Boothe“ → „Další“. Síť se nepoužívá: stránka je uložená ze skutečného ČSFD.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const page = readFileSync(new URL('./fixtures/movie-lotr.html', import.meta.url), 'utf8');
const H1 = /<h1>[\s\S]*?<\/h1>/;
assert.ok(H1.test(page), 'uložená stránka má nadpis <h1>');
let h1 = '';
globalThis.fetch = async () =>
  new Response(page.replace(H1, `<h1>\n\n\t\t\t\t${h1}\n\t\t\t\t\n\t\t\t</h1>`), { status: 200, headers: { 'content-type': 'text/html' } });

const { csfd } = await import('node-csfd-api');
const title = async (text) => { h1 = text; return (await csfd.movie(1669955)).title; };

test('závorka uvnitř názvu zůstane', async () => {
  assert.equal(await title('Další (ne)zdary Cliffa Boothe'), 'Další (ne)zdary Cliffa Boothe');
  assert.equal(await title('(Ne)bezpečná dohoda'), '(Ne)bezpečná dohoda');
});

test('závorky na konci se odříznou (kód dílu, typ), běžný název beze změny', async () => {
  assert.equal(await title('Pilot (S01E01)'), 'Pilot');
  assert.equal(await title('Další (ne)zdary Cliffa Boothe (TV film)'), 'Další (ne)zdary Cliffa Boothe');
  assert.equal(await title('Pán prstenů: Společenstvo Prstenu'), 'Pán prstenů: Společenstvo Prstenu');
});
