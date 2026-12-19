import { describe, expect, it } from 'vitest';
import { schemaFoto } from '@/lib/contenuti/schema';

const base = { file: '/foto/x.jpg', ritrae: 'ambiente', alt: 'Una foto di prova' };

describe('foto: fonti e credito', () => {
  it('FSGC e Commons vogliono il fotografo', () => {
    expect(schemaFoto.safeParse(base).success).toBe(false);
    expect(schemaFoto.safeParse({ ...base, fotografo: 'Montanari' }).success).toBe(true);
    expect(schemaFoto.safeParse({ ...base, fonte: 'Wikimedia Commons', licenza: 'CC BY 4.0', link: 'https://commons.wikimedia.org/wiki/File:X.jpg' }).success).toBe(false);
  });

  it('le foto di FSRS, FAMS, FSC, FSSS e FSAL vanno anche senza fotografo', () => {
    expect(schemaFoto.safeParse({ ...base, fonte: 'FAMS' }).success).toBe(true);
    expect(schemaFoto.safeParse({ ...base, fonte: 'FSRS' }).success).toBe(true);
    expect(schemaFoto.safeParse({ ...base, fonte: 'FSC' }).success).toBe(true);
    expect(schemaFoto.safeParse({ ...base, fonte: 'FSSS' }).success).toBe(true);
    expect(schemaFoto.safeParse({ ...base, fonte: 'FSAL' }).success).toBe(true);
    expect(schemaFoto.safeParse({ ...base, fonte: 'FSRS', fotografo: 'Rossi' }).success).toBe(true);
  });
});
