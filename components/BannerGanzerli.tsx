import Image from 'next/image';
import logo from '@/public/sponsor/fisioterapia-ganzerli.png';

/**
 * Banner dello sponsor Fisioterapia Ganzerli (Borgo Maggiore). Colori e logo dal loro sito
 * (fisioterapiaganzerli.com): azzurro chiaro della testata, verde dei pulsanti. Logo usato con il
 * consenso dello sponsor, non ridisegnato. Il link è «sponsored», come si fa per la pubblicità.
 */
export const GANZERLI_URL = 'https://www.fisioterapiaganzerli.com/';

export function BannerGanzerli() {
  return (
    <a
      href={GANZERLI_URL}
      target="_blank"
      rel="sponsored noopener"
      className="group relative block overflow-hidden rounded-lg border border-[#68CF28]/30 bg-[#E7F6F8] px-6 py-7 text-[#2F3B3B] no-underline sm:px-10"
    >
      <div aria-hidden className="absolute -right-12 -top-16 h-56 w-56 rounded-full bg-[#68CF28]/10" />
      <div aria-hidden className="absolute -bottom-24 -left-16 h-48 w-48 rounded-full bg-white/60" />
      <span className="absolute right-3 top-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#2F3B3B]/55">Sponsor</span>
      <div className="relative flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
          <Image src={logo} alt="Fisioterapia Ganzerli" sizes="220px" className="h-auto w-[200px] shrink-0 sm:w-[220px]" />
          <div>
            <p className="titolo text-2xl text-[#22914A] sm:text-3xl">Fisioterapia, osteopatia e massaggi</p>
            <p className="mt-1 max-w-xl text-sm text-[#2F3B3B]/85">
              A Borgo Maggiore: tecarterapia, laser, onde d'urto e le altre terapie per tornare in campo dopo un infortunio.
            </p>
          </div>
        </div>
        <span className="titolo shrink-0 rounded-md bg-[#68CF28] px-5 py-3 text-xl text-white transition group-hover:bg-[#5AB922]">
          Prenota la tua visita
        </span>
      </div>
    </a>
  );
}
