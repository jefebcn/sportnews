import { Squadra } from './Squadra';

/** Una squadra con i suoi gol, nelle liste dei risultati. */
export function RigaSquadra({ nome, colore, gol, vince }: { nome: string; colore: string | null | undefined; gol: number | null; vince: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <Squadra nome={nome} colore={colore} grassetto={vince} className="text-[15px]" />
      <span className={`numero w-6 text-right text-xl ${vince ? 'text-notte' : 'text-notte/60'}`}>{gol ?? ''}</span>
    </div>
  );
}
