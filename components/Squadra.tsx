/** Nomi lunghi accorciati come li scrive la redazione (negli articoli si dice «Academy»). */
const NOMI_BREVI: Record<string, string> = { 'SM Academy U22': 'Academy', 'San Marino Academy': 'Academy' };

/** Il nome da mostrare: breve, e con la possibilità di andare a capo dopo la barra (Juvenes/Dogana). */
export const nomeSquadra = (nome: string) => (NOMI_BREVI[nome] ?? nome).replace('/', '/\u200b');

/**
 * Una squadra: nome e pallino col suo colore. Niente stemmi finché non arriva il permesso
 * delle società. Il nome non si taglia: se non ci sta, va a capo.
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
      <span className={`min-w-0 leading-tight [overflow-wrap:anywhere] ${grassetto ? 'font-bold' : ''}`}>{nomeSquadra(nome)}</span>
    </span>
  );
}
