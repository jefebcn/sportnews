'use client';

import { useLive } from './useLive';
import { chiaveLive } from '@/lib/dati/live';

/**
 * Linguetta verticale sul bordo destro della home: porta alla giornata di calcio in corso.
 * Da computer scorre al riquadro della giornata; da telefono apre la pagina dei risultati.
 * Scrive «Live» quando una partita di calcio di oggi è in diretta, altrimenti «Giornata N».
 * I dati live arrivano da /api/live solo nei giorni con partite di calcio.
 */
export function LinguettaGiornata({ giornata, oggi }: { giornata: number; oggi: { casa: string; ospite: string; finita: boolean }[] }) {
  const aperte = oggi.filter((p) => !p.finita);
  const live = useLive(aperte.length > 0);
  const inDiretta = aperte.some((p) => live.get(chiaveLive({ sport: 'calcio', ...p }))?.stato === 'live');

  return (
    <a
      href={`/calcio/risultati/${giornata}`}
      onClick={(e) => {
        const el = document.getElementById('giornata-calcio');
        // da telefono il riquadro della giornata non c'è: si apre la pagina dei risultati
        if (!el || !el.offsetParent) return;
        e.preventDefault();
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }}
      aria-label={inDiretta ? 'Partite di calcio in diretta' : `Campionato del Titano, ${giornata}ª giornata`}
      className="fixed right-0 top-1/2 z-40 flex -translate-y-1/2 items-center gap-2 rounded-l-lg border border-r-0 border-white/15 bg-notte-2/95 px-2 py-3 text-white no-underline shadow-[0_4px_18px_rgba(10,20,48,0.35)] backdrop-blur transition-colors hover:bg-notte-3 [writing-mode:vertical-rl]"
    >
      {inDiretta ? (
        <>
          <span aria-hidden className="punto-live" />
          <span className="numero text-[13px] uppercase tracking-wider text-lime">Live</span>
        </>
      ) : (
        <>
          <span aria-hidden className="h-2 w-2 rounded-full bg-[#2EA8FF]" />
          <span className="numero text-[13px] uppercase tracking-wider">Giornata {giornata}</span>
        </>
      )}
    </a>
  );
}
