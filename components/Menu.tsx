'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { MENU } from '@/lib/sport';

const attivo = (path: string, href: string) => path === href || path.startsWith(`${href}/`);

/** Menu a sei voci: in riga da tablet in su, a tendina sul telefono. */
export function Menu() {
  const path = usePathname();
  const tendina = useRef<HTMLDetailsElement>(null);

  // cambiando pagina la tendina si chiude
  useEffect(() => {
    if (tendina.current) tendina.current.open = false;
  }, [path]);

  return (
    <>
      <nav aria-label="Sezioni" className="hidden md:block">
        <ul className="flex items-center gap-1">
          {MENU.map((v) => (
            <li key={v.href}>
              <Link
                href={v.href}
                aria-current={attivo(path, v.href) ? 'page' : undefined}
                className={`titolo block rounded px-3 py-2 text-lg no-underline transition ${
                  attivo(path, v.href) ? 'text-brand' : 'text-white hover:text-brand'
                }`}
              >
                {v.nome}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <details ref={tendina} className="group md:hidden">
        <summary
          aria-label="Apri il menu"
          className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded text-white [&::-webkit-details-marker]:hidden"
        >
          <span aria-hidden className="relative block h-0.5 w-6 bg-current before:absolute before:-top-2 before:h-0.5 before:w-6 before:bg-current after:absolute after:top-2 after:h-0.5 after:w-6 after:bg-current group-open:bg-transparent group-open:before:top-0 group-open:before:rotate-45 group-open:after:top-0 group-open:after:-rotate-45" />
        </summary>
        <nav aria-label="Sezioni" className="absolute inset-x-0 top-full z-40 border-t border-white/10 bg-notte shadow-xl">
          <ul className="contenitore flex flex-col py-2">
            {MENU.map((v) => (
              <li key={v.href}>
                <Link
                  href={v.href}
                  aria-current={attivo(path, v.href) ? 'page' : undefined}
                  className={`titolo block border-b border-white/5 py-3 text-2xl no-underline ${attivo(path, v.href) ? 'text-brand' : 'text-white'}`}
                >
                  {v.nome}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </details>
    </>
  );
}
