'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

/**
 * Avviso sui cookie alla prima visita. Il sito usa solo strumenti tecnici e il conteggio anonimo delle visite
 * di Vercel Web Analytics (senza cookie): niente profilazione né pubblicità, quindi non c'è un consenso da raccogliere.
 * La conferma resta salvata in questo browser (localStorage), non in un cookie.
 */
const CHIAVE = 'tp-avviso-cookie';
const VERSIONE = '2'; // cambiarla se cambia l'uso dei cookie: l'avviso ricompare a tutti

export function AvvisoCookie() {
  const [aperto, setAperto] = useState(false);

  useEffect(() => {
    try {
      setAperto(localStorage.getItem(CHIAVE) !== VERSIONE);
    } catch {
      setAperto(true);
    }
  }, []);

  if (!aperto) return null;

  const chiudi = () => {
    try {
      localStorage.setItem(CHIAVE, VERSIONE);
    } catch {
      /* navigazione privata: l'avviso tornerà alla prossima visita */
    }
    setAperto(false);
  };

  return (
    <div
      role="region"
      aria-label="Avviso sui cookie"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-notte text-white shadow-[0_-4px_24px_rgba(10,20,48,0.35)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="contenitore flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <p className="text-sm leading-relaxed text-white/85">
          Titan Pulse usa solo strumenti tecnici, necessari al funzionamento del sito, e conta le visite in forma anonima,
          senza cookie. Nessun cookie di profilazione o di pubblicità.{' '}
          <Link href="/info#privacy" className="font-semibold text-brand underline underline-offset-2">
            Privacy e cookie
          </Link>
        </p>
        <button
          type="button"
          onClick={chiudi}
          className="min-h-11 shrink-0 rounded-md bg-brand px-6 py-2.5 text-sm font-bold uppercase tracking-wider text-notte hover:bg-white"
        >
          Ho capito
        </button>
      </div>
    </div>
  );
}
