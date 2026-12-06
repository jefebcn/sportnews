# Titan Pulse

Portale di notizie sportive su San Marino, testata indipendente. Non si scrive «progetto della famiglia FantaTitano» (Alex, 06/12); il box «Gioca su FantaTitano» resta. Proprietario: Alex Conti. Scrivi e rispondi in italiano. Dettagli in `README.md`; come si lavora in redazione (rami, foto, fonti, bozze automatiche) in `REDAZIONE.md`.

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

## Regole della testata
- Testata indipendente, non affiliata alla FSGC. Chi pubblica (editore, direttore, sede, email) è in `lib/sito.ts`: non si aggiungono indirizzi di vie, telefoni o altri dati personali, da nessuna parte (sito, repo, commit).
- Le foto di altre testate o siti non si usano, nemmeno citandole. Per calcio e futsal: foto FSGC, che la federazione dichiara «liberamente utilizzabili, riconoscendo i diritti di immagine alla ©FSGC» (nota in fondo ai suoi comunicati; Alex, 06/12). Prima il catalogo FantaTitano (`scripts/foto-catalogo.mjs`), poi le foto degli articoli FSGC, sempre con il nome del fotografo. Per gli altri sport: senza foto, finché non ne abbiamo di nostre o con permesso scritto.
- Le notizie di altre testate si riprendono solo verificate sulle fonti ufficiali, riscritte da capo e con il campo `fonti`. Mai copiare frasi.
- Le classifiche seguono l'ordine ufficiale della federazione quando i punti coincidono (`conOrdineUfficiale`).
- I collaboratori autorizzati da Alex fanno push direttamente su `main`, solo dopo `npm test` e `npm run build` e senza mai riscrivere la storia (niente force-push). Le bozze automatiche restano su un ramo `bozze/...` con pull request. Le pull request le unisce solo Alex.
