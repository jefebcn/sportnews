#!/usr/bin/env node
/**
 * Le grafiche dei post Instagram (1080×1350), dai modelli della redazione.
 * Ogni post è un file in content/social/: in testa la grafica, sotto la didascalia.
 * Con «storia: true» la grafica è una storia 1080×1920 (logo e testi lontani dai bordi coperti da Instagram).
 * L'immagine esce in public/social/<nome>.png, così ha un indirizzo pubblico per Buffer.
 *
 *   node scripts/post-instagram.mjs content/social/01-presentazione.md [altri…]
 *
 * Serve Playwright (già presente nell'ambiente di lavoro). Il logo è quello di public/brand,
 * mai ridisegnato. Lime solo per FINALE, MVP, citazioni e tennis (regola dei social, Andrea 06/12).
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import matter from 'gray-matter';

const RADICE = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const richiedi = createRequire(import.meta.url);
const NAVY = '#0A1430', AZZURRO = '#2EA8FF', LIME = '#C8FF2E';
// i colori degli sport sono quelli del sito (lib/colori-sport.json); il futsal ha un turchese più chiaro,
// che sullo sfondo petrolio scuro si legge meglio (REDAZIONE.md). «multisport» usa il colore di «altro».
const COLORI = JSON.parse(fs.readFileSync(path.join(RADICE, 'lib/colori-sport.json'), 'utf8'));
const SPORT = { ...COLORI, futsal: '#2CE0C8', multisport: COLORI.altro };

const dato = (p) => {
  const est = path.extname(p).slice(1).replace('jpg', 'jpeg');
  const tipo = est === 'woff2' ? 'font/woff2' : `image/${est}`;
  return `data:${tipo};base64,${fs.readFileSync(p).toString('base64')}`;
};
const font = (pacchetto, file) => dato(path.join(RADICE, 'node_modules/@fontsource', pacchetto, 'files', file));
const pubblico = (p) => path.join(RADICE, 'public', p.replace(/^\//, ''));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** il rimando al sito, in basso su ogni grafica (Andrea 08/12); nelle storie in alto, sotto il logo, lontano dalla barra delle risposte */
const SITO_TESTO = 'Leggi di più su titanpulse.site';
const rimando = (storia) =>
  `<div style="position:absolute;left:0;right:0;${storia ? 'top:262px' : 'bottom:34px'};text-align:center;font:500 24px M;letter-spacing:.5px;color:rgba(255,255,255,.78);z-index:5">${SITO_TESTO}</div>`;

/**
 * Le linee di un campo da calcio, viste dall'alto, in fondo alle grafiche di calcio e futsal senza
 * copertina: l'area vuota non resta solo blu (Andrea 08/12). Bianco tenue, sfuma verso l'alto.
 */
const campo = () => `<svg class="campo" preserveAspectRatio="xMidYMax slice" style="position:absolute;left:0;bottom:0;width:1080px;height:760px;z-index:0;-webkit-mask-image:linear-gradient(transparent,#000 40%);mask-image:linear-gradient(transparent,#000 40%)" viewBox="0 0 1080 760" fill="none" stroke="rgba(255,255,255,.10)" stroke-width="4">
<path d="M40 0V720H1040V0"/><path d="M245 720V477H835V720"/><path d="M405 720V639H675V720"/>
<circle cx="540" cy="558" r="5" fill="rgba(255,255,255,.12)" stroke="none"/><path d="M432 477A135 135 0 0 1 648 477"/>
<path d="M40 700A20 20 0 0 0 60 720"/><path d="M1020 720A20 20 0 0 0 1040 700"/><path d="M500 720V738H580V720"/>
</svg>`;

/**
 * Le foto di sfondo di calcio e futsal (Andrea 08/12), da Wikimedia Commons con licenza libera:
 * public/sfondi/<nome>.jpg, autore e licenza in public/sfondi/crediti.json. Si usano sotto un velo scuro
 * nelle grafiche con dati senza foto né copertina; il credito va solo nella didascalia, con il link
 * (sulla grafica no: Andrea, 10/12).
 * «sfondo: calcio-linee» ne sceglie una, «sfondo: false» torna al campo disegnato; senza, si sceglie
 * dal nome del file, così i post vicini non hanno tutti la stessa.
 */
export const SFONDI = JSON.parse(fs.readFileSync(path.join(RADICE, 'public/sfondi/crediti.json'), 'utf8'));
export function sfondoDi(g) {
  if (g.sfondo === false || g.copertina || g.foto) return null;
  if (g.sfondo) {
    if (!SFONDI[g.sfondo]) throw new Error(`sfondo sconosciuto: ${g.sfondo}`);
    return g.sfondo;
  }
  const adatti = Object.keys(SFONDI).filter((n) => SFONDI[n].sport === g.sport);
  if (!adatti.length) return null;
  const somma = [...String(g._nome ?? '')].reduce((t, c) => (t * 31 + c.charCodeAt(0)) >>> 0, 7);
  return adatti[somma % adatti.length];
}
/** «Foto di sfondo: Autore / Wikimedia Commons, licenza» */
export const creditoSfondo = (n) => `Foto di sfondo: ${SFONDI[n].autore} / Wikimedia Commons, ${SFONDI[n].licenza}`;

/** larghezza e altezza di un JPEG o PNG, senza dipendenze */
export function misure(file) {
  const b = fs.readFileSync(file);
  if (b[0] === 0x89) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  for (let i = 2; i < b.length; ) {
    const m = b[i + 1], l = b.readUInt16BE(i + 2);
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
    i += 2 + l;
  }
  return null;
}

/**
 * Le grafiche senza foto con dati: risultati («elenco»), classifica («tabella»), informazioni («info»)
 * e una cifra grande («numero»). Testi e numeri vengono solo dai referti ufficiali o da fonti citate.
 * Senza foto si può mettere in fondo la copertina illustrata dello sport («copertina: atletica»,
 * public/copertine/<sport>.jpg, le stesse degli articoli; Andrea 07/12).
 */
export function scheda(g) {
  const H = g.storia ? 1920 : 1350;
  const alto = g.storia ? 330 : 190;
  const sf = sfondoDi(g);
  const sport = g.sport && SPORT[g.sport] ? `<div class="sport"><i style="background:${SPORT[g.sport]}"></i>${esc(g.sport)}</div>` : '';
  // l'asterisco colora d'azzurro quello che segue, anche a metà riga («12ª *giornata»)
  const titolo = (g.titolo ?? []).map((r) => {
    const [prima, dopo] = r.split('*');
    return `<div>${esc(prima)}${dopo !== undefined ? `<span style="color:${AZZURRO}">${esc(dopo)}</span>` : ''}</div>`;
  }).join('');
  let corpo = '';
  if (g.elenco) {
    corpo = `<div class="elenco${g.elenco.length === 1 ? ' uno' : ''}">${g.elenco.map((r) => `<div class="riga${r.evidenza ? ' evid' : ''}"><b class="a">${esc(r.a)}</b><span class="r${r.ora ? ' ora' : ''}">${esc(r.r ?? r.ora)}</span><b class="b">${esc(r.b)}</b>${r.luogo ? `<small>${esc(r.luogo)}</small>` : ''}</div>`).join('')}</div>`;
  } else if (g.tabella) {
    corpo = `<table class="tab"><tr><th>#</th><th class="sq">Squadra</th><th>G</th><th>DR</th><th>PT</th></tr>${g.tabella.map(([pos, sq, gi, dr, pt]) => `<tr><td class="pos">${pos}</td><td class="sq">${esc(sq)}</td><td>${gi}</td><td>${esc(dr)}</td><td class="pt">${pt}</td></tr>`).join('')}</table>`;
  } else if (g.info) {
    corpo = `<ul class="info">${g.info.map((r) => `<li><i></i><span>${esc(r)}</span></li>`).join('')}</ul>`;
  } else if (g.numero) {
    corpo = `<div class="numero">${esc(g.numero)}</div><div class="sottonumero">${(g.dopo ?? []).map((r) => `<div>${esc(r)}</div>`).join('')}</div>`;
  }
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:B;font-weight:900;src:url(${font('barlow-condensed', 'barlow-condensed-latin-900-normal.woff2')})}
@font-face{font-family:B;font-weight:800;src:url(${font('barlow-condensed', 'barlow-condensed-latin-800-normal.woff2')})}
@font-face{font-family:M;font-weight:500;src:url(${font('montserrat', 'montserrat-latin-500-normal.woff2')})}
@font-face{font-family:M;font-weight:700;src:url(${font('montserrat', 'montserrat-latin-700-normal.woff2')})}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:${H}px;position:relative;overflow:hidden;font-family:M;color:#fff;background:radial-gradient(ellipse at 50% 18%,#2b3a62,#141d38 60%,${NAVY})}
body::after{content:'';position:absolute;left:0;right:0;bottom:0;height:10px;background:linear-gradient(90deg,${AZZURRO},#7fd0ff)}
.logo{position:absolute;left:52px;top:${g.storia ? 150 : 52}px;height:86px}
.sport{position:absolute;right:52px;top:${g.storia ? 170 : 72}px;font:700 30px M;letter-spacing:2px;text-transform:uppercase;display:flex;align-items:center;gap:16px}
.sport i{width:24px;height:24px;border-radius:50%}
.testa{position:absolute;left:60px;right:60px;top:${alto}px;z-index:1}
.occhiello{font:700 28px M;letter-spacing:3px;text-transform:uppercase;color:${AZZURRO};margin-bottom:8px}
.tit{font:900 ${g.corpo ?? 120}px/.95 B;text-transform:uppercase;white-space:nowrap}
.elenco{margin-top:34px;display:flex;flex-direction:column;gap:${g.storia ? 22 : 14}px}
.riga{display:grid;grid-template-columns:calc((100% - 150px) / 2) 150px calc((100% - 150px) / 2);align-items:center;border-bottom:1px solid rgba(255,255,255,.12);padding:${g.storia ? 24 : 16}px 24px}
.uno .riga{grid-template-columns:calc((100% - 210px) / 2) 210px calc((100% - 210px) / 2);padding:40px 28px}
.uno .riga b{font-size:64px}.uno .riga .r.ora{font-size:88px}.uno .riga small{font-size:32px;margin-top:14px}
.riga.evid{border-bottom-color:${AZZURRO}}
.riga b{font:800 44px/1 B;text-transform:uppercase;white-space:nowrap}
.riga .a{text-align:right}.riga .b{text-align:left}
.riga .r{text-align:center;font:900 64px/1 B;color:#fff}
.riga .r.ora{font-size:52px;color:${AZZURRO}}
.riga small{grid-column:1/4;text-align:center;font:500 24px M;color:rgba(255,255,255,.7);margin-top:8px}
.tab{margin-top:22px;width:100%;border-collapse:collapse;font:700 29px M}
.tab th{font:700 22px M;letter-spacing:2px;text-transform:uppercase;color:rgba(255,255,255,.6);text-align:center;padding:0 0 10px}
.tab td{text-align:center;padding:5px 0;border-top:1px solid rgba(255,255,255,.1)}
.tab .sq{text-align:left}.tab .pos{width:70px;font:900 34px B;color:rgba(255,255,255,.75)}
.tab .pt{font:900 38px B;color:${AZZURRO};width:110px}
.info{list-style:none;margin-top:60px;display:flex;flex-direction:column;gap:38px}
.info li{display:flex;gap:26px;align-items:flex-start;font:700 46px/1.2 M}
.info i{flex:none;width:22px;height:22px;border-radius:50%;background:${g.sport && SPORT[g.sport] ? SPORT[g.sport] : AZZURRO};margin-top:16px}
.numero{font:900 560px/.9 B;color:${AZZURRO};text-align:center;margin-top:30px}
.sottonumero{text-align:center;font:500 40px/1.35 M;color:rgba(255,255,255,.9)}
.nota{margin-top:${g.numero ? 120 : 44}px;font:500 28px/1.35 M;color:rgba(255,255,255,.8);text-align:center}
.freccia{position:absolute;right:52px;bottom:40px;color:${AZZURRO};font:700 96px/1 M}
.sf{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;z-index:0}
.velo{position:absolute;left:0;top:0;width:100%;height:100%;z-index:0;background:linear-gradient(rgba(10,20,48,.9),rgba(10,20,48,.8) 40%,rgba(10,20,48,.68))}
.credsf{position:absolute;right:16px;bottom:${g.storia ? 260 : 90}px;writing-mode:vertical-rl;transform:rotate(180deg);font:500 17px M;color:rgba(255,255,255,.6);z-index:5}
.cop{position:absolute;left:0;bottom:-70px;width:1080px;-webkit-mask-image:linear-gradient(transparent 18%,#000 55%);mask-image:linear-gradient(transparent 18%,#000 55%)}
</style></head><body>
${g.copertina ? `<img class="cop" src="${dato(pubblico(`copertine/${g.copertina}.jpg`))}">` : sf ? `<img class="sf" src="${dato(pubblico(`sfondi/${sf}.jpg`))}"><div class="velo"></div>` : g.sport === 'calcio' || g.sport === 'futsal' ? campo() : ''}
<img class="logo" src="${dato(pubblico('brand/logo-scuro.webp'))}">${sport}
<div class="testa">${g.occhiello ? `<div class="occhiello">${esc(g.occhiello)}</div>` : ''}<div class="tit">${titolo}</div>${corpo}${g.nota ? `<div class="nota">${esc(g.nota)}</div>` : ''}</div>${g.carosello ? '<div class="freccia">⟶</div>' : ''}
${rimando(g.storia)}
</body></html>`;
}

export function pagina(g) {
  if (g.elenco || g.tabella || g.info || g.numero) return scheda(g);
  const H = g.storia ? 1920 : 1350;
  if (g.foto && g.intera === undefined) {
    // una foto orizzontale ingrandita fino a 1350 px di altezza perde qualità e taglia le persone ai lati
    const m = misure(pubblico(g.foto));
    g = { ...g, intera: Boolean(m && m.w > m.h) };
  }
  // foto delle federazioni FSRS, FAMS, FSC, FSSS e FSAL: «fonte: FAMS», credito «© FAMS» senza fotografo (Alex, 10/12, 11/12, 18/12 e 19/12)
  const federazione = ['FSRS', 'FAMS', 'FSC', 'FSSS', 'FSAL'].includes(g.fonte) ? g.fonte : null;
  if (g.foto && !g.fotografo && !federazione) throw new Error('foto senza fotografo: il credito «© FSGC / Nome» è obbligatorio');
  const accento = g.accento === 'lime' ? LIME : AZZURRO;
  const righe = (g.titolo ?? []).map((r) => {
    const colore = r.startsWith('*') ? accento : '#fff';
    return `<div style="color:${colore}">${esc(r.replace(/^\*/, ''))}</div>`;
  }).join('');
  const sport = g.sport && SPORT[g.sport] ? `<div class="sport"><i style="background:${SPORT[g.sport]}"></i>${esc(g.sport)}</div>` : '';
  const finale = g.finale
    ? `<div class="finale"><span class="etichetta">FINALE</span><div class="barra"><b>${esc(g.finale.casa)}</b><span class="ris">${g.finale.gc} : ${g.finale.go}</span><b>${esc(g.finale.ospite)}</b></div></div>`
    : '';
  const virgolette = g.citazione ? `<div class="virg">“</div>` : '';
  const freccia = g.carosello ? `<div class="freccia">⟶</div>` : '';
  const simbolo = !g.foto && g.simbolo ? `<div class="simbolo"><img src="${dato(pubblico('brand/simbolo.png'))}"></div>` : '';
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:B;font-weight:900;src:url(${font('barlow-condensed', 'barlow-condensed-latin-900-normal.woff2')})}
@font-face{font-family:B;font-weight:800;src:url(${font('barlow-condensed', 'barlow-condensed-latin-800-normal.woff2')})}
@font-face{font-family:M;font-weight:500;src:url(${font('montserrat', 'montserrat-latin-500-normal.woff2')})}
@font-face{font-family:M;font-weight:700;src:url(${font('montserrat', 'montserrat-latin-700-normal.woff2')})}
*{margin:0;box-sizing:border-box}
body{width:1080px;height:${H}px;position:relative;overflow:hidden;font-family:M;background:radial-gradient(ellipse at 45% 32%,#3b4a70,#16203d 62%,${NAVY})}
.foto{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:${g.centro ?? '50% 50%'}}
/* foto orizzontale: dietro la stessa foto sfocata a tutto schermo, davanti la foto intera e nitida, non ingrandita */
.foto.dietro{filter:blur(28px) brightness(.5) saturate(1.1);transform:scale(1.15)}
.davanti{position:absolute;left:0;top:${g.storia ? 420 : g.finale ? 200 : 210}px;width:1080px;-webkit-mask-image:linear-gradient(transparent 0,#000 7%,#000 80%,transparent 100%);mask-image:linear-gradient(transparent 0,#000 7%,#000 80%,transparent 100%)}
.sopra{position:absolute;left:0;right:0;top:0;height:300px;background:linear-gradient(rgba(8,13,28,.55),rgba(8,13,28,0))}
.sotto{position:absolute;left:0;right:0;bottom:0;height:${g.finale ? 62 : 56}%;background:linear-gradient(rgba(8,13,28,0),rgba(8,13,28,.82) 45%,rgba(8,13,28,.97))}
.logo{position:absolute;left:52px;top:${g.storia ? 150 : 52}px;height:86px}
.credito{position:absolute;left:56px;top:${g.storia ? 246 : 148}px;color:rgba(255,255,255,.88);font-size:22px;font-weight:500}
.sport{position:absolute;right:52px;top:${g.storia ? 170 : 72}px;color:#fff;font:700 30px M;letter-spacing:2px;text-transform:uppercase;display:flex;align-items:center;gap:16px}
.sport i{width:24px;height:24px;border-radius:50%}
.titolo{position:absolute;left:40px;right:40px;white-space:nowrap;bottom:${(g.finale ? 340 : 96) + (g.storia ? 260 : 0)}px;text-align:center;font:900 ${g.corpo ?? 168}px/.95 B;text-transform:uppercase}
.virg{font:900 230px/1 B;color:${LIME};text-align:center;height:120px;margin-bottom:10px}
.freccia{position:absolute;right:52px;bottom:40px;color:${AZZURRO};font:700 96px/1 M}
.finale{position:absolute;left:52px;right:52px;bottom:${g.storia ? 356 : 96}px;text-align:center}
.etichetta{display:inline-block;background:${LIME};color:${NAVY};font:900 44px/1 B;letter-spacing:5px;padding:12px 48px 10px}
.barra{border:6px solid ${AZZURRO};background:${NAVY};display:flex;align-items:center;justify-content:space-between;gap:12px;padding:26px 34px;color:#fff}
.barra b{font:800 50px/1 B;text-transform:uppercase;width:290px}
.ris{font:900 200px/1 B;white-space:nowrap}
.simbolo{position:absolute;left:50%;top:${g.storia ? 520 : 250}px;transform:translateX(-50%);width:440px;height:440px;border-radius:50%;overflow:hidden;background:#fff;display:grid;place-items:center;box-shadow:0 0 0 10px ${LIME},0 0 0 26px rgba(200,255,46,.18),0 0 60px 30px rgba(46,168,255,.25)}
.simbolo img{width:330px;height:330px;object-fit:contain}
</style></head><body>
${g.foto ? (g.intera ? `<img class="foto dietro" src="${dato(pubblico(g.foto))}"><img class="davanti" src="${dato(pubblico(g.foto))}">` : `<img class="foto" src="${dato(pubblico(g.foto))}">`) : ''}
<div class="sopra"></div><div class="sotto"></div>${simbolo}
<img class="logo" src="${dato(pubblico('brand/logo-scuro.webp'))}">
${g.foto ? `<div class="credito">${federazione ? `© ${federazione}` : `© FSGC / ${esc(g.fotografo)}`}</div>` : ''}
${sport}<div class="titolo">${virgolette}${righe}</div>${finale}${freccia}
${rimando(g.storia)}
</body></html>`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { chromium } = richiedi('playwright');
  const browser = await chromium.launch();
  const p = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const file of process.argv.slice(2)) {
    const { data } = matter(fs.readFileSync(file, 'utf8'));
    data._nome = path.basename(file, '.md');
    await p.setContent(pagina(data), { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    // il titolo resta su una riga per voce: se una riga è troppo larga, il corpo scende
    await p.evaluate(() => {
      const t = document.querySelector('.titolo') || document.querySelector('.tit');
      const righe = [...t.querySelectorAll(':scope > div:not(.virg)')];
      let corpo = parseFloat(getComputedStyle(t).fontSize);
      const larga = () => Math.max(...righe.map((r) => { r.style.display = 'inline-block'; const w = r.offsetWidth; r.style.display = ''; return w; }));
      while (righe.length && larga() > 980 && corpo > 60) t.style.fontSize = `${(corpo -= 4)}px`;
    });
    // nomi lunghi negli elenchi: si rimpiccioliscono finché stanno nella colonna, così i numeri restano in fila
    await p.evaluate(() => {
      for (const b of document.querySelectorAll('.riga b')) {
        let px = parseFloat(getComputedStyle(b).fontSize);
        while (b.scrollWidth > b.clientWidth + 1 && px > 26) b.style.fontSize = `${(px -= 2)}px`;
      }
    });
    // nelle storie con pochi contenuti il blocco va al centro dello spazio utile (sotto il rimando,
    // sopra la barra delle risposte), così non resta un vuoto in basso (Andrea 08/12)
    if (data.storia) await p.evaluate(() => {
      const t = document.querySelector('.testa');
      if (!t) return;
      const su = parseFloat(getComputedStyle(t).top), giu = 1620, h = t.offsetHeight;
      if (h < giu - su) t.style.top = `${su + (giu - su - h) / 2}px`;
    });
    // il campo da calcio occupa solo lo spazio libero sotto i contenuti; se ne resta poco, non compare
    await p.evaluate(() => {
      const c = document.querySelector('.campo');
      const t = document.querySelector('.testa');
      if (!c || !t) return;
      const fondo = t.getBoundingClientRect().bottom + 30;
      const alto = document.body.clientHeight - fondo;
      if (alto < 240) c.remove();
      else c.style.height = `${Math.min(alto, 760)}px`;
    });
    const uscita = path.join(RADICE, 'public/social', `${path.basename(file, '.md')}.png`);
    await p.screenshot({ path: uscita, clip: { x: 0, y: 0, width: 1080, height: data.storia ? 1920 : 1350 } });
    const sf = (data.elenco || data.tabella || data.info || data.numero) && sfondoDi(data);
    console.log(`${path.relative(RADICE, uscita)}${sf ? `  (didascalia: «${creditoSfondo(sf)}»)` : ''}`);
  }
  await browser.close();
}
