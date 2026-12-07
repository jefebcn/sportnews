import type { Metadata } from 'next';
import { SITO } from '@/lib/sito';

export const metadata: Metadata = { title: 'Info', description: 'Chi siamo, chi pubblica, correzioni, note legali, privacy e crediti foto di Titan Pulse.', alternates: { canonical: '/info' } };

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
          <p>
            Titan Pulse racconta lo sport di San Marino: il campionato del Titano prima di tutto, poi il futsal e le altre
            discipline. Notizie, risultati, classifiche e rubriche fisse, ognuna con il suo giorno della settimana.
          </p>
          <p>
            Risultati, classifiche e statistiche vengono dai referti ufficiali. Le pagelle e i giudizi sono della redazione.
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
            <li><strong>Privacy e rettifiche:</strong> <a href={`mailto:${SITO.email}`}>{SITO.email}</a></li>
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
            Titan Pulse non usa cookie di profilazione né pubblicità personalizzata, e non chiede dati a chi legge.
          </p>
          <p>
            Per sapere quante persone leggono il sito e quali pagine, usiamo Vercel Web Analytics, lo strumento di statistica del
            fornitore che ospita il sito. Non usa cookie e non riconosce chi legge: conta le visite in forma anonima e aggregata
            (pagina, paese, tipo di dispositivo e sito di provenienza). Parte solo se lo accetti.
          </p>
          <p>
            Il fornitore che ospita il sito, per sicurezza e funzionamento, registra dati tecnici delle richieste (per esempio
            indirizzo IP e pagina visitata) e li conserva per un tempo limitato.
          </p>
          <p>
            Alla prima visita un avviso ti chiede se accettare il conteggio anonimo delle visite: «Accetta» e «Rifiuta» hanno lo
            stesso peso, e chiudere l&apos;avviso con la X vale come rifiuto. Il sito funziona allo stesso modo in tutti i casi. La
            scelta resta nella memoria locale del tuo dispositivo, senza cookie e senza inviarla a nessuno, per sei mesi; puoi
            cambiarla quando vuoi da «Preferenze cookie», in fondo a ogni pagina.
          </p>
          <p>
            Titolare del trattamento è {SITO.editore}. Per qualunque richiesta sui dati personali (accesso, rettifica,
            cancellazione): <a href={`mailto:${SITO.email}`}>{SITO.email}</a>.
          </p>
        </Blocco>

        <Blocco id="foto" titolo="Crediti foto">
          <p>
            Ogni foto porta il credito «© FSGC / nome del fotografo». Per gli altri sport usiamo anche foto con licenza libera di
            Wikimedia Commons, con autore, licenza e link alla foto originale. Quando un titolo o una didascalia nomina un giocatore,
            la foto ritrae davvero lui; se non ne abbiamo una, usiamo una foto della squadra oppure nessuna foto.
          </p>
        </Blocco>
      </div>
    </>
  );
}
