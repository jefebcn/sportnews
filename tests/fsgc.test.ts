import { describe, expect, it } from 'vitest';
import { calendarioFsgc, classificaUfficiale, idSocieta, partiteLiveFsgc, tempoDiGioco } from '@/lib/dati/fsgc-lettura';

// Pezzi ridotti delle pagine vere della federazione (dicembre 2026).
const riga = (data: string, casa: string, ris: string, ospite: string, id = 1) => `
  <tr class=" text-center align-middle text-nowrap">
    <td class="p-3 border-start-0">${data}</td>
    <td class="p-3"><a href="https://www.fsgc.sm/it/squadra/x/6" class="text-reset">${casa}</a></td>
    <td class="p-3"><a href="https://www.fsgc.sm/it/partita/x-y/${id}">${ris}</a></td>
    <td class="p-3"><a href="#">${ospite}</a></td>
    <td class="p-3">Stadio di Acquaviva</td>
  </tr>`;
const tabella = (g: number, righe: string) => `
  <span>Giornata ${g}</span>
  <table><thead><tr><th>Data</th><th>Squadra in Casa</th><th>Risultato</th><th>Squadra ospite</th><th>Stadio</th></tr></thead>
  <tbody>${righe}</tbody></table>`;

describe('calendario della federazione', () => {
  const html =
    tabella(1, riga('28/08/2026\n21:15 ', 'Folgore', '5 - 0', 'Murata', 1807) + riga('29/08/2026 15:00', 'Juvenes-Dogana', '1 - 1', 'San Marino Academy')) +
    tabella(2, riga('Rimandato', 'Cailungo', '-', 'Domagnano') + riga('05/09/2026 15:00', 'Tre Fiori', '0 - 3 (tav.)', 'La Fiorita') + riga('06/09/2026 15:00', 'Faetano', '1 - 0', 'Sospeso'));

  it('legge giornate, squadre, risultati e link', () => {
    const c = calendarioFsgc(html);
    expect(c).toHaveLength(4); // «Sospeso» non è una squadra: la riga si scarta
    expect(c[0]).toMatchObject({ giornata: 1, casa: 'folgore', ospite: 'murata', gc: 5, go: 0, stato: null, nota: null, url: 'https://www.fsgc.sm/it/partita/x-y/1807' });
    expect(c[1]).toMatchObject({ casa: 'juvenes', ospite: 'academy' });
  });

  it('riconosce rinvii e tavolino', () => {
    const c = calendarioFsgc(html);
    expect(c[2]).toMatchObject({ giornata: 2, casa: 'cailungo', stato: 'rinviata', gc: null, nota: 'Rimandato' });
    expect(c[3]).toMatchObject({ casa: 'trefiori', ospite: 'lafiorita', stato: 'tavolino', gc: 0, go: 3 });
  });

  it('nomi delle società: accenti, trattini, «Futsal»', () => {
    expect(idSocieta('Juvenes Dogana Futsal')).toBe('juvenes');
    expect(idSocieta('S.S. Murata')).toBe(null);
    expect(idSocieta('La Fiorita')).toBe('lafiorita');
  });
});

describe('classifica ufficiale', () => {
  it('prende la tabella Pos · Squadra · Punti', () => {
    const html = `<table><tr><th>Altro</th></tr></table>
      <table><thead><tr><th>Pos</th><th>Squadra</th><th>Punti</th></tr></thead>
      <tbody><tr><td>1</td><td>Folgore</td><td>28</td></tr><tr><td>2</td><td>Virtus</td><td>26</td></tr></tbody></table>`;
    expect(classificaUfficiale(html)).toEqual([
      { posizione: 1, club: 'folgore', punti: 28 },
      { posizione: 2, club: 'virtus', punti: 26 },
    ]);
  });
});

describe('pagina live', () => {
  const scheda = (pillola: string, punteggio = '0:0') => `
    <div class="col-12 col-sm-6 col-md-4 live-block px-2 pb-4"><div class="card">
      <div class="card-header p-3"><div class="row">
        <div class="col-5"><div class="card-logo-match"></div><small>Fiorentino</small></div>
        <div class="col-2">${punteggio}</div>
        <div class="col-5"><small>San Giovanni</small></div>
      </div></div>
      <div class="card-body p-4">
        ${pillola}
        <p class="m-0 text-tertiary text-uppercase my-3">Competizione</p>
      </div>
      <div class="card-footer p-3"><a href="https://www.fsgc.sm/it/partita/fiorentino-san-giovanni/1908">Dettagli</a></div>
    </div></div>`;

  it('partita in programma', () => {
    const [p] = partiteLiveFsgc(scheda('<div class="py-1 px-3 bg-scheduled rounded-pill d-flex"><p class="mb-0">In programma</p></div>'));
    expect(p).toEqual({ sport: 'calcio', casa: 'fiorentino', ospite: 'sangiovanni', gc: 0, go: 0, stato: 'scheduled', testo: 'In programma', minuto: null, url: 'https://www.fsgc.sm/it/partita/fiorentino-san-giovanni/1908' });
  });

  it('riconosce il futsal dalla riga della competizione', () => {
    const [p] = partiteLiveFsgc(scheda('<div class="bg-scheduled rounded-pill"><p>In programma</p></div>').replace('Competizione', 'Futsal Serie A'));
    expect(p.sport).toBe('futsal');
  });

  it('il minuto si legge solo se la federazione lo scrive', () => {
    const [p] = partiteLiveFsgc(scheda('<div class="py-1 px-3 bg-live rounded-pill d-flex"><p class="mb-0">Live</p><span>45\' + 2\'</span></div>', '1:2'));
    expect(p).toMatchObject({ stato: 'live', gc: 1, go: 2, minuto: "45'+2'" });
  });
});

describe('tempo di gioco dalla pagina partita', () => {
  it('segue la cronaca, ignorando le traduzioni della pagina', () => {
    const traduzioni = `<script>var translations = {"a":"Fine Secondo Tempo"};</script>`;
    expect(tempoDiGioco(`${traduzioni}<li>Inizio Primo Tempo 0'</li>`)).toBe('1T');
    expect(tempoDiGioco(`<li>Inizio Primo Tempo 0'</li><li>Fine Primo Tempo 45'+2'</li>`)).toBe('INT');
    expect(tempoDiGioco(`<li>Fine Primo Tempo</li><li>Inizio Secondo Tempo 45'</li>`)).toBe('2T');
    expect(tempoDiGioco(`<li>Fine Secondo Tempo 90'+3'</li>`)).toBe('FINE');
    expect(tempoDiGioco('<p>nulla</p>')).toBe(null);
  });

  it('pagina vera di una partita in corso (06/12, 1° tempo): le traduzioni stanno in «var lang»', () => {
    const vera = `<td colspan="3" class="text-center py-3"><i class="fa-solid fa-stopwatch me-2"></i>
      <span>Inizio Primo Tempo
      <small class="text-tertiary ms-2">0&#039;</small></span></td>
      <script>var lang = {"first_half_start":"Inizio Primo Tempo","first_half_end":"Fine Primo Tempo","second_half_start":"Inizio Secondo Tempo","second_half_end":"Fine Secondo Tempo"};</script>`;
    expect(tempoDiGioco(vera)).toBe('1T');
  });
});

import { statoDa, unisciLive, type PartitaLive } from '@/lib/dati/live';

describe('diretta: unione delle fonti', () => {
  const p = (o: Partial<PartitaLive>): PartitaLive => ({ sport: 'calcio', casa: 'aa', ospite: 'bb', gc: 0, go: 0, stato: 'live', minuto: null, tempo: '1T', ...o });
  it('stato dalle classi della federazione', () => {
    expect([statoDa('live'), statoDa('finished'), statoDa('scheduled'), statoDa('postponed'), statoDa(null)]).toEqual(['live', 'finished', 'scheduled', null, null]);
  });
  it('il punteggio di FantaTitano aggiorna quello della federazione, il tempo resta', () => {
    expect(unisciLive([p({})], [p({ gc: 1, tempo: null })])).toEqual([p({ gc: 1 })]);
  });
  it('a partita finita per la federazione non si tocca nulla', () => {
    expect(unisciLive([p({ stato: 'finished', gc: 2, tempo: null })], [p({ gc: 1 })])[0].gc).toBe(2);
  });
});

describe('classifica ufficiale del futsal', () => {
  it('legge la tabella della pagina del campionato, con «Futsal» nei nomi', () => {
    const html = `<table><tr><th>Pos</th><th>Squadra</th><th>Punti</th><th>G</th></tr>
      <tr><td>4</td><td>Tre Penne Futsal</td><td>21</td><td>11</td></tr>
      <tr><td>5</td><td>Libertas Futsal</td><td>21</td><td>11</td></tr>
      <tr><td>7</td><td>Juvenes Dogana Futsal</td><td>15</td><td>12</td></tr></table>`;
    expect(classificaUfficiale(html)).toEqual([
      { posizione: 4, club: 'trepenne', punti: 21 },
      { posizione: 5, club: 'libertas', punti: 21 },
      { posizione: 7, club: 'juvenes', punti: 15 },
    ]);
  });
});
