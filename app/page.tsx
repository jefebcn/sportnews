import Link from 'next/link';
import { ArticoloGrande, ElencoArticoli } from '@/components/Articoli';
import { BannerGanzerli } from '@/components/BannerGanzerli';
import { BoxFantaTitano } from '@/components/BoxFantaTitano';
import { LinguettaGiornata } from '@/components/LinguettaGiornata';
import { ClassificaBreve, notaClassifica, TabellaClassifica } from '@/components/Classifica';
import { TabelloneGiornata } from '@/components/Partite';
import { RubricheSettimana, rubricheUscite } from '@/components/RubricheSettimana';
import { Sezione } from '@/components/Sezione';
import { articoli as tuttiGliArticoli } from '@/lib/contenuti/articoli';
import { sceltaApertura } from '@/lib/contenuti/evidenza';
import { datiCalcio, datiFutsal } from '@/lib/dati';
import { giornataInCorso, partiteDiOggi, perGiornata } from '@/lib/dati/modello';
import { ALTRI_SPORT } from '@/lib/sport';

export const revalidate = 600;

export default async function Home() {
  const adesso = new Date();
  // in home solo gli articoli senza «home: false» (le brevi di calcio e futsal stanno nelle loro sezioni)
  const articoli = tuttiGliArticoli().filter((a) => a.home);
  const [calcio, futsal] = await Promise.all([datiCalcio(), datiFutsal().catch(() => null)]);

  // In apertura: cambia da sola con le uscite (regole in lib/contenuti/evidenza.ts)
  const principale = sceltaApertura(articoli, adesso);
  const ultime = articoli.filter((a) => a !== principale).slice(0, 6);

  const gCalcio = giornataInCorso(calcio.partite, adesso);
  const partiteCalcio = perGiornata(calcio.partite, gCalcio);
  const tabella = calcio.classifica;

  const notizieFutsal = articoli.filter((a) => a.sport === 'futsal' && a !== principale).slice(0, 3);
  const gFutsal = futsal ? giornataInCorso(futsal.partite, adesso) : 0;
  const altriSport = articoli.filter((a) => a.sport && ALTRI_SPORT.includes(a.sport as never)).slice(0, 4);

  return (
    <>
      <LinguettaGiornata
        giornata={gCalcio}
        oggi={partiteDiOggi(calcio.partite, adesso).map((p) => ({ casa: p.casa, ospite: p.ospite, finita: p.golCasa !== null }))}
      />

      <h1 className="sr-only">Titan Pulse, notizie sportive di San Marino</h1>

      <section className="contenitore mt-6 grid gap-4 lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]" aria-label="In evidenza e risultati">
        {principale ? <ArticoloGrande a={principale} riempi /> : null}
        <div id="giornata-calcio" className={`scheda hidden scroll-mt-24 flex-col lg:flex px-4 py-3 sm:px-5 ${principale ? '' : 'lg:col-span-2'}`}>
          <div className="flex items-center justify-between border-b border-notte/10 pb-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-profondo">Campionato del Titano</p>
              <p className="titolo text-2xl text-notte">{gCalcio}ª giornata</p>
            </div>
            <Link href={`/calcio/risultati/${gCalcio}`} className="link-sezione">Tutti i dettagli</Link>
          </div>
          <TabelloneGiornata d={calcio} partite={partiteCalcio} adesso={adesso} />
        </div>
      </section>

      {ultime.length >= 4 ? (
        <Sezione id="ultime" titolo="Ultime notizie" link="/notizie">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <ElencoArticoli articoli={ultime} />
            <ClassificaBreve d={calcio} righe={ultime.length >= 6 ? tabella : tabella.slice(0, 8)} />
          </div>
        </Sezione>
      ) : (
        <>
          {ultime.length ? (
            <Sezione id="ultime" titolo="Ultime notizie" link="/notizie">
              <ElencoArticoli articoli={ultime} />
            </Sezione>
          ) : null}
          <Sezione id="classifica" titolo="Classifica" link="/calcio/classifica" testoLink="Classifica completa">
            <div className="scheda px-3 py-3 sm:px-4">
              <TabellaClassifica d={calcio} righe={tabella} />
              <p className="mt-2 px-1.5 text-[11px] text-grigio">{notaClassifica(calcio)}</p>
            </div>
          </Sezione>
        </>
      )}

      {rubricheUscite(articoli).length ? (
        <Sezione id="rubriche" titolo="Le rubriche della settimana" link="/rubriche">
          <RubricheSettimana articoli={articoli} adesso={adesso} />
        </Sezione>
      ) : null}

      <div className="contenitore mt-10 sm:mt-12">
        <BannerGanzerli />
      </div>

      {futsal ? (
        <Sezione id="futsal" titolo="Futsal" link="/futsal">
          {notizieFutsal.length ? <div className="mb-4"><ElencoArticoli articoli={notizieFutsal} /></div> : null}
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="scheda px-4 py-3 sm:px-5">
              <div className="flex items-center justify-between border-b border-notte/10 pb-2">
                <p className="titolo text-xl text-notte">{gFutsal}ª giornata</p>
                <Link href={`/futsal/risultati/${gFutsal}`} className="link-sezione">Tutti i dettagli</Link>
              </div>
              <TabelloneGiornata d={futsal} partite={perGiornata(futsal.partite, gFutsal)} adesso={adesso} />
            </div>
            <ClassificaBreve d={futsal} righe={futsal.classifica.slice(0, 8)} link="/futsal/classifica" titolo="Classifica futsal" />
          </div>
        </Sezione>
      ) : null}

      {altriSport.length ? (
        <Sezione id="altri-sport" titolo="Altri sport" link="/altri-sport">
          <ElencoArticoli articoli={altriSport} />
        </Sezione>
      ) : null}

      <div className="contenitore mt-12">
        <BoxFantaTitano pagina="home" />
      </div>
    </>
  );
}
