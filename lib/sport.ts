/** Gli sport di Titan Pulse, con il colore del pallino dell'etichetta. */
export const SPORT = {
  calcio: { nome: 'Calcio', colore: '#2EA8FF' },
  futsal: { nome: 'Futsal', colore: '#FF4B2B' },
  basket: { nome: 'Basket', colore: '#FF9F1C' },
  ciclismo: { nome: 'Ciclismo', colore: '#FFD23F' },
  motori: { nome: 'Motori', colore: '#B8C2D6' },
  tennis: { nome: 'Tennis', colore: '#C8FF2E' },
  nuoto: { nome: 'Nuoto', colore: '#00B4D8' },
  atletica: { nome: 'Atletica', colore: '#E76F51' },
  pallavolo: { nome: 'Pallavolo', colore: '#F4A261' },
  baseball: { nome: 'Baseball', colore: '#8D6E63' },
  tiro: { nome: 'Tiro', colore: '#6C7A89' },
  altro: { nome: 'Sport', colore: '#B8C2D6' },
} as const;

export type Sport = keyof typeof SPORT;
export const ELENCO_SPORT = Object.keys(SPORT) as Sport[];
export const ALTRI_SPORT: Sport[] = ['basket', 'ciclismo', 'motori', 'tennis', 'nuoto', 'atletica', 'pallavolo', 'baseball', 'tiro', 'altro'];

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
