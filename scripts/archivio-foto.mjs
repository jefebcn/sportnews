#!/usr/bin/env node
/**
 * L'archivio delle foto che possiamo usare, diviso per sport (Alex, 10/12).
 * Le foto stanno in public/foto/archivio/<cartella>/, una cartella per sport; per ognuna
 * content/archivio-foto.json dice chi ritrae, da dove viene e con quale credito.
 *
 *   node scripts/archivio-foto.mjs                    quante foto ci sono, cartella per cartella
 *   node scripts/archivio-foto.mjs motori             le foto di una cartella
 *   node scripts/archivio-foto.mjs --cerca mazza      cerca per persona, evento o didascalia
 *   node scripts/archivio-foto.mjs --frontmatter /foto/archivio/motori/mazza-marchiori-fafe-gara.jpg
 *                                                     il blocco «foto:» pronto da incollare nell'articolo
 *   node scripts/archivio-foto.mjs --prepara foto.jpg motori/nome-della-foto.jpg
 *                                                     ridimensiona a 1024 px (lato lungo), toglie l'EXIF e la mette in archivio
 *   node scripts/archivio-foto.mjs --controlla        foto senza scheda e schede senza foto
 *
 * Regole: REDAZIONE.md, sezione «Archivio foto». Per calcio e futsal resta prima di tutto il
 * catalogo FantaTitano (scripts/foto-catalogo.mjs).
 */
import fs from 'node:fs';
import path from 'node:path';

const RADICE = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
export const CATALOGO = path.join(RADICE, 'content', 'archivio-foto.json');
export const CARTELLA_ARCHIVIO = path.join(RADICE, 'public', 'foto', 'archivio');

const COMMONS = 'Wikimedia Commons';
/**
 * Le cartelle: lo sport del sito (campo `sport` degli articoli) e da dove possono venire le foto.
 * Le discipline senza uno sport loro sul sito (roller, apnea, …) usano `altro`.
 */
export const CARTELLE = {
  calcio: { sport: 'calcio', fonti: ['FSGC'] },
  futsal: { sport: 'futsal', fonti: ['FSGC'] },
  basket: { sport: 'basket', fonti: [COMMONS] },
  pallavolo: { sport: 'pallavolo', fonti: [COMMONS] },
  baseball: { sport: 'baseball', fonti: [COMMONS] },
  ciclismo: { sport: 'ciclismo', fonti: ['FSC', COMMONS] },
  motori: { sport: 'motori', fonti: ['FAMS', COMMONS] },
  tennis: { sport: 'tennis', fonti: [COMMONS] },
  nuoto: { sport: 'nuoto', fonti: [COMMONS] },
  atletica: { sport: 'atletica', fonti: ['FSAL', COMMONS] },
  tiro: { sport: 'tiro', fonti: [COMMONS] },
  hyrox: { sport: 'hyrox', fonti: [COMMONS] },
  roller: { sport: 'altro', fonti: ['FSRS', COMMONS] },
  'sport-speciali': { sport: 'altro', fonti: ['FSSS', COMMONS] },
  apnea: { sport: 'altro', fonti: [COMMONS] },
  bowling: { sport: 'altro', fonti: [COMMONS] },
  biliardo: { sport: 'altro', fonti: [COMMONS] },
  pesistica: { sport: 'altro', fonti: [COMMONS] },
  ginnastica: { sport: 'altro', fonti: [COMMONS] },
  taekwondo: { sport: 'altro', fonti: [COMMONS] },
  'altri-sport': { sport: 'altro', fonti: [COMMONS] },
};

export const leggiCatalogo = () => JSON.parse(fs.readFileSync(CATALOGO, 'utf8'));

/** la cartella di una foto dell'archivio: /foto/archivio/<cartella>/<nome>.jpg */
export const cartellaDi = (file) => file.match(/^\/foto\/archivio\/([a-z0-9-]+)\/[a-z0-9-]+\.(jpg|jpeg|png|webp)$/)?.[1];

/** I problemi di una scheda: cartella, sport e fonte devono andare d'accordo. */
export function problemiScheda(s) {
  const errori = [];
  const cartella = cartellaDi(s.file ?? '');
  if (!cartella) return [`${s.file}: il file va in /foto/archivio/<cartella>/nome-minuscolo.jpg`];
  const regola = CARTELLE[cartella];
  if (!regola) return [`${s.file}: la cartella «${cartella}» non è tra quelle dell'archivio`];
  if (s.sport !== regola.sport) errori.push(`${s.file}: nella cartella ${cartella} lo sport è «${regola.sport}», non «${s.sport}»`);
  if (!regola.fonti.includes(s.fonte ?? 'FSGC')) errori.push(`${s.file}: per ${cartella} le foto vengono da ${regola.fonti.join(' o ')}, non da ${s.fonte ?? 'FSGC'}`);
  if (!s.origine) errori.push(`${s.file}: manca «origine» (da dove arriva: comunicato, pagina, …)`);
  return errori;
}

/** il blocco «foto:» per il frontmatter di un articolo */
export function bloccoFrontmatter(s) {
  const campi = ['file', 'fotografo', 'fonte', 'licenza', 'link', 'ritrae', 'alt', 'didascalia', 'centro'];
  const righe = ['foto:'];
  for (const c of campi) if (s[c] !== undefined && !(c === 'fonte' && s[c] === 'FSGC')) righe.push(`  ${c}: ${s[c]}`);
  return righe.join('\n');
}

export function controlla(catalogo) {
  const schede = new Set(catalogo.map((s) => s.file));
  const errori = catalogo.flatMap(problemiScheda);
  for (const s of catalogo) if (!fs.existsSync(path.join(RADICE, 'public', s.file))) errori.push(`${s.file}: la scheda c'è, il file no`);
  for (const cartella of fs.readdirSync(CARTELLA_ARCHIVIO)) {
    const dir = path.join(CARTELLA_ARCHIVIO, cartella);
    if (!fs.statSync(dir).isDirectory()) continue;
    for (const f of fs.readdirSync(dir)) {
      if (f.startsWith('.')) continue;
      const file = `/foto/archivio/${cartella}/${f}`;
      if (!schede.has(file)) errori.push(`${file}: la foto c'è, la scheda in content/archivio-foto.json no`);
    }
  }
  return errori;
}

if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) {
  const arg = process.argv.slice(2);
  const catalogo = leggiCatalogo();
  if (arg[0] === '--controlla') {
    const errori = controlla(catalogo);
    console.log(errori.length ? errori.join('\n') : `Archivio a posto: ${catalogo.length} foto.`);
    process.exit(errori.length ? 1 : 0);
  } else if (arg[0] === '--frontmatter') {
    const s = catalogo.find((x) => x.file === arg[1]);
    if (!s) throw new Error(`nessuna scheda per ${arg[1]}`);
    console.log(bloccoFrontmatter(s));
  } else if (arg[0] === '--prepara') {
    const [origine, destinazione] = arg.slice(1);
    const cartella = destinazione?.split('/')[0];
    if (!origine || !CARTELLE[cartella] || !/^[a-z0-9-]+\/[a-z0-9-]+\.jpg$/.test(destinazione)) {
      throw new Error('uso: --prepara <immagine> <cartella>/<nome-minuscolo>.jpg');
    }
    const { default: sharp } = await import('sharp');
    const uscita = path.join(CARTELLA_ARCHIVIO, destinazione);
    const info = await sharp(origine).rotate().resize({ width: 1024, height: 1024, fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 82 }).toFile(uscita);
    console.log(`${uscita}: ${info.width}x${info.height}. Ora aggiungi la scheda in content/archivio-foto.json.`);
  } else if (arg[0] === '--cerca') {
    const q = (arg[1] ?? '').toLowerCase();
    const trovate = catalogo.filter((s) => [...(s.persone ?? []), s.evento, s.didascalia, s.alt].join(' ').toLowerCase().includes(q));
    for (const s of trovate) console.log(`${s.file}\n  ${s.didascalia ?? s.alt}`);
    if (!trovate.length) console.log('Nessuna foto.');
  } else if (arg[0]) {
    const trovate = catalogo.filter((s) => cartellaDi(s.file) === arg[0]);
    for (const s of trovate) console.log(`${s.file}\n  ${s.didascalia ?? s.alt}\n  persone: ${(s.persone ?? []).join(', ') || '—'} · ${s.origine}`);
    if (!trovate.length) console.log(`Nessuna foto in ${arg[0]}.`);
  } else {
    for (const c of Object.keys(CARTELLE)) {
      const n = catalogo.filter((s) => cartellaDi(s.file) === c).length;
      console.log(`${c.padEnd(12)} ${String(n).padStart(3)}  (fonti: ${CARTELLE[c].fonti.join(', ')})`);
    }
  }
}
