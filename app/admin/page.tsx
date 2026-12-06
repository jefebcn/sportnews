import { credito } from '@/components/FotoConCredito';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { RUBRICHE } from '@/content/rubriche';
import { avvisi, contaParole } from '@/lib/admin/controlli';
import { visite, type Visite } from '@/lib/admin/visite';
import type { Riga } from '@/lib/admin/visite-lettura';
import { tuttiGliArticoli, type Articolo } from '@/lib/contenuti/articoli';
import { datiCalcio, datiFutsal, type DatiSport } from '@/lib/dati';
import { giornataAttuale, giocata } from '@/lib/dati/modello';
import { giornoEOra } from '@/lib/formato';

/**
 * Sezione admin: il quadro della redazione, in sola lettura. L'accesso lo controlla proxy.ts
 * (utente e password da ADMIN_PASSWORD); senza la variabile la pagina non esiste.
 */
export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } };

const REPO = 'https://github.com/jefebcn/sportnews';
const MODELLO = 'modello-articolo';

type Stato = 'pubblicato' | 'programmato' | 'bozza';
const stato = (a: Articolo, ora: number): Stato => (a.bozza ? 'bozza' : a.data.getTime() > ora ? 'programmato' : 'pubblicato');

function Riquadro({ titolo, children }: { titolo: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="sezione-titolo">{titolo}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function Numero({ valore, etichetta }: { valore: number | string; etichetta: string }) {
  return (
    <div className="scheda px-4 py-3">
      <p className="numero text-3xl text-notte">{valore}</p>
      <p className="text-xs font-semibold uppercase tracking-wider text-grigio">{etichetta}</p>
    </div>
  );
}

function RigaArticolo({ a, s }: { a: Articolo; s: Stato }) {
  const lista = avvisi(a);
  return (
    <li className="scheda px-4 py-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold uppercase tracking-wider text-grigio">
        <span className={s === 'pubblicato' ? 'text-profondo' : 'text-notte'}>{s}</span>
        <time dateTime={a.data.toISOString()}>{giornoEOra(a.data)}</time>
        {a.sport ? <span>{a.sport}</span> : null}
        <span>{contaParole(a.corpo)} parole</span>
        <span>{a.foto ? `foto ${credito(a.foto)}` : 'senza foto'}</span>
        <span>{a.fonti.length ? `${a.fonti.length} ${a.fonti.length === 1 ? 'fonte' : 'fonti'}` : 'articolo nostro'}</span>
      </div>
      <p className="mt-1 font-semibold leading-snug">
        {s === 'pubblicato' ? <Link href={`/notizie/${a.slug}`}>{a.titolo}</Link> : a.titolo}
      </p>
      <p className="mt-0.5 break-all text-xs text-grigio">content/articoli/{a.slug}.mdx</p>
      {lista.length ? (
        <ul className="mt-2 space-y-1 text-sm text-[#b42318]">
          {lista.map((t) => (
            <li key={t}>⚠ {t}</li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}

async function quadroDati(nome: string, leggi: () => Promise<DatiSport>) {
  try {
    const d = await leggi();
    const giocate = d.partite.filter(giocata).length;
    return {
      nome,
      ok: true,
      righe: [
        `${d.partite.length} partite in calendario, ${giocate} con risultato`,
        `giornata attuale: ${d.partite.length ? giornataAttuale(d.partite) : '—'}`,
        `${d.referti.size} referti, ${d.club.size} squadre, ${d.giocatori.size} giocatori`,
        d.ordineUfficiale ? 'classifica: ordine ufficiale della federazione' : 'classifica: ordine calcolato (ufficiale non letto)',
      ],
    };
  } catch (e) {
    return { nome, ok: false, righe: [`lettura non riuscita: ${e instanceof Error ? e.message : String(e)}`] };
  }
}

const numero = (n: number | null) => (n === null ? '–' : n.toLocaleString('it-IT'));

function Classifica({ titolo, righe }: { titolo: string; righe: Riga[] }) {
  return (
    <div className="scheda px-4 py-3">
      <p className="text-xs font-semibold uppercase tracking-wider text-grigio">{titolo}</p>
      {righe.length ? (
        <ol className="mt-2 space-y-1 text-sm">
          {righe.map((r) => (
            <li key={r.voce} className="flex justify-between gap-3">
              <span className="truncate">{r.voce}</span>
              <span className="numero shrink-0">{numero(r.viste)}</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-2 text-sm text-grigio">Ancora nessun dato.</p>
      )}
    </div>
  );
}

function QuadroVisite({ v }: { v: Visite }) {
  if (v.stato === 'senza-token')
    return (
      <p className="scheda px-4 py-3 text-sm">
        Per vedere le visite qui serve un token Vercel in sola lettura nella variabile <code>VERCEL_ANALYTICS_TOKEN</code>{' '}
        (Vercel → Settings → Environment Variables). Intanto i numeri sono nella scheda Analytics del progetto su Vercel.
      </p>
    );
  if (v.stato === 'errore') return <p className="scheda px-4 py-3 text-sm">Visite non disponibili: {v.motivo}</p>;
  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {([['oggi', v.oggi], ['ultimi 7 giorni', v.settimana], ['ultimi 30 giorni', v.mese]] as const).map(([nome, c]) => (
          <div key={nome} className="scheda px-4 py-3">
            <p className="numero text-3xl text-notte">{numero(c.persone)}</p>
            <p className="text-xs font-semibold uppercase tracking-wider text-grigio">persone · {nome}</p>
            <p className="mt-1 text-sm text-grigio">{numero(c.viste)} pagine viste</p>
          </div>
        ))}
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <Classifica titolo="Pagine più viste (30 giorni)" righe={v.pagine} />
        <Classifica titolo="Da dove arrivano" righe={v.provenienza} />
        <Classifica titolo="Dispositivi" righe={v.dispositivi} />
      </div>
      <p className="mt-2 text-xs text-grigio">Conteggio anonimo di Vercel Web Analytics, senza cookie. «Persone» sono i visitatori diversi.</p>
    </>
  );
}

export default async function Admin() {
  if (!process.env.ADMIN_PASSWORD) notFound();

  const ora = Date.now();
  const tutti = tuttiGliArticoli().filter((a) => a.slug !== MODELLO);
  const pubblicati = tutti.filter((a) => stato(a, ora) === 'pubblicato');
  const inAttesa = tutti.filter((a) => stato(a, ora) !== 'pubblicato').sort((a, b) => a.data.getTime() - b.data.getTime());
  const daGuardare = pubblicati.filter((a) => avvisi(a).length);
  const [calcio, futsal, visiteSito] = await Promise.all([quadroDati('Calcio', datiCalcio), quadroDati('Futsal', datiFutsal), visite()]);
  const live = Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY);

  const rubriche = RUBRICHE.map((r) => ({ r, ultimo: pubblicati.find((a) => a.rubrica === r.slug) }));

  return (
    <>
      <div className="bg-notte text-white">
        <div className="contenitore py-8 sm:py-10">
          <h1 className="titolo text-5xl sm:text-6xl">Admin</h1>
          <p className="mt-2 text-sm text-white/70">Il quadro della redazione. Sola lettura: le modifiche si fanno nel repo, con una pull request.</p>
        </div>
      </div>

      <div className="contenitore pb-4">
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Numero valore={pubblicati.length} etichetta="pubblicati" />
          <Numero valore={inAttesa.filter((a) => !a.bozza).length} etichetta="programmati" />
          <Numero valore={inAttesa.filter((a) => a.bozza).length} etichetta="bozze" />
          <Numero valore={`${rubriche.filter((x) => x.ultimo).length}/${RUBRICHE.length}`} etichetta="rubriche uscite" />
        </div>

        <Riquadro titolo="Visite del sito">
          <QuadroVisite v={visiteSito} />
        </Riquadro>

        <Riquadro titolo="Lavoro aperto">
          <ul className="grid gap-2 text-sm sm:grid-cols-3">
            <li><a href={`${REPO}/pulls`} className="scheda block px-4 py-3 font-semibold no-underline">Pull request aperte →</a></li>
            <li><a href={`${REPO}/branches/all?query=bozze`} className="scheda block px-4 py-3 font-semibold no-underline">Rami delle bozze →</a></li>
            <li><a href={`${REPO}/tree/main/content/articoli`} className="scheda block px-4 py-3 font-semibold no-underline">Articoli nel repo →</a></li>
          </ul>
        </Riquadro>

        <Riquadro titolo="Programmati e bozze">
          {inAttesa.length ? (
            <ul className="space-y-2">{inAttesa.map((a) => <RigaArticolo key={a.slug} a={a} s={stato(a, ora)} />)}</ul>
          ) : (
            <p className="text-sm text-grigio">Nessun articolo in attesa su questo ramo.</p>
          )}
        </Riquadro>

        <Riquadro titolo="Da ricontrollare">
          {daGuardare.length ? (
            <ul className="space-y-2">{daGuardare.map((a) => <RigaArticolo key={a.slug} a={a} s="pubblicato" />)}</ul>
          ) : (
            <p className="text-sm text-grigio">Tutti gli articoli pubblicati rispettano lunghezza e regole sulle foto.</p>
          )}
        </Riquadro>

        <Riquadro titolo="Ultimi pubblicati">
          <ul className="space-y-2">{pubblicati.slice(0, 10).map((a) => <RigaArticolo key={a.slug} a={a} s="pubblicato" />)}</ul>
        </Riquadro>

        <Riquadro titolo="Rubriche">
          <ul className="grid gap-2 sm:grid-cols-2">
            {rubriche.map(({ r, ultimo }) => (
              <li key={r.slug} className="scheda px-4 py-3 text-sm">
                <p className="font-semibold">{r.nome} <span className="font-normal text-grigio">· {r.giorno}</span></p>
                <p className="mt-0.5 text-grigio">
                  {ultimo ? (
                    <>Ultimo: <Link href={`/notizie/${ultimo.slug}`}>{ultimo.titolo}</Link></>
                  ) : (
                    'Mai uscita: non compare ancora in homepage.'
                  )}
                </p>
              </li>
            ))}
          </ul>
        </Riquadro>

        <Riquadro titolo="Dati del sito">
          <div className="grid gap-2 sm:grid-cols-3">
            {[calcio, futsal].map((q) => (
              <div key={q.nome} className="scheda px-4 py-3 text-sm">
                <p className="font-semibold">{q.nome} {q.ok ? '' : <span className="text-[#b42318]">· errore</span>}</p>
                <ul className="mt-1 space-y-0.5 text-grigio">{q.righe.map((t) => <li key={t}>{t}</li>)}</ul>
              </div>
            ))}
            <div className="scheda px-4 py-3 text-sm">
              <p className="font-semibold">Barra live</p>
              <p className="mt-1 text-grigio">
                {live ? 'Collegata ai punteggi in diretta di FantaTitano.' : 'Non collegata: mostra solo orari e risultati finali.'}
              </p>
            </div>
          </div>
        </Riquadro>
      </div>
    </>
  );
}
