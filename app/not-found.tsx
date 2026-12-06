import Link from 'next/link';

export default function NonTrovata() {
  return (
    <div className="contenitore py-20 text-center">
      <p className="numero text-8xl text-brand">404</p>
      <h1 className="titolo mt-2 text-4xl text-notte">Pagina non trovata</h1>
      <p className="mt-3 text-grigio">L&apos;indirizzo non esiste o la pagina è stata spostata.</p>
      <Link href="/" className="titolo mt-6 inline-block rounded-md bg-notte px-5 py-3 text-xl text-white no-underline hover:bg-notte-3">
        Torna alla homepage
      </Link>
    </div>
  );
}
