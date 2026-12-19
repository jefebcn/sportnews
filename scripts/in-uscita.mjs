#!/usr/bin/env node
/**
 * L'elenco degli articoli in uscita sul sito, per chi programma i post su Buffer (Alex, 08/12).
 * Scrive social/in-uscita.md: per ogni articolo dei prossimi giorni ora di uscita, titolo, sommario,
 * link, foto con il credito (o la copertina dello sport se non c'è foto) e fonti.
 *
 *   node scripts/in-uscita.mjs              da oggi (Roma) ai prossimi 7 giorni
 *   node scripts/in-uscita.mjs --giorni 3
 *
 * Le bozze non entrano. La routine quotidiana lo lancia dopo aver programmato gli articoli.
 */
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

const RADICE = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SITO = 'https://titanpulse.site';
const FUSO = 'Europe/Rome';

/** «2026-12-08» del giorno a Roma */
const giornoRoma = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: FUSO, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
const oraRoma = (d) => new Intl.DateTimeFormat('it-IT', { timeZone: FUSO, hour: '2-digit', minute: '2-digit' }).format(d);
const giornoLungo = (d) => new Intl.DateTimeFormat('it-IT', { timeZone: FUSO, weekday: 'long', day: 'numeric', month: 'long' }).format(d);

export function credito(foto) {
  if (!foto?.file) return null;
  if (foto.fonte === 'Wikimedia Commons') return `Foto: ${foto.fotografo} / Wikimedia Commons, ${foto.licenza} (${foto.link})`;
  const chi = foto.fonte === 'FSRS' || foto.fonte === 'FAMS' || foto.fonte === 'FSC' || foto.fonte === 'FSSS' || foto.fonte === 'FSAL' ? foto.fonte : 'FSGC';
  return foto.fotografo ? `© ${chi} / ${foto.fotografo}` : `© ${chi}`;
}

/**
 * Gli articoli da pubblicare (o pubblicati oggi) da qui a `giorni` giorni, in ordine di uscita.
 * `articoli`: [{ slug, dati }] con il frontmatter già letto.
 */
export function elencoInUscita(articoli, ora = new Date(), giorni = 7) {
  const oggi = giornoRoma(ora);
  const fine = giornoRoma(new Date(ora.getTime() + giorni * 86400000));
  return articoli
    .filter(({ dati }) => dati.bozza !== true && dati.data && dati.titolo)
    .map(({ slug, dati }) => ({ slug, dati, quando: new Date(dati.data) }))
    .filter(({ quando }) => !Number.isNaN(quando.getTime()) && giornoRoma(quando) >= oggi && giornoRoma(quando) <= fine)
    .sort((a, b) => a.quando - b.quando);
}

export function testoInUscita(elenco, ora = new Date()) {
  const righe = [
    '# Articoli in uscita su titanpulse.site',
    '',
    `Aggiornato il ${giornoLungo(ora)} alle ${oraRoma(ora)} (ora di Roma) da \`node scripts/in-uscita.mjs\`. Non si modifica a mano.`,
    '',
    'Per i post su Buffer: un articolo è online solo dall\'ora indicata. Foto e crediti seguono le regole di REDAZIONE.md; senza foto si usa la copertina dello sport.',
    '',
  ];
  if (!elenco.length) righe.push('Nessun articolo in uscita nei prossimi giorni.', '');
  let giorno = null;
  for (const { slug, dati, quando } of elenco) {
    const g = giornoLungo(quando);
    if (g !== giorno) {
      righe.push(`## ${g.charAt(0).toUpperCase()}${g.slice(1)}`, '');
      giorno = g;
    }
    righe.push(`### ${oraRoma(quando)} · ${dati.titolo}`, '');
    if (dati.sommario) righe.push(dati.sommario, '');
    righe.push(`- Link: ${SITO}/notizie/${slug}`);
    righe.push(`- Sport: ${dati.sport ?? 'altro'}${dati.rubrica ? ` · rubrica ${dati.rubrica}` : ''}`);
    const c = credito(dati.foto);
    righe.push(c ? `- Foto: ${SITO}${dati.foto.file} · ${c}` : `- Foto: nessuna, copertina ${SITO}/copertine/${dati.sport ?? 'altro'}.jpg`);
    for (const f of dati.fonti ?? []) righe.push(`- Fonte: ${f.nome}${f.url ? ` (${f.url})` : ''}`);
    righe.push('');
  }
  return righe.join('\n');
}

function leggiArticoli() {
  const cartella = path.join(RADICE, 'content', 'articoli');
  return fs
    .readdirSync(cartella)
    .filter((f) => f.endsWith('.mdx'))
    .map((f) => ({ slug: f.replace(/\.mdx$/, ''), dati: matter(fs.readFileSync(path.join(cartella, f), 'utf8')).data }));
}

if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) {
  const i = process.argv.indexOf('--giorni');
  const giorni = i > 0 ? Number(process.argv[i + 1]) || 7 : 7;
  const ora = new Date();
  const elenco = elencoInUscita(leggiArticoli(), ora, giorni);
  const dest = path.join(RADICE, 'social', 'in-uscita.md');
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, testoInUscita(elenco, ora));
  console.error(`social/in-uscita.md: ${elenco.length} articoli`);
}
