import { describe, expect, it } from 'vitest';
import { esportazioniLetterali } from '@/lib/dati/letterali';

describe('esportazioniLetterali', () => {
  it('legge le costanti letterali nel formato dei file FantaTitano', () => {
    const src = `/** commento */
export const GIORNATE = 30;
export const CALENDARIO = [
  [1,"folgore","murata","2026-08-28T21:15:00+02:00","Stadio di Acquaviva",5,0],
  [30,"trefiori","folgore",null,null,null,null],
];
export const REFERTI = [{g:1,casa:"academy",ospite:"fiorentino",arbitro:"Rossi M.",eventi:[["fiorentino_14", 40, "goal"]]}];
export const PROVVISORI = {};`;
    const out = esportazioniLetterali(src);
    expect(out.GIORNATE).toBe(30);
    expect(out.CALENDARIO).toEqual([
      [1, 'folgore', 'murata', '2026-08-28T21:15:00+02:00', 'Stadio di Acquaviva', 5, 0],
      [30, 'trefiori', 'folgore', null, null, null, null],
    ]);
    expect((out.REFERTI as { eventi: unknown[] }[])[0].eventi).toEqual([['fiorentino_14', 40, 'goal']]);
    expect(out.PROVVISORI).toEqual({});
  });

  it('non esegue codice: le costanti non letterali si saltano', () => {
    const src = `import x from './x.js';
export const A = [1, 2];
export const B = globalThis.process.exit(1);
export const C = [...A];
export const D = [1, (() => 2)()];
export const E = { ['chiave']: 1 };
export function f() { return 1; }
export const SQUADRE = [['a','A']].map(([id, nome]) => ({ id, nome }));`;
    const out = esportazioniLetterali(src);
    expect(out).toEqual({ A: [1, 2] });
  });

  it('rifiuta __proto__ come chiave', () => {
    expect(esportazioniLetterali('export const A = {"__proto__": {x: 1}};')).toEqual({});
  });
});
