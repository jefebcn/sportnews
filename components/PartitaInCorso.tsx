'use client';

import { chiaveLive, type Tempo } from '@/lib/dati/live';
import { RigaSquadra } from './RigaSquadra';
import { useLive } from './useLive';

const NOME_TEMPO: Record<Exclude<Tempo, 'FINE'>, string> = { '1T': '1° tempo', INT: 'Intervallo', '2T': '2° tempo' };

type Lato = { nome: string; colore: string | null | undefined };

/**
 * Una partita di oggi senza referto: finché si gioca mostra punteggio e stato in diretta.
 * Prima e dopo (o se la diretta non risponde) resta quello che ha disegnato il server (children).
 */
export function PartitaInCorso({
  sport,
  casa,
  ospite,
  inizio,
  lati,
  children,
}: {
  sport: 'calcio' | 'futsal';
  casa: string;
  ospite: string;
  inizio: string;
  lati: [Lato, Lato];
  children: React.ReactNode;
}) {
  const t = Date.parse(inizio);
  const ora = Date.now();
  const nellaFinestra = ora > t - 10 * 60_000 && ora < t + 3 * 3600_000;
  const l = useLive(nellaFinestra).get(chiaveLive({ sport, casa, ospite }));
  if (!l || l.stato === 'scheduled' || l.gc === null || l.go === null) return <>{children}</>;
  const finita = l.stato === 'finished';
  const tempo = l.minuto ?? (l.tempo && l.tempo !== 'FINE' ? NOME_TEMPO[l.tempo] : null);
  return (
    <>
      <div className="flex flex-col items-start gap-1">
        {finita ? (
          <span className="numero rounded-sm bg-lime px-1.5 py-0.5 text-[11px] uppercase text-notte">Finale</span>
        ) : (
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="punto-live" />
            <span className="numero rounded-sm bg-lime px-1.5 py-0.5 text-[11px] uppercase text-notte">Live</span>
          </span>
        )}
        {!finita && tempo ? <span className="text-[11px] font-semibold text-grigio">{tempo}</span> : null}
        {finita ? <span className="text-[11px] text-grigio">In attesa del referto</span> : null}
      </div>
      <div className="min-w-0 space-y-1">
        <RigaSquadra nome={lati[0].nome} colore={lati[0].colore} gol={l.gc} vince={l.gc > l.go} />
        <RigaSquadra nome={lati[1].nome} colore={lati[1].colore} gol={l.go} vince={l.go > l.gc} />
      </div>
    </>
  );
}
