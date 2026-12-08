import { describe, expect, it } from 'vitest';
import { schedaPartitaDa, tempoDaCronaca } from '@/lib/dati/fsgc-partita';

// Pezzi ridotti della pagina partita della federazione (dicembre 2026).
const testa = (stato: string, ris: string) => `
  <div class="col-6 px-2 text-center table-text-responsive">
    <div class="d-flex"><small class="text-${stato} mb-0 text-uppercase">X</small></div>
    <h1 class="text-fsgc mt-2"><span class="team-square-color"><i class="fa-solid fa-shield"></i></span> ${ris} <span><i></i></span></h1>
    <small class="text-tertiary text-uppercase mt-2">Competizione</small>
    <div class="mt-1 d-flex flex-column text-center"><span>06/12/2026</span><span>Orario 15:00</span><span>Stadio di Montecchio</span></div>
  </div>
  </div>`;
const voce = (tipo: string, nome: string) => `<div><span class="fw-bold">${tipo}</span><br><a href="https://www.fsgc.sm/it/giocatore/x/1" class="fw-bold">${nome}</a></div>`;
const cambio = (entra: string, esce: string) =>
  `<div><div><span class="fw-bold">Entra</span>&nbsp;<a href="#" class="fw-bold">${entra}</a><br><span>Esce</span>&nbsp;<a href="#">${esce}</a></div><i class="fa-solid fa-arrows-to-line"></i></div>`;
const evento = (min: string, casa: string, ospite: string) =>
  `<tr class="border"><td class="col-5 text-end">${casa}</td><td class="col-2"><p class="fw-bold mb-0">${min}</p></td><td class="col-5 text-start">${ospite}</td></tr>`;
const fase = (t: string, min: string) => `<tr><td colspan="3"><i class="fa-solid fa-stopwatch"></i><span>${t}<small class="text-tertiary ms-2">${min}</small></span></td></tr>`;
const giocatore = (n: string, nome: string, ruolo: string, capitano = false) =>
  `<td class="col-1"><p class="mb-0 fw-bold">${n}</p></td><td class="col-5"><a href="#" class="fw-bold">${nome}</a>${capitano ? '<i class="fa-solid fa-circle-c me-1"></i>' : ''}<p class="mb-0 fw-italic">${ruolo}</p></td>`;
const ospiteG = (n: string, nome: string, ruolo: string) =>
  `<td class="col-5"><div class="text-end"><a href="https://www.fsgc.sm/it/giocatore/${nome.toLowerCase().replace(/[^a-z]+/g, '-')}/7" class="fw-bold">${nome}</a></div><p class="text-end mb-0 fw-italic">${ruolo}</p></td><td class="col-1"><p class="mb-0 fw-bold">${n}</p></td>`;
const stat = (casa: number, voce: string, ospite: number) =>
  `<tr><td class="col"><div><i></i><span class="fw-bold mb-0">${casa}</span></div></td><td class="col-9"><p class="fw-bold mb-0">${voce}</p></td><td class="col"><div><span class="fw-bold mb-0">${ospite}</span><i></i></div></td></tr>`;

const pagina = (stato: string, ris: string) => `
<script>var translations = {"a":"Fine Secondo Tempo"};</script>
${testa(stato, ris)}
<div class="tab-content">
  <div class="tab-pane" id="pills-details">
    <table><tbody>
      ${fase('Fine Secondo Tempo', "90&#039; + 10&#039;")}
      ${evento('90&#039;', cambio('S. Boateng', 'E. Costa'), '')}
      ${evento('85&#039;', voce('Assist', 'A. Bua') + voce('Gol', 'K. Zonzini'), '')}
      ${evento('63&#039;', '', voce('Ammonizione', 'L. Braschi'))}
      ${fase('Inizio Secondo Tempo', '45&#039;')}
      ${fase('Fine Primo Tempo', '45&#039;')}
      ${fase('Inizio Primo Tempo', '0&#039;')}
    </tbody></table>
    <table><tbody>
      <tr><td class="fw-bold p-4"><i></i> Arbitro</td></tr><tr><td class="p-4">Rossi Mario</td></tr>
      <tr><td class="fw-bold p-4"><i></i> Assistente</td></tr><tr><td class="p-4">Bianchi Luca</td></tr>
    </tbody></table>
  </div>
  <div class="tab-pane" id="pills-rosters">
    <table>
      <thead><tr><th colspan="4">Allenatori</th></tr></thead>
      <tbody>
        <tr><td colspan="2"><a href="#" class="fw-bold">Benedetti Francesco</a><br><span>Allenatore</span></td><td colspan="2"><a href="#" class="fw-bold">Rossi Paolo</a><br><span>Allenatore</span></td></tr>
        <tr><th colspan="4">Titolari</th></tr>
        <tr>${giocatore('1', 'R. Colella', 'Portiere')}${ospiteG('1', 'A. Maggioli', 'Portiere')}</tr>
        <tr>${giocatore('40', 'F. Quaranta', 'Difensore', true)}${ospiteG('3', 'G. Rigoni', 'Difensore')}</tr>
        <tr><th colspan="4">Panchina</th></tr>
        <tr>${giocatore('96', 'S. Di Noto', 'Portiere')}${ospiteG('54', 'R. Bracconi', 'Portiere')}</tr>
      </tbody>
    </table>
  </div>
  <div class="tab-pane" id="pills-stats">
    <table><tbody>${stat(2, 'Gol', 1)}${stat(0, 'Autogol', 0)}${stat(1, 'Ammonizione', 2)}</tbody></table>
  </div>
</div>`;

describe('pagina partita della federazione', () => {
  const s = schedaPartitaDa(pagina('finished', '2:1'));

  it('legge stato, punteggio e stadio', () => {
    expect(s).toMatchObject({ stato: 'finita', gc: 2, go: 1, luogo: 'Stadio di Montecchio' });
    expect(schedaPartitaDa(pagina('live', '1:1'))).toMatchObject({ stato: 'live', gc: 1, go: 1 });
  });

  it('legge la cronaca: fasi, gol, assist, cartellini e cambi dalla parte giusta', () => {
    expect(s.cronaca[0]).toEqual({ genere: 'fase', testo: 'Fine Secondo Tempo', minuto: "90'+10'" });
    expect(s.cronaca[1]).toEqual({ genere: 'eventi', minuto: "90'", casa: [{ tipo: 'Cambio', giocatore: 'S. Boateng', esce: 'E. Costa' }], ospite: [] });
    expect(s.cronaca[2]).toMatchObject({ casa: [{ tipo: 'Assist', giocatore: 'A. Bua' }, { tipo: 'Gol', giocatore: 'K. Zonzini' }] });
    expect(s.cronaca[3]).toMatchObject({ casa: [], ospite: [{ tipo: 'Ammonizione', giocatore: 'L. Braschi' }] });
    // lo slug del link della federazione distingue i giocatori con lo stesso nome abbreviato
    expect(s.cronaca[2]).toMatchObject({ casa: [{ slug: 'x' }, { slug: 'x' }] });
  });

  it('legge arbitri, formazioni e statistiche', () => {
    expect(s.ufficiali).toEqual([{ ruolo: 'Arbitro', nome: 'Rossi Mario' }, { ruolo: 'Assistente', nome: 'Bianchi Luca' }]);
    expect(s.formazioni?.allenatori).toEqual({ casa: 'Benedetti Francesco', ospite: 'Rossi Paolo' });
    expect(s.formazioni?.titolari.casa[1]).toEqual({ numero: '40', nome: 'F. Quaranta', ruolo: 'Difensore', capitano: true, slug: null });
    expect(s.formazioni?.titolari.ospite[1]).toEqual({ numero: '3', nome: 'G. Rigoni', ruolo: 'Difensore', capitano: false, slug: 'g-rigoni' });
    expect(s.formazioni?.panchina.ospite).toHaveLength(1);
    expect(s.statistiche).toEqual([
      { voce: 'Gol', casa: 2, ospite: 1 },
      { voce: 'Autogol', casa: 0, ospite: 0 },
      { voce: 'Ammonizione', casa: 1, ospite: 2 },
    ]);
  });

  it('il tempo di gioco viene dalle fasi della cronaca, non dagli script', () => {
    expect(tempoDaCronaca(s.cronaca)).toBeNull(); // finita
    expect(tempoDaCronaca([{ genere: 'fase', testo: 'Inizio Primo Tempo', minuto: "0'" }])).toBe('1° tempo');
    expect(tempoDaCronaca([{ genere: 'fase', testo: 'Fine Primo Tempo', minuto: "45'" }, { genere: 'fase', testo: 'Inizio Primo Tempo', minuto: "0'" }])).toBe('Intervallo');
  });

  it('una pagina diversa non inventa niente', () => {
    expect(schedaPartitaDa('<html><body>Pagina non trovata</body></html>')).toEqual({
      stato: null, gc: null, go: null, luogo: null, cronaca: [], ufficiali: [], formazioni: null, statistiche: [],
    });
  });
});
