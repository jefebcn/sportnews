'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

/** Durante la partita ridisegna la pagina dal server ogni `secondi`, solo mentre è visibile. */
export function AggiornaPagina({ attiva, secondi = 30 }: { attiva: boolean; secondi?: number }) {
  const router = useRouter();
  useEffect(() => {
    if (!attiva) return;
    const aggiorna = () => !document.hidden && router.refresh();
    const t = setInterval(aggiorna, secondi * 1000);
    document.addEventListener('visibilitychange', aggiorna);
    return () => {
      clearInterval(t);
      document.removeEventListener('visibilitychange', aggiorna);
    };
  }, [attiva, secondi, router]);
  return null;
}
