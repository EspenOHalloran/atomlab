// Optager introturens lyd, som js/introlyd.js spiller den, uden at tegne scenerne: Turens ur køres i rigtig tid, og lyden gemmes som wav.
// Skriver også, hvornår hvert stykke og hver lyd begyndte (sekunder fra turens start), så det kan sammenlignes med planen.
// Brug: node tests/vaerktoejer/introtur-lyd.mjs <hel|kort> <fil.wav> [ventetid mellem scenerne, 1.2] [vejen, fx 0:11,1:2,2:19 = scene:sekunder] [sekunder på slutkortet, 20]
import { writeFileSync } from 'node:fs';
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
const [hvad = 'hel', fil = 'introtur.wav', gab = '1.2', vej = '', ende = '20'] = process.argv.slice(2);
const b = await chromium.launch({ args: ARGS });
const side = await b.newPage();
side.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log('FEJL', m.text()); });
side.on('pageerror', (e) => console.log('FEJL', e.message));
await side.goto(`${ADRESSE}/?test`);
await side.mouse.click(5, 5); // (ellers må browseren ikke spille)
const svar = await side.evaluate(async ({ hvad, gab, vej, ende }) => {
  const { verden } = await import('/js/scene3d.js');
  verden.renderer.setAnimationLoop(null);
  const { LISTER } = await import('/js/data/introtur.js');
  const { lavIntrolyd } = await import('/js/introlyd.js');
  const liste = LISTER[hvad], l = lavIntrolyd(liste, hvad === 'hel');
  await l.hentResten();
  l.start();
  const { ctx, hoved } = l.udgang();
  await ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([`registerProcessor('optag', class extends AudioWorkletProcessor {
    process([ind]) { if (ind.length) this.port.postMessage([ind[0].slice(), (ind[1] ?? ind[0]).slice()]); return true; } });`], { type: 'text/javascript' })));
  const bidder = [], optag = new AudioWorkletNode(ctx, 'optag', { numberOfOutputs: 0, channelCount: 2, channelCountMode: 'explicit' });
  optag.port.onmessage = (h) => bidder.push(h.data);
  hoved.connect(optag);
  // Vejen: [scene, sekunder], og så slutkortet
  const trin = vej ? vej.split(',').map((x) => x.split(':').map(Number)) : liste.map((s, i) => [i, s.sek]);
  const t0 = ctx.currentTime, log = [];
  let antal = 0;
  const kør = (fase, nr, sek) => new Promise((klar) => {
    const fra = ctx.currentTime;
    const id = setInterval(() => {
      const t = ctx.currentTime - fra;
      if (t >= sek) { clearInterval(id); klar(); return; }
      l.følg(fase, nr, fase === 'skifter' ? 0 : t);
      const { spillet } = l.tilstand();
      while (antal < spillet.length) log.push(`${(ctx.currentTime - t0).toFixed(2)}  ${spillet[antal++]} (${fase === 'slut' ? 'slut' : liste[nr].id} ${t.toFixed(2)})`);
    }, 8);
  });
  for (const [i, sek] of trin) {
    if (i !== trin[0][0] || log.length) await kør('skifter', i, gab);
    await kør('kører', i, sek);
  }
  await kør('slut', liste.length - 1, ende);
  const n = bidder.reduce((m, x) => m + x[0].length, 0), ud = new Int16Array(n * 2);
  let k = 0, top = 0;
  for (const [v, h] of bidder) for (let j = 0; j < v.length; j++) for (const x of [v[j], h[j]]) { top = Math.max(top, Math.abs(x)); ud[k++] = Math.round(Math.max(-1, Math.min(1, x)) * 32767); }
  const tekst = await new Promise((r) => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(new Blob([ud])); });
  return { log, top, sr: ctx.sampleRate, forsink: ctx.outputLatency, tekst };
}, { hvad, gab: +gab, vej, ende: +ende });
const data = Buffer.from(svar.tekst, 'base64'), h = Buffer.alloc(44);
h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22);
h.writeUInt32LE(svar.sr, 24); h.writeUInt32LE(svar.sr * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(data.length, 40);
writeFileSync(fil, Buffer.concat([h, data]));
console.log(svar.log.join('\n'));
console.log(`${fil}: ${(data.length / 4 / svar.sr).toFixed(1)} s, top ${svar.top.toFixed(2)}, forsinkelse i højttaleren ${svar.forsink.toFixed(3)} s`);
await b.close();
