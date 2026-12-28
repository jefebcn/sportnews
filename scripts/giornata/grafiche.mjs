#!/usr/bin/env node
/**
 * Le grafiche di fine giornata del campionato del Titano (1080×1350), dai dati di social/giornate/<n>.json
 * scritti da scripts/giornata/dati.ts. Stili scelti da Andrea e Alex (10/12):
 * Un carosello a giornata finita, in quest'ordine (Andrea, 10/12):
 *   giornata-<n>-1-risultati.png  foto (ogni volta diversa, meglio il migliore della giornata) e punteggi
 *   giornata-<n>-2-top11.png      squadra della giornata del Voto Titano, con gol e assist (solo calcio)
 *   giornata-<n>-3-classifica.png classifica a colori, senza maglie
 *   giornata-<n>-4-marcatori.png  classifica marcatori: a pari gol prima chi ha più assist
 * e il post «Domani si torna in campo», il giorno prima della prima partita della giornata dopo (Andrea, 10/12):
 *   giornata-<n+1>-partite.png    le partite della giornata dopo (stile A, tabellone)
 *
 *   node scripts/giornata/grafiche.mjs 13
 *   node scripts/giornata/grafiche.mjs 13 --foto public/foto/2026/x.jpg --fotografo Novelli \
 *        --giocatore "Augusto Garcia Rufer" --frase "Gol nel 4-0 della Folgore al Cosmos" [--archivio]
 *
 * La foto dei risultati è facoltativa e la sceglie la redazione: deve essere davvero il giocatore
 * nominato, con il credito «© FSGC / Fotografo» («foto d'archivio» se è di un'altra partita).
 * Senza foto lo sfondo è un campo disegnato. Sempre «Nª giornata», mai «dopo N giornate» (Andrea, 10/12).
 * Le maglie sono una sola immagine bianca (assets/social/maglia-base.webp), colorata qui con il colore
 * della squadra: nessuno stemma, solo nome e colore.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const RADICE = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const richiedi = createRequire(import.meta.url);
let NAVY = '#0A1430', AZ = '#2EA8FF';

const dato = (p) => {
  const est = path.extname(p).slice(1).toLowerCase().replace('jpg', 'jpeg');
  return `data:${est === 'woff2' ? 'font/woff2' : `image/${est}`};base64,${fs.readFileSync(p).toString('base64')}`;
};
const font = (pacchetto, file) => dato(path.join(RADICE, 'node_modules/@fontsource', pacchetto, 'files', file));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const LOGO = dato(path.join(RADICE, 'public/brand/logo-scuro.webp'));
const SFONDI = JSON.parse(fs.readFileSync(path.join(RADICE, 'public/sfondi/crediti.json'), 'utf8'));
const RIMANDO = 'Leggi di più su titanpulse.site';
const FOTO_USATE = path.join(RADICE, 'social/foto-risultati.json');

/* ------------------------------------------------------------------ argomenti */
const arg = (nome) => {
  const i = process.argv.indexOf(`--${nome}`);
  return i > 0 ? process.argv[i + 1] : undefined;
};
const n = Number(process.argv[2]);
if (!n) throw new Error('uso: node scripts/giornata/grafiche.mjs <giornata> [--foto … --fotografo … --giocatore … --frase …]');
// --dati <file.json>: altri dati con la stessa forma (per esempio le partite del futsal)
const fileDati = arg('dati') ? path.resolve(arg('dati')) : path.join(RADICE, 'social/giornate', `${n}.json`);
if (!fs.existsSync(fileDati)) throw new Error(`manca ${path.relative(RADICE, fileDati)}: prima scripts/giornata/dati.ts ${n}`);
const D = JSON.parse(fs.readFileSync(fileDati, 'utf8'));
const foto = arg('foto');
const FUTSAL = D.sport === 'futsal';
/** sopra il titolo: il futsal si dice sempre (Andrea, 10/12) */
const CAMP = FUTSAL ? 'Futsal · campionato del Titano' : 'Campionato del Titano';
/** i colori: il calcio blu notte, il futsal petrolio e turchese, così non si confondono (Andrea, 10/12) */
const PAL = FUTSAL
  ? { navy: '#072628', az: '#2CE0C8', rgb: '44,224,200', fondo: '#030f10', pan: '#0b2426,#061819', chiaro: '#0f4448', ricca: '#164a4c,#0b2a2c', luce: '#9ff5e8' }
  : { navy: '#0A1430', az: '#2EA8FF', rgb: '46,168,255', fondo: '#05080f', pan: '#0c1424,#080d18', chiaro: '#1a2a52', ricca: '#26355c,#121a34', luce: '#7fd0ff' };
NAVY = PAL.navy;
AZ = PAL.az;
// --squadra <id> al posto di --giocatore quando la foto è di squadra (per esempio nel futsal, dove le foto dei singoli sono poche)
if (foto && (!arg('fotografo') || !(arg('giocatore') || arg('squadra')))) throw new Error('con --foto servono --fotografo (credito «© FSGC / Nome») e --giocatore (chi è nella foto) o --squadra (foto di squadra)');

/* ------------------------------------------------------------------ squadre */
const nome = (id) => ({ academy: 'Academy' })[id] ?? D.club[id]?.nome ?? id;
const sigla = (id) => D.club[id]?.sigla ?? id.slice(0, 3).toUpperCase();
const col = (id) => D.club[id]?.colore ?? '#8899bb';
const lum = (h) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** testo bianco o blu scuro sopra il colore della squadra */
const ink = (h) => (lum(h) > 0.33 ? NAVY : '#fff');

/** le maglie colorate, preparate nel browser prima di disegnare (vedi colora più sotto) */
const MAGLIE = {};
/** una maglia vista davanti nel colore della squadra, con il numero facoltativo a metà petto */
const maglia = (id, w, numero = '', bordo = '') => {
  const c = col(id);
  const img = `<img src="${MAGLIE[c]}" style="width:100%;height:100%;object-fit:contain;display:block">`;
  const num = numero ? `<b style="position:absolute;left:0;right:0;top:24%;text-align:center;font:900 ${Math.round(w * 0.42)}px/1 B;color:${ink(c)}">${numero}</b>` : '';
  const filtro = bordo ? `filter:drop-shadow(0 0 1.2px ${bordo}) drop-shadow(0 0 1.2px ${bordo});` : '';
  return `<span style="position:relative;display:block;width:${w}px;height:${Math.round(w * 1.12)}px;${filtro}">${img}${num}</span>`;
};

const FONT = `@font-face{font-family:B;font-weight:900;src:url(${font('barlow-condensed', 'barlow-condensed-latin-900-normal.woff2')})}
@font-face{font-family:B;font-weight:800;src:url(${font('barlow-condensed', 'barlow-condensed-latin-800-normal.woff2')})}
@font-face{font-family:M;font-weight:500;src:url(${font('montserrat', 'montserrat-latin-500-normal.woff2')})}
@font-face{font-family:M;font-weight:700;src:url(${font('montserrat', 'montserrat-latin-700-normal.woff2')})}
*{margin:0;padding:0;box-sizing:border-box}body{width:1080px;height:1350px;position:relative;overflow:hidden;font-family:M;color:#fff}`;
/** con --storia la stessa grafica sta al centro di una storia 1080×1920, lontano dai bordi coperti da Instagram */
const STORIA = process.argv.includes('--storia');
/** il pallino e la scritta dello sport in alto a destra, come nelle grafiche degli altri sport: sul calcio sempre (Andrea, 19/12).
 * Dove in alto a destra c'è già il bollino della giornata, la scritta gli sta accanto, a sinistra. */
const COLORE_CALCIO = JSON.parse(fs.readFileSync(path.join(RADICE, 'lib/colori-sport.json'), 'utf8')).calcio;
const SPORT_CSS = `.sport{position:absolute;right:52px;top:76px;z-index:6;color:#fff;font:700 30px M;letter-spacing:2px;text-transform:uppercase;display:flex;align-items:center;gap:16px;text-shadow:0 2px 10px rgba(0,0,0,.45)}
.sport i{width:24px;height:24px;border-radius:50%;background:${COLORE_CALCIO}}`;
const ACCANTO = '.sport{right:200px}';
/** nel carosello la scritta sta solo sulla prima pagina, i risultati; nelle storie sempre (Andrea, 19/12) */
const NIENTE_SPORT = '.sport{display:none}';
// il futsal ha la scritta solo nelle storie, con il suo turchese
const SPORT = FUTSAL ? (STORIA ? `<div class="sport"><i style="background:${PAL.az}"></i>Futsal</div>` : '') : '<div class="sport"><i></i>Calcio</div>';
const doc = (css, corpo, fuori = '') =>
  `<!doctype html><html><head><meta charset="utf-8"><style>${FONT}${SPORT ? SPORT_CSS : ''}${css}${STORIA ? 'body{height:1920px}.tela{position:absolute;left:0;top:285px;width:1080px;height:1350px}' : ''}</style></head><body>${STORIA ? `${fuori}<div class="tela">${SPORT}${corpo}</div>` : fuori + SPORT + corpo}</body></html>`;

/* ------------------------------------------------------------------ A. partite della giornata dopo
 * Gli orari sono aperti, senza rettangolo attorno (Andrea, 10/12). */
function partite() {
  // --giorno 2026-12-12: solo le partite di quel giorno (per «Oggi si gioca»)
  const solo = arg('giorno');
  const delGiorno = (iso) => iso && new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' }).format(new Date(iso)) === solo;
  const P = { ...D.prossima, partite: D.prossima.partite.filter((p) => !solo || delGiorno(p.inizio)) };
  const giorno = (iso) => {
    const s = new Intl.DateTimeFormat('it-IT', { timeZone: 'Europe/Rome', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(iso));
    return s.charAt(0).toUpperCase() + s.slice(1);
  };
  const ora = (iso) => new Intl.DateTimeFormat('it-IT', { timeZone: 'Europe/Rome', hour: '2-digit', minute: '2-digit' }).format(new Date(iso)).replace(':', '.');
  const gruppi = [];
  for (const p of P.partite) {
    // «gruppo» nei dati: più sport nella stessa grafica (per esempio «Futsal · Martedì 15 dicembre»)
    const g = p.gruppo ?? (p.inizio ? giorno(p.inizio) : 'Data da definire');
    const u = gruppi.at(-1);
    if (u && u.giorno === g) u.p.push(p);
    else gruppi.push({ giorno: g, p: [p] });
  }
  // «Oggi si gioca» (--giorno) non è uguale a «Domani si torna in campo»: sotto c'è la foto di un campo (Andrea, 10/12).
  // Le foto sono in public/sfondi, da Commons: il credito va solo nella didascalia.
  // --sfondo <nome> anche senza --giorno: «Oggi il futsal» ha tutta la giornata, anche la partita del martedì
  // lo sfondo cambia da un giorno all'altro, ma è sempre un campo dello sport giusto (Andrea, 10/12):
  // calcio solo campi in erba verde, futsal solo campi da futsal
  const giro = FUTSAL ? ['futsal-palazzetto', 'futsal-porta'] : ['calcio-campo', 'calcio-bandierina', 'calcio-linee'];
  const scelto = giro[(P.giornata * 7 + (solo ? new Date(solo).getUTCDay() : 0)) % giro.length];
  const campo = solo || arg('sfondo') ? (arg('sfondo') ?? scelto) : null;
  if (campo) console.log(`didascalia: Foto di sfondo: ${SFONDI[campo].autore} / Wikimedia Commons, ${SFONDI[campo].licenza} (${SFONDI[campo].link})`);
  const fondo = campo
    ? `background:linear-gradient(rgba(5,8,15,.45),rgba(5,8,15,.6) 45%,rgba(5,8,15,.8)),url(${dato(path.join(RADICE, 'public/sfondi', `${campo}.jpg`))}) center/cover`
    : `background:${PAL.fondo}`;
  // titolo su due righe con «|»: il post del giorno prima è «Domani si torna / in campo» (Andrea, 10/12)
  // la storia del giorno di gara è «Oggi si gioca», il post del giorno prima «Domani si torna in campo», tutto in bianco (Andrea, 10/12)
  const [t1, t2] = (arg('titolo') ?? (solo ? 'Oggi si gioca' : 'Domani si torna|in campo')).split('|');
  const dueRighe = t2 ? `.tit{font-size:112px;line-height:.92}.tit em{font-style:normal}.pannello{top:430px}` : '';
  // con la foto di un campo sotto (--sfondo, --giorno): scritte più leggibili (Andrea, 28/12)
  const suFoto = '.occ{color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.8)}.pannello{background:rgba(8,13,24,.62)}.fonte{color:rgba(255,255,255,.7)}.led small{color:rgba(255,255,255,.7)}.g{color:rgba(255,255,255,.75)}.bar{box-shadow:0 0 0 1px rgba(255,255,255,.3)}body::after{content:"";position:absolute;inset:0;background:rgba(5,8,15,.22);z-index:0}.tela{z-index:1}';
  const css = `body{${fondo}}
body::before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse 70% 40% at 50% -5%,rgba(${PAL.rgb},${campo ? '.35' : '.55'}),transparent 70%)} /* nessuna luce in basso (Andrea, 24/12) */
.punti{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.08) 1.5px,transparent 1.6px);background-size:14px 14px;-webkit-mask-image:linear-gradient(#000,transparent 40%);mask-image:linear-gradient(#000,transparent 40%)}
.logo{position:absolute;left:52px;top:50px;height:80px;z-index:3}
.testa{position:absolute;left:60px;right:60px;top:170px;z-index:3;text-align:center}
.occ{font:700 24px M;letter-spacing:8px;text-transform:uppercase;color:${AZ}}
.tit{font:900 130px/.9 B;text-transform:uppercase;letter-spacing:2px;text-shadow:0 0 30px rgba(${PAL.rgb},.55)}
.pannello{position:absolute;left:44px;right:44px;top:360px;bottom:110px;z-index:3;border-radius:22px;background:linear-gradient(${PAL.pan});border:2px solid rgba(${PAL.rgb},.35);box-shadow:0 0 0 6px rgba(${PAL.rgb},.06),0 30px 60px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.08);padding:22px 30px;display:flex;flex-direction:column;justify-content:space-evenly}
.g{font:700 20px M;letter-spacing:4px;text-transform:uppercase;color:rgba(255,255,255,.55);display:flex;align-items:center;gap:14px;margin:4px 0}.g::after{content:'';flex:1;height:1px;background:rgba(255,255,255,.15)}
.r{display:grid;grid-template-columns:1fr 170px 1fr;align-items:center;height:76px}
.sq{display:flex;align-items:center;gap:14px;font:800 40px/1 B;text-transform:uppercase;white-space:nowrap;overflow:hidden}.sq.b{flex-direction:row-reverse;text-align:right}
.bar{flex:none;width:8px;height:46px;border-radius:4px}
.led{position:relative;justify-self:center;min-width:150px;text-align:center;font:900 52px/1 B;letter-spacing:3px;color:${AZ};text-shadow:0 0 14px rgba(${PAL.rgb},.9)}
/* l'orario sta sulla stessa riga dei nomi delle squadre, il campo sotto non lo sposta (Andrea, 14/12) */
.led small{position:absolute;left:-40px;right:-40px;top:calc(100% + 4px);white-space:nowrap;font:700 15px M;letter-spacing:1px;color:rgba(255,255,255,.45);text-shadow:none}
.rim{position:absolute;left:0;right:0;bottom:40px;text-align:center;font:500 24px M;color:rgba(255,255,255,.7);z-index:3}
.fonte{position:absolute;left:0;right:0;bottom:78px;text-align:center;font:500 18px M;color:rgba(255,255,255,.4);z-index:3}${campo ? '.pannello{background:rgba(8,13,24,.42);backdrop-filter:blur(4px)}' : ''}${campo ? suFoto : ''}${dueRighe}`;
  const riga = (p) => `<div class="r"><div class="sq"><i class="bar" style="background:${col(p.casa)}"></i>${esc(nome(p.casa))}</div><div class="led">${p.inizio ? ora(p.inizio) : '—'}<small>${esc((p.luogo ?? '').replace(/^Stadio di /, ''))}</small></div><div class="sq b"><i class="bar" style="background:${col(p.ospite)}"></i>${esc(nome(p.ospite))}</div></div>`;
  const corpo = gruppi.map((g) => `<div class="g">${esc(g.giorno)}</div>${g.p.map(riga).join('')}`).join('');
  return doc(css, `<div class="punti"></div><img class="logo" src="${LOGO}"><div class="testa"><div class="occ">${esc(arg('occhiello') ?? `${FUTSAL && !STORIA ? 'Futsal · ' : ''}${P.giornata}ª giornata`)}</div><div class="tit">${esc(t1)}${t2 ? `<br><em>${esc(t2)}</em>` : ''}</div></div><div class="pannello">${corpo}</div><div class="fonte">Orari e campi dal calendario FSGC</div><div class="rim">${RIMANDO}</div>`);
}

/* ------------------------------------------------------------------ C. classifica a colori */
function classifica() {
  const css = `body{background:${NAVY}}
body::before{content:'';position:absolute;inset:0;background:linear-gradient(160deg,${PAL.chiaro},${NAVY} 55%)}
.logo{position:absolute;left:52px;top:52px;height:84px;z-index:3}
.testa{position:absolute;left:60px;right:60px;top:160px;z-index:3}
.occ{display:inline-block;font:700 24px M;letter-spacing:3px;text-transform:uppercase;color:${NAVY};background:${AZ};padding:6px 14px 5px}
.tit{font:900 100px/.92 B;text-transform:uppercase;margin-top:10px}
.corpo{position:absolute;left:44px;right:44px;top:350px;z-index:3;display:flex;flex-direction:column;gap:5px}
.cl{display:grid;grid-template-columns:56px 1fr 70px 80px;gap:0 18px;align-items:center;height:49px;border-radius:10px;padding:0 16px 0 0;overflow:hidden;font:800 32px/1 B;text-transform:uppercase;color:#fff;text-shadow:0 1px 4px rgba(0,0,0,.55)}
.cl .pos{height:100%;display:grid;place-items:center;background:rgba(0,0,0,.25);font:900 30px B}
.cl .dr{text-align:right;font:700 22px M;opacity:.85}.cl .pt{text-align:right;font:900 40px B}
.rim{position:absolute;left:0;right:0;bottom:34px;text-align:center;font:500 24px M;color:rgba(255,255,255,.78);z-index:3}
.fonte{position:absolute;left:0;right:0;bottom:72px;text-align:center;font:500 18px M;color:rgba(255,255,255,.5);z-index:3}`;
  const dr = (d) => (d > 0 ? `+${d}` : String(d));
  const righe = D.classifica.map((r) => `<div class="cl" style="background:linear-gradient(90deg,${col(r.club)},color-mix(in srgb,${col(r.club)} 45%,${NAVY}) 70%)"><span class="pos">${r.pos}</span><span>${esc(nome(r.club))}</span><span class="dr">${dr(r.diff)}</span><span class="pt">${r.punti}</span></div>`).join('');
  return doc(css + NIENTE_SPORT, `<img class="logo" src="${LOGO}"><div class="testa"><div class="occ">${FUTSAL ? 'Futsal · ' : ''}${n}ª giornata</div><div class="tit">Classifica</div></div><div class="corpo">${righe}</div><div class="fonte">Dai risultati e dalla classifica ufficiale della federazione</div><div class="rim">${RIMANDO}</div>`);
}

/* ------------------------------------------------------------------ F. risultati con la foto */
function risultati() {
  const sfondo = foto
    ? `<img class="ft" src="${dato(path.resolve(RADICE, foto))}">`
    : `<div class="ft" style="background:radial-gradient(ellipse at 50% 30%,rgba(255,255,255,.14),transparent 60%),repeating-linear-gradient(0deg,${FUTSAL ? '#1f5f99 0 90px,#1b5689 90px 180px' : '#2f7d4b 0 90px,#2a7344 90px 180px'})"></div>`;
  const css = `body{background:#000}
.ft{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:${arg('centro') ?? '50% 30%'}}
.velo{position:absolute;inset:0;background:linear-gradient(rgba(6,12,30,.7),rgba(6,12,30,.1) 18%,rgba(6,12,30,.4) 29%,rgba(6,12,30,.78) 38%,rgba(6,12,30,.6) 75%,rgba(6,12,30,.92))}
.logo{position:absolute;left:52px;top:50px;height:84px;z-index:3}
.cred{position:absolute;left:56px;top:142px;font:500 20px M;color:rgba(255,255,255,.85);z-index:3}
.bad{position:absolute;right:52px;top:52px;z-index:3;width:110px;height:110px;border-radius:50%;background:rgba(255,255,255,.95);color:${NAVY};display:grid;place-items:center;text-align:center;box-shadow:0 0 0 6px rgba(${PAL.rgb},.6)}
.bad b{font:900 50px/.8 B;color:${AZ}}.bad small{display:block;font:700 13px M;letter-spacing:1px;text-transform:uppercase}
.tit{position:absolute;left:0;right:0;top:468px;text-align:center;z-index:3;font:900 80px/.9 B;text-transform:uppercase;letter-spacing:2px;text-shadow:0 4px 20px rgba(0,0,0,.5)}
.tit span{display:block;font:700 22px M;letter-spacing:6px;color:${AZ};text-shadow:0 0 6px rgba(0,0,0,1),0 0 18px rgba(0,0,0,.9)}
.griglia{position:absolute;left:44px;right:44px;top:582px;z-index:3;display:grid;grid-template-columns:1fr 1fr;gap:14px}
.c{display:grid;grid-template-columns:76px 1fr 1fr 76px;align-items:center;height:110px;padding:0 10px;border-radius:16px;background:rgba(10,20,48,.45);backdrop-filter:blur(10px) saturate(1.2);border:1.5px solid rgba(255,255,255,.3);box-shadow:inset 0 1px 0 rgba(255,255,255,.25)}
.sq{display:flex;flex-direction:column;align-items:center;gap:2px;font:800 20px/1 B;letter-spacing:1px}
.g{text-align:center;font:900 84px/1 B}.g.p{opacity:.55}.g.x{font-size:30px;line-height:1.1}
.chi{position:absolute;left:56px;right:56px;bottom:112px;z-index:3;display:flex;align-items:center;gap:14px;font:700 26px M}
.chi i{width:6px;height:44px;background:${AZ}}
.chi small{display:block;font:500 20px M;color:rgba(255,255,255,.75)}
.fondo{position:absolute;left:0;right:0;bottom:0;height:86px;z-index:3;display:flex;align-items:center;justify-content:center;font:500 24px M;color:#fff}`;
  const cella = (p) => {
    const finita = p.gc !== null && p.go !== null;
    // rinviata o sospesa: al posto del punteggio la parola della federazione
    const mezzo = finita
      ? `<div class="g${p.gc < p.go ? ' p' : ''}">${p.gc}</div><div class="g${p.go < p.gc ? ' p' : ''}">${p.go}</div>`
      : `<div class="g x" style="grid-column:2/4">${esc(p.stato ?? 'da giocare')}</div>`;
    return `<div class="c"><div class="sq">${maglia(p.casa, 42)}${esc(sigla(p.casa))}</div>${mezzo}<div class="sq">${maglia(p.ospite, 42)}${esc(sigla(p.ospite))}</div></div>`;
  };
  // ogni giornata una foto diversa, possibilmente del migliore della settimana (Andrea, 10/12)
  const usate = fs.existsSync(FOTO_USATE) ? JSON.parse(fs.readFileSync(FOTO_USATE, 'utf8')) : {};
  const questa = `${FUTSAL ? 'futsal' : 'calcio'} ${n}`;
  if (foto) {
    const chiave = path.basename(foto);
    if (usate[chiave] && usate[chiave] !== questa) console.log(`attenzione: ${chiave} è già nei risultati di ${usate[chiave]}: scegline un'altra`);
    else if (!arg('nome')) fs.writeFileSync(FOTO_USATE, `${JSON.stringify({ ...usate, [chiave]: questa }, null, 2)}\n`);
  } else {
    const migliori = D.top11
      ? [D.top11.portiere, ...D.top11.difensori, ...D.top11.centrocampisti, ...D.top11.attaccanti].sort((a, b) => b.voto - a.voto)
      : [...(D.protagonisti ?? [])].sort((a, b) => b.gol - a.gol);
    console.log(`foto dei risultati: meglio il migliore della giornata, se c'è una sua foto FSGC: ${migliori.slice(0, 3).map((x) => `${x.nomeCompleto ?? x.nome} (${nome(x.club)}${x.voto ? `, voto ${x.voto}` : `, ${x.gol} gol`})`).join('; ')}`);
  }
  const credito = foto ? `<div class="cred">© FSGC / ${esc(arg('fotografo'))}${process.argv.includes('--archivio') ? " · foto d'archivio" : ''}</div>` : '';
  // sotto la foto: chi è, dove gioca, gol e assist della giornata (Andrea, 10/12), dai referti
  const chiE = foto && arg('giocatore') && (D.protagonisti ?? []).find((x) => x.nome.toLowerCase() === arg('giocatore').toLowerCase());
  if (foto && arg('giocatore') && !chiE) console.log(`attenzione: ${arg('giocatore')} non ha gol né assist nella ${n}ª giornata: scegli uno che ha segnato`);
  const partitaDi = chiE && D.risultati.find((p) => p.casa === chiE.club || p.ospite === chiE.club);
  const numeri = chiE ? [chiE.gol && `${chiE.gol} ${chiE.gol === 1 ? 'gol' : 'gol'}`, chiE.assist && `${chiE.assist} assist`].filter(Boolean).join(' e ') : '';
  // foto di squadra: il risultato della sua partita
  const sq = foto && arg('squadra');
  const pSq = sq && D.risultati.find((p) => p.casa === sq || p.ospite === sq);
  if (sq && !pSq) throw new Error(`${sq} non ha giocato nella ${n}ª giornata`);
  const esito = pSq && pSq.gc !== null && pSq.go !== null && (pSq.gc === pSq.go ? 'Pareggio' : (pSq.gc > pSq.go) === (pSq.casa === sq) ? 'Vittoria' : 'Sconfitta');
  const sotto = arg('frase') ?? (chiE
    ? `${nome(chiE.club)} · ${numeri} in ${nome(partitaDi.casa)}-${nome(partitaDi.ospite)} ${partitaDi.gc}-${partitaDi.go}`
    : esito
      ? `${esito} in ${nome(pSq.casa)}-${nome(pSq.ospite)} ${pSq.gc}-${pSq.go}`
      : 'Dai referti ufficiali');
  const chi = foto ? `<div class="chi"><i></i><div>${esc(arg('giocatore') ?? nome(sq))}<small>${esc(sotto)}</small></div></div>` : `<div class="chi"><i></i><div><small>${esc(sotto)}</small></div></div>`;
  // nella storia la foto e il velo coprono tutto lo schermo, non solo il riquadro centrale
  const storiaCss = STORIA ? 'body>.ft,body>.velo{height:1920px}' : '';
  return doc(css + storiaCss + ACCANTO, `<img class="logo" src="${LOGO}">${credito}<div class="bad"><div><b>${n}ª</b><small>giornata</small></div></div>
<div class="tit"><span>${CAMP}</span>Risultati</div><div class="griglia">${D.risultati.map(cella).join('')}</div>${chi}<div class="fondo">${RIMANDO}</div>`, `${sfondo}<div class="velo"></div>`);
}

/* ------------------------------------------------------------------ base di marcatori e Top 11 */
// gol e assist senza sfondo, accanto alla maglia, senza legenda (Andrea, 13/12): il pallone classico
// bianco e nero in basso a sinistra, uno per gol; la scarpa bianca in basso a destra, una per assist. Disegni nostri.
const PALLONE = `<svg viewBox="0 0 24 24"><defs><clipPath id="pc"><circle cx="12" cy="12" r="10.4"/></clipPath><radialGradient id="pg" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#e8ecf2"/><stop offset="1" stop-color="#9aa3b2"/></radialGradient></defs><circle cx="12" cy="12" r="10.4" fill="url(#pg)"/><g clip-path="url(#pc)" fill="#15181f" stroke="#15181f" stroke-width="1.3" stroke-linejoin="round"><path d="M12 7.6l4.2 3-1.6 4.9H9.4l-1.6-4.9z"/><path d="M12 7.6V3.4M16.2 10.6l4-1.3M14.6 15.5l2.5 3.4M9.4 15.5l-2.5 3.4M7.8 10.6l-4-1.3" fill="none"/><path d="M9.6 .4h4.8L12 3.4zM21.6 5.8l1.5 4.6-2.9-1.1zM20.5 21l-3.9 2.8.5-4.9zM3.5 21l3.9 2.8-.5-4.9zM2.4 5.8L.9 10.4l2.9-1.1z"/></g><circle cx="12" cy="12" r="10.4" fill="none" stroke="#15181f" stroke-width="1.6"/></svg>`;
const SCARPA = `<svg viewBox="0 0 24 24"><path d="M3.4 6.2c0-.7.5-1.2 1.2-1.2h4.1c.5 0 .9.3 1.1.7l1.1 2.4 5.6 1.6c3.4 1 5.4 2.2 5.4 4.1v.6c0 .5-.4.9-.9.9H4.6c-.7 0-1.2-.5-1.2-1.2z" fill="#fff" stroke="${NAVY}" stroke-width="1"/><path d="M11.3 9.4l.9-1.2M13.4 10l.9-1.2M15.5 10.6l.9-1.2" stroke="${NAVY}" stroke-width="1" stroke-linecap="round"/><g fill="#fff" stroke="${NAVY}" stroke-width=".8"><rect x="4.6" y="15" width="1.9" height="2.8" rx=".6"/><rect x="8.2" y="15" width="1.9" height="2.8" rx=".6"/><rect x="14.6" y="15" width="1.9" height="2.8" rx=".6"/><rect x="18.6" y="15" width="1.9" height="2.8" rx=".6"/></g></svg>`;
const grana = `data:image/svg+xml;base64,${Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 0"/></filter><rect width="300" height="300" filter="url(#n)"/></svg>').toString('base64')}`;
const ricca = (corpo, { css = '', filigrana = '', giornata = false } = {}) => doc(`body{background:radial-gradient(ellipse 80% 60% at 85% 0%,rgba(${PAL.rgb},.35),transparent 60%),radial-gradient(ellipse at 50% 18%,${PAL.ricca} 60%,${NAVY})}
body::after{content:'';position:absolute;left:0;right:0;bottom:0;height:10px;background:linear-gradient(90deg,${AZ},${PAL.luce})}
.grana{position:absolute;inset:0;background:url(${grana});opacity:.07;mix-blend-mode:screen;z-index:1;pointer-events:none}
.raggi{position:absolute;right:-200px;top:-260px;width:900px;height:900px;background:repeating-linear-gradient(115deg,rgba(${PAL.rgb},.10) 0 26px,transparent 26px 70px);-webkit-mask-image:radial-gradient(circle at 70% 30%,#000,transparent 65%);mask-image:radial-gradient(circle at 70% 30%,#000,transparent 65%)}
.filig{position:absolute;right:-30px;top:120px;font:900 520px/.8 B;color:transparent;-webkit-text-stroke:3px rgba(255,255,255,.07);letter-spacing:-10px;white-space:nowrap}
.logo{position:absolute;left:52px;top:52px;height:86px;z-index:5}
.giornata{position:absolute;right:52px;top:58px;z-index:5;text-align:center;transform:rotate(4deg);background:${AZ};color:${NAVY};padding:10px 22px 8px;box-shadow:6px 6px 0 rgba(0,0,0,.35)}
.giornata b{display:block;font:900 64px/.85 B}.giornata span{font:700 17px M;letter-spacing:3px;text-transform:uppercase}
.rim{position:absolute;left:0;right:0;bottom:34px;text-align:center;font:500 24px M;color:rgba(255,255,255,.78);z-index:5}
.occ{display:inline-block;font:700 26px M;letter-spacing:3px;text-transform:uppercase;color:${NAVY};background:#fff;padding:6px 16px 5px;transform:skewX(-10deg);margin-bottom:14px}
.occ span{display:inline-block;transform:skewX(10deg)}
.tit{font:900 112px/.92 B;text-transform:uppercase;white-space:nowrap;text-shadow:0 6px 24px rgba(0,0,0,.35)}
.tit em{font-style:normal;color:${AZ}}
.testa{position:absolute;left:60px;right:60px;top:190px;z-index:3}
${NIENTE_SPORT}${css}`, `<div class="raggi"></div>${filigrana ? `<div class="filig">${filigrana}</div>` : ''}<div class="grana"></div><img class="logo" src="${LOGO}">
${giornata ? `<div class="giornata"><b>${n}ª</b><span>giornata</span></div>` : ''}${corpo}<div class="rim">${RIMANDO}</div>`);

/* ------------------------------------------------------------------ classifica marcatori */
function marcatori() {
  const M = D.marcatori;
  const [primo, ...altri] = M;
  // a pari gol e assist la stessa posizione
  const pos = (i) => {
    let k = i;
    while (k > 0 && M[k - 1].gol === M[i].gol && M[k - 1].assist === M[i].assist) k--;
    return k + 1;
  };
  const riga = (m, i) => `<div class="r"><span class="pos">${pos(i)}</span><span class="mg2">${maglia(m.club, 52)}</span><div class="nm"><b>${esc(m.nome)}</b><small><i style="background:${col(m.club)}"></i>${esc(nome(m.club))}</small></div><span class="as">${FUTSAL ? '' : `${m.assist} assist`}</span><span class="pl">⚽<b>${m.gol}</b></span></div>`;
  return ricca(`<div class="testa"><div class="occ"><span>${CAMP} · ${n}ª giornata</span></div><div class="tit">Classifica <em>marcatori</em></div>
<div class="primo" style="--c:${col(primo.club)}"><div class="mg">${maglia(primo.club, 160, String(pos(0)))}</div><div class="pn"><small>Capocannoniere</small><b>${esc(primo.nome)}</b><span><i></i>${esc(nome(primo.club))}</span></div><div class="pg"><b>${primo.gol}</b><span>gol</span>${FUTSAL ? '' : `<em>${primo.assist} assist</em>`}</div></div>
<div class="m">${altri.map((m, k) => riga(m, k + 1)).join('')}</div>
<div class="fonte">${FUTSAL ? 'Gol dai referti ufficiali' : 'Gol e assist dai referti ufficiali · a pari gol, prima chi ha più assist'}</div></div>`, {
    css: `.primo{position:relative;margin-top:30px;display:grid;grid-template-columns:190px 1fr 160px;align-items:center;gap:14px;padding:20px 28px;border-radius:20px;background:linear-gradient(105deg,color-mix(in srgb,var(--c) 70%,${NAVY}) 0%,color-mix(in srgb,var(--c) 25%,${NAVY}) 60%,rgba(${PAL.rgb},.18));border:3px solid rgba(255,255,255,.22);box-shadow:0 20px 44px rgba(0,0,0,.4)}
.mg{justify-self:center;filter:drop-shadow(0 10px 14px rgba(0,0,0,.45))}
.pn{min-width:0}.pn small{display:block;font:700 22px M;letter-spacing:3px;text-transform:uppercase;opacity:.85}.pn b{display:block;margin-top:4px;font:900 70px/.95 B;text-transform:uppercase;white-space:nowrap;overflow:hidden}
.pn span{display:flex;align-items:center;gap:10px;margin-top:8px;font:700 26px M}.pn i{width:16px;height:16px;border-radius:50%;background:var(--c);box-shadow:0 0 0 2px #fff}
.pg{text-align:center}.pg b{display:block;font:900 160px/.85 B;text-shadow:0 6px 24px rgba(0,0,0,.35)}.pg span{font:700 24px M;letter-spacing:3px;text-transform:uppercase}
/* anche il capocannoniere ha i suoi assist, come gli altri (Andrea, 14/12); nel futsal la federazione non li pubblica */
.pg em{display:block;margin-top:10px;font:700 22px M;font-style:normal;color:rgba(255,255,255,.8)}
.m{margin-top:20px;display:flex;flex-direction:column}
.r{display:grid;grid-template-columns:60px 70px 1fr auto auto;gap:14px;align-items:center;padding:12px 8px;border-bottom:2px solid rgba(255,255,255,.09)}
.r:last-child{border-bottom:0}
.pos{font:900 48px B;color:${AZ};text-align:center}.mg2{display:flex;justify-content:center;filter:drop-shadow(0 4px 6px rgba(0,0,0,.4))}
.nm{min-width:0}.nm b{display:block;font:800 44px/1 B;text-transform:uppercase;white-space:nowrap}.nm small{display:flex;align-items:center;gap:8px;margin-top:4px;font:500 22px M;color:rgba(255,255,255,.8)}.nm i{width:12px;height:12px;border-radius:50%;box-shadow:0 0 0 2px rgba(255,255,255,.8)}
.pl{display:flex;align-items:center;gap:6px;padding:6px 18px 6px 10px;border-radius:999px;background:#fff;font:34px/1 'Noto Color Emoji';box-shadow:0 4px 10px rgba(0,0,0,.3)}.pl b{font:900 50px/1 B;color:${NAVY}}
.as{font:700 22px M;color:rgba(255,255,255,.7);margin-right:6px}
.fonte{margin-top:14px;text-align:center;font:500 22px M;color:rgba(255,255,255,.6)}`,
  });
}

/* ------------------------------------------------------------------ Top 11 */
function top11() {
  const T = D.top11;
  // le linee dalla difesa all'attacco: dalla linea «taglio» in poi giocano gli attaccanti;
  // la punta è il migliore, chi viene dopo gioca più indietro
  const C = [...T.centrocampisti], A = [...T.attaccanti];
  const file = [T.difensori];
  for (let i = 1; i < T.linee.length; i++) {
    const daA = i >= T.taglio;
    file.push(daA ? A.splice(A.length - T.linee[i], T.linee[i]) : C.splice(0, T.linee[i]));
  }
  const tutti = [T.portiere, ...T.difensori, ...T.centrocampisti, ...T.attaccanti];
  const top = Math.max(...tutti.map((x) => x.voto));
  const voto = (v) => String(v).replace('.', ',');
  // fino a tre, un'icona per ogni gol o assist; da quattro in su un'icona sola con il numero
  const segni = (icona, quanti, cls) => (quanti ? `<span class="ev ${cls}">${quanti > 3 ? `<i>${icona}</i><b>${quanti}</b>` : `<i>${icona}</i>`.repeat(quanti)}</span>` : '');
  const pedina = (x) => `<div class="p${x.voto === top ? ' mvp' : ''}"><div class="sh">${maglia(x.club, 78)}<span class="v">${voto(x.voto)}</span>${segni(PALLONE, x.gol, 'gol')}${segni(SCARPA, x.assist, 'as')}</div><b>${esc(x.omonimo ? x.nomeCompleto : x.nome)}</b><small>${esc(nome(x.club))}</small></div>`;
  const righe = file.slice().reverse().map((r) => `<div class="fila">${r.map(pedina).join('')}</div>`).join('') + `<div class="fila">${pedina(T.portiere)}</div>`;
  return ricca(`<div class="testa"><div class="occ"><span>La Top 11 · ${T.modulo}</span></div><div class="tit">Squadra della <em>giornata</em></div></div>
<div class="campo"><svg class="linee" viewBox="0 0 992 820" preserveAspectRatio="none" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="4"><rect x="2" y="2" width="988" height="816" rx="16"/><path d="M2 410H990"/><circle cx="496" cy="410" r="90"/><path d="M296 818V700H696V818"/><path d="M406 818V770H586V818"/><path d="M296 2V120H696V2"/></svg>${righe}</div>
<div class="nota">Voto Titano calcolato sui referti ufficiali</div>`, {
    filigrana: '11',
    giornata: true,
    css: `.tit{font-size:96px}
.campo{position:absolute;left:44px;right:44px;top:395px;height:820px;border-radius:18px;overflow:hidden;background:radial-gradient(ellipse at 50% 45%,rgba(255,255,255,.12),transparent 60%),repeating-linear-gradient(0deg,#2f7d4b 0 10%,#2a7344 10% 20%);box-shadow:0 24px 60px rgba(0,0,0,.45);display:flex;flex-direction:column;justify-content:space-around;padding:8px 0;z-index:3}
.linee{position:absolute;inset:0;width:100%;height:100%}
.fila{display:flex;justify-content:space-evenly;position:relative}.p{text-align:center;width:200px}
.sh{position:relative;width:78px;height:87px;margin:0 auto 2px;filter:drop-shadow(0 6px 8px rgba(0,0,0,.45))}
.v{position:absolute;right:-34px;top:-6px;min-width:58px;padding:3px 7px 1px;border-radius:9px;background:${NAVY};border:3px solid ${AZ};font:900 30px/1.1 B}
.mvp .v{background:${AZ};color:${NAVY};border-color:#fff;transform:scale(1.12)}
.p b{display:block;max-width:186px;margin:0 auto;font:800 29px/.95 B;text-transform:uppercase;text-wrap:balance;text-shadow:0 2px 4px rgba(0,0,0,.6)}
.p small{display:block;margin-top:3px;white-space:nowrap;font:700 18px M;text-shadow:0 1px 3px rgba(0,0,0,.6)}
.ev{position:absolute;bottom:3px;display:flex;align-items:center;filter:drop-shadow(0 3px 4px rgba(0,0,0,.5))}.ev.gol{right:calc(100% - 12px)}.ev.as{left:calc(100% - 12px);bottom:1px}
.ev i{display:block;width:32px;height:32px}.ev i+i{margin-left:-12px}.ev.as i{width:38px;height:38px}.ev svg{width:100%;height:100%}
.ev b{margin:0 3px;font:900 28px/1 B;color:#fff}.ev.gol b{order:-1}
.nota{position:absolute;left:0;right:0;bottom:74px;text-align:center;font:500 22px M;color:rgba(255,255,255,.65)}`,
  });
}

/* ------------------------------------------------------------------ disegno */
const { chromium } = richiedi('playwright');
const browser = await chromium.launch();
const pag = await browser.newPage({ viewport: { width: 1080, height: STORIA ? 1920 : 1350 } });

// la maglia bianca colorata nel colore di ogni squadra: le ombre del tessuto restano,
// colletto e polsini (le parti scure) diventano blu scuro sulle maglie chiare e bianchi su quelle scure
const base = dato(path.join(RADICE, 'assets/social/maglia-base.webp'));
const colori = [...new Set(Object.keys(D.club).map(col))];
Object.assign(MAGLIE, await pag.evaluate(async ({ base, colori, navy }) => {
  const img = new Image();
  img.src = base;
  await img.decode();
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const x = c.getContext('2d');
  x.drawImage(img, 0, 0);
  const sorgente = x.getImageData(0, 0, c.width, c.height);
  const L = [];
  for (let i = 0; i < sorgente.data.length; i += 4) {
    const l = (sorgente.data[i] + sorgente.data[i + 1] + sorgente.data[i + 2]) / 3;
    if (sorgente.data[i + 3] > 128 && l >= 90) L.push(l);
  }
  L.sort((a, b) => a - b);
  const pieno = L[Math.floor(L.length * 0.92)];
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const lum = (h) => rgb(h).map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((t, v, i) => t + v * [0.2126, 0.7152, 0.0722][i], 0);
  const fuori = {};
  for (const h of colori) {
    const k = rgb(h);
    const bordo = lum(h) > 0.33 ? rgb(navy) : [245, 245, 245];
    const d = new ImageData(new Uint8ClampedArray(sorgente.data), c.width, c.height);
    for (let i = 0; i < d.data.length; i += 4) {
      if (!d.data[i + 3]) continue;
      const l = (sorgente.data[i] + sorgente.data[i + 1] + sorgente.data[i + 2]) / 3;
      for (let j = 0; j < 3; j++) {
        if (d.data[i + 3] > 128 && l < 90) d.data[i + j] = Math.min(255, bordo[j] * Math.min(1.25, Math.max(0.6, 0.75 + (l / 90) * 0.5)));
        else {
          const ombra = Math.min(1.25, l / pieno);
          d.data[i + j] = Math.min(255, k[j] * Math.min(ombra, 1) + (255 - k[j]) * Math.max(0, ombra - 1) * 1.2);
        }
      }
    }
    x.putImageData(d, 0, 0);
    fuori[h] = c.toDataURL('image/png');
  }
  return fuori;
}, { base, colori, navy: NAVY }));

const tutte = [
  // un solo carosello a giornata finita, in quest'ordine: risultati, squadra della giornata, classifica, marcatori (Andrea, 10/12)
  [`${FUTSAL ? 'futsal-' : ''}giornata-${n}-1-risultati`, risultati],
  ...(D.top11 ? [[`${FUTSAL ? 'futsal-' : ''}giornata-${n}-2-top11`, top11]] : []),
  [`${FUTSAL ? 'futsal-' : ''}giornata-${n}-3-classifica`, classifica],
  [`${FUTSAL ? 'futsal-' : ''}giornata-${n}-4-marcatori`, marcatori],
  ...(D.prossima.partite.length ? [[`${FUTSAL ? 'futsal-' : ''}giornata-${D.prossima.giornata}-partite`, partite]] : []),
];
// --solo partite --nome <file>: una grafica sola, con il nome scelto
const pagine = arg('solo') ? tutte.filter(([f]) => f.endsWith(`-${arg('solo')}`)).map(([f, h]) => [arg('nome') ?? f, h]) : tutte;
for (const [nomeFile, disegna] of pagine) {
  await pag.setContent(disegna(), { waitUntil: 'load' });
  await pag.evaluate(() => document.fonts.ready);
  // nomi lunghi: si rimpiccioliscono finché stanno nello spazio
  await pag.evaluate(() => {
    for (const b of document.querySelectorAll('.sq,.cl span:nth-child(3),.nm b,.pn b,.p b')) {
      let px = parseFloat(getComputedStyle(b).fontSize);
      while (b.scrollWidth > b.clientWidth + 1 && px > 18) b.style.fontSize = `${(px -= 2)}px`;
    }
  });
  const uscita = path.join(RADICE, 'public/social', `${nomeFile}.png`);
  await pag.screenshot({ path: uscita });
  console.log(path.relative(RADICE, uscita));
}
await browser.close();
if (D.mancano.length) console.log(`attenzione: la ${n}ª giornata non è chiusa, mancano ${D.mancano.join(', ')}`);
if (!D.ordineUfficiale) console.log('attenzione: classifica non allineata a quella ufficiale, controllare prima di pubblicare');
