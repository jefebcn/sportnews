import Link from 'next/link';
import { datiDi } from '@/lib/dati';
import { hrefPartita } from '@/lib/indirizzi';
import { giocata, type Partita } from '@/lib/dati/modello';
import { StatoPartita } from './Partite';
import { nomeSquadra } from './Squadra';

const COLONNE: Record<number, string> = { 1: '', 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-3' };

type Rif = { sport: 'calcio' | 'futsal'; g: number; casa: string; ospite: string };
const leggi = (rif: string): Rif => {
  const [sport, g, casa, ospite] = rif.split(':');
  return { sport: sport as Rif['sport'], g: Number(g), casa, ospite };
};

/**
 * I risultati in apertura di un articolo senza foto: uno o più punteggi grandi, dai referti
 * ufficiali. Prende il posto della foto, mai una foto a caso.
 */
export async function RisultatiArticolo({ rif }: { rif: string[] }) {
  const voci = (
    await Promise.all(
      rif.map(async (r) => {
        const x = leggi(r);
        const d = await datiDi(x.sport);
        const p = d.partite.find((q) => q.giornata === x.g && q.casa === x.casa && q.ospite === x.ospite);
        return p ? { x, p, c: d.club.get(p.casa), o: d.club.get(p.ospite) } : null;
      }),
    )
  ).filter((v) => v !== null);
  if (!voci.length) return null;
  const vince = (p: Partita, casa: boolean) => giocata(p) && (casa ? p.golCasa! > p.golOspite! : p.golOspite! > p.golCasa!);

  return (
    <div className={`grid gap-px overflow-hidden rounded-lg bg-white/10 ${COLONNE[Math.min(voci.length, 3)]}`}>
      {voci.map(({ x, p, c, o }) => (
        <Link
          key={`${x.g}-${p.casa}-${p.ospite}`}
          href={hrefPartita(x.sport, p.giornata, p.casa, p.ospite)}
          className="group flex flex-col gap-1.5 bg-notte-2 px-4 py-3 text-white no-underline hover:bg-notte-3 sm:gap-3 sm:px-5 sm:py-4"
        >
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-white/60">
            <span>{p.giornata}ª giornata</span>
            <StatoPartita p={p} />
          </div>
          {[
            { club: c, id: p.casa, gol: p.golCasa, v: vince(p, true) },
            { club: o, id: p.ospite, gol: p.golOspite, v: vince(p, false) },
          ].map((s) => (
            <div key={s.id} className="flex items-center justify-between gap-3">
              <span className={`flex min-w-0 items-center gap-2.5 text-base sm:text-lg ${s.v ? 'font-bold text-white' : 'text-white/75'}`}>
                <span aria-hidden className="h-3 w-3 shrink-0 rounded-full ring-1 ring-white/30" style={{ backgroundColor: s.club?.colore ?? '#5b6b85' }} />
                <span className="min-w-0 leading-tight [overflow-wrap:anywhere]">{nomeSquadra(s.club?.nome ?? s.id)}</span>
              </span>
              <span className={`numero text-3xl leading-none sm:text-4xl ${s.v ? 'text-white' : 'text-white/60'}`}>{s.gol ?? '-'}</span>
            </div>
          ))}
        </Link>
      ))}
    </div>
  );
}
