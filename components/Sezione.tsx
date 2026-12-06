import Link from 'next/link';

export function Sezione({
  titolo,
  link,
  testoLink = 'Vedi tutto',
  children,
  className = '',
  id,
}: {
  titolo: string;
  link?: string;
  testoLink?: string;
  children: React.ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={`contenitore mt-10 sm:mt-12 ${className}`} aria-labelledby={id ? `${id}-titolo` : undefined}>
      <div className="mb-4 flex items-end justify-between gap-4">
        <h2 id={id ? `${id}-titolo` : undefined} className="sezione-titolo">{titolo}</h2>
        {link ? <Link href={link} className="link-sezione shrink-0">{testoLink}</Link> : null}
      </div>
      {children}
    </section>
  );
}
