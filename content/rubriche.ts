/** Le otto rubriche fisse, con il loro giorno (documento «Titan Pulse – Struttura del sito»). */
import type { Sport } from '@/lib/sport';

export type Rubrica = {
  slug: string;
  nome: string;
  giorno: string;
  /** giorni della settimana (0 = domenica) in cui la rubrica esce */
  giorni: number[];
  sport: Sport[] | 'tutti';
  descrizione: string;
};

export const RUBRICHE: Rubrica[] = [
  { slug: 'pagelle', nome: 'Le Pagelle', giorno: 'Lunedì', giorni: [1], sport: ['calcio', 'futsal'], descrizione: 'Voti e giudizio breve per ogni giocatore, MVP della partita.' },
  { slug: 'top-11', nome: 'La Top 11 del Titano', giorno: 'Lunedì', giorni: [1], sport: ['calcio'], descrizione: 'La formazione migliore della giornata scelta dalla redazione.' },
  { slug: 'numeri', nome: 'I Numeri del Titano', giorno: 'Martedì', giorni: [2], sport: ['calcio', 'futsal'], descrizione: 'Statistiche della giornata: gol, minuti, serie, record.' },
  { slug: 'faccia-a-faccia', nome: 'Faccia a faccia', giorno: 'Mercoledì', giorni: [3], sport: 'tutti', descrizione: 'Intervista o citazione di un allenatore o di un giocatore.' },
  { slug: 'pulse-futsal', nome: 'Pulse Futsal', giorno: 'Giovedì', giorni: [4], sport: ['futsal'], descrizione: 'Il punto sul futsal: risultati, classifica, protagonisti.' },
  { slug: 'verso-la-giornata', nome: 'Verso la giornata', giorno: 'Venerdì', giorni: [5], sport: ['calcio', 'futsal'], descrizione: 'Anteprima delle partite e probabili formazioni.' },
  { slug: 'ora-per-ora', nome: 'Ora per ora', giorno: 'Sabato e domenica', giorni: [6, 0], sport: ['calcio', 'futsal'], descrizione: 'Diretta testuale con i risultati in tempo reale.' },
  { slug: 'weekend-del-titano', nome: 'Il weekend del Titano', giorno: 'Domenica sera', giorni: [0], sport: 'tutti', descrizione: 'Riepilogo di tutti gli sport del fine settimana.' },
];

export const rubrica = (slug: string) => RUBRICHE.find((r) => r.slug === slug);
