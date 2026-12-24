// Måler, hvad den dynamiske opløsning gør ved det sorte hul i introturen på en tænkt skærm med et givet antal billeder i sekundet.
// Uret er kunstigt: Hvert billede flytter performance.now() og requestAnimationFrame præcis 1000 / hz ms, uanset hvor langsom testbrowseren er,
// så koden selv (introturen og linse.js) tror, at grafikkortet følger skærmen. Shaderne og bygningen af scenen koster hak ms én gang (et skøn).
// Brug: node tests/vaerktoejer/sorthul-oploesning.mjs [hz,hz,...] [hak i ms] [tur|kosmos] [trin]
// Skriver opløsningen (skala) hvert halve sekund, efter at scenen er begyndt. 1 = skarp.
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
const [hzer = '60,50,30', hak = '1200', hvor = 'tur', trin = 'normal'] = process.argv.slice(2);
await Promise.all(hzer.split(',').map(Number).map(async (hz) => {
  const b = await chromium.launch({ args: ARGS });
  const ctx = await b.newContext({ viewport: { width: 320, height: 180 } });
  await ctx.addInitScript(([hz, hak, trin]) => {
    localStorage.setItem('atomlabGrafik', trin);
    let ur = 1000, sat = -1, billede = 0;
    const org = window.requestAnimationFrame.bind(window);
    performance.now = () => ur;
    window.requestAnimationFrame = (f) => org((ægte) => { if (ægte !== sat) { sat = ægte; ur += 1000 / hz; billede++; } f(ur); });
    window.uret = { hak: () => { ur += hak; }, nu: () => ur };
  }, [hz, Number(hak), trin]);
  const page = await ctx.newPage();
  page.setDefaultTimeout(100000);
  // Den dynamiske opløsning er ellers slået fra med ?test. Hakket kommer, første gang linsen tegnes (shaderen laves dér)
  await page.route('**/js/kosmos/linse.js', async (r) => {
    const svar = await r.fetch();
    const kode = await svar.text();
    const ny = kode.replace(/const DYNAMISK = .*;/, 'const DYNAMISK = true;').replace('linse.render(renderer);', 'linse.render(renderer); if (!window.harHakket) { window.harHakket = true; window.uret.hak(); }');
    if (ny === kode) throw new Error('linse.js har skiftet form, ret værktøjet');
    await r.fulfill({ response: svar, body: ny });
  });
  await page.goto(`${ADRESSE}/?test#${hvor === 'tur' ? 'introtur:kort' : 'kosmos:sorthul'}`);
  if (hvor === 'tur') {
    await page.waitForFunction(() => window.atomlabTest?.introtur, null, { polling: 100 });
    await page.evaluate(async () => {
      const { LISTER } = await import('/js/data/introtur.js');
      atomlabTest.introtur.begynd(LISTER.kort.findIndex((x) => x.id === 'sorthul'));
    });
    await page.waitForFunction(() => atomlabTest.introtur.tilstand().fase === 'kører' && atomlabTest.introtur.tilstand().id === 'sorthul', null, { polling: 20 });
  } else await page.waitForFunction(() => atomlabTest.kosmos?.fænomen?.()?.linseSkala, null, { polling: 20 });
  const rækker = await page.evaluate((sek) => new Promise((klar) => {
    const ud = [], t0 = window.uret.nu();
    let næste = 0;
    const se = () => {
      const t = (window.uret.nu() - t0) / 1000;
      const skala = atomlabTest.kosmos?.fænomen?.()?.linseSkala?.();
      if (skala === undefined || t > sek) return klar(ud);
      if (t >= næste) { ud.push(Number(skala.toFixed(2))); næste += 0.5; }
      requestAnimationFrame(se);
    };
    se();
  }), hvor === 'tur' ? 6.8 : 12);
  console.log(`${hz} billeder/s, hak ${hak} ms (${hvor}, ${trin}): ${rækker.join(' ')}`);
  await b.close();
}));
