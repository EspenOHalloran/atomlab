// Fælles for testene: Playwright, adressen på den lokale server og mappen til skærmbilleder.
import { mkdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Playwright findes ikke i projektet (ingen npm). Vi prøver: stien i PLAYWRIGHT, en installeret "playwright"
// og til sidst stien i Claudes udviklingsmiljø.
async function hentPlaywright() {
  const forsøg = [process.env.PLAYWRIGHT, 'playwright', '/opt/node22/lib/node_modules/playwright/index.mjs'].filter(Boolean);
  for (const navn of forsøg) {
    try {
      return await import(/[\\/]/.test(navn) ? pathToFileURL(navn).href : navn);
    } catch {
      // prøv den næste
    }
  }
  throw new Error('Playwright blev ikke fundet. Se tests/README.md.');
}

const playwright = await hentPlaywright();

// Testbrowseren tegner uden grafikkort og når kun 3-6 billeder i sekundet. Spillet regner højst 0,05 sekund frem pr.
// billede, så animationerne kører i slowmotion. Derfor tegner testene som standard hurtigt (uden glød og i lav opløsning,
// se TEST_HURTIG i js/scene3d.js). Det giver 3-8 gange flere billeder i sekundet.
// Fuld grafik: chromium.launch({ args: ARGS, fuldGrafik: true }) eller FULD_GRAFIK=1 (fx til skærmbilleder).
// Chromium på Windows skriver "GL Driver Message (… GPU stall due to ReadPixels)" som en advarsel i konsollen, når der
// tages skærmbilleder. Det er grafikdriverens støj, ikke en fejl i AtomLab, så testene får den aldrig at se
// (ellers fejler alle tests med billeder på Windows, Tid T2 7. november 2026).
const STØJ = /GL Driver Message/;
function udenStøj(side) {
  const på = side.on.bind(side);
  side.on = (hvad, f) => på(hvad, hvad === 'console' ? (m) => { if (!STØJ.test(m.text())) f(m); } : f);
  return side;
}
function stilleKontekst(ctx) {
  const nySide = ctx.newPage.bind(ctx);
  ctx.newPage = async (...a) => udenStøj(await nySide(...a));
  return ctx;
}

// Skærmene hentes først, når de åbnes (10a, docs/arkiv/plan-skaermliste.md). En test, der sætter location.hash eller trykker
// på en del i menuen, venter derfor her, til skærmen er hentet og vist (atomlabTest.klar()), ligesom man selv venter på
// "Henter …". Det sker efter goto, reload, evaluate og click. Uden ?test (ingen atomlabTest) ventes der ikke.
// En test, der selv vil se hentningen undervejs, starter browseren med ventPåSkærme: false (tests/skaermliste.mjs).
function ventendeSide(side) {
  const org = { goto: side.goto.bind(side), reload: side.reload.bind(side), evaluate: side.evaluate.bind(side), click: side.click.bind(side), vent: side.waitForFunction.bind(side), pause: side.waitForTimeout.bind(side) };
  const vent = (f) => org.vent(f, null, { timeout: 120000, polling: 50 });
  const efter = async (svar) => {
    try {
      await vent(() => !window.atomlabTest?.klar || window.atomlabTest.klar());
    } catch {
      // siden er lukket eller skiftet undervejs
    }
    return svar;
  };
  const efterNavigering = async (svar, valg) => {
    if (valg?.waitUntil === 'commit' || !/[?&]test\b/.test(side.url())) return svar;
    try {
      await vent(() => window.atomlabTest);
    } catch {
      // ingen testadgang (fx ingen 3D)
    }
    return efter(svar);
  };
  side.goto = async (url, valg) => efterNavigering(await org.goto(url, valg), valg);
  side.reload = async (valg) => efterNavigering(await org.reload(valg), valg);
  side.evaluate = async (...a) => efter(await org.evaluate(...a));
  side.click = async (...a) => efter(await org.click(...a));
  // En fast ventetid varer også, til siden har tegnet to billeder. Ellers læser testen den gamle tilstand, når maskinen
  // tegner få billeder (GitHub, 22. december 2026). Tegnes der ikke (en skjult eller lukket side), ventes der højst 5 s mere.
  side.waitForTimeout = async (ms) => {
    const billeder = side.isClosed() ? null : org.evaluate(() => new Promise((klar) => {
      requestAnimationFrame(() => requestAnimationFrame(() => klar()));
    })).catch(() => {}); // (siden er lukket eller skiftet undervejs)
    await org.pause(ms);
    if (!billeder) return;
    let ur;
    await Promise.race([billeder, new Promise((klar) => { ur = setTimeout(klar, 5000); })]);
    clearTimeout(ur);
  };
  return side;
}

// LANGSOMME_BILLEDER=300 node tests/koer-alle.mjs <test>: højst ét billede pr. 300 ms, mens alt andet er hurtigt. Sådan er
// GitHubs maskiner (tegningen er langsom, resten hurtig), så en test, der læser tilstanden, før det næste billede er tegnet,
// bliver rød her også (22. december 2026, docs/erfaringer/tests-under-belastning.md)
const LANGSOMME_BILLEDER = Number(process.env.LANGSOMME_BILLEDER ?? 0);
function bremsBilleder(ms) {
  const tegn = globalThis.requestAnimationFrame.bind(globalThis);
  globalThis.requestAnimationFrame = (f) => { const nu = performance.now(); return setTimeout(() => tegn(f), Math.ceil(nu / ms) * ms - nu); };
}

// Venter, til siden har tegnet to billeder. Det, der først sættes i det næste billede (en ring, et skilt, et nyt trins
// scene), er så på plads, uanset hvor langsomt maskinen tegner. Bruges i stedet for en fast ventetid
export const toBilleder = (page) => page.evaluate(() => new Promise((klar) => requestAnimationFrame(() => requestAnimationFrame(klar))));

export const chromium = {
  async launch({ fuldGrafik = process.env.FULD_GRAFIK === '1', ventPåSkærme = true, ...valg } = {}) {
    const browser = await playwright.chromium.launch(valg);
    const forbered = ventPåSkærme ? ventendeSide : (side) => side;
    const nySideI = (ctx) => {
      const ny = ctx.newPage.bind(ctx);
      ctx.newPage = async (...a) => forbered(await ny(...a));
      return ctx;
    };
    const nyKontekst = browser.newContext.bind(browser);
    if (fuldGrafik) {
      browser.newContext = async (...a) => nySideI(stilleKontekst(await nyKontekst(...a)));
      const nySide = browser.newPage.bind(browser);
      browser.newPage = async (...a) => forbered(udenStøj(await nySide(...a)));
      return browser;
    }
    browser.newContext = async (...a) => {
      const ctx = nySideI(stilleKontekst(await nyKontekst(...a)));
      await ctx.addInitScript(() => { globalThis.atomlabTestHurtig = true; });
      if (LANGSOMME_BILLEDER) await ctx.addInitScript(bremsBilleder, LANGSOMME_BILLEDER);
      return ctx;
    };
    browser.newPage = async (...a) => {
      const ctx = await browser.newContext(...a);
      const side = await ctx.newPage();
      side.on('close', () => ctx.close().catch(() => {}));
      return side;
    };
    return browser;
  },
};

// Den lokale server (python -m http.server 8765 i projektmappen)
export const ADRESSE = process.env.ADRESSE ?? 'http://localhost:8765';

// Grafik uden grafikkort, så testene kører ens alle steder
export const ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];

// Mappe til skærmbilleder: tests/billeder/<navn> (gemmes ikke i git)
export function billedmappe(navn) {
  const mappe = fileURLToPath(new URL(`./billeder/${navn}`, import.meta.url));
  mkdirSync(mappe, { recursive: true });
  return mappe;
}

// Kortet "Det så du" midt i scenen (ture med opsamling, M3 og M7): læser side 1, trykker "Næste ›" og læser side 2.
// Giver { side1, side2, tekst, lille, veje, næste, ok }. veje er delens egne veje, og næste er klodsens "Næste tur: … ›"
// ({ tekst, tur, stille, antal, efter: vejen lige før den }). ok: begge sider står midt i scenen og inden for den uden at rulle, og
// linjen er skjult imens. Vejene står på side 2, så et tryk på '#<id> .fl-vej' bagefter rammer kortets.
export async function læsSlutKort(page, id) {
  const læs = () => page.evaluate((id) => {
    const lag = document.querySelector(`#${id} .tur-slut`);
    const kort = lag?.firstChild;
    if (!kort) return null;
    const r = kort.getBoundingClientRect();
    const v = lag.getBoundingClientRect();
    return {
      side: Number(kort.dataset.side), tekst: kort.textContent, lille: kort.querySelector('.fk-lille')?.textContent ?? '',
      veje: [...kort.querySelectorAll('.fl-vej:not(.fl-næste-tur)')].map((b) => b.textContent),
      primære: kort.querySelectorAll('.fl-vej.primær').length,
      næste: [...kort.querySelectorAll('.fl-næste-tur')].map((b, _, alle) => ({ tekst: b.textContent, tur: b.dataset.tur, stille: !b.classList.contains('primær'), antal: alle.length, efterPrimær: Boolean(b.previousElementSibling?.classList.contains('primær')) }))[0] ?? null,
      midt: Math.abs((r.left + r.right) / 2 - (v.left + v.right) / 2) < 4 && Math.abs((r.top + r.bottom) / 2 - (v.top + v.bottom) / 2) < 4,
      inden: r.left >= v.left - 1 && r.right <= v.right + 1 && r.top >= v.top - 1 && r.bottom <= v.bottom + 1,
      rulles: kort.scrollHeight > kort.clientHeight + 1 || kort.scrollWidth > kort.clientWidth + 1,
      linje: getComputedStyle(document.querySelector(`#${id} .forløb-linje`) ?? document.body).display,
    };
  }, id);
  const side1 = await læs();
  if (side1) await page.click(`#${id} .tur-slut .fk-næste`);
  const side2 = side1 ? await læs() : null;
  const ok = side1?.side === 1 && side2?.side === 2 && [side1, side2].every((s) => s.midt && s.inden && !s.rulles) && side1.linje === 'none';
  return { side1, side2, tekst: `${side1?.tekst ?? ''} ${side2?.tekst ?? ''}`, lille: side2?.lille ?? '', veje: side2?.veje ?? [], næste: side2?.næste ?? null, primære: side2?.primære ?? 0, ok };
}

// Antal sætninger i en tekst ("ca." og "1. " midt i en sætning tæller ikke)
// Solsystemets højre panel starter foldet (P2, 22. december 2026). Åbn det med fanen, som man selv gør, før en test trykker på
// noget i teksten eller måler i billedet med grænser, der er fundet med panelet fremme.
export async function åbnTekst(page) {
  if (await page.evaluate(() => document.getElementById('solsystem').classList.contains('skjul-højre'))) await page.click('#solsystemVindue .panel-fane.højre');
}

export const sætningerI = (t) => (t ?? '').replace(/\bca\./g, 'ca').replace(/\b\d+\. (?=[a-zæøå])/g, '1 ').split(/[.!?](?:\s|$)/).filter((s) => s.trim()).length;
