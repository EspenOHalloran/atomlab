// Batteriet på et bord fra Blender (js/batteri/bord-blender.js), som alle får. Med ?batteri=gammel hentes intet nyt, og det gamle virker som før.
// Det nye: tabletten henter kun de små udgaver, der er ingen ny lampe i scenen, armen lukker, og pæren lyser, laderen
// tager deres plads, ingen elektroner i hullet, kobberet bliver mørkt og helt igen, ringen og trykkene i turen passer til bordet, det gamle
// batteri kommer frem, hvis filen eller modulet mangler eller er langsomt, og intet sker, før bordet kan ses.
import { chromium, ADRESSE, ARGS } from './hjaelp.mjs';
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const b = await chromium.launch({ args: ARGS });
const fejl = [];
const PC = { viewport: { width: 1280, height: 800 } };
const TABLET = { viewport: { width: 1340, height: 800 }, hasTouch: true, isMobile: true };
const vent = (side, f, arg = null) => side.waitForFunction(f, arg, { timeout: 60000, polling: 100 }).then(() => true, () => false);
const DELE = ['bord', 'fast_lak', 'fast_metal', 'bro_trae', 'aluminium_lak', 'led_lak', 'led_metal', 'arm_lak', 'arm_metal', 'lader_lak', 'lader_metal', 'lyn_lak'];

// gammel: med ?batteri=gammel. tur: turen starter forfra. bryd: en fil, der ikke kan hentes. langsom: en fil, der først kommer, når giv() kaldes
async function åbn(valg, { gammel = false, tur = false, bryd = null, langsom = null, godTid = !gammel && !bryd } = {}) {
  const ctx = await b.newContext({ deviceScaleFactor: 1, ...valg });
  await ctx.addInitScript(() => localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [1], forløb: { batteri: { taget: 1 } } })));
  const side = await ctx.newPage();
  side.setDefaultTimeout(30000);
  const hentet = [];
  let bytes = 0;
  side.on('request', (r) => { if (/billeder\/(strom|batteri)\/|bord-blender/.test(r.url())) hentet.push(new URL(r.url()).pathname.split('/').pop()); });
  side.on('response', (r) => { if (/billeder\/(strom|batteri)\//.test(r.url())) bytes += Number(r.headers()['content-length'] ?? 0); });
  side.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  if (!bryd) side.on('console', (m) => { if (['error', 'warning'].includes(m.type())) fejl.push(m.type() + ': ' + m.text()); });
  if (bryd) await side.route(bryd, (r) => r.abort());
  let giv;
  if (langsom) { const kom = new Promise((f) => { giv = f; }); await side.route(langsom, async (r) => { await kom; await r.continue(); }); }
  // Nødløsningens ur (6 s, VENT i js/blender/hent.js) får 60 s, når prøven handler om bordet fra Blender: Kører andre tests samtidig, kan
  // hentningen tage over 6 s, og så står det gamle batteri der (som det skal). Selve de 6 sekunder prøves i modulet()
  if (godTid) await side.addInitScript(() => { const før = window.setTimeout; window.setTimeout = (f, ms, ...a) => før(f, ms === 6000 ? 60000 : ms, ...a); });
  await side.goto(`${ADRESSE}/?test${gammel ? '&batteri=gammel' : ''}#batteri`);
  await vent(side, (l) => { const T = window.atomlabTest?.batteri; return T && (l || !T.blender() || T.blender().klar); }, Boolean(langsom));
  await side.evaluate(async () => { window.scene3d = await import('/js/scene3d.js'); window.THREE = await import('three'); });
  if (tur) await side.evaluate(() => atomlabTest.batteri.startTur());
  return { side, hentet, bytes: () => bytes, giv, luk: () => ctx.close() };
}
const navne = (side) => side.evaluate(() => { const ud = new Set(); window.scene3d.verden.scene.traverse((o) => { if (o.isMesh && o.name) ud.add(o.name); }); return [...ud]; });
const har = (liste) => DELE.every((n) => liste.includes(n));
const ingen = (liste) => !DELE.some((n) => liste.includes(n));
const lamper = (side) => side.evaluate(() => { let n = 0; window.scene3d.verden.scene.traverse((o) => { if (o.isLight) n++; }); return n; });
// Et tryk på et sted i batteriet (x, y, 0), som med en finger
const tryk = async (side, x, y) => {
  const [px, py] = await side.evaluate(([x, y]) => {
    const { kamera, renderer } = window.scene3d.verden, r = renderer.domElement.getBoundingClientRect(), v = new THREE.Vector3(x, y, 0).project(kamera);
    return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height];
  }, [x, y]);
  await side.mouse.click(px, py);
};

const [gammel, pc, tablet, turen] = await Promise.all([åbn(PC, { gammel: true }), åbn(PC), åbn(TABLET), åbn(TABLET, { tur: true })]);
tjek('?batteri=gammel viser det gamle batteri og henter intet af det nye', gammel.hentet.length === 0 && ingen(await navne(gammel.side)) && await gammel.side.evaluate(() => atomlabTest.batteri.blender() === null), JSON.stringify(gammel.hentet));
const gl = await gammel.side.evaluate(() => {
  const T = atomlabTest.batteri, se = (t, sek) => { T.tilstand(t); T.kør(sek); const { lader, lampe, afbryder } = T.info(); return { lader, lampe, afbryder, lys: T.tur().lampeLys }; };
  return { lad: se('oplad', 14), sluk: se('pause', 2), tænd: se('aflad', 2) };
});
tjek('i det gamle bytter laderen, afbryderen og lampen plads på ledningen, og lampen lyser', gl.lad.lader && !gl.lad.lampe && gl.sluk.afbryder && !gl.sluk.lampe && !gl.sluk.lader && gl.tænd.lampe && !gl.tænd.afbryder && gl.tænd.lys > 0.2, JSON.stringify(gl));
const s = pc.side, nyt = await navne(s);
tjek('uden noget i adressen står bordet fra Blender der, det fylder under 0,9 MB, og der er ingen ny lampe i scenen', har(nyt) && pc.bytes() > 3e5 && pc.bytes() < 9e5 && await lamper(s) === await lamper(gammel.side), JSON.stringify([DELE.filter((n) => !nyt.includes(n)), pc.bytes()]));
// Skiltene (lavSkilt): et skarpt lærred, der ikke er trukket skævt, og hvor ingen tekst går ud over kanten
const skilte = await s.evaluate(() => {
  const ud = [];
  window.scene3d.verden.scene.traverse((o) => {
    if (!o.isSprite || !o.userData.tekstBredde) return;
    const c = o.material.map.image, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    let kant = 0, inde = 0;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 20) { if (x < 3 || y < 3 || x >= c.width - 3 || y >= c.height - 3) kant++; else inde++; }
    ud.push({ høj: c.height, skæv: Math.abs(o.scale.x / o.scale.y - c.width / c.height), kant, inde });
  });
  return ud;
});
tjek('de tolv skilte er tegnet skarpt (192 punkter høje, 300 med to linjer), er ikke trukket skæve, og al teksten er inden for lærredet', skilte.length === 12 && skilte.filter((x) => x.høj === 300).length === 2 && skilte.every((x) => [192, 300].includes(x.høj) && x.skæv < 0.01 && x.kant === 0 && x.inde > 3000), JSON.stringify(skilte));
tjek('tabletten henter kun de små udgaver, og de fylder højst 0,6 MB', har(await navne(tablet.side)) && tablet.hentet.includes('batteri-lille.glb') && tablet.hentet.every((n) => n === 'bord-blender.js' || /-lille\./.test(n)) && tablet.bytes() <= 6e5, JSON.stringify([tablet.hentet, tablet.bytes()]));
await Promise.all([gammel.luk(), tablet.luk()]);

// Afbryderen, lampen og laderen. hul: elektroner i hullet mellem kæben og hængslet (x fra 0,6 til 1,6)
const stil = (t, sek = 2) => s.evaluate(([t, sek]) => {
  const T = atomlabTest.batteri;
  T.tilstand(t);
  T.kør(sek);
  let hul = 0;
  window.scene3d.verden.scene.traverse((o) => { if (o.isPoints && o.material.size === 0.7) { const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 8.5 && p.getX(i) > 0.6 && p.getX(i) < 1.6) hul++; } });
  const { vinkel, tændt } = T.blender(), i = T.info();
  return { vinkel, tændt, hul, lampe: i.lampe, lader: i.lader };
}, [t, sek]);
const lad = await stil('oplad', 14), sluk = await stil('pause'), tænd = await stil('aflad');
tjek('slukket står armen op, pæren er mørk, og der er ingen elektroner i hullet', sluk.vinkel > 0.6 && sluk.tændt === 0 && sluk.lampe && !sluk.lader && sluk.hul === 0, JSON.stringify(sluk));
tjek('tændt er armen lukket, elektronerne løber gennem afbryderen, og pæren lyser', tænd.vinkel < 0.02 && tænd.tændt > 0.5 && tænd.lampe && tænd.hul > 0, JSON.stringify(tænd));
tjek('når der lades, sidder laderen i kredsen i stedet for lampen', lad.lader && !lad.lampe && lad.tændt === 0, JSON.stringify(lad));
const kobber = await s.evaluate(() => {
  const T = atomlabTest.batteri, farve = () => window.scene3d.verden.scene.getObjectByName('kobber').material.color.getHex(), ud = [farve()];
  T.snyd(true); T.hastighed(2); T.tilstand('oplad');
  for (let i = 0; i < 300 && !T.kør(1).død; i++);
  T.kør(0.2);
  ud.push(farve());
  document.getElementById('batteriNyt').click();
  T.kør(0.2);
  return [...ud, farve()];
});
tjek('efter en kortslutning er kobberet mørkt, og et nyt batteri har helt kobber igen', kobber[0] === kobber[2] && kobber[1] < kobber[0], JSON.stringify(kobber));
await pc.luk();

// Turen: ringen står om afbryderen, og et tryk på armen tænder. Et tryk på pæren slukker i trin 4
const t = turen.side;
await vent(t, () => atomlabTest.batteri.tur().trin === 'lampe' && atomlabTest.batteri.tur().stiller === 0);
await t.waitForTimeout(1200); // (kameraet er på plads)
const ring = await t.evaluate(() => { let p = null; window.scene3d.verden.scene.traverse((o) => { if (o.geometry?.type === 'RingGeometry' && o.visible && o.parent.visible && o.material.color.getHex() === 0xffd43b) p ??= o.position.toArray(); }); return p; });
await tryk(t, 1.0, 9.4);
const tændt = await vent(t, () => atomlabTest.batteri.info().tilstand === 'aflad');
await t.evaluate(() => { atomlabTest.batteri.startTur(); document.querySelectorAll('#batteri .fl-prik')[3].click(); });
await vent(t, () => atomlabTest.batteri.tur().trin === 'hvil');
await t.evaluate(() => document.querySelector('#batteri .fl-gæt').click());
await t.waitForTimeout(1500);
const før = await t.evaluate(() => atomlabTest.batteri.info().tilstand);
await tryk(t, -1.15, 10.0);
const slukket = await vent(t, () => atomlabTest.batteri.info().tilstand === 'pause');
tjek('i turen står ringen om afbryderen, et tryk på den tænder lampen, og et tryk på pæren slukker den igen', ring && Math.abs(ring[0] - 1.0) < 0.5 && tændt && før === 'aflad' && slukket, JSON.stringify([ring, tændt, før, slukket]));
await turen.luk();

// Mangler filen eller modulet, kommer det gamle batteri frem, og det virker
const kom = await Promise.all(['**/batteri.glb', '**/batteri/bord-blender.js'].map(async (bryd) => {
  const { side, luk } = await åbn(PC, { bryd });
  const liste = await navne(side);
  const r = await side.evaluate(() => { const T = atomlabTest.batteri; T.tilstand('oplad'); T.kør(14); T.tilstand('aflad'); T.kør(2); return { ...T.blender(), lys: T.tur().lampeLys }; });
  await luk();
  return ingen(liste) && r.synlig && !r.på && r.lys > 0.2;
}));
tjek('mangler filen eller modulet, kommer det gamle batteri frem, og lampen kan tændes', kom.every(Boolean), JSON.stringify(kom));

// Et langsomt net. Filen: Intet halvt ses, og turen venter, også efter "Næste ›". Modulet: Det gamle kommer efter 6 sekunder og bliver stående
const filen = async () => {
  const { side, giv, luk } = await åbn(PC, { langsom: '**/batteri.glb', godTid: true, tur: true });
  await side.evaluate(() => [...document.querySelectorAll('#batteri .forløb-linje button')].find((x) => x.textContent.startsWith('Næste')).click());
  await side.waitForTimeout(2500);
  const imens = await side.evaluate(() => { const T = atomlabTest.batteri, lag = document.querySelector('#batteri .fl-skilte'); return { synlig: T.blender().synlig, andel: T.info().andel, landet: T.tur().landet, trin: T.tur().trin, skilte: lag ? getComputedStyle(lag).visibility : null }; });
  giv();
  const fremme = await vent(side, () => atomlabTest.batteri.blender().på && atomlabTest.batteri.blender().synlig);
  const kører = await vent(side, () => { const T = atomlabTest.batteri; T.kør(0.5); return T.tur().landet >= 1 || T.tur().trin !== 'lampe'; });
  tjek('mens filen hentes, er batteriet og skiltene skjult, og "Næste ›" i turen venter, til bordet er fremme', !imens.synlig && imens.landet === 0 && imens.andel > 0.9 && imens.skilte !== 'visible' && fremme && kører, JSON.stringify([imens, fremme, kører]));
  await luk();
};
const modulet = async () => {
  const { side, giv, luk } = await åbn(PC, { langsom: '**/batteri/bord-blender.js', godTid: false });
  const synlig = () => side.evaluate(() => atomlabTest.batteri.blender().synlig);
  const før = await synlig();
  const kom = await vent(side, () => atomlabTest.batteri.blender().synlig);
  giv();
  await side.waitForTimeout(1500);
  const bliver = ingen(await navne(side)) && await synlig();
  await side.evaluate(() => { location.hash = '#menu'; });
  await vent(side, () => !atomlabTest.batteri.blender().synlig);
  await side.evaluate(() => { location.hash = '#batteri'; });
  const ny = await vent(side, () => atomlabTest.batteri.blender().synlig && atomlabTest.batteri.blender().på);
  tjek('er modulet langsomt, kommer det gamle batteri frem og bliver stående, og næste gang står bordet der', !før && kom && bliver && ny && har(await navne(side)), JSON.stringify([før, kom, bliver, ny]));
  await luk();
};
await Promise.all([filen(), modulet()]);

tjek('ingen fejl i konsollen', !fejl.length, fejl.slice(0, 5).join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
