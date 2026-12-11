# Titan Pulse

Portale di notizie sportive su San Marino (titanpulse.site), testata indipendente. Per chi scrive: `REDAZIONE.md`.
Next.js (App Router) + TypeScript + Tailwind. Gli articoli sono file MDX nel repo, senza CMS.

## Avvio in locale

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # controllo testi + prove + tipi
npm run build      # build di produzione (fa prima il controllo testi)
```

## Scrivere un articolo

1. Copia `content/articoli/modello-articolo.mdx` con un nome nuovo, `minuscolo-con-trattini.mdx`. Il nome diventa l'indirizzo `/notizie/<nome>`.
2. Compila il frontmatter: titolo, sommario, data, sport, rubrica, partita collegata, foto. Togli `bozza: true`.
3. Le foto vanno in `public/foto/AAAA/`. Il campo `fotografo` è obbligatorio e diventa «© FSGC / Nome». Se il titolo nomina un giocatore, la foto deve ritrarre davvero lui; altrimenti usa una foto di squadra o nessuna foto.
4. Un articolo con data futura resta nascosto fino a quel giorno.

Il build si ferma se:
- un campo è sbagliato o manca il fotografo;
- un'immagine è scritta in Markdown invece che con `<Foto>`;
- compare un nome vietato («Campionato Sammarinese», «sammarinese», «Coppa Titano», «referto FSGC») o un invito a commentare o taggare.

Il controllo è in `scripts/controlla-testi.mjs`.

## Da dove vengono i dati

| Cosa | Fonte (sola lettura) | Aggiornamento |
|---|---|---|
| Calendario e risultati del calcio | `src/calendario-dati.js` del repo FantaTitano | ogni 10 minuti |
| Referti (marcatori, arbitro) | `src/eventi-dati.js`, `src/listone-dati.js`, `src/listone-extra.js` | ogni 10 minuti |
| Futsal | `src/futsal-dati.js` | ogni 10 minuti |
| Nomi e colori delle squadre | `CLUBS` in `src/data.js` | ogni 10 minuti |
| Punteggi in diretta | tabella `partite_live` del Supabase di FantaTitano, con la chiave pubblica | 30 s (server), 60 s (pagina) |

- I file di FantaTitano li generano i suoi script `scripts/importa-*.py` a partire dai referti ufficiali.
- Si scaricano da `raw.githubusercontent.com` e si leggono **come dati, senza eseguirli** (`lib/dati/letterali.ts`).
- Se il download fallisce, resta online l'ultima versione buona della pagina.
- Questo sito non scrive mai né nel repo FantaTitano né nel suo database.
- La classifica la calcola il sito (3-1-0). A pari punti per ora ordina per differenza reti e gol fatti, finché non ci sono i criteri ufficiali di parità.

## Variabili d'ambiente (Vercel → Settings → Environment Variables)

Vedi `.env.esempio`. Nessun valore va nel repo.

| Variabile | A cosa serve |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | indirizzo del sito, per canonical e sitemap (es. `https://titanpulse.site`) |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | barra live; senza queste la barra mostra solo orari e risultati finali |
| `FANTATITANO_RAW_BASE` | facoltativa, per leggere i dati da un altro ramo |
| `ADMIN_PASSWORD` | password della sezione `/admin`; senza, la sezione non esiste (404) |
| `ADMIN_UTENTE` | facoltativa, nome utente di `/admin` (se manca: `admin`) |
| `VERCEL_ANALYTICS_TOKEN` | facoltativa, token Vercel per vedere le visite (Web Analytics) in `/admin` |

## Sezione admin

`/admin` è il quadro della redazione, in sola lettura: articoli programmati e bozze, articoli da ricontrollare (lunghezza, foto fuori posto), rubriche uscite e mai uscite, stato dei dati di calcio, futsal e barra live, link alle pull request.

- È protetta da utente e password (`proxy.ts`). La password sta solo nella variabile `ADMIN_PASSWORD` su Vercel: senza, `/admin` risponde 404.
- Non è nella sitemap e i motori di ricerca non la indicizzano.

## Avviso cookie

Alla prima visita compare un avviso in basso (`components/AvvisoCookie.tsx`). Il sito non usa cookie di profilazione, pubblicità o statistiche, quindi l'avviso informa e basta: «Ho capito» lo chiude e il browser lo ricorda in `localStorage`. Se un giorno si aggiungono strumenti che richiedono consenso, l'avviso va rifatto con «Accetta» e «Rifiuta» e la costante `VERSIONE` va cambiata, così ricompare a tutti.

## Struttura

```
app/                pagine (homepage, notizie, calcio, futsal, altri-sport, rubriche, live, info, admin, api/live)
components/         blocchi grafici (barra live, card, risultati, classifica, box FantaTitano, footer)
content/articoli/   articoli MDX
content/rubriche.ts le otto rubriche fisse
lib/dati/           lettura dei dati FantaTitano, classifica, live
lib/contenuti/      lettura e controllo degli articoli
public/brand/       loghi (non si ridisegnano)
scripts/            controllo dei testi, fonti (fonti.mjs), foto del catalogo (foto-catalogo.mjs)
tests/              prove (vitest)
```

## Identità visiva

| Elemento | Valore |
|---|---|
| Sfondo | blu notte `#0A1430` |
| Brand | azzurro `#2EA8FF` |
| Testi e link su bianco | azzurro profondo `#0B6FCC` |
| Solo live, finale, MVP | lime `#C8FF2E` |
| Sfondi chiari | ghiaccio `#EEF4FA` |
| Solo nel box FantaTitano | viola `#4B06FC` |

- Font: Barlow Condensed 800-900 corsivo maiuscolo per titoli e numeri, Montserrat per i testi.
- Etichette sport: calcio `#2EA8FF`, futsal `#14B8A6` (turchese, come le grafiche del futsal; Andrea, 10/12), basket `#FF9F1C`, ciclismo `#FFD23F`, motori `#B8C2D6`, tennis `#C8FF2E`.
- Stemmi di terzi solo con permesso: finché non arriva, le squadre si mostrano con nome e colore.

## Fasi

- **Fase 1 (fatta)**: homepage, articolo, risultati, classifica, calendario, footer.
- **Fase 2**: pagine partita, squadra e giocatore generate dai dati.
