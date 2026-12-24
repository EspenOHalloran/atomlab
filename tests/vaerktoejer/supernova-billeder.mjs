// Supernova (Kosmos): billeder af eksplosionen på faste tidspunkter med fuld grafik, uden paneler og med en fast tilfældighed,
// så før og efter kan sammenlignes, og tegnekald, punkter og tid pr. billede (24. december 2026).
// Brug: ADRESSE=http://localhost:8765 node tests/vaerktoejer/supernova-billeder.mjs <navn> [tidspunkter] [størrelser, fx pc,tablet]
// Tidspunkterne er sekunder, efter at der er trykket på "Lad stjernen eksplodere" (stjernen sprænges efter 3 s).
// Billederne lægges i tests/billeder/supernova/<navn>/<størrelse>-<tid>.png, og ark-<størrelse>.jpg viser dem samlet (kræver Pillow).
import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';

const navn = process.argv[2] ?? 'nu';
const tider = (process.argv[3] ?? '0.6,2,3.2,3.6,4.5,6,9,15').split(',').map(Number);
const STØRRELSER = { pc: [1280, 720, false], tablet: [1340, 800, true], hoejkant: [800, 1240, true], telefon: [390, 844, true] };
const valgte = (process.argv[4] ?? 'pc,tablet').split(',');
const UD = billedmappe(`supernova/${navn}`);
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const tal = {};
for (const s of valgte) {
  const [width, height, touch] = STØRRELSER[s];
  const ctx = await b.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch });
  await ctx.addInitScript(() => {
    let f = 12345; // fast tilfældighed (mulberry32)
    Math.random = () => { f = (f + 0x6d2b79f5) | 0; let t = Math.imul(f ^ (f >>> 15), 1 | f); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(180000);
  page.on('pageerror', (e) => console.log(`${s} pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log(`${s} ${m.type()}: ${m.text().slice(0, 1500)}`); });
  await page.goto(`${ADRESSE}/?test#kosmos:supernova`);
  await page.waitForFunction(() => window.atomlabTest?.kosmos?.valgt() === 'supernova', null, { polling: 100 });
  await page.addStyleTag({ content: 'body > *:not(#lærred), .skærm > *, #kosmos > * { visibility: hidden !important; } #lærred { visibility: visible !important; }' });
  await page.evaluate(async () => {
    const { verden } = await import('/js/scene3d.js');
    window.v = verden;
    verden.styring.autoRotate = false;
    verden.vindue = null;
    window.k = atomlabTest.kosmos;
    k.kameraFrem();
  });
  await page.waitForTimeout(1500);
  await page.evaluate(() => { k.trykPå('eksplodere'); k.sætTid('pause'); });
  let nu = 0;
  tal[s] = [];
  for (const t of tider) {
    await page.evaluate(([d, vink]) => {
      k.sætTid('spil');
      for (let i = 0; i < Math.round(d / 0.05); i++) k.spol(0.05);
      k.sætTid('pause');
      k.kameraFrem();
      if (vink) { v.styring.autoRotate = false; }
    }, [t - nu, 1]);
    nu = t;
    const r = await page.evaluate(async () => {
      const billede = () => new Promise((f) => requestAnimationFrame(f));
      for (let i = 0; i < 4; i++) await billede();
      const { renderer, komponist } = v;
      const gl = renderer.getContext();
      const pix = new Uint8Array(4);
      const tid = [];
      for (let i = 0; i < 4; i++) {
        const a = performance.now();
        komponist.render(0);
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pix); // (venter, til billedet er tegnet)
        tid.push(performance.now() - a);
      }
      renderer.info.autoReset = false;
      renderer.info.reset();
      renderer.setRenderTarget(komponist.readBuffer);
      renderer.render(v.scene, v.kamera);
      renderer.setRenderTarget(null);
      const i = renderer.info;
      const svar = { kald: i.render.calls, trekanter: i.render.triangles, punkter: i.render.points, programmer: i.programs.length, ms: Math.round(Math.min(...tid)), afstand: Math.round(v.kamera.position.length()) };
      renderer.info.autoReset = true;
      return svar;
    });
    tal[s].push({ t, ...r });
    await page.screenshot({ path: `${UD}/${s}-${t}.png`, timeout: 120000 });
  }
  console.log(s, JSON.stringify(tal[s]));
  try {
    execFileSync('python3', ['-c', `
import sys
from PIL import Image, ImageDraw
ud, s, *t = sys.argv[1:]
b = [Image.open(f'{ud}/{s}-{x}.png').convert('RGB') for x in t]
w = 640; h = round(w * b[0].height / b[0].width); n = 2 if len(t) <= 4 else 3 if w > h else 4
if w < h: w //= 2; h //= 2; n = 4
ark = Image.new('RGB', (n * w, -(-len(t) // n) * h))
for i, x in enumerate(b):
    x = x.resize((w, h), Image.LANCZOS); ImageDraw.Draw(x).text((8, 6), f't = {t[i]} s', fill='white'); ark.paste(x, (i % n * w, i // n * h))
ark.save(f'{ud}/ark-{s}.jpg', quality=88)`, UD, s, ...tider.map(String)]);
  } catch (e) { console.log('ark:', e.message.split('\n')[0]); }
  await ctx.close();
}
writeFileSync(`${UD}/tal.json`, JSON.stringify(tal, null, 1));
await b.close();
console.log('Færdig:', UD);
