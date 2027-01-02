// Måler lyden til filmen over Olympus Mons (js/solsystem/filmlyd.js) uden at spille den, og gemmer den som wav.
// Skriver styrken pr. sekund (dBFS), den højeste top, hvor meget der ligger over 120 Hz (det, små højttalere kan spille),
// og det største hak ved start, pause, spol og slut.
// Brug: node tests/vaerktoejer/olympus-lyd.mjs [fil.wav]
import { writeFileSync } from 'node:fs';
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
const fil = process.argv[2];
const b = await chromium.launch({ args: ARGS });
const side = await b.newPage();
side.on('pageerror', (e) => console.log('FEJL', e.message));
side.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log('FEJL', m.text()); });
await side.goto(`${ADRESSE}/?test`);
const svar = await side.evaluate(async () => {
  const { verden } = await import('/js/scene3d.js');
  verden.renderer.setAnimationLoop(null);
  const { bygLyd, lavRum } = await import('/js/solsystem/filmlyd.js');
  const SR = 48000, dB = (x) => 20 * Math.log10(Math.max(x, 1e-7));
  // hændelser: [sekund, (c, rum, til, stop) => ny stop], på de tidspunkter standser uret, som når man trykker
  async function lav(sek, t, hændelser = []) {
    const c = new OfflineAudioContext(2, SR * sek, SR), rum = lavRum(c);
    let stop = bygLyd(c, t, rum);
    for (const [ved, gør] of hændelser) c.suspend(ved).then(() => { stop = gør(c, rum, stop); c.resume(); });
    return c.startRendering();
  }
  const rms = (d, a, n) => { let s = 0; for (let i = a; i < a + n; i++) s += d[i] * d[i]; return Math.sqrt(s / n); };
  const top = (d, a = 0, n = d.length) => { let m = 0; for (let i = a; i < a + n; i++) m = Math.max(m, Math.abs(d[i])); return m; };
  const filtrer = async (buf, type, hz) => {
    const c = new OfflineAudioContext(2, buf.length, SR), k = new AudioBufferSourceNode(c, { buffer: buf });
    let n = k;
    for (let i = 0; i < 2; i++) n = n.connect(new BiquadFilterNode(c, { type, frequency: hz, Q: -3 })); // (Q er i dB)
    n.connect(c.destination); k.start();
    return c.startRendering();
  };
  // Ørets følsomhed (A-vægtning): fire led, der tager basen, og to, der tager det allerhøjeste
  const øre = async (buf) => {
    const c = new OfflineAudioContext(1, buf.length, SR), k = new AudioBufferSourceNode(c, { buffer: buf });
    let n = k.connect(new GainNode(c, { gain: 10 ** (2 / 20) }));
    for (const [hz, høj] of [[20.6, 1], [20.6, 1], [107.7, 1], [737.9, 1], [12194, 0], [12194, 0]]) {
      const w = Math.tan((Math.PI * hz) / SR), g = 1 / (1 + w);
      n = n.connect(c.createIIRFilter(høj ? [g, -g] : [w * g, w * g], [1, (w - 1) * g]));
    }
    n.connect(c.destination); k.start();
    return (await c.startRendering()).getChannelData(0);
  };
  const hel = await lav(46, 0), d = hel.getChannelData(0), h = hel.getChannelData(1);
  const over = (await filtrer(hel, 'highpass', 120)).getChannelData(0), lys = (await filtrer(hel, 'highpass', 400)).getChannelData(0);
  const sekunder = Array.from({ length: 46 }, (_, s) => [s, dB(rms(d, s * SR, SR)), dB(rms(over, s * SR, SR)), dB(rms(lys, s * SR, SR))]);
  // Vinden alene: uden klangene (kun i denne side)
  const { KLANGE } = await import('/js/data/olympus-film.js'), gemt = KLANGE.splice(0);
  const vind = await lav(46, 0);
  KLANGE.push(...gemt);
  const serier = [vind.getChannelData(0), await øre(hel), await øre(vind)];
  for (const x of sekunder) x.push(...serier.map((y) => dB(rms(y, x[0] * SR, SR))));
  const ud = { sekunder, top: dB(Math.max(top(d), top(h))) };
  // Et knald er et spring, og det kan høres højt oppe: den højeste top over 2.500 Hz i 5 ms vinduer lige ved hændelsen
  // mod det samme i resten af lyden
  const knald = async (navn, buf, ved) => {
    const x = (await filtrer(buf, 'highpass', 2500)).getChannelData(0);
    const her = top(x, Math.max(0, Math.round((ved - 0.1) * SR)), Math.round(0.6 * SR));
    return [navn, dB(her), dB(top(x, SR, Math.round((ved - 1.2) * SR) > 0 ? Math.round((ved - 1.2) * SR) : SR))];
  };
  const stopNu = (c, rum, stop) => { stop(); return () => {}; };
  const spol = (til) => (c, rum, stop) => { stop(); return bygLyd(c, til, rum); };
  const pause = await lav(6, 20, [[3, stopNu]]), igen = await lav(6, 20, [[3, spol(39)]]);
  const tidlig = await lav(4, 20, [[2.2, spol(39)], [2.45, stopNu]]);
  ud.knald = [await knald('pause', pause, 3), await knald('spol', igen, 3), await knald('pause midt i toningen', tidlig, 2.45), await knald('slut', hel, 45)];
  ud.start = [0, 0.05, 0.1, 0.2, 0.3, 0.5].map((s) => [s, dB(rms(igen.getChannelData(0), Math.round(s * SR), 480))]);
  ud.efterPause = [0, 0.1, 0.2, 0.3, 0.34, 0.4, 0.5, 1].map((s) => [s, dB(rms(pause.getChannelData(0), Math.round((3 + s) * SR), 480))]);
  // Forskellen fra prøve til prøve er stor, hvis lyden springer
  const spring = (x, a, n) => { let m = 0; for (let i = a + 1; i < a + n; i++) m = Math.max(m, Math.abs(x[i] - x[i - 1])); return m; };
  ud.spring = { hele: dB(spring(d, 0, d.length)), pause: dB(spring(pause.getChannelData(0), 2.9 * SR, SR)), spol: dB(spring(igen.getChannelData(0), 2.9 * SR, SR)) };
  ud.rest = [];
  for (const t of [44.2, 44.6, 44.85]) { const r = await lav(2, t); ud.rest.push([t, dB(top(r.getChannelData(0))), dB(spring(r.getChannelData(0), 0, r.length)), dB(rms(r.getChannelData(0), Math.round((45.1 - t) * SR), 4800))]); }
  const i16 = new Int16Array(d.length * 2);
  for (let i = 0; i < d.length; i++) { i16[2 * i] = d[i] * 32767; i16[2 * i + 1] = h[i] * 32767; }
  ud.wav = await new Promise((r) => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(new Blob([i16])); });
  return ud;
});
const t1 = (x) => x.toFixed(1).padStart(7);
console.log('sek.   alt  >120 Hz    >400  vinden | som øret: alt og vinden (dBFS, rms)');
for (const [s, ...x] of svar.sekunder) console.log(String(s).padStart(3), ...x.map(t1));
console.log('højeste top', t1(svar.top), 'dBFS');
console.log('knald (top over 2.500 Hz ved hændelsen, og før den):'); for (const [n, a, f] of svar.knald) console.log('  ', n, t1(a), t1(f));
console.log('start:', svar.start.map(([s, x]) => `${s}s ${x.toFixed(0)}`).join(', '));
console.log('efter pause:', svar.efterPause.map(([s, x]) => `${s}s ${x.toFixed(0)}`).join(', '));
console.log('største spring fra prøve til prøve:', JSON.stringify(svar.spring));
console.log('start tæt på slutningen [t, top, spring, rms efter 45 s]:', JSON.stringify(svar.rest));
if (fil) {
  const data = Buffer.from(svar.wav, 'base64'), h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22);
  h.writeUInt32LE(48000, 24); h.writeUInt32LE(48000 * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(data.length, 40);
  writeFileSync(fil, Buffer.concat([h, data]));
  console.log(fil);
}
await b.close();
