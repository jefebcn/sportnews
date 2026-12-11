import { describe, expect, it } from 'vitest';
import COLORI from '../lib/colori-sport.json';
import { SPORT } from '../lib/sport';

describe('colori degli sport', () => {
  it('ogni sport ha un colore suo, diverso da tutti gli altri', () => {
    const valori = Object.values(COLORI).map((c) => c.toUpperCase());
    expect(new Set(valori).size).toBe(valori.length);
  });

  it('il sito usa i colori del file comune, anche per Instagram', () => {
    for (const [sport, { colore }] of Object.entries(SPORT)) expect(colore).toBe(COLORI[sport as keyof typeof COLORI]);
  });

  it('il viola di FantaTitano non è il colore di nessuno sport', () => {
    expect(Object.values(COLORI).map((c) => c.toUpperCase())).not.toContain('#4B06FC');
  });
});
