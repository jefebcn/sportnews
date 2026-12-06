import type { Metadata } from 'next';
import { FANTATITANO_URL } from '@/lib/sport';

export const metadata: Metadata = { title: 'Info', description: 'Chi siamo, contatti, note legali e crediti foto di Titan Pulse.', alternates: { canonical: '/info' } };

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
          <p>
            Titan Pulse è un progetto della famiglia <a href={FANTATITANO_URL}>FantaTitano</a>: condivide con il gioco i
            dati e l&apos;archivio foto, ma ha una voce sua. Titan Pulse informa, FantaTitano fa giocare.
          </p>
        </Blocco>

        <Blocco id="contatti" titolo="Contatti">
          <p>I recapiti della redazione saranno pubblicati qui a breve.</p>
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

        <Blocco id="foto" titolo="Crediti foto">
          <p>
            Ogni foto porta il credito «© FSGC / nome del fotografo». Quando un titolo o una didascalia nomina un giocatore,
            la foto ritrae davvero lui; se non ne abbiamo una, usiamo una foto della squadra oppure nessuna foto.
          </p>
        </Blocco>
      </div>
    </>
  );
}
