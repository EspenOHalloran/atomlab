// Billeder af Curies skur (C5) i seks størrelser på samme tid. Skuret spoles, og så tages billederne. Skriver også, om en
// knap eller linje er uden for bogen, for lille eller klippet, og om siden kan rulle.
// Brug: node tests/vaerktoejer/curie-skur-billeder.mjs <mappe> [navn,navn] [id,id] (pc, tablet, tablethoej, hoej, langs, lillelangs)
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
const [,, mappe, valgte, ider] = process.argv;
const STR = { pc: [1440, 900], tablet: [1280, 800], tablethoej: [800, 1280], hoej: [375, 667], langs: [844, 390], lillelangs: [667, 375] };
const br = await chromium.launch({ args: ARGS });
await Promise.all(Object.entries(STR).filter(([n]) => !valgte || valgte.split(',').includes(n)).map(async ([navn, [width, height]]) => {
  const t = navn !== 'pc', p = await (await br.newContext({ viewport: { width, height }, hasTouch: t, isMobile: t })).newPage();
  p.on('pageerror', (e) => console.log('FEJL', navn, e.stack.split('\n').slice(0, 4).join(' | ')));
  await p.goto(`${ADRESSE}?test#opdagelser`);
  await p.waitForFunction(() => window.atomlabTest?.opdagelser?.åbn, null, { timeout: 60000, polling: 100 });
  await p.evaluate(async () => { await atomlabTest.opdagelser.åbn('curie'); for (let i = 0; i < 3; i++) atomlabTest.opdagelser.bladr(1); });
  await p.waitForFunction(() => atomlabTest.opdagelser.scene?.()?.visSkuret, null, { timeout: 15000, polling: 100 });
  await p.waitForTimeout(700);
  const S = (f, ...a) => p.evaluate(([f, a]) => atomlabTest.opdagelser.scene()[f](...a), [f, a]);
  const tag = async (id) => {
    if (ider && !ider.split(',').includes(id)) return;
    await p.screenshot({ path: `${mappe}/${navn}-${id}.png` });
    const m = await p.evaluate(() => {
      const r = document.querySelector('#opdBog .bog-ramme').getBoundingClientRect(), f = document.querySelector('#opdBog .bog-scene'), c = document.querySelector('#opdBog canvas')?.getBoundingClientRect();
      const b = [...document.querySelectorAll('#opdBog .bog-scene :is(button, .tg-linje)')].map((e) => [e.textContent.slice(0, 24), e.getBoundingClientRect(), e.scrollWidth > e.clientWidth + 1, e.tagName]).filter(([, x]) => x.width);
      return { tegning: c && [c.width, c.height].map(Math.round), rul: Math.max(...[f, document.querySelector('#opdBog .tg-side')].map((e) => (e ? e.scrollHeight - e.clientHeight : 0))), ude: b.filter(([, x]) => x.bottom > r.bottom + 0.5 || x.right > r.right + 0.5).map(([n]) => n), små: b.filter(([, x,, k]) => k === 'BUTTON' && x.height < 43.5).map(([n]) => n), klippet: b.filter(([,, k]) => k).map(([n]) => n) };
    });
    if (m.rul > 1 || m.ude.length || m.små.length || m.klippet.length || id === 'start') console.log(navn, id, JSON.stringify(m)); // kun det, der skal ses på, og tegningens størrelse
  };
  const gør = async (n, i = 0, sek = 5) => { await S('udfør', n, i); await S('spol', sek); };
  await tag('forord');
  await S('visSkuret'); await p.waitForTimeout(450); await tag('start');
  await S('udfør', 'tip'); await S('spol', 2.1); await tag('tipper'); await S('spol', 3); await tag('glas');
  await gør('begynd'); await tag('tal');
  await S('udfør', 'krystal'); await S('spol', 1.9); await tag('krystal'); await S('spol', 2);
  await gør('krystal'); await gør('krystal'); await gør('krystal', 0, 6); await tag('plads');
  await gør('aften', 0, 1.5); await tag('lampe');
  await S('udfør', 'sluk'); await S('spol', 3.4); await p.waitForTimeout(1200); await tag('et');
  await S('spol', 2.4); await tag('tre'); await S('spol', 9); await tag('lyser');
  await S('hånd', 0.62, 0.62); await tag('haand');
  await gør('tænd', 0, 2); await p.waitForTimeout(1300); await tag('fare');
  await gør('se', 0, 0.1); await gør('se', 1, 0.1); await gør('se', 2, 0.1); await p.waitForTimeout(700); await tag('slut');
}));
await br.close();
