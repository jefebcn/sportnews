/** Gli sport di Titan Pulse, con il colore del pallino dell'etichetta. */
export const SPORT = {
  calcio: { nome: 'Calcio', colore: '#2EA8FF' },
  futsal: { nome: 'Futsal', colore: '#FF4B2B' },
  basket: { nome: 'Basket', colore: '#FF9F1C' },
  ciclismo: { nome: 'Ciclismo', colore: '#FFD23F' },
  motori: { nome: 'Motori', colore: '#B8C2D6' },
  tennis: { nome: 'Tennis', colore: '#C8FF2E' },
} as const;

export type Sport = keyof typeof SPORT;
export const ELENCO_SPORT = Object.keys(SPORT) as Sport[];
export const ALTRI_SPORT: Sport[] = ['basket', 'ciclismo', 'motori', 'tennis'];

export const MENU = [
  { href: '/calcio', nome: 'Calcio' },
  { href: '/futsal', nome: 'Futsal' },
  { href: '/altri-sport', nome: 'Altri sport' },
  { href: '/rubriche', nome: 'Rubriche' },
  { href: '/live', nome: 'Live e media' },
  { href: '/info', nome: 'Info' },
] as const;

export const FANTATITANO_URL = 'https://fantatitano.site';
