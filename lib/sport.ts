import COLORI from './colori-sport.json';

/**
 * Gli sport di Titan Pulse, con il colore del pallino dell'etichetta.
 * I colori stanno in lib/colori-sport.json, letto anche dagli script dei post Instagram:
 * ogni sport ha il suo, uguale sul sito e su Instagram (Andrea, 11/12).
 */
export const SPORT = {
  calcio: { nome: 'Calcio', colore: COLORI.calcio },
  futsal: { nome: 'Futsal', colore: COLORI.futsal },
  basket: { nome: 'Basket', colore: COLORI.basket },
  ciclismo: { nome: 'Ciclismo', colore: COLORI.ciclismo },
  motori: { nome: 'Motori', colore: COLORI.motori },
  tennis: { nome: 'Tennis', colore: COLORI.tennis },
  nuoto: { nome: 'Nuoto', colore: COLORI.nuoto },
  atletica: { nome: 'Atletica', colore: COLORI.atletica },
  pallavolo: { nome: 'Pallavolo', colore: COLORI.pallavolo },
  baseball: { nome: 'Baseball', colore: COLORI.baseball },
  tiro: { nome: 'Tiro', colore: COLORI.tiro },
  hyrox: { nome: 'Hyrox', colore: COLORI.hyrox },
  altro: { nome: 'Sport', colore: COLORI.altro },
} as const;

export type Sport = keyof typeof SPORT;
export const ELENCO_SPORT = Object.keys(SPORT) as Sport[];
/** Due righe per la pagina di ogni sport in /altri-sport/<sport>. */
export const DESCRIZIONE_SPORT: Partial<Record<Sport, string>> = {
  basket: 'Il Basket 2000 San Marino nella Divisione Regionale 2 dell\'Emilia-Romagna e le altre squadre del Titano.',
  hyrox: 'Le gare di fitness racing HYROX: 8 chilometri di corsa alternati a 8 prove di forza. Risultati degli atleti di San Marino dalle classifiche ufficiali.',
};
export const ALTRI_SPORT: Sport[] = ['basket', 'ciclismo', 'motori', 'tennis', 'nuoto', 'atletica', 'pallavolo', 'baseball', 'tiro', 'hyrox', 'altro'];

export const MENU = [
  { href: '/calcio', nome: 'Calcio' },
  { href: '/futsal', nome: 'Futsal' },
  { href: '/altri-sport', nome: 'Altri sport' },
  { href: '/rubriche', nome: 'Rubriche' },
  { href: '/live', nome: 'Live e media' },
  { href: '/info', nome: 'Info' },
] as const;

export const FANTATITANO_URL = 'https://fantatitano.site';

/** Il link a FantaTitano con i parametri per contare chi arriva da Titan Pulse (e da quale pagina). */
export const linkFantaTitano = (pagina: string) =>
  `${FANTATITANO_URL}/?utm_source=titanpulse&utm_medium=referral&utm_campaign=box&utm_content=${encodeURIComponent(pagina)}`;
