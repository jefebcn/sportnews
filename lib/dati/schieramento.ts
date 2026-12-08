/**
 * Lo schieramento disegnato sul campo. La federazione non pubblica il modulo: le linee si fanno
 * con il ruolo registrato di ogni titolare (Portiere, Difensore, Centrocampista, Attaccante).
 * Se i ruoli danno un modulo che in campo non esiste (un «4-6»), si sposta il minimo di giocatori
 * in una linea vicina per arrivare al modulo reale più simile (anche a quattro o cinque linee). È uno schieramento indicativo,
 * non il modulo ufficiale: la pagina lo dice.
 */
import type { Giocatore, Lato, RigaCronaca } from './fsgc-partita';

export type Linee<G extends Giocatore = Giocatore> = { portieri: G[]; linee: G[][]; /** «4-2-3-1», solo se tutti i ruoli sono noti */ modulo: string | null };

const LINEA: [RegExp, number][] = [
  [/^portier/i, 0],
  [/^difens/i, 1],
  [/^centrocamp/i, 2],
  [/^attacc/i, 3],
];

/**
 * Moduli che si vedono davvero in campo, dal più comune: a parità di giocatori spostati vince il primo.
 * Le linee vanno dalla difesa all'attacco. Chi gioca sulla trequarti può essere registrato come
 * centrocampista o come attaccante: un 4-2-3-1 va bene sia per 4 difensori, 5 centrocampisti e 1 attaccante
 * sia per 4, 2 e 4.
 */
export const MODULI: number[][] = [
  [4, 4, 2],
  [4, 3, 3],
  [4, 2, 3, 1],
  [3, 5, 2],
  [3, 4, 2, 1],
  [3, 4, 3],
  [4, 3, 2, 1],
  [5, 3, 2],
  [4, 1, 4, 1],
  [4, 1, 2, 1, 2],
  [3, 2, 4, 1],
  [5, 4, 1],
  [4, 5, 1],
];

/** Quanto è offensivo un numero di maglia: il 9 fa la punta, il 10 il trequartista, 2-6 stanno dietro. */
const SPINTA: Record<number, number> = { 9: 6, 10: 5, 11: 4, 7: 4, 8: 3, 6: 1, 4: 1, 5: 0, 3: 0, 2: 0 };
const spinta = (g: Giocatore) => SPINTA[Number(g.numero)] ?? 2;
/** dal più arretrato al più avanzato; a parità resta l'ordine della distinta */
const daDietro = <G extends Giocatore>(gs: G[]) => [...gs].sort((x, y) => spinta(x) - spinta(y));

type Scelta = { linee: number[]; /** da quale linea in poi giocano gli attaccanti */ taglio: number };

/**
 * Il modulo realistico più vicino ai ruoli: pochi giocatori spostati (sempre in una linea vicina),
 * a parità il modulo più comune. Un «4-6» diventa un 4-2-3-1, un «2-6-2» un 3-5-2.
 */
export function moduloVicino(d: number, c: number, a: number): Scelta {
  let meglio: Scelta = { linee: MODULI[0], taglio: MODULI[0].length - 1 };
  let costo = Infinity;
  for (const m of MODULI) {
    // gli attaccanti occupano le ultime linee: l'ultima, le ultime due… mai la difesa né tutto il centrocampo
    for (let t = m.length - 1; t >= 2; t--) {
      const A = m.slice(t).reduce((x, y) => x + y, 0);
      // spostando i giocatori solo tra linee vicine, si muovono |ΔD| + |ΔA| giocatori;
      // mezzo punto in più se gli attaccanti registrati devono fare anche i trequartisti
      const k = Math.abs(m[0] - d) + Math.abs(A - a) + (t < m.length - 1 ? 0.5 : 0);
      if (k < costo) [meglio, costo] = [{ linee: m, taglio: t }, k];
    }
  }
  return meglio;
}

export function lineeDa<G extends Giocatore>(titolari: G[]): Linee<G> {
  const gruppi: G[][] = [[], [], [], []];
  const ignoti: G[] = [];
  for (const g of titolari) {
    const i = LINEA.find(([re]) => re.test(g.ruolo ?? ''))?.[1];
    if (i === undefined) ignoti.push(g);
    else gruppi[i].push(g);
  }
  const [portieri, d, c, a] = gruppi;
  const ok = !ignoti.length && portieri.length === 1 && d.length + c.length + a.length === 10;
  if (!ok) {
    // chi non ha un ruolo scritto va a centrocampo: meglio sul campo che sparito
    const linee = [d, [...c, ...ignoti], a].filter((x) => x.length);
    return { portieri, linee, modulo: null };
  }
  const { linee: m, taglio } = moduloVicino(d.length, c.length, a.length);
  const D = m[0];
  const A = m.slice(taglio).reduce((x, y) => x + y, 0);
  const dif = [...d];
  const cen = [...c];
  const att = [...a];
  // chi cambia linea: il più offensivo va avanti, il più difensivo indietro
  const prendi = (da: G[], avanti: boolean) => {
    const ord = daDietro(da);
    const scelto = avanti ? ord[ord.length - 1] : ord[0];
    da.splice(da.indexOf(scelto), 1);
    return scelto;
  };
  while (dif.length > D) cen.push(prendi(dif, true));
  while (att.length > A) cen.push(prendi(att, false));
  while (dif.length < D) dif.push(prendi(cen, false));
  while (att.length < A) att.push(prendi(cen, true));
  // centrocampo e attacco si dividono nelle loro linee, dal più arretrato al più avanzato
  const riempi = (gs: G[], misure: number[]) => {
    const ord = daDietro(gs);
    let i = 0;
    return misure.map((n) => {
      const linea = ord.slice(i, i + n);
      i += n;
      // nella linea si torna all'ordine della distinta, che di solito va da destra a sinistra
      return gs.filter((g) => linea.includes(g));
    });
  };
  const linee = [dif, ...riempi(cen, m.slice(1, taglio)), ...riempi(att, m.slice(taglio))];
  return { portieri, linee, modulo: m.join('-') };
}

export type Segni = { gol: number; autogol: number; giallo: boolean; rosso: boolean; uscito: string | null; entrato: string | null };

const vuoto = (): Segni => ({ gol: 0, autogol: 0, giallo: false, rosso: false, uscito: null, entrato: null });

/**
 * Gol, cartellini e cambi di ogni giocatore di una squadra, dalla cronaca.
 * La chiave è lo slug della federazione se c'è (due giocatori possono avere lo stesso nome abbreviato),
 * altrimenti il nome: si legge con `segnoDi`.
 * La cronaca mette l'autogol dalla parte della squadra che ne beneficia: il giocatore è dell'altra.
 */
export function segniDa(cronaca: RigaCronaca[], lato: Lato): Map<string, Segni> {
  const altro: Lato = lato === 'casa' ? 'ospite' : 'casa';
  const out = new Map<string, Segni>();
  const di = (nome: string) => out.get(nome) ?? (out.set(nome, vuoto()), out.get(nome)!);
  for (const r of cronaca) {
    if (r.genere !== 'eventi') continue;
    for (const v of r[lato]) {
      const t = v.tipo.toLowerCase();
      if (t === 'cambio') {
        if (v.esce) di(v.esceSlug ?? v.esce).uscito = r.minuto;
        di(v.slug ?? v.giocatore).entrato = r.minuto;
      } else if (t === 'ammonizione') di(v.slug ?? v.giocatore).giallo = true;
      else if (t.startsWith('espuls') || t.includes('doppia')) di(v.slug ?? v.giocatore).rosso = true;
      else if (t.startsWith('gol')) di(v.slug ?? v.giocatore).gol++;
    }
    for (const v of r[altro]) if (v.tipo.toLowerCase() === 'autogol') di(v.slug ?? v.giocatore).autogol++;
  }
  return out;
}

/** I segni di un giocatore in formazione: per slug se la federazione lo dà, altrimenti per nome. */
export const segnoDi = (segni: Map<string, Segni>, g: { nome: string; slug: string | null }) =>
  (g.slug ? segni.get(g.slug) : undefined) ?? segni.get(g.nome);

/** testo bianco o blu notte, il più leggibile sul colore della squadra */
export function testoSu(colore: string): string {
  const m = colore.match(/^#?([0-9a-f]{6})$/i);
  if (!m) return '#ffffff';
  const n = parseInt(m[1], 16);
  const lin = (c: number) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const L = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  return L > 0.4 ? '#0a1430' : '#ffffff';
}
