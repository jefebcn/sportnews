/**
 * Il modello dei dati sportivi: partite, referti, classifica.
 * Solo funzioni pure, senza rete: si provano in tests/ con dati veri.
 */

export type SportDati = 'calcio' | 'futsal';

export type Partita = {
  giornata: number;
  casa: string;
  ospite: string;
  /** ISO con fuso; null se la FSGC non ha ancora fissato data e ora */
  inizio: string | null;
  luogo: string | null;
  golCasa: number | null;
  golOspite: number | null;
  /** risultato scritto ma referto non ancora arrivato (solo futsal) */
  provvisorio?: boolean;
  /** rinviata, sospesa, annullata o decisa a tavolino (dalla federazione o dalla redazione) */
  stato?: StatoSpeciale;
  /** breve spiegazione mostrata accanto alla partita, es. «Recupero il 14 gennaio» */
  nota?: string;
};

export type StatoSpeciale = 'rinviata' | 'sospesa' | 'annullata' | 'tavolino';

/** Un esito che i file di FantaTitano non hanno: letto dalla federazione o scritto in redazione. */
export type Esito = {
  giornata: number;
  casa: string;
  ospite: string;
  stato: StatoSpeciale | null;
  golCasa?: number | null;
  golOspite?: number | null;
  nota?: string | null;
};

export type Evento = { giocatore: string; minuto: number; tipo: string };

export type Referto = {
  giornata: number;
  casa: string;
  ospite: string;
  arbitro?: string;
  eventi: Evento[];
};

export type Club = { id: string; nome: string; sigla: string; colore: string | null };
export type Giocatore = { id: string; club: string; nome: string; cognome: string; breve: string };

export const giocata = (p: Partita) => p.golCasa !== null && p.golOspite !== null;
export const chiavePartita = (p: { giornata: number; casa: string; ospite: string }) => `${p.giornata}:${p.casa}:${p.ospite}`;

const intero = (v: unknown) => (typeof v === 'number' && Number.isInteger(v) && v >= 0 ? v : null);
const testo = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : null);
const ID = /^[a-z0-9_]{2,30}$/;

/** Righe [giornata, casa, ospite, inizioISO, luogo, golCasa, golOspite] → Partita. Le righe storte si scartano. */
export function partiteDa(raw: unknown, provvisori: unknown = {}): Partita[] {
  if (!Array.isArray(raw)) throw new Error('Calendario: formato inatteso');
  const prov = (provvisori && typeof provvisori === 'object' ? provvisori : {}) as Record<string, unknown>;
  const out: Partita[] = [];
  for (const r of raw) {
    if (!Array.isArray(r) || r.length < 7) continue;
    const [g, casa, ospite, inizio, luogo, gc, go] = r;
    if (intero(g) === null || typeof casa !== 'string' || typeof ospite !== 'string' || !ID.test(casa) || !ID.test(ospite)) continue;
    const ini = testo(inizio);
    const p: Partita = {
      giornata: g as number,
      casa,
      ospite,
      inizio: ini && !Number.isNaN(Date.parse(ini)) ? ini : null,
      luogo: testo(luogo),
      golCasa: intero(gc),
      golOspite: intero(go),
    };
    if (p.golCasa === null || p.golOspite === null) {
      p.golCasa = p.golOspite = null;
      const pr = prov[chiavePartita(p)];
      if (Array.isArray(pr) && intero(pr[0]) !== null && intero(pr[1]) !== null) {
        p.golCasa = pr[0] as number;
        p.golOspite = pr[1] as number;
        p.provvisorio = true;
      }
    }
    out.push(p);
  }
  return out;
}

export function refertiDa(raw: unknown): Referto[] {
  if (!Array.isArray(raw)) return [];
  const out: Referto[] = [];
  for (const r of raw) {
    if (!r || typeof r !== 'object') continue;
    const o = r as Record<string, unknown>;
    if (intero(o.g) === null || typeof o.casa !== 'string' || typeof o.ospite !== 'string') continue;
    const eventi: Evento[] = [];
    if (Array.isArray(o.eventi)) {
      for (const e of o.eventi) {
        if (Array.isArray(e) && typeof e[0] === 'string' && intero(e[1]) !== null && typeof e[2] === 'string') {
          eventi.push({ giocatore: e[0], minuto: e[1] as number, tipo: e[2] });
        }
      }
    }
    out.push({ giornata: o.g as number, casa: o.casa, ospite: o.ospite, arbitro: testo(o.arbitro) ?? undefined, eventi });
  }
  return out;
}

/** CLUBS di FantaTitano (src/data.js): { id, name, shortName, color } */
export function clubDa(raw: unknown): Club[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((c) => {
    const o = (c ?? {}) as Record<string, unknown>;
    const id = testo(o.id);
    const nome = testo(o.name);
    if (!id || !nome) return [];
    const colore = typeof o.color === 'string' && /^#[0-9a-f]{6}$/i.test(o.color) ? o.color : null;
    return [{ id, nome, sigla: testo(o.shortName) ?? nome.slice(0, 3).toUpperCase(), colore }];
  });
}

/** Nome breve come in FantaTitano: «Cognome N.», allungato se due giocatori della stessa squadra coincidono. */
function conNomiBrevi(lista: Omit<Giocatore, 'breve'>[]): Giocatore[] {
  const breve = (g: Omit<Giocatore, 'breve'>, n: number) => (g.nome ? `${g.cognome} ${g.nome.slice(0, n)}.` : g.cognome);
  const out = lista.map((g) => ({ ...g, breve: breve(g, 1) }));
  for (let n = 2; n < 12; n++) {
    const visti = new Map<string, Giocatore[]>();
    for (const g of out) {
      const k = `${g.club}|${g.breve}`;
      visti.set(k, [...(visti.get(k) ?? []), g]);
    }
    let doppi = false;
    for (const gruppo of visti.values()) {
      if (gruppo.length < 2) continue;
      doppi = true;
      for (const g of gruppo) g.breve = breve(g, n);
    }
    if (!doppi) break;
  }
  return out;
}

/**
 * Giocatori del calcio: stessa numerazione di FantaTitano (src/data.js, buildSeason):
 * id = club_progressivo, prima il listone (righe senza settimo campo), poi gli extra.
 */
export function giocatoriCalcioDa(listone: unknown, extra: unknown): Giocatore[] {
  const perClub: Record<string, number> = {};
  const lista: Omit<Giocatore, 'breve'>[] = [];
  const aggiungi = (club: unknown, nome: unknown, cognome: unknown) => {
    if (typeof club !== 'string') return;
    perClub[club] = (perClub[club] ?? 0) + 1;
    lista.push({ id: `${club}_${perClub[club]}`, club, nome: testo(nome) ?? '', cognome: testo(cognome) ?? '' });
  };
  if (Array.isArray(listone)) for (const r of listone) if (Array.isArray(r) && !r[6]) aggiungi(r[0], r[1], r[2]);
  if (Array.isArray(extra)) for (const r of extra) if (Array.isArray(r)) aggiungi(r[0], r[1], r[2]);
  return conNomiBrevi(lista);
}

/** Giocatori del futsal: [id, club, nome, cognome, ruolo, numero, scarta?] */
export function giocatoriFutsalDa(raw: unknown): Giocatore[] {
  if (!Array.isArray(raw)) return [];
  const lista = raw.flatMap((r) =>
    Array.isArray(r) && typeof r[0] === 'string' && typeof r[1] === 'string' && !r[6]
      ? [{ id: r[0], club: r[1], nome: testo(r[2]) ?? '', cognome: testo(r[3]) ?? '' }]
      : [],
  );
  return conNomiBrevi(lista);
}

/* ---------------------------------------------------------------- classifica */

export type EsitoForma = 'V' | 'N' | 'P';

export type RigaClassifica = {
  club: string;
  giocate: number;
  vinte: number;
  pari: number;
  perse: number;
  golFatti: number;
  golSubiti: number;
  diff: number;
  punti: number;
  /** le ultime cinque, dalla più vecchia alla più recente */
  forma: EsitoForma[];
};

/**
 * Classifica a 3-1-0 dalle partite con risultato definitivo (i provvisori non contano).
 * A parità di punti: differenza reti, poi gol fatti, poi nome. È un ordinamento di
 * comodo finché non abbiamo i criteri ufficiali: la pagina lo dice sotto la tabella.
 */
export function classifica(partite: Partita[], club: string[] = []): RigaClassifica[] {
  const righe = new Map<string, RigaClassifica>();
  const riga = (id: string) => {
    let r = righe.get(id);
    if (!r) righe.set(id, (r = { club: id, giocate: 0, vinte: 0, pari: 0, perse: 0, golFatti: 0, golSubiti: 0, diff: 0, punti: 0, forma: [] }));
    return r;
  };
  for (const id of club) riga(id);
  for (const p of partite) {
    riga(p.casa);
    riga(p.ospite);
  }
  const ordinate = partite
    .filter((p) => giocata(p) && !p.provvisorio)
    .sort((a, b) => (a.inizio ?? '').localeCompare(b.inizio ?? '') || a.giornata - b.giornata);
  for (const p of ordinate) {
    const gc = p.golCasa as number;
    const go = p.golOspite as number;
    for (const [id, f, s] of [[p.casa, gc, go], [p.ospite, go, gc]] as const) {
      const r = riga(id);
      r.giocate++;
      r.golFatti += f;
      r.golSubiti += s;
      const esito: EsitoForma = f > s ? 'V' : f === s ? 'N' : 'P';
      if (esito === 'V') { r.vinte++; r.punti += 3; } else if (esito === 'N') { r.pari++; r.punti += 1; } else r.perse++;
      r.forma.push(esito);
    }
  }
  return [...righe.values()]
    .map((r) => ({ ...r, diff: r.golFatti - r.golSubiti, forma: r.forma.slice(-5) }))
    .sort((a, b) => b.punti - a.punti || b.diff - a.diff || b.golFatti - a.golFatti || a.club.localeCompare(b.club));
}

/**
 * Porta sulle partite gli esiti che i file di FantaTitano non hanno. Si applicano in ordine:
 * prima quelli letti dalla federazione, poi quelli della redazione (che vincono).
 * - rinviata, sospesa, annullata: se FantaTitano non ha un risultato, la partita resta senza;
 *   se ce l'ha (recupero già giocato), il risultato resta e lo stato no.
 * - tavolino: vale il risultato deciso (se indicato) e conta in classifica.
 */
export function applicaEsiti(partite: Partita[], ...gruppi: Esito[][]): Partita[] {
  const per = new Map<string, Esito>();
  for (const g of gruppi) for (const e of g) per.set(chiavePartita(e), { ...per.get(chiavePartita(e)), ...e });
  return partite.map((p) => {
    const e = per.get(chiavePartita(p));
    if (!e) return p;
    const q: Partita = { ...p };
    if (e.nota) q.nota = e.nota;
    if (e.stato === 'tavolino') {
      q.stato = 'tavolino';
      if (intero(e.golCasa) !== null && intero(e.golOspite) !== null) {
        q.golCasa = e.golCasa as number;
        q.golOspite = e.golOspite as number;
        delete q.provvisorio;
      }
    } else if (e.stato && !(giocata(p) && !p.provvisorio)) {
      q.stato = e.stato;
      q.golCasa = q.golOspite = null;
      delete q.provvisorio;
    }
    return q;
  });
}

/**
 * Se la federazione pubblica la classifica e i punti coincidono squadra per squadra con i
 * nostri, si usa il suo ordine (che applica i criteri ufficiali di parità). Se non coincidono
 * (dati non ancora allineati), si resta sul nostro ordine: mai mescolare due fonti diverse.
 */
export function conOrdineUfficiale(righe: RigaClassifica[], ufficiale: { posizione: number; club: string; punti: number }[]) {
  if (!ufficiale.length || ufficiale.length !== righe.length) return { righe, ufficiale: false };
  const pos = new Map(ufficiale.map((u) => [u.club, u]));
  const allineata = righe.every((r) => pos.get(r.club)?.punti === r.punti);
  if (!allineata) return { righe, ufficiale: false };
  return { righe: [...righe].sort((a, b) => pos.get(a.club)!.posizione - pos.get(b.club)!.posizione), ufficiale: true };
}

/* ---------------------------------------------------------------- giornate */

/** L'ultima giornata in cui si è giocato almeno una partita (0 se la stagione non è iniziata). */
export function giornataAttuale(partite: Partita[]): number {
  return partite.reduce((m, p) => (giocata(p) && p.giornata > m ? p.giornata : m), 0) || (partite[0]?.giornata ?? 0);
}

export function perGiornata(partite: Partita[], g: number): Partita[] {
  return partite
    .filter((p) => p.giornata === g)
    .sort((a, b) => (a.inizio ?? '9').localeCompare(b.inizio ?? '9'));
}

const giornoRoma = (d: Date) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);

/** Le partite in programma oggi (ora di San Marino). */
export function partiteDiOggi(partite: Partita[], ora = new Date()): Partita[] {
  const oggi = giornoRoma(ora);
  return partite
    .filter((p) => p.inizio && giornoRoma(new Date(p.inizio)) === oggi)
    .sort((a, b) => (a.inizio as string).localeCompare(b.inizio as string));
}

/* ---------------------------------------------------------------- marcatori */

export type Marcatore = { giocatore: string; club: string; gol: number };

/** Classifica marcatori dai referti: conta gli eventi «goal» (gli autogol no). */
export function marcatori(referti: Referto[], clubDiGiocatore: (id: string) => string | undefined): Marcatore[] {
  const conta = new Map<string, number>();
  for (const r of referti) for (const e of r.eventi) if (e.tipo === 'goal') conta.set(e.giocatore, (conta.get(e.giocatore) ?? 0) + 1);
  return [...conta.entries()]
    .map(([giocatore, gol]) => ({ giocatore, gol, club: clubDiGiocatore(giocatore) ?? '' }))
    .sort((a, b) => b.gol - a.gol || a.giocatore.localeCompare(b.giocatore));
}

/** I gol di una partita in ordine di minuto, con la squadra a cui vanno (l'autogol va all'altra). */
export function golDellaPartita(r: Referto, clubDiGiocatore: (id: string) => string | undefined) {
  return r.eventi
    .filter((e) => e.tipo === 'goal' || e.tipo === 'own_goal')
    .map((e) => {
      const suo = clubDiGiocatore(e.giocatore) ?? e.giocatore.replace(/_\d+$/, '');
      const autogol = e.tipo === 'own_goal';
      const perCasa = autogol ? suo !== r.casa : suo === r.casa;
      return { giocatore: e.giocatore, minuto: e.minuto, autogol, perCasa };
    })
    .sort((a, b) => a.minuto - b.minuto);
}
