// Hylden i Opdagelserne (js/opdagelser.js, billeder/biblioteket/lav_hylde.mjs, 25. december 2026): omslagene er billeder af
// introturens bøger. Vægten, rækkerne (før 1700 og efter 1800), at titler og navne har luft til guldrammen, at bøgerne kan
// læses og åbnes uden billederne, og bogen, der åbner sig: to hurtige tryk, Esc midt i, reduceret bevægelse og links.
import { readdirSync, statSync } from 'node:fs';
import { chromium, ADRESSE, ARGS } from './hjaelp.mjs';
import { byggede } from '../js/data/opdagelser.js';
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const fejl = [];

const MAPPE = new URL('../billeder/biblioteket/hylde/', import.meta.url);
const filer = readdirSync(MAPPE), vægt = filer.reduce((n, f) => n + statSync(new URL(f, MAPPE)).size, 0);
const skal = byggede().flatMap((b) => ['', '-lille', '-oval', '-oval-lille'].map((x) => `${b.id}${x}.webp`)).concat('reol.webp', 'reol-lille.webp', 'ryg.webp');
tjek('alle byggede bøger har deres fire billeder, og alt på hylden fylder højst 0,6 MB', skal.every((f) => filer.includes(f)) && filer.length === skal.length && vægt <= 600000, `${vægt} ${skal.filter((f) => !filer.includes(f))}`);

const b = await chromium.launch({ args: ARGS });
async function åbn(viewport, valg = {}, før = null) {
  const side = await (await b.newContext({ viewport, ...valg })).newPage();
  side.setDefaultTimeout(60000);
  side.on('pageerror', (e) => fejl.push(e.message));
  await før?.(side);
  await side.goto(`${ADRESSE}/?test#opdagelser`);
  await side.waitForFunction(() => window.atomlabTest?.opdagelser && document.querySelector('#opdHylde .opd-omslag'));
  await side.evaluate(() => Promise.all(["20px 'AtomLab Fell'", "20px 'AtomLab Old Standard'"].map((x) => document.fonts.load(x).catch(() => null))));
  return side;
}
const vist = () => atomlabTest.opdagelser.vist()?.bog ?? null;

// Rækkerne og luften i de størrelser, hvor det kan gå galt (821-915 px var fejlen med titlerne ud over omslaget)
async function størrelser() {
  const side = await åbn({ width: 1280, height: 800 });
  const ud = [];
  for (const [width, height, rækker] of [[1920, 1080, 2], [1280, 800, 2], [1024, 768, 2], [915, 720, 2], [868, 720, 2], [821, 720, 2], [800, 1340, 2], [844, 390, 1], [667, 375, 1], [390, 844, 3], [360, 640, 3]]) {
    await side.setViewportSize({ width, height });
    await side.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    ud.push({ width, forventet: rækker, ...(await side.evaluate(() => {
      const pladser = [...document.querySelectorAll('#opdHylde .opd-plads')], r = new Map();
      for (const p of pladser) { const y = Math.round(p.getBoundingClientRect().bottom); r.set(y, [...(r.get(y) ?? []), Number(p.querySelector('.opd-år').textContent)]); }
      let luft = 99, portræt = 999;
      for (const o of document.querySelectorAll('#opdHylde .opd-omslag')) {
        // Guldrammens inderste streg står 0,117 og 0,09 af --r inde (rammens bredde foroven er 0,2664 af --r)
        const k = o.getBoundingClientRect(), R = parseFloat(getComputedStyle(o).borderImageWidth) / 0.2664;
        for (const e of o.querySelectorAll('.opd-omslag-titel, .opd-omslag-navn')) {
          const g = document.createRange(); g.selectNodeContents(e); const x = g.getBoundingClientRect();
          luft = Math.min(luft, x.left - k.left - 0.117 * R, k.right - 0.09 * R - x.right, k.bottom - 0.09 * R - x.bottom);
        }
        portræt = Math.min(portræt, o.querySelector('img').getBoundingClientRect().height);
      }
      return { rækker: [...r.values()], luft: Math.round(luft * 10) / 10, portræt: Math.round(portræt) };
    })) });
  }
  tjek('to rækker på pc og tablet (før 1700 øverst, efter 1800 nederst), én på en telefon på langs og tre på højkant',
    ud.every((x) => x.rækker.length === x.forventet && (x.forventet !== 2 || (x.rækker[0].every((å) => å < 1700) && x.rækker[1].every((å) => å > 1800)))), JSON.stringify(ud));
  tjek('titler og navne har mindst 2,5 px luft til guldrammen, og portrætterne er mindst 50 px høje', ud.every((x) => x.luft >= 2.5 && x.portræt >= 50), JSON.stringify(ud));
}

// Bogen, der åbner sig
async function åbner() {
  const hentet = [];
  const side = await åbn({ width: 1280, height: 800 }, {}, (s) => s.on('request', (r) => { if (/billeder\/biblioteket\//.test(r.url())) hentet.push(r.url().split('/').slice(-2).join('/')); }));
  await side.waitForTimeout(500);
  tjek('hylden henter kun sine egne billeder og ikke portrætterne på 600 px', hentet.length > 10 && hentet.every((f) => f.startsWith('hylde/')), hentet.filter((f) => !f.startsWith('hylde/')).join());
  // Esc midt i: bevægelsen holdes, så den er midtvejs, når der trykkes
  const midt = await side.evaluate(() => {
    const rigtig = Element.prototype.animate;
    Element.prototype.animate = function (...a) { const x = rigtig.apply(this, a); x.pause(); x.currentTime = 200; return x; };
    document.querySelector('[data-bog="tycho"]').click();
    Element.prototype.animate = rigtig;
    return { lag: document.querySelectorAll('.opd-åbner').length, hylde: !document.getElementById('opdHyldeSide').hidden };
  });
  await side.keyboard.press('Escape');
  await side.waitForTimeout(300);
  const efter = await side.evaluate(() => ({ lag: document.querySelectorAll('.opd-åbner').length, hylde: !document.getElementById('opdHyldeSide').hidden, vist: atomlabTest.opdagelser.vist(), væk: document.querySelector('[data-bog="tycho"]').style.opacity, gennem: getComputedStyle(document.getElementById('opdHyldeSide')).opacity }));
  tjek('Esc, mens bogen åbner sig, giver hylden tilbage uden rester', midt.lag === 1 && midt.hylde && efter.lag === 0 && efter.hylde && !efter.vist && efter.væk === '' && efter.gennem === '1', JSON.stringify({ midt, efter }));
  await side.evaluate(() => { document.querySelector('[data-bog="galilei"]').click(); document.querySelector('[data-bog="bohr"]').click(); });
  await side.waitForFunction(vist);
  const portræt = await side.evaluate(() => { const i = document.querySelector('#opdBog .bog-portræt img'); return i.complete && i.getBoundingClientRect().height > 100; });
  await side.waitForFunction(() => !document.querySelector('.opd-åbner'));
  tjek('portrættet er hentet, når bogen er åben, så forsiden ikke hopper', portræt);
  tjek('to hurtige tryk åbner kun den første bog, og bogen er helt fremme bagefter', (await side.evaluate(vist)) === 'galilei' && (await side.evaluate(() => getComputedStyle(document.getElementById('opdBogSide')).opacity)) === '1');
  await side.evaluate(() => { atomlabTest.opdagelser.hylden(); window.lag = 0; new MutationObserver((m) => { for (const x of m) for (const n of x.addedNodes) if (n.classList?.contains('opd-åbner')) window.lag++; }).observe(document.getElementById('opdagelser'), { childList: true }); return atomlabTest.opdagelser.åbn('newton'); });
  tjek('fra et link åbner bogen straks', (await side.evaluate(() => window.lag)) === 0 && (await side.evaluate(vist)) === 'newton');
}
async function rolig() {
  const side = await åbn({ width: 1280, height: 800 }, { reducedMotion: 'reduce' });
  await side.evaluate(() => { window.lag = 0; new MutationObserver((m) => { for (const x of m) for (const n of x.addedNodes) if (n.classList?.contains('opd-åbner')) window.lag++; }).observe(document.getElementById('opdagelser'), { childList: true }); });
  await side.click('[data-bog="huygens"]');
  await side.waitForFunction(vist);
  tjek('med reduceret bevægelse åbner bogen straks', (await side.evaluate(() => window.lag)) === 0);
}
// Uden billeder: farven, titlen og navnet er der stadig, og bogen kan åbnes
async function uden() {
  const side = await åbn({ width: 1280, height: 800 }, {}, (s) => s.route('**/biblioteket/hylde/**', (r) => r.abort()));
  const o = await side.evaluate(() => { const k = document.querySelector('[data-bog="bohr"]'), s = getComputedStyle(k); return { farve: s.backgroundColor, titel: k.querySelector('.opd-omslag-titel').getBoundingClientRect().height, bred: k.getBoundingClientRect().width }; });
  await side.click('[data-bog="bohr"]');
  await side.waitForFunction(vist);
  tjek('uden billederne har omslaget bogens farve og titel, og bogen åbner', o.farve === 'rgb(18, 68, 74)' && o.titel > 10 && o.bred > 150, JSON.stringify(o));
}
await Promise.all([størrelser(), åbner(), rolig(), uden()]);
await b.close();
tjek('ingen fejl på siden', !fejl.length, fejl.join('; '));
console.log(`${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
