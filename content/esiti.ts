/**
 * Esiti scritti in redazione: partite rinviate, sospese, annullate o decise a tavolino
 * che i dati non riportano ancora (o non riportano bene). Vincono su tutto il resto.
 *
 * Ogni voce deve avere una fonte verificabile (comunicato ufficiale, decisione del giudice
 * sportivo). La nota compare sul sito accanto alla partita: breve e senza commenti.
 *
 * Esempio (da copiare e togliere il commento):
 *   { sport: 'calcio', giornata: 12, casa: 'murata', ospite: 'faetano', stato: 'rinviata',
 *     nota: 'Campo impraticabile. Recupero da fissare', fonte: 'Comunicato ufficiale n. 34' },
 *   { sport: 'calcio', giornata: 9, casa: 'cosmos', ospite: 'libertas', stato: 'tavolino',
 *     golCasa: 0, golOspite: 3, nota: 'Decisione del giudice sportivo', fonte: 'Comunicato n. 28' },
 */
import type { Esito, SportDati } from '@/lib/dati/modello';

export type EsitoRedazione = Esito & { sport: SportDati; fonte: string };

export const ESITI: EsitoRedazione[] = [];
