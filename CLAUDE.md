# Titan Pulse

Portale di notizie sportive su San Marino, testata indipendente. Non si scrive «progetto della famiglia FantaTitano» (Alex, 06/12); il box «Gioca su FantaTitano» resta. Proprietario: Alex Conti. Scrivi e rispondi in italiano. Dettagli in `README.md`; come si lavora in redazione (rami, foto, fonti, bozze automatiche) in `REDAZIONE.md`.

## Regole (le stesse di FantaTitano)
- Si scrive «campionato del Titano» e «referti ufficiali». Mai «Campionato Sammarinese», «sammarinese», «Coppa Titano», «referto FSGC». La coppa si chiama solo «Coppa» (Alex, 09/12). Il controllo è in `scripts/controlla-testi.mjs` e gira prima di ogni build.
- Ogni foto porta il credito «© FSGC / Nome fotografo» (foto libere di Commons: «Foto: Nome / Wikimedia Commons, licenza», con il link; foto delle federazioni FSRS, FAMS, FSC, FSSS e FSAL: «© FSRS», «© FAMS», «© FSC», «© FSSS / Nome fotografo», «© FSAL / Nome fotografo»). Se un'immagine nomina un giocatore, la foto è davvero di lui; altrimenti foto di squadra o nessuna foto.
- Stemmi e loghi di terzi solo con permesso: finché non arriva, nome e colore della squadra.
- Non inventare dati. Niente inviti a commentare o taggare.
- I minorenni (per esempio gli atleti delle categorie Under 13-17) non si nominano mai: né nel titolo, né nel testo, né nelle didascalie, né nell'indirizzo della pagina, anche se la fonte li nomina. Si scrive «un giovane della società X».
- Il viola `#4B06FC` compare solo nel box FantaTitano. Il lime solo per live, finale e MVP, più il pallino del tennis (eccezione decisa da Alex, 11/12).
- I loghi in `public/brand/` non si ridisegnano né si rigenerano.
- Il repo FantaTitano (jefebcn/fantasyfootballrsm) e il suo database si leggono soltanto: mai modifiche.
- Chiavi e token solo nelle variabili d'ambiente di Vercel, mai nel repo né in chat.
- Prima del push: `npm test` e `npm run build`. Il sito deve funzionare bene da telefono.

## Regole della testata
- Testata indipendente, non affiliata alla FSGC. Chi pubblica (editore, direttore, vicedirettore, sede, email) è in `lib/sito.ts`: non si aggiungono indirizzi di vie, telefoni o altri dati personali, da nessuna parte (sito, repo, commit).
- Le foto di altre testate o siti non si usano, nemmeno citandole. Per calcio e futsal: foto FSGC, che la federazione dichiara «liberamente utilizzabili, riconoscendo i diritti di immagine alla ©FSGC» (nota in fondo ai suoi comunicati; Alex, 06/12). Prima il catalogo FantaTitano (`scripts/foto-catalogo.mjs`), poi le foto degli articoli FSGC, sempre con il nome del fotografo. Per gli altri sport: foto con licenza libera da Wikimedia Commons (CC0, pubblico dominio, CC BY, CC BY-SA; mai NC o ND), con autore, licenza e link (`scripts/foto-commons.mjs`, campi `fonte`, `licenza`, `link`; Alex, 06/12). Le foto vecchie sono «foto d'archivio». Per roller e automobilismo: foto dei comunicati FSRS e FAMS, credito «© FSRS» o «© FAMS», senza bisogno del fotografo (via libera FSRS 9/12; Alex, 10/12). Per il ciclismo: foto della FSC (sito fsc.sm e comunicati), credito «© FSC» (Alex, 11/12). Per gli sport speciali: foto dei comunicati della FSSS, credito «© FSSS / Nome fotografo», o «© FSSS» se il comunicato non dà il fotografo (via libera FSSS 17/12; Alex, 18/12). Per l'atletica: foto dei comunicati della FSAL, credito «© FSAL / Nome fotografo», o «© FSAL» se il comunicato non dà il fotografo (via libera FSAL 18/12; Alex, 19/12). I comunicati delle federazioni arrivati per mail sono fonti ufficiali: si scrive l'articolo subito, senza aspettare RTV o altre testate (Alex, 10/12). Oltre a queste, solo foto nostre o con permesso scritto.
- Personaggi a fumetto di FantaTitano (Alex, 06/12): compaiono nelle formazioni del calcio, solo per i giocatori in `PERSONAGGI_ATTIVI` del repo FantaTitano (consenso verificato; chi lo ritira viene tolto lì e sparisce anche qui). Si leggono da lì con `lib/dati/personaggi.ts`, senza copie nel repo. Il giocatore si riconosce da squadra + nome completo; nel dubbio, nessun personaggio.
- Le notizie di altre testate si riprendono solo verificate sulle fonti ufficiali, riscritte da capo e con il campo `fonti`. Mai copiare frasi.
- Le classifiche seguono l'ordine ufficiale della federazione quando i punti coincidono (`conOrdineUfficiale`).
- Possono fare push su `main` Alex e Andrea (collaboratore, autorizzato da Alex il 06/12). Un push su `main` va online subito: prima `npm test` e `npm run build`, e si controlla la pagina online dopo. Tutti gli altri, comprese le bozze automatiche, lavorano su un ramo con pull request: mai push su `main`, mai merge.
