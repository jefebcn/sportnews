import type { Giocatore, RigaCronaca } from '@/lib/dati/fsgc-partita';
import { lineeDa, segniDa, segnoDi, testoSu, type Segni } from '@/lib/dati/schieramento';
import { nomeSquadra } from './Squadra';
import { FANTATITANO_URL } from '@/lib/sport';

/** Un titolare, con il personaggio FantaTitano se il giocatore ha dato il consenso. */
export type GiocatoreCampo = Giocatore & { personaggio?: string | null };

type Lato = { id: string; nome: string; colore: string };

/** Dieci strisce in percentuale: cinque per metà campo, sempre allineate alle linee bianche. */
const STRISCE = (gradi: number) => `repeating-linear-gradient(${gradi}deg, #2f7d4b 0 10%, #2a7344 10% 20%)`;

/** Un titolare sul campo: cerchio nel colore della squadra con il numero, sotto il nome. */
function Pedina({ g, colore, segni, larghezza = 'w-[19%] max-w-[88px]' }: { g: GiocatoreCampo; colore: string; segni?: Segni; larghezza?: string }) {
  const s = segni;
  const descrizione = [
    g.capitano ? 'capitano' : '',
    s?.gol ? `${s.gol} gol` : '',
    s?.autogol ? 'autogol' : '',
    s?.giallo ? 'ammonito' : '',
    s?.rosso ? 'espulso' : '',
    s?.uscito ? `sostituito al ${s.uscito}` : '',
  ].filter(Boolean);
  return (
    <li className={`flex min-w-0 flex-col items-center text-center ${larghezza}`}>
      <span className="relative">
        {g.personaggio ? (
          <span className="relative block h-14 w-12 sm:h-[76px] sm:w-16">
            {/* eslint-disable-next-line @next/next/no-img-element -- immagine di FantaTitano, già leggera (webp) */}
            <img
              src={g.personaggio}
              alt=""
              loading="lazy"
              decoding="async"
              className="h-full w-full object-contain object-bottom [filter:drop-shadow(0_2px_2px_rgba(0,0,0,0.45))]"
            />
            <span
              className="numero absolute -bottom-1 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full px-0.5 text-[11px] ring-2 ring-white sm:h-6 sm:min-w-6 sm:text-xs"
              style={{ backgroundColor: colore, color: testoSu(colore) }}
            >
              {g.numero ?? ''}
            </span>
          </span>
        ) : (
          <span
            className="numero flex h-8 w-8 items-center justify-center rounded-full text-[15px] shadow-[0_1px_3px_rgba(0,0,0,0.35)] ring-2 ring-white sm:h-10 sm:w-10 sm:text-lg"
            style={{ backgroundColor: colore, color: testoSu(colore) }}
          >
            {g.numero ?? ''}
          </span>
        )}
        {g.capitano ? (
          <span aria-hidden className="absolute -bottom-1 -left-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-notte text-[9px] font-bold text-white ring-1 ring-white">
            C
          </span>
        ) : null}
        {s?.giallo || s?.rosso ? (
          <span aria-hidden className={`absolute -left-1.5 -top-1 h-3.5 w-2.5 rounded-[2px] ring-1 ring-white ${s.rosso ? 'bg-[#D92D20]' : 'bg-[#F5C518]'}`} />
        ) : null}
        {s?.gol || s?.autogol ? (
          <span aria-hidden className="absolute -right-2.5 -top-2 flex items-center rounded-full bg-white px-0.5 text-[10px] leading-4 shadow">
            ⚽{(s.gol || 0) + (s.autogol || 0) > 1 ? <span className="font-bold text-notte">{(s.gol || 0) + (s.autogol || 0)}</span> : null}
            {s.autogol ? <span className="pl-0.5 font-bold text-[#D92D20]">AG</span> : null}
          </span>
        ) : null}
      </span>
      <span className="mt-1 w-full text-[11px] font-semibold leading-tight text-white [overflow-wrap:anywhere] [text-shadow:0_1px_2px_rgba(0,0,0,0.5)] sm:text-xs">
        {g.nome}
        {descrizione.length ? <span className="sr-only"> ({descrizione.join(', ')})</span> : null}
      </span>
      {s?.uscito ? (
        <span aria-hidden className="mt-0.5 rounded-full bg-white/90 px-1.5 text-[10px] font-bold leading-4 text-[#B42318]">
          ↓ {s.uscito}
        </span>
      ) : null}
    </li>
  );
}

function Riga({ giocatori, colore, segni }: { giocatori: GiocatoreCampo[]; colore: string; segni: Map<string, Segni> }) {
  return (
    <ul className="flex items-start justify-around gap-0.5 px-1">
      {giocatori.map((g, i) => (
        <Pedina key={`${g.nome}-${i}`} g={g} colore={colore} segni={segnoDi(segni, g)} />
      ))}
    </ul>
  );
}

/** Metà campo di una squadra: dal portiere verso il centro (casa in alto, ospiti in basso). */
function Meta({ titolari, l, cronaca, lato }: { titolari: GiocatoreCampo[]; l: Lato; cronaca: RigaCronaca[]; lato: 'casa' | 'ospite' }) {
  const { portieri, linee } = lineeDa(titolari);
  const segni = segniDa(cronaca, lato);
  const righe = [portieri, ...linee];
  const ordine = lato === 'casa' ? righe : [...righe].reverse();
  return (
    <div className={`relative flex flex-1 flex-col justify-around gap-3 ${lato === 'casa' ? 'pb-4 pt-3' : 'pb-3 pt-4'}`}>
      {ordine.map((r, i) => (
        <Riga key={i} giocatori={r} colore={l.colore} segni={segni} />
      ))}
    </div>
  );
}

/** Da computer: metà campo in orizzontale, dal portiere (sul bordo) verso il centro; casa a sinistra. */
function MetaOrizzontale({ titolari, l, cronaca, lato }: { titolari: GiocatoreCampo[]; l: Lato; cronaca: RigaCronaca[]; lato: 'casa' | 'ospite' }) {
  const { portieri, linee } = lineeDa(titolari);
  const segni = segniDa(cronaca, lato);
  const colonne = [portieri, ...linee];
  const ordine = lato === 'casa' ? colonne : [...colonne].reverse();
  return (
    <div className={`relative flex flex-1 items-stretch justify-around ${lato === 'casa' ? 'pl-3 pr-5' : 'pl-5 pr-3'}`}>
      {ordine.map((c, i) => (
        <ul key={i} className="flex flex-col items-center justify-around py-4">
          {c.map((g, j) => (
            <Pedina key={`${g.nome}-${j}`} g={g} colore={l.colore} segni={segnoDi(segni, g)} larghezza="w-[92px]" />
          ))}
        </ul>
      ))}
    </div>
  );
}

function Intestazione({ l, modulo }: { l: Lato; modulo: string | null }) {
  return (
    <div className="flex items-center justify-between gap-3 px-3 py-2.5">
      <p className="flex min-w-0 items-center gap-2 font-bold text-notte">
        <span aria-hidden className="h-3 w-3 shrink-0 rounded-full ring-1 ring-notte/15" style={{ backgroundColor: l.colore }} />
        <span className="min-w-0 [overflow-wrap:anywhere]">{nomeSquadra(l.nome)}</span>
      </p>
      {modulo ? <span className="numero shrink-0 text-xl text-profondo">{modulo}</span> : null}
    </div>
  );
}

/**
 * I titolari sul campo, come nelle app di risultati. Le linee seguono il ruolo registrato dalla
 * federazione: è uno schieramento per ruoli, non il modulo ufficiale (che la federazione non pubblica).
 */
export function CampoFormazioni({
  casa,
  ospite,
  titolari,
  cronaca,
}: {
  casa: Lato;
  ospite: Lato;
  titolari: { casa: GiocatoreCampo[]; ospite: GiocatoreCampo[] };
  cronaca: RigaCronaca[];
}) {
  const conPersonaggio = [...titolari.casa, ...titolari.ospite].some((g) => g.personaggio);
  const mCasa = lineeDa(titolari.casa).modulo;
  const mOspite = lineeDa(titolari.ospite).modulo;
  return (
    // da computer il campo esce dalla colonna del testo, per avere spazio in orizzontale
    <figure className="scheda overflow-hidden lg:relative lg:left-1/2 lg:w-[min(1120px,calc(100vw-4rem))] lg:-translate-x-1/2">
      {/* telefono e tablet: campo in verticale, casa in alto */}
      <div className="lg:hidden">
      <Intestazione l={casa} modulo={mCasa} />
      <div
        className="relative mx-auto flex min-h-[620px] flex-col overflow-hidden sm:min-h-[720px]"
        style={{ backgroundColor: '#2f7d4b' }}
        role="img"
        aria-label={`Schieramento indicativo: ${casa.nome}${mCasa ? ` ${mCasa}` : ''} contro ${ospite.nome}${mOspite ? ` ${mOspite}` : ''}`}
      >
        {/* strisce dell'erba: dieci, dentro le linee, così metà campo e linee di fondo cadono sul cambio di colore */}
        <div aria-hidden className="pointer-events-none absolute inset-2" style={{ background: STRISCE(180) }} />
        {/* linee del campo */}
        <div aria-hidden className="pointer-events-none absolute inset-2 rounded-sm border-2 border-white/40" />
        <div aria-hidden className="pointer-events-none absolute inset-x-2 top-1/2 -translate-y-px border-t-2 border-white/40" />
        <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/40" />
        <div aria-hidden className="pointer-events-none absolute left-1/2 top-2 h-16 w-1/2 -translate-x-1/2 border-2 border-t-0 border-white/40" />
        <div aria-hidden className="pointer-events-none absolute bottom-2 left-1/2 h-16 w-1/2 -translate-x-1/2 border-2 border-b-0 border-white/40" />
        <div className="relative flex flex-1 flex-col">
          <Meta titolari={titolari.casa} l={casa} cronaca={cronaca} lato="casa" />
          <Meta titolari={titolari.ospite} l={ospite} cronaca={cronaca} lato="ospite" />
        </div>
      </div>
      <Intestazione l={ospite} modulo={mOspite} />
      </div>

      {/* computer: campo in orizzontale, casa a sinistra */}
      <div className="hidden lg:block">
        <div className="grid grid-cols-2">
          <Intestazione l={casa} modulo={mCasa} />
          <div className="[&>div]:flex-row-reverse">
            <Intestazione l={ospite} modulo={mOspite} />
          </div>
        </div>
        <div
          className="relative flex h-[600px] overflow-hidden"
          style={{ backgroundColor: '#2f7d4b' }}
          role="img"
          aria-label={`Schieramento indicativo: ${casa.nome}${mCasa ? ` ${mCasa}` : ''} contro ${ospite.nome}${mOspite ? ` ${mOspite}` : ''}`}
        >
          <div aria-hidden className="pointer-events-none absolute inset-2" style={{ background: STRISCE(90) }} />
          <div aria-hidden className="pointer-events-none absolute inset-2 rounded-sm border-2 border-white/40" />
          <div aria-hidden className="pointer-events-none absolute inset-y-2 left-1/2 -translate-x-px border-l-2 border-white/40" />
          <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/40" />
          <div aria-hidden className="pointer-events-none absolute left-2 top-1/2 h-1/2 w-24 -translate-y-1/2 border-2 border-l-0 border-white/40" />
          <div aria-hidden className="pointer-events-none absolute right-2 top-1/2 h-1/2 w-24 -translate-y-1/2 border-2 border-r-0 border-white/40" />
          <div className="relative flex flex-1">
            <MetaOrizzontale titolari={titolari.casa} l={casa} cronaca={cronaca} lato="casa" />
            <MetaOrizzontale titolari={titolari.ospite} l={ospite} cronaca={cronaca} lato="ospite" />
          </div>
        </div>
      </div>
      <figcaption className="border-t border-notte/10 px-3 py-2 text-xs leading-relaxed text-grigio">
        Schieramento indicativo: parte dal ruolo con cui la federazione registra ogni giocatore e lo adatta al modulo reale più
        vicino. Non è il modulo ufficiale, che non viene pubblicato.
        {conPersonaggio ? (
          <>
            {' '}I personaggi a fumetto sono di{' '}
            <a
              href={`${FANTATITANO_URL}/?utm_source=titanpulse&utm_medium=referral&utm_campaign=personaggi&utm_content=formazione`}
              className="font-semibold text-notte underline underline-offset-2"
              target="_blank"
              rel="noopener"
            >
              Fantatitano
            </a>
            , per i giocatori che hanno dato il consenso.
          </>
        ) : null}
      </figcaption>
    </figure>
  );
}
