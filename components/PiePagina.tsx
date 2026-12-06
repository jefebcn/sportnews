import Image from 'next/image';
import Link from 'next/link';
import { FANTATITANO_URL, MENU } from '@/lib/sport';

export function PiePagina() {
  return (
    <footer className="mt-16 bg-notte text-white/80">
      <div className="contenitore grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Image src="/brand/logo-scuro.webp" alt="Titan Pulse" width={480} height={151} className="h-12 w-auto" />
          <p className="mt-4 max-w-sm text-sm leading-relaxed">
            Notizie, risultati e classifiche dello sport di San Marino. Risultati e statistiche dai referti ufficiali.
          </p>
          <p className="mt-5 text-sm font-semibold text-white">
            Un progetto della famiglia{' '}
            <a href={FANTATITANO_URL} className="text-white underline underline-offset-2 hover:text-brand">
              FantaTitano
            </a>
          </p>
        </div>

        <nav aria-label="Sezioni del sito">
          <p className="titolo text-lg text-white">Sezioni</p>
          <ul className="mt-3 space-y-2 text-sm">
            {MENU.map((v) => (
              <li key={v.href}>
                <Link href={v.href} className="text-white/80 no-underline hover:text-brand">
                  {v.nome}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="titolo text-lg text-white">La testata</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/info#chi-siamo" className="text-white/80 no-underline hover:text-brand">Chi siamo</Link></li>
            <li><Link href="/info#contatti" className="text-white/80 no-underline hover:text-brand">Contatti</Link></li>
            <li><Link href="/info#note-legali" className="text-white/80 no-underline hover:text-brand">Note legali</Link></li>
            <li><Link href="/info#foto" className="text-white/80 no-underline hover:text-brand">Crediti foto</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="contenitore flex flex-col gap-2 py-5 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-semibold text-white/80">Testata indipendente, non affiliata alla FSGC</p>
          <p>Foto: © FSGC / nome del fotografo, indicato su ogni immagine · © {new Date().getFullYear()} Titan Pulse</p>
        </div>
      </div>
    </footer>
  );
}
