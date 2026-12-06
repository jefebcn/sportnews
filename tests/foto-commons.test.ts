import { describe, expect, it } from 'vitest';
// @ts-expect-error script in JavaScript senza tipi
import { autoreDa, credito, licenzaLibera, nomeFile, pulito, SALTA } from '../scripts/foto-commons.mjs';

describe('foto libere da Commons', () => {
  it('tiene solo le licenze adatte a una testata e ai social', () => {
    for (const l of ['CC BY-SA 3.0', 'CC BY-SA 4.0', 'CC BY 2.0', 'CC0', 'Public domain']) expect(licenzaLibera(l)).toBe(true);
    for (const l of ['CC BY-NC-SA 2.0', 'CC BY-ND 4.0', 'CC BY-NC 3.0', 'Fair use', '', 'All rights reserved']) expect(licenzaLibera(l)).toBe(false);
  });

  it('salta calcio, loghi, mappe e squadre non di San Marino', () => {
    for (const c of ['FC Domagnano', 'San Marino rugby union logo.png', 'Sports maps of San Marino', 'Scot Racing', 'Association football in San Marino']) expect(SALTA.test(c)).toBe(true);
    for (const c of ['San Marino Baseball games', 'Sportspeople from San Marino', 'Paragliding in San Marino']) expect(SALTA.test(c)).toBe(false);
  });

  it('nome del file e credito', () => {
    expect(nomeFile('File:Darwin Cubillán v. Riccardo Suardi.jpg')).toBe('darwin-cubillan-v-riccardo-suardi');
    expect(pulito('<a href="x">Biello di Biella</a>&nbsp;')).toBe('Biello di Biella');
    expect(autoreDa('Cruceta_v._Chapelli_(Rimini_@_San_Marino)_2012.jpg : Biello di Biella derivative work: Biello di Biella')).toBe('Biello di Biella');
    expect(autoreDa('Cake6 ( talk )')).toBe('Cake6');
    expect(autoreDa('mwlguide on Flickr (Original version) UCinternational (Crop)')).toBe('mwlguide (Flickr), ritaglio di UCinternational');
    expect(credito({ autore: 'Marco Tiezzi', licenza: 'CC BY-SA 3.0' })).toBe('Foto: Marco Tiezzi / Wikimedia Commons, CC BY-SA 3.0');
  });
});
