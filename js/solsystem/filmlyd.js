// Lyden til filmen over Olympus Mons (js/solsystem/film.js): svag vind og dybe toner, lavet i browseren (Web Audio) og ikke
// lagt ind i filmfilen. Den regnes ud fra sekundet i filmen, så den kan begynde hvor som helst (pause og spol). Den har sit
// eget AudioContext, så hele lyden kan lukkes med filmen. Følger lydindstillingen (js/lyd.js, atomlabLyd).
// Målt med tests/vaerktoejer/olympus-lyd.mjs. Ændres styrken eller tonerne, så mål igen.
import { lydErTændt } from '../lyd.js';
import { LÆNGDE, KLANGE, vindVed, klangVed } from '../data/olympus-film.js';

const IND = 0.5; // sekunder: toner ind efter start, pause og spol
const UD = 0.35;
const SLUT_TON = 3; // sekunder: toner ud til sidst, sammen med billedet
const SKÆV = 0.4; // sekunder: er lyden så langt fra billedet, begynder den igen det rigtige sted
const STYRKE = 0.9;

// Bygger lyden fra sekund t i filmen og frem. Giver en funktion, der toner den ud og stopper den.
// c må også være et OfflineAudioContext (måleværktøjet).
export function bygLyd(c, t, rum, til = c.destination) {
  const nu = c.currentTime + 0.03;
  const rest = LÆNGDE - t;
  const kilder = [];
  const n = Math.max(2, Math.ceil(rest * 8)); // otte punkter i sekundet
  const kurve = (f) => Float32Array.from({ length: n }, (_, i) => f(t + (rest * i) / (n - 1)));
  // To led: "hele" følger filmen (ind og ud til sidst), og "luk" bruges kun til at stoppe, så man ikke skal vide, hvor
  // langt den første toning er nået (det kan man ikke regne med i alle browsere)
  const hele = c.createGain(), luk = c.createGain();
  const ind = Math.min(IND, rest / 2), slut = Math.min(SLUT_TON, rest - ind);
  hele.gain.setValueAtTime(0, nu);
  hele.gain.linearRampToValueAtTime(STYRKE * Math.min(1, rest / SLUT_TON), nu + ind);
  hele.gain.setValueAtTime(STYRKE * Math.min(1, rest / SLUT_TON), nu + rest - slut);
  hele.gain.linearRampToValueAtTime(0, nu + rest);
  hele.connect(luk).connect(til);

  // Vinden: støj gennem et filter, der åbner sig, når det blæser mere, og en svag hvislen over det
  const støj = c.createBufferSource();
  støj.buffer = rum.støj;
  støj.loop = true;
  for (const { type, Q, hz, styrke } of [
    { type: 'lowpass', Q: 0.4, hz: (v) => 180 + 420 * v, styrke: (v) => 0.7 * v },
    { type: 'bandpass', Q: 2.5, hz: (v) => 500 + 700 * v, styrke: (v) => 0.28 * v * v },
  ]) {
    const f = c.createBiquadFilter(), g = c.createGain();
    f.type = type;
    f.Q.value = Q;
    f.frequency.setValueCurveAtTime(kurve((s) => hz(vindVed(s))), nu, rest);
    g.gain.setValueCurveAtTime(kurve((s) => styrke(vindVed(s))), nu, rest);
    støj.connect(f).connect(g).connect(hele);
  }
  støj.start(nu, t % rum.støj.duration);
  støj.stop(nu + rest);
  kilder.push(støj);

  // Tonerne: hver tone er to svagt forstemte svingninger og en svag oktav, som små højttalere kan spille
  const blød = c.createBiquadFilter(), efterklang = c.createConvolver(), våd = c.createGain();
  blød.type = 'lowpass';
  blød.frequency.value = 650;
  efterklang.buffer = rum.klang;
  våd.gain.value = 0.5;
  blød.connect(hele);
  blød.connect(efterklang).connect(våd).connect(hele);
  for (const klang of KLANGE) {
    const [fra, ende, toner] = klang;
    if (ende <= t) continue;
    const g = c.createGain();
    g.gain.setValueCurveAtTime(kurve((s) => klangVed(klang, s)), nu, rest); // (også rigtig midt i en klang)
    g.connect(blød);
    const a = nu + Math.max(0, fra - t), b = nu + Math.min(rest, ende - t + 0.2);
    toner.forEach((hz, i) => {
      for (const [gange, stem, type, styrke] of [[1, -4, 'triangle', 0.05], [1, 4, 'sine', 0.05], [2, 2, 'sine', 0.045]]) {
        const o = c.createOscillator(), s = c.createGain();
        o.type = type;
        o.frequency.value = hz * gange;
        o.detune.value = stem;
        s.gain.value = styrke * (i === 0 ? 0.8 : 0.7);
        o.connect(s).connect(g);
        o.start(a);
        o.stop(b);
        kilder.push(o);
      }
    });
  }

  return () => {
    const s = c.currentTime;
    luk.gain.setValueAtTime(1, s);
    luk.gain.linearRampToValueAtTime(0, s + UD);
    for (const k of kilder) k.stop(s + UD + 0.02);
    setTimeout(() => luk.disconnect(), (UD + 0.2) * 1000);
  };
}

// Støjen (12 s hvid støj i stereo, så man ikke hører den gentage sig) og rummets efterklang (støj, der dør ud)
export function lavRum(c) {
  const fyld = (sek, f) => {
    const b = c.createBuffer(2, Math.round(c.sampleRate * sek), c.sampleRate);
    for (let k = 0; k < 2; k++) {
      const d = b.getChannelData(k);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * f(i / d.length);
    }
    return b;
  };
  return { støj: fyld(12, () => 1), klang: fyld(2.5, (x) => (1 - x) ** 3) };
}

export function lavFilmlyd() {
  let c = null, rum = null, hoved = null, stop = null, start = null, død = false; // start: { ur, t }, hvor lyden sidst begyndte
  let måler = null; // kun til testene

  // Kaldes i et tryk, ellers må browseren ikke spille
  function klargør() {
    if (død || !lydErTændt()) return;
    try {
      if (!c) {
        c = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'playback' });
        rum = lavRum(c);
        hoved = c.createGain();
        hoved.connect(c.destination);
      }
      if (c.state !== 'running') c.resume().catch(() => {});
    } catch (fejl) { opgiv(fejl); }
  }
  function stille() {
    stop?.();
    stop = start = null;
  }
  function luk() {
    død = true;
    try { stille(); } catch { /* lyden er allerede væk */ }
    const gammel = c;
    c = null;
    if (gammel) setTimeout(() => gammel.close().catch(() => {}), (UD + 0.2) * 1000);
  }
  // En fejl i lyden må aldrig stoppe filmen: Så er den bare stille
  function opgiv(fejl) {
    console.warn('Filmens lyd:', fejl);
    luk();
  }
  // Kaldes i hvert billede. Lyden følger filmens tilstand, så pause, spol, slut og en film, der går i stå, ikke skal huskes
  // hver for sig. Er lydkortet ikke i gang endnu, står dets ur stille, og der ventes.
  function følg(t, kører) {
    if (!c) return;
    try {
      if (!kører || !lydErTændt() || t >= LÆNGDE - 0.1) { if (stop) stille(); return; }
      if (c.state !== 'running' || (start && Math.abs(start.t + c.currentTime - start.ur - t) < SKÆV)) return;
      stille();
      stop = bygLyd(c, t, rum, hoved);
      start = { ur: c.currentTime, t };
    } catch (fejl) { opgiv(fejl); }
  }
  // Til testene: styrken lige nu af det, der sendes til højttaleren (null: intet lydkort)
  function styrke() {
    if (!c) return null;
    if (!måler) hoved.connect(måler = new AnalyserNode(c, { fftSize: 8192 }));
    const d = new Float32Array(måler.fftSize);
    måler.getFloatTimeDomainData(d);
    return Math.sqrt(d.reduce((s, x) => s + x * x, 0) / d.length);
  }
  return { klargør, følg, luk, stille, styrke, spiller: () => Boolean(stop) };
}
