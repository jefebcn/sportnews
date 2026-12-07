/**
 * Il grafico dell'andamento in classifica: giornate in orizzontale, posizione in verticale (1ª in alto).
 * SVG disegnato sul server, senza librerie; si allarga con la colonna.
 */
export function Andamento({ punti, squadre, colore }: { punti: { giornata: number; posizione: number }[]; squadre: number; colore: string }) {
  if (punti.length < 2) return null;
  const L = 400;
  const A = 190;
  const m = { s: 34, d: 12, a: 12, b: 26 };
  const ultima = punti[punti.length - 1].giornata;
  const x = (g: number) => m.s + ((g - 1) / Math.max(1, ultima - 1)) * (L - m.s - m.d);
  const y = (p: number) => m.a + ((p - 1) / Math.max(1, squadre - 1)) * (A - m.a - m.b);
  const linea = punti.map((q, i) => `${i ? 'L' : 'M'}${x(q.giornata).toFixed(1)},${y(q.posizione).toFixed(1)}`).join(' ');
  const righe = [...new Set([1, Math.ceil(squadre / 2), squadre])];
  const ora = punti[punti.length - 1];
  const migliore = Math.min(...punti.map((q) => q.posizione));
  const peggiore = Math.max(...punti.map((q) => q.posizione));
  return (
    <figure>
      <svg
        viewBox={`0 0 ${L} ${A}`}
        className="h-auto w-full max-w-xl"
        role="img"
        aria-label={`Posizione dopo ogni giornata: ${punti.map((q) => `${q.giornata}ª ${q.posizione}°`).join(', ')}`}
      >
        {righe.map((p) => (
          <g key={p}>
            <line x1={m.s} x2={L - m.d} y1={y(p)} y2={y(p)} stroke="#0a1430" strokeOpacity={0.08} />
            <text x={m.s - 8} y={y(p)} textAnchor="end" dominantBaseline="middle" fontSize={13} fill="#5b6b85">
              {p}°
            </text>
          </g>
        ))}
        {punti.map((q) => (
          <text key={q.giornata} x={x(q.giornata)} y={A - 6} textAnchor="middle" fontSize={13} fill="#5b6b85">
            {q.giornata}
          </text>
        ))}
        <path d={linea} fill="none" stroke={colore} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
        {punti.map((q) => (
          <circle key={q.giornata} cx={x(q.giornata)} cy={y(q.posizione)} r={4.5} fill="#fff" stroke={colore} strokeWidth={2.5}>
            <title>{`${q.giornata}ª giornata: ${q.posizione}°`}</title>
          </circle>
        ))}
        <circle cx={x(ora.giornata)} cy={y(ora.posizione)} r={6} fill={colore} stroke="#fff" strokeWidth={2} />
      </svg>
      <figcaption className="mt-1 text-xs text-grigio">
        Ora {ora.posizione}ª · migliore {migliore}ª, peggiore {peggiore}ª. Le posizioni delle giornate passate le calcoliamo noi dai
        risultati: a pari punti contano differenza reti e gol fatti, che possono non coincidere con il criterio ufficiale.
      </figcaption>
    </figure>
  );
}
