// Billeder af Curies gåde "Følg strålingen" (C4) i seks størrelser på samme tid. Gåden spoles, og så tages billederne. Skriver også, om en
// knap eller linje er uden for bogen, for lille eller klippet, og om siden kan rulle.
// Brug: node tests/vaerktoejer/curie-gaade-billeder.mjs <mappe> [navn,navn] [id,id] (pc, tablet, tablethoej, hoej, langs, lillelangs)
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
const [,, mappe, valgte, ider] = process.argv;
const STR = { pc: [1440, 900], tablet: [1280, 800], tablethoej: [800, 1280], hoej: [375, 667], langs: [844, 390], lillelangs: [667, 375] };
const br = await chromium.launch({ args: ARGS });
await Promise.all(Object.entries(STR).filter(([n]) => !valgte || valgte.split(',').includes(n)).map(async ([navn, [width, height]]) => {
  const t = navn !== 'pc', p = await (await br.newContext({ viewport: { width, height }, hasTouch: t, isMobile: t })).newPage();
  p.on('pageerror', (e) => console.log('FEJL', navn, e.stack.split('\n').slice(0, 4).join(' | ')));
  await p.goto(`${ADRESSE}?test#opdagelser`);
  await p.waitForFunction(() => window.atomlabTest?.opdagelser?.åbn, null, { timeout: 60000, polling: 100 });
  await p.evaluate(async () => { await atomlabTest.opdagelser.åbn('curie'); atomlabTest.opdagelser.bladr(1); atomlabTest.opdagelser.bladr(1); });
  await p.waitForFunction(() => atomlabTest.opdagelser.scene?.()?.visGåden, null, { timeout: 15000, polling: 100 });
  await p.waitForTimeout(700);
  const S = (f, ...a) => p.evaluate(([f, a]) => atomlabTest.opdagelser.scene()[f](...a), [f, a]);
  const tag = async (id) => {
    if (ider && !ider.split(',').includes(id)) return;
    await p.screenshot({ path: `${mappe}/${navn}-${id}.png` });
    const m = await p.evaluate(() => {
      const r = document.querySelector('#opdBog .bog-ramme').getBoundingClientRect(), f = document.querySelector('#opdBog .bog-scene'), c = document.querySelector('#opdBog canvas')?.getBoundingClientRect();
      const b = [...document.querySelectorAll('#opdBog .bog-scene :is(button, .tg-linje)')].map((e) => [e.textContent.slice(0, 24), e.getBoundingClientRect(), e.scrollWidth > e.clientWidth + 1, e.tagName]).filter(([, x]) => x.width);
      return { tegning: c && [c.width, c.height].map(Math.round), rul: f.scrollHeight - f.clientHeight, ude: b.filter(([, x]) => x.bottom > r.bottom + 0.5 || x.right > r.right + 0.5).map(([n]) => n), små: b.filter(([, x,, k]) => k === 'BUTTON' && x.height < 43.5).map(([n]) => n), klippet: b.filter(([,, k]) => k).map(([n]) => n) };
    });
    if (m.rul || m.ude.length || m.små.length || m.klippet.length || id === 'start') console.log(navn, id, JSON.stringify(m)); // kun det, der skal ses på, og tegningens størrelse
  };
  const gør = async (n, i, sek = 6) => { await S('udfør', n, i); await S('spol', sek); };
  await tag('forord');
  await S('visGåden'); await p.waitForTimeout(450); await tag('start');
  await S('udfør', 'del'); await S('spol', 1.5); await tag('deler');
  await S('spol', 3); await tag('gaffel');
  await S('udfør', 'mål', 1); await S('spol', 1.1); await tag('maaler');
  await S('spol', 2); await gør('mål', 0); await tag('vaelg');
  await gør('følg', 0); await tag('blind');
  await gør('tilbage'); await gør('følg', 1);
  await S('udfør', 'del'); await S('spol', 1.6); await tag('kobber');
  await S('spol', 3); await gør('mål', 0); await gør('mål', 1); await tag('kobbervaelg'); await gør('følg', 1);
  await S('udfør', 'del'); await S('spol', 1.7); await tag('roer');
  await S('spol', 3); await gør('mål', 0); await gør('mål', 1); await tag('roervaelg'); await gør('følg', 1, 8); await tag('fund');
  await gør('navngiv'); await tag('navn');
  await gør('hylden'); await tag('hylde');
  await gør('find', 1); await gør('find', 0); await tag('fundet');
  await gør('tag', 0, 8); await tag('salt');
  await S('udfør', 'rens'); await S('spol', 1.2); await tag('sprit'); await S('spol', 4);
  await gør('rens'); await gør('rens', 0, 9); await tag('rest');
  await gør('lys'); await tag('foto');
  await S('lægSelv'); await S('spol', 3); await tag('lagt');
  await gør('streg'); await p.waitForTimeout(200); await tag('radium');
}));
await br.close();
