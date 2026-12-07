import Link from 'next/link';
import type { DatiSport } from '@/lib/dati';
import type { EsitoForma as Esito, RigaClassifica } from '@/lib/dati/modello';
import { Squadra } from './Squadra';
import { hrefSquadra } from '@/lib/indirizzi';

const COLORE_ESITO: Record<Esito, string> = { V: 'bg-[#1F9D55] text-white', N: 'bg-[#B8C2D6] text-notte', P: 'bg-[#D64545] text-white' };
const NOME_ESITO: Record<Esito, string> = { V: 'vittoria', N: 'pareggio', P: 'sconfitta' };

export function Forma({ forma }: { forma: Esito[] }) {
  return (
    <span className="inline-flex gap-1" aria-label={`Ultime partite: ${forma.map((e) => NOME_ESITO[e]).join(', ')}`}>
      {forma.map((e, i) => (
        <span key={i} aria-hidden className={`numero inline-flex h-5 w-5 items-center justify-center rounded-sm text-[11px] ${COLORE_ESITO[e]}`}>
          {e}
        </span>
      ))}
    </span>
  );
}

/** Forma in piccolo per il telefono: cinque quadratini colorati, dalla più vecchia alla più recente. */
export function FormaMini({ forma }: { forma: Esito[] }) {
  return (
    <span className="inline-flex gap-[2px]" aria-label={`Ultime partite: ${forma.map((e) => NOME_ESITO[e]).join(', ')}`}>
      {forma.map((e, i) => (
        <span key={i} aria-hidden className={`h-2.5 w-2 rounded-[2px] ${COLORE_ESITO[e].split(' ')[0]}`} />
      ))}
    </span>
  );
}

/**
 * Tabella della classifica. `compatta` mostra solo posizione, squadra, giocate e punti
 * (homepage); la completa aggiunge V N P, gol, differenza e forma, con le colonne
 * secondarie nascoste sul telefono.
 */
export function TabellaClassifica({ d, righe, compatta = false }: { d: DatiSport; righe: RigaClassifica[]; compatta?: boolean }) {
  const th = 'px-1.5 py-2 text-center text-[11px] font-bold uppercase tracking-wider text-grigio';
  const td = 'px-1.5 py-2 text-center tabular-nums';
  return (
    <table className="w-full border-collapse text-sm">
      <thead>
        <tr className="border-b border-notte/15">
          <th scope="col" className={`${th} w-8`}>#</th>
          <th scope="col" className={`${th} w-full text-left sm:w-auto sm:min-w-36`}>Squadra</th>
          {/* da telefono la tabella completa lascia il posto alla forma: le giocate sono uguali per quasi tutte */}
          <th scope="col" className={`${th} ${compatta ? '' : 'hidden sm:table-cell'}`} title="Partite giocate">G</th>
          {!compatta && (
            <>
              <th scope="col" className={`${th} hidden sm:table-cell`} title="Vinte">V</th>
              <th scope="col" className={`${th} hidden sm:table-cell`} title="Pareggiate">N</th>
              <th scope="col" className={`${th} hidden sm:table-cell`} title="Perse">P</th>
              <th scope="col" className={`${th} hidden md:table-cell`} title="Gol fatti e subiti">Gol</th>
              <th scope="col" className={th} title="Differenza reti">DR</th>
            </>
          )}
          <th scope="col" className={th} title="Punti">Pt</th>
          {!compatta && <th scope="col" className={`${th} lg:hidden`} title="Ultime cinque partite">Forma</th>}
          {!compatta && <th scope="col" className={`${th} hidden lg:table-cell`}>Forma</th>}
        </tr>
      </thead>
      <tbody>
        {righe.map((r, i) => {
          const c = d.club.get(r.club);
          return (
            <tr key={r.club} className="border-b border-notte/5 last:border-0">
              <td className={`${td} numero text-base text-notte/70`}>{i + 1}</td>
              <td className="max-w-0 px-1.5 py-2 text-left [&_*]:[overflow-wrap:break-word]">
                <Link href={hrefSquadra(d.sport, r.club)} className="flex w-full text-notte no-underline hover:text-profondo hover:underline">
                  <Squadra nome={c?.nome ?? r.club} colore={c?.colore} className="w-full" />
                </Link>
              </td>
              <td className={`${td} ${compatta ? '' : 'hidden sm:table-cell'}`}>{r.giocate}</td>
              {!compatta && (
                <>
                  <td className={`${td} hidden sm:table-cell`}>{r.vinte}</td>
                  <td className={`${td} hidden sm:table-cell`}>{r.pari}</td>
                  <td className={`${td} hidden sm:table-cell`}>{r.perse}</td>
                  <td className={`${td} hidden md:table-cell`}>{r.golFatti}-{r.golSubiti}</td>
                  <td className={td}>{r.diff > 0 ? `+${r.diff}` : r.diff}</td>
                </>
              )}
              <td className={`${td} numero text-lg text-notte`}>{r.punti}</td>
              {!compatta && (
                <td className={`${td} lg:hidden`}>
                  <FormaMini forma={r.forma} />
                </td>
              )}
              {!compatta && (
                <td className={`${td} hidden lg:table-cell`}>
                  <Forma forma={r.forma} />
                </td>
              )}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/** La nota sotto la classifica: dice da dove viene l'ordine a parità di punti. */
export function notaClassifica(d: Pick<DatiSport, 'ordineUfficiale' | 'partite'>): string {
  const ordine = d.ordineUfficiale
    ? 'Ordine e punti coincidono con la classifica ufficiale della federazione.'
    : 'A pari punti si guardano differenza reti e gol fatti.';
  const tavolino = d.partite.some((p) => p.stato === 'tavolino') ? ' Le partite decise a tavolino contano con il risultato assegnato.' : '';
  return `${ordine}${tavolino} Risultati dai referti ufficiali.`;
}

/** Scheda con la classifica in forma breve, accanto alle notizie (homepage). */
export function ClassificaBreve({
  d,
  righe,
  link = '/calcio/classifica',
  titolo = 'Classifica',
}: {
  d: DatiSport;
  righe: RigaClassifica[];
  link?: string;
  titolo?: string;
}) {
  return (
    <div className="scheda self-start px-3 py-3 sm:px-4">
      <div className="flex items-center justify-between px-1.5 pb-1">
        <p className="titolo text-xl text-notte">{titolo}</p>
        <Link href={link} className="link-sezione">Completa</Link>
      </div>
      <TabellaClassifica d={d} righe={righe} compatta />
      <p className="mt-2 px-1.5 text-[11px] text-grigio">{notaClassifica(d)}</p>
    </div>
  );
}
