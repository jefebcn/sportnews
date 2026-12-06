import Link from 'next/link';
import { datiDi } from '@/lib/dati';
import { golDellaPartita, giocata } from '@/lib/dati/modello';
import { giornoEOra } from '@/lib/formato';
import { Squadra } from './Squadra';
import { StatoPartita } from './Partite';

/** Il box della partita collegata a un articolo: risultato e marcatori dai referti ufficiali. */
export async function BoxPartita({ rif }: { rif: string }) {
  const [sport, g, casa, ospite] = rif.split(':') as ['calcio' | 'futsal', string, string, string];
  const d = await datiDi(sport);
  const p = d.partite.find((x) => x.giornata === Number(g) && x.casa === casa && x.ospite === ospite);
  if (!p) return null;
  const r = d.referti.get(`${p.giornata}:${p.casa}:${p.ospite}`);
  const club = (id: string) => d.giocatori.get(id)?.club;
  const gol = r ? golDellaPartita(r, club) : [];
  const nome = (id: string) => d.giocatori.get(id)?.breve ?? null;
  const c = d.club.get(p.casa);
  const o = d.club.get(p.ospite);

  return (
    <aside className="scheda my-8 overflow-hidden" aria-label="La partita">
      <div className="flex items-center justify-between bg-notte px-4 py-2 text-xs font-bold uppercase tracking-wider text-white/80">
        <span>{sport === 'calcio' ? 'Campionato del Titano' : 'Futsal'} · {p.giornata}ª giornata</span>
        <StatoPartita p={p} />
      </div>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 py-5">
        <Squadra nome={c?.nome ?? p.casa} colore={c?.colore} grassetto className="justify-self-end text-base" />
        <span className="numero text-4xl text-notte">{giocata(p) ? `${p.golCasa} - ${p.golOspite}` : '-'}</span>
        <Squadra nome={o?.nome ?? p.ospite} colore={o?.colore} grassetto className="text-base" />
      </div>
      {p.nota ? <p className="-mt-2 px-4 pb-3 text-center text-xs text-grigio">{p.nota}</p> : null}
      {gol.length ? (
        <ul className="grid grid-cols-2 gap-x-6 border-t border-notte/10 px-4 py-3 text-sm">
          <li className="space-y-1 text-right">
            {gol.filter((x) => x.perCasa).map((x, i) => (
              <p key={i}>{nome(x.giocatore) ?? 'gol'}{x.autogol ? ' (aut.)' : ''} <span className="numero text-grigio">{x.minuto}&apos;</span></p>
            ))}
          </li>
          <li className="space-y-1">
            {gol.filter((x) => !x.perCasa).map((x, i) => (
              <p key={i}><span className="numero text-grigio">{x.minuto}&apos;</span> {nome(x.giocatore) ?? 'gol'}{x.autogol ? ' (aut.)' : ''}</p>
            ))}
          </li>
        </ul>
      ) : null}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-notte/10 px-4 py-2.5 text-xs text-grigio">
        <span>{p.inizio ? giornoEOra(p.inizio) : 'Data da definire'}{p.luogo ? ` · ${p.luogo}` : ''}{r?.arbitro ? ` · Arbitro: ${r.arbitro}` : ''}</span>
        <Link href={`/${sport}/risultati/${p.giornata}`} className="link-sezione">Tutta la giornata</Link>
      </div>
    </aside>
  );
}
