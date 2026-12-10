/**
 * La Coppa letta dalla pagina pubblica della federazione: il «Tabellone» (turni, gare, risultati,
 * rigori) e l'albo d'oro. Da qui si costruisce il tabellone del sito: chi passa il turno, chi è
 * eliminato, quali gare restano da giocare.
 *
 * Funzioni pure sul testo HTML, senza rete: si provano in tests/coppa.test.ts.
 * Se la pagina cambia forma, le funzioni restituiscono meno dati, mai dati sbagliati.
 *
 * Regolamento (dalla pagina della federazione): nei turni di andata e ritorno passa chi segna
 * più gol nelle due gare; in parità, supplementari e rigori (niente regola dei gol in trasferta).
 */

import { idSocieta, testo } from './fsgc-lettura';

export const TURNI = ['Turno preliminare', 'Ottavi', 'Quarti', 'Semifinali', 'Finale'] as const;
export type NomeTurno = (typeof TURNI)[number];

export type Gara = {
  turno: NomeTurno;
  fase: 'andata' | 'ritorno' | 'unica';
  /** id della società (come in FantaTitano) o, se sconosciuta, il nome della federazione */
  casa: string;
  ospite: string;
  nomeCasa: string;
  nomeOspite: string;
  coloreCasa: string | null;
  coloreOspite: string | null;
  gc: number | null;
  go: number | null;
  /** rigori, solo se la federazione li scrive */
  rc: number | null;
  ro: number | null;
  /** «15/12/2026 20:45» com'è sulla pagina */
  data: string | null;
  url: string | null;
};

/* --------------------------------------------------------------- lettura */

function nomeTurno(t: string): { turno: NomeTurno; fase: Gara['fase'] } | null {
  const [base, fase] = t.split('|').map((s) => s.trim().toLowerCase());
  const f: Gara['fase'] = fase?.startsWith('andata') ? 'andata' : fase?.startsWith('ritorno') ? 'ritorno' : 'unica';
  if (/^preliminar|^turno prel/.test(base)) return { turno: 'Turno preliminare', fase: f };
  if (/^ottav/.test(base)) return { turno: 'Ottavi', fase: f };
  if (/^quart/.test(base)) return { turno: 'Quarti', fase: f };
  if (/^semifinal/.test(base)) return { turno: 'Semifinali', fase: f };
  if (/^final/.test(base)) return { turno: 'Finale', fase: f };
  return null;
}

const numero = (s: string | undefined) => (s && /^\d+$/.test(s.trim()) ? Number(s.trim()) : null);

function riga(html: string) {
  const nome = testo(html.match(/<div class="col-8">([\s\S]*?)<\/div>/)?.[1] ?? '');
  const colore = html.match(/style="color:\s*(#[0-9a-fA-F]{3,8})/)?.[1] ?? null;
  const punteggio = html.match(/<div class="col-2[^"]*">([\s\S]*?)<\/div>/)?.[1] ?? '';
  const spans = [...punteggio.matchAll(/<span[^>]*>([^<]*)<\/span>/g)].map((m) => m[1].trim());
  const gol = numero(spans[0]);
  const rigori = spans.slice(1).map((s) => s.match(/^\((\d+)\)$/)?.[1]).find(Boolean);
  return { nome, colore, gol, rigori: rigori ? Number(rigori) : null };
}

/** Tutte le gare del «Tabellone», nell'ordine della pagina. */
export function tabelloneCoppa(html: string): Gara[] {
  const inizio = html.indexOf('id="pills-ranking"');
  if (inizio < 0) return [];
  const resto = html.slice(inizio);
  const fine = resto.indexOf('class="tab-pane', 20);
  const pannello = fine > 0 ? resto.slice(0, fine) : resto;

  const intestazioni = [...pannello.matchAll(/<div class="bg-primary[^"]*">\s*<span>([^<]+)<\/span>/g)];
  const gare: Gara[] = [];
  intestazioni.forEach((h, i) => {
    const t = nomeTurno(testo(h[1]));
    if (!t) return;
    const pezzo = pannello.slice(h.index! + h[0].length, intestazioni[i + 1]?.index ?? pannello.length);
    for (const a of pezzo.matchAll(/<a href="(https:\/\/www\.fsgc\.sm\/[^"]*\/partita\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/g)) {
      const righe = a[2].split(/<div class="row\b/).slice(1);
      if (righe.length < 2) continue;
      const c = riga(righe[0]);
      const o = riga(righe[1]);
      if (!c.nome || !o.nome) continue;
      const d = a[2].match(/(\d{2}\/\d{2}\/\d{4})\s+(\d{1,2}:\d{2})/);
      const giocata = c.gol !== null && o.gol !== null;
      gare.push({
        ...t,
        casa: idSocieta(c.nome) ?? c.nome,
        ospite: idSocieta(o.nome) ?? o.nome,
        nomeCasa: c.nome,
        nomeOspite: o.nome,
        coloreCasa: c.colore,
        coloreOspite: o.colore,
        gc: giocata ? c.gol : null,
        go: giocata ? o.gol : null,
        rc: giocata && c.rigori !== null && o.rigori !== null ? c.rigori : null,
        ro: giocata && c.rigori !== null && o.rigori !== null ? o.rigori : null,
        data: d ? `${d[1]} ${d[2]}` : null,
        url: a[1],
      });
    }
  });
  return gare;
}

/** La stagione mostrata dalla pagina (il bottone evidenziato): «2025 - 2026» → «2025-26», «2026 - 2026» → «2026». */
export function stagioneMostrata(html: string): string | null {
  const m = html.match(/<a class="[^"]*\bbg-primary\b[^"]*" href="[^"]*season_id=\d+"[^>]*>\s*(\d{4})\s*-\s*(\d{4})\s*<\/a>/);
  if (!m) return null;
  return m[1] === m[2] ? m[1] : `${m[1]}-${m[2].slice(2)}`;
}

export type Albo = { stagione: string; vincitore: string; id: string | null };

/** L'albo d'oro (stagione e vincitrice), dalla più recente. */
export function alboDoro(html: string): Albo[] {
  const inizio = html.indexOf('id="pills-honours-list"');
  if (inizio < 0) return [];
  const resto = html.slice(inizio);
  const tabella = resto.slice(0, resto.indexOf('</table>') + 8);
  const righe: Albo[] = [];
  for (const r of tabella.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)) {
    const celle = [...r[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((m) => testo(m[1]));
    if (celle.length >= 2 && /^\d{4}(-\d{2,4})?$/.test(celle[0]) && celle[1]) {
      righe.push({ stagione: celle[0], vincitore: celle[1], id: idSocieta(celle[1]) });
    }
  }
  return righe;
}

/* --------------------------------------------------------------- tabellone */

export type SquadraCoppa = { id: string; nome: string; colore: string | null };

/** Un lato di un accoppiamento: una squadra, oppure la vincente di un altro accoppiamento ancora aperto. */
export type Lato = { squadra: SquadraCoppa } | { vincenteDi: [SquadraCoppa, SquadraCoppa] };

export type Accoppiamento = {
  lati: [Lato, Lato];
  /** le gare, andata poi ritorno (vuoto se gli accoppiamenti sono noti ma le gare non ancora in calendario) */
  gare: Gara[];
  /** gol totali, solo a gare tutte giocate */
  totale: [number, number] | null;
  rigori: [number, number] | null;
  /** id della squadra che passa il turno (o vince la Coppa) */
  passa: string | null;
  /** la prossima gara da giocare */
  prossima: Gara | null;
  /** accoppiamento preso dal sorteggio pubblicato, non ancora dalla pagina del tabellone */
  daSorteggio?: boolean;
};

export type Ammessa = { squadra: SquadraCoppa; turno: NomeTurno; detentrice: boolean };

export type Turno = {
  nome: NomeTurno;
  accoppiamenti: Accoppiamento[];
  ammesse: Ammessa[];
  /** accoppiamenti e ammesse in un'unica colonna, nell'ordine del tabellone */
  colonna: (Accoppiamento | Ammessa)[];
};

export const eAmmessa = (v: Accoppiamento | Ammessa): v is Ammessa => 'turno' in v;

export type Coppa = {
  turni: Turno[];
  vincitrice: SquadraCoppa | null;
  detentrice: string | null;
  albo: Albo[];
  stagione: string | null;
  marcatori: MarcatoreCoppa[];
};

/**
 * Accoppiamenti del turno successivo già sorteggiati ma non ancora sulla pagina del tabellone
 * (si scrivono qui con la fonte, e si tolgono quando la federazione li pubblica: da quel momento
 * vale la pagina). Un lato con due squadre è «la vincente di».
 */
export type SorteggioNoto = { turno: NomeTurno; accoppiamenti: [string | [string, string], string | [string, string]][]; fonte: string };

const chiave = (a: string, b: string) => [a, b].sort().join('|');
const squadraDi = (g: Gara, lato: 'casa' | 'ospite'): SquadraCoppa =>
  lato === 'casa' ? { id: g.casa, nome: g.nomeCasa, colore: g.coloreCasa } : { id: g.ospite, nome: g.nomeOspite, colore: g.coloreOspite };
const giocata = (g: Gara) => g.gc !== null && g.go !== null;

export const squadreDi = (a: Accoppiamento): SquadraCoppa[] =>
  a.lati.flatMap((l) => ('squadra' in l ? [l.squadra] : l.vincenteDi));

/** Il nome del lato: la squadra, o «Vincente A-B». */
export const nomeLato = (l: Lato) => ('squadra' in l ? l.squadra.nome : `Vincente ${l.vincenteDi[0].nome}-${l.vincenteDi[1].nome}`);

function accoppiamento(gare: Gara[]): Accoppiamento {
  // andata prima del ritorno; se la stessa fase compare due volte (gara ripetuta), vale l'ultima
  const perFase = new Map<string, Gara>();
  for (const g of gare) perFase.set(g.fase, g);
  const ordinate = [...perFase.values()].sort((x, y) => (x.fase === 'ritorno' ? 1 : 0) - (y.fase === 'ritorno' ? 1 : 0));
  const prima = ordinate[0];
  const a = squadraDi(prima, 'casa');
  const b = squadraDi(prima, 'ospite');
  const tutte = ordinate.every(giocata) && (ordinate.length === 2 || prima.fase === 'unica');
  let totale: [number, number] | null = null;
  let rigori: [number, number] | null = null;
  if (tutte) {
    totale = [0, 0];
    for (const g of ordinate) {
      const golA = g.casa === a.id ? g.gc! : g.go!;
      const golB = g.casa === a.id ? g.go! : g.gc!;
      totale = [totale[0] + golA, totale[1] + golB];
    }
    const ultima = ordinate[ordinate.length - 1];
    if (ultima.rc !== null && ultima.ro !== null) rigori = ultima.casa === a.id ? [ultima.rc, ultima.ro] : [ultima.ro, ultima.rc];
  }
  let passa: string | null = null;
  if (totale && totale[0] !== totale[1]) passa = totale[0] > totale[1] ? a.id : b.id;
  else if (rigori && rigori[0] !== rigori[1]) passa = rigori[0] > rigori[1] ? a.id : b.id;
  return {
    lati: [{ squadra: a }, { squadra: b }],
    gare: ordinate,
    totale,
    rigori,
    passa,
    prossima: ordinate.find((g) => !giocata(g)) ?? null,
  };
}

/**
 * Dalle gare al tabellone: un turno per colonna, gli accoppiamenti ordinati in modo che chi si
 * incontra nel turno dopo stia vicino, le squadre ammesse direttamente a un turno (la detentrice)
 * e i turni ancora da giocare, con «la vincente di» quando l'incrocio è già noto.
 */
export function costruisciCoppa(gare: Gara[], albo: Albo[] = [], sorteggi: SorteggioNoto[] = [], stagione: string | null = null): Coppa {
  // la detentrice è la vincitrice dell'edizione prima di quella mostrata
  const detentrice = albo.find((r) => r.stagione !== stagione)?.id ?? null;
  const presenti = TURNI.filter((t) => gare.some((g) => g.turno === t));
  const turni: Turno[] = presenti.map((nome) => {
    const gruppi = new Map<string, Gara[]>();
    for (const g of gare.filter((x) => x.turno === nome)) {
      const k = chiave(g.casa, g.ospite);
      gruppi.set(k, [...(gruppi.get(k) ?? []), g]);
    }
    return { nome, accoppiamenti: [...gruppi.values()].map(accoppiamento), ammesse: [], colonna: [] };
  });

  // chi compare nel turno dopo è passato, anche se il risultato non basta a dirlo (es. gara ripetuta)
  turni.forEach((t, i) => {
    const dopo = turni[i + 1];
    if (!dopo) return;
    const avanti = new Set(dopo.accoppiamenti.flatMap((a) => squadreDi(a).map((s) => s.id)));
    for (const a of t.accoppiamenti) {
      const dentro = squadreDi(a).filter((s) => avanti.has(s.id));
      if (dentro.length === 1) a.passa = dentro[0].id;
    }
    // ammesse direttamente al turno dopo: nel turno dopo, ma in nessun accoppiamento di questo
    const qui = new Set(t.accoppiamenti.flatMap((a) => squadreDi(a).map((s) => s.id)));
    for (const a of dopo.accoppiamenti) {
      for (const s of squadreDi(a)) {
        if (!qui.has(s.id)) t.ammesse.push({ squadra: s, turno: dopo.nome, detentrice: s.id === detentrice });
      }
    }
  });

  // turni successivi: dal sorteggio noto, oppure la finale tra le vincenti delle due semifinali
  const vincente = (a: Accoppiamento): Lato => {
    const s = squadreDi(a);
    const p = s.find((x) => x.id === a.passa);
    return p ? { squadra: p } : { vincenteDi: [s[0], s[1]] };
  };
  for (let guardia = 0; guardia < TURNI.length; guardia++) {
    const ultimo = turni[turni.length - 1];
    if (!ultimo || ultimo.nome === 'Finale') break;
    const prossimo = TURNI[TURNI.indexOf(ultimo.nome) + 1];
    const s = sorteggi.find((x) => x.turno === prossimo);
    const aperti = ultimo.accoppiamenti;
    let nuovi: Accoppiamento[] | null = null;
    if (s) {
      const latoDa = (v: string | [string, string]): Lato | null => {
        if (typeof v === 'string') {
          const a = aperti.find((x) => squadreDi(x).some((q) => q.id === v));
          const q = a && squadreDi(a).find((x) => x.id === v);
          return a && q && (a.passa === v || a.passa === null) ? { squadra: q } : null;
        }
        const a = aperti.find((x) => {
          const ids = squadreDi(x).map((q) => q.id);
          return ids.includes(v[0]) && ids.includes(v[1]);
        });
        return a ? vincente(a) : null;
      };
      const coppie = s.accoppiamenti.map(([x, y]) => [latoDa(x), latoDa(y)] as const);
      // il sorteggio vale solo se tutte le squadre sono davvero nel turno di prima
      if (coppie.length && coppie.every(([x, y]) => x && y)) {
        nuovi = coppie.map(([x, y]) => ({ lati: [x!, y!], gare: [], totale: null, rigori: null, passa: null, prossima: null, daSorteggio: true }));
      }
    } else if (prossimo === 'Finale' && aperti.length === 2) {
      nuovi = [{ lati: [vincente(aperti[0]), vincente(aperti[1])], gare: [], totale: null, rigori: null, passa: null, prossima: null }];
    }
    turni.push({ nome: prossimo, accoppiamenti: nuovi ?? [], ammesse: [], colonna: [] });
    if (!nuovi) {
      // incroci non ancora noti: le colonne restanti restano vuote fino alla finale
      for (const t of TURNI.slice(TURNI.indexOf(prossimo) + 1)) turni.push({ nome: t, accoppiamenti: [], ammesse: [], colonna: [] });
      break;
    }
  }

  // ordine: si parte dall'ultimo turno con accoppiamenti e si va indietro, chi si incontra dopo sta vicino
  for (let i = turni.length - 2; i >= 0; i--) {
    const dopo = turni[i + 1];
    if (!dopo.accoppiamenti.length) continue;
    const posto = new Map<string, number>();
    dopo.accoppiamenti.forEach((a, j) => squadreDi(a).forEach((s, k) => posto.set(s.id, j * 4 + k)));
    const pos = (ids: string[]) => Math.min(...ids.map((id) => posto.get(id) ?? Infinity));
    const indice = new Map(turni[i].accoppiamenti.map((a, j) => [a, j]));
    turni[i].accoppiamenti.sort((x, y) => pos(squadreDi(x).map((s) => s.id)) - pos(squadreDi(y).map((s) => s.id)) || indice.get(x)! - indice.get(y)!);
    turni[i].ammesse.sort((x, y) => pos([x.squadra.id]) - pos([y.squadra.id]));
  }
  turni.forEach((t, i) => {
    const dopo = turni[i + 1];
    const posto = new Map<string, number>();
    dopo?.accoppiamenti.forEach((a, j) => squadreDi(a).forEach((s, k) => posto.set(s.id, j * 4 + k)));
    const pos = (v: Accoppiamento | Ammessa) =>
      Math.min(...(eAmmessa(v) ? [v.squadra] : squadreDi(v)).map((s) => posto.get(s.id) ?? Infinity));
    const tutte: (Accoppiamento | Ammessa)[] = [...t.accoppiamenti, ...t.ammesse];
    t.colonna = tutte.map((v, k) => ({ v, k })).sort((x, y) => pos(x.v) - pos(y.v) || x.k - y.k).map((x) => x.v);
  });

  const finale = turni.find((t) => t.nome === 'Finale')?.accoppiamenti[0];
  const vinta = finale?.passa ? squadreDi(finale).find((s) => s.id === finale.passa) ?? null : null;
  return { turni, vincitrice: vinta, detentrice, albo, stagione, marcatori: [] };
}

export type MarcatoreCoppa = {
  /** posizione con i pari merito: chi ha gli stessi gol ha la stessa posizione */
  posizione: number;
  nome: string;
  squadra: string;
  /** id della società, se riconosciuta */
  club: string | null;
  gol: number;
  /** solo se la federazione li pubblica (nel futsal no) */
  assist: number | null;
  presenze: number | null;
};

/** La classifica marcatori della scheda «Marcatori», nell'ordine della federazione. */
export function marcatoriCoppa(html: string): MarcatoreCoppa[] {
  const inizio = html.indexOf('id="pills-scorers"');
  if (inizio < 0) return [];
  const resto = html.slice(inizio);
  const fine = resto.indexOf('</table>');
  if (fine < 0) return [];
  const tabella = resto.slice(0, fine);
  const intestazioni = [...tabella.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map((m) => testo(m[1]).toLowerCase());
  const col = (n: string) => intestazioni.findIndex((h) => h.startsWith(n));
  const [cGol, cAssist, cPres] = [col('gol'), col('assist'), col('presenze')];
  if (cGol < 0) return [];
  const righe: Omit<MarcatoreCoppa, 'posizione'>[] = [];
  for (const r of tabella.matchAll(/<tr class="text-center[^"]*">([\s\S]*?)<\/tr>/g)) {
    const celle = [...r[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((m) => m[1]);
    if (celle.length !== intestazioni.length) continue;
    const nome = testo(celle[1].match(/<a[^>]*>([\s\S]*?)<\/a>/)?.[1] ?? '');
    const squadra = testo(celle[1].match(/<small[^>]*>([\s\S]*?)<\/small>/)?.[1] ?? '');
    const n = (i: number) => (i >= 0 ? numero(testo(celle[i])) : null);
    const gol = n(cGol);
    if (!nome || gol === null) continue;
    righe.push({ nome, squadra, club: idSocieta(squadra), gol, assist: n(cAssist), presenze: n(cPres) });
  }
  righe.sort((a, b) => b.gol - a.gol);
  return righe.map((r) => ({ ...r, posizione: 1 + righe.filter((x) => x.gol > r.gol).length }));
}

export type Supercoppa = {
  /** la gara dell'edizione mostrata dalla pagina (null se non ancora in calendario) */
  partita: Accoppiamento | null;
  stagione: string | null;
  albo: Albo[];
};

/**
 * La Supercoppa (gara unica tra chi ha vinto il campionato e chi ha vinto la Coppa): la pagina
 * della federazione ha lo stesso «Tabellone» della Coppa, con la sola «Finale».
 */
export function supercoppa(html: string): Supercoppa {
  const gare = tabelloneCoppa(html).filter((g) => g.turno === 'Finale');
  const partita = gare.length ? costruisciCoppa(gare).turni.find((t) => t.nome === 'Finale')?.accoppiamenti[0] ?? null : null;
  return { partita, stagione: stagioneMostrata(html), albo: alboDoro(html) };
}

/** «15/12/2026 20:45» → «15/12, ore 20:45» */
export const quando = (data: string | null) => {
  const m = data?.match(/^(\d{2}\/\d{2})\/\d{4} (\d{1,2}:\d{2})$/);
  return m ? `${m[1]}, ore ${m[2]}` : data ?? '';
};
