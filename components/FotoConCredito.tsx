import Image from 'next/image';
import type { Foto } from '@/lib/contenuti/schema';

/** Ogni foto porta il credito «© FSGC / Nome fotografo». */
export const credito = (f: Foto) => `© FSGC / ${f.fotografo}`;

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
  didascalia?: boolean;
}) {
  return (
    <figure className="m-0">
      <div className={`relative overflow-hidden bg-notte-2 ${rapporto}`}>
        <Image src={foto.file} alt={foto.alt} fill priority={priorita} sizes={sizes} className="object-cover" />
        <span className="absolute bottom-0 right-0 bg-notte/70 px-2 py-0.5 text-[10px] font-medium text-white/90">{credito(foto)}</span>
      </div>
      {didascalia && foto.didascalia ? <figcaption className="mt-2 text-sm text-grigio">{foto.didascalia}</figcaption> : null}
    </figure>
  );
}
