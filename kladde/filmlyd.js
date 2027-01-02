// Lyden til filmen over Olympus Mons (js/solsystem/film.js): svag vind og dybe toner, lavet i browseren (Web Audio) og ikke
// lagt ind i filmfilen. Den regnes ud fra sekundet i filmen, så den kan begynde hvor som helst (pause og spol). Den har sit
// eget AudioContext, så hele lyden kan lukkes med filmen. Følger lydindstillingen (js/lyd.js, atomlabLyd).
import { lydErTændt } from '../lyd.js';
import { LÆNGDE, KLANGE, vindVed } from '../data/olympus-film.js';

const IND = 0.5; // sekunder: toner ind efter start, pause og spol
const UD = 0.35;
const SLUT_TON = 3; // sekunder: toner ud til sidst, sammen med billedet
const STYRKE = 0.9;

// Bygger lyden fra sekund t i filmen og frem. Giver en funktion, der toner den ud og stopper den.
// c må også være et OfflineAudioContext (tests/vaerktoejer/olympus-lyd.mjs måler styrken).
export function bygLyd(c, t, rum) {
  const nu = c.currentTime + 0.03;
  const rest = LÆNGDE - t;
  const kilder = [];
  const ud = c.createGain();
  ud.gain.setValueAtTime(0, nu);
  const tonUd = Math.max(nu + IND, nu + rest - SLUT_TON);
  ud.gain.linearRampToValueAtTime(STYRKE, nu + Math.min(IND, rest / 2));
  ud.gain.setValueAtTime(STYRKE, Math.min(tonUd, nu + rest));
  if (tonUd < nu + rest) ud.gain.linearRampToValueAtTime(0, nu + rest);
  ud.connect(c.destination);

  // Vinden: støj gennem et filter, der åbner sig, når det blæser mere, og en svag hvislen over det
  const støj = c.createBufferSource();
  støj.buffer = rum.støj;
  støj.loop = true;
  const n = Math.max(2, Math.ceil(rest * 8)); // otte punkter i sekundet
  const kurve = (f) => Float32Array.from({ length: n }, (_, i) => f(vindVed(t + (rest * i) / (n - 1))));
  for (const { type, Q, hz, styrke } of [
    { type: 'lowpass', Q: 0.4, hz: (v) => 180 + 420 * v, styrke: (v) => 0.16 * v },
    { type: 'bandpass', Q: 2.5, hz: (v) => 500 + 700 * v, styrke: (v) => 0.06 * v * v },
  ]) {
    const f = c.createBiquadFilter(), g = c.createGain();
    f.type = type;
    f.Q.value = Q;
    f.frequency.setValueCurveAtTime(kurve(hz), nu, rest);
    g.gain.setValueCurveAtTime(kurve(styrke), nu, rest);
    støj.connect(f).connect(g).connect(ud);
  }
  støj.start(nu, (t * 0.7) % rum.støj.duration);
  kilder.push(støj);

  // Tonerne: hver tone er to svagt forstemte svingninger og en svag oktav, som små højttalere kan spille
  const blød = c.createBiquadFilter(), efterklang = c.createConvolver(), våd = c.createGain();
  blød.type = 'lowpass';
  blød.frequency.value = 650;
  efterklang.buffer = rum.klang;
  våd.gain.value = 0.5;
  blød.connect(ud);
  blød.connect(efterklang).connect(våd).connect(ud);
  for (const [fra, til, toner] of KLANGE) {
    if (til <= t) continue;
    const a = nu + Math.max(0, fra - t), b = nu + til - t;
    const g = c.createGain();
    const op = Math.min(2.5, (b - a) / 2);
    g.gain.setValueAtTime(0, a);
    g.gain.linearRampToValueAtTime(1, a + op);
    g.gain.setValueAtTime(1, b - op);
    g.gain.linearRampToValueAtTime(0, b);
    g.connect(blød);
    toner.forEach((hz, i) => {
      for (const [gange, stem, type, styrke] of [[1, -4, 'triangle', 0.05], [1, 4, 'sine', 0.05], [2, 2, 'sine', 0.028]]) {
        const o = c.createOscillator(), s = c.createGain();
        o.type = type;
        o.frequency.value = hz * gange;
        o.detune.value = stem;
        s.gain.value = styrke * (i === 0 ? 1.1 : 0.8);
        o.connect(s).connect(g);
        o.start(a);
        o.stop(b + 0.05);
        kilder.push(o);
      }
    });
  }

  return () => {
    const s = c.currentTime;
    // (holder den værdi, toningen er nået til. Firefox har ikke cancelAndHoldAtTime)
    const værdi = ud.gain.value;
    ud.gain.cancelScheduledValues(0);
    ud.gain.setValueAtTime(værdi, s);
    ud.gain.linearRampToValueAtTime(0, s + UD);
    for (const k of kilder) try { k.stop(s + UD + 0.02); } catch { /* allerede stoppet */ }
    setTimeout(() => ud.disconnect(), (UD + 0.1) * 1000);
  };
}

// Støjen (4 s hvid støj i stereo) og rummets efterklang (støj, der dør ud), lavet én gang
export function lavRum(c) {
  const fyld = (sek, f) => {
    const b = c.createBuffer(2, Math.round(c.sampleRate * sek), c.sampleRate);
    for (let k = 0; k < 2; k++) {
      const d = b.getChannelData(k);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * f(i / d.length);
    }
    return b;
  };
  return { støj: fyld(4, () => 1), klang: fyld(2.5, (x) => (1 - x) ** 3) };
}

export function lavFilmlyd() {
  let c = null, rum = null, stop = null, start = null; // start: { ur, t }, hvor lyden sidst begyndte

  // Kaldes i trykket på knappen, ellers må browseren ikke spille
  function klargør() {
    if (c || !lydErTændt()) return;
    const Klasse = window.AudioContext || window.webkitAudioContext;
    if (!Klasse) return;
    try {
      c = new Klasse({ latencyHint: 'playback' });
      rum = lavRum(c);
      c.resume?.()?.catch?.(() => {});
    } catch { c = null; } // (ingen lyd, så er filmen stille)
  }
  function stille() {
    stop?.();
    stop = start = null;
  }
  return {
    klargør,
    stille,
    spil(t) {
      stille();
      if (!lydErTændt() || t >= LÆNGDE - 0.3) return;
      klargør();
      if (!c) return;
      c.resume?.()?.catch?.(() => {});
      stop = bygLyd(c, t, rum);
      start = { ur: c.currentTime, t };
    },
    // Går filmen i stå eller hakker den, så lyden er mere end 0,4 s forkert, begynder den igen det rigtige sted
    følg(t) {
      if (start && Math.abs(start.t + c.currentTime - start.ur - t) > 0.4) this.spil(t);
    },
    luk() {
      stille();
      const gammel = c;
      c = null;
      if (gammel) setTimeout(() => gammel.close().catch(() => {}), (UD + 0.2) * 1000);
    },
    spiller: () => Boolean(stop),
    findes: () => Boolean(c),
  };
}
