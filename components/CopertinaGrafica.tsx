import Image from 'next/image';
import { SPORT, type Sport } from '@/lib/sport';

/**
 * La copertina degli articoli senza foto: un'illustrazione per sport in public/copertine/<sport>.jpg,
 * 1600×893, scelte dalla redazione (Andrea, 07/12). Le stesse servono per le grafiche Instagram senza foto.
 * Nessuna foto di ripiego: meglio una grafica dichiarata che una foto che non c'entra.
 */
const LIME = '#C8FF2E'; // il lime è riservato a live, finale e MVP: qui non si usa
export const coloreCopertina = (sport: Sport) => (SPORT[sport].colore === LIME ? '#2EA8FF' : SPORT[sport].colore);

/** Il percorso della copertina di uno sport (le copertine ci sono per tutti gli sport di lib/sport.ts). */
export const copertina = (sport: Sport | undefined) => `/copertine/${sport && sport in SPORT ? sport : 'altro'}.jpg`;

export function CopertinaGrafica({
  sport,
  rapporto = 'aspect-[16/9]',
  variante = 'scheda',
}: {
  sport?: Sport;
  rapporto?: string;
  /** grande: il titolo ci va sopra · scheda: apertura delle schede · piccola: miniatura degli elenchi */
  variante?: 'grande' | 'scheda' | 'piccola';
}) {
  const sizes = variante === 'grande' ? '(min-width: 1024px) 66vw, 100vw' : variante === 'scheda' ? '(min-width: 1024px) 33vw, 100vw' : '160px';
  return (
    <div aria-hidden className={`relative overflow-hidden rounded-[inherit] bg-notte ${rapporto}`}>
      {/* l'illustrazione sta a destra: nei tagli più stretti si tiene quella parte */}
      <Image src={copertina(sport)} alt="" fill sizes={sizes} priority={variante === 'grande'} className="object-cover object-[100%_40%]" />
      {variante === 'grande' ? <span className="absolute inset-0 bg-gradient-to-t from-notte via-notte/60 to-transparent" /> : null}
    </div>
  );
}
