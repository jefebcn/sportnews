import { SPORT, type Sport } from '@/lib/sport';
import { PittogrammaSport } from './PittogrammaSport';

/**
 * La copertina grafica degli articoli senza foto: fondo notte, il «battito» di Titan Pulse e il pittogramma
 * dello sport. Nessuna foto di ripiego: meglio una grafica dichiarata che una foto che non c'entra.
 */
const LIME = '#C8FF2E'; // il lime è riservato a live, finale e MVP: qui non si usa
export const coloreCopertina = (sport: Sport) => (SPORT[sport].colore === LIME ? '#2EA8FF' : SPORT[sport].colore);

/** Il tracciato del battito, largo 400 e alto 100. */
export const BATTITO = 'M0 60 H150 L162 60 L172 30 L184 86 L196 14 L208 72 L218 60 H400';

export function CopertinaGrafica({
  sport = 'altro',
  rapporto = 'aspect-[16/9]',
  variante = 'scheda',
}: {
  sport?: Sport;
  rapporto?: string;
  /** grande: il titolo ci va sopra · scheda: con il nome dello sport · piccola: miniatura degli elenchi */
  variante?: 'grande' | 'scheda' | 'piccola';
}) {
  const colore = coloreCopertina(sport);
  const piccola = variante === 'piccola';
  return (
    <div
      aria-hidden
      className={`relative overflow-hidden rounded-[inherit] bg-[radial-gradient(120%_90%_at_85%_10%,#1c2b57_0%,#0a1430_62%)] ${rapporto}`}
    >
      {/* il battito */}
      <svg viewBox="0 0 400 100" preserveAspectRatio="none" className={`absolute inset-x-0 ${piccola ? 'top-[66%] h-[22%]' : 'top-[30%] h-[36%]'} w-full`}>
        <path d={BATTITO} fill="none" stroke="#2EA8FF" strokeOpacity={piccola ? 0.45 : 0.35} strokeWidth={piccola ? 2 : 2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      </svg>
      {/* il pittogramma dello sport */}
      <PittogrammaSport
        sport={sport}
        spessore={piccola ? 3 : 1.6}
        className={
          piccola
            ? 'absolute left-1/2 top-[40%] h-[50%] -translate-x-1/2 -translate-y-1/2 text-white/80'
            : 'absolute -right-[6%] top-1/2 h-[125%] -translate-y-1/2 rotate-[-8deg] text-white/[0.09]'
        }
      />
      {/* la striscia del colore dello sport */}
      <span className={`absolute bottom-0 left-0 ${piccola ? 'h-1 w-full' : 'h-1.5 w-1/3'}`} style={{ backgroundColor: colore }} />
      {variante === 'scheda' ? (
        <span className="titolo absolute bottom-4 left-4 text-2xl text-white/90 sm:text-3xl">{SPORT[sport].nome}</span>
      ) : null}
    </div>
  );
}
