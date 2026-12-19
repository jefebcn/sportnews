import type { Metadata } from 'next';
import { SITO } from '@/lib/sito';

export const metadata: Metadata = { title: 'Info', description: 'Chi siamo, contatti, chi pubblica, correzioni, note legali, privacy e crediti foto di Titan Pulse.', alternates: { canonical: '/info' } };

function Blocco({ id, titolo, children }: { id: string; titolo: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-notte/10 py-8 first:border-0">
      <h2 className="sezione-titolo">{titolo}</h2>
      <div className="prosa mt-2">{children}</div>
    </section>
  );
}

export default function Info() {
  return (
    <>
      <div className="bg-notte text-white">
        <div className="contenitore py-8 sm:py-10">
          <h1 className="titolo text-5xl sm:text-6xl">Info</h1>
        </div>
      </div>
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <Blocco id="chi-siamo" titolo="Chi siamo">
          <p className="text-xl leading-relaxed">
            San Marino è uno dei paesi più piccoli del mondo. Il suo sport non lo è.
          </p>
          <p>
            Ogni fine settimana si gioca il campionato del Titano, nelle sere d&apos;inverno scende in campo il futsal, e
            intanto c&apos;è chi nuota ai Mondiali, chi corre la Vuelta, chi lancia una palla da baseball contro le squadre
            italiane. Sono storie che spesso finiscono in un risultato di due righe. Titan Pulse è nato per raccontarle per
            intero, ogni giorno.
          </p>
          <h3>Dietro ogni risultato ci sono persone</h3>
          <p>
            Molti dei giocatori del campionato del Titano studiano o lavorano di giorno e si allenano la sera. Ci sono ragazzi
            all&apos;esordio e veterani che non hanno nessuna voglia di smettere, gol all&apos;ultimo minuto e salvezze decise
            per un punto. Per chi li vive valgono quanto una finale. Meritano lo stesso racconto che si riserva ai campionati
            più grandi: preciso, appassionato, senza fretta.
          </p>
          <h3>Cosa trovi qui</h3>
          <p>
            Risultati, classifiche e statistiche presi dai referti ufficiali e aggiornati partita dopo partita: formazioni,
            marcatori, cambi, il minuto della partita mentre si gioca. Poi le rubriche fisse, una per ogni giorno della settimana:
          </p>
          <ul>
            <li><strong>Lunedì:</strong> Le Pagelle e La Top 11 del Titano</li>
            <li><strong>Martedì:</strong> I Numeri del Titano</li>
            <li><strong>Mercoledì:</strong> Faccia a faccia</li>
            <li><strong>Giovedì:</strong> Pulse Futsal</li>
            <li><strong>Venerdì:</strong> Verso la giornata</li>
            <li><strong>Sabato e domenica:</strong> Ora per ora</li>
            <li><strong>Domenica sera:</strong> Il weekend del Titano</li>
          </ul>
          <p>
            E accanto al calcio tutto il resto: futsal, basket, pallavolo, baseball, ciclismo, nuoto, atletica, Hyrox e gli
            altri sport in cui San Marino si fa vedere.
          </p>
          <h3>Come lavoriamo</h3>
          <p>
            Ogni dato ha una fonte, e la indichiamo in fondo all&apos;articolo. Le notizie uscite altrove le verifichiamo sulle
            fonti ufficiali e le riscriviamo da capo. Le pagelle e i giudizi sono nostri, e li firmiamo come redazione. Se
            sbagliamo lo correggiamo e lo scriviamo, senza cancellare in silenzio.
          </p>
          <p>
            Siamo una testata indipendente: non apparteniamo alla federazione né alle società, e per questo possiamo raccontare
            tutte le squadre con lo stesso sguardo.
          </p>
          <h3>Chi lo fa</h3>
          <p>
            Titan Pulse è diretto da {SITO.direttore}, con {SITO.vicedirettore} vicedirettore. È pensato per essere letto dal
            telefono: in tribuna, sul divano, sull&apos;autobus, nella pausa tra un impegno e l&apos;altro.
          </p>
          <p>
            Il nostro motto è «{SITO.motto}». Lo ascoltiamo ogni giorno, e ogni giorno proviamo a raccontarlo.
          </p>
        </Blocco>

        <Blocco id="contatti" titolo="Contatti">
          <p>
            Hai una notizia, un risultato da segnalare o una foto di una partita? Per la redazione, per le rettifiche e per le
            richieste sulla privacy scrivi a <a href={`mailto:${SITO.email}`}>{SITO.email}</a>.
          </p>
        </Blocco>

        <Blocco id="correzioni" titolo="Correzioni">
          <p>
            Se un articolo contiene un errore, lo correggiamo nel testo e lo diciamo in fondo all&apos;articolo, con la data
            della correzione e cosa è cambiato. Non cancelliamo in silenzio.
          </p>
          <p>
            Le richieste di rettifica si mandano a <a href={`mailto:${SITO.email}`}>{SITO.email}</a>, indicando
            l&apos;articolo e il punto da correggere.
          </p>
          <p>
            I risultati e le classifiche si aggiornano dai referti ufficiali: quando la federazione rettifica un dato, il sito
            lo segue.
          </p>
        </Blocco>

        <Blocco id="chi-pubblica" titolo="Chi pubblica">
          <p>
            Titan Pulse è una testata periodica diffusa solo online.
          </p>
          <ul>
            <li><strong>Editore:</strong> {SITO.editore}</li>
            <li><strong>Direttore:</strong> {SITO.direttore}</li>
            <li><strong>Vicedirettore:</strong> {SITO.vicedirettore}</li>
            <li><strong>Redazione:</strong> {SITO.sede}</li>
            <li><strong>Email:</strong> <a href={`mailto:${SITO.email}`}>{SITO.email}</a></li>
          </ul>
          <p>
            Come piccola testata solo online, senza contributi pubblici, non è tenuta alla registrazione presso il tribunale
            (art. 3-bis del D.L. 18 maggio 2012, n. 63, convertito dalla legge 16 luglio 2012, n. 103).
          </p>
        </Blocco>

        <Blocco id="note-legali" titolo="Note legali">
          <p>
            <strong>Testata indipendente, non affiliata alla FSGC.</strong> Titan Pulse non è un canale ufficiale della
            federazione né delle società.
          </p>
          <p>
            Stemmi, loghi e marchi di società, federazioni, sponsor e testate compaiono solo con il permesso dei titolari.
            Finché il permesso non c&apos;è, le squadre si riconoscono dal nome e dai colori.
          </p>
        </Blocco>

        <Blocco id="privacy" titolo="Privacy e cookie">
          <p>
            Titan Pulse non usa cookie di profilazione né pubblicità personalizzata, e non chiede dati a chi legge: non ci
            sono iscrizioni, moduli o commenti.
          </p>
          <h3>Chi tratta i dati</h3>
          <p>
            Titolare del trattamento è {SITO.editore}. Per qualunque richiesta sui dati personali scrivi a{' '}
            <a href={`mailto:${SITO.email}`}>{SITO.email}</a>.
          </p>
          <h3>Dati tecnici per far funzionare il sito</h3>
          <p>
            Il sito è ospitato da Vercel Inc. Per sicurezza e funzionamento, Vercel registra dati tecnici delle richieste (per
            esempio indirizzo IP, pagina visitata, browser) e li conserva per il tempo limitato previsto dal servizio. La base
            giuridica è il legittimo interesse a tenere il sito sicuro e raggiungibile (art. 6, par. 1, lett. f del GDPR).
          </p>
          <p>
            Tutte le immagini, comprese quelle dei personaggi di FantaTitano nelle formazioni, passano dal nostro sito: mentre
            leggi, il tuo dispositivo non si collega a siti di altri.
          </p>
          <h3>Conteggio anonimo delle visite</h3>
          <p>
            Per sapere quante persone leggono il sito e quali pagine, usiamo Vercel Web Analytics. Non usa cookie, non conserva
            l&apos;indirizzo IP e non riconosce chi legge: conta le visite in forma anonima e aggregata (pagina, paese, tipo di
            dispositivo, browser e sito di provenienza). Parte solo se lo accetti: la base giuridica è il tuo consenso (art. 6,
            par. 1, lett. a del GDPR), che puoi ritirare quando vuoi.
          </p>
          <p>
            Alla prima visita un avviso ti chiede se accettare: «Accetta» e «Rifiuta» hanno lo stesso peso, e chiudere
            l&apos;avviso con la X vale come rifiuto. Il sito funziona allo stesso modo in tutti i casi. La scelta resta nella
            memoria locale del tuo dispositivo, senza cookie e senza inviarla a nessuno, per sei mesi; puoi cambiarla quando
            vuoi da «Preferenze cookie», in fondo a ogni pagina.
          </p>
          <h3>Dati fuori dall&apos;Unione europea</h3>
          <p>
            Vercel è un&apos;azienda con sede negli Stati Uniti: i dati tecnici e il conteggio delle visite possono quindi essere
            trattati anche fuori dall&apos;Unione europea, con le garanzie previste dal GDPR per questi trasferimenti.
          </p>
          <h3>I tuoi diritti</h3>
          <p>
            Puoi chiedere di accedere ai tuoi dati, correggerli o cancellarli, limitarne il trattamento, opporti e ritirare il
            consenso, scrivendo a <a href={`mailto:${SITO.email}`}>{SITO.email}</a>. Se ritieni che i tuoi dati siano trattati
            in modo scorretto, puoi presentare reclamo al Garante per la protezione dei dati personali (garanteprivacy.it).
          </p>
        </Blocco>

        <Blocco id="foto" titolo="Crediti foto">
          <p>
            Ogni foto porta il credito «© FSGC / nome del fotografo». Per il roller, l'automobilismo, il ciclismo, gli sport speciali e l'atletica
            usiamo le foto delle federazioni, con il credito «© FSRS», «© FAMS», «© FSC», «© FSSS» o «© FSAL». Per gli altri sport usiamo anche foto con licenza libera di
            Wikimedia Commons, con autore, licenza e link alla foto originale. Quando un titolo o una didascalia nomina un giocatore,
            la foto ritrae davvero lui; se non ne abbiamo una, usiamo una foto della squadra oppure nessuna foto.
          </p>
        </Blocco>
      </div>
    </>
  );
}
