/** L'indirizzo della pagina di una partita: /calcio/partita/12/lafiorita-trefiori */
export const hrefPartita = (sport: 'calcio' | 'futsal', giornata: number, casa: string, ospite: string) =>
  `/${sport}/partita/${giornata}/${casa}-${ospite}`;

/** La pagina di una squadra, con tutte le sue partite: /calcio/squadra/fiorentino */
export const hrefSquadra = (sport: 'calcio' | 'futsal', club: string) => `/${sport}/squadra/${club}`;
