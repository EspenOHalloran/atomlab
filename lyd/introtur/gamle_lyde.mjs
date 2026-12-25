// Gemmer introturens gamle lyde fra js/lyd.js som WAV-filer, præcis som browseren laver dem (OfflineAudioContext), til sammenligning.
// Brug: node lyd/introtur/gamle_lyde.mjs <mappe> (kræver serveren på port 8765, se tests/README.md)
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium, ADRESSE, ARGS } from '../../tests/hjaelp.mjs';
const ud = process.argv[2];
mkdirSync(ud, { recursive: true });
const LYDE = { flammen: [2, "lyd.tændes()"], stjernen1: [2, 'lyd.fusion(1)'], stjernen2: [2, 'lyd.fusion(3)'], supernova: [5, "lyd.opbygning(); forskudt(0.7, () => lyd.eksplosion())"] };
const b = await chromium.launch({ args: ARGS });
for (const [navn, [sek, kode]] of Object.entries(LYDE)) {
  const page = await b.newPage();
  await page.goto(`${ADRESSE}/lyd/introtur/`).catch(() => {});
  const data = await page.evaluate(async ([sek, kode]) => {
    const c = new OfflineAudioContext(2, sek * 48000, 48000);
    let skub = 0;
    // (lyd.js spørger om currentTime og state. Offline er uret 0, så det forskydes her)
    const ctx = new Proxy(c, { get: (o, k) => (k === 'currentTime' ? skub : k === 'state' ? 'running' : typeof o[k] === 'function' ? o[k].bind(o) : o[k]) });
    window.AudioContext = function () { return ctx; };
    Object.defineProperty(navigator, 'userActivation', { value: { hasBeenActive: true } });
    const { lyd } = await import('/js/lyd.js');
    const forskudt = (t, f) => { skub = t; f(); };
    new Function('lyd', 'forskudt', kode)(lyd, forskudt);
    const r = await c.startRendering();
    const L = r.getChannelData(0), R = r.getChannelData(1), i = new Float32Array(L.length * 2);
    for (let n = 0; n < L.length; n++) { i[2 * n] = L[n]; i[2 * n + 1] = R[n]; }
    let s = ''; const u = new Uint8Array(i.buffer);
    for (let n = 0; n < u.length; n += 32768) s += String.fromCharCode(...u.subarray(n, n + 32768));
    return btoa(s);
  }, [sek, kode]);
  const pcm = Buffer.from(data, 'base64'), h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(3, 20); h.writeUInt16LE(2, 22);
  h.writeUInt32LE(48000, 24); h.writeUInt32LE(48000 * 8, 28); h.writeUInt16LE(8, 32); h.writeUInt16LE(32, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  writeFileSync(`${ud}/${navn}.wav`, Buffer.concat([h, pcm]));
  console.log(navn, sek, 's');
  await page.close();
}
await b.close();
