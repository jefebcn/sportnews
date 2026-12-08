import Image from 'next/image';
import Link from 'next/link';
import { Battito } from './Battito';
import { Menu } from './Menu';

export function Intestazione() {
  return (
    <header className="sticky top-0 z-30 bg-notte/95 backdrop-blur supports-[backdrop-filter]:bg-notte/85">
      <div className="contenitore relative flex h-16 items-center justify-between gap-4 sm:h-[72px]">
        <Link href="/" className="shrink-0" aria-label="Titan Pulse, torna alla homepage">
          <Image src="/brand/logo-scuro.webp" alt="Titan Pulse" width={480} height={151} priority className="h-10 w-auto sm:h-12" />
        </Link>
        <Battito />
        <Menu />
      </div>
      <div aria-hidden className="h-[3px] bg-gradient-to-r from-brand via-brand to-lime" />
    </header>
  );
}
