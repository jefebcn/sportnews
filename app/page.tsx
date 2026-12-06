import Link from 'next/link';
import { ArticoloGrande, ArticoloLaterale, ElencoArticoli, NessunArticolo } from '@/components/Articoli';
import { BarraLive } from '@/components/BarraLive';
import { BoxFantaTitano } from '@/components/BoxFantaTitano';
import { NOTA_PARITA, TabellaClassifica } from '@/components/Classifica';
import { ListaPartite } from '@/components/Partite';
import { RubricheSettimana } from '@/components/RubricheSettimana';
import { Sezione } from '@/components/Sezione';
import { articoli as tuttiGliArticoli } from '@/lib/contenuti/articoli';
import { datiCalcio, datiFutsal } from '@/lib/dati';
import { classifica, giornataAttuale, perGiornata } from '@/lib/dati/modello';
import { ALTRI_SPORT } from '@/lib/sport';

export const revalidate = 600;

export default async function Home() {
  const adesso = new Date();
  const articoli = tuttiGliArticoli();
  const [calcio, futsal] = await Promise.all([datiCalcio(), datiFutsal().catch(() => null)]);

  // In evidenza: prima gli articoli segnati «evidenza», poi i più recenti
  const ordineEvidenza = [...articoli.filter((a) => a.evidenza), ...articoli.filter((a) => !a.evidenza)];
  const [principale, ...laterali] = ordineEvidenza.slice(0, 3);
  const inEvidenza = new Set(ordineEvidenza.slice(0, 3).map((a) => a.slug));
  const ultime = articoli.filter((a) => !inEvidenza.has(a.slug)).slice(0, 8);

  const gCalcio = giornataAttuale(calcio.partite);
  const tabella = classifica(calcio.partite);

  const notizieFutsal = articoli.filter((a) => a.sport === 'futsal').slice(0, 3);
  const gFutsal = futsal ? giornataAttuale(futsal.partite) : 0;
  const altriSport = articoli.filter((a) => a.sport && ALTRI_SPORT.includes(a.sport as never)).slice(0, 4);

  return (
    <>
      <BarraLive />

      <h1 className="sr-only">Titan Pulse, notizie sportive di San Marino</h1>

      {principale ? (
        <section className={`contenitore mt-6 grid gap-4 ${laterali.length ? 'lg:grid-cols-[2fr_1fr]' : ''}`} aria-label="In evidenza">
          <ArticoloGrande a={principale} />
          {laterali.length ? (
            <div className="grid gap-4">
              {laterali.map((a) => (
                <ArticoloLaterale key={a.slug} a={a} />
              ))}
            </div>
          ) : null}
        </section>
      ) : null}

      <Sezione id="campionato" titolo="Campionato del Titano" link="/calcio/classifica" testoLink="Classifica completa">
        <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
          <div className="scheda px-4 py-3 sm:px-5">
            <div className="flex items-center justify-between border-b border-notte/10 pb-2">
              <p className="titolo text-xl text-notte">{gCalcio}ª giornata</p>
              <Link href={`/calcio/risultati/${gCalcio}`} className="link-sezione">Risultati</Link>
            </div>
            <ListaPartite d={calcio} partite={perGiornata(calcio.partite, gCalcio)} adesso={adesso} />
          </div>
          <div className="scheda px-3 py-3 sm:px-4">
            <TabellaClassifica d={calcio} righe={tabella.slice(0, 8)} compatta />
            <p className="mt-2 px-1.5 text-[11px] text-grigio">{NOTA_PARITA}</p>
          </div>
        </div>
      </Sezione>

      <Sezione id="ultime" titolo="Ultime notizie" link="/notizie">
        {ultime.length ? <ElencoArticoli articoli={ultime} /> : <NessunArticolo testo="Le prossime notizie compaiono qui." />}
      </Sezione>

      <Sezione id="rubriche" titolo="Le rubriche della settimana" link="/rubriche">
        <RubricheSettimana articoli={articoli} adesso={adesso} />
      </Sezione>

      {futsal ? (
        <Sezione id="futsal" titolo="Futsal" link="/futsal">
          <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
            {notizieFutsal.length ? <ElencoArticoli articoli={notizieFutsal} /> : null}
            <div className={`scheda px-4 py-3 sm:px-5 ${notizieFutsal.length ? '' : 'lg:col-span-2'}`}>
              <div className="flex items-center justify-between border-b border-notte/10 pb-2">
                <p className="titolo text-xl text-notte">{gFutsal}ª giornata</p>
                <Link href={`/futsal/risultati/${gFutsal}`} className="link-sezione">Risultati</Link>
              </div>
              <ListaPartite d={futsal} partite={perGiornata(futsal.partite, gFutsal)} adesso={adesso} />
            </div>
          </div>
        </Sezione>
      ) : null}

      {altriSport.length ? (
        <Sezione id="altri-sport" titolo="Altri sport" link="/altri-sport">
          <ElencoArticoli articoli={altriSport} />
        </Sezione>
      ) : null}

      <div className="contenitore mt-12">
        <BoxFantaTitano />
      </div>
    </>
  );
}
