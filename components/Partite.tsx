import Link from 'next/link';
import type { DatiSport } from '@/lib/dati';
import { hrefPartita } from '@/lib/indirizzi';
import { giocata, type Partita } from '@/lib/dati/modello';
import { giornoEOra, ora } from '@/lib/formato';
import { CentroLive } from './CentroLive';
import { PartitaInCorso } from './PartitaInCorso';
import { RigaSquadra } from './RigaSquadra';
import { Squadra } from './Squadra';

const ETICHETTA_STATO = { rinviata: 'Rinviata', sospesa: 'Sospesa', annullata: 'Annullata', tavolino: 'A tavolino' } as const;

export function StatoPartita({ p, adesso = new Date() }: { p: Partita; adesso?: Date }) {
  if (p.stato) {
    return (
      <span className="rounded-sm bg-notte px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">{ETICHETTA_STATO[p.stato]}</span>
    );
  }
  if (giocata(p)) {
    return p.provvisorio ? (
      <span className="text-[10px] font-bold uppercase tracking-wider text-grigio">Provvisorio</span>
    ) : (
      <span className="numero rounded-sm bg-lime px-1.5 py-0.5 text-[11px] uppercase text-notte">Finale</span>
    );
  }
  if (!p.inizio) return <span className="text-[11px] font-semibold uppercase text-grigio">Da definire</span>;
  if (new Date(p.inizio) < adesso) return <span className="text-[11px] font-semibold uppercase text-grigio">In attesa del referto</span>;
  return <span className="text-xs font-semibold text-grigio">{giornoEOra(p.inizio)}</span>;
}

/** Tutta la riga porta alla pagina della partita (il link copre la riga, il testo resta leggibile). */
function LinkPartita({ d, p }: { d: DatiSport; p: Partita }) {
  const nome = (id: string) => d.club.get(id)?.nome ?? id;
  return (
    <Link href={hrefPartita(d.sport, p.giornata, p.casa, p.ospite)} className="absolute inset-0 z-10 rounded-md">
      <span className="sr-only">
        {nome(p.casa)}-{nome(p.ospite)}: cronaca, formazioni e statistiche
      </span>
    </Link>
  );
}

/** Una partita: stato a sinistra, le due squadre una sotto l'altra con i gol (si legge bene anche sul telefono). */
export function RigaPartita({ d, p, adesso, conGiornata = false }: { d: DatiSport; p: Partita; adesso?: Date; conGiornata?: boolean }) {
  const c = d.club.get(p.casa);
  const o = d.club.get(p.ospite);
  const fatta = giocata(p);
  const oggi = !fatta && !p.stato && p.inizio && stessoGiorno(new Date(p.inizio), adesso ?? new Date());
  const fissa = (
    <>
      <div className="flex flex-col items-start gap-1">
        {conGiornata ? <span className="numero text-sm text-notte/70">{p.giornata}ª giornata</span> : null}
        <StatoPartita p={p} adesso={adesso} />
        {p.nota ? <span className="line-clamp-2 text-[11px] leading-snug text-grigio">{p.nota}</span> : null}
        {p.luogo && !p.stato ? <span className="line-clamp-1 text-[11px] text-grigio">{p.luogo.replace(/^Stadio di /, '')}</span> : null}
      </div>
      <div className="min-w-0 space-y-1">
        <RigaSquadra nome={c?.nome ?? p.casa} colore={c?.colore} gol={p.golCasa} vince={fatta && (p.golCasa as number) > (p.golOspite as number)} />
        <RigaSquadra nome={o?.nome ?? p.ospite} colore={o?.colore} gol={p.golOspite} vince={fatta && (p.golOspite as number) > (p.golCasa as number)} />
      </div>
    </>
  );
  return (
    <li className="relative -mx-2 grid grid-cols-[96px_1fr] items-center gap-3 rounded-md px-2 py-3 hover:bg-ghiaccio sm:grid-cols-[120px_1fr]">
      <LinkPartita d={d} p={p} />
      {oggi ? (
        <PartitaInCorso
          sport={d.sport}
          casa={p.casa}
          ospite={p.ospite}
          inizio={p.inizio as string}
          lati={[{ nome: c?.nome ?? p.casa, colore: c?.colore }, { nome: o?.nome ?? p.ospite, colore: o?.colore }]}
        >
          {fissa}
        </PartitaInCorso>
      ) : (
        fissa
      )}
    </li>
  );
}

export function ListaPartite({ d, partite, adesso, conGiornata }: { d: DatiSport; partite: Partita[]; adesso?: Date; conGiornata?: boolean }) {
  return (
    <ul className="divide-y divide-notte/10">
      {partite.map((p) => (
        <RigaPartita key={`${p.giornata}-${p.casa}-${p.ospite}`} d={d} p={p} adesso={adesso} conGiornata={conGiornata} />
      ))}
    </ul>
  );
}


const giornoCorto = (d: string) =>
  new Intl.DateTimeFormat('it-IT', { timeZone: 'Europe/Rome', weekday: 'short' }).format(new Date(d)).replace('.', '');
const stessoGiorno = (a: Date, b: Date) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' }).format(a) === new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' }).format(b);
const SIGLA_STATO = { rinviata: 'Rinv.', sospesa: 'Sosp.', annullata: 'Ann.', tavolino: 'Tav.' } as const;

/** Una partita su una riga, come un tabellone: casa, punteggio (o ora), ospite. Per la homepage. */
function RigaTabellone({ d, p, adesso }: { d: DatiSport; p: Partita; adesso: Date }) {
  const c = d.club.get(p.casa);
  const o = d.club.get(p.ospite);
  const fatta = giocata(p);
  const vinceCasa = fatta && (p.golCasa as number) > (p.golOspite as number);
  const vinceOspite = fatta && (p.golOspite as number) > (p.golCasa as number);
  let centro: React.ReactNode;
  if (fatta) {
    centro = (
      <span className="numero text-lg text-notte">
        {p.golCasa}<span className="px-1 text-notte/40">-</span>{p.golOspite}
      </span>
    );
  } else if (p.stato) {
    centro = <span className="text-[10px] font-bold uppercase tracking-wider text-grigio">{SIGLA_STATO[p.stato]}</span>;
  } else if (p.inizio) {
    const oggi = stessoGiorno(new Date(p.inizio), adesso);
    const orario = (
      <span className="flex flex-col items-center leading-tight">
        {!oggi ? <span className="text-[10px] font-semibold uppercase text-grigio">{giornoCorto(p.inizio)}</span> : null}
        <span className="text-sm font-bold text-notte">{ora(p.inizio)}</span>
      </span>
    );
    // le partite di oggi, durante la gara, mostrano il punteggio in diretta e «Live»
    centro = oggi ? (
      <CentroLive sport={d.sport} casa={p.casa} ospite={p.ospite} inizio={p.inizio}>
        {orario}
      </CentroLive>
    ) : (
      orario
    );
  } else {
    centro = <span className="text-xs text-grigio">-</span>;
  }
  return (
    <li className="relative -mx-2 grid grid-cols-[1fr_56px_1fr] items-center gap-1.5 rounded-md px-2 py-2.5 hover:bg-ghiaccio">
      <LinkPartita d={d} p={p} />
      <Squadra nome={c?.nome ?? p.casa} colore={c?.colore} grassetto={vinceCasa} className="min-w-0 flex-row-reverse justify-start text-right text-sm" />
      <span className="flex justify-center">{centro}</span>
      <Squadra nome={o?.nome ?? p.ospite} colore={o?.colore} grassetto={vinceOspite} className="min-w-0 text-sm" />
    </li>
  );
}

/** La giornata in forma di tabellone, una partita per riga. */
export function TabelloneGiornata({ d, partite, adesso = new Date() }: { d: DatiSport; partite: Partita[]; adesso?: Date }) {
  return (
    <ul className="divide-y divide-notte/10">
      {partite.map((p) => (
        <RigaTabellone key={`${p.giornata}-${p.casa}-${p.ospite}`} d={d} p={p} adesso={adesso} />
      ))}
    </ul>
  );
}
