#!/usr/bin/env node
/**
 * Foto con licenza libera dello sport di San Marino, da Wikimedia Commons.
 * Servono per gli sport senza foto FSGC (baseball, ciclismo, …) sul sito e su Instagram.
 *
 *   node scripts/foto-commons.mjs                       cerca e scarica tutto (categorie qui sotto)
 *   node scripts/foto-commons.mjs --categoria "San Marino Baseball games"   solo quella categoria
 *   node scripts/foto-commons.mjs --cartella ~/Desktop/foto-libere          in un'altra cartella
 *   node scripts/foto-commons.mjs --solo-elenco                             non scarica, stampa l'elenco
 *   node scripts/foto-commons.mjs --solo-categorie                          senza le ricerche per parola (più veloce)
 *
 * Oltre alle categorie, cerca per parola su Commons (CERCHE): di queste si tengono solo le foto di sport
 * che nominano davvero San Marino (FUORI_TEMA toglie visite ufficiali, targhe e simili).
 *
 * Tiene solo le licenze che permettono l'uso da parte di una testata e sui social: CC0, pubblico dominio,
 * CC BY e CC BY-SA. Scarta NC (non commerciale), ND (non modificabile) e tutto il resto.
 * Ogni foto esce a 1600 px di larghezza (va bene anche per Instagram), senza dati EXIF.
 * Nella cartella scrive:
 *   catalogo.json   autore, licenza, link e didascalia di ogni foto
 *   CREDITI.md      il credito pronto da copiare sotto la foto o nella didascalia di Instagram
 *
 * Regole: il credito va SEMPRE scritto («Foto: Autore / Wikimedia Commons, CC BY-SA 3.0» con il link).
 * Con CC BY-SA, una grafica fatta modificando la foto si pubblica con la stessa licenza.
 * Se la didascalia nomina una persona, la foto deve essere davvero lei (vedi la descrizione su Commons).
 * Foto vecchie: si usano come «foto d'archivio».
 */
import fs from 'node:fs';
import path from 'node:path';

const RADICE = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const API = 'https://commons.wikimedia.org/w/api.php';
// Wikimedia chiede un nome riconoscibile con un indirizzo di contatto
const AGENTE = 'TitanPulse/1.0 (https://titanpulse.site; redazione) foto-commons';

/** Da dove partire. Le sottocategorie si visitano fino a due livelli. */
export const CATEGORIE = [
  'San Marino Baseball',
  'Sports in San Marino by sport',
  'Sportspeople from San Marino',
  'Sports venues in San Marino',
  'Sports events in San Marino',
  'National sports teams of San Marino',
];
/** Ricerche per parola su Commons: trovano le foto che stanno solo nelle categorie dei giocatori o delle gare. */
export const CERCHE = [
  'baseball "San Marino"', 'basket "San Marino"', 'pallacanestro "San Marino"', 'volleyball "San Marino"', 'pallavolo "San Marino"',
  'ciclismo "San Marino"', 'cycling "San Marino"', 'rally "San Marino"', '"Rally Legend"', 'atletica "San Marino"', 'athletics "San Marino"',
  'nuoto "San Marino"', 'swimming "San Marino"', 'judo "San Marino"', 'shooting "San Marino"', 'tiro a volo "San Marino"',
  'tennis "San Marino"', 'bocce "San Marino"', 'Games of the Small States San Marino', 'Giochi dei Piccoli Stati San Marino',
];
/** Le foto trovate per parola devono nominare San Marino (titolo, descrizione o categorie): «San Marino» è anche in California e a Miami. */
export const DI_SAN_MARINO = /San Marino|sammarines|Serravalle|Rally Legend|Borgo Maggiore|Domagnano|Faetano|Fiorentino|Acquaviva|Chiesanuova|Montegiardino/i;
export const ALTRA_SAN_MARINO = /California|Miami|Florida|Los Angeles|Trinidad|Sardinia|Sardegna|Misano|MotoGP|Repsol/i;

/** Categorie da saltare: il calcio ha le foto FSGC; loghi e mappe non sono foto; squadre e gare non di San Marino. */
export const SALTA = /football|soccer|calcio|logo|\bmaps?\b|\bflags?\b|Scot Racing|Formula One|Grand Prix|\bF1\b|^(FC|SS|AC|SP|ASD|SC) |San Marino Academy|Tre Fiori FC|stamps|postage|Ferrari|Massimo Bonini|\(city\)/i;
/** Foto di calcio finite in altre categorie (si riconoscono da titolo o descrizione). */
export const CALCIO = /football|soccer|calcio|calciator|FIFA|UEFA|Juventus|Scirea/i;

/** Foto trovate per parola che nominano San Marino ma non sono sport: visite di ambasciatori, targhe, ritratti. */
export const FUORI_TEMA = /ambassador|ambasciator|military|NAVEUR|Aviano|Naples|license plate|repeater plate|targa|Morozov|china-smarino|^File:China/i;

/** La licenza va bene per una testata e per i social? */
export function licenzaLibera(lic = '') {
  const l = lic.trim();
  if (/\bNC\b|\bND\b|non.?commercial|no.?deriv|fair use/i.test(l)) return false;
  return /^(CC0|Public domain|PD\b|PD-|CC BY(-SA)? \d|CC-BY(-SA)?-\d|Attribution)/i.test(l);
}

/** Testo semplice da un campo di Commons (che spesso è HTML). */
export function pulito(s = '') {
  return s.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
}

/** Il nome del file salvato: minuscolo, senza accenti né spazi. */
export function nomeFile(titolo) {
  return titolo
    .replace(/^File:/, '')
    .replace(/\.[a-z]+$/i, '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120)
    .replace(/-$/, '');
}

/** L'autore leggibile: per un ritaglio («… derivative work: Nome») chi l'ha fatto, senza «( talk )» e simili. */
export function autoreDa(artista = '') {
  const a = (artista.match(/derivative work:\s*(.+)$/i)?.[1] ?? artista)
    .replace(/\(\s*talk\s*\)/gi, '')
    .replace(/\s+on Flickr \(Original version\)\s*(.+?)\s*\(Crop\)/i, ' (Flickr), ritaglio di $1')
    .replace(/\s+/g, ' ')
    .trim();
  return a || 'autore sconosciuto';
}

/** Il credito da scrivere sotto la foto. */
export const credito = (v) => `Foto: ${v.autore} / Wikimedia Commons, ${v.licenza}`;

/* ------------------------------------------------------------------ rete */

const pausa = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(param) {
  const url = `${API}?${new URLSearchParams({ ...param, format: 'json', maxlag: '5' })}`;
  for (let t = 0; t < 8; t++) {
    await pausa(1500);
    const r = await fetch(url, { headers: { 'user-agent': AGENTE }, signal: AbortSignal.timeout(30000) });
    if (r.status === 429 || r.status === 503) {
      const attesa = Number(r.headers.get('retry-after')) || 15 * (t + 1);
      console.error(`  Commons chiede di rallentare: aspetto ${attesa} s…`);
      await pausa(attesa * 1000);
      continue;
    }
    if (!r.ok) throw new Error(`Commons: HTTP ${r.status}`);
    const d = await r.json();
    if (d.error?.code === 'maxlag') { await pausa(5000); continue; }
    return d;
  }
  throw new Error('Commons non risponde: riprova fra qualche minuto (o dal tuo computer)');
}

/** Sottocategorie e file di una categoria, con autore e licenza dei file. */
async function leggiCategoria(cat) {
  const sotto = [];
  const file = [];
  let cont = {};
  do {
    const d = await api({ action: 'query', list: 'categorymembers', cmtitle: `Category:${cat}`, cmtype: 'subcat', cmlimit: '200', ...cont });
    for (const m of d.query?.categorymembers ?? []) sotto.push(m.title.replace(/^Category:/, ''));
    cont = d.continue ?? null;
  } while (cont);
  cont = {};
  do {
    const d = await api({
      action: 'query', generator: 'categorymembers', gcmtitle: `Category:${cat}`, gcmtype: 'file', gcmlimit: '50',
      prop: 'imageinfo', iiprop: 'url|size|extmetadata|mime', iiurlwidth: '1600', ...cont,
    });
    for (const p of Object.values(d.query?.pages ?? {})) file.push({ p, cat });
    cont = d.continue ?? null;
  } while (cont);
  return { sotto, file };
}

/** I file trovati da una ricerca per parola su Commons. */
async function leggiRicerca(q) {
  const d = await api({
    action: 'query', generator: 'search', gsrnamespace: '6', gsrsearch: q, gsrlimit: '50',
    prop: 'imageinfo', iiprop: 'url|size|extmetadata|mime', iiurlwidth: '1600',
  });
  return Object.values(d.query?.pages ?? {}).map((p) => ({ p, cat: `ricerca: ${q}` }));
}

function voce({ p, cat }) {
  const ii = p.imageinfo?.[0];
  if (!ii) return null;
  const m = ii.extmetadata ?? {};
  const v = (k) => pulito(m[k]?.value ?? '');
  return {
    titolo: p.title,
    categoria: cat,
    autore: autoreDa(v('Artist')),
    licenza: v('LicenseShortName'),
    data: v('DateTimeOriginal').slice(0, 10) || v('DateTime').slice(0, 10),
    descrizione: v('ImageDescription').slice(0, 400),
    categorie: v('Categories'),
    larghezza: ii.width,
    altezza: ii.height,
    tipo: ii.mime,
    pagina: ii.descriptionurl,
    immagine: ii.thumburl || ii.url,
  };
}

/* ------------------------------------------------------------------ main */

if (import.meta.url === `file://${process.argv[1]}`) {
  const arg = process.argv.slice(2);
  const valori = (nome) => arg.flatMap((a, i) => (a === nome && arg[i + 1] ? [arg[i + 1]] : []));
  const partenza = valori('--categoria').length ? valori('--categoria') : CATEGORIE;
  const cartella = path.resolve(valori('--cartella')[0] ?? path.join(RADICE, 'foto-libere'));
  const soloElenco = arg.includes('--solo-elenco');
  const soloCategorie = arg.includes('--solo-categorie') || valori('--categoria').length > 0;

  const viste = new Set();
  const tutte = new Map();
  const coda = partenza.map((c) => ({ c, livello: 0 }));
  while (coda.length) {
    const { c, livello } = coda.shift();
    if (viste.has(c) || SALTA.test(c)) continue;
    viste.add(c);
    console.error(`Categoria: ${c}`);
    const { sotto, file } = await leggiCategoria(c);
    for (const f of file) {
      const v = voce(f);
      if (v && !tutte.has(v.titolo)) tutte.set(v.titolo, v);
    }
    if (livello < 2) for (const s of sotto) coda.push({ c: s, livello: livello + 1 });
  }

  // ricerche per parola: si tengono solo le foto che nominano San Marino (e non l'omonima della California)
  const diSanMarino = (v) => {
    const testo = `${v.titolo} ${v.descrizione} ${v.categorie ?? ''}`;
    return DI_SAN_MARINO.test(testo) && !ALTRA_SAN_MARINO.test(testo);
  };
  if (!soloCategorie) {
    for (const q of CERCHE) {
      console.error(`Ricerca su Commons: ${q}`);
      for (const f of await leggiRicerca(q)) {
        const v = voce(f);
        if (v && !tutte.has(v.titolo) && diSanMarino(v)) tutte.set(v.titolo, v);
      }
    }
  }

  const scartate = [];
  const buone = [];
  for (const v of tutte.values()) {
    const motivo = !/^image\/(jpeg|png|webp)$/.test(v.tipo ?? '') ? 'non è una foto'
      : SALTA.test(v.titolo) || CALCIO.test(`${v.titolo} ${v.descrizione}`) || FUORI_TEMA.test(v.titolo) ? 'logo, mappa, calcio o fuori tema'
      : v.larghezza < 800 ? `troppo piccola (${v.larghezza} px)`
      : !licenzaLibera(v.licenza) ? `licenza non libera (${v.licenza || 'non indicata'})`
      : null;
    (motivo ? scartate : buone).push(motivo ? { ...v, motivo } : v);
  }
  buone.sort((a, b) => (b.data || '').localeCompare(a.data || ''));
  console.error(`\n${buone.length} foto libere, ${scartate.length} scartate.`);
  if (soloElenco) {
    console.log(JSON.stringify({ buone, scartate }, null, 2));
    process.exit(0);
  }

  const { default: sharp } = await import('sharp');
  fs.mkdirSync(cartella, { recursive: true });
  const catalogo = [];
  const usati = new Set();
  for (const v of buone) {
    // due titoli diversi non devono finire nello stesso file
    let base = nomeFile(v.titolo);
    for (let n = 2; usati.has(base); n++) base = `${nomeFile(v.titolo)}-${n}`;
    usati.add(base);
    const nome = `${base}.jpg`;
    const dest = path.join(cartella, nome);
    if (!fs.existsSync(dest)) {
      await pausa(1000);
      const r = await fetch(v.immagine, { headers: { 'user-agent': AGENTE }, signal: AbortSignal.timeout(60000) });
      if (!r.ok) { console.error(`  ${v.titolo}: download fallito (HTTP ${r.status})`); continue; }
      // rotate() applica l'orientamento EXIF; sharp non copia i metadati nel file d'uscita
      await sharp(Buffer.from(await r.arrayBuffer())).rotate().resize({ width: 1600, withoutEnlargement: true }).jpeg({ quality: 84, mozjpeg: true }).toFile(dest);
      console.error(`  salvata ${nome}`);
    }
    catalogo.push({ file: nome, credito: credito(v), ...v });
  }
  fs.writeFileSync(path.join(cartella, 'catalogo.json'), JSON.stringify(catalogo, null, 2) + '\n');
  fs.writeFileSync(
    path.join(cartella, 'CREDITI.md'),
    `# Foto libere (Wikimedia Commons)\n\nOgni foto va pubblicata con il suo credito e il link alla pagina originale (sul sito sotto la foto, su Instagram nella didascalia).\nCon CC BY-SA, una grafica fatta modificando la foto si pubblica con la stessa licenza.\nSe la didascalia nomina una persona, controlla nella descrizione che sia davvero lei. Foto vecchie: «foto d'archivio».\n\n` +
      catalogo.map((v) => `## ${v.file}\n- ${v.credito}\n- ${v.pagina}\n- Data: ${v.data || 'non indicata'} · ${v.larghezza}×${v.altezza} px · categoria: ${v.categoria}\n- ${v.descrizione || 'nessuna descrizione'}\n`).join('\n'),
  );
  console.error(`\nFatto: ${catalogo.length} foto in ${cartella} (crediti in CREDITI.md).`);
}
