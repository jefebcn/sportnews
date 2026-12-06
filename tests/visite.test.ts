import { describe, expect, it } from 'vitest';
import { leggiConteggio, leggiRighe, mezzanotteRoma } from '@/lib/admin/visite-lettura';

describe('visite (Vercel Web Analytics)', () => {
  it('legge pagine viste e visitatori, ovunque siano nella risposta', () => {
    expect(leggiConteggio({ data: { pageViews: 120, visitors: 45 } })).toEqual({ viste: 120, persone: 45 });
    expect(leggiConteggio({ total: 7, devices: 3 })).toEqual({ viste: 7, persone: 3 });
    expect(leggiConteggio({})).toEqual({ viste: null, persone: null });
  });

  it('legge le righe di una suddivisione e le ordina', () => {
    const r = leggiRighe({ data: [{ requestPath: '/', pageViews: 10, visitors: 4 }, { requestPath: '/calcio', pageViews: 30, visitors: 9 }] }, 'requestPath');
    expect(r).toEqual([
      { voce: '/calcio', viste: 30, persone: 9 },
      { voce: '/', viste: 10, persone: 4 },
    ]);
    expect(leggiRighe({ data: [{ referrerHostname: '', total: 5 }] }, 'referrerHostname')[0].voce).toBe('(diretto)');
  });

  it('mezzanotte di Roma, anche con l’ora legale', () => {
    expect(mezzanotteRoma(new Date('2026-12-06T17:30:00Z')).toISOString()).toBe('2026-12-05T23:00:00.000Z');
    expect(mezzanotteRoma(new Date('2026-07-01T10:00:00Z')).toISOString()).toBe('2026-06-30T22:00:00.000Z');
  });
});
