// Forsidens eftersyn i tal (docs/review-karrusel.md): kontrasten for hver tekst ved docken og på kortet forrest i alle otte
// verdener, knapper under 44 px og tekst, der ligger bag et kort. Som ny bruger og som én, der kommer igen.
// node tests/vaerktoejer/menu-eftersyn.mjs <ud-mappe> [størrelser …]   ATOMLAB=adresse måler en anden udgave. BILLEDER=1 gemmer start-billederne.
// VERDENER=kerner,kemi måler kun nogle af verdenerne. Kontrasten måles i et billede med teksten gjort usynlig: tekstens farve lægges på baggrunden, og den lyseste tiendedel tæller.
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
const adresse = process.env.ATOMLAB ?? ADRESSE;
const [ud, ...str] = process.argv.slice(2);
const STR = { pc: [1280, 800, false], bred: [1920, 1080, false], tablet: [800, 1160, true], tabletlangs: [1280, 700, true], tlf: [412, 780, true], tlfsmal: [360, 640, true], tlflangs: [892, 380, true] };
const TEKSTER = '.skala-tekst span, .tl-hvor, .tl-navn, .tl-trin, .tur-stille button, .tl-alle, .tl-fremgang, .undertitel, .verden.midt .verden-tekst small, .verden.midt .kort-tekst strong, .verden.midt .tk-lille, .verden.midt .tk-navn, .verden.midt .tk-om, .verden.midt .tk-bland';
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const måler = await (await b.newContext()).newPage();
for (const n of str.length ? str : Object.keys(STR)) {
  const [w, h, touch] = STR[n];
  for (const ny of [true, false]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, reducedMotion: 'reduce' });
    const p = await ctx.newPage();
    if (!ny) await p.addInitScript(() => localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [1], forløb: { 'foerste-atom': { taget: 1 } } })));
    await p.goto(`${adresse}/?test#`);
    await p.waitForFunction(() => document.getElementById('menu').dataset.midt && !document.getElementById('henter'));
    await p.waitForTimeout(1500);
    const hvem = ny ? 'ny' : 'igen';
    if (process.env.BILLEDER) await p.screenshot({ path: `${ud}/${n}-${hvem}.png` });
    const små = await p.evaluate(() => [...document.querySelectorAll('.menu-ikon, .menu-hjørne button, .turlinje button, .verden.midt .verden-knap')].filter((x) => x.getClientRects().length).map((x) => {
      // Trykfladen fra midten og ud, til en anden ting tager trykket (også en usynlig kant fra ::after)
      const r = x.getBoundingClientRect(), [cx, cy] = [r.left + r.width / 2, r.top + r.height / 2];
      const ud = (dx, dy) => { let n = 0; while (n < 200 && document.elementFromPoint(cx + dx * (n + 0.5), cy + dy * (n + 0.5))?.closest('button, a') === x) n += 0.5; return n; };
      return [x.getAttribute('aria-label') ?? x.textContent.trim().slice(0, 14), ud(-1, 0) + ud(1, 0), ud(0, -1) + ud(0, 1)];
    }).filter(([, b, h]) => b < 43.5 || h < 43.5).map(([t, b, h]) => `${t} ${b}×${h}`));
    const overlap = await p.evaluate(() => {
      const ud = [], r = (e) => e.getBoundingClientRect();
      const tekst = (e) => { const o = document.createRange(); o.selectNodeContents(e); return o.getBoundingClientRect(); };
      const ram = (a, b) => a.width && a.right > b.left + 0.5 && a.left < b.right - 0.5 && a.bottom > b.top + 0.5 && a.top < b.bottom - 0.5;
      const kort = [...document.querySelectorAll('.menukort > .verden')].filter((k) => k.style.visibility !== 'hidden');
      const under = document.querySelector('.undertitel');
      if (under.getClientRects().length) for (const k of kort) if (ram(tekst(under), r(k))) ud.push(`underteksten/${k.dataset.verden} ${(tekst(under).bottom - r(k).top).toFixed(0)} px`);
      for (const s of ['.logo', '.undertitel']) for (const k of document.querySelectorAll('.menu-hjørne button')) if (document.querySelector(s).getClientRects().length && ram(tekst(document.querySelector(s)), r(k))) ud.push(`${s}/${k.title}`);
      return ud;
    });
    console.log(`\n${n} ${w}×${h} ${hvem}: under 44 px: ${små.join(', ') || 'ingen'} | bag eller oven i: ${overlap.join(', ') || 'intet'}`);
    for (const v of ny ? ['atomer'] : process.env.VERDENER?.split(',') ?? ['kerner', 'atomer', 'kemi', 'liv', 'elektricitet', 'rummet', 'biblioteket', 'ture']) {
      await p.evaluate((id) => document.querySelector(`.menu-ikon[data-verden="${id}"]`).click(), v);
      await p.waitForFunction((id) => document.getElementById('menu').dataset.midt === id && window.atomlabTest.karrusel.stille(), v, { timeout: 60000 });
      await p.waitForTimeout(1200);
      if (process.env.BILLEDER === '2') await p.screenshot({ path: `${ud}/${n}-${v}.png` });
      const felter = await p.evaluate((s) => [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length && e.textContent.trim()).map((e) => {
        const o = document.createRange(); o.selectNodeContents(e); const r = o.getBoundingClientRect(), c = getComputedStyle(e);
        return { t: e.textContent.trim().slice(0, 22), farve: c.color, r: [r.left, r.top, r.width, r.height] };
      }), TEKSTER);
      const stil = await p.addStyleTag({ content: '#menu * { color: transparent !important; text-shadow: none !important; transition: none !important; }' });
      const png = (await p.screenshot()).toString('base64');
      await stil.evaluate((e) => e.remove());
      const tal = await måler.evaluate(async ([png, felter]) => {
        const b = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob());
        const c = new OffscreenCanvas(b.width, b.height).getContext('2d', { willReadFrequently: true });
        c.drawImage(b, 0, 0);
        const lin = (x) => ((x /= 255) <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
        const lum = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
        return felter.map((f) => {
          const [r, g, bl, a = 1] = f.farve.match(/[\d.]+/g).map(Number);
          const d = c.getImageData(Math.max(0, f.r[0]), Math.max(0, f.r[1]), Math.max(1, f.r[2]), Math.max(1, f.r[3])).data;
          const k = [];
          for (let i = 0; i < d.length; i += 4) {
            const bag = lum(d[i], d[i + 1], d[i + 2]), t = lum(r * a + d[i] * (1 - a), g * a + d[i + 1] * (1 - a), bl * a + d[i + 2] * (1 - a));
            k.push((Math.max(bag, t) + 0.05) / (Math.min(bag, t) + 0.05));
          }
          k.sort((x, y) => x - y);
          return { t: f.t, k: k[Math.floor(k.length * 0.1)] };
        });
      }, [png, felter]);
      const lave = tal.filter((x) => x.k < 4.5);
      console.log(`  ${v.padEnd(13)} lavest ${Math.min(...tal.map((x) => x.k)).toFixed(1)}  ${lave.map((x) => `${x.t} ${x.k.toFixed(1)}`).join(', ')}`);
    }
    await ctx.close();
  }
}
await b.close();
