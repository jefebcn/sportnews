import { describe, expect, it } from 'vitest';
import { sceltaApertura } from '@/lib/contenuti/evidenza';

const a = (slug: string, data: string, extra: { evidenza?: boolean; foto?: object } = {}) => ({ slug, data: new Date(data), ...extra });
const adesso = new Date('2026-12-10T12:00:00+01:00');

describe('notizia di apertura della home', () => {
  it("un'evidenza vecchia non resta in apertura per sempre", () => {
    const elenco = [a('nuova', '2026-12-10T11:00:00+01:00', { foto: {} }), a('vecchia', '2026-12-06T09:00:00+01:00', { evidenza: true, foto: {} })];
    expect(sceltaApertura(elenco, adesso)?.slug).toBe('nuova');
  });

  it("un'evidenza delle ultime 24 ore vince sugli articoli più nuovi", () => {
    const elenco = [a('nuova', '2026-12-10T11:00:00+01:00', { foto: {} }), a('scelta', '2026-12-09T15:00:00+01:00', { evidenza: true })];
    expect(sceltaApertura(elenco, adesso)?.slug).toBe('scelta');
  });

  it('senza evidenza prende il più recente con la foto', () => {
    const elenco = [a('senza-foto', '2026-12-10T11:00:00+01:00'), a('con-foto', '2026-12-10T09:00:00+01:00', { foto: {} })];
    expect(sceltaApertura(elenco, adesso)?.slug).toBe('con-foto');
  });

  it('se la foto più recente è di oltre 48 ore fa prende il più recente', () => {
    const elenco = [a('senza-foto', '2026-12-10T11:00:00+01:00'), a('con-foto', '2026-12-07T09:00:00+01:00', { foto: {} })];
    expect(sceltaApertura(elenco, adesso)?.slug).toBe('senza-foto');
  });

  it('nessun articolo, nessuna apertura', () => {
    expect(sceltaApertura([], adesso)).toBeUndefined();
  });
});
