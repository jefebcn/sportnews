/**
 * Quale notizia va in apertura della home. Cambia da sola man mano che escono gli articoli:
 * 1. un articolo segnato `evidenza`, ma solo nelle prime 24 ore dall'uscita;
 * 2. altrimenti il più recente con la foto, se è uscito nelle ultime 48 ore;
 * 3. altrimenti il più recente in assoluto.
 * `articoli` sono quelli già pubblicati, dal più recente.
 */
const ORA = 3_600_000;
export const DURATA_EVIDENZA = 24 * ORA;
export const DURATA_CON_FOTO = 48 * ORA;

type Candidato = { data: Date; evidenza?: boolean; foto?: unknown };

export function sceltaApertura<T extends Candidato>(articoli: T[], adesso: Date = new Date()): T | undefined {
  const eta = (a: T) => adesso.getTime() - a.data.getTime();
  return (
    articoli.find((a) => a.evidenza && eta(a) <= DURATA_EVIDENZA) ??
    articoli.find((a) => a.foto && eta(a) <= DURATA_CON_FOTO) ??
    articoli[0]
  );
}
