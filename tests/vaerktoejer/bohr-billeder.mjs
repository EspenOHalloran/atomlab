// Billeder af Bohrs tur (B2) og laboratoriet. Scenen spoles, og så tages billedet.
// Brug: node tests/vaerktoejer/bohr-billeder.mjs <navn> <bredde> <højde> <mappe> [touch] [rolig] [start,fald,uv,faldet,roer,tre,streger,slut,lab,lab2]
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
const [,, navn, b, h, mappe, touch, rolig, vælg] = process.argv;
const br = await chromium.launch({ args: ARGS });
const t = touch === 'touch', stille = rolig === 'rolig';
const p = await (await br.newContext({ viewport: { width: +b, height: +h }, hasTouch: t, isMobile: t, reducedMotion: stille ? 'reduce' : 'no-preference' })).newPage();
p.setDefaultTimeout(15000);
p.on('pageerror', (e) => console.log('FEJL', e.message));
p.on('console', (m) => { if (m.type() === 'error') console.log('FEJL', m.text()); });
const S = (f, a) => p.evaluate(f, a);
const spol = (s) => (stille ? p.waitForTimeout(2700) : S((x) => atomlabTest.opdagelser.scene().spol(x), s));
const tag = async (id) => { if (!vælg || vælg.split(',').includes(id)) { await p.waitForTimeout(150); await p.screenshot({ path: `${mappe}/${navn}-${id}.png` }); } };
const tryk = async (hvad) => { const [x, y] = await S((k) => { const s = atomlabTest.opdagelser.scene(), l = s.lærred(), q = s.tilstand()[k]; return [l.x + q[0], l.y + q[1]]; }, hvad); await p.mouse.click(x, y); };
const fase = (f) => p.waitForFunction((x) => atomlabTest.opdagelser.forløb.fase() === x, f, { timeout: 20000 });
await p.goto(`${ADRESSE}?test&forloeb=det-umulige-atom#opdagelser`);
await p.waitForFunction(() => window.atomlabTest?.opdagelser?.scene?.()?.tilstand?.().trin === 'fald', null, { timeout: 60000 });
await p.waitForTimeout(600); await spol(2); await tag('start');
await p.click('.fl-gæt >> nth=0'); await p.waitForTimeout(400);
await tryk('elektron'); await spol(2.6); await tag('fald'); await spol(1.7); await tag('uv'); await spol(2.5);
await fase('så'); await p.waitForTimeout(1800); await tag('faldet');
await p.click('.forløb-linje .fl-næste'); await p.waitForTimeout(500); await spol(2); await tag('roer');
await tryk('kerne'); await spol(2.3); await tag('tre'); await spol(4);
await fase('så'); await p.waitForTimeout(1800); await tag('streger');
await p.click('.forløb-linje .fl-næste'); await p.waitForTimeout(1200); await tag('slut');
for (let i = 0; i < 3; i++) await p.click('.færdig-lag button:has-text("Leg med elektronen"), .færdig-lag button:has-text("Næste"), .færdig-lag button:has-text("Hvorfor")', { timeout: 1500 }).catch(() => {});
await p.waitForTimeout(700); await tag('lab');
for (const x of ['Slip langt ude', 'Slip midt imellem', 'Slip tæt på']) { await p.click(`#opdBog .bog-scene button >> text="${x}"`); await spol(x === 'Slip tæt på' ? 1 : 7); }
await tag('lab2');
await br.close();
