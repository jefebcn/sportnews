/**
 * Il frontmatter di un articolo (content/articoli/*.mdx). Un campo sbagliato ferma il build:
 * meglio un errore in redazione che una pagina pubblicata male.
 */
import { z } from 'zod';
import { ELENCO_SPORT } from '@/lib/sport';
import { RUBRICHE } from '@/content/rubriche';

const slugRubriche = RUBRICHE.map((r) => r.slug) as [string, ...string[]];

/** Per queste foto il nome del fotografo è obbligatorio; per quelle delle federazioni FSRS, FAMS, FSC, FSSS e FSAL no. */
const FONTI_CON_FOTOGRAFO: string[] = ['FSGC', 'Wikimedia Commons'];

export const schemaFoto = z
  .object({
    /** percorso in public/ (es. /foto/2026/folgore-murata.jpg) o URL https */
    file: z.string().regex(/^(\/|https:\/\/)/, 'la foto va in public/ (inizia con /) o è un URL https'),
    /**
     * diventa «© FSGC / Nome fotografo» o «Foto: Nome / Wikimedia Commons, licenza»: per queste due è obbligatorio.
     * Per le foto di FSRS, FAMS, FSC, FSSS e FSAL è facoltativo: senza, il credito è «© FSRS», «© FAMS», «© FSC», «© FSSS» o «© FSAL».
     */
    fotografo: z.string().min(3, 'manca il nome del fotografo').optional(),
    /**
     * da dove viene: FSGC (predefinito), le federazioni che ci mandano le foto nei comunicati (FSRS roller, via libera
     * scritto del 9/12; FAMS automobilismo, decisione di Alex del 10/12; FSC ciclismo, foto del sito fsc.sm, Alex 11/12; FSSS sport speciali, via libera scritto del 17/12, Alex 18/12; FSAL atletica, via libera scritto del 18/12, Alex 19/12) o una foto libera di Wikimedia Commons
     */
    fonte: z.enum(['FSGC', 'FSRS', 'FAMS', 'FSC', 'FSSS', 'FSAL', 'Wikimedia Commons']).default('FSGC'),
    /** solo per Commons: la licenza esatta (CC0, CC BY 4.0, CC BY-SA 3.0, …) e la pagina della foto */
    licenza: z.string().regex(/^(CC0|Pubblico dominio|CC BY(-SA)? \d\.\d)$/, 'licenza: CC0, Pubblico dominio, CC BY x.x o CC BY-SA x.x').optional(),
    link: z.string().url().startsWith('https://commons.wikimedia.org/').optional(),
    /** chi ritrae davvero la foto: giocatore:<id>, squadra:<club> oppure ambiente */
    ritrae: z.string().regex(/^(giocatore:[a-z0-9_]+|squadra:[a-z0-9_]+|ambiente)$/, 'ritrae: giocatore:<id> | squadra:<club> | ambiente'),
    alt: z.string().min(5, 'serve una descrizione della foto (alt)'),
    didascalia: z.string().optional(),
    /** dove tenere il centro quando la foto si taglia (0 sinistra, 1 destra), come nel catalogo FantaTitano */
    centro: z.number().min(0).max(1).optional(),
  })
  .strict()
  .refine((f) => f.fonte !== 'Wikimedia Commons' || (f.licenza && f.link), {
    message: 'le foto di Wikimedia Commons vogliono licenza e link alla pagina della foto',
  })
  .refine((f) => !FONTI_CON_FOTOGRAFO.includes(f.fonte) || f.fotografo, {
    message: 'manca il nome del fotografo (obbligatorio per le foto FSGC e di Wikimedia Commons)',
    path: ['fotografo'],
  });

export const schemaArticolo = z
  .object({
    titolo: z.string().min(5).max(140),
    sommario: z.string().min(10).max(320),
    data: z.coerce.date(),
    autore: z.string().default('Redazione Titan Pulse'),
    /** facoltativo: senza sport l'articolo non ha etichetta (es. notizie della testata) */
    sport: z.enum(ELENCO_SPORT as [string, ...string[]]).optional(),
    rubrica: z.enum(slugRubriche).optional(),
    /** partita collegata: calcio:giornata:casa:ospite o futsal:giornata:casa:ospite */
    partita: z.string().regex(/^(calcio|futsal):\d{1,2}:[a-z0-9_]+:[a-z0-9_]+$/).optional(),
    /** più partite (es. il racconto di una giornata): stesso formato, nell'ordine in cui compaiono */
    partite: z.array(z.string().regex(/^(calcio|futsal):\d{1,2}:[a-z0-9_]+:[a-z0-9_]+$/)).default([]),
    /** squadre di cui parla l'articolo (id come negli indirizzi, es. folgore): compare nella loro pagina */
    squadre: z.array(z.string().regex(/^[a-z0-9_]+$/, 'scrivi la squadra come negli indirizzi, es. folgore')).default([]),
    /** in apertura della home per le prime 24 ore dall'uscita (poi decide lib/contenuti/evidenza.ts) */
    evidenza: z.boolean().default(false),
    /**
     * false = la notizia esce nella sua sezione (/calcio, /futsal), nelle pagine di squadra e partita, in /notizie
     * e nel feed, ma non in home: per i pezzi brevi di calcio e futsal, che escono più spesso (Alex, 12/12)
     */
    home: z.boolean().default(true),
    foto: schemaFoto.optional(),
    /** correzioni dichiarate: compaiono in fondo all'articolo, con la data */
    correzioni: z
      .array(z.object({ data: z.coerce.date(), testo: z.string().min(10, 'scrivi cosa è stato corretto') }).strict())
      .default([]),
    /**
     * da dove viene la notizia, se non da noi (es. una testata o un comunicato): compare in fondo
     * all'articolo. I fatti si verificano sulle fonti ufficiali; il testo è sempre nostro.
     */
    fonti: z
      // url facoltativo per i comunicati arrivati per mail (es. «FAMS, comunicato n. 10»), che non hanno una pagina
      .array(z.object({ nome: z.string().min(2), url: z.string().url().startsWith('https://').optional() }).strict())
      .default([]),
    /** true = non si pubblica */
    bozza: z.boolean().default(false),
  })
  .strict();

export type Frontmatter = z.infer<typeof schemaArticolo>;
export type Foto = z.infer<typeof schemaFoto>;
