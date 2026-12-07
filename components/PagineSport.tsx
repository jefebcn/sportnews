import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ElencoArticoli, NessunArticolo } from './Articoli';
import { BoxFantaTitano } from './BoxFantaTitano';
import { Forma, notaClassifica, TabellaClassifica } from './Classifica';
import { ListaPartite } from './Partite';
import { Squadra } from './Squadra';
import { articoli } from '@/lib/contenuti/articoli';
import { datiDi, type DatiSport } from '@/lib/dati';
import { giornataAttuale, marcatori, perGiornata, type SportDati } from '@/lib/dati/modello';

const NOME: Record<SportDati, string> = { calcio: 'Campionato del Titano', futsal: 'Futsal' };

function Testata({ sport, titolo, sotto }: { sport: SportDati; titolo: string; sotto?: string }) {
  return (
    <div className="bg-notte text-white">
      <div className="contenitore py-8 sm:py-10">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">{NOME[sport]}</p>
        <h1 className="titolo mt-1 text-5xl sm:text-6xl">{titolo}</h1>
        {sotto ? <p className="mt-2 text-sm text-white/70">{sotto}</p> : null}
        <nav aria-label="Sottosezioni" className="mt-5 flex flex-wrap gap-2">
          {[
            [`/${sport}`, 'Notizie'],
            [`/${sport}/risultati`, 'Risultati'],
            [`/${sport}/classifica`, 'Classifica'],
            [`/${sport}/calendario`, 'Calendario'],
          ].map(([href, nome]) => (
            <Link key={href} href={href} className="rounded-full border border-white/20 px-3.5 py-1.5 text-sm font-semibold text-white no-underline hover:border-brand hover:text-brand">
              {nome}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}

const ultimeGiornate = (d: DatiSport) => Math.max(...d.partite.map((p) => p.giornata));

/** /calcio e /futsal: notizie della sezione più risultati e classifica. */
export async function PaginaSport({ sport }: { sport: SportDati }) {
  const d = await datiDi(sport);
  const notizie = articoli().filter((a) => a.sport === sport);
  const g = giornataAttuale(d.partite);
  return (
    <>
      <Testata sport={sport} titolo={sport === 'calcio' ? 'Calcio' : 'Futsal'} />
      <div className="contenitore mt-8 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <section aria-labelledby="notizie">
          <h2 id="notizie" className="sezione-titolo mb-4">Notizie</h2>
          {notizie.length ? <ElencoArticoli articoli={notizie} /> : <NessunArticolo />}
        </section>
        <aside className="space-y-6">
          <section className="scheda px-4 py-3">
            <div className="flex items-center justify-between border-b border-notte/10 pb-2">
              <h2 className="titolo text-xl text-notte">{g}ª giornata</h2>
              <Link href={`/${sport}/risultati/${g}`} className="link-sezione">Tutti i risultati</Link>
            </div>
            <ListaPartite d={d} partite={perGiornata(d.partite, g)} />
          </section>
          <section className="scheda px-3 py-3">
            <div className="flex items-center justify-between px-1.5 pb-2">
              <h2 className="titolo text-xl text-notte">Classifica</h2>
              <Link href={`/${sport}/classifica`} className="link-sezione">Completa</Link>
            </div>
            <TabellaClassifica d={d} righe={d.classifica} compatta />
          </section>
        </aside>
      </div>
      <div className="contenitore mt-12">
        <BoxFantaTitano pagina={sport} />
      </div>
    </>
  );
}

export async function PaginaClassifica({ sport }: { sport: SportDati }) {
  const d = await datiDi(sport);
  const righe = d.classifica;
  const club = (id: string) => d.giocatori.get(id)?.club;
  const capocannonieri = marcatori([...d.referti.values()], club).slice(0, 15);
  return (
    <>
      <Testata sport={sport} titolo="Classifica" sotto={`Dopo la ${giornataAttuale(d.partite)}ª giornata · dai referti ufficiali`} />
      <div className="contenitore mt-8 grid gap-8 lg:grid-cols-[1.7fr_1fr]">
        <section className="scheda px-2 py-3 sm:px-4" aria-label="Classifica">
          <TabellaClassifica d={d} righe={righe} />
          <p className="mt-3 px-1.5 text-xs text-grigio">{notaClassifica(d)}</p>
        </section>
        <section className="scheda px-4 py-3" aria-labelledby="marcatori">
          <h2 id="marcatori" className="titolo border-b border-notte/10 pb-2 text-xl text-notte">Marcatori</h2>
          {capocannonieri.length ? (
            <ol className="divide-y divide-notte/5">
              {capocannonieri.map((m, i) => {
                const gio = d.giocatori.get(m.giocatore);
                const c = d.club.get(m.club);
                return (
                  <li key={m.giocatore} className="flex items-center gap-3 py-2 text-sm">
                    <span className="numero w-5 text-right text-notte/60">{i + 1}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{gio ? `${gio.nome} ${gio.cognome}`.trim() : m.giocatore}</span>
                      <Squadra nome={c?.nome ?? m.club} colore={c?.colore} className="text-xs text-grigio" />
                    </span>
                    <span className="numero text-xl text-notte">{m.gol}</span>
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="py-4 text-sm text-grigio">Nessun referto ancora disponibile.</p>
          )}
          <p className="mt-2 text-[11px] text-grigio">Contano i gol dei referti ufficiali disponibili, autogol esclusi.</p>
        </section>
      </div>
    </>
  );
}

export async function PaginaRisultati({ sport, giornata }: { sport: SportDati; giornata: number }) {
  const d = await datiDi(sport);
  const ultima = ultimeGiornate(d);
  if (!Number.isInteger(giornata) || giornata < 1 || giornata > ultima) notFound();
  const partite = perGiornata(d.partite, giornata);
  const freccia = 'titolo rounded-md border border-notte/15 bg-white px-3 py-1.5 text-lg text-notte no-underline hover:border-brand';
  return (
    <>
      <Testata sport={sport} titolo={`${giornata}ª giornata`} sotto="Risultati dai referti ufficiali" />
      <div className="contenitore mt-8 max-w-3xl">
        <nav aria-label="Giornate" className="mb-4 flex items-center justify-between gap-2">
          {giornata > 1 ? <Link href={`/${sport}/risultati/${giornata - 1}`} className={freccia}>← {giornata - 1}ª</Link> : <span />}
          <Link href={`/${sport}/calendario#g${giornata}`} className="link-sezione">Calendario</Link>
          {giornata < ultima ? <Link href={`/${sport}/risultati/${giornata + 1}`} className={freccia}>{giornata + 1}ª →</Link> : <span />}
        </nav>
        <section className="scheda px-4 py-2 sm:px-5">
          <ListaPartite d={d} partite={partite} />
        </section>
      </div>
    </>
  );
}

export async function PaginaCalendario({ sport }: { sport: SportDati }) {
  const d = await datiDi(sport);
  const ultima = ultimeGiornate(d);
  const attuale = giornataAttuale(d.partite);
  return (
    <>
      <Testata sport={sport} titolo="Calendario" sotto={`${ultima} giornate · orari di San Marino`} />
      <div className="contenitore mt-8">
        <nav aria-label="Vai alla giornata" className="mb-6 flex flex-wrap gap-1.5">
          {Array.from({ length: ultima }, (_, i) => i + 1).map((g) => (
            <a key={g} href={`#g${g}`} className={`numero flex h-9 w-9 items-center justify-center rounded text-base no-underline ${g === attuale ? 'bg-brand text-notte' : 'bg-white text-notte ring-1 ring-notte/10 hover:ring-brand'}`}>
              {g}
            </a>
          ))}
        </nav>
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: ultima }, (_, i) => i + 1).map((g) => (
            <section key={g} id={`g${g}`} className="scheda scroll-mt-24 px-4 py-3">
              <div className="flex items-center justify-between border-b border-notte/10 pb-2">
                <h2 className="titolo text-xl text-notte">{g}ª giornata</h2>
                <Link href={`/${sport}/risultati/${g}`} className="link-sezione">Apri</Link>
              </div>
              <ListaPartite d={d} partite={perGiornata(d.partite, g)} />
            </section>
          ))}
        </div>
      </div>
    </>
  );
}

/** /calcio/squadra/fiorentino: la riga in classifica e tutte le partite della squadra, giornata per giornata. */
export async function PaginaSquadra({ sport, club }: { sport: SportDati; club: string }) {
  const d = await datiDi(sport);
  const c = d.club.get(club);
  if (!c) notFound();
  const pos = d.classifica.findIndex((r) => r.club === club);
  const r = d.classifica[pos];
  const partite = d.partite.filter((p) => p.casa === club || p.ospite === club).sort((a, b) => a.giornata - b.giornata);
  const clubDi = (id: string) => d.giocatori.get(id)?.club;
  const gol = marcatori([...d.referti.values()], clubDi).filter((m) => m.club === club);
  const cella = 'flex flex-col items-center gap-0.5 rounded-md bg-ghiaccio px-2 py-2';
  return (
    <>
      <Testata
        sport={sport}
        titolo={c.nome}
        sotto={r ? `${pos + 1}ª in classifica · ${r.punti} punti dopo ${r.giocate} partite` : 'Tutte le partite della stagione'}
      />
      <div className="contenitore mt-8 grid gap-8 lg:grid-cols-[1.7fr_1fr]">
        <div className="space-y-6">
          {r ? (
            <section className="scheda px-4 py-4" aria-label="In classifica">
              <dl className="grid grid-cols-3 gap-2 text-center sm:grid-cols-6">
                {[
                  ['Punti', r.punti],
                  ['Giocate', r.giocate],
                  ['Vinte', r.vinte],
                  ['Pari', r.pari],
                  ['Perse', r.perse],
                  ['Gol', `${r.golFatti}-${r.golSubiti}`],
                ].map(([k, v]) => (
                  <div key={k} className={cella}>
                    <dt className="text-[11px] font-bold uppercase tracking-wider text-grigio">{k}</dt>
                    <dd className="numero text-xl text-notte">{v}</dd>
                  </div>
                ))}
              </dl>
              {r.forma.length ? (
                <p className="mt-3 flex items-center gap-2 text-xs font-semibold text-grigio">
                  Ultime partite <Forma forma={r.forma} />
                </p>
              ) : null}
              <Link href={`/${sport}/classifica`} className="link-sezione mt-3 inline-block">Classifica completa</Link>
            </section>
          ) : null}
          <section className="scheda px-4 py-2 sm:px-5" aria-labelledby="partite">
            <h2 id="partite" className="titolo border-b border-notte/10 py-2 text-xl text-notte">Tutte le partite</h2>
            {partite.length ? <ListaPartite d={d} partite={partite} conGiornata /> : <p className="py-4 text-sm text-grigio">Nessuna partita in calendario.</p>}
          </section>
        </div>
        <section className="scheda self-start px-4 py-3" aria-labelledby="marcatori">
          <h2 id="marcatori" className="titolo border-b border-notte/10 pb-2 text-xl text-notte">Marcatori</h2>
          {gol.length ? (
            <ol className="divide-y divide-notte/5">
              {gol.map((m) => {
                const gio = d.giocatori.get(m.giocatore);
                return (
                  <li key={m.giocatore} className="flex items-center gap-3 py-2 text-sm">
                    <span className="min-w-0 flex-1 truncate font-semibold">{gio ? `${gio.nome} ${gio.cognome}`.trim() : m.giocatore}</span>
                    <span className="numero text-xl text-notte">{m.gol}</span>
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="py-4 text-sm text-grigio">Nessun gol nei referti disponibili.</p>
          )}
          <p className="mt-2 text-[11px] text-grigio">Contano i gol dei referti ufficiali disponibili, autogol esclusi.</p>
        </section>
      </div>
    </>
  );
}

export async function giornataDaMostrare(sport: SportDati) {
  return giornataAttuale((await datiDi(sport)).partite);
}
