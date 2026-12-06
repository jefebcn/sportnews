import { redirect } from 'next/navigation';
import { giornataDaMostrare } from '@/components/PagineSport';

export const revalidate = 600;

export default async function Pagina() {
  redirect(`/futsal/risultati/${await giornataDaMostrare('futsal')}`);
}
