// Et ark med Batteriet, som man ser det: laboratoriet slukket, med lampen tændt og med laderen, og turens fire trin efter handlingen (Så), med panelerne.
// Brug: node tests/vaerktoejer/batteri-ark.mjs [pc tablet hoejkant telefon telefon-op]   (tests/billeder/batteri-ark, ét JPG pr. størrelse)
import { writeFileSync } from 'node:fs';
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const UD = billedmappe('batteri-ark');
const STØRRELSER = { pc: [1440, 900, false, 0.5], tablet: [1280, 800, true, 0.5], hoejkant: [800, 1280, true, 0.5], telefon: [844, 390, true, 0.75], 'telefon-op': [390, 844, true, 0.75] };
const valgt = process.argv.slice(2);
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
for (const navn of valgt.length ? valgt : Object.keys(STØRRELSER)) {
  const [w, h, touch, k] = STØRRELSER[navn];
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [1], forløb: { batteri: { taget: 1 } } })));
  const p = await ctx.newPage();
  p.setDefaultTimeout(90000);
  p.on('pageerror', (e) => console.log(navn, 'pageerror:', e.message));
  await p.goto(`${ADRESSE}/?test#batteri`);
  await p.waitForFunction(() => atomlabTest.batteri?.blender()?.synlig && atomlabTest.batteri.blender().på, null, { polling: 100 });
  await p.waitForTimeout(3000); // (kameraet zoomer på plads)
  const billeder = [];
  const tag = async () => { await p.waitForTimeout(1500); billeder.push((await p.screenshot()).toString('base64')); };
  await tag();
  for (const t of ['oplad', 'aflad']) {
    await p.evaluate((t) => { document.querySelector(`#batteri [data-batteri-tilstand="${t}"]`).click(); atomlabTest.batteri.kør(t === 'oplad' ? 14 : 3); }, t);
    await tag();
  }
  await p.evaluate(() => atomlabTest.batteri.startTur());
  for (let i = 0; i < 4; i++) {
    await p.evaluate((i) => document.querySelectorAll('#batteri .fl-prik')[i].click(), i);
    await p.waitForTimeout(3500); // (kameraet og ionerne er på plads)
    if (i === 0) await tag(); // (ringen om afbryderen)
    // Gæt, og gør så trinets handling
    await p.evaluate(() => document.querySelector('#batteri .fl-gæt')?.click());
    await p.waitForTimeout(400);
    await p.evaluate(() => document.querySelector('#batteri [data-knap]')?.click());
    await p.waitForFunction(() => atomlabTest.batteri.forløb.fase() === 'så' || (atomlabTest.batteri.kør(0.2), false), null, { polling: 300 }).catch(() => console.log(navn, 'trin', i + 1, 'nåede ikke Så'));
    await tag();
  }
  console.log(navn, billeder.length, 'billeder');
  await ctx.close();
  const q = await b.newPage();
  const url = await q.evaluate(async ([data, k]) => {
    const ims = await Promise.all(data.map(async (d) => { const i = new Image(); i.src = `data:image/png;base64,${d}`; await i.decode(); return i; }));
    const B = ims[0].width * k, H = ims[0].height * k, n = B > H ? 2 : 4, c = document.createElement('canvas');
    c.width = n * (B + 6); c.height = Math.ceil(ims.length / n) * (H + 6);
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    ims.forEach((i, x) => g.drawImage(i, (x % n) * (B + 6), Math.floor(x / n) * (H + 6), B, H));
    return c.toDataURL('image/jpeg', 0.88);
  }, [billeder, k]);
  writeFileSync(`${UD}/${navn}.jpg`, Buffer.from(url.split(',')[1], 'base64'));
  await q.close();
}
await b.close();
