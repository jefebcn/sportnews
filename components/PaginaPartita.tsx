import Link from 'next/link';
import { notFound } from 'next/navigation';
import { articoli } from '@/lib/contenuti/articoli';
import { datiDi } from '@/lib/dati';
import { schedaPartita, urlPartitaFsgc } from '@/lib/dati/fsgc';
import { tempoDaCronaca, type Giocatore, type RigaCronaca, type SchedaPartita, type VoceCronaca } from '@/lib/dati/fsgc-partita';
import { chiavePartita, giocata, golDellaPartita, precedenti, type Partita, type SportDati } from '@/lib/dati/modello';
import { dataLunga, ora } from '@/lib/formato';
import { hrefSquadra } from '@/lib/indirizzi';
import { ArticoloRiga } from './Articoli';
import { ListaPartite } from './Partite';
import { CampoFormazioni, type GiocatoreCampo } from './CampoFormazioni';
import { personaggi } from '@/lib/dati/personaggi';
import { personaggioDi, type Personaggi } from '@/lib/dati/personaggi-lettura';
import { AggiornaPagina } from './AggiornaPagina';
import { SchedeTab } from './SchedeTab';
import { nomeSquadra } from './Squadra';

const NOME: Record<SportDati, string> = { calcio: 'Campionato del Titano', futsal: 'Futsal' };
const ETICHETTA_STATO = { rinviata: 'Rinviata', sospesa: 'Sospesa', annullata: 'Annullata', tavolino: 'A tavolino' } as const;

type Lato = { id: string; nome: string; colore: string };

/** Cerca la partita nei dati del sito; null se l'indirizzo non corrisponde a nessuna. */
export async function trovaPartita(sport: SportDati, giornata: string, sfida: string) {
  const m = sfida.match(/^([a-z0-9_]+)-([a-z0-9_]+)$/);
  if (!/^\d{1,2}$/.test(giornata) || !m) return null;
  const d = await datiDi(sport);
  const p = d.partite.find((q) => q.giornata === Number(giornata) && q.casa === m[1] && q.ospite === m[2]);
  return p ? { d, p } : null;
}

/* ------------------------------------------------------------- simboli */

function Simbolo({ tipo }: { tipo: string }) {
  const t = tipo.toLowerCase();
  if (t === 'ammonizione') return <span aria-hidden className="inline-block h-3.5 w-2.5 shrink-0 rounded-[2px] bg-[#F5C518]" />;
  if (t === 'espulsione' || t.includes('doppia')) return <span aria-hidden className="inline-block h-3.5 w-2.5 shrink-0 rounded-[2px] bg-[#D92D20]" />;
  if (t === 'cambio') return <span aria-hidden className="shrink-0 text-sm font-bold text-profondo">⇅</span>;
  if (t === 'assist') return <span aria-hidden className="shrink-0 text-xs font-bold text-grigio">A</span>;
  if (t.includes('sbagliat')) return <span aria-hidden className="shrink-0 text-sm font-bold text-[#D92D20]">✕</span>;
  if (t.includes('gol')) return <span aria-hidden className="shrink-0 text-sm">⚽</span>;
  return null;
}

/** «Gol (Rig.)» → «Gol su rigore»; il resto com'è scritto dalla federazione */
const nomeTipo = (t: string) => (/^gol \(rig\.?\)$/i.test(t) ? 'Gol su rigore' : t);

function Voce({ v, destra }: { v: VoceCronaca; destra: boolean }) {
  return (
    <div className={`flex items-start gap-2 ${destra ? 'flex-row-reverse text-right' : ''}`}>
      <span className="mt-0.5 flex w-4 justify-center">
        <Simbolo tipo={v.tipo} />
      </span>
      <div className="min-w-0 leading-tight">
        <p className="text-[11px] font-bold uppercase tracking-wider text-grigio">{v.tipo === 'Cambio' ? 'Entra' : nomeTipo(v.tipo)}</p>
        <p className={`[overflow-wrap:anywhere] ${/gol/i.test(v.tipo) && !/sbagliat/i.test(v.tipo) ? 'font-bold text-notte' : 'font-semibold'}`}>{v.giocatore}</p>
        {v.esce ? (
          <p className="text-sm text-grigio">
            Esce <span className="[overflow-wrap:anywhere]">{v.esce}</span>
          </p>
        ) : null}
      </div>
    </div>
  );
}

/** prima i gol, poi assist, cartellini e cambi */
const PESO = (t: string) => (/sbagliat/i.test(t) ? 2 : /gol/i.test(t) ? 0 : /assist/i.test(t) ? 1 : /ammoniz|espuls/i.test(t) ? 3 : 4);
const ordinate = (v: VoceCronaca[]) => [...v].sort((a, b) => PESO(a.tipo) - PESO(b.tipo));

function Cronaca({ righe }: { righe: RigaCronaca[] }) {
  if (!righe.length) return <p className="scheda px-4 py-6 text-center text-sm text-grigio">La cronaca comincia con il calcio d&apos;inizio.</p>;
  return (
    <ol className="scheda divide-y divide-notte/10 overflow-hidden">
      {righe.map((r, i) =>
        r.genere === 'fase' ? (
          <li key={i} className="bg-ghiaccio/60 px-4 py-2.5 text-center text-sm font-semibold text-notte">
            {r.testo}
            {r.minuto ? <span className="ml-2 font-normal text-grigio">{r.minuto}</span> : null}
          </li>
        ) : (
          <li key={i} className="grid grid-cols-[1fr_52px_1fr] items-start gap-2 px-3 py-3 sm:px-4">
            <div className="space-y-2">{ordinate(r.casa).map((v, j) => <Voce key={j} v={v} destra />)}</div>
            <p className="numero pt-1 text-center text-lg text-notte">{r.minuto ?? ''}</p>
            <div className="space-y-2">{ordinate(r.ospite).map((v, j) => <Voce key={j} v={v} destra={false} />)}</div>
          </li>
        ),
      )}
    </ol>
  );
}

/* ------------------------------------------------------------- formazioni */

function ElencoGiocatori({ titolo, casa, ospite }: { titolo: string; casa: Giocatore[]; ospite: Giocatore[] }) {
  if (!casa.length && !ospite.length) return null;
  const colonna = (g: Giocatore[], destra: boolean) => (
    <ul className="divide-y divide-notte/10">
      {g.map((x, i) => (
        <li key={i} className={`flex items-center gap-2.5 py-2 ${destra ? 'flex-row-reverse text-right' : ''}`}>
          <span className="numero w-7 shrink-0 text-center text-lg text-profondo">{x.numero ?? ''}</span>
          <span className="min-w-0 leading-tight">
            <span className="font-semibold [overflow-wrap:anywhere]">{x.nome}</span>
            {x.capitano ? (
              <span className="ml-1.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-notte align-[1px] text-[9px] font-bold text-white" title="Capitano">
                C
              </span>
            ) : null}
            {x.ruolo ? <span className="block text-xs text-grigio">{x.ruolo}</span> : null}
          </span>
        </li>
      ))}
    </ul>
  );
  return (
    <section className="scheda px-3 py-3 sm:px-4">
      <h3 className="titolo border-b border-notte/10 pb-2 text-center text-xl text-notte">{titolo}</h3>
      <div className="grid grid-cols-2 gap-3 sm:gap-6">
        {colonna(casa, false)}
        {colonna(ospite, true)}
      </div>
    </section>
  );
}

const conPersonaggi = (giocatori: Giocatore[], club: string, pers: Personaggi): GiocatoreCampo[] =>
  giocatori.map((g) => ({ ...g, personaggio: personaggioDi(pers, club, g.slug) }));

function Formazioni({ s, casa, ospite, pers }: { s: SchedaPartita; casa: Lato; ospite: Lato; pers: Personaggi }) {
  const f = s.formazioni;
  if (!f || (!f.titolari.casa.length && !f.titolari.ospite.length)) {
    return <p className="scheda px-4 py-6 text-center text-sm text-grigio">Le formazioni escono poco prima del calcio d&apos;inizio.</p>;
  }
  return (
    <div className="space-y-4">
      <CampoFormazioni
        casa={casa}
        ospite={ospite}
        titolari={{ casa: conPersonaggi(f.titolari.casa, casa.id, pers), ospite: conPersonaggi(f.titolari.ospite, ospite.id, pers) }}
        cronaca={s.cronaca}
      />
      <div className="scheda grid grid-cols-2 gap-3 px-4 py-3 text-sm" aria-label="Allenatori">
        {[
          { l: casa, a: f.allenatori.casa, destra: false },
          { l: ospite, a: f.allenatori.ospite, destra: true },
        ].map(({ l, a, destra }) => (
          <div key={l.id} className={destra ? 'text-right' : ''}>
            <p className={`flex items-center gap-2 font-bold text-notte ${destra ? 'flex-row-reverse' : ''}`}>
              <span aria-hidden className="h-3 w-3 shrink-0 rounded-full ring-1 ring-notte/15" style={{ backgroundColor: l.colore }} />
              {nomeSquadra(l.nome)}
            </p>
            {a ? <p className="mt-0.5 text-grigio">Allenatore: {a}</p> : null}
          </div>
        ))}
      </div>
      <ElencoGiocatori titolo="Panchina" casa={f.panchina.casa} ospite={f.panchina.ospite} />
    </div>
  );
}

/* ------------------------------------------------------------- statistiche */

function Statistiche({ s, casa, ospite }: { s: SchedaPartita; casa: Lato; ospite: Lato }) {
  if (!s.statistiche.length) return <p className="scheda px-4 py-6 text-center text-sm text-grigio">Statistiche non ancora disponibili.</p>;
  return (
    <ul className="scheda divide-y divide-notte/10 px-4">
      {s.statistiche.map((x) => {
        const tot = x.casa + x.ospite;
        const pc = tot ? (x.casa / tot) * 100 : 50;
        return (
          <li key={x.voce} className="py-3">
            <div className="flex items-center justify-between gap-3">
              <span className={`numero w-8 text-xl ${x.casa > x.ospite ? 'text-notte' : 'text-notte/50'}`}>{x.casa}</span>
              <span className="text-sm font-semibold text-notte">{nomeTipo(x.voce)}</span>
              <span className={`numero w-8 text-right text-xl ${x.ospite > x.casa ? 'text-notte' : 'text-notte/50'}`}>{x.ospite}</span>
            </div>
            <div aria-hidden className="mt-1.5 flex h-1.5 gap-1 overflow-hidden">
              <span className="rounded-full" style={{ width: `${pc}%`, backgroundColor: tot ? casa.colore : '#dbe3ee' }} />
              <span className="flex-1 rounded-full" style={{ backgroundColor: tot ? ospite.colore : '#dbe3ee' }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/* ------------------------------------------------------------- pagina */

/** Una squadra nell'intestazione: tocca e apri la sua pagina. */
function Squadrona({ l, vince, sport }: { l: Lato; vince: boolean; sport: SportDati }) {
  return (
    <Link
      href={hrefSquadra(sport, l.id)}
      className="group flex min-w-0 flex-col items-center gap-2 rounded-md py-1 text-center text-white no-underline"
    >
      <span aria-hidden className="h-10 w-10 rounded-full ring-2 ring-white/25 sm:h-14 sm:w-14" style={{ backgroundColor: l.colore }} />
      <span className={`titolo text-xl leading-none [overflow-wrap:anywhere] sm:text-3xl ${vince ? 'text-white' : 'text-white/85'}`}>{nomeSquadra(l.nome)}</span>
      <span className="text-[11px] font-semibold text-white/50 group-hover:text-brand">Pagina squadra</span>
    </Link>
  );
}

export async function PaginaPartita({ sport, p, d }: { sport: SportDati; p: Partita; d: Awaited<ReturnType<typeof datiDi>> }) {
  const url = await urlPartitaFsgc(sport, p.giornata, p.casa, p.ospite);
  const s = url ? await schedaPartita(url) : null;
  // i personaggi FantaTitano sono solo del calcio (chi ha dato il consenso)
  const pers: Personaggi = sport === 'calcio' && s?.formazioni ? await personaggi() : new Map();
  const c = d.club.get(p.casa);
  const o = d.club.get(p.ospite);
  const casa: Lato = { id: p.casa, nome: c?.nome ?? p.casa, colore: c?.colore ?? '#B8C2D6' };
  const ospite: Lato = { id: p.ospite, nome: o?.nome ?? p.ospite, colore: o?.colore ?? '#B8C2D6' };

  const finita = giocata(p) || s?.stato === 'finita';
  const live = !finita && !p.stato && s?.stato === 'live';
  // il risultato: quello del referto se c'è, altrimenti quello della federazione in diretta
  const gc = p.golCasa ?? (live || finita ? (s?.gc ?? null) : null);
  const go = p.golOspite ?? (live || finita ? (s?.go ?? null) : null);
  const conPunteggio = gc !== null && go !== null;
  const tempo = live && s ? tempoDaCronaca(s.cronaca) : null;
  const inizio = p.inizio ? new Date(p.inizio) : null;
  const vicina = inizio ? Math.abs(inizio.getTime() - Date.now()) < 3 * 3600_000 : false;

  // senza la pagina della federazione, i gol dal referto ufficiale
  const referto = d.referti.get(chiavePartita(p));
  const gol = !s?.cronaca.length && referto ? golDellaPartita(referto, (id) => d.giocatori.get(id)?.club) : [];
  const nomeGiocatore = (id: string) => d.giocatori.get(id)?.breve ?? id;

  const chiave = `${sport}:${p.giornata}:${p.casa}:${p.ospite}`;
  const altre = precedenti(d.partite, p);
  const correlati = articoli().filter((a) => a.partita === chiave || a.partite.includes(chiave)).slice(0, 4);
  const luogo = s?.luogo ?? p.luogo;

  return (
    <>
      <AggiornaPagina attiva={live || (!finita && !p.stato && vicina)} />
      <div className="bg-notte text-white">
        <div className="contenitore py-6 sm:py-10">
          <nav aria-label="Percorso" className="text-xs font-bold uppercase tracking-[0.2em] text-brand">
            <Link href={`/${sport}/risultati/${p.giornata}`} className="text-brand no-underline hover:underline">
              {NOME[sport]} · {p.giornata}ª giornata
            </Link>
          </nav>
          <h1 className="sr-only">
            {casa.nome}-{ospite.nome}
            {conPunteggio ? ` ${gc}-${go}` : ''}
          </h1>
          <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-8">
            <Squadrona l={casa} vince={conPunteggio && gc! > go!} sport={sport} />
            <div className="flex flex-col items-center gap-2">
              {p.stato ? (
                <span className="rounded-sm bg-white px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-notte">{ETICHETTA_STATO[p.stato]}</span>
              ) : live ? (
                <span className="flex items-center gap-2">
                  <span aria-hidden className="punto-live" />
                  <span className="numero rounded-sm bg-lime px-2 py-0.5 text-xs uppercase text-notte">Live</span>
                </span>
              ) : finita ? (
                <span className="numero rounded-sm bg-lime px-2 py-0.5 text-xs uppercase text-notte">Finale</span>
              ) : null}
              {conPunteggio ? (
                <p className="numero text-6xl leading-none sm:text-8xl">
                  {gc}
                  <span className="px-1 text-white/40">-</span>
                  {go}
                </p>
              ) : (
                <p className="numero text-5xl leading-none sm:text-7xl">{inizio ? ora(inizio) : '–'}</p>
              )}
              {tempo ? <p className="numero text-base text-lime">{tempo}</p> : null}
            </div>
            <Squadrona l={ospite} vince={conPunteggio && go! > gc!} sport={sport} />
          </div>
          <p className="mt-6 text-center text-sm text-white/70">
            {inizio ? <span className="first-letter:uppercase">{dataLunga(inizio)}, ore {ora(inizio)}</span> : 'Data da definire'}
            {luogo ? <span className="block">{luogo}</span> : null}
          </p>
          {p.nota ? <p className="mt-2 text-center text-sm text-white/70">{p.nota}</p> : null}
        </div>
      </div>

      <div className="contenitore mt-6 max-w-3xl">
        {s ? (
          <SchedeTab
            schede={[
              {
                nome: 'Cronaca',
                contenuto: (
                  <div className="space-y-4">
                    <Cronaca righe={s.cronaca} />
                    {s.ufficiali.length ? (
                      <section className="scheda px-4 py-3 text-sm">
                        <h3 className="titolo text-lg text-notte">Arbitri</h3>
                        <ul className="mt-1 grid gap-x-6 gap-y-1 sm:grid-cols-2">
                          {s.ufficiali.map((u, i) => (
                            <li key={i}>
                              <span className="text-grigio">{u.ruolo}:</span> <span className="font-semibold">{u.nome}</span>
                            </li>
                          ))}
                        </ul>
                      </section>
                    ) : null}
                  </div>
                ),
              },
              { nome: 'Formazioni', contenuto: <Formazioni s={s} casa={casa} ospite={ospite} pers={pers} /> },
              { nome: 'Statistiche', contenuto: <Statistiche s={s} casa={casa} ospite={ospite} /> },
            ]}
          />
        ) : gol.length ? (
          <section className="scheda px-4 py-3">
            <h2 className="titolo text-xl text-notte">Gol</h2>
            <ul className="mt-2 space-y-1.5">
              {gol.map((g, i) => (
                <li key={i} className={`flex gap-3 ${g.perCasa ? '' : 'flex-row-reverse text-right'}`}>
                  <span className="numero w-10 shrink-0 text-profondo">{g.minuto}&apos;</span>
                  <span className="font-semibold">
                    {nomeGiocatore(g.giocatore)}
                    {g.autogol ? <span className="font-normal text-grigio"> (autogol)</span> : null}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <p className="scheda px-4 py-6 text-center text-sm text-grigio">Cronaca, formazioni e statistiche compaiono qui il giorno della partita.</p>
        )}

        <p className="mt-4 text-xs text-grigio">
          Cronaca, formazioni e statistiche dai referti ufficiali.{live ? ' La pagina si aggiorna da sola ogni 30 secondi.' : ''}
        </p>

        {altre.length ? (
          <section className="mt-8" aria-labelledby="precedenti">
            <h2 id="precedenti" className="sezione-titolo mb-3">{altre.some((q) => q.giornata < p.giornata) ? 'Precedenti in stagione' : 'Il ritorno'}</h2>
            <div className="scheda px-4 py-1 sm:px-5">
              <ListaPartite d={d} partite={altre} conGiornata />
            </div>
          </section>
        ) : null}

        {correlati.length ? (
          <section className="mt-10" aria-labelledby="leggi-anche">
            <h2 id="leggi-anche" className="sezione-titolo mb-3">Leggi anche</h2>
            <div className="space-y-3">{correlati.map((a) => <ArticoloRiga key={a.slug} a={a} />)}</div>
          </section>
        ) : null}

        <div className="mt-8 flex flex-wrap gap-4 text-sm">
          <Link href={`/${sport}/risultati/${p.giornata}`} className="link-sezione">Tutta la {p.giornata}ª giornata</Link>
          <Link href={`/${sport}/classifica`} className="link-sezione">Classifica</Link>
        </div>
      </div>
    </>
  );
}
