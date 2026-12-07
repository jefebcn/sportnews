'use client';

import Link from 'next/link';
import { Analytics } from '@vercel/analytics/next';
import { useEffect, useState } from 'react';

/**
 * Avviso sui cookie con una scelta vera, come chiedono le linee guida del Garante (10 giugno 2021):
 * «Accetta» e «Rifiuta» con lo stesso peso, la X chiude e vale come rifiuto, nessun consenso dallo scorrimento.
 * Il sito usa solo strumenti tecnici; il conteggio anonimo delle visite (Vercel Web Analytics, senza cookie)
 * parte solo dopo «Accetta». La scelta resta in questo browser (localStorage, non un cookie) e si cambia dal
 * piè di pagina («Preferenze cookie»). Dopo sei mesi l'avviso ricompare.
 */
const CHIAVE = 'tp-consenso';
const VERSIONE = 3; // cambiarla se cambia l'uso dei cookie: l'avviso ricompare a tutti
const DURATA = 180 * 24 * 60 * 60 * 1000;
export const APRI_PREFERENZE = 'tp-apri-preferenze-cookie';

type Scelta = 'si' | 'no';

function leggi(): Scelta | null {
  try {
    const v = JSON.parse(localStorage.getItem(CHIAVE) || 'null') as { scelta?: Scelta; versione?: number; quando?: number } | null;
    if (!v || v.versione !== VERSIONE || !v.quando || Date.now() - v.quando > DURATA) return null;
    return v.scelta === 'si' || v.scelta === 'no' ? v.scelta : null;
  } catch {
    return null;
  }
}

export function AvvisoCookie() {
  const [scelta, setScelta] = useState<Scelta | null>(null);
  const [aperto, setAperto] = useState(false);

  useEffect(() => {
    const s = leggi();
    setScelta(s);
    setAperto(s === null);
    const apri = () => setAperto(true);
    window.addEventListener(APRI_PREFERENZE, apri);
    return () => window.removeEventListener(APRI_PREFERENZE, apri);
  }, []);

  const scegli = (s: Scelta) => {
    try {
      localStorage.setItem(CHIAVE, JSON.stringify({ scelta: s, versione: VERSIONE, quando: Date.now() }));
    } catch {
      /* navigazione privata: l'avviso tornerà alla prossima visita */
    }
    // chi ritira il consenso: il conteggio si ferma ricaricando la pagina
    if (scelta === 'si' && s === 'no') window.location.reload();
    setScelta(s);
    setAperto(false);
  };

  // stessi colori e dimensioni per i due pulsanti: nessuna scelta è spinta più dell'altra
  const bottone =
    'min-h-11 flex-1 rounded-md bg-brand px-6 py-2.5 text-sm font-bold uppercase tracking-wider text-notte hover:bg-white sm:flex-none';

  return (
    <>
      {scelta === 'si' ? <Analytics /> : null}
      {aperto ? (
        <div
          role="dialog"
          aria-modal="false"
          aria-labelledby="avviso-cookie-titolo"
          className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-notte text-white shadow-[0_-4px_24px_rgba(10,20,48,0.35)] pb-[env(safe-area-inset-bottom)]"
        >
          <div className="contenitore relative flex flex-col gap-3 py-4 pr-12 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            <button
              type="button"
              onClick={() => scegli('no')}
              aria-label="Chiudi: continua senza accettare"
              className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-md text-2xl leading-none text-white/70 hover:text-white"
            >
              ×
            </button>
            <p className="text-sm leading-relaxed text-white/85">
              <strong id="avviso-cookie-titolo" className="text-white">Cookie e statistiche.</strong> Titan Pulse usa solo
              strumenti tecnici, necessari al funzionamento del sito. Se accetti, contiamo anche le visite in forma anonima,
              senza cookie, per sapere quali pagine si leggono. Nessun cookie di profilazione o di pubblicità. Puoi cambiare
              idea quando vuoi da «Preferenze cookie», in fondo alla pagina.{' '}
              <Link href="/info#privacy" className="font-semibold text-brand underline underline-offset-2">
                Privacy e cookie
              </Link>
            </p>
            <div className="flex shrink-0 gap-3">
              <button type="button" onClick={() => scegli('no')} className={bottone}>
                Rifiuta
              </button>
              <button type="button" onClick={() => scegli('si')} className={bottone}>
                Accetta
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

/** Link del piè di pagina che riapre l'avviso, per cambiare la scelta. */
export function PreferenzeCookie({ className }: { className?: string }) {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(APRI_PREFERENZE))} className={className}>
      Preferenze cookie
    </button>
  );
}
