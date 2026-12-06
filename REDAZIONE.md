# Redazione di Titan Pulse

Guida per chi scrive sul sito, anche da un altro account Claude. Le regole sono in `CLAUDE.md`, che Claude Code legge da solo all'apertura del repo; come scrivere un articolo è in `README.md`.

## Come si lavora

1. Alex aggiunge il collaboratore al repo GitHub `jefebcn/sportnews` (Settings → Collaborators).
2. Il collaboratore apre Claude Code (web, app o terminale) con il suo account, collega GitHub e sceglie il repo.
3. Il collaboratore autorizzato da Alex lavora direttamente su `main`.
4. Prima del push: `npm test` e `npm run build` devono passare. Niente force-push.
5. Con il push su `main` il sito va online in un paio di minuti: dopo, si controlla la pagina pubblicata, anche da telefono.
6. Le bozze automatiche (sotto) restano su un ramo con pull request, e le pull request le unisce solo Alex.

Nessuno, oltre ad Alex, tocca Vercel, le variabili d'ambiente o le chiavi.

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
- Le foto di altre testate (San Marino RTV, giornali, siti) non si usano, nemmeno citandole: sono loro. Vale anche per gli altri sport: senza una foto nostra o con permesso scritto, l'articolo esce senza foto.

## Le fonti

`node scripts/fonti.mjs` elenca le notizie nuove sullo sport di San Marino. Non scarica testi né foto: solo titolo, riassunto e indirizzo. Le fonti (scelte da Alex, 06/12):

- **tutti gli sport**: San Marino RTV, GiornaleSM, Libertas, Comitato Olimpico (CONS);
- **solo calcio e futsal**: il sito della federazione calcio (FSGC).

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
   - niente `evidenza`;
   - foto solo per calcio e futsal: prima il catalogo FantaTitano, poi la foto dell'articolo FSGC, con le regole sopra; per gli altri sport nessuna foto;
   - stile del sito: frasi brevi, niente aggettivi inutili, nomi completi alla prima citazione.
7. Segna come viste tutte le notizie considerate, scritte e scartate (`--segna`).
8. Lancia `npm test` e `npm run build`.
9. Crea il ramo `bozze/AAAA-MM-GG`, fa commit e push (Vercel crea da solo l'anteprima del ramo). Poi apre la pull request «Bozze del <giorno>» con `gh pr create`, se può. Altrimenti lascia il link per aprirla: `https://github.com/jefebcn/sportnews/compare/main...bozze/AAAA-MM-GG?expand=1`. Nel testo mette:
   - per ogni bozza, il titolo e gli indirizzi delle fonti;
   - le notizie scartate, con il motivo.
10. Non fa mai push su `main` e non fa mai merge: decide Alex.

Se non ci sono notizie nuove, non apre nessuna pull request.
