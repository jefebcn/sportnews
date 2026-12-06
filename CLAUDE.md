# Titan Pulse

Portale di notizie sportive su San Marino, testata indipendente. Non si scrive «progetto della famiglia FantaTitano» (Alex, 06/12); il box «Gioca su FantaTitano» resta. Proprietario: Alex Conti. Scrivi e rispondi in italiano. Dettagli in `README.md`.

## Regole (le stesse di FantaTitano)
- Si scrive «campionato del Titano» e «referti ufficiali». Mai «Campionato Sammarinese», «sammarinese», «Coppa Titano», «referto FSGC». Il controllo è in `scripts/controlla-testi.mjs` e gira prima di ogni build.
- Ogni foto porta il credito «© FSGC / Nome fotografo». Se un'immagine nomina un giocatore, la foto è davvero di lui; altrimenti foto di squadra o nessuna foto.
- Stemmi e loghi di terzi solo con permesso: finché non arriva, nome e colore della squadra.
- Non inventare dati. Niente inviti a commentare o taggare.
- Il viola `#4B06FC` compare solo nel box FantaTitano. Il lime solo per live, finale e MVP.
- I loghi in `public/brand/` non si ridisegnano né si rigenerano.
- Il repo FantaTitano (jefebcn/fantasyfootballrsm) e il suo database si leggono soltanto: mai modifiche.
- Chiavi e token solo nelle variabili d'ambiente di Vercel, mai nel repo né in chat.
- Prima del push: `npm test` e `npm run build`. Il sito deve funzionare bene da telefono.
