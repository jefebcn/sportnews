/**
 * Lettura delle pagine pubbliche della federazione (sito fsgc.sm), solo per quello che i file
 * di FantaTitano non hanno: lo stato delle partite (rinviata, sospesa, a tavolino), l'ordine
 * della classifica ufficiale e lo stato delle partite in corso.
 *
 * Funzioni pure sul testo HTML, senza rete: si provano in tests/fsgc.test.ts.
 * Se la pagina cambia forma, le funzioni restituiscono meno dati, mai dati sbagliati.
 */

import type { StatoSpeciale } from './modello';

export type PartitaFsgc = {
  giornata: number;
  casa: string;
  ospite: string;
  stato: StatoSpeciale | null;
  /** risultato scritto dalla federazione (anche se a tavolino) */
  gc: number | null;
  go: number | null;
  /** il testo della federazione accanto a data o risultato, es. «Rimandato» */
  nota: string | null;
  url: string | null;
};

export type RigaUfficiale = { posizione: number; club: string; punti: number };

export type LiveFsgc = {
  sport: 'calcio' | 'futsal';
  casa: string;
  ospite: string;
  gc: number | null;
  go: number | null;
  /** classe di stato della federazione: live, finished, scheduled, … */
  stato: string | null;
  /** il testo della pillola di stato, così com'è (es. «Live», «Concluso») */
  testo: string | null;
  /** il minuto, solo se la federazione lo scrive */
  minuto: string | null;
  /** la pagina della partita sul sito della federazione */
  url: string | null;
};

/* --------------------------------------------------------------- testo */

const ENTITA: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', egrave: 'è', eacute: 'é', agrave: 'à', ograve: 'ò', ugrave: 'ù', igrave: 'ì' };

export function testo(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITA[n.toLowerCase()] ?? m)
    .replace(/\s+/g, ' ')
    .trim();
}

const senzaAccenti = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');

/** Nome della società come lo scrive la federazione → id usato da FantaTitano. */
const SOCIETA: Record<string, string> = {
  folgore: 'folgore', murata: 'murata', juvenesdogana: 'juvenes', juvenes: 'juvenes', faetano: 'faetano',
  sanmarinoacademy: 'academy', academy: 'academy', smacademyu22: 'academy', fiorentino: 'fiorentino', cailungo: 'cailungo',
  domagnano: 'domagnano', cosmos: 'cosmos', libertas: 'libertas', sangiovanni: 'sangiovanni', trepenne: 'trepenne',
  trefiori: 'trefiori', pennarossa: 'pennarossa', virtus: 'virtus', lafiorita: 'lafiorita',
};

export function idSocieta(nome: string): string | null {
  const k = senzaAccenti(nome).toLowerCase().replace(/\bfutsal\b/g, '').replace(/[^a-z]/g, '');
  return SOCIETA[k] ?? null;
}

/* --------------------------------------------------------------- calendario */

const STATI: [RegExp, StatoSpeciale][] = [
  [/tavolino|\btav\b/i, 'tavolino'],
  [/rimandat|rinviat|riprogrammat/i, 'rinviata'],
  [/sospes/i, 'sospesa'],
  [/annullat/i, 'annullata'],
];

const statoDa = (t: string): StatoSpeciale | null => STATI.find(([re]) => re.test(t))?.[1] ?? null;

/**
 * Le righe del calendario della federazione (tabelle «Squadra in Casa … Stadio» precedute da
 * «Giornata N»). Data in prima colonna, poi casa, risultato, ospite, stadio.
 */
export function calendarioFsgc(html: string): PartitaFsgc[] {
  const fuori: PartitaFsgc[] = [];
  // si scorre il documento in ordine: ogni riga prende l'ultima «Giornata N» vista prima
  const re = /Giornata\s*(\d{1,2})\b|<tr\b[^>]*>([\s\S]*?)<\/tr>/gi;
  let giornata: number | null = null;
  for (const m of html.matchAll(re)) {
    if (m[1]) {
      giornata = Number(m[1]);
      continue;
    }
    if (giornata === null) continue;
    const celle = [...(m[2] ?? '').matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map((c) => c[1]);
    if (celle.length < 5) continue;
    const [data, casaH, risH, ospiteH] = celle;
    const casa = idSocieta(testo(casaH));
    const ospite = idSocieta(testo(ospiteH));
    if (!casa || !ospite) continue;
    const tData = testo(data);
    const tRis = testo(risH);
    const ris = tRis.match(/(\d{1,2})\s*[-:]\s*(\d{1,2})/);
    const altroData = tData.replace(/\d{2}\/\d{2}\/\d{4}|\d{2}:\d{2}|TBD/g, '').trim();
    const altroRis = tRis.replace(/(\d{1,2})\s*[-:]\s*(\d{1,2})/, '').replace(/^-$/, '').trim();
    const nota = [altroData, altroRis].filter(Boolean).join(' · ') || null;
    const stato = statoDa(`${altroData} ${altroRis}`);
    const href = (m[2] ?? '').match(/href="([^"]*\/partita\/[^"]+)"/i)?.[1] ?? null;
    fuori.push({
      giornata,
      casa,
      ospite,
      stato,
      gc: ris && stato !== 'rinviata' && stato !== 'annullata' ? Number(ris[1]) : null,
      go: ris && stato !== 'rinviata' && stato !== 'annullata' ? Number(ris[2]) : null,
      nota,
      url: href && /^https:\/\/www\.fsgc\.sm\//.test(href) ? href : null,
    });
  }
  return fuori;
}

/* --------------------------------------------------------------- classifica */

/** La prima tabella «Pos · Squadra · Punti» della pagina (la pagina live la mostra per il calcio). */
export function classificaUfficiale(html: string): RigaUfficiale[] {
  for (const t of html.matchAll(/<table\b[\s\S]*?<\/table>/gi)) {
    const righe = [...t[0].matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map((r) =>
      [...r[1].matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/gi)].map((c) => testo(c[1])),
    );
    const testa = (righe[0] ?? []).join(' ').toLowerCase();
    if (!/pos/.test(testa) || !/squadra/.test(testa) || !/punti/.test(testa)) continue;
    const out: RigaUfficiale[] = [];
    for (const r of righe.slice(1)) {
      const club = idSocieta(r[1] ?? '');
      const posizione = Number(r[0]);
      const punti = Number(r[2]);
      if (club && Number.isInteger(posizione) && Number.isInteger(punti)) out.push({ posizione, club, punti });
    }
    if (out.length) return out;
  }
  return [];
}

/* --------------------------------------------------------------- live */

/** Le schede delle partite di oggi nella pagina live della federazione. */
export function partiteLiveFsgc(html: string): LiveFsgc[] {
  const blocchi = html.split(/<div\b[^>]*class="[^"]*\blive-block\b[^"]*"[^>]*>/i).slice(1);
  const out: LiveFsgc[] = [];
  for (const b of blocchi) {
    const testa = b.match(/card-header([\s\S]*?)card-body/i)?.[1] ?? '';
    const nomi = [...testa.matchAll(/<small\b[^>]*>([\s\S]*?)<\/small>/gi)].map((x) => testo(x[1]));
    const casa = idSocieta(nomi[0] ?? '');
    const ospite = idSocieta(nomi[1] ?? '');
    if (!casa || !ospite) continue;
    const punteggio = testo(testa).match(/(\d{1,2})\s*:\s*(\d{1,2})/);
    const pillola = b.match(/<div\b[^>]*class="[^"]*\bbg-([a-z_-]+)\b[^"]*rounded-pill[^"]*"[^>]*>([\s\S]*?)<\/div>/i)
      ?? b.match(/<div\b[^>]*class="[^"]*rounded-pill[^"]*\bbg-([a-z_-]+)\b[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
    const tPillola = pillola ? testo(pillola[2]) : null;
    // la riga della competizione serve solo a distinguere il futsal: il suo testo non si usa
    const corpo = b.match(/card-body([\s\S]*)/i)?.[1] ?? '';
    const futsal = [...corpo.matchAll(/<p\b[^>]*text-tertiary[^>]*>([\s\S]*?)<\/p>/gi)].some((x) => /futsal/i.test(x[1]));
    const minuto = tPillola?.match(/(\d{1,3}\s*['’](?:\s*\+\s*\d{1,2}\s*['’])?)/)?.[1]?.replace(/\s+/g, '') ?? null;
    out.push({
      sport: futsal ? 'futsal' : 'calcio',
      casa,
      ospite,
      gc: punteggio ? Number(punteggio[1]) : null,
      go: punteggio ? Number(punteggio[2]) : null,
      stato: pillola ? pillola[1] : null,
      testo: tPillola,
      minuto,
      url: b.match(/href="(https:\/\/www\.fsgc\.sm\/[a-z]{2}\/partita\/[^"]+)"/i)?.[1] ?? null,
    });
  }
  return out;
}

/** Il tempo di gioco dalla cronaca della pagina partita («Inizio Secondo Tempo 45'», …). */
export function tempoDiGioco(html: string): '1T' | 'INT' | '2T' | 'FINE' | null {
  // gli script della pagina contengono le traduzioni di tutte le fasi («Fine Secondo Tempo», …): si leggono solo i tag della cronaca
  const t = testo(html.replace(/<script\b[\s\S]*?<\/script>/gi, '').replace(/var (?:translations|lang)\s*=\s*\{[\s\S]*?\};/g, ''));
  const c = (s: string) => t.includes(s);
  if (c('Fine Secondo Tempo')) return 'FINE';
  if (c('Inizio Secondo Tempo')) return '2T';
  if (c('Fine Primo Tempo')) return 'INT';
  if (c('Inizio Primo Tempo')) return '1T';
  return null;
}
