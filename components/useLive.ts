'use client';

import { useEffect, useState } from 'react';
import { chiaveLive, type PartitaLive } from '@/lib/dati/live';

/**
 * I punteggi in diretta da /api/live, condivisi fra tutte le partite della pagina:
 * una sola richiesta al minuto, e solo mentre la pagina è visibile.
 */
const OGNI = 60_000;
let dati = new Map<string, PartitaLive>();
const ascolto = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;

async function carica() {
  if (document.hidden) return;
  try {
    const r = await fetch('/api/live', { cache: 'no-store' });
    if (!r.ok) return;
    const j = (await r.json()) as { partite: PartitaLive[] };
    dati = new Map(j.partite.map((p) => [chiaveLive(p), p]));
    ascolto.forEach((f) => f());
  } catch {
    /* resta l'ultimo dato */
  }
}
const visibile = () => !document.hidden && carica();

export function useLive(attivo: boolean): Map<string, PartitaLive> {
  const [, aggiorna] = useState(0);
  useEffect(() => {
    if (!attivo) return;
    const f = () => aggiorna((n) => n + 1);
    ascolto.add(f);
    if (ascolto.size === 1) {
      carica();
      timer = setInterval(carica, OGNI);
      document.addEventListener('visibilitychange', visibile);
    } else f();
    return () => {
      ascolto.delete(f);
      if (!ascolto.size) {
        clearInterval(timer);
        document.removeEventListener('visibilitychange', visibile);
      }
    };
  }, [attivo]);
  return dati;
}
