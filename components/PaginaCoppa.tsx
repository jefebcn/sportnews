import { Testata } from './PagineSport';
import { Squadra } from './Squadra';
import { datiDi, type DatiSport } from '@/lib/dati';
import { eAmmessa, type Albo, type MarcatoreCoppa, type Supercoppa, nomeLato, quando, squadreDi, type Accoppiamento, type Ammessa, type Gara, type Lato, type SquadraCoppa, type Turno } from '@/lib/dati/coppa-lettura';
import { coppaFsgc, supercoppaFsgc } from '@/lib/dati/fsgc';
import type { SportDati } from '@/lib/dati/modello';

const FASE: Record<Gara['fase'], string> = { andata: 'Andata', ritorno: 'Ritorno', unica: 'Gara' };

/** «Murata Futsal» → «Murata»: nella sezione futsal il nome basta. */
const senzaFutsal = (nome: string) => nome.replace(/\s+futsal$/i, '');

/** Nome e colore come nel resto del sito; se la società non è nei dati, quelli della federazione. */
function come(d: DatiSport, s: SquadraCoppa) {
  const c = d.club.get(s.id);
  return { nome: c?.nome ?? senzaFutsal(s.nome), colore: c?.colore ?? s.colore };
}

/** La stagione sportiva in corso, da luglio a giugno: «2026-27». */
function stagioneInCorso(adesso = new Date()) {
  const anno = adesso.getMonth() >= 6 ? adesso.getFullYear() : adesso.getFullYear() - 1;
  return `${anno}-${String(anno + 1).slice(2)}`;
}

const DI_TURNO: Record<Turno['nome'], (f: Gara['fase']) => string> = {
  'Turno preliminare': (f) => (f === 'unica' ? 'turno preliminare' : `${f} del turno preliminare`),
  Ottavi: (f) => (f === 'unica' ? 'ottavi' : `${f} degli ottavi`),
  Quarti: (f) => (f === 'unica' ? 'quarti' : `${f} dei quarti`),
  Semifinali: (f) => (f === 'unica' ? 'semifinale' : `${f} della semifinale`),
  Finale: () => 'finale',
};

const nomeGara = (d: DatiSport, g: Gara) =>
  `${come(d, { id: g.casa, nome: g.nomeCasa, colore: null }).nome}-${come(d, { id: g.ospite, nome: g.nomeOspite, colore: null }).nome}`;

function RigaLato({ d, a, lato }: { d: DatiSport; a: Accoppiamento; lato: Lato }) {
  if (!('squadra' in lato)) {
    return <p className="py-1 text-sm italic text-grigio">{nomeLato(lato)}</p>;
  }
  const s = lato.squadra;
  const { nome, colore } = come(d, s);
  const passa = a.passa === s.id;
  const fuori = a.passa !== null && !passa;
  const gol = a.gare.map((g) => (g.gc === null ? null : g.casa === s.id ? g.gc : g.go));
  const tot = a.totale ? a.totale[a.lati.indexOf(lato)] : null;
  return (
    <div className={`flex items-center gap-2 py-1 ${fuori ? 'text-notte/40' : 'text-notte'}`}>
      <Squadra nome={nome} colore={colore} grassetto={passa} className={`flex-1 text-sm ${fuori ? 'opacity-60' : ''}`} />
      {gol.map((n, i) => (
        <span key={i} className="numero w-6 text-center text-base">{n ?? '–'}</span>
      ))}
      {a.gare.length > 1 ? (
        <span className={`numero w-7 border-l border-notte/10 text-center text-base ${passa ? 'font-bold' : ''}`}>{tot ?? ''}</span>
      ) : null}
      <span className="w-4 text-center text-sm font-bold text-profondo" aria-hidden>{passa ? '✓' : ''}</span>
      {passa ? <span className="sr-only">passa il turno</span> : fuori ? <span className="sr-only">eliminata</span> : null}
    </div>
  );
}

function Carta({ d, a, turno, premio = 'la Coppa' }: { d: DatiSport; a: Accoppiamento; turno: Turno['nome']; premio?: string }) {
  const doppia = a.gare.length > 1;
  const nota: string[] = [];
  const rigori = a.rigori ? ` ai rigori, ${Math.max(...a.rigori)}-${Math.min(...a.rigori)}` : '';
  const vincitore = a.passa ? come(d, squadreDi(a).find((s) => s.id === a.passa)!).nome : null;
  if (vincitore && turno === 'Finale') nota.push(`Vince ${premio}: ${vincitore}${rigori}`);
  else if (vincitore && rigori) nota.push(`Passa ${vincitore}${rigori}`);
  if (a.prossima) nota.push(`${FASE[a.prossima.fase]}: ${quando(a.prossima.data)}`);
  else if (!a.gare.length) nota.push('Date da definire');
  return (
    <div className="scheda px-3 py-2">
      {doppia ? (
        <div className="flex justify-end gap-2 text-[10px] font-semibold uppercase tracking-wider text-grigio" aria-hidden>
          <span className="w-6 text-center">and.</span>
          <span className="w-6 text-center">rit.</span>
          <span className="w-7 text-center">tot.</span>
          <span className="w-4" />
        </div>
      ) : null}
      <RigaLato d={d} a={a} lato={a.lati[0]} />
      <RigaLato d={d} a={a} lato={a.lati[1]} />
      {nota.length ? <p className="mt-1 border-t border-notte/10 pt-1.5 text-xs text-grigio">{nota.join(' · ')}</p> : null}
    </div>
  );
}

function CartaAmmessa({ d, v }: { d: DatiSport; v: Ammessa }) {
  const { nome, colore } = come(d, v.squadra);
  return (
    <div className="rounded-lg border border-dashed border-notte/20 px-3 py-2.5">
      <Squadra nome={nome} colore={colore} className="text-sm text-notte" />
      <p className="mt-1 text-xs text-grigio">
        {v.detentrice ? 'Detentrice, ' : ''}ammessa direttamente {v.turno === 'Quarti' ? 'ai quarti' : v.turno === 'Ottavi' ? 'agli ottavi' : v.turno === 'Semifinali' ? 'alle semifinali' : `al turno: ${v.turno.toLowerCase()}`}
      </p>
    </div>
  );
}

function AlboDoro({ d, id, titolo, albo }: { d: DatiSport; id: string; titolo: string; albo: Albo[] }) {
  const nome = (r: Albo) => (r.id ? (d.club.get(r.id)?.nome ?? senzaFutsal(r.vincitore)) : senzaFutsal(r.vincitore));
  const riga = (r: Albo) => (
    <li key={r.stagione} className="flex justify-between gap-4 py-1.5">
      <span className="numero text-grigio">{r.stagione}</span>
      <span className="font-semibold text-notte">{nome(r)}</span>
    </li>
  );
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="sezione-titolo mb-3">{titolo}</h2>
      <ol className="scheda divide-y divide-notte/5 px-4 py-1 text-sm">{albo.slice(0, 10).map(riga)}</ol>
      {albo.length > 10 ? (
        <details className="mt-2 text-sm">
          <summary className="cursor-pointer font-semibold text-profondo">Tutte le edizioni ({albo.length})</summary>
          <ol className="scheda mt-2 divide-y divide-notte/5 px-4 py-1">{albo.slice(10).map(riga)}</ol>
        </details>
      ) : null}
    </section>
  );
}

/** La classifica marcatori della Coppa, come la pubblica la federazione (pari merito con la stessa posizione). */
function Marcatori({ d, marcatori, stagione }: { d: DatiSport; marcatori: MarcatoreCoppa[]; stagione: string | null }) {
  const assist = marcatori.some((m) => m.assist !== null);
  const presenze = marcatori.some((m) => m.presenze !== null);
  const riga = (m: MarcatoreCoppa, i: number, tutte: MarcatoreCoppa[]) => {
    const c = m.club ? d.club.get(m.club) : undefined;
    const pari = i > 0 && tutte[i - 1].posizione === m.posizione;
    return (
      <tr key={`${m.nome}-${m.squadra}`} className="border-t border-notte/5">
        <td className="numero w-8 py-2 pr-2 text-right text-notte/60">{pari ? '' : m.posizione}</td>
        <td className="py-2">
          <span className="block font-semibold text-notte">{m.nome}</span>
          <Squadra nome={c?.nome ?? senzaFutsal(m.squadra)} colore={c?.colore} className="text-xs text-grigio" />
        </td>
        <td className="numero w-12 py-2 text-center text-xl text-notte">{m.gol}</td>
        {assist ? <td className="numero w-12 py-2 text-center text-notte/70">{m.assist ?? ''}</td> : null}
        {presenze ? <td className="numero hidden w-12 py-2 text-center text-notte/70 sm:table-cell">{m.presenze ?? ''}</td> : null}
      </tr>
    );
  };
  const testata = (
    <thead>
      <tr className="text-[10px] font-semibold uppercase tracking-wider text-grigio">
        <th scope="col" className="w-8 pb-1 pr-2 text-right">Pos.</th>
        <th scope="col" className="pb-1 text-left">Giocatore</th>
        <th scope="col" className="w-12 pb-1 text-center">Gol</th>
        {assist ? <th scope="col" className="w-12 pb-1 text-center">Assist</th> : null}
        {presenze ? <th scope="col" className="hidden w-12 pb-1 text-center sm:table-cell">Pres.</th> : null}
      </tr>
    </thead>
  );
  const primi = marcatori.filter((m) => m.posizione <= 10);
  const altri = marcatori.slice(primi.length);
  return (
    <section aria-labelledby="marcatori" className="mt-10 max-w-2xl">
      <h2 id="marcatori" className="sezione-titolo mb-3">Marcatori{stagione ? ` ${stagione}` : ''}</h2>
      <div className="scheda px-4 py-2">
        <table className="w-full text-sm">
          {testata}
          <tbody>{primi.map((m, i) => riga(m, i, primi))}</tbody>
        </table>
      </div>
      {altri.length ? (
        <details className="mt-2 text-sm">
          <summary className="cursor-pointer font-semibold text-profondo">Tutti i marcatori ({marcatori.length})</summary>
          <div className="scheda mt-2 px-4 py-2">
            <table className="w-full text-sm">
              {testata}
              <tbody>{altri.map((m, i) => riga(m, i, altri))}</tbody>
            </table>
          </div>
        </details>
      ) : null}
      <p className="mt-2 text-[11px] text-grigio">Dalla classifica marcatori della federazione.</p>
    </section>
  );
}

/** La Supercoppa: gara unica tra chi ha vinto il campionato e chi ha vinto la Coppa. */
function SezioneSupercoppa({ d, s }: { d: DatiSport; s: Supercoppa }) {
  const g = s.partita?.gare[0];
  const ultima = s.albo[0];
  return (
    <section aria-labelledby="supercoppa" className="mt-10">
      <h2 id="supercoppa" className="sezione-titolo mb-3">Supercoppa{s.stagione ? ` ${s.stagione}` : ''}</h2>
      <div className="grid gap-4 sm:grid-cols-[minmax(0,22rem)_1fr] sm:items-center">
        {s.partita ? (
          <Carta d={d} a={s.partita} turno="Finale" premio="la Supercoppa" />
        ) : (
          <p className="rounded-lg border border-dashed border-notte/20 px-3 py-4 text-sm text-grigio">
            Non ancora in calendario.{ultima ? ` L'ultima l'ha vinta ${ultima.id ? (d.club.get(ultima.id)?.nome ?? senzaFutsal(ultima.vincitore)) : senzaFutsal(ultima.vincitore)} (${ultima.stagione}).` : ''}
          </p>
        )}
        <p className="text-sm text-grigio">
          Gara unica tra la vincitrice del campionato e quella della Coppa{g?.data && s.partita?.passa ? `, giocata il ${quando(g.data).replace(/, ore .*$/, '')}` : ''}. In parità si va ai rigori.
        </p>
      </div>
    </section>
  );
}

/** /calcio/coppa e /futsal/coppa: il tabellone della Coppa dalla pagina della federazione. */
export async function PaginaCoppa({ sport }: { sport: SportDati }) {
  const [coppa, superc, d] = await Promise.all([coppaFsgc(sport), supercoppaFsgc(sport), datiDi(sport)]);
  const prossime = coppa?.turni.flatMap((t) => t.accoppiamenti.filter((a) => a.prossima).map((a) => ({ t, a, g: a.prossima! }))) ?? [];
  const ordina = (s: string | null) => (s ? s.replace(/^(\d{2})\/(\d{2})\/(\d{4}) (.*)$/, '$3$2$1 $4') : '~');
  prossime.sort((x, y) => ordina(x.g.data).localeCompare(ordina(y.g.data)));
  const prossima = prossime[0];
  const vincitrice = coppa?.vincitrice ? come(d, coppa.vincitrice).nome : null;

  return (
    <>
      <Testata
        sport={sport}
        occhiello={sport === 'calcio' ? 'Calcio' : 'Futsal'}
        titolo="Coppa"
        sotto={`${coppa?.stagione ? `Edizione ${coppa.stagione} · ` : ''}il tabellone: chi passa il turno, chi è eliminato, le prossime gare`}
      />
      <div className="contenitore mt-8">
        {!coppa ? (
          <p className="scheda px-4 py-6 text-center text-grigio">Il tabellone della federazione al momento non risponde. Riprova tra qualche minuto.</p>
        ) : (
          <>
            {vincitrice ? (
              <p className="scheda mb-6 px-4 py-3 text-notte">
                <span className="font-bold">{vincitrice}</span> ha vinto la Coppa{coppa.stagione ? ` ${coppa.stagione}` : ''}.
                {coppa.stagione && coppa.stagione !== stagioneInCorso() ? ' Il tabellone della nuova edizione comparirà qui appena la federazione lo pubblica.' : ''}
              </p>
            ) : prossima ? (
              <p className="scheda mb-6 px-4 py-3 text-sm text-notte">
                <span className="font-bold">Prossima gara</span>: {nomeGara(d, prossima.g)}, {DI_TURNO[prossima.t.nome](prossima.g.fase)}, {quando(prossima.g.data)}
              </p>
            ) : null}

            <div>
              <div className={`grid gap-6 lg:gap-4 ${coppa.turni.length >= 5 ? 'lg:grid-cols-5' : 'lg:grid-cols-4'}`}>
                {coppa.turni.map((t) => (
                  <section key={t.nome} aria-labelledby={`turno-${t.nome}`} className="flex flex-col">
                    <h2 id={`turno-${t.nome}`} className="sezione-titolo mb-3">{t.nome}</h2>
                    <div className="flex flex-1 flex-col justify-around gap-3">
                      {t.colonna.length ? (
                        t.colonna.map((v, i) => (eAmmessa(v) ? <CartaAmmessa key={`a${i}`} d={d} v={v} /> : <Carta key={i} d={d} a={v} turno={t.nome} />))
                      ) : (
                        <p className="rounded-lg border border-dashed border-notte/20 px-3 py-4 text-center text-sm text-grigio">Accoppiamenti non ancora decisi</p>
                      )}
                    </div>
                  </section>
                ))}
              </div>
            </div>

            <p className="mt-6 text-xs text-grigio">
              In grassetto, con ✓, chi passa il turno; in grigio chi è eliminato. Nei turni di andata e ritorno passa chi segna più gol nelle due gare; in parità
              supplementari e rigori, senza la regola dei gol in trasferta. Risultati dal tabellone della federazione.
            </p>

            {coppa.marcatori.length ? <Marcatori d={d} marcatori={coppa.marcatori} stagione={coppa.stagione} /> : null}

            {superc ? <SezioneSupercoppa d={d} s={superc} /> : null}

            <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:max-w-4xl">
              {coppa.albo.length ? <AlboDoro d={d} id="albo" titolo="Albo d'oro della Coppa" albo={coppa.albo} /> : null}
              {superc?.albo.length ? <AlboDoro d={d} id="albo-supercoppa" titolo="Albo d'oro della Supercoppa" albo={superc.albo} /> : null}
            </div>
          </>
        )}
      </div>
    </>
  );
}
