// Billeder af "Find splinten" (Curie C6) i syv størrelser på samme tid. Spillet spoles, og så tages billederne. Skriver også, om en
// knap eller linje er uden for bogen, for lille eller klippet, og om siden kan rulle.
// Brug: node tests/vaerktoejer/curie-splint-billeder.mjs <mappe> [navn,navn] [id,id] (pc, tablet, tablethoej, hoej, langs, lillelangs, lavpc)
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
const [,, mappe, valgte, ider] = process.argv;
const STR = { pc: [1440, 900], tablet: [1280, 800], tablethoej: [800, 1280], hoej: [375, 667], langs: [844, 390], lillelangs: [667, 375], lavpc: [1280, 700] };
const br = await chromium.launch({ args: ARGS });
await Promise.all(Object.entries(STR).filter(([n]) => !valgte || valgte.split(',').includes(n)).map(async ([navn, [width, height]]) => {
  const t = !navn.includes('pc'), p = await (await br.newContext({ viewport: { width, height }, hasTouch: t, isMobile: t })).newPage();
  p.on('pageerror', (e) => console.log('FEJL', navn, e.stack.split('\n').slice(0, 4).join(' | ')));
  await p.goto(`${ADRESSE}?test#opdagelser`);
  await p.waitForFunction(() => window.atomlabTest?.opdagelser?.åbn, null, { timeout: 60000, polling: 100 });
  await p.evaluate(async () => { await atomlabTest.opdagelser.åbn('curie'); for (let i = 0; i < 4; i++) atomlabTest.opdagelser.bladr(1); });
  await p.waitForFunction(() => atomlabTest.opdagelser.scene?.()?.visSpillet, null, { timeout: 15000, polling: 100 });
  await p.waitForTimeout(700);
  const S = (f, ...a) => p.evaluate(([f, a]) => atomlabTest.opdagelser.scene()[f](...a), [f, a]);
  const tag = async (id) => {
    if (ider && !ider.split(',').includes(id)) return;
    await p.screenshot({ path: `${mappe}/${navn}-${id}.png` });
    const m = await p.evaluate(() => {
      const r = document.querySelector('#opdBog .bog-ramme').getBoundingClientRect(), f = document.querySelector('#opdBog .bog-scene'), c = document.querySelector('#opdBog canvas')?.getBoundingClientRect();
      const b = [...document.querySelectorAll('#opdBog .bog-scene :is(button, .tg-linje, summary, .ct-note, .ct-link, .ct-boks p, figcaption)')].map((e) => [e.textContent.slice(0, 24), e.getBoundingClientRect(), e.scrollWidth > e.clientWidth + 1, e.tagName]).filter(([, x]) => x.width);
      return { tegning: c && [c.width, c.height].map(Math.round), rul: Math.max(...[f, document.querySelector('#opdBog .tg-side')].map((e) => (e ? e.scrollHeight - e.clientHeight : 0))), ude: b.filter(([, x]) => x.bottom > r.bottom + 0.5 || x.right > r.right + 0.5).map(([n]) => n), små: b.filter(([, x,, k]) => (k === 'BUTTON' || k === 'SUMMARY') && x.height < 43.5 && !n.startsWith('Tychos')).map(([n]) => n), klippet: b.filter(([,, k]) => k).map(([n]) => n) };
    });
    if (m.rul > 1 || m.ude.length || m.små.length || m.klippet.length || id === 'start') console.log(navn, id, JSON.stringify(m)); // kun det, der skal ses på, og tegningens størrelse
  };
  const gør = async (n, i = 0, sek = 4) => { await S('selv', n, i); await S('spol', sek); };
  await tag('forord');
  await S('visSpillet'); await p.waitForTimeout(450); await tag('start');
  await S('selv', 'tag'); await S('spol', 0.8); await tag('straaler'); await S('spol', 3); await tag('et');
  await gør('flyt'); await tag('to');
  await gør('snor', 0); await tag('ensnor');
  await gør('snor', 1); await tag('kryds');
  await gør('kryds'); await tag('fundet');
  for (const n of [2, 3]) { await gør('næste', 0, 5); await tag(`et${n}`); await gør('flyt'); await tag(`to${n}`); await gør('snor', 0); await gør('snor', 1); await tag(`kryds${n}`); await gør('kryds'); await tag(`fundet${n}`); }
  await gør('næste'); await p.waitForTimeout(300); await tag('slut');
  await p.click('#opdBog .ct-boks:nth-of-type(2) summary'); await p.waitForTimeout(200); await tag('boks');
}));
await br.close();
