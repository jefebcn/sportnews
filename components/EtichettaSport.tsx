import Link from 'next/link';
import { SPORT, type Sport } from '@/lib/sport';

/** Etichetta dello sport con il pallino colorato. */
export function EtichettaSport({ sport, chiaro = false, link = false }: { sport: Sport; chiaro?: boolean; link?: boolean }) {
  const s = SPORT[sport];
  const classi = `inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider ${chiaro ? 'text-white/85' : 'text-grigio'}`;
  const contenuto = (
    <>
      <span aria-hidden className="h-2 w-2 rounded-full" style={{ backgroundColor: s.colore }} />
      {s.nome}
    </>
  );
  if (!link) return <span className={classi}>{contenuto}</span>;
  const href = sport === 'calcio' || sport === 'futsal' ? `/${sport}` : `/altri-sport/${sport}`;
  return (
    <Link href={href} className={`${classi} no-underline hover:underline`}>
      {contenuto}
    </Link>
  );
}
