// Billeder af laboratoriet med de 12 prøver i Curies bog (C3 del 2). Prøverne måles med Enter på "Sænk loddet", mens scenen spoles.
// Skriver også målene: tegningens størrelse, og hvad der går uden for bogen.
// Brug: node tests/vaerktoejer/curie-lab-billeder.mjs <mappe> [navn,navn] (pc, tablet, tablethoej, hoej, langs, lillelangs)
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
const [,, mappe, valgte] = process.argv;
const STR = { pc: [1440, 900], tablet: [1280, 800], tablethoej: [800, 1280], hoej: [375, 667], langs: [844, 390], lillelangs: [667, 375] };
const br = await chromium.launch({ args: ARGS });
await Promise.all(Object.entries(STR).filter(([n]) => !valgte || valgte.split(',').includes(n)).map(async ([navn, [width, height]]) => {
  const t = navn !== 'pc', p = await (await br.newContext({ viewport: { width, height }, hasTouch: t, isMobile: t })).newPage();
  p.on('pageerror', (e) => console.log('FEJL', navn, e.stack.split('\n').slice(0, 4).join(' | ')));
  await p.goto(`${ADRESSE}?test#opdagelser`);
  await p.waitForFunction(() => window.atomlabTest?.opdagelser?.åbn, null, { timeout: 60000, polling: 100 });
  await p.evaluate(async () => { await atomlabTest.opdagelser.åbn('curie'); atomlabTest.opdagelser.bladr(1); });
  await p.waitForFunction(() => atomlabTest.opdagelser.scene?.()?.lab, null, { timeout: 15000, polling: 100 });
  await p.evaluate(() => atomlabTest.opdagelser.scene().lab('maaler'));
  await p.waitForTimeout(700);
  const mål = () => p.evaluate(() => {
    const r = document.querySelector('#opdBog .bog-ramme').getBoundingClientRect(), c = document.querySelector('#opdBog canvas').getBoundingClientRect();
    const b = [...document.querySelectorAll('#opdBog .hs-under button')].map((e) => [e.textContent, e.getBoundingClientRect(), e.scrollWidth > e.clientWidth + 1]).filter(([, x]) => x.width);
    return { tegning: [c.width, c.height].map(Math.round), ude: b.filter(([, x]) => x.bottom > r.bottom + 0.5 || x.right > r.right + 0.5 || x.left < 0).map(([n]) => n), små: b.filter(([, x]) => x.height < 43.5).map(([n]) => n), klippet: b.filter(([,, k]) => k).map(([n]) => n) };
  });
  const tag = (id) => p.screenshot({ path: `${mappe}/${navn}-${id}.png` });
  const prøv = (id, sek) => p.evaluate(([x, n]) => {
    document.querySelector(`#opdBog [data-proeve="${x}"]`).click();
    const s = atomlabTest.opdagelser.scene(), k = document.querySelector('#opdBog .cu-saenk');
    s.spol(0.6);
    k.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    s.spol(n);
    if (n > 3) { k.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', bubbles: true })); s.spol(2); }
  }, [id, sek]);
  await tag('tom');
  const alle = await p.evaluate(() => [...document.querySelectorAll('#opdBog [data-proeve]')].map((b) => b.dataset.proeve));
  for (const id of alle) if (id !== 'uran' && id !== 'begblende-de') await prøv(id, 9);
  await prøv('uran', 9);
  await p.waitForTimeout(200);
  await tag('uran');
  if (alle.includes('begblende-de')) {
    await prøv('begblende-de', 1.6);
    await tag('undervejs');
    await p.evaluate(() => { document.querySelector('#opdBog .cu-saenk').dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', bubbles: true })); });
    await prøv('uransyre', 9);
    await prøv('begblende-de', 9);
    await p.waitForTimeout(200);
    await tag('alle');
  }
  console.log(navn, JSON.stringify(await mål()), JSON.stringify(await p.evaluate(() => atomlabTest.opdagelser.scene().tilstand().tal)));
}));
await br.close();
