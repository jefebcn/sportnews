import Image from 'next/image';
import { linkFantaTitano } from '@/lib/sport';
import tito from '@/public/fantatitano/tito-saluta.webp';
import titano from '@/public/fantatitano/sfondo-titano.webp';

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
      {/* le Torri dell'app FantaTitano (media/sfondo-titano.jpg), sotto un velo viola perché il testo si legga */}
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-full sm:w-[62%]">
        <Image src={titano} alt="" fill sizes="(min-width: 640px) 700px, 100vw" className="object-cover object-[70%_60%] sm:object-[45%_30%]" />
      </div>
      <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-fantatitano via-fantatitano/90 to-fantatitano/55 sm:from-40% sm:via-fantatitano/70 sm:via-60% sm:to-fantatitano/35" />
      {/* TITO, la mascotte di FantaTitano (media/tito/saluta.webp del repo FantaTitano, non ridisegnato) */}
      <Image
        src={tito}
        alt=""
        aria-hidden
        sizes="(min-width: 640px) 118px, 104px"
        className="pointer-events-none absolute -bottom-3 right-2 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 h-auto w-[104px] drop-shadow-[0_6px_12px_rgba(0,0,0,0.35)] sm:right-8 sm:w-[118px]"
      />
      <div className="relative flex flex-col items-start gap-4 pr-24 sm:flex-row sm:items-center sm:justify-between sm:pr-44">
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
