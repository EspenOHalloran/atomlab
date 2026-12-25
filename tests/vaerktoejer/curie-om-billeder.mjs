// Billeder af "Om Curie" (C8): den sidste side fra 1898, siden, det tredje svar og de to lag åbne, og radium i Værkstedet efter henfaldet.
// Siger også, hvad der ruller, og om noget er for bredt. Kræver en server på port 8765.
// Brug: node tests/vaerktoejer/curie-om-billeder.mjs <mappe> [størrelser, fx 1280x800,375x667]
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
const [,, mappe, valgte = '1280x800,768x1024,844x390,667x375,375x667'] = process.argv;
const br = await chromium.launch({ args: ARGS });
await Promise.all(valgte.split(',').map(async (navn) => {
  const [b, h] = navn.split('x').map(Number), t = b < 1100;
  const p = await (await br.newContext({ viewport: { width: b, height: h }, hasTouch: t, isMobile: t })).newPage();
  p.setDefaultTimeout(90000);
  p.on('pageerror', (e) => console.log('FEJL', navn, e.message));
  const S = (f, a) => p.evaluate(f, a);
  const tag = async (id, vent = 600) => {
    await p.waitForTimeout(vent);
    await p.screenshot({ path: `${mappe}/${navn}-${id}.png` });
    console.log(navn, id, await S(() => { const f = document.querySelector(location.hash === '#opdagelser' ? '#opdBog .bog-ramme' : '#infoKerne') ?? document.querySelector('#sidsteHenfald').parentElement; return `rulles ${f.scrollHeight}/${f.clientHeight}, for bred ${f.scrollWidth - f.clientWidth}`; }));
  };
  const til = (id) => S((x) => { while (atomlabTest.opdagelser.vist().opslag !== x && atomlabTest.opdagelser.bladr(1)); }, id);
  const stille = () => p.waitForFunction(() => !document.querySelector('#opdBog .bog-blad'));
  await p.goto(`${ADRESSE}?test#opdagelser`);
  await p.waitForFunction(() => window.atomlabTest?.opdagelser?.åbn);
  await S(() => atomlabTest.opdagelser.åbn('curie'));
  await p.waitForFunction(() => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await til('bogen');
  await p.waitForFunction(() => atomlabTest.opdagelser.scene()?.visSide);
  await S(() => atomlabTest.opdagelser.scene().visSide(3));
  await p.waitForFunction(() => atomlabTest.opdagelser.scene().hentet());
  await stille();
  await tag('1sidst');
  await til('om');
  await stille();
  await tag('2om');
  await p.locator('#opdBog .bo-hvorfor .hvorfor').nth(1).click();
  await tag('3svar');
  await p.keyboard.press('Escape');
  await S(() => { for (const d of document.querySelectorAll('#opdBog details.bo-lag')) d.open = true; const f = document.querySelector('#opdBog .bog-ramme'); f.scrollTop = f.scrollHeight; });
  await tag('4lag');
  await S(() => document.querySelector('#opdBog .bo-knap').click());
  await p.waitForFunction(() => location.hash === '#vaerksted' && document.querySelector('#statusLinje .henfald-knap'));
  await p.keyboard.press('h');
  await p.waitForFunction(() => /Radon-222/.test(document.getElementById('sidsteHenfald').textContent));
  await tag('5radium', 1500);
}));
await br.close();
