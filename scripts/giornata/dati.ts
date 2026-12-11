/**
 * I dati delle grafiche di fine giornata, presi dalla federazione appena finiscono le partite
 * (Andrea, 10/12): risultati, classifica, classifica marcatori, Top 11 del Voto Titano e le partite
 * della giornata dopo. Scrive social/giornate/<n>.json, da cui scripts/giornata/grafiche.mjs disegna i post.
 *
 *   npx vite-node --config scripts/giornata/vite.config.mjs scripts/giornata/dati.ts 13
 *   npx vite-node --config scripts/giornata/vite.config.mjs scripts/giornata/dati.ts 14 --futsal   (scrive futsal-14.json)
 *
 * Senza numero prende l'ultima giornata con almeno una partita finita. Se qualche partita della
 * giornata non è finita lo dice: le grafiche si fanno quando la giornata è chiusa.
 * Nomi, colori e sigle delle squadre e le date della giornata dopo vengono dai file di FantaTitano (solo lettura).
 */
import fs from 'node:fs';
import path from 'node:path';
import { datiDi } from '@/lib/dati';
import { calendarioFsgc, classificaUfficiale, type PartitaFsgc } from '@/lib/dati/fsgc-lettura';
import { schedaPartitaDa } from '@/lib/dati/fsgc-partita';
import { classifica, conOrdineUfficiale, type Partita } from '@/lib/dati/modello';
import { marcatori, top11, votiGiornata, type PartitaGiornata, type Voto } from '@/lib/social/voto-titano';

// --futsal: lo stesso lavoro sul campionato di futsal (Andrea, 10/12); senza Top 11, che usa la formula del calcio
const FUTSAL = process.argv.includes('--futsal');
const CAMPIONATO = FUTSAL
  ? 'https://www.fsgc.sm/it/campionato/campionato-sammarinese-di-futsal/4'
  : 'https://www.fsgc.sm/it/campionato/campionato-sammarinese/1';
const UA = { 'user-agent': 'TitanPulse/1.0 (+notizie sportive)' };
const RADICE = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');

async function testoDi(url: string): Promise<string> {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(15000) });
      if (r.ok) return await r.text();
    } catch {
      /* si riprova */
    }
    await new Promise((ok) => setTimeout(ok, 1500 * (i + 1)));
  }
  throw new Error(`la federazione non risponde: ${url}`);
}

/** le pagine delle partite, sei alla volta */
async function schede(partite: PartitaFsgc[]): Promise<PartitaGiornata[]> {
  const fuori: PartitaGiornata[] = [];
  for (let i = 0; i < partite.length; i += 6) {
    const gruppo = await Promise.all(
      partite.slice(i, i + 6).map(async (p) => ({ casa: p.casa, ospite: p.ospite, scheda: p.url ? schedaPartitaDa(await testoDi(p.url)) : null })),
    );
    fuori.push(...gruppo);
  }
  return fuori;
}

const slugDi = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const html = await testoDi(CAMPIONATO);
const calendario = calendarioFsgc(html);
const ufficiale = classificaUfficiale(html);
const finite = calendario.filter((p) => p.gc !== null && p.go !== null);
const n = Number(process.argv.find((a, i) => i > 1 && /^\d+$/.test(a))) || Math.max(...finite.map((p) => p.giornata));
const dellaGiornata = calendario.filter((p) => p.giornata === n);
if (!dellaGiornata.length) throw new Error(`la ${n}ª giornata non è nel calendario della federazione`);

const fanta = await datiDi(FUTSAL ? 'futsal' : 'calcio');
const club = Object.fromEntries([...fanta.club.values()].map((c) => [c.id, { nome: c.nome, sigla: c.sigla, colore: c.colore }]));

// il nome completo dal listone di FantaTitano: lo slug della federazione è «cognome-nome»
const completo = new Map<string, string>();
for (const g of fanta.giocatori.values()) {
  for (const s of [slugDi(`${g.cognome} ${g.nome}`), slugDi(`${g.nome} ${g.cognome}`)]) completo.set(`${g.club}:${s}`, `${g.nome} ${g.cognome}`);
}
const nomeIntero = (clubId: string, slug: string | null, breve: string) => (slug && completo.get(`${clubId}:${slug}`)) || breve;

// la classifica dai risultati della federazione, nell'ordine ufficiale quando i punti coincidono
const comePartita = (p: PartitaFsgc): Partita => ({ giornata: p.giornata, casa: p.casa, ospite: p.ospite, inizio: null, luogo: null, golCasa: p.gc, golOspite: p.go });
const tabella = conOrdineUfficiale(classifica(finite.filter((p) => p.giornata <= n).map(comePartita)), ufficiale);

console.error(`pagine delle partite fino alla ${n}ª giornata…`);
const tutte = await schede(finite.filter((p) => p.giornata <= n));
const giornata = await schede(dellaGiornata.filter((p) => p.gc === null || p.go === null));
const conScheda = [...tutte, ...giornata];
const diQuesta = dellaGiornata.map((p) => conScheda.find((s) => s.casa === p.casa && s.ospite === p.ospite) ?? { casa: p.casa, ospite: p.ospite, scheda: null });

const voti = votiGiornata(diQuesta);
const migliori = FUTSAL ? null : top11(voti);
// nomi brevi uguali per giocatori diversi (i fratelli Augusto e Azael Garcia Rufer, «A. Garcia Rufer»):
// nel listone di FantaTitano o tra i voti della giornata. Nella Top 11 questi vanno col nome intero.
const breve = (nome: string, cognome: string) => `${nome.trim().charAt(0)}. ${cognome.trim()}`.toLowerCase();
const contaDiversi = (voci: [string, string][]) => {
  const m = new Map<string, Set<string>>();
  for (const [k, chi] of voci) m.set(k, (m.get(k) ?? new Set()).add(chi));
  return m;
};
// due conti separati: il listone e la federazione scrivono a volte lo stesso giocatore in modo diverso
const nelListone = contaDiversi([...fanta.giocatori.values()].map((g) => [breve(g.nome, g.cognome), `${g.club}:${g.nome} ${g.cognome}`.toLowerCase()]));
const neiVoti = contaDiversi(voti.map((v) => [v.nome.toLowerCase(), `${v.club}:${v.slug ?? v.nome}`]));
const omonimo = (v: Voto) => [nelListone, neiVoti].some((m) => (m.get(v.nome.toLowerCase())?.size ?? 0) > 1);
const conNome = (v: Voto) => ({ ...v, nomeCompleto: nomeIntero(v.club, v.slug, v.nome), omonimo: omonimo(v) });

const prossima = n + 1;
const dati = {
  sport: FUTSAL ? 'futsal' : 'calcio',
  giornata: n,
  aggiornato: new Date().toISOString(),
  fonte: 'calendario, classifica e pagine delle partite della federazione (fsgc.sm)',
  mancano: dellaGiornata
    .filter((p) => (p.gc === null || p.go === null) && !p.stato)
    .map((p) => `${p.casa}-${p.ospite}`),
  club,
  risultati: dellaGiornata.map((p) => ({ casa: p.casa, ospite: p.ospite, gc: p.gc, go: p.go, stato: p.stato, nota: p.nota })),
  classifica: tabella.righe.map((r, i) => ({ pos: i + 1, club: r.club, giocate: r.giocate, punti: r.punti, diff: r.diff, forma: r.forma.join('') })),
  ordineUfficiale: tabella.ufficiale,
  // chi ha segnato o fatto assist in questa giornata: serve per la scritta sotto la foto dei risultati
  // nel futsal la federazione non dà le formazioni, quindi niente voti: bastano i gol della cronaca
  protagonisti: (FUTSAL ? marcatori(diQuesta) : voti.filter((v) => v.gol || v.assist))
    .map((v) => ({ nome: nomeIntero(v.club, v.slug, v.nome), club: v.club, gol: v.gol, assist: v.assist })),
  marcatori: marcatori(tutte)
    .slice(0, 7)
    .map((m) => ({ ...m, nome: nomeIntero(m.club, m.slug, m.nome) })),
  top11: migliori && {
    ...migliori,
    portiere: conNome(migliori.portiere),
    difensori: migliori.difensori.map(conNome),
    centrocampisti: migliori.centrocampisti.map(conNome),
    attaccanti: migliori.attaccanti.map(conNome),
  },
  // le partite della giornata dopo: data, ora e campo dal calendario di FantaTitano
  prossima: {
    giornata: prossima,
    partite: fanta.partite
      .filter((p) => p.giornata === prossima)
      .sort((a, b) => (a.inizio ?? '9').localeCompare(b.inizio ?? '9'))
      .map((p) => ({ casa: p.casa, ospite: p.ospite, inizio: p.inizio, luogo: p.luogo })),
  },
};

const uscita = path.join(RADICE, 'social/giornate', `${FUTSAL ? 'futsal-' : ''}${n}.json`);
fs.mkdirSync(path.dirname(uscita), { recursive: true });
fs.writeFileSync(uscita, `${JSON.stringify(dati, null, 1)}\n`);
console.log(path.relative(RADICE, uscita));
if (dati.mancano.length) console.log(`attenzione: la giornata non è chiusa, mancano ${dati.mancano.join(', ')}`);
if (!tabella.ufficiale) console.log('attenzione: i punti non coincidono con la classifica ufficiale, controllare prima di pubblicare');
if (migliori) console.log(`Top 11: ${migliori.modulo}, totale ${migliori.totale}`);
