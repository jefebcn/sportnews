#!/usr/bin/env node
/**
 * Le notizie nuove sullo sport di San Marino, dai feed pubblici delle testate e dalle pagine
 * della federazione. Serve alla redazione (e alle bozze automatiche) per sapere di cosa scrivere:
 * non copia testi né foto, dà solo titolo, riassunto e indirizzo.
 *
 *   node scripts/fonti.mjs                  elenco in JSON delle notizie non ancora viste (ultimi 3 giorni)
 *   node scripts/fonti.mjs --giorni 7       ultimi 7 giorni
 *   node scripts/fonti.mjs --tutte          anche quelle già viste
 *   node scripts/fonti.mjs --segna URL ...  segna come viste (scritte o scartate) in content/fonti-viste.json
 *
 * Una notizia è «vista» anche se il suo indirizzo compare nei campi `fonti` di un articolo.
 */
import fs from 'node:fs';
import path from 'node:path';

const RADICE = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const VISTE = path.join(RADICE, 'content', 'fonti-viste.json');
const AGENTE = 'Mozilla/5.0 (compatible; TitanPulse/1.0; redazione)';

/**
 * Le fonti, con la regola per tenere solo lo sport di San Marino (scelte da Alex, 06/12):
 * RTV, GiornaleSM, Libertas e CONS per tutti gli sport; FSGC solo per calcio e futsal;
 * per il basket i risultati ufficiali FIP del Basket 2000 San Marino (Alex, 07/12).
 */
export const FONTI = [
  {
    id: 'smrtv',
    nome: 'San Marino RTV',
    url: 'https://www.sanmarinortv.sm/sport-c12.xml',
    tipo: 'rss',
    // le categorie di San Marino: le altre (Calcio, Basket, Motori, Altri Sport) sono sport italiano o estero
    tieni: (v) => v.categorie.some((c) => /^(Calcio Samm\.|Sport samm\.|Comunicati sport)$/i.test(c)),
  },
  {
    id: 'giornalesm',
    nome: 'GiornaleSM',
    url: 'https://giornalesm.com/feed/',
    tipo: 'rss',
    tieni: (v) => v.categorie.includes('Sport') && v.categorie.includes('San Marino'),
  },
  {
    id: 'libertas',
    nome: 'Libertas',
    url: 'https://www.libertas.sm/feed/',
    tipo: 'rss',
    tieni: (v) => v.categorie.includes('Sport') && !v.categorie.includes('Rimini'),
  },
  {
    id: 'cons',
    nome: 'Comitato Olimpico (CONS)',
    url: 'https://www.cons.sm/feed/',
    tipo: 'rss',
    tieni: () => true,
  },
  {
    id: 'fsgc',
    nome: 'FSGC',
    // solo calcio e futsal
    url: 'https://www.fsgc.sm/it/news',
    tipo: 'fsgc',
    tieni: () => true,
  },
  {
    id: 'fip-basket2000',
    nome: 'FIP, risultati ufficiali',
    // Divisione Regionale 2 dell'Emilia-Romagna (codice FIP «PM»), girone F, dove gioca il Basket 2000 San Marino
    url: 'https://backend.fip.it/api/v1/',
    tipo: 'fip',
    girone: { sesso: 'M', comitato_codice: 'REM', codice_campionato: 'PM', codice_fase: '1', codice_girone: '85838' },
    nomeGirone: 'DR2 girone F',
    squadra: /BASKET 2000 SAN MARINO/i,
    tieni: () => true,
  },
];

/* ------------------------------------------------------------------ lettura */

const ENTITA = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', egrave: 'è', eacute: 'é', agrave: 'à', ograve: 'ò', ugrave: 'ù', igrave: 'ì', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', ndash: '–', hellip: '…' };

export function pulisci(s = '') {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITA[n.toLowerCase()] ?? m)
    .replace(/\s+/g, ' ')
    .trim();
}

const campo = (xml, nome) => xml.match(new RegExp(`<${nome}\\b[^>]*>([\\s\\S]*?)</${nome}>`, 'i'))?.[1];

/** Le voci di un feed RSS. */
export function leggiRss(xml) {
  return [...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)].map(([, it]) => {
    const data = new Date(pulisci(campo(it, 'pubDate') ?? ''));
    return {
      titolo: pulisci(campo(it, 'title')),
      url: pulisci(campo(it, 'link')),
      data: Number.isNaN(data.getTime()) ? null : data.toISOString(),
      sommario: pulisci(campo(it, 'description')).slice(0, 400),
      categorie: [...it.matchAll(/<category\b[^>]*>([\s\S]*?)<\/category>/gi)].map((c) => pulisci(c[1])),
    };
  });
}

const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];

/** Le schede della pagina notizie della federazione. */
export function leggiFsgc(html) {
  const out = [];
  for (const blocco of html.split(/class="[^"]*\bnews-block\b[^"]*"/).slice(1)) {
    const url = blocco.match(/href="(https:\/\/www\.fsgc\.sm\/it\/notizia\/[^"]+)"/)?.[1];
    const titolo = pulisci(blocco.match(/<h2\b[^>]*card-title[^>]*>([\s\S]*?)<\/h2>/)?.[1]);
    if (!url || !titolo) continue;
    const d = pulisci(blocco.match(/card-date[^>]*>([\s\S]*?)</)?.[1]).toLowerCase().match(/(\d{1,2})\s+([a-zà]+)\s+(\d{4})/);
    const mese = d ? MESI.indexOf(d[2]) : -1;
    out.push({
      titolo,
      url,
      data: d && mese >= 0 ? new Date(Date.UTC(Number(d[3]), mese, Number(d[1]), 12)).toISOString() : null,
      sommario: pulisci(blocco.match(/<p\b[^>]*card-text[^>]*>([\s\S]*?)<\/p>/)?.[1]),
      categorie: [],
    });
  }
  return out;
}

/** «LIVIO NERI CESENA» → «Livio Neri Cesena». */
const nomeSquadra = (s = '') => s.toLowerCase().replace(/(^|[\s'.(-])([a-zàèéìòù])/g, (m, a, b) => a + b.toUpperCase()).replace(/\s+/g, ' ').trim();

/** La pagina pubblica di fip.it con i risultati di una giornata. */
export const paginaFip = (g, giornata, ar = 1) =>
  // stesso ordine dei parametri di fip.it, così l'indirizzo coincide con quello copiato dal sito
  `https://fip.it/risultati/?${new URLSearchParams({ group: 'campionati-regionali', regione_codice: 'EM', comitato_codice: g.comitato_codice, sesso: g.sesso, codice_campionato: g.codice_campionato, codice_fase: g.codice_fase, codice_girone: g.codice_girone, codice_ar: String(ar), giornata: String(giornata) })}`;

/**
 * Le partite giocate da una squadra in una giornata, dai dati ufficiali FIP.
 * Si usano solo squadre, punteggio, data e campo: mai arbitri, dirigenti o indirizzi.
 */
export function leggiFip(json, fonte, classifica = []) {
  const riga = classifica.find((r) => fonte.squadra.test(r.nome_squadra ?? ''));
  const posto = riga ? ` In classifica: ${riga.posizione}° con ${riga.punti_classifica} punti (${riga.vinte} vinte, ${riga.perse} perse).` : '';
  return (json?.partite ?? [])
    .filter((p) => fonte.squadra.test(`${p.casa} ${p.ospite}`) && p.punti_casa >= 0 && p.punti_ospite >= 0)
    .map((p) => {
      const omologata = p.punti_casa_uff >= 0;
      const [pc, po] = omologata ? [p.punti_casa_uff, p.punti_ospite_uff] : [p.punti_casa, p.punti_ospite];
      const data = new Date(`${p.data_partita}T${p.ora_partita || '21:00'}:00+01:00`);
      return {
        titolo: `${nomeSquadra(p.casa)} – ${nomeSquadra(p.ospite)} ${pc}-${po} (${fonte.nomeGirone}, ${p.giornata}ª giornata)`,
        // una partita del Basket 2000 per giornata: l’indirizzo della giornata basta, ed è quello citato negli articoli
        url: paginaFip(fonte.girone, p.giornata, p.codice_andata_ritorno ?? json.codice_andata_ritorno),
        data: Number.isNaN(data.getTime()) ? null : data.toISOString(),
        sommario: `${omologata ? 'Risultato omologato' : 'Risultato del sito FIP, non ancora omologato'}. Giocata il ${p.data_partita.split('-').reverse().join('/')} alle ${p.ora_partita} a ${nomeSquadra(p.campo_gioco)} (${nomeSquadra(p.citta_campo_gioco)}).${posto}`,
        categorie: ['Basket'],
      };
    });
}

/* ------------------------------------------------------------------ viste */

export function indirizziVisti(radice = RADICE) {
  const visti = new Set(fs.existsSync(VISTE) ? JSON.parse(fs.readFileSync(VISTE, 'utf8')) : []);
  const cartella = path.join(radice, 'content', 'articoli');
  for (const f of fs.existsSync(cartella) ? fs.readdirSync(cartella) : []) {
    if (!f.endsWith('.mdx')) continue;
    for (const m of fs.readFileSync(path.join(cartella, f), 'utf8').matchAll(/url:\s*["']?(https:\/\/[^\s"']+)/g)) visti.add(m[1]);
  }
  return visti;
}

function segna(indirizzi) {
  const prima = fs.existsSync(VISTE) ? JSON.parse(fs.readFileSync(VISTE, 'utf8')) : [];
  const tutti = [...new Set([...prima, ...indirizzi])].slice(-1000);
  fs.writeFileSync(VISTE, JSON.stringify(tutti, null, 2) + '\n');
  console.error(`Segnate ${tutti.length - prima.length} notizie come viste.`);
}

/* ------------------------------------------------------------------ main */

async function scarica(url) {
  const r = await fetch(url, { headers: { 'user-agent': AGENTE }, signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.text();
}

/** Le ultime tre giornate del girone (la risposta senza giornata è quella in corso) e la classifica. */
async function voceFip(f) {
  const chiedi = async (percorso, extra = {}) => JSON.parse(await scarica(`${f.url}${percorso}?${new URLSearchParams({ ...f.girone, ...extra })}`));
  const ora = await chiedi('risultati');
  const classifica = await chiedi('classifica').catch(() => []);
  const voci = leggiFip(ora, f, classifica);
  for (const g of [ora.giornata - 1, ora.giornata - 2].filter((g) => g >= 1)) {
    voci.push(...leggiFip(await chiedi('risultati', { giornata: String(g), codice_andata_ritorno: String(ora.codice_andata_ritorno ?? 1) }), f, classifica));
  }
  return voci;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const arg = process.argv.slice(2);
  if (arg[0] === '--segna') {
    segna(arg.slice(1).filter((u) => u.startsWith('https://')));
    process.exit(0);
  }
  const giorni = Number(arg[arg.indexOf('--giorni') + 1]) || 3;
  const tutte = arg.includes('--tutte');
  const dal = Date.now() - giorni * 24 * 3600 * 1000;
  const visti = tutte ? new Set() : indirizziVisti();
  const notizie = [];
  const errori = [];
  for (const f of FONTI) {
    try {
      const voci = f.tipo === 'fip' ? await voceFip(f) : f.tipo === 'rss' ? leggiRss(await scarica(f.url)) : leggiFsgc(await scarica(f.url));
      for (const v of voci) {
        if (!v.url || visti.has(v.url) || !f.tieni(v)) continue;
        if (v.data && new Date(v.data).getTime() < dal) continue;
        notizie.push({ fonte: f.nome, ...v });
      }
    } catch (e) {
      errori.push(`${f.nome}: ${e.message}`);
    }
  }
  notizie.sort((a, b) => (b.data ?? '').localeCompare(a.data ?? ''));
  console.log(JSON.stringify({ notizie, errori }, null, 2));
}
