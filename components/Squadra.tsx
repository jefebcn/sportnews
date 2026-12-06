/**
 * Una squadra: nome e pallino col suo colore. Niente stemmi finché non arriva il permesso
 * delle società.
 */
export function Squadra({
  nome,
  colore,
  chiaro = false,
  grassetto = false,
  className = '',
}: {
  nome: string;
  colore?: string | null;
  chiaro?: boolean;
  grassetto?: boolean;
  className?: string;
}) {
  return (
    <span className={`inline-flex min-w-0 items-center gap-2 ${className}`}>
      <span
        aria-hidden
        className={`h-2.5 w-2.5 shrink-0 rounded-full ring-1 ${chiaro ? 'ring-white/30' : 'ring-notte/15'}`}
        style={{ backgroundColor: colore ?? '#B8C2D6' }}
      />
      <span className={`truncate ${grassetto ? 'font-bold' : ''}`}>{nome}</span>
    </span>
  );
}
