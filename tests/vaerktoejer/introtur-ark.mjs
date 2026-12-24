// Hele introturen i ét ark: to billeder af hver scene (efter 45 % og 90 % af tiden) og slutkortet, med fuld grafik.
// Brug: node tests/vaerktoejer/introtur-ark.mjs [pc|tablet|hoejkant|telefon] [rolig]   → tests/billeder/introtur-ark/<størrelse>.jpg
import { execFileSync } from 'node:child_process';
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const [navn = 'tablet', rolig] = process.argv.slice(2);
const LISTE = process.env.LISTE ?? 'hel'; // LISTE=kort foran: den korte udgave
const STØRRELSER = { pc: [1280, 720], tablet: [1340, 800], hoejkant: [800, 1200], telefon: [390, 800] };
const [width, height] = STØRRELSER[navn];
const UD = billedmappe('introtur-ark'), id = navn + (rolig ? '-rolig' : '');
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const page = await (await b.newContext({ viewport: { width, height }, hasTouch: navn !== 'pc', isMobile: navn !== 'pc', reducedMotion: rolig ? 'reduce' : 'no-preference' })).newPage();
const fejl = [];
page.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') fejl.push(m.text()); });
await page.goto(`${ADRESSE}/?test#introtur${LISTE === 'kort' ? ':kort' : ''}`);
await page.waitForFunction(() => window.atomlabTest?.introtur, null, { timeout: 60000 });
const filer = [];
const tag = async (n) => { const path = `${UD}/${id}-${n}.png`; await page.screenshot({ path }); filer.push(path); };
await tag('start');
const længder = await page.evaluate(async (liste) => (await import('/js/data/introtur.js')).LISTER[liste].map((s) => [s.id, s.sek]), LISTE);
await page.evaluate(() => atomlabTest.introtur.begynd());
for (const [scene, sek] of længder) {
  await page.waitForFunction((x) => { const t = atomlabTest.introtur.tilstand(); return t.fase === 'kører' && t.id === x; }, scene, { timeout: 90000, polling: 50 });
  for (const del of [0.45, 0.9]) {
    await page.evaluate((x) => { atomlabTest.introtur.pause(false); atomlabTest.introtur.tilTid(x); atomlabTest.introtur.pause(true); }, sek * del);
    await page.waitForTimeout(1300); // (teksten og overgangen toner færdig)
    await tag(`${scene}-${del}`);
  }
  await page.evaluate(() => atomlabTest.introtur.næste());
}
await page.waitForTimeout(5500);
await tag('slut');
console.log(id, JSON.stringify((await page.evaluate(() => atomlabTest.introtur.log())).map((l) => [l.id, l.ialt])), 'fejl:', fejl.length ? fejl.slice(0, 4) : 'ingen');
await b.close();
execFileSync('python3', ['-c', `
import sys
from PIL import Image
f=[Image.open(x).convert('RGB') for x in sys.argv[2:]]; k=4 if f[0].width>f[0].height else 8; w=480 if k==4 else 240
h=round(f[0].height*w/f[0].width); a=Image.new('RGB',(w*k,h*-(-len(f)//k)))
for n,i in enumerate(f): a.paste(i.resize((w,h)),(n%k*w,n//k*h))
a.save(sys.argv[1],quality=85)`, `${UD}/${id}.jpg`, ...filer]);
