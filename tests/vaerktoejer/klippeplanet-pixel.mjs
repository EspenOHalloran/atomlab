// Er klippeplaneterne uændrede efter en ændring i js/solsystem/klippeplanet.js? Tegner syv faste billeder (Merkur med polkort,
// Pluto med midte og et lokalt net, Mars med luft og nordpolens net, Venus med glød) uden stjerner og tid og skriver en
// md5 for hvert: node tests/vaerktoejer/klippeplanet-pixel.mjs <port> <udmappe>. Kør den mod main (git worktree, egen
// server) og mod grenen, og sammenlign linjerne med diff.
import { createRequire } from 'node:module'; import { writeFileSync, mkdirSync } from 'node:fs'; import { createHash } from 'node:crypto';
const pw = createRequire(import.meta.url)('playwright');
const [port, ud] = process.argv.slice(2); mkdirSync(ud, { recursive: true });
const html = `<!doctype html><script type="importmap">{"imports":{"three":"./lib/three/three.module.js","three/addons/":"./lib/three/addons/"}}</script><script type="module">
import * as THREE from 'three'; import { lavKlippeplanet } from './js/solsystem/klippeplanet.js';
const r = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); r.setSize(480, 480); document.body.append(r.domElement);
const B = './billeder/solsystem/';
const tex = async (n, k, vendt) => { const i = new Image(); i.src = B + n; await i.decode(); const t = new THREE.Texture(i); t.colorSpace = THREE.NoColorSpace; if (k === 2) t.format = THREE.RGFormat; if (k === 1) t.format = THREE.RedFormat; t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true; return t; };
const net = [256, 128], skala = 1000;
async function tag(k, sol, kam, op) { const s = new THREE.Scene(); s.add(k.mesh); k.sæt(new THREE.Vector3(...sol).normalize()); const c = new THREE.PerspectiveCamera(35, 1, 0.01, 100); c.position.set(...kam).multiplyScalar(k.radius); if (op) c.up.set(...op); c.lookAt(0, 0, 0); for (let i = 0; i < 40 && !k.harTabel; i++) await new Promise((f) => setTimeout(f, 50)); r.render(s, c); return r.domElement.toDataURL(); }
window.kør = async () => { const ud = {};
 const me = lavKlippeplanet({ skala, radius: 2439.4, højdeMin: -5400, højdeMax: 4400, net, farve: [.1,.1,.1], tone: [.5,.45,.4], pol: { rmax: 0.18, fra: 72, til: 76 } });
 me.sætKort(await tex('merkur-kort-2k.jpg', 1)); me.sætHøjde(await tex('merkur-hoejde-2k.png', 2));
 for (const [n, x] of [[true, 'nord'], [false, 'syd']]) { me.sætPolKort(n, await tex('merkur-pol-' + x + '-2k.jpg', 1)); me.sætPolHøjde(n, await tex('merkur-pol-' + x + '-hoejde-1k.png', 2)); }
 ud.merkur = await tag(me, [1, .1, 1], [2.6, 1.2, 0.6]); ud.merkurSyd = await tag(me, [1, .02, 1], [0.6, -2.6, 0.4]);
 const pl = lavKlippeplanet({ skala, radius: 1188.3, højdeMin: -4500, højdeMax: 6500, net, farve: [.1,.1,.1], midte: 180 });
 pl.sætKort(await tex('pluto-kort-2k.jpg')); pl.sætHøjde(await tex('pluto-hoejde-2k.png', 2)); const ln = pl.lokalt({ nord: 45, syd: -15, vest: 155, øst: 200, net: [128, 128] }); ln.sætHøjde(await tex('pluto-hjertet-hoejde-1k.png', 2)); ln.sætKort(await tex('pluto-hjertet-kort-1k.jpg'));
 ud.pluto = await tag(pl, [-1, .5, .6], [-2.6, .7, .3]);
 const ma = lavKlippeplanet({ skala, radius: 3396.2, polRadius: 3376.2, højdeMin: -8200, højdeMax: 21300, net, luft: { tusmørke: 12, farve: [.8,.55,.35], slør: .1, skalahøjde: 11 }, is: true });
 ma.sætKort(await tex('mars-2k.jpg')); ma.sætHøjde(await tex('mars-hoejde-2k.png', 2)); const po = ma.lokalt({ pol: 76, net: [96] }); po.sætHøjde(await tex('mars-nordpol-hoejde-1k.webp', 2)); po.sætKort(await tex('mars-nordpol-farve-1k.jpg'));
 ud.mars = await tag(ma, [1, .4, .5], [2, 1.4, .7]); ud.marsPol = await tag(ma, [1, .3, .5], [.3, 2, .1]); ma.overdriv = 5; ud.marsOver = await tag(ma, [1, .2, .5], [1.5, 1.5, .1]);
 const ve = lavKlippeplanet({ skala, radius: 6051.8, højdeMin: -3000, højdeMax: 11000, net, tone: [.8,.5,.3], glød: { T0: 735, fald: 7.7, nul: 0, bølge: 1.02e-6, c2: .014388 } }); ve.sætKort(await tex('venus-radar-2k.jpg', 1)); ve.sætHøjde(await tex('venus-hoejde-2k.png', 2)); ve.sætGlød(.5);
 ud.venus = await tag(ve, [1, .1, 1], [2.6, .3, -1]);
 return ud; };
</script>`;
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const s = await b.newPage(); s.on('pageerror', (e) => console.log('FEJL', e.message)); s.on('console', (m) => { if (m.type() === 'error') console.log(m.text().slice(0, 600)); });
await s.route('**/pixel.html', (r) => r.fulfill({ contentType: 'text/html; charset=utf-8', body: html }));
await s.goto(`http://localhost:${port}/pixel.html`); await s.waitForFunction('window.kør', null, { timeout: 8000 });
const ud2 = await s.evaluate('window.kør()');
for (const [n, d] of Object.entries(ud2)) { const buf = Buffer.from(d.split(',')[1], 'base64'); writeFileSync(`${ud}/${n}.png`, buf); console.log(n, createHash('md5').update(buf).digest('hex')); }
await b.close();
