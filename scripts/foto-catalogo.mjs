#!/usr/bin/env node
/**
 * Le foto del catalogo di FantaTitano (foto FSGC scelte a mano, con fotografo e soggetto verificati).
 * Si leggono dal repo FantaTitano, senza modificarlo.
 *
 *   node scripts/foto-catalogo.mjs squadra cailungo          le foto di gruppo di una squadra
 *   node scripts/foto-catalogo.mjs giocatore cailungo_25     le foto di un giocatore (id come in FantaTitano)
 *   node scripts/foto-catalogo.mjs club cailungo             i giocatori di una squadra che hanno foto, con la nota
 *   node scripts/foto-catalogo.mjs scarica giocatore cailungo_25 1 cailungo-bua
 *        scarica la foto n. 1 in public/foto/<anno>/cailungo-bua.jpg (1024 px, senza dati EXIF)
 *        e stampa il blocco `foto:` da incollare nell'articolo
 *
 * Regole: solo foto con il nome del fotografo nel credito («©FSGC/Nome»); se il titolo nomina un
 * giocatore, la foto è davvero di lui (la nota del catalogo dice chi si vede). Guarda sempre la foto
 * scaricata prima di pubblicarla.
 */
import fs from 'node:fs';
import path from 'node:path';

const RADICE = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const BASE = (process.env.FANTATITANO_RAW_BASE || 'https://raw.githubusercontent.com/jefebcn/fantasyfootballrsm/main').replace(/\/$/, '');
const FILE = { squadra: 'social/gol/foto-squadre.json', giocatore: 'social/gol/foto-giocatori.json' };

/** «©FSGC/Onofri» → «Onofri»; null se il credito non ha il fotografo. */
export function fotografo(credito = '') {
  const m = credito.match(/^\s*©\s*FSGC\s*\/\s*(.+?)\s*$/i);
  return m && m[1].length >= 3 ? m[1] : null;
}

async function catalogo(tipo) {
  const r = await fetch(`${BASE}/${FILE[tipo]}`, { signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error(`catalogo non raggiungibile (HTTP ${r.status})`);
  return r.json();
}

function stampa(voci) {
  voci.forEach((v, i) => {
    const f = fotografo(v.credito);
    console.log(`${i + 1}. ${f ? `© FSGC / ${f}` : 'SENZA FOTOGRAFO: non usare'}${v.qualita ? ` · qualità ${v.qualita}` : ''}`);
    if (v.nota) console.log(`   chi si vede: ${v.nota}`);
    if (v.didascalia) console.log(`   didascalia FSGC: ${v.didascalia}`);
    console.log(`   ${v.foto}`);
  });
}

async function scarica(tipo, id, n, nome) {
  const voce = (await catalogo(tipo))[id]?.[n - 1];
  if (!voce) throw new Error(`nessuna foto n. ${n} per ${tipo} ${id}`);
  const chi = fotografo(voce.credito);
  if (!chi) throw new Error(`la foto n. ${n} non ha il nome del fotografo (${voce.credito}): non si usa`);
  const r = await fetch(voce.foto, { redirect: 'follow', signal: AbortSignal.timeout(60000) });
  if (!r.ok) throw new Error(`download fallito (HTTP ${r.status})`);
  const grezza = Buffer.from(await r.arrayBuffer());
  const { default: sharp } = await import('sharp');
  const anno = String(new Date().getFullYear());
  const cartella = path.join(RADICE, 'public', 'foto', anno);
  fs.mkdirSync(cartella, { recursive: true });
  const file = path.join(cartella, `${nome.replace(/\.jpe?g$/i, '')}.jpg`);
  // rotate() applica l'orientamento EXIF; sharp non copia i metadati nel file d'uscita
  await sharp(grezza).rotate().resize({ width: 1024, withoutEnlargement: true }).jpeg({ quality: 82, mozjpeg: true }).toFile(file);
  const web = `/${path.relative(path.join(RADICE, 'public'), file).split(path.sep).join('/')}`;
  console.log(`Salvata ${path.relative(RADICE, file)}. Guardala prima di pubblicarla.\n`);
  console.log(`foto:
  file: ${web}
  fotografo: ${chi}
  ritrae: ${tipo === 'squadra' ? `squadra:${id}` : `giocatore:${id}`}
  alt: DESCRIVI COSA SI VEDE${voce.nota ? `   # nota del catalogo: ${voce.nota}` : ''}
  didascalia: SCRIVI LA DIDASCALIA (foto d'archivio)${voce.centro !== undefined ? `\n  centro: ${voce.centro}` : ''}`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [cmd, a, b, c, d] = process.argv.slice(2);
  try {
    if (cmd === 'squadra' || cmd === 'giocatore') {
      stampa((await catalogo(cmd))[a] ?? []);
    } else if (cmd === 'club') {
      const tutti = await catalogo('giocatore');
      for (const [id, voci] of Object.entries(tutti)) {
        if (id.startsWith(`${a}_`)) console.log(`${id}: ${voci.length} foto · ${voci[0]?.nota ?? ''}`);
      }
    } else if (cmd === 'scarica' && FILE[a] && b && Number(c) > 0 && d) {
      await scarica(a, b, Number(c), d);
    } else {
      console.log(fs.readFileSync(new URL(import.meta.url), 'utf8').split('*/')[0]);
      process.exit(1);
    }
  } catch (e) {
    console.error(`Errore: ${e.message}`);
    process.exit(1);
  }
}
