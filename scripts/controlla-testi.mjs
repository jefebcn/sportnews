#!/usr/bin/env node
/**
 * Le regole di FantaTitano, controllate prima di ogni build.
 * Se un testo del sito (articoli, pagine, componenti) usa un nome vietato
 * o un invito a commentare, il build si ferma e dice dove.
 *
 *   node scripts/controlla-testi.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const RADICE = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const CARTELLE = ['content', 'app', 'components', 'lib'];
const ESTENSIONI = new Set(['.mdx', '.md', '.ts', '.tsx', '.css']);

export const VIETATI = [
  { re: /campionato\s+sammarinese/i, perche: 'si scrive «campionato del Titano»' },
  { re: /sammarines[ei]/i, perche: '«sammarinese» non si usa: «del Titano», «di San Marino»' },
  { re: /coppa\s+titano/i, perche: 'nome non usato' },
  { re: /famiglia\s+fantatitano/i, perche: 'Alex, 06/12: non si scrive «progetto della famiglia FantaTitano»' },
  { re: /referto\s+(della\s+)?fsgc|referti\s+(della\s+)?fsgc/i, perche: 'si scrive «referti ufficiali»' },
  { re: /\b(commenta|commentate|commentatelo|scrivetelo nei commenti|tagga|taggate|taggatelo|tagga un amico)\b/i, perche: 'niente inviti a commentare o taggare' },
];

function* file(cartella) {
  if (!fs.existsSync(cartella)) return;
  for (const voce of fs.readdirSync(cartella, { withFileTypes: true })) {
    const p = path.join(cartella, voce.name);
    if (voce.isDirectory()) yield* file(p);
    else if (ESTENSIONI.has(path.extname(voce.name))) yield p;
  }
}

export function controlla(testo) {
  const trovati = [];
  testo.split('\n').forEach((grezza, i) => {
    // gli indirizzi delle pagine della federazione non sono testo nostro: si saltano solo loro
    const riga = grezza.replace(/https:\/\/www\.fsgc\.sm\/[^\s'"`)]*/g, '');
    if (/!\[[^\]]*\]\(/.test(riga)) trovati.push({ riga: i + 1, parola: '![...](...)', perche: 'le immagini si mettono con <Foto>, che porta il credito' });
    for (const v of VIETATI) {
      const m = riga.match(v.re);
      if (m) trovati.push({ riga: i + 1, parola: m[0], perche: v.perche });
    }
  });
  return trovati;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const errori = [];
  for (const c of CARTELLE) {
    for (const f of file(path.join(RADICE, c))) {
      for (const t of controlla(fs.readFileSync(f, 'utf8'))) errori.push(`${path.relative(RADICE, f)}:${t.riga}  «${t.parola}» → ${t.perche}`);
    }
  }
  if (errori.length) {
    console.error(`Testi da correggere (${errori.length}):\n  ${errori.join('\n  ')}`);
    process.exit(1);
  }
  console.log('Testi a posto: nessun nome vietato.');
}
