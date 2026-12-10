import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Andamento } from './Andamento';
import { ArticoloRiga, ElencoArticoli, NessunArticolo } from './Articoli';
import { BoxFantaTitano } from './BoxFantaTitano';
import { Forma, notaClassifica, TabellaClassifica } from './Classifica';
import { ListaPartite } from './Partite';
import { Squadra } from './Squadra';
import { articoli, articoliDiSquadra } from '@/lib/contenuti/articoli';
import { datiDi, type DatiSport } from '@/lib/dati';
import { andamento, casaFuori, giornataAttuale, marcatori, perGiornata, prossimaDi, rosaDi, type Bilancio, type Partita, type SportDati } from '@/lib/dati/modello';
import { dataLunga, ora } from '@/lib/formato';
import { hrefPartita } from '@/lib/indirizzi';

const NOME: Record<SportDati, string> = { calcio: 'Campionato del Titano', futsal: 'Futsal' };

export function Testata({ sport, titolo, sotto, occhiello }: { sport: SportDati; titolo: string; sotto?: string; occhiello?: string }) {
  return (
    <div className="bg-notte text-white">
      <div className="contenitore py-8 sm:py-10">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">{occhiello ?? NOME[sport]}</p>
        <h1 className="titolo mt-1 text-5xl sm:text-6xl">{titolo}</h1>
        {sotto ? <p className="mt-2 text-sm text-white/70">{sotto}</p> : null}
        <nav aria-label="Sottosezioni" className="mt-5 flex flex-wrap gap-2">
          {[
            [`/${sport}`, 'Notizie'],
            [`/${sport}/risultati`, 'Risultati'],
            [`/${sport}/classifica`, 'Classifica'],
            [`/${sport}/calendario`, 'Calendario'],
            ...(sport === 'calcio' ? [['/calcio/coppa', 'Coppa']] : []),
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

/** Una riga del bilancio casa/trasferta. */
function RigaBilancio({ nome, b }: { nome: string; b: Bilancio }) {
  const td = 'px-1.5 py-1.5 text-center tabular-nums';
  return (
    <tr className="border-t border-notte/5">
      <th scope="row" className="px-1.5 py-1.5 text-left font-semibold">{nome}</th>
      <td className={td}>{b.giocate}</td>
      <td className={td}>{b.vinte}</td>
      <td className={td}>{b.pari}</td>
      <td className={td}>{b.perse}</td>
      <td className={td}>{b.golFatti}-{b.golSubiti}</td>
      <td className={`${td} numero text-base text-notte`}>{b.punti}</td>
    </tr>
  );
}

/** /calcio/squadra/fiorentino: prossima partita, classifica, casa e trasferta, tutte le partite e la rosa. */
export async function PaginaSquadra({ sport, club }: { sport: SportDati; club: string }) {
  const d = await datiDi(sport);
  const c = d.club.get(club);
  if (!c) notFound();
  const pos = d.classifica.findIndex((r) => r.club === club);
  const r = d.classifica[pos];
  const partite = d.partite.filter((p) => p.casa === club || p.ospite === club).sort((a, b) => a.giornata - b.giornata);
  const clubDi = (id: string) => d.giocatori.get(id)?.club;
  const rosa = rosaDi([...d.referti.values()], club, clubDi);
  const bilancio = casaFuori(d.partite, club);
  const prossima = prossimaDi(d.partite, club);
  const futsal = sport === 'futsal';
  const posizioni = andamento(d.partite, club, d.ordineUfficiale && r ? pos + 1 : undefined);
  const notizie = articoliDiSquadra(sport, club).slice(0, 5);
  const cella = 'flex flex-col items-center gap-0.5 rounded-md bg-ghiaccio px-2 py-2';
  const th = 'px-1.5 py-1.5 text-center text-[11px] font-bold uppercase tracking-wider text-grigio';
  return (
    <>
      <Testata
        sport={sport}
        titolo={c.nome}
        sotto={r ? `${pos + 1}ª in classifica · ${r.punti} punti dopo ${r.giocate} partite` : 'Tutte le partite della stagione'}
      />
      <div className="contenitore mt-8 grid gap-8 lg:grid-cols-[1.7fr_1fr]">
        <div className="min-w-0 space-y-6">
          {prossima ? <Prossima d={d} p={prossima} club={club} /> : null}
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
              {bilancio.casa.giocate + bilancio.fuori.giocate ? (
                <table className="mt-4 w-full border-collapse text-sm">
                  <caption className="sr-only">In casa e in trasferta</caption>
                  <thead>
                    <tr>
                      <th scope="col" className={`${th} text-left`}><span className="sr-only">Dove</span></th>
                      <th scope="col" className={th} title="Giocate">G</th>
                      <th scope="col" className={th} title="Vinte">V</th>
                      <th scope="col" className={th} title="Pareggiate">N</th>
                      <th scope="col" className={th} title="Perse">P</th>
                      <th scope="col" className={th} title="Gol fatti e subiti">Gol</th>
                      <th scope="col" className={th} title="Punti">Pt</th>
                    </tr>
                  </thead>
                  <tbody>
                    <RigaBilancio nome="In casa" b={bilancio.casa} />
                    <RigaBilancio nome="In trasferta" b={bilancio.fuori} />
                  </tbody>
                </table>
              ) : null}
              <Link href={`/${sport}/classifica`} className="link-sezione mt-3 inline-block">Classifica completa</Link>
            </section>
          ) : null}
          {posizioni.length > 1 ? (
            <section className="scheda px-4 py-3" aria-labelledby="andamento">
              <h2 id="andamento" className="titolo border-b border-notte/10 pb-2 text-xl text-notte">Andamento in classifica</h2>
              <div className="mt-3">
                <Andamento punti={posizioni} squadre={d.classifica.length} colore={c.colore ?? '#0b6fcc'} />
              </div>
            </section>
          ) : null}
          {notizie.length ? (
            <section aria-labelledby="notizie-squadra">
              <h2 id="notizie-squadra" className="sezione-titolo mb-3">Notizie</h2>
              <div className="space-y-3">{notizie.map((a) => <ArticoloRiga key={a.slug} a={a} />)}</div>
            </section>
          ) : null}
          <section className="scheda px-4 py-2 sm:px-5" aria-labelledby="partite">
            <h2 id="partite" className="titolo border-b border-notte/10 py-2 text-xl text-notte">Tutte le partite</h2>
            {partite.length ? <ListaPartite d={d} partite={partite} conGiornata /> : <p className="py-4 text-sm text-grigio">Nessuna partita in calendario.</p>}
          </section>
        </div>
        <section className="scheda self-start px-3 py-3 sm:px-4" aria-labelledby="rosa">
          <h2 id="rosa" className="titolo border-b border-notte/10 px-1.5 pb-2 text-xl text-notte">Rosa</h2>
          {rosa.length ? (
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr>
                  <th scope="col" className={`${th} text-left`}>Giocatore</th>
                  <th scope="col" className={th} title={futsal ? 'Convocazioni' : 'Presenze (da titolare)'}>{futsal ? 'Conv.' : 'Pres.'}</th>
                  <th scope="col" className={th} title="Gol">Gol</th>
                  {futsal ? null : <th scope="col" className={th} title="Assist">Ass.</th>}
                  <th scope="col" className={th} title="Ammonizioni">
                    <span aria-hidden className="inline-block h-3 w-2 rounded-[1px] bg-[#F5C518] align-middle" />
                    <span className="sr-only">Ammonizioni</span>
                  </th>
                  <th scope="col" className={th} title="Espulsioni">
                    <span aria-hidden className="inline-block h-3 w-2 rounded-[1px] bg-[#D92D20] align-middle" />
                    <span className="sr-only">Espulsioni</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rosa.map((v) => {
                  const g = d.giocatori.get(v.giocatore);
                  const td = 'px-1.5 py-1.5 text-center tabular-nums';
                  const zero = (n: number) => (n ? n : <span className="text-notte/25">0</span>);
                  return (
                    <tr key={v.giocatore} className="border-t border-notte/5">
                      <th scope="row" className="px-1.5 py-1.5 text-left font-semibold [overflow-wrap:anywhere]">
                        {g ? `${g.nome} ${g.cognome}`.trim() : v.giocatore}
                      </th>
                      <td className={td}>
                        {v.presenze}
                        {futsal ? null : <span className="text-xs text-grigio"> ({v.titolare})</span>}
                      </td>
                      <td className={`${td} font-bold`}>{zero(v.gol)}</td>
                      {futsal ? null : <td className={td}>{zero(v.assist)}</td>}
                      <td className={td}>{zero(v.gialli)}</td>
                      <td className={td}>{zero(v.rossi)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <p className="py-4 text-sm text-grigio">Nessun referto ancora disponibile.</p>
          )}
          <p className="mt-2 px-1.5 text-[11px] leading-relaxed text-grigio">
            {futsal
              ? 'Dai referti ufficiali disponibili: convocazioni, gol (autogol esclusi) e cartellini.'
              : 'Dai referti ufficiali disponibili: presenze (tra parentesi da titolare, le altre entrando dalla panchina), gol (autogol esclusi), assist e cartellini.'}
          </p>
        </section>
      </div>
    </>
  );
}

/** La prossima partita della squadra, in evidenza in cima alla pagina. */
function Prossima({ d, p, club }: { d: DatiSport; p: Partita; club: string }) {
  const inCasa = p.casa === club;
  const avv = d.club.get(inCasa ? p.ospite : p.casa);
  return (
    <section className="scheda relative overflow-hidden px-4 py-4" aria-labelledby="prossima">
      <p id="prossima" className="text-[11px] font-bold uppercase tracking-[0.15em] text-profondo">
        Prossima partita · {p.giornata}ª giornata
      </p>
      <p className="mt-1.5 flex flex-wrap items-center gap-x-2 text-lg font-bold text-notte">
        <span className="font-semibold text-grigio">{inCasa ? 'In casa contro' : 'In trasferta contro'}</span>
        <Squadra nome={avv?.nome ?? (inCasa ? p.ospite : p.casa)} colore={avv?.colore} />
      </p>
      <p className="mt-1 text-sm text-grigio">
        {p.stato ? `${p.stato[0].toUpperCase()}${p.stato.slice(1)}${p.nota ? ` · ${p.nota}` : ''}` : p.inizio ? <span className="first-letter:uppercase">{dataLunga(p.inizio)}, ore {ora(p.inizio)}</span> : 'Data da definire'}
        {p.luogo && !p.stato ? ` · ${p.luogo}` : ''}
      </p>
      <Link href={hrefPartita(d.sport, p.giornata, p.casa, p.ospite)} className="absolute inset-0">
        <span className="sr-only">Apri la partita</span>
      </Link>
    </section>
  );
}

export async function giornataDaMostrare(sport: SportDati) {
  return giornataAttuale((await datiDi(sport)).partite);
}
