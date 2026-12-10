'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { hrefPartita } from '@/lib/indirizzi';
import { SPORT } from '@/lib/sport';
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
const DURATA_GOL = 12_000; // per quanto il punteggio resta evidenziato dopo un gol
const NOME_TEMPO: Record<Exclude<Tempo, 'FINE'>, string> = { '1T': '1° tempo', INT: 'Intervallo', '2T': '2° tempo' };
const oraIt = (iso: string) => new Intl.DateTimeFormat('it-IT', { timeZone: 'Europe/Rome', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));

/**
 * La barra dei giorni di gara. Il calendario dice chi gioca e a che ora; durante le partite
 * punteggio e tempo di gioco arrivano da /api/live ogni minuto, solo mentre la pagina è
 * visibile. Il minuto compare solo se la fonte lo scrive: non lo stimiamo.
 */
export function BarraLiveClient({ voci }: { voci: VoceBarra[] }) {
  const [live, setLive] = useState<Map<string, PartitaLive>>(new Map());
  // partite in cui il punteggio è appena cambiato: il risultato lampeggia per qualche secondo
  const [golRecenti, setGolRecenti] = useState<Set<string>>(new Set());
  const punteggi = useRef<Map<string, string>>(new Map());

  useEffect(() => {
    const cambiate: string[] = [];
    for (const [k, p] of live) {
      if (p.gc === null || p.go === null) continue;
      const nuovo = `${p.gc}-${p.go}`;
      const prima = punteggi.current.get(k);
      if (prima !== undefined && prima !== nuovo) cambiate.push(k);
      punteggi.current.set(k, nuovo);
    }
    if (!cambiate.length) return;
    setGolRecenti((g) => new Set([...g, ...cambiate]));
    const t = setTimeout(() => setGolRecenti((g) => new Set([...g].filter((k) => !cambiate.includes(k)))), DURATA_GOL);
    return () => clearTimeout(t);
  }, [live]);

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

  const inCorso = (v: VoceBarra) => v.golCasa === null && live.get(chiaveLive(v))?.stato === 'live';

  return (
    <section aria-label="Partite di oggi" className="border-b border-white/10 bg-notte-2 text-white">
      <div className="contenitore relative flex items-stretch gap-3 overflow-x-auto py-2.5 [scrollbar-width:none]">
        <p className="titolo flex shrink-0 items-center gap-2 pr-1 text-lg text-lime">
          <span aria-hidden className="h-2 w-2 animate-pulse rounded-full bg-lime" />
          Oggi
        </p>
        {[...voci]
          // le partite in corso vengono prima, nell'ordine di inizio
          .sort((a, b) => Number(inCorso(b)) - Number(inCorso(a)))
          .map((v) => {
          const l = live.get(chiaveLive(v));
          const finita = v.golCasa !== null || l?.stato === 'finished';
          const giocando = !finita && l?.stato === 'live';
          const gol = giocando && golRecenti.has(chiaveLive(v));
          // una partita non ancora iniziata mostra l'orario, anche se la fonte scrive 0-0
          const vivo = l && l.stato !== 'scheduled' ? l : undefined;
          const gc = v.golCasa ?? vivo?.gc ?? null;
          const go = v.golOspite ?? vivo?.go ?? null;
          return (
            <Link
              key={v.chiave}
              href={hrefPartita(v.sport, v.giornata, v.casa, v.ospite)}
              className={`flex shrink-0 items-center gap-3 rounded-md px-3 py-1.5 text-white no-underline transition-colors hover:bg-notte-3 ${giocando ? 'bg-notte-3 ring-1 ring-lime/60 hover:ring-lime' : 'bg-notte-3/70 hover:ring-1 hover:ring-brand/60'}`}
            >
              {giocando ? (
                <span aria-hidden className="punto-live" />
              ) : (
                <span aria-hidden className="h-2 w-2 rounded-full" style={{ backgroundColor: SPORT[v.sport === 'calcio' ? 'calcio' : 'futsal'].colore }} />
              )}
              <span className="text-sm font-semibold" title={`${v.casaNome} - ${v.ospiteNome}`}>
                <span className="sr-only">{v.sport === 'calcio' ? 'Calcio' : 'Futsal'}: {v.casaNome} contro {v.ospiteNome}</span>
                <span aria-hidden>{v.casaSigla} <span className="text-white/50">-</span> {v.ospiteSigla}</span>
              </span>
              {gc !== null && go !== null ? (
                <span className={`numero text-lg ${gol ? 'punteggio-gol' : ''}`}>
                  {gc}-{go}
                  {gol ? <span className="sr-only"> (gol)</span> : null}
                </span>
              ) : (
                <span className="text-sm text-white/70">{oraIt(v.inizio)}</span>
              )}
              {finita ? (
                <span className="numero rounded-sm bg-lime px-1.5 text-[11px] uppercase text-notte">Finale</span>
              ) : giocando ? (
                <span className="flex items-center gap-1.5">
                  <span className="numero rounded-sm bg-lime px-1.5 text-[11px] uppercase text-notte">Live</span>
                  {l.minuto || (l.tempo && l.tempo !== 'FINE') ? (
                    <span className="numero text-[13px] text-lime">{l.minuto ?? NOME_TEMPO[l.tempo as Exclude<Tempo, 'FINE'>]}</span>
                  ) : null}
                </span>
              ) : null}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
