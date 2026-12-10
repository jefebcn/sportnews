import type { SorteggioNoto } from "./coppa-lettura";
import type { SportDati } from "./modello";

/**
 * Incroci della Coppa già annunciati dalla federazione ma non ancora sulla pagina del tabellone.
 * Valgono solo finché il tabellone non mostra quel turno, e solo se le squadre sono davvero quelle
 * del turno prima: alla stagione nuova si ignorano da soli. Si aggiungono con la fonte.
 */
export const SORTEGGI_COPPA: Record<SportDati, SorteggioNoto[]> = {
  calcio: [
    {
      turno: "Semifinali",
      accoppiamenti: [
        ["pennarossa", "virtus"],
        ["cosmos", ["domagnano", "trefiori"]],
      ],
      fonte:
        "https://www.fsgc.sm/it/notizia/coppa-titano-notte-da-sogno-per-il-pennarossa-il-cosmos-ne-fa-tre-a-la-fiorita/2531",
    },
  ],
  futsal: [],
};
