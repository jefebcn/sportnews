'use client';

import { useEffect, useState } from 'react';
import { chiaveLive, type PartitaLive, type Tempo } from '@/lib/dati/live';

export type VoceBarra = {
  chiave: string;
  sport: 'calcio' | 'futsal';
  giornata: number;
  casa: string;
  ospite: string;
  casaNome: string;
  ospiteNome: string;
  casaSigla: string;
  ospiteSigla: string;
  inizio: string;
  golCasa: number | null;
  golOspite: number | null;
};

const ogni = 60_000;
const NOME_TEMPO: Record<Exclude<Tempo, 'FINE'>, string> = { '1T': '1° tempo', INT: 'Intervallo', '2T': '2° tempo' };
const oraIt = (iso: string) => new Intl.DateTimeFormat('it-IT', { timeZone: 'Europe/Rome', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));

/**
 * La barra dei giorni di gara. Il calendario dice chi gioca e a che ora; durante le partite
 * punteggio e tempo di gioco arrivano da /api/live ogni minuto, solo mentre la pagina è
 * visibile. Il minuto compare solo se la fonte lo scrive: non lo stimiamo.
 */
export function BarraLiveClient({ voci }: { voci: VoceBarra[] }) {
  const [live, setLive] = useState<Map<string, PartitaLive>>(new Map());

  useEffect(() => {
    const aperte = voci.filter((v) => v.golCasa === null);
    if (!aperte.length) return;
    const primo = Math.min(...aperte.map((v) => Date.parse(v.inizio))) - 10 * 60_000;
    const ultimo = Math.max(...aperte.map((v) => Date.parse(v.inizio))) + 3 * 3600_000;
    let fermo = false;

    async function aggiorna() {
      const ora = Date.now();
      if (fermo || document.hidden || ora < primo || ora > ultimo) return;
      try {
        const r = await fetch('/api/live', { cache: 'no-store' });
        if (!r.ok) return;
        const j = (await r.json()) as { partite: PartitaLive[] };
        setLive(new Map(j.partite.map((p) => [chiaveLive(p), p])));
      } catch {
        /* la barra resta con l'ultimo dato */
      }
    }
    aggiorna();
    const t = setInterval(aggiorna, ogni);
    const vis = () => !document.hidden && aggiorna();
    document.addEventListener('visibilitychange', vis);
    return () => {
      fermo = true;
      clearInterval(t);
      document.removeEventListener('visibilitychange', vis);
    };
  }, [voci]);

  return (
    <section aria-label="Partite di oggi" className="border-b border-white/10 bg-notte-2 text-white">
      <div className="contenitore relative flex items-stretch gap-3 overflow-x-auto py-2.5 [scrollbar-width:none]">
        <p className="titolo flex shrink-0 items-center gap-2 pr-1 text-lg text-lime">
          <span aria-hidden className="h-2 w-2 animate-pulse rounded-full bg-lime" />
          Oggi
        </p>
        {voci.map((v) => {
          const l = live.get(chiaveLive(v));
          const finita = v.golCasa !== null || l?.stato === 'finished';
          const gc = v.golCasa ?? l?.gc ?? null;
          const go = v.golOspite ?? l?.go ?? null;
          return (
            <div key={v.chiave} className="flex shrink-0 items-center gap-3 rounded-md bg-notte-3/70 px-3 py-1.5">
              <span aria-hidden className="h-2 w-2 rounded-full" style={{ backgroundColor: v.sport === 'calcio' ? '#2EA8FF' : '#FF4B2B' }} />
              <span className="text-sm font-semibold" title={`${v.casaNome} - ${v.ospiteNome}`}>
                <span className="sr-only">{v.sport === 'calcio' ? 'Calcio' : 'Futsal'}: {v.casaNome} contro {v.ospiteNome}</span>
                <span aria-hidden>{v.casaSigla} <span className="text-white/50">-</span> {v.ospiteSigla}</span>
              </span>
              {gc !== null && go !== null ? (
                <span className="numero text-lg">{gc}-{go}</span>
              ) : (
                <span className="text-sm text-white/70">{oraIt(v.inizio)}</span>
              )}
              {finita ? (
                <span className="numero rounded-sm bg-lime px-1.5 text-[11px] uppercase text-notte">Finale</span>
              ) : l?.stato === 'live' ? (
                <span className="flex items-center gap-1.5">
                  <span className="numero rounded-sm border border-lime px-1.5 text-[11px] uppercase text-lime">Live</span>
                  {l.minuto || (l.tempo && l.tempo !== 'FINE') ? (
                    <span className="numero text-[13px] text-lime">{l.minuto ?? NOME_TEMPO[l.tempo as Exclude<Tempo, 'FINE'>]}</span>
                  ) : null}
                </span>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
