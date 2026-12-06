import Image from 'next/image';
import { linkFantaTitano } from '@/lib/sport';
import tito from '@/public/fantatitano/tito-saluta.webp';

/** L'unico punto del sito in cui entra il viola. */
export function BoxFantaTitano({
  titolo = 'Schiera la tua squadra per la prossima giornata',
  pagina,
}: {
  titolo?: string;
  /** dove sta il box (home, articolo, calcio…): finisce nel link per contare da dove arrivano i giocatori */
  pagina: string;
}) {
  return (
    <aside className="relative overflow-hidden rounded-lg bg-fantatitano px-6 py-8 text-white sm:px-10">
      <div aria-hidden className="absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/10" />
      <div aria-hidden className="absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-white/5" />
      {/* TITO, la mascotte di FantaTitano (media/tito/saluta.webp del repo FantaTitano, non ridisegnato) */}
      <Image
        src={tito}
        alt=""
        aria-hidden
        sizes="(min-width: 640px) 118px, 104px"
        className="pointer-events-none absolute -bottom-3 right-2 h-auto w-[104px] drop-shadow-[0_6px_12px_rgba(0,0,0,0.35)] sm:right-6 sm:w-[118px]"
      />
      <div className="relative flex flex-col items-start gap-4 pr-24 sm:flex-row sm:items-center sm:justify-between sm:pr-36">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/75">Gioca su FantaTitano</p>
          <p className="titolo mt-1 text-3xl sm:text-4xl">{titolo}</p>
          <p className="mt-2 max-w-xl text-sm text-white/85">Il fantacalcio gratuito del campionato del Titano, con i voti dai referti ufficiali.</p>
        </div>
        <a
          href={linkFantaTitano(pagina)}
          className="titolo shrink-0 rounded-md bg-white px-5 py-3 text-xl text-fantatitano no-underline transition hover:bg-white/90"
        >
          Gioca su FantaTitano
        </a>
      </div>
    </aside>
  );
}
