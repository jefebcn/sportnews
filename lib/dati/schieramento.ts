/**
 * Lo schieramento disegnato sul campo. La federazione non pubblica il modulo: le linee si fanno
 * con il ruolo registrato di ogni titolare (Portiere, Difensore, Centrocampista, Attaccante).
 * È uno schieramento per ruoli, non il modulo ufficiale: la pagina lo dice.
 */
import type { Giocatore, Lato, RigaCronaca } from './fsgc-partita';

export type Linee<G extends Giocatore = Giocatore> = { portieri: G[]; linee: G[][]; /** «3-4-3», solo se tutti i ruoli sono noti */ modulo: string | null };

const LINEA: [RegExp, number][] = [
  [/^portier/i, 0],
  [/^difens/i, 1],
  [/^centrocamp/i, 2],
  [/^attacc/i, 3],
];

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
  const modulo = ok ? [d, c, a].filter((x) => x.length).map((x) => x.length).join('-') : null;
  // chi non ha un ruolo scritto va a centrocampo: meglio sul campo che sparito
  const linee = [d, [...c, ...ignoti], a].filter((x) => x.length);
  return { portieri, linee, modulo };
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
