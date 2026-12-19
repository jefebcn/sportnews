# Redazione di Titan Pulse

Guida per chi scrive sul sito, anche da un altro account Claude. Le regole sono in `CLAUDE.md`, che Claude Code legge da solo all'apertura del repo; come scrivere un articolo è in `README.md`.

## Come si lavora

1. Alex aggiunge il collaboratore al repo GitHub `jefebcn/sportnews` (Settings → Collaborators).
2. Il collaboratore apre Claude Code (web, app o terminale) con il suo account, collega GitHub e sceglie il repo.
3. Prima di ogni push: `npm test` e `npm run build` devono passare.

**Alex e Andrea** (autorizzato da Alex il 06/12) possono fare push direttamente su `main`:

- Commit piccoli, uno per lavoro, con un messaggio chiaro.
- Prima del push, `git pull --rebase origin main`, così non si cancella il lavoro degli altri. Mai `git push --force` su `main`.
- Dopo il push, Vercel pubblica in un paio di minuti: si apre la pagina online e si controlla, anche da telefono. Se qualcosa è rotto, si corregge subito con un nuovo commit (o `git revert`).
- Per cambiamenti grandi al sito (grafica, codice, dati) conviene comunque un ramo con pull request: l'anteprima Vercel mostra il risultato prima che vada online.

**Tutti gli altri**, comprese le bozze automatiche, lavorano su un ramo:

- Ogni lavoro va su un ramo nuovo (per esempio `articolo/faetano-tre-penne`), mai direttamente su `main`.
- Si apre una pull request verso `main`. Vercel crea un'anteprima del sito: il link compare nella pull request.
- Alex guarda l'anteprima e approva: con il merge l'articolo va online.

Nessuno, oltre ad Alex, tocca Vercel, le variabili d'ambiente o le chiavi.

**Apertura della home.** La notizia grande in cima cambia da sola man mano che escono gli articoli: un articolo con `evidenza: true` resta in apertura solo nelle prime 24 ore dall'uscita; poi va in apertura il più recente con la foto, se è uscito nelle ultime 48 ore; altrimenti il più recente in assoluto (regole in `lib/contenuti/evidenza.ts`).

**Calcio e futsal: più notizie, non tutte in home (Alex, 12/12).** Nelle sezioni calcio e futsal le notizie escono più spesso: ogni giorno almeno 2 tra calcio e futsal, in più delle 2 del sito, e nei giorni di gara anche un resoconto per ogni partita. Le notizie minori (il resoconto di una sola partita, le brevi, i numeri della giornata, le notizie FSGC più piccole) hanno `home: false` nel frontmatter: escono in /calcio o /futsal, nelle pagine di squadra e di partita, in /notizie e nel feed, ma non in home. In home restano il pezzo principale della giornata, le notizie grandi e gli altri sport.

**Tabellone della Coppa** (`/calcio/coppa` e `/futsal/coppa`). Si aggiorna da solo dalla pagina della Coppa sul sito della federazione: risultati di andata e ritorno, chi passa, la detentrice ammessa ai quarti, la prossima gara, la classifica marcatori, l'albo d'oro; sotto, la Supercoppa (gara e albo d'oro, dalla sua pagina sul sito della federazione). Quando la federazione annuncia un sorteggio (es. le semifinali) prima di metterlo nel tabellone, si scrive in `lib/dati/coppa-sorteggi.ts` (per sport) con la fonte; appena il tabellone lo mostra, vale la pagina della federazione.

## Le foto

- Per il calcio e il futsal si usano le foto del catalogo FantaTitano: foto FSGC scelte a mano, con fotografo e soggetto verificati.

  ```bash
  node scripts/foto-catalogo.mjs club cailungo                  # giocatori con foto, con la nota «chi si vede»
  node scripts/foto-catalogo.mjs giocatore cailungo_25          # le foto di un giocatore
  node scripts/foto-catalogo.mjs squadra cailungo               # le foto di gruppo
  node scripts/foto-catalogo.mjs scarica giocatore cailungo_25 1 cailungo-bua
  ```

  L'ultimo comando salva la foto in `public/foto/<anno>/`, già ridimensionata e senza dati EXIF, e stampa il blocco `foto:` da incollare. Bisogna sempre guardare la foto prima di pubblicarla.
- La federazione scrive in fondo ai suoi comunicati che le sue foto sono «liberamente utilizzabili, riconoscendo i diritti di immagine alla ©FSGC» (Alex le ha ammesse il 06/12). Se il catalogo non ha la foto giusta, per esempio per le Nazionali, si può usare la foto di un articolo FSGC. Il fotografo è nella didascalia dell'articolo («©FSGC/Pruccoli | …»). La foto va ridimensionata a 1024 px, senza dati EXIF.
- Il credito è sempre «© FSGC / Nome fotografo», sotto la foto. Le foto il cui credito è solo «©FSGC», senza il nome, non si usano.
- Se il titolo o la didascalia nominano un giocatore, la foto deve essere davvero lui. Altrimenti si usa una foto di squadra o nessuna foto.
- Le foto di altre testate (San Marino RTV, giornali, siti) non si usano, nemmeno citandole: sono loro. Neanche quelle del Flickr del CONS, che sono «tutti i diritti riservati», finché non arriva un permesso scritto.
- **Altri sport: foto libere da Wikimedia Commons.** Solo licenze CC0, pubblico dominio, CC BY e CC BY-SA (mai NC o ND). Le trova e le scarica lo script, che salta tutto il resto:

  ```bash
  node scripts/foto-commons.mjs                                    # tutte le categorie dello sport di San Marino → foto-libere/
  node scripts/foto-commons.mjs --categoria "San Marino Baseball games"
  node scripts/foto-commons.mjs --cartella ~/Desktop/foto-libere   # in un'altra cartella (per Instagram)
  ```

  Ogni foto esce a 1600 px senza dati EXIF. In `foto-libere/CREDITI.md` c'è il credito pronto. Le stesse foto, con i crediti, sono anche su Drive per Instagram: https://drive.google.com/drive/folders/13ht0OijQ804QLLxlPzBl3yq6bcVIBA1H Per usarla in un articolo si copia in `public/foto/<anno>/` e nel frontmatter si scrive:

  ```yaml
  foto:
    file: /foto/2026/stadio-baseball-serravalle.jpg
    fotografo: Biello di Biella
    fonte: Wikimedia Commons
    licenza: CC BY-SA 3.0
    link: https://commons.wikimedia.org/wiki/File:...
    ritrae: ambiente
    alt: ...
    didascalia: Foto d'archivio   # solo per le foto vecchie; per le altre niente didascalia
  ```

  Su Instagram il credito va nella didascalia: «Foto: Nome / Wikimedia Commons, CC BY-SA 3.0». Quando un post Instagram rimanda a un articolo, la foto Commons del post va anche nell'articolo, nel campo `foto` con `fotografo`, `fonte`, `licenza` e `link` (Andrea, 11/12): così il link completo sta sotto la foto sul sito, e la didascalia del post si chiude solo con «Foto: Nome / Wikimedia Commons, licenza», senza l'indirizzo lungo e senza rimandi al link. Con CC BY-SA, una grafica fatta modificando la foto si pubblica con la stessa licenza.
- **Foto Commons senza descrizione (Andrea, 12/12).** Sotto una foto di Wikimedia Commons c'è solo il credito, sul sito e nelle schede dell'archivio: niente `didascalia` che descrive la foto (come «Un pallone entra nel canestro»). Le descrizioni si scrivono solo per le foto vere che possiamo pubblicare: FSGC, federazioni (FSRS, FAMS, FSC), nostre o con permesso scritto. Le uniche parole ammesse sono «Foto d'archivio» per le foto vecchie e «ritagliata» se la foto è stata tagliata: con CC BY 4.0 e CC BY-SA le modifiche vanno dichiarate («Foto ritagliata», «Foto d'archivio (ritagliata)»). L'`alt` resta sempre, perché serve a chi non vede la foto.
- Nelle foto di gruppo o di gara (rally, Giro d'Italia) non si nominano piloti o atleti in didascalia se la descrizione su Commons non dice chi sono. Le foto con il marchio di un altro sito sopra non si usano.
- **Roller e automobilismo: foto dei comunicati FSRS e FAMS.** La federazione roller (FSRS) ha dato il via libera scritto il 9/12: ha l'autorizzazione degli atleti per nomi e foto, e i comunicati arrivano da ufficiostampa.roller@gmail.com. La federazione automobilismo (FAMS) ci ha messo tra i destinatari dei comunicati stampa il 10/12 (da press@fams.sm). Per Alex (10/12) le foto che le due federazioni allegano ai comunicati si possono usare: nel frontmatter `fonte: FSRS` o `fonte: FAMS`; il nome del fotografo non serve (se il comunicato lo dà, si mette: «© FAMS / Nome»), il credito è «© FSRS» o «© FAMS». Si usano solo le foto allegate ai comunicati, ridimensionate a 1024 px e senza dati EXIF, e solo se ritraggono davvero chi nominano. I minorenni non si nominano in didascalia né nel testo, anche se la Federazione ha l'autorizzazione.
- **Sport speciali: notizie e foto della FSSS (Alex, 18/12).** La Federazione Sammarinese Sport Speciali ha dato il via libera scritto il 17/12, in risposta alla nostra richiesta del 9/12: possiamo pubblicare notizie e risultati dei suoi comunicati, riscritti da noi e con la Federazione come fonte; possiamo usare le foto che diffonde, solo per articoli sulle sue attività; ci mette nella lista dei comunicati stampa (da info@fsss.sm). Nel frontmatter `fonte: FSSS`. Il credito è «© FSSS / Nome fotografo», perché ci siamo impegnati a citare Federazione e fotografo; se il comunicato non dà il fotografo, «© FSSS». Foto ridimensionate a 1024 px e senza dati EXIF, solo se ritraggono davvero chi nominano. Gli impegni presi con la Federazione: i minorenni non si nominano mai (né testo, né didascalie, né indirizzo), gli errori segnalati si correggono subito e una foto si toglie appena la Federazione lo chiede. Archivio: cartella `sport-speciali`.
- **Atletica: notizie e foto della FSAL (Alex, 19/12).** La Federazione Sammarinese Atletica Leggera ha dato il via libera scritto il 18/12, in risposta alla nostra richiesta del 9/12: possiamo pubblicare i suoi comunicati, riscritti da noi e con la Federazione come fonte, e usare le sue foto per gli articoli sulle sue attività, con i crediti; ci mette nella lista dei comunicati stampa (da info@fsal.sm). Nel frontmatter `fonte: FSAL`. Il credito è «© FSAL / Nome fotografo»; se il comunicato non dà il fotografo, «© FSAL». Valgono le stesse regole e gli stessi impegni della FSSS: foto a 1024 px senza dati EXIF e solo se ritraggono davvero chi nominano, minorenni mai nominati, errori corretti subito, foto tolte su richiesta. Archivio: cartella `atletica`, che ora accetta FSAL oltre a Commons.
- **Ciclismo: foto della FSC (Alex, 11/12).** La federazione del ciclismo (FSC) ci ha risposto e per Alex le sue foto si possono usare: quelle delle gallerie e delle notizie di fsc.sm e quelle allegate ai suoi comunicati. Nel frontmatter `fonte: FSC`, credito «© FSC» (con « / Nome» se la pagina o la firma sulla foto danno il fotografo). Le foto scelte stanno nell'archivio, cartella `ciclismo`; prima di usarne una nuova si mette lì con `--prepara` e una scheda. Le foto con ragazzi delle categorie giovanili non si prendono, e nessuno si nomina se la pagina della FSC non dice chi è; i minorenni mai.
- **Comunicati per mail.** I comunicati delle federazioni che arrivano alla mail della redazione sono fonti ufficiali: si scrive l'articolo subito, con un testo nostro, senza aspettare RTV o altre testate (Alex, 10/12). Se il comunicato non è anche su una pagina web, nel campo `fonti` si scrive solo il nome, senza `url` (es. `- nome: FAMS, comunicato stampa n. 10`). I dati di contatto in fondo ai comunicati (indirizzi, telefoni) non si riportano da nessuna parte, e i PDF dei comunicati non si mettono nel repo.
- **Archivio foto (Alex, 10/12).** Le foto che possiamo usare stanno in `public/foto/archivio/<cartella>/`, una cartella per sport: calcio, futsal, basket, pallavolo, baseball, ciclismo, motori, tennis, nuoto, atletica, tiro, hyrox, roller, sport-speciali, apnea, bowling, biliardo, pesistica, ginnastica, taekwondo, altri-sport. Ogni foto ha la sua scheda in `content/archivio-foto.json`, con gli stessi campi della foto di un articolo (`file`, `fonte`, `fotografo` se serve, `ritrae`, `alt`, `didascalia`, che per le foto Commons non c'è) più `sport`, `persone` (chi si vede, per cercarla), `evento`, `origine` (da dove arriva: comunicato, pagina) e `aggiunta` (la data). Ogni cartella accetta solo le sue fonti: FSGC per calcio e futsal, FAMS per i motori, FSRS per il roller, FSC (o Commons) per il ciclismo, FSSS (o Commons) per gli sport speciali, FSAL (o Commons) per l'atletica, Wikimedia Commons per tutti gli altri sport (regole in `scripts/archivio-foto.mjs`; i test le controllano).
  - Prima di scrivere un articolo si cerca nell'archivio: `node scripts/archivio-foto.mjs motori` (una cartella) o `--cerca mazza` (una persona). `--frontmatter <file>` stampa il blocco `foto:` da incollare.
  - Una foto nuova (allegata a un comunicato, scaricata da Commons) entra così: `node scripts/archivio-foto.mjs --prepara <immagine> motori/nome-della-foto.jpg` la ridimensiona a 1024 px e toglie l'EXIF; poi si aggiunge la scheda e si lancia `--controlla`. Si mettono in archivio anche le foto dei comunicati che non usiamo subito.
  - Per calcio e futsal resta prima di tutto il catalogo FantaTitano (`scripts/foto-catalogo.mjs`). Le foto già pubblicate in `public/foto/2026/` restano lì: gli articoli e i post già condivisi usano quegli indirizzi.
- **Articoli senza foto: copertina grafica.** Se nel frontmatter non c'è `foto:`, il sito mette da solo la copertina illustrata dello sport (`public/copertine/<sport>.jpg`, 1600×900). Le copertine sono disegnate in Figma nel file «Titan Pulse — copertine sport» (https://www.figma.com/design/tFJA0pwagwoL6Z5vMLeB5m): per cambiarne una si modifica lì e si esporta di nuovo con lo stesso nome. Per WhatsApp e i social crea anche l'immagine di condivisione con titolo, sport e logo (`/condivisione/<slug>`). Meglio la grafica che una foto che non c'entra.
- **Squadre dell'articolo.** Gli articoli collegati a una partita (`partita` o `partite`) compaiono da soli nella pagina delle due squadre (`/calcio/squadra/<id>`). Per gli altri (mercato, interviste, società) si scrive nel frontmatter `squadre: [folgore]`, con l'id come negli indirizzi. Conta lo `sport` dell'articolo: calcio e futsal hanno gli stessi id.

## Le fonti

`node scripts/fonti.mjs` elenca le notizie nuove sullo sport di San Marino. Non scarica testi né foto: solo titolo, riassunto e indirizzo. Le fonti (scelte da Alex, 06/12):

- **tutti gli sport**: San Marino RTV, GiornaleSM, Libertas, Comitato Olimpico (CONS);
- **solo calcio e futsal**: il sito della federazione calcio (FSGC);
- **basket**: per ora solo il Basket 2000 San Marino (Divisione Regionale 2 dell'Emilia-Romagna, girone F). Risultati e classifica si verificano sul sito della federazione italiana, fip.it, sezione Risultati (Andrea, 07/12). Lo script legge da solo le partite del Basket 2000 dai dati ufficiali FIP (fonte «FIP, risultati ufficiali»: risultato, se è già omologato, posto in classifica). Il resoconto settimanale con parziali e marcatori è nella newsletter DR2 del comitato FIP Emilia-Romagna (emiliaromagna.fip.it, esce il martedì): i fatti si prendono da lì, il testo si scrive da capo. Dei dati FIP si usano solo squadre, punteggi, date e campi: mai arbitri, dirigenti o indirizzi. PlayBasket aiuta a trovare la partita ma non è una fonte ufficiale (e non si lascia leggere dai programmi).
- **hyrox**: le gare di fitness racing HYROX, con gli atleti di San Marino (Alex, 08/12). Tempi e posizioni si verificano sulle classifiche ufficiali (results.hyrox.com: stagione, tappa, poi ricerca per cognome). La pagina della sezione è `/altri-sport/hyrox`; ogni sport degli «altri» ha la sua pagina `/altri-sport/<sport>`.

Una notizia di un'altra testata si può riprendere solo così:

- **Fatti verificati.** I risultati del campionato si controllano sui referti ufficiali (i dati del sito), il resto sulla fonte più vicina al fatto: federazione, comitato olimpico, società. Se due fonti non sono d'accordo, vale quella ufficiale; se non si può verificare, non si scrive.
- **Testo nostro.** Si scrive da capo, con un taglio nostro: numeri, classifica, contesto. Non si parafrasa frase per frase.
- **Citazioni.** Una dichiarazione si riporta solo tra virgolette, breve, e dicendo a chi è stata rilasciata («ha detto a San Marino RTV»).
- **Fonte citata.** Nel frontmatter va il campo `fonti`, che compare in fondo all'articolo:

  ```yaml
  fonti:
    - nome: San Marino RTV
      url: https://www.sanmarinortv.sm/sport/...
  ```

Dopo aver scritto o scartato una notizia, la si segna come vista, così non torna nell'elenco:

```bash
node scripts/fonti.mjs --segna https://... https://...
```

## Bozze automatiche

Ogni mattina una sessione automatica di Claude prepara le bozze dalle fonti e apre una pull request. Alex la guarda nell'anteprima e fa il merge di quello che va bene. Questa è la procedura che segue.

1. Legge `CLAUDE.md` e questa guida.
2. Lancia `node scripts/fonti.mjs --giorni 2`.
3. Salta le notizie già proposte nei rami `bozze/...` non ancora uniti a `main`. Per vederle: `git fetch origin 'refs/heads/bozze/*:refs/remotes/origin/bozze/*'`, poi per ogni ramo `git show origin/<ramo>:content/fonti-viste.json`.
4. Sceglie solo sport di San Marino: squadre, atleti, nazionali, federazioni e manifestazioni di San Marino. Scarta:
   - doppioni (la stessa notizia da più fonti diventa un solo articolo, con tutte le fonti);
   - annunci di dirette TV;
   - pubblicità di altri giochi o prodotti;
   - politica che non riguarda lo sport;
   - sport italiano senza atleti o squadre di San Marino;
   - notizie già raccontate da un articolo del sito.
5. Per ogni notizia scelta apre la pagina originale e verifica i fatti come sopra (per il campionato del Titano anche referti e dati del sito). Se non riesce a verificare, scarta e lo scrive.
6. Scrive l'articolo in `content/articoli/`, da 150 a 350 parole:
   - frontmatter completo: `titolo`, `sommario`, `data` (adesso), `sport`, `fonti`;
   - niente `evidenza`; per calcio e futsal le notizie minori con `home: false` (regola «Calcio e futsal: più notizie, non tutte in home»);
   - foto solo per calcio e futsal: prima il catalogo FantaTitano, poi la foto dell'articolo FSGC, con le regole sopra; per roller, automobilismo, ciclismo, sport speciali e atletica le foto di FSRS, FAMS, FSC, FSSS e FSAL (regole sopra), cercando prima nell'archivio foto; per gli altri sport nessuna foto (il sito mette la copertina grafica);
   - stile del sito: frasi brevi, niente aggettivi inutili, nomi completi alla prima citazione.
7. Segna come viste tutte le notizie considerate, scritte e scartate (`--segna`).
8. Lancia `npm test` e `npm run build`.
9. Crea il ramo `bozze/AAAA-MM-GG`, fa commit e push (Vercel crea da solo l'anteprima del ramo). Poi apre la pull request «Bozze del <giorno>» con `gh pr create`, se può. Altrimenti lascia il link per aprirla: `https://github.com/jefebcn/sportnews/compare/main...bozze/AAAA-MM-GG?expand=1`. Nel testo mette:
   - per ogni bozza, il titolo e gli indirizzi delle fonti;
   - le notizie scartate, con il motivo.
10. Non fa mai push su `main` e non fa mai merge: decide Alex.

Push automatico (Alex, 12/12): in `.claude/settings.json` il comando `git push origin HEAD:main` è permesso senza conferma, perché gli articoli della routine quotidiana vadano online da soli. Vale solo per le sessioni che lavorano per Alex o Andrea; le bozze automatiche restano sul loro ramo e non fanno mai push su `main`.

Se non ci sono notizie nuove, non apre nessuna pull request.

## Instagram

Il profilo ufficiale è @titanpulsesport. I post si preparano in `content/social/`: un file per post, in testa la grafica e sotto la didascalia. La grafica (1080×1350) si fa con

```
node scripts/post-instagram.mjs content/social/<nome>.md
```

ed esce in `public/social/<nome>.png`. Una volta online ha un indirizzo pubblico, che serve a Buffer.

- Struttura dei modelli della redazione: foto a tutto schermo, logo in alto a sinistra con il credito «© FSGC / Nome fotografo» sotto, sfumatura navy in basso e titolo su 2 righe (seconda riga in azzurro).
- Etichetta dello sport in alto a destra, solo se non è calcio.
- Lime nelle grafiche social solo per FINALE, MVP, citazioni e tennis (Andrea, 06/12).
- Il viola di FantaTitano non entra mai nelle grafiche.
- Le foto seguono le stesse regole del sito. Le persone stanno al centro dell'immagine e la foto non si ingrandisce. Per una foto orizzontale lo script la mette intera e nitida, a tutta larghezza, con dietro la stessa foto sfocata (Andrea, 06/12). Le foto già usate da FantaTitano si possono riusare qui (Andrea, 06/12).
- Didascalia: titolo, poi 1-3 righe di fatti, poi «📸 © FSGC / Nome fotografo» e gli hashtag. Al massimo 1-2 emoji, niente inviti a commentare o taggare.
- Le citazioni sono parole vere, con chi le ha dette e dove.
- Su Buffer i post del piano settimanale approvato si programmano direttamente (Andrea, 06/12). Il piano Buffer gratuito tiene al massimo 10 post programmati: quando si liberano posti si programmano i successivi. Quello che è fuori dal piano approvato si crea come bozza e lo decide la redazione.

### Grafiche di fine giornata (calcio)

Appena finiscono le partite di una giornata del campionato del Titano, le grafiche si fanno con i dati della federazione, senza aspettare FantaTitano (Andrea, 10/12):

```
npx vite-node --config scripts/giornata/vite.config.mjs scripts/giornata/dati.ts 13
node scripts/giornata/grafiche.mjs 13
```

Il primo comando legge calendario, classifica ufficiale e pagine delle partite su fsgc.sm e scrive `social/giornate/13.json`. Dice se manca qualche partita o se i punti non coincidono con la classifica ufficiale: in quel caso si aspetta o si controlla prima di pubblicare. Il secondo disegna in `public/social/`:

- `giornata-13-1-risultati.png`: i risultati in una griglia sopra la foto del migliore della giornata (o di un giocatore che ha segnato), ogni volta una foto diversa;
- `giornata-13-2-top11.png`: la squadra della giornata del Voto Titano (la formula di FantaTitano sui referti ufficiali), nel modulo con il totale più alto tra quelli di `lib/dati/schieramento.ts`, con gol e assist;
- `giornata-13-3-classifica.png`: la classifica a colori, una riga per squadra;
- `giornata-13-4-marcatori.png`: la classifica marcatori, a pari gol prima chi ha più assist;
- `giornata-14-partite.png`: le partite della giornata dopo, con giorno, ora e campo.

Le regole (Andrea e Alex, 10/12):

- Ogni tipo di post ha sempre lo stesso stile: tabellone per le partite, righe a colori per la classifica, foto con griglia per i risultati.
- Si scrive sempre «13ª giornata», mai «dopo 13 giornate».
- Le maglie sono una sola maglia bianca senza scritte (`assets/social/maglia-base.webp`), colorata dallo script con il colore della squadra; il numero sta a metà petto. Niente stemmi né sponsor.
- La foto dei risultati la sceglie la redazione: deve essere davvero il giocatore nominato, con il fotografo; se è di un'altra partita si aggiunge `--archivio` («foto d'archivio»):

```
node scripts/giornata/grafiche.mjs 13 --foto public/foto/2026/<file>.jpg --fotografo <Nome> --giocatore "<Nome Cognome>" --frase "<cosa ha fatto>" --archivio
```

  Senza `--foto` lo sfondo è un campo disegnato. `--centro "50% 20%"` sposta il punto della foto che resta al centro.
- Nella federazione due giocatori possono avere lo stesso nome breve (i fratelli Augusto e Azael Garcia Rufer della Folgore): gol e voti si contano dal link del giocatore, non dal nome, e nella Top 11 chi ha il nome breve uguale a un altro compare col nome intero.

### Articoli in uscita (per Buffer)

Sul sito escono almeno 2 articoli al giorno, programmati con la data futura (Alex, 08/12). L'elenco di quelli in uscita da oggi ai prossimi 7 giorni è in `social/in-uscita.md`: ora, titolo, sommario, link, foto con credito (o copertina dello sport) e fonti. Lo scrive `node scripts/in-uscita.mjs` e la routine quotidiana lo aggiorna ogni mattina dopo aver programmato gli articoli: non si modifica a mano. Chi prepara i post su Buffer parte da lì; un articolo è online solo dall'ora indicata.

### Ritmo

Ogni giorno due post, alle 12:00 e alle 18:00, e due storie, alle 9:30 e alle 20:00; nei giorni di gara il post dei risultati va a fine partite, senza una storia doppione (Andrea, 10/12). Fuori dal weekend al massimo un post al giorno di calcio o futsal: l'altro è su un altro sport (volley, basket, tennis, ciclismo, atletica, motori, roller, eventi). Se non c'è una notizia vera, un numero o una curiosità verificata, mai riempitivi.

Più notizie fuori dal calcio (Andrea, 10/12): ogni giorno almeno un post e almeno una storia su altri sport (basket, volley, motori, roller, tennis, ciclismo, atletica, nuoto, tiro, baseball, hyrox, eventi), e nei giorni senza partite di calcio o futsal tutti i posti sono di altri sport. Il calcio esce solo con la scaletta qui sotto, senza post in più.

Ogni notizia importante che esce sul sito va anche su Instagram (Andrea, 10/12), con un post che rimanda all'articolo: mai prima che l'articolo sia online (`social/in-uscita.md` dice l'ora), e tra più notizie si segue l'ordine di uscita sul sito. Post con foto a tutta pagina e poco testo (titolo, una riga, «Leggi di più su titanpulse.site»), credito della foto solo in didascalia.

La scaletta di calcio e futsal (Andrea, 10/12), pensata per non riempire il profilo. Calcio e futsal restano sempre in post separati, mai insieme; per ogni sport due post a giornata: «Domani si torna in campo» e un carosello con tutto il resto.
- **Calcio.** Il giorno prima della prima partita, alle 12, il post «Domani si torna in campo» con tutte le partite della giornata: di solito venerdì, giovedì se c'è un anticipo il venerdì. Così post e storia non escono mai lo stesso giorno (Andrea, 10/12). Il giorno di gara alle 9:30 la storia «Oggi si gioca» con le partite di quel giorno. Il giorno dopo l'ultima partita (di solito lunedì alle 10:30) un carosello di 4 pagine: risultati, squadra della giornata, classifica, marcatori (`grafiche.mjs` li numera in quest'ordine). Lo prepara il promemoria della domenica alle 18, a partite finite, e lo programma subito; poi avvisa Andrea in chat con le immagini (le notifiche sul telefono per ora non arrivano), e lui può fermarlo rispondendo «ferma» o mettendolo in bozza dall'app di Buffer.
- **Futsal.** Il giorno prima della prima partita (di solito domenica alle 12) il post «Domani si torna in campo» del futsal con tutta la giornata, anche la partita del martedì. Lunedì alle 9:30 la storia «Oggi si gioca» con le partite del lunedì; la partita sola del martedì non ha una storia sua, è già nel post. Il giorno dopo l'ultima partita (il mercoledì alle 10:30 se finisce il martedì) un carosello di 3 pagine: risultati, classifica, marcatori, programmato appena pronto e con l'avviso in chat ad Andrea come per il calcio. La squadra della giornata del futsal solo se ci sono i dati: oggi la federazione non pubblica le formazioni del futsal, quindi niente voti.
- **Coppa.** Storia alle 9:30 il giorno della partita e storia con il risultato la mattina dopo; il post solo per finali o qualificazioni.
- **Niente doppioni.** Nessuna storia dei risultati di campionato (i risultati sono nel carosello), niente risultati parziali, niente storie «domani». I risultati non si programmano prima: li prepara la redazione a partite finite.
- **Stile.** Il futsal ha colori suoi, petrolio e turchese, diversi dal blu notte del calcio. Il turchese è `#14B8A6` sul sito e `#2CE0C8` nelle grafiche Instagram: la differenza è voluta, perché sullo sfondo petrolio scuro il turchese più chiaro si legge meglio (Andrea, 11/12). Sfondo di «Oggi si gioca»: per il calcio sempre un campo in erba verde, per il futsal sempre un campo da futsal; `grafiche.mjs` li fa girare da solo (`--sfondo` per sceglierne uno) e stampa il credito da mettere nella didascalia. Gli orari si scrivono aperti, senza rettangolo attorno. Nelle righe delle partite («Oggi si gioca», «Domani si torna in campo») l'orario sta sulla stessa riga dei nomi delle squadre, ben in linea, e il campo è scritto piccolo sotto l'orario senza spostarlo (Andrea, 14/12).
- **Colori degli sport (Andrea, 11/12).** Ogni sport ha un colore suo, diverso da tutti gli altri, in `lib/colori-sport.json`: lo leggono il sito e gli script dei post Instagram, e anche nelle grafiche fatte a mano il pallino e l'accento usano quel colore (unica eccezione il turchese del futsal, qui sopra). Il tennis resta lime. Tutti colori accesi, niente toni spenti come marrone o grigio (Andrea, 14/12).
- **Foto dei risultati.** Ogni giornata una foto diversa, possibilmente del migliore della giornata: senza `--foto` lo script dice chi è (voto più alto nel calcio, più gol nel futsal); `social/foto-risultati.json` tiene le foto già usate e lo script avvisa se una torna. Nel futsal le foto dei singoli sono poche: con una foto di squadra `--squadra <id>` al posto di `--giocatore`.
- **Squadra della giornata.** Accanto alla maglia il pallone per i gol e la scarpetta per gli assist, con il numero se sono più di uno.
- Comandi del futsal: `dati.ts 13 --futsal` scrive `social/giornate/futsal-13.json`, poi `grafiche.mjs 13 --dati social/giornate/futsal-13.json` (i file si chiamano `futsal-giornata-…`).

Il piano gratuito di Buffer tiene 10 post programmati, meno di tre giorni: ogni mattina un'attività programmata riempie i posti liberi e manda il resoconto ad Andrea. Non cancella mai post.

### Senza foto

Quando non c'è una foto dell'argomento, si usa la copertina illustrata dello sport (`public/copertine/<sport>.jpg`), sul sito e su Instagram («copertina: atletica» nel post). Il castello è `altro`, per gli argomenti senza uno sport preciso (Andrea, 07/12).

Nelle grafiche di calcio e futsal con dati (risultati, classifiche, numeri) senza foto né copertina, lo sfondo è una foto di un campo, sotto un velo scuro: `public/sfondi/`, 6 di calcio e 4 di futsal (senza persone riconoscibili), da Wikimedia Commons con licenza libera (autore e licenza in `public/sfondi/crediti.json`). Lo script sceglie da solo e stampa il credito «Foto di sfondo: Autore / Wikimedia Commons, licenza», che va solo nella didascalia, mai sulla grafica (Andrea, 10/12); «sfondo: calcio-linee» ne sceglie una, «sfondo: false» torna al campo disegnato. Quando si aggiungono sfondi la scelta automatica cambia: per questo ogni post già fatto ha il suo «sfondo:» scritto, così il credito in didascalia resta giusto. Mai foto prese da Pinterest o da altri siti (Andrea, 08/12).
