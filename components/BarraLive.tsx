import { datiCalcio, datiFutsal, type DatiSport } from '@/lib/dati';
import { chiavePartita, partiteDiOggi } from '@/lib/dati/modello';
import { BarraLiveClient, type VoceBarra } from './BarraLiveClient';

function voci(d: DatiSport, adesso: Date): VoceBarra[] {
  return partiteDiOggi(d.partite, adesso).map((p) => {
    const c = d.club.get(p.casa);
    const o = d.club.get(p.ospite);
    return {
      chiave: `${d.sport}:${chiavePartita(p)}`,
      sport: d.sport,
      giornata: p.giornata,
      casa: p.casa,
      ospite: p.ospite,
      casaNome: c?.nome ?? p.casa,
      ospiteNome: o?.nome ?? p.ospite,
      casaSigla: c?.sigla ?? p.casa.slice(0, 3).toUpperCase(),
      ospiteSigla: o?.sigla ?? p.ospite.slice(0, 3).toUpperCase(),
      inizio: p.inizio as string,
      golCasa: p.golCasa,
      golOspite: p.golOspite,
    };
  });
}

/** La barra live c'è solo nei giorni di gara (calcio o futsal in calendario oggi). */
export async function BarraLive() {
  const adesso = new Date();
  const [calcio, futsal] = await Promise.all([datiCalcio(), datiFutsal().catch(() => null)]);
  const tutte = [...voci(calcio, adesso), ...(futsal ? voci(futsal, adesso) : [])].sort((a, b) => a.inizio.localeCompare(b.inizio));
  if (!tutte.length) return null;
  return <BarraLiveClient voci={tutte} />;
}
