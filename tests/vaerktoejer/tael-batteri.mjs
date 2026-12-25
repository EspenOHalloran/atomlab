// Tæller ord og ting at trykke på inden for skærmen i Batteriet på pc, tablet (begge veje) og telefon på langs, i fire
// tilstande: start, oplad på Normal, aflad på Hurtig i 6 s (efter fuld opladning) og 1,5 s efter "Sluk" (Mindre på skærmen,
// docs/plan-batteri-tur.md afsnit 5, PR 3). Viser også alt, der kan trykkes på og er under 44 px. Kan bruges til andre
// laboratorier ved at rette tilstandene. Brug: node tests/vaerktoejer/tael-batteri.mjs (VIS=1 tager skærmbilleder, LISTE=1 viser knapperne)
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const STR = { pc: [1920, 940, false], 'tablet-langs': [1024, 768, true], 'tablet-hoejkant': [768, 1024, true], 'tlf-langs': [892, 412, true] };
const UD = billedmappe('tael-batteri');
const VIS = process.env.VIS === '1';
const b = await chromium.launch({ args: ARGS, fuldGrafik: VIS });
const tæl = () => {
  const vw = innerWidth, vh = innerHeight;
  const klip = (el) => { // det synlige rektangel efter alle forfædre, der klipper
    let r = { l: 0, t: 0, r: vw, b: vh };
    for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') { const q = e.getBoundingClientRect(); r = { l: Math.max(r.l, q.left), t: Math.max(r.t, q.top), r: Math.min(r.r, q.right), b: Math.min(r.b, q.bottom) }; }
    }
    return r;
  };
  const inde = (q, k) => q.width > 0 && q.height > 0 && q.right > k.l + 1 && q.left < k.r - 1 && q.bottom > k.t + 1 && q.top < k.b - 1;
  const synlig = (el) => el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) && !el.closest('[inert]') && !el.closest('[aria-hidden="true"]:not(svg)') ;
  const område = (el) => el.closest('.topbjælke') ? 'top' : el.closest('.venstre-panel') ? 'venstre' : el.closest('.højre-panel') ? 'højre' : el.closest('.vindue') ? 'scene' : 'andet';
  const ord = { top: 0, venstre: 0, scene: 0, højre: 0, andet: 0 }, knapper = { top: 0, venstre: 0, scene: 0, højre: 0, andet: 0 };
  const små = [], listeKnapper = [];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    const el = n.parentElement; if (!el || !n.textContent.trim() || ['SCRIPT', 'STYLE'].includes(el.tagName)) continue;
    if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
    const rg = document.createRange(); rg.selectNodeContents(n);
    const k = klip(el); if (![...rg.getClientRects()].some((q) => inde(q, k))) continue;
    ord[område(el)] += (n.textContent.match(/[\p{L}\p{N}][\p{L}\p{N},.'’-]*/gu) || []).length;
  }
  for (const el of document.querySelectorAll('button, a[href], summary, input:not([type=hidden]), select, [role=button]')) {
    if (!synlig(el)) continue; const q = el.getBoundingClientRect(); if (!inde(q, klip(el))) continue;
    knapper[område(el)]++; listeKnapper.push(`${område(el)}:${(el.textContent.trim() || el.title || el.className).slice(0, 28)} ${Math.round(q.width)}x${Math.round(q.height)}`);
    if (q.height < 43.5 || q.width < 43.5) små.push(`${(el.textContent.trim() || el.title || el.className).slice(0, 24)} ${Math.round(q.width)}x${Math.round(q.height)}`);
  }
  const v = document.querySelector('#batteriVindue').getBoundingClientRect();
  const sum = (o) => Object.values(o).reduce((a, x) => a + x, 0);
  return { ord: sum(ord), ordPr: ord, knapper: sum(knapper), knapPr: knapper, scene: `${Math.round(v.width)}x${Math.round(v.height)}`, små, listeKnapper };
};
for (const [navn, [w, h, touch]] of Object.entries(STR)) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => console.log('pageerror', e.message));
  await p.addInitScript(() => { if (!sessionStorage.getItem('k')) { localStorage.clear(); sessionStorage.setItem('k', 1); } });
  await p.goto(`${ADRESSE}/?test#batteri`);
  await p.waitForFunction(() => window.atomlabTest?.batteri && atomlabTest.batteri.blender()?.klar !== false && document.querySelector('#batteri:not(.skjult)'), null, { timeout: 60000 });
  await p.waitForTimeout(VIS ? 4000 : 1500);
  const ud = {};
  ud.start = await p.evaluate(tæl);
  if (VIS) await p.screenshot({ path: `${UD}/${navn}-0-start.png` });
  await p.evaluate(() => { const k = (x) => document.querySelector(x).click(); k('[data-batteri-fart="1"]'); k('[data-batteri-tilstand="oplad"]'); atomlabTest.batteri.kør(3); });
  await p.waitForTimeout(700); ud.oplad = await p.evaluate(tæl);
  if (VIS) await p.screenshot({ path: `${UD}/${navn}-1-oplad.png` });
  await p.evaluate(() => { const t = atomlabTest.batteri, k = (x) => document.querySelector(x).click(); k('[data-batteri-fart="2"]'); for (let i = 0; i < 400 && t.info().andel < 1; i++) t.kør(0.1); t.kør(1); k('[data-batteri-tilstand="pause"]'); t.kør(30); k('[data-batteri-tilstand="aflad"]'); t.kør(6); });
  await p.waitForTimeout(700); ud.aflad = await p.evaluate(tæl);
  if (VIS) await p.screenshot({ path: `${UD}/${navn}-2-aflad.png` });
  await p.evaluate(() => { document.querySelector('[data-batteri-tilstand="pause"]').click(); atomlabTest.batteri.kør(1.5); });
  await p.waitForTimeout(700); ud.sluk = await p.evaluate(tæl);
  if (VIS) await p.screenshot({ path: `${UD}/${navn}-3-sluk.png` });
  for (const [t, r] of Object.entries(ud)) console.log(navn.padEnd(16), t.padEnd(6), 'ord', String(r.ord).padStart(4), JSON.stringify(r.ordPr), 'knapper', r.knapper, JSON.stringify(r.knapPr), 'scene', r.scene, process.env.LISTE ? '\n   ' + r.listeKnapper.join(' | ') : '', '\n   små:', r.små.join(' | '));
  await ctx.close();
}
await b.close();
