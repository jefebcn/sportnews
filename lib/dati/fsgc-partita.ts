/**
 * La pagina di una partita sul sito della federazione (fsgc.sm/it/partita/…): punteggio e stato,
 * cronaca (gol, assist, cartellini, cambi, fasi), arbitri, formazioni e statistiche.
 *
 * Funzioni pure sul testo HTML, senza rete: si provano in tests/fsgc-partita.test.ts.
 * Se la pagina cambia forma si restituisce meno, mai dati inventati. Stemmi e immagini
 * della pagina non si leggono: le squadre si mostrano con nome e colore.
 */
import { testo } from './fsgc-lettura';

export type Lato = 'casa' | 'ospite';
export type StatoScheda = 'live' | 'finita' | 'programmata' | null;

/**
 * `slug`/`esceSlug`: il nome completo dal link della federazione, per distinguere due giocatori
 * con lo stesso nome abbreviato (i fratelli «A. Garcia Rufer» della Folgore).
 */
export type VoceCronaca = { tipo: string; giocatore: string; slug?: string; /** per i cambi: chi esce */ esce?: string; esceSlug?: string };
export type RigaCronaca =
  | { genere: 'fase'; testo: string; minuto: string | null }
  | { genere: 'eventi'; minuto: string | null; casa: VoceCronaca[]; ospite: VoceCronaca[] };

/** `slug`: il nome completo dal link della federazione («olivieri-alberto»), per riconoscere il giocatore. */
export type Giocatore = { numero: string | null; nome: string; ruolo: string | null; capitano: boolean; slug: string | null };
export type Formazioni = {
  allenatori: { casa: string | null; ospite: string | null };
  titolari: { casa: Giocatore[]; ospite: Giocatore[] };
  panchina: { casa: Giocatore[]; ospite: Giocatore[] };
};
export type Statistica = { voce: string; casa: number; ospite: number };
export type Ufficiale = { ruolo: string; nome: string };

export type SchedaPartita = {
  stato: StatoScheda;
  gc: number | null;
  go: number | null;
  /** «Stadio di …», come lo scrive la federazione */
  luogo: string | null;
  cronaca: RigaCronaca[];
  ufficiali: Ufficiale[];
  formazioni: Formazioni | null;
  statistiche: Statistica[];
};

const senzaScript = (h: string) => h.replace(/<script\b[\s\S]*?<\/script>/gi, '').replace(/<style\b[\s\S]*?<\/style>/gi, '');

/** il contenuto di una scheda (tab) della pagina, fino all'inizio della successiva */
function pannello(html: string, id: string, fine: string[]): string {
  const i = html.search(new RegExp(`id="${id}"`, 'i'));
  if (i < 0) return '';
  const dopo = html.slice(i);
  const finali = fine.map((f) => dopo.search(new RegExp(`id="${f}"`, 'i'))).filter((n) => n > 0);
  return finali.length ? dopo.slice(0, Math.min(...finali)) : dopo;
}

const minutoDa = (s: string): string | null => {
  const t = testo(s).replace(/\s+/g, '');
  return /^\d{1,3}'(\+\d{1,2}'?)?$/.test(t) ? t.replace(/'$/, "'") : null;
};

/** «olivieri-alberto» dagli attributi di un link a /giocatore/<slug>/<id>, se c'è */
const slugDa = (attributi: string) => attributi.match(/\/giocatore\/([a-z0-9-]+)\/\d+/i)?.[1]?.toLowerCase();
/** toglie i campi slug vuoti, così le voci senza link restano come prima */
const conSlug = (v: VoceCronaca): VoceCronaca => {
  if (!v.slug) delete v.slug;
  if (!v.esceSlug) delete v.esceSlug;
  if (v.esce === undefined) delete v.esce;
  return v;
};

/** le voci (Gol, Assist, Ammonizione, Entra/Esce…) di una cella della cronaca */
function vociCella(cella: string): VoceCronaca[] {
  const out: VoceCronaca[] = [];
  // un cambio: «Entra <a>X</a> … Esce <a>Y</a>»
  for (const m of cella.matchAll(/>\s*Entra\s*<\/span>[\s\S]*?<a\b([^>]*)>([\s\S]*?)<\/a>[\s\S]*?Esce\s*<\/span>[\s\S]*?<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    out.push(conSlug({ tipo: 'Cambio', giocatore: testo(m[2]), slug: slugDa(m[1]), esce: testo(m[4]), esceSlug: slugDa(m[3]) }));
  }
  const senzaCambi = cella.replace(/>\s*Entra\s*<\/span>[\s\S]*?Esce\s*<\/span>[\s\S]*?<\/a>/gi, '>');
  for (const m of senzaCambi.matchAll(/<span class="fw-bold">([^<]{2,30})<\/span>[\s\S]*?<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const tipo = testo(m[1]);
    const giocatore = testo(m[3]);
    if (tipo && giocatore) out.push(conSlug({ tipo, giocatore, slug: slugDa(m[2]) }));
  }
  return out;
}

export function cronacaDa(html: string): RigaCronaca[] {
  const p = pannello(html, 'pills-details', ['pills-rosters', 'pills-stats']);
  const tabella = p.match(/<tbody\b[^>]*>([\s\S]*?)<\/tbody>/i)?.[1] ?? '';
  const out: RigaCronaca[] = [];
  for (const r of tabella.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const celle = [...r[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map((c) => c[1]);
    if (celle.length === 1) {
      const fase = r[1].match(/<span>([\s\S]*?)<small\b[^>]*>([\s\S]*?)<\/small>/i);
      if (fase && testo(fase[1])) out.push({ genere: 'fase', testo: testo(fase[1]), minuto: minutoDa(fase[2]) });
    } else if (celle.length === 3) {
      const casa = vociCella(celle[0]);
      const ospite = vociCella(celle[2]);
      if (casa.length || ospite.length) out.push({ genere: 'eventi', minuto: minutoDa(celle[1]), casa, ospite });
    }
  }
  return out;
}

export function ufficialiDa(html: string): Ufficiale[] {
  const p = pannello(html, 'pills-details', ['pills-rosters', 'pills-stats']);
  const tabelle = [...p.matchAll(/<table\b[^>]*>([\s\S]*?)<\/table>/gi)];
  const t = tabelle.find((x) => /Arbitro/i.test(x[1]))?.[1];
  if (!t) return [];
  const out: Ufficiale[] = [];
  let ruolo: string | null = null;
  for (const c of t.matchAll(/<td\b([^>]*)>([\s\S]*?)<\/td>/gi)) {
    const v = testo(c[2]);
    if (!v) continue;
    if (/fw-bold/.test(c[1])) ruolo = v;
    else if (ruolo) out.push({ ruolo, nome: v });
  }
  return out;
}

function giocatoreDa(cella: string): Giocatore | null {
  const nome = cella.match(/<a\b[^>]*>([\s\S]*?)<\/a>/i);
  if (!nome || !testo(nome[1])) return null;
  const ruolo = cella.match(/<p\b[^>]*fw-italic[^>]*>([\s\S]*?)<\/p>/i);
  const slug = cella.match(/\/giocatore\/([a-z0-9-]+)\/\d+/i)?.[1]?.toLowerCase() ?? null;
  return { numero: null, nome: testo(nome[1]), ruolo: ruolo ? testo(ruolo[1]) || null : null, capitano: /fa-circle-c\b/.test(cella), slug };
}

export function formazioniDa(html: string): Formazioni | null {
  const p = pannello(html, 'pills-rosters', ['pills-stats']);
  if (!p) return null;
  const f: Formazioni = { allenatori: { casa: null, ospite: null }, titolari: { casa: [], ospite: [] }, panchina: { casa: [], ospite: [] } };
  let sezione: 'allenatori' | 'titolari' | 'panchina' | null = null;
  for (const r of p.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const th = r[1].match(/<th\b[^>]*>([\s\S]*?)<\/th>/i);
    if (th) {
      const t = testo(th[1]).toLowerCase();
      sezione = t.startsWith('allenator') ? 'allenatori' : t.startsWith('titolar') ? 'titolari' : t.startsWith('panchin') ? 'panchina' : null;
      continue;
    }
    const celle = [...r[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map((c) => c[1]);
    if (sezione === 'allenatori' && celle.length === 2) {
      const nome = (c: string) => testo(c.match(/<a\b[^>]*>([\s\S]*?)<\/a>/i)?.[1] ?? '') || null;
      f.allenatori = { casa: nome(celle[0]), ospite: nome(celle[1]) };
    } else if ((sezione === 'titolari' || sezione === 'panchina') && celle.length === 4) {
      const numero = (c: string) => testo(c).match(/^\d{1,3}$/)?.[0] ?? null;
      const casa = giocatoreDa(celle[1]);
      const ospite = giocatoreDa(celle[2]);
      if (casa) f[sezione].casa.push({ ...casa, numero: numero(celle[0]) });
      if (ospite) f[sezione].ospite.push({ ...ospite, numero: numero(celle[3]) });
    }
  }
  const vuote = !f.titolari.casa.length && !f.titolari.ospite.length && !f.panchina.casa.length && !f.panchina.ospite.length;
  return vuote && !f.allenatori.casa && !f.allenatori.ospite ? null : f;
}

export function statisticheDa(html: string): Statistica[] {
  const p = pannello(html, 'pills-stats', []);
  const out: Statistica[] = [];
  for (const r of p.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const celle = [...r[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map((c) => testo(c[1]));
    if (celle.length !== 3) continue;
    const [casa, voce, ospite] = celle;
    if (/^\d{1,3}$/.test(casa) && /^\d{1,3}$/.test(ospite) && voce) out.push({ voce, casa: Number(casa), ospite: Number(ospite) });
  }
  return out;
}

export function schedaPartitaDa(sorgente: string): SchedaPartita {
  const html = senzaScript(sorgente);
  const testa = html.match(/col-6 px-2 text-center[\s\S]*?<\/h1>([\s\S]*?)<\/div>\s*<\/div>/i);
  const blocco = testa?.[0] ?? '';
  const classe = blocco.match(/<small\b[^>]*class="[^"]*\btext-(live|finished|scheduled)\b/i)?.[1]?.toLowerCase();
  const stato: StatoScheda = classe === 'live' ? 'live' : classe === 'finished' ? 'finita' : classe === 'scheduled' ? 'programmata' : null;
  const punteggio = testo(blocco.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? '').match(/^(\d{1,2})\s*:\s*(\d{1,2})$/);
  const luogo = [...blocco.matchAll(/<span>([\s\S]*?)<\/span>/gi)].map((m) => testo(m[1])).find((t) => /^stadio\b/i.test(t)) ?? null;
  return {
    stato,
    gc: punteggio ? Number(punteggio[1]) : null,
    go: punteggio ? Number(punteggio[2]) : null,
    luogo,
    cronaca: cronacaDa(html),
    ufficiali: ufficialiDa(html),
    formazioni: formazioniDa(html),
    statistiche: statisticheDa(html),
  };
}

/** Il tempo di gioco dall'ultima fase scritta in cronaca (la cronaca va dalla più recente). */
export function tempoDaCronaca(c: RigaCronaca[]): '1° tempo' | 'Intervallo' | '2° tempo' | null {
  const fasi = c.filter((r): r is Extract<RigaCronaca, { genere: 'fase' }> => r.genere === 'fase').map((r) => r.testo.toLowerCase());
  if (fasi.some((f) => f.startsWith('fine secondo') || f.startsWith('fine partita'))) return null;
  if (fasi.some((f) => f.startsWith('inizio secondo'))) return '2° tempo';
  if (fasi.some((f) => f.startsWith('fine primo'))) return 'Intervallo';
  if (fasi.some((f) => f.startsWith('inizio primo'))) return '1° tempo';
  return null;
}
