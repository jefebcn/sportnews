/**
 * Il Voto Titano di una giornata e la sua Top 11, dalle pagine delle partite della federazione.
 * La formula è quella di FantaTitano (src/engine.js, DEFAULT_RULES), letta e non copiata:
 * base 6; vittoria +0,5 e sconfitta −0,5 (metà sotto i 60 minuti); gol P 6, D 4, C 3,5, A 3;
 * assist +1; porta inviolata P 3, D 1,5 con almeno 60 minuti; il portiere −1 per ogni gol subito
 * mentre è in campo; giallo −0,5, doppio giallo −1, rosso diretto −2, autogol −2.
 * Senza voto chi gioca meno di 20 minuti senza eventi. Funzioni pure: si provano in tests/voto-titano.test.ts.
 */
import type { SchedaPartita, Lato } from '@/lib/dati/fsgc-partita';
import { MODULI } from '@/lib/dati/schieramento';

export type Ruolo = 'P' | 'D' | 'C' | 'A';
export type PartitaGiornata = { casa: string; ospite: string; scheda: SchedaPartita | null };
export type Voto = {
  nome: string;
  slug: string | null;
  ruolo: Ruolo;
  club: string;
  minuti: number;
  gol: number;
  assist: number;
  voto: number;
};
export type Top11 = {
  modulo: string;
  linee: number[];
  /** da quale linea in poi giocano gli attaccanti (le linee prima, dopo la difesa, sono centrocampisti) */
  taglio: number;
  totale: number; portiere: Voto; difensori: Voto[]; centrocampisti: Voto[]; attaccanti: Voto[] };

const RUOLO: Record<string, Ruolo> = { Portiere: 'P', Difensore: 'D', Centrocampista: 'C', Attaccante: 'A' };
const GOL: Record<Ruolo, number> = { P: 6, D: 4, C: 3.5, A: 3 };
const INVIOLATA: Record<Ruolo, number> = { P: 3, D: 1.5, C: 0, A: 0 };
const due = (n: number) => Math.round(n * 100) / 100;
/** «90'+3'» → 90: i recuperi contano come fine partita */
const minuto = (m: string | null) => (m ? Math.min(parseInt(m, 10) || 0, 90) : 0);
const chiave = (g: { nome?: string; giocatore?: string; slug?: string | null }) => g.slug || g.nome || g.giocatore || '';

type InCampo = { nome: string; slug: string | null; ruolo: Ruolo | undefined; da: number | null; a: number | null; eventi: string[] };

/** I voti di tutti i giocatori delle partite finite, dal più alto. */
export function votiGiornata(partite: PartitaGiornata[]): Voto[] {
  const tutti: Voto[] = [];
  for (const p of partite) {
    const s = p.scheda;
    if (!s || s.stato !== 'finita' || s.gc === null || s.go === null) continue;
    for (const lato of ['casa', 'ospite'] as Lato[]) {
      const altro: Lato = lato === 'casa' ? 'ospite' : 'casa';
      const fatti = lato === 'casa' ? s.gc : s.go;
      const subiti = lato === 'casa' ? s.go : s.gc;
      const club = lato === 'casa' ? p.casa : p.ospite;
      const g = new Map<string, InCampo>();
      // ogni giocatore si trova sia dal link (slug) sia dal nome: la cronaca a volte non ha il link
      for (const [lista, titolare] of [[s.formazioni?.titolari[lato] ?? [], true], [s.formazioni?.panchina[lato] ?? [], false]] as const)
        for (const x of lista) {
          const voce: InCampo = { nome: x.nome, slug: x.slug, ruolo: RUOLO[x.ruolo ?? ''], da: titolare ? 0 : null, a: titolare ? 90 : null, eventi: [] };
          for (const k of [x.slug, x.nome]) if (k && !g.has(k)) g.set(k, voce);
        }
      const trova = (slug: string | undefined, nome: string | undefined) => (slug && g.get(slug)) || (nome ? g.get(nome) : undefined);
      const golPresi: number[] = [];
      // la cronaca della federazione va dall'ultimo minuto al primo
      for (const r of [...s.cronaca].reverse()) {
        if (r.genere !== 'eventi') continue;
        const m = minuto(r.minuto);
        for (const v of r[lato]) {
          if (v.tipo === 'Cambio') {
            const dentro = trova(v.slug, v.giocatore);
            const fuori = trova(v.esceSlug, v.esce);
            if (dentro) dentro.da = m;
            if (fuori) fuori.a = m;
            continue;
          }
          // l'autogol è scritto dalla parte di chi ne approfitta: questo è di un avversario
          if (v.tipo === 'Autogol') continue;
          const x = trova(v.slug, v.giocatore);
          if (!x) continue;
          x.eventi.push(v.tipo);
          if (v.tipo === 'Espulsione') x.a = m;
        }
        for (const v of r[altro]) {
          if (v.tipo === 'Gol' || v.tipo === 'Gol (Rig.)') golPresi.push(m);
          if (v.tipo === 'Autogol') {
            golPresi.push(m);
            trova(v.slug, v.giocatore)?.eventi.push('Autogol');
          }
        }
      }
      for (const x of new Set(g.values())) {
        if (x.da === null || !x.ruolo) continue;
        const fine = x.a ?? 90;
        const minuti = fine - x.da;
        if (!(minuti > 0) || (minuti < 20 && !x.eventi.length)) continue;
        const quanti = (t: string) => x.eventi.filter((e) => e === t).length;
        const gol = quanti('Gol') + quanti('Gol (Rig.)');
        const assist = quanti('Assist');
        let v = 6 + 0.5 * Math.sign(fatti - subiti) * (minuti >= 60 ? 1 : 0.5);
        v += GOL[x.ruolo] * gol + assist;
        if (subiti === 0 && minuti >= 60) v += INVIOLATA[x.ruolo];
        if (x.ruolo === 'P') v -= golPresi.filter((m) => m >= (x.da as number) && (fine >= 90 || m <= fine)).length;
        const gialli = quanti('Ammonizione');
        v += -0.5 * gialli + (quanti('Espulsione') ? (gialli ? -1 : -2) : 0) - 2 * quanti('Autogol');
        tutti.push({ nome: x.nome, slug: x.slug, ruolo: x.ruolo, club, minuti, gol, assist, voto: due(v) });
      }
    }
  }
  return tutti.sort(ordine);
}

const ordine = (a: Voto, b: Voto) => b.voto - a.voto || b.gol - a.gol || b.minuti - a.minuti || a.nome.localeCompare(b.nome);

/**
 * La Top 11: per ogni modulo di MODULI i migliori per ruolo; vince il modulo con il totale più alto.
 * Le linee dopo la difesa e prima delle punte sono centrocampo; nei moduli a 4 o più linee
 * la trequarti può essere fatta da attaccanti.
 */
export function top11(voti: Voto[]): Top11 | null {
  const per = (r: Ruolo) => voti.filter((x) => x.ruolo === r).sort(ordine);
  const somma = (l: Voto[]) => l.reduce((t, x) => t + x.voto, 0);
  let meglio: Top11 | null = null;
  for (const linee of MODULI) {
    const n = linee.length;
    for (const taglio of n >= 4 ? [n - 1, n - 2] : [n - 1]) {
      const d = linee[0];
      const a = linee.slice(taglio).reduce((x, y) => x + y, 0);
      const c = 10 - d - a;
      const [portiere] = per('P');
      const difensori = per('D').slice(0, d), centrocampisti = per('C').slice(0, c), attaccanti = per('A').slice(0, a);
      if (!portiere || difensori.length < d || centrocampisti.length < c || attaccanti.length < a) continue;
      const totale = due(somma([portiere, ...difensori, ...centrocampisti, ...attaccanti]));
      if (!meglio || totale > meglio.totale) meglio = { modulo: linee.join('-'), linee, taglio, totale, portiere, difensori, centrocampisti, attaccanti };
    }
  }
  return meglio;
}

export type Marcatore = { club: string; nome: string; slug: string | null; gol: number; assist: number };

/** Gol e assist di tutte le partite date (autogol esclusi): a pari gol prima chi ha più assist (Andrea, 10/12). */
export function marcatori(partite: PartitaGiornata[]): Marcatore[] {
  const conta = new Map<string, Marcatore>();
  for (const p of partite) {
    const s = p.scheda;
    if (!s || s.stato !== 'finita') continue;
    for (const r of s.cronaca) {
      if (r.genere !== 'eventi') continue;
      for (const lato of ['casa', 'ospite'] as Lato[]) {
        const club = lato === 'casa' ? p.casa : p.ospite;
        for (const v of r[lato]) {
          const gol = v.tipo === 'Gol' || v.tipo === 'Gol (Rig.)';
          if (!gol && v.tipo !== 'Assist') continue;
          const k = `${club}:${chiave(v)}`;
          const m = conta.get(k) ?? { club, nome: v.giocatore, slug: v.slug ?? null, gol: 0, assist: 0 };
          if (gol) m.gol++;
          else m.assist++;
          conta.set(k, m);
        }
      }
    }
  }
  return [...conta.values()].filter((m) => m.gol > 0).sort((a, b) => b.gol - a.gol || b.assist - a.assist || a.nome.localeCompare(b.nome));
}
