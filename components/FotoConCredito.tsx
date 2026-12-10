import Image from 'next/image';
import type { Foto } from '@/lib/contenuti/schema';

/** Ogni foto porta il credito: «© FSGC / Nome fotografo» («© FSRS / …» per il roller), o per le foto libere «Foto: Nome / Wikimedia Commons, CC BY-SA 3.0». */
export const credito = (f: Pick<Foto, 'fotografo' | 'fonte' | 'licenza'>) =>
  f.fonte === 'Wikimedia Commons' ? `Foto: ${f.fotografo} / Wikimedia Commons, ${f.licenza}` : `© ${f.fonte === 'FSRS' ? 'FSRS' : 'FSGC'} / ${f.fotografo}`;

export function FotoConCredito({
  foto,
  priorita = false,
  sizes = '(min-width: 1024px) 66vw, 100vw',
  rapporto = 'aspect-[16/9]',
  didascalia = false,
}: {
  foto: Foto;
  priorita?: boolean;
  sizes?: string;
  rapporto?: string;
  /** true: didascalia e credito sotto la foto (articoli); false: credito sulla foto (schede) */
  didascalia?: boolean;
}) {
  const posizione = foto.centro !== undefined ? { objectPosition: `${Math.round(foto.centro * 100)}% 50%` } : undefined;
  return (
    <figure className="m-0">
      <div className={`relative overflow-hidden bg-notte-2 ${rapporto}`}>
        <Image src={foto.file} alt={foto.alt} fill priority={priorita} sizes={sizes} className="object-cover" style={posizione} />
        {!didascalia ? (
          <span className="absolute bottom-0 right-0 bg-notte/70 px-2 py-0.5 text-[10px] font-medium text-white/90">{credito(foto)}</span>
        ) : null}
      </div>
      {didascalia ? (
        <figcaption className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 px-4 text-sm text-grigio sm:px-0">
          {foto.didascalia ? <span>{foto.didascalia}</span> : <span />}
          {foto.link ? (
            <a href={foto.link} target="_blank" rel="noopener" className="text-xs italic underline underline-offset-2">
              {credito(foto)}
            </a>
          ) : (
            <span className="text-xs italic">{credito(foto)}</span>
          )}
        </figcaption>
      ) : null}
    </figure>
  );
}
