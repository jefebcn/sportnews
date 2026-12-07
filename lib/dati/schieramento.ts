/**
 * Lo schieramento disegnato sul campo. La federazione non pubblica il modulo: le linee si fanno
 * con il ruolo registrato di ogni titolare (Portiere, Difensore, Centrocampista, Attaccante).
 * Se i ruoli danno un modulo che in campo non esiste (un «4-6»), si sposta il minimo di giocatori
 * in una linea vicina per arrivare al modulo reale più simile. È uno schieramento indicativo,
 * non il modulo ufficiale: la pagina lo dice.
 */
import type { Giocatore, Lato, RigaCronaca } from './fsgc-partita';

export type Linee<G extends Giocatore = Giocatore> = { portieri: G[]; linee: G[][]; /** «3-4-3», solo se tutti i ruoli sono noti */ modulo: string | null };

const LINEA: [RegExp, number][] = [
  [/^portier/i, 0],
  [/^difens/i, 1],
  [/^centrocamp/i, 2],
  [/^attacc/i, 3],
];

/** Moduli che si vedono davvero in campo, dal più comune: si sceglie il più vicino ai ruoli. */
const MODULI: [number, number, number][] = [
  [4, 4, 2],
  [4, 3, 3],
  [3, 5, 2],
  [4, 5, 1],
  [5, 3, 2],
  [3, 4, 3],
  [5, 4, 1],
];

// numeri di maglia da attaccante e da difensore, per decidere chi cambia linea
const AVANTI = [9, 10, 11, 7, 8];
const DIETRO = [2, 3, 4, 5, 6];
const voglia = (g: Giocatore, lista: number[]) => {
  const i = lista.indexOf(Number(g.numero));
  return i < 0 ? lista.length : i;
};

/**
 * Il modulo realistico più vicino ai ruoli: pochi giocatori spostati (sempre in una linea vicina),
 * a parità il modulo più comune. Un «4-6» diventa un 4-5-1, un «2-6-2» un 3-5-2.
 */
export function moduloVicino(d: number, c: number, a: number): [number, number, number] {
  let meglio = MODULI[0];
  let costo = Infinity;
  for (const m of MODULI) {
    // spostando i giocatori solo tra linee vicine, si muovono |ΔD| + |ΔA| giocatori
    const k = Math.abs(m[0] - d) + Math.abs(m[2] - a);
    if (k < costo) [meglio, costo] = [m, k];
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
  const [D, , A] = moduloVicino(d.length, c.length, a.length);
  const dif = [...d];
  const cen = [...c];
  const att = [...a];
  // chi cambia linea: il più «offensivo» va avanti, il più «difensivo» indietro
  const prendi = (da: G[], lista: number[]) => {
    const scelto = [...da].sort((x, y) => voglia(x, lista) - voglia(y, lista))[0];
    da.splice(da.indexOf(scelto), 1);
    return scelto;
  };
  while (dif.length > D) cen.unshift(prendi(dif, AVANTI));
  while (att.length > A) cen.push(prendi(att, DIETRO));
  while (dif.length < D) dif.push(prendi(cen, DIETRO));
  while (att.length < A) att.unshift(prendi(cen, AVANTI));
  const linee = [dif, cen, att].filter((x) => x.length);
  return { portieri, linee, modulo: linee.map((x) => x.length).join('-') };
}

export type Segni = { gol: number; autogol: number; giallo: boolean; rosso: boolean; uscito: string | null; entrato: string | null };

const vuoto = (): Segni => ({ gol: 0, autogol: 0, giallo: false, rosso: false, uscito: null, entrato: null });

/**
 * Gol, cartellini e cambi di ogni giocatore di una squadra, dalla cronaca.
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
        if (v.esce) di(v.esce).uscito = r.minuto;
        di(v.giocatore).entrato = r.minuto;
      } else if (t === 'ammonizione') di(v.giocatore).giallo = true;
      else if (t.startsWith('espuls') || t.includes('doppia')) di(v.giocatore).rosso = true;
      else if (t.startsWith('gol')) di(v.giocatore).gol++;
    }
    for (const v of r[altro]) if (v.tipo.toLowerCase() === 'autogol') di(v.giocatore).autogol++;
  }
  return out;
}

/** testo bianco o blu notte, il più leggibile sul colore della squadra */
export function testoSu(colore: string): string {
  const m = colore.match(/^#?([0-9a-f]{6})$/i);
  if (!m) return '#ffffff';
  const n = parseInt(m[1], 16);
  const lin = (c: number) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const L = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  return L > 0.4 ? '#0a1430' : '#ffffff';
}
