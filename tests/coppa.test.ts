import { describe, expect, it } from 'vitest';
import { alboDoro, costruisciCoppa, eAmmessa, marcatoriCoppa, nomeLato, quando, squadreDi, stagioneMostrata, supercoppa, tabelloneCoppa, type Accoppiamento } from '../lib/dati/coppa-lettura';

/* HTML di prova con la stessa forma del «Tabellone» della pagina della federazione */
const riga = (nome: string, gol?: number, rigori?: number, vince = false) => `
  <div class="row mb-2">
    <div class="col-8"><img src="x.png" class="little-logo" alt="logo ${nome}"><span>${nome}</span></div>
    <div class="col-1 d-flex"><span class="team-square-color" style="color: #E41111"><i class="fa-solid fa-shield"></i></span></div>
    <div class="col-2 d-flex align-items-center p-0">
      <span>${gol ?? ''}</span>${rigori !== undefined ? `\n<span class="ms-2">(${rigori})</span>` : ''}
    </div>
    <div class="col-1 d-flex p-0"><span>${vince ? '<i class="fa-solid fa-caret-left"></i>' : ''}</span></div>
  </div>`;
type G = [string, number | undefined, string, number | undefined, string, number?, number?];
const gara = ([c, gc, o, go, data, rc, ro]: G) => `
  <div class="col-12 col-md-6 d-flex">
    <a href="https://www.fsgc.sm/it/partita/${c}-${o}/1" class="d-flex w-100 text-reset">
      <div class="col-9">${riga(c, gc, rc)}${riga(o, go, ro)}</div>
      <div class="col-3"><span>${data}\n20:45</span></div>
    </a>
  </div>`;
const turno = (nome: string, gare: G[]) => `
  <div class="col-12"><div class="bg-primary p-3 text-white"><span>${nome}</span></div>
  <div class="row g-0">${gare.map(gara).join('')}</div></div>`;
const pagina = (turni: string, albo: [string, string][] = []) => `
  <div class="tab-pane fade" id="pills-calendar">qui il calendario: <span>Ottavi | andata</span></div>
  <div class="tab-pane fade" id="pills-ranking" role="tabpanel">${turni}</div>
  <div class="tab-pane fade" id="pills-honours-list"><table><thead><tr><th>Anno</th><th>Vincitore</th></tr></thead><tbody>
  ${albo.map(([a, v]) => `<tr><td class="p-3">${a}</td><td class="p-3">${v}</td></tr>`).join('')}
  </tbody></table></div>`;

const STAGIONE = pagina(
  turno('Ottavi | andata', [
    ['Domagnano', 3, 'Faetano', 1, '08/09/2026'],
    ['San Giovanni', 0, 'Cosmos', 1, '09/09/2026'],
    ['Pennarossa', 3, 'Cailungo', 0, '09/09/2026'],
  ]) +
    turno('Ottavi | ritorno', [
      ['Faetano', 2, 'Domagnano', 4, '27/10/2026'],
      ['Cosmos', 1, 'San Giovanni', 1, '28/10/2026'],
      ['Cailungo', 1, 'Pennarossa', 4, '28/10/2026'],
    ]) +
    turno('Quarti | andata', [
      ['La Fiorita', 0, 'Cosmos', 1, '25/11/2026'],
      ['Domagnano', 2, 'Pennarossa', 1, '09/12/2026'],
    ]) +
    turno('Quarti | ritorno', [
      ['Cosmos', 3, 'La Fiorita', 0, '09/12/2026'],
      ['Pennarossa', undefined, 'Domagnano', undefined, '15/12/2026'],
    ]),
  [
    ['2025-26', 'La Fiorita'],
    ['2024-25', 'Virtus'],
  ],
);

describe('lettura del tabellone della Coppa', () => {
  it('legge turni, fasi, squadre, gol e date solo dal pannello del tabellone', () => {
    const g = tabelloneCoppa(STAGIONE);
    expect(g).toHaveLength(10);
    expect(g[0]).toMatchObject({ turno: 'Ottavi', fase: 'andata', casa: 'domagnano', ospite: 'faetano', gc: 3, go: 1, rc: null, data: '08/09/2026 20:45' });
    expect(g[0].coloreCasa).toBe('#E41111');
    expect(g[0].url).toBe('https://www.fsgc.sm/it/partita/Domagnano-Faetano/1');
    expect(g.at(-1)).toMatchObject({ turno: 'Quarti', fase: 'ritorno', casa: 'pennarossa', gc: null, go: null, data: '15/12/2026 20:45' });
  });

  it('legge i rigori tra parentesi', () => {
    const g = tabelloneCoppa(pagina(turno('Finale', [['Tre Fiori', 1, 'La Fiorita', 1, '23/05/2026', 3, 4]])));
    expect(g[0]).toMatchObject({ turno: 'Finale', fase: 'unica', gc: 1, go: 1, rc: 3, ro: 4 });
  });

  it('legge la stagione mostrata dalla pagina', () => {
    const bottoni = `<a class="py-1 px-2 rounded-5 text-white bg-secondary" href="https://www.fsgc.sm/it/campionato/x/5?season_id=4">2024 - 2025</a>
      <a class="py-1 px-2 rounded-5 text-white fw-bold bg-primary" href="https://www.fsgc.sm/it/campionato/x/5?season_id=24">2025 - 2026</a>`;
    expect(stagioneMostrata(bottoni)).toBe('2025-26');
    expect(stagioneMostrata('<p>niente</p>')).toBeNull();
    expect(stagioneMostrata('<a class="px-2 bg-primary" href="https://www.fsgc.sm/it/campionato/x/3?season_id=50">2026 - 2026</a>')).toBe('2026');
  });

  it('pagina senza tabellone: nessuna gara', () => {
    expect(tabelloneCoppa('<html><body>niente</body></html>')).toEqual([]);
  });

  it("legge l'albo d'oro dalla stagione più recente", () => {
    expect(alboDoro(STAGIONE)).toEqual([
      { stagione: '2025-26', vincitore: 'La Fiorita', id: 'lafiorita' },
      { stagione: '2024-25', vincitore: 'Virtus', id: 'virtus' },
    ]);
  });
});

describe('costruzione del tabellone', () => {
  const ids = (a: Accoppiamento) => squadreDi(a).map((s) => s.id);

  it('somma andata e ritorno, segna chi passa e lascia aperto il turno non finito', () => {
    const c = costruisciCoppa(tabelloneCoppa(STAGIONE), alboDoro(STAGIONE));
    const ottavi = c.turni.find((t) => t.nome === 'Ottavi')!;
    const domFae = ottavi.accoppiamenti.find((a) => ids(a).includes('faetano'))!;
    expect(domFae.totale).toEqual([7, 3]);
    expect(domFae.passa).toBe('domagnano');
    const sgCos = ottavi.accoppiamenti.find((a) => ids(a).includes('cosmos'))!;
    expect(sgCos.totale).toEqual([1, 2]);
    expect(sgCos.passa).toBe('cosmos');

    const quarti = c.turni.find((t) => t.nome === 'Quarti')!;
    const aperto = quarti.accoppiamenti.find((a) => ids(a).includes('domagnano'))!;
    expect(aperto.totale).toBeNull();
    expect(aperto.passa).toBeNull();
    expect(aperto.prossima?.data).toBe('15/12/2026 20:45');
    expect(quando(aperto.prossima!.data)).toBe('15/12, ore 20:45');
  });

  it('la detentrice ammessa ai quarti sta nella colonna degli ottavi, accanto a chi incontrerà', () => {
    const c = costruisciCoppa(tabelloneCoppa(STAGIONE), alboDoro(STAGIONE));
    const ottavi = c.turni.find((t) => t.nome === 'Ottavi')!;
    expect(ottavi.ammesse).toEqual([{ squadra: expect.objectContaining({ id: 'lafiorita' }), turno: 'Quarti', detentrice: true }]);
    // quarti nell'ordine della pagina: La Fiorita-Cosmos, poi Domagnano-Pennarossa
    const colonna = ottavi.colonna.map((v) => (eAmmessa(v) ? `*${v.squadra.id}` : ids(v).join('-')));
    expect(colonna).toEqual(['*lafiorita', 'sangiovanni-cosmos', 'domagnano-faetano', 'pennarossa-cailungo']);
  });

  it("se la pagina mostra un'edizione già nell'albo d'oro, la detentrice è la vincitrice dell'edizione prima", () => {
    const albo = [
      { stagione: '2025-26', vincitore: 'Murata Futsal', id: 'murata' },
      { stagione: '2024-25', vincitore: 'La Fiorita Futsal', id: 'lafiorita' },
    ];
    expect(costruisciCoppa(tabelloneCoppa(STAGIONE), albo, [], '2025-26').detentrice).toBe('lafiorita');
    expect(costruisciCoppa(tabelloneCoppa(STAGIONE), albo, [], '2026-27').detentrice).toBe('murata');
  });

  it('senza sorteggio noto le semifinali restano da decidere; la finale si costruisce dalle semifinali', () => {
    const c = costruisciCoppa(tabelloneCoppa(STAGIONE));
    expect(c.turni.map((t) => [t.nome, t.accoppiamenti.length])).toEqual([
      ['Ottavi', 3],
      ['Quarti', 2],
      ['Semifinali', 0],
      ['Finale', 0],
    ]);
  });

  it('con il sorteggio noto: semifinale con «la vincente di» e finale tra le vincenti', () => {
    const c = costruisciCoppa(tabelloneCoppa(STAGIONE), [], [
      { turno: 'Semifinali', accoppiamenti: [['cosmos', ['domagnano', 'pennarossa']]], fonte: 'https://www.fsgc.sm/' },
    ]);
    const semi = c.turni.find((t) => t.nome === 'Semifinali')!;
    expect(semi.accoppiamenti).toHaveLength(1);
    expect(semi.accoppiamenti[0].daSorteggio).toBe(true);
    expect(nomeLato(semi.accoppiamenti[0].lati[0])).toBe('Cosmos');
    expect(nomeLato(semi.accoppiamenti[0].lati[1])).toBe('Vincente Domagnano-Pennarossa');
  });

  it('un sorteggio con squadre che non sono nel turno di prima si ignora', () => {
    const c = costruisciCoppa(tabelloneCoppa(STAGIONE), [], [
      { turno: 'Semifinali', accoppiamenti: [['virtus', 'tremonti' as string]], fonte: 'https://www.fsgc.sm/' },
    ]);
    expect(c.turni.find((t) => t.nome === 'Semifinali')!.accoppiamenti).toEqual([]);
  });

  it('finale decisa ai rigori: vince chi ne segna di più', () => {
    const html = pagina(
      turno('Semifinale | andata', [
        ['Virtus', 0, 'Tre Fiori', 0, '04/03/2026'],
        ['La Fiorita', 0, 'Juvenes Dogana', 0, '04/03/2026'],
      ]) +
        turno('Semifinale | ritorno', [
          ['Tre Fiori', 1, 'Virtus', 0, '18/03/2026'],
          ['Juvenes Dogana', 1, 'La Fiorita', 2, '18/03/2026'],
        ]) +
        turno('Finale', [['Tre Fiori', 1, 'La Fiorita', 1, '23/05/2026', 3, 4]]),
    );
    const c = costruisciCoppa(tabelloneCoppa(html));
    const finale = c.turni.find((t) => t.nome === 'Finale')!.accoppiamenti[0];
    expect(finale.rigori).toEqual([3, 4]);
    expect(finale.passa).toBe('lafiorita');
    expect(c.vincitrice?.id).toBe('lafiorita');
    expect(c.turni.find((t) => t.nome === 'Semifinali')!.accoppiamenti.map((a) => a.passa)).toEqual(['trefiori', 'lafiorita']);
  });
});

describe('Supercoppa', () => {
  it('gara unica decisa ai rigori, con albo d\'oro', () => {
    const html =
      '<a class="px-2 bg-primary" href="https://www.fsgc.sm/it/campionato/x/3?season_id=50">2026 - 2026</a>' +
      pagina(turno('Finale', [['Tre Fiori', 2, 'La Fiorita', 2, '25/08/2026', 4, 3]]), [['2025-26', 'Virtus']]);
    const s = supercoppa(html);
    expect(s.stagione).toBe('2026');
    expect(s.partita?.rigori).toEqual([4, 3]);
    expect(s.partita?.passa).toBe('trefiori');
    expect(s.albo[0]).toEqual({ stagione: '2025-26', vincitore: 'Virtus', id: 'virtus' });
  });

  it('edizione non ancora in calendario: nessuna gara, resta l\'albo d\'oro', () => {
    const s = supercoppa(pagina('', [['2025-26', 'Murata Futsal']]));
    expect(s.partita).toBeNull();
    expect(s.albo[0].id).toBe('murata');
  });
});

describe('marcatori della Coppa', () => {
  const tabella = (colonne: string[], righe: [string, string, ...number[]][]) => `
    <div class="tab-pane fade" id="pills-scorers"><table class="table"><thead><tr class="text-uppercase">
    <th class="p-3">Pos</th><th class="p-3">Nome</th>${colonne.map((c) => `<th class="p-3 js-sort"><div>${c}<div class="sort-icons"></div></div></th>`).join('')}
    </tr></thead><tbody>
    ${righe
      .map(
        ([nome, squadra, ...n], i) => `<tr class="text-center align-middle"><td class="p-3 fw-bold">${i + 1}</td>
        <td class="p-3"><a class="d-block" href="https://www.fsgc.sm/it/giocatore/x/1">${nome}</a><small class="text-muted d-block">${squadra}</small></td>
        ${n.map((v) => `<td class="p-3" data-sort="${v}">${v}</td>`).join('')}</tr>`,
      )
      .join('')}
    </tbody></table></div>`;

  it('legge gol, assist e presenze, con i pari merito', () => {
    const m = marcatoriCoppa(
      tabella(['Gol', 'Assist', 'Presenze'], [
        ['Roberto Guidotti', 'Cosmos', 4, 0, 4],
        ['Marseljan Mema', 'Pennarossa', 3, 0, 4],
        ['Andrea Gjoni', 'Virtus', 3, 1, 3],
        ['Kevin Lisi', 'Juvenes Dogana', 1, 0, 2],
      ]),
    );
    expect(m.map((x) => [x.posizione, x.nome, x.club, x.gol, x.assist, x.presenze])).toEqual([
      [1, 'Roberto Guidotti', 'cosmos', 4, 0, 4],
      [2, 'Marseljan Mema', 'pennarossa', 3, 0, 4],
      [2, 'Andrea Gjoni', 'virtus', 3, 1, 3],
      [4, 'Kevin Lisi', 'juvenes', 1, 0, 2],
    ]);
  });

  it('nel futsal la federazione pubblica solo i gol', () => {
    const m = marcatoriCoppa(tabella(['Gol'], [['Danilo Busignani', 'Murata Futsal', 7]]));
    expect(m).toEqual([{ posizione: 1, nome: 'Danilo Busignani', squadra: 'Murata Futsal', club: 'murata', gol: 7, assist: null, presenze: null }]);
  });

  it('senza la scheda marcatori: elenco vuoto', () => {
    expect(marcatoriCoppa('<p>niente</p>')).toEqual([]);
  });
});
