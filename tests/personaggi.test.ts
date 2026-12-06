import { describe, expect, it } from 'vitest';
import { chiaveNome, mappaPersonaggi, nomiListone, personaggiAttivi, personaggioDi } from '@/lib/dati/personaggi-lettura';

// pezzo vero di src/config.js di FantaTitano (06/12), più un omonimo inventato per la prova
const CONFIG = `export const SUPABASE_URL = 'https://abc.supabase.co';
export const PERSONAGGI_ATTIVI = {
  domagnano_9: 'giocatori/domagnano_9.webp', // Simone Nanni
  murata_2: 'giocatori/murata_2.webp', // Alberto Olivieri (FT-T5RT, 04/12)
  fiorentino_4: 'giocatori/fiorentino_4b.webp', // Mattia Costantini (FT-CQSG, 05/12; disegno nuovo 06/12)
  virtus_7: 'giocatori/virtus_7.webp', // Luca Rossi
  virtus_8: 'giocatori/virtus_8.webp', // Rossi Luca
};
/** dopo */
export const ALTRO = { x: 'y' };`;

describe('personaggi FantaTitano', () => {
  it('legge solo le righe di PERSONAGGI_ATTIVI', () => {
    const a = personaggiAttivi(CONFIG);
    expect(a.map((x) => x.id)).toEqual(['domagnano_9', 'murata_2', 'fiorentino_4', 'virtus_7', 'virtus_8']);
    expect(a[1]).toEqual({ id: 'murata_2', club: 'murata', file: 'giocatori/murata_2.webp', nome: 'Alberto Olivieri' });
  });

  it('riconosce il giocatore dal link della federazione e dalla squadra', () => {
    const p = mappaPersonaggi(CONFIG, new Map());
    expect(personaggioDi(p, 'murata', 'olivieri-alberto')).toBe('https://abc.supabase.co/storage/v1/object/public/personaggi/giocatori/murata_2.webp');
    expect(personaggioDi(p, 'fiorentino', 'costantini-mattia')).toMatch(/fiorentino_4b\.webp$/);
    // stessa persona, altra squadra: niente
    expect(personaggioDi(p, 'virtus', 'olivieri-alberto')).toBe(null);
    // senza link: niente, l'iniziale non basta
    expect(personaggioDi(p, 'murata', null)).toBe(null);
  });

  it('se due personaggi danno lo stesso nome nella stessa squadra, nessuno dei due', () => {
    const p = mappaPersonaggi(CONFIG, new Map());
    expect(personaggioDi(p, 'virtus', 'rossi-luca')).toBe(null);
  });

  it('usa anche i nomi del listone', () => {
    const nomi = nomiListone({ societa: [{ giocatori: [{ tmId: '1', nome: 'Simone Nannì' }] }] }, { '1': 'domagnano_9' });
    expect(nomi.get('domagnano_9')).toBe('Simone Nannì');
    expect(chiaveNome('Simone Nannì')).toBe(chiaveNome('nanni-simone'));
  });

  it('senza SUPABASE_URL nessun personaggio', () => {
    expect(mappaPersonaggi(CONFIG.replace(/export const SUPABASE_URL.*\n/, ''), new Map()).size).toBe(0);
  });
});
