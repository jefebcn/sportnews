'use client';

import { useState } from 'react';

/**
 * I pulsanti per condividere un articolo. Sul telefono il primo apre la condivisione del
 * sistema; gli altri sono semplici link, senza script di terzi e senza tracciamento.
 */
export function Condividi({ url, titolo, chiaro = false }: { url: string; titolo: string; chiaro?: boolean }) {
  const [copiato, setCopiato] = useState(false);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(titolo);
  const voci = [
    // sul telefono basta WhatsApp: il resto lo fa «Condividi…» del sistema
    { nome: 'WhatsApp', href: `https://wa.me/?text=${t}%20${u}`, telefono: true },
    { nome: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, telefono: false },
    { nome: 'X', href: `https://x.com/intent/post?url=${u}&text=${t}`, telefono: false },
    { nome: 'Telegram', href: `https://t.me/share/url?url=${u}&text=${t}`, telefono: false },
    { nome: 'Email', href: `mailto:?subject=${t}&body=${u}`, telefono: false },
  ];
  const stile = chiaro
    ? 'border-white/25 text-white hover:border-brand hover:text-brand'
    : 'border-notte/15 text-notte hover:border-profondo hover:text-profondo';

  async function condividi() {
    if (navigator.share) {
      try {
        await navigator.share({ title: titolo, url });
      } catch {
        /* annullato */
      }
    } else copia();
  }
  async function copia() {
    try {
      await navigator.clipboard.writeText(url);
      setCopiato(true);
      setTimeout(() => setCopiato(false), 2000);
    } catch {
      /* niente appunti: resta il link nella barra */
    }
  }

  const pill = `h-9 items-center rounded-full border px-3.5 text-[13px] font-semibold no-underline transition-colors ${stile}`;
  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Condividi">
      <span className={`mr-1 text-[11px] font-bold uppercase tracking-wider ${chiaro ? 'text-white/60' : 'text-grigio'}`}>Condividi</span>
      <button type="button" onClick={condividi} className={`${pill} inline-flex bg-brand !border-brand !text-notte sm:hidden`}>
        Condividi…
      </button>
      {voci.map((v) => (
        <a key={v.nome} href={v.href} target="_blank" rel="noopener noreferrer" className={`${pill} ${v.telefono ? 'inline-flex' : 'hidden sm:inline-flex'}`}>
          {v.nome}
        </a>
      ))}
      <button type="button" onClick={copia} className={`${pill} inline-flex`} aria-live="polite">
        {copiato ? 'Link copiato' : 'Copia link'}
      </button>
    </div>
  );
}
