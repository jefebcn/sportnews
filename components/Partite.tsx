import type { DatiSport } from '@/lib/dati';
import { giocata, type Partita } from '@/lib/dati/modello';
import { giornoEOra } from '@/lib/formato';
import { Squadra } from './Squadra';

const ETICHETTA_STATO = { rinviata: 'Rinviata', sospesa: 'Sospesa', annullata: 'Annullata', tavolino: 'A tavolino' } as const;

export function StatoPartita({ p, adesso = new Date() }: { p: Partita; adesso?: Date }) {
  if (p.stato) {
    return (
      <span className="rounded-sm bg-notte px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">{ETICHETTA_STATO[p.stato]}</span>
    );
  }
  if (giocata(p)) {
    return p.provvisorio ? (
      <span className="text-[10px] font-bold uppercase tracking-wider text-grigio">Provvisorio</span>
    ) : (
      <span className="numero rounded-sm bg-lime px-1.5 py-0.5 text-[11px] uppercase text-notte">Finale</span>
    );
  }
  if (!p.inizio) return <span className="text-[11px] font-semibold uppercase text-grigio">Da definire</span>;
  if (new Date(p.inizio) < adesso) return <span className="text-[11px] font-semibold uppercase text-grigio">In attesa del referto</span>;
  return <span className="text-xs font-semibold text-grigio">{giornoEOra(p.inizio)}</span>;
}

function RigaSquadra({ nome, colore, gol, vince }: { nome: string; colore: string | null | undefined; gol: number | null; vince: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <Squadra nome={nome} colore={colore} grassetto={vince} className="text-[15px]" />
      <span className={`numero w-6 text-right text-xl ${vince ? 'text-notte' : 'text-notte/60'}`}>{gol ?? ''}</span>
    </div>
  );
}

/** Una partita: stato a sinistra, le due squadre una sotto l'altra con i gol (si legge bene anche sul telefono). */
export function RigaPartita({ d, p, adesso }: { d: DatiSport; p: Partita; adesso?: Date }) {
  const c = d.club.get(p.casa);
  const o = d.club.get(p.ospite);
  const fatta = giocata(p);
  return (
    <li className="grid grid-cols-[96px_1fr] items-center gap-3 py-3 sm:grid-cols-[120px_1fr]">
      <div className="flex flex-col items-start gap-1">
        <StatoPartita p={p} adesso={adesso} />
        {p.nota ? <span className="line-clamp-2 text-[11px] leading-snug text-grigio">{p.nota}</span> : null}
        {p.luogo && !p.stato ? <span className="line-clamp-1 text-[11px] text-grigio">{p.luogo.replace(/^Stadio di /, '')}</span> : null}
      </div>
      <div className="min-w-0 space-y-1">
        <RigaSquadra nome={c?.nome ?? p.casa} colore={c?.colore} gol={p.golCasa} vince={fatta && (p.golCasa as number) > (p.golOspite as number)} />
        <RigaSquadra nome={o?.nome ?? p.ospite} colore={o?.colore} gol={p.golOspite} vince={fatta && (p.golOspite as number) > (p.golCasa as number)} />
      </div>
    </li>
  );
}

export function ListaPartite({ d, partite, adesso }: { d: DatiSport; partite: Partita[]; adesso?: Date }) {
  return (
    <ul className="divide-y divide-notte/10">
      {partite.map((p) => (
        <RigaPartita key={`${p.giornata}-${p.casa}-${p.ospite}`} d={d} p={p} adesso={adesso} />
      ))}
    </ul>
  );
}

