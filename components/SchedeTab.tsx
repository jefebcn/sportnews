'use client';

import { useId, useState } from 'react';

/** Schede (Cronaca, Formazioni, Statistiche): il contenuto arriva già disegnato dal server. */
export function SchedeTab({ schede }: { schede: { nome: string; contenuto: React.ReactNode }[] }) {
  const [attiva, setAttiva] = useState(0);
  const id = useId();
  return (
    <div>
      <div role="tablist" aria-label="Dettagli della partita" className="grid grid-cols-3 gap-1.5 sm:gap-3">
        {schede.map((s, i) => (
          <button
            key={s.nome}
            id={`${id}-tab-${i}`}
            role="tab"
            type="button"
            aria-selected={attiva === i}
            aria-controls={`${id}-pannello-${i}`}
            onClick={() => setAttiva(i)}
            className={`titolo min-h-11 rounded-md px-2 py-3 text-base sm:text-xl ${
              attiva === i ? 'bg-notte text-white' : 'bg-white text-notte ring-1 ring-notte/10 hover:ring-brand'
            }`}
          >
            {s.nome}
          </button>
        ))}
      </div>
      {schede.map((s, i) => (
        <div key={s.nome} id={`${id}-pannello-${i}`} role="tabpanel" aria-labelledby={`${id}-tab-${i}`} hidden={attiva !== i} className="mt-4">
          {s.contenuto}
        </div>
      ))}
    </div>
  );
}
