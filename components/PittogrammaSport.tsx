import type { Sport } from '@/lib/sport';

/**
 * Pittogrammi degli sport, a tratto, disegnati per Titan Pulse (nessun logo o stemma di terzi).
 * viewBox 0 0 100 100, tratto di colore corrente: il colore e lo spessore li decide chi li usa.
 */
const PALLONE = (
  <>
    <circle cx="50" cy="50" r="40" />
    <path d="M50 30 l13 9.5 -5 15.5 h-16 l-5 -15.5 z" />
    <path d="M50 30 V10 M63 39.5 l19 -6 M58 55 l12 16 M42 55 l-12 16 M37 39.5 l-19 -6" />
  </>
);

const DISEGNI: Record<Sport, React.ReactNode> = {
  calcio: PALLONE,
  futsal: PALLONE,
  basket: (
    <>
      <circle cx="50" cy="50" r="40" />
      <path d="M10 50 H90 M50 10 V90" />
      <path d="M22 21 C36 36 36 64 22 79 M78 21 C64 36 64 64 78 79" />
    </>
  ),
  pallavolo: (
    <>
      <circle cx="50" cy="50" r="40" />
      <path d="M50 10 C42 30 44 46 50 50 C62 56 78 56 88 44" />
      <path d="M50 50 C44 62 30 72 16 70" />
      <path d="M33 14 C28 30 31 44 40 54 M86 64 C70 72 56 70 50 50" />
    </>
  ),
  baseball: (
    <>
      <circle cx="50" cy="50" r="40" />
      <path d="M24 20 C36 34 36 66 24 80 M76 20 C64 34 64 66 76 80" />
      <path d="M27 30 l6 -3 M31 40 l6 -2 M32 50 h6 M31 60 l6 2 M27 70 l6 3 M73 30 l-6 -3 M69 40 l-6 -2 M68 50 h-6 M69 60 l-6 2 M73 70 l-6 3" />
    </>
  ),
  tennis: (
    <>
      <circle cx="50" cy="50" r="40" />
      <path d="M14 32 C34 38 40 62 26 84 M86 68 C66 62 60 38 74 16" />
    </>
  ),
  ciclismo: (
    <>
      <circle cx="24" cy="66" r="18" />
      <circle cx="76" cy="66" r="18" />
      <path d="M24 66 L40 38 H66 L76 66 M40 38 L52 66 L66 38 M52 66 H24 M36 30 H46 M62 30 l4 8 M60 28 h10" />
    </>
  ),
  motori: (
    <>
      <circle cx="50" cy="50" r="40" />
      <circle cx="50" cy="50" r="12" />
      <path d="M50 10 V38 M15 70 L39 56 M85 70 L61 56" />
    </>
  ),
  nuoto: (
    <>
      <circle cx="68" cy="26" r="8" />
      <path d="M18 48 L40 36 L58 46 L74 40" />
      <path d="M6 66 c8 -6 16 -6 24 0 s16 6 24 0 s16 -6 24 0 s16 6 22 0 M6 82 c8 -6 16 -6 24 0 s16 6 24 0 s16 -6 24 0 s16 6 22 0" />
    </>
  ),
  atletica: (
    <>
      <path d="M8 88 C8 40 40 12 92 12 M22 88 C22 48 48 26 92 26 M36 88 C36 56 56 40 92 40 M50 88 C50 64 66 54 92 54" />
      <path d="M70 70 h22 M70 80 h22" />
    </>
  ),
  tiro: (
    <>
      <circle cx="50" cy="50" r="40" />
      <circle cx="50" cy="50" r="27" />
      <circle cx="50" cy="50" r="14" />
      <circle cx="50" cy="50" r="3" />
      <path d="M50 2 V18 M50 82 V98 M2 50 H18 M82 50 H98" />
    </>
  ),
  altro: (
    <>
      {/* le tre torri del Titano, stilizzate */}
      <path d="M8 88 C24 72 30 60 40 58 C52 56 60 48 70 44 C80 40 86 34 92 30" />
      <path d="M24 72 V56 h8 v10 M46 57 V36 h10 v14 M74 43 V26 h8 v12" />
      <path d="M28 56 v-6 M51 36 v-8 M78 26 v-7" />
    </>
  ),
};

export function PittogrammaSport({ sport, className, spessore = 2.2, lato }: { sport: Sport; className?: string; spessore?: number; lato?: number }) {
  return (
    <svg viewBox="0 0 100 100" width={lato} height={lato} fill="none" stroke="currentColor" strokeWidth={spessore} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      {DISEGNI[sport] ?? DISEGNI.altro}
    </svg>
  );
}
