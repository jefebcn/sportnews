import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PaginaPartita, trovaPartita } from '@/components/PaginaPartita';
import { hrefPartita } from '@/lib/indirizzi';

/** La pagina di una partita: si rigenera ogni 30 secondi, durante la gara si aggiorna da sola. */
export const revalidate = 30;

type Props = { params: Promise<{ giornata: string; sfida: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { giornata, sfida } = await params;
  const t = await trovaPartita('calcio', giornata, sfida);
  if (!t) return {};
  const { d, p } = t;
  const nome = (id: string) => d.club.get(id)?.nome ?? id;
  const risultato = p.golCasa !== null && p.golOspite !== null ? ` ${p.golCasa}-${p.golOspite}` : '';
  return {
    title: `${nome(p.casa)}-${nome(p.ospite)}${risultato} – ${p.giornata}ª giornata`,
    description: `Cronaca, formazioni e statistiche di ${nome(p.casa)}-${nome(p.ospite)}, ${p.giornata}ª giornata.`,
    alternates: { canonical: hrefPartita('calcio', p.giornata, p.casa, p.ospite) },
  };
}

export default async function Pagina({ params }: Props) {
  const { giornata, sfida } = await params;
  const t = await trovaPartita('calcio', giornata, sfida);
  if (!t) notFound();
  return <PaginaPartita sport="calcio" p={t.p} d={t.d} />;
}
