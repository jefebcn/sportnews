'use client';

import { chiaveLive } from '@/lib/dati/live';
import { useLive } from './useLive';

/**
 * Il centro di una riga del tabellone per una partita di oggi senza referto: durante la gara
 * il punteggio in diretta con la scritta «Live», altrimenti quello che ha disegnato il server.
 */
export function CentroLive({
  sport,
  casa,
  ospite,
  inizio,
  children,
}: {
  sport: 'calcio' | 'futsal';
  casa: string;
  ospite: string;
  inizio: string;
  children: React.ReactNode;
}) {
  const t = Date.parse(inizio);
  const ora = Date.now();
  const l = useLive(ora > t - 10 * 60_000 && ora < t + 3 * 3600_000).get(chiaveLive({ sport, casa, ospite }));
  if (!l || l.stato !== 'live' || l.gc === null || l.go === null) return <>{children}</>;
  return (
    <span className="flex flex-col items-center leading-tight">
      <span className="numero text-lg text-notte">
        {l.gc}
        <span className="px-1 text-notte/40">-</span>
        {l.go}
      </span>
      <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-notte">
        <span aria-hidden className="punto-live !h-1.5 !w-1.5 ring-1 ring-notte/30" />
        Live
      </span>
    </span>
  );
}
