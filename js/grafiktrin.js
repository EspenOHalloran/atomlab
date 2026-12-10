// Grafiktrinene (Småting, 10. december 2026, docs/prompt-grafik-hoej.md, docs/kode/grafiktrin.md): Tablet, Normal og
// Høj. Kontakten (Automatisk, Tablet, Normal, Høj) står i menuens hjælp og gemmes i localStorage (atomlabGrafik).
// - Tablet er det, telefoner og tablets fik før (LAV_KVALITET med undertrinnene Basis og Skarp i scene3d.js). Normal er
//   det, pc'en fik før. Høj giver "mere af alt" (skarpere billede, større og blødere skygger, finere net tæt på og flere
//   partikler) i de dele, der læser trinnet, når de bygges (først Stå på månerne).
// - Automatisk: Touch starter i Tablet og går ikke selv op (Tablet bliver ikke tungere uden en måling på Tab A11).
//   Pc'en starter i Normal (eller det, den målte sidst) og måler grafikkortets tid i de første ca. 3 sekunder på en skærm,
//   der beder om det (maalGrafik, fx når man står på en måne): Bruger grafikkortet under HØJ_GRÆNSE.gpuMs pr. billede,
//   går den til Høj. Hakker det i Høj, går den ned igen og bliver i Normal (huskes, så den ikke vipper).
// Uden Three.js, så logikken kan testes i Node.

const NØGLE = 'atomlabGrafik'; // valget: auto, tablet, normal eller hoej
const NØGLE_MÅLT = 'atomlabGrafikMaalt'; // automatikken på pc: 'hoej' (målt op) eller 'normal' (faldet, prøv ikke igen)
export const TRIN = ['tablet', 'normal', 'hoej'];
export const VALG = ['auto', ...TRIN];
export const TRIN_NAVN = { auto: 'Automatisk', tablet: 'Tablet', normal: 'Normal', hoej: 'Høj' };

// Grænserne for automatikken på pc (valgt af sessionen 10. december 2026, kan ændres af jer):
// op: grafikkortet under gpuMs (gennemsnit) i opTid sekunder, mens billederne følger skærmens loft (mindst opAndel).
//   Iris Xe bruger 10-12 ms på månerne (jeres målinger 7.-8. december 2026), så den bliver i Normal.
// ned: under nedAndel af loftet (dog mindst nedFps) i nedTid sekunder, eller grafikkortet over nedGpuMs.
// ryk: billeder over så mange sekunder tæller ikke (testene sætter den højere, for testbrowseren er langsom).
export const HØJ_GRÆNSE = { gpuMs: 6, opAndel: 0.92, opTid: 3, nedAndel: 0.75, nedFps: 45, nedGpuMs: 14, nedTid: 2, ryk: 0.5 };

const læs = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const skriv = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* (privat vindue) */ } };
const TOUCH = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
const TEST = typeof location !== 'undefined' && new URLSearchParams(location.search).has('test');

let valg = VALG.includes(læs(NØGLE)) ? læs(NØGLE) : 'auto';
let nu = startTrin(valg, TOUCH, læs(NØGLE_MÅLT));
const lyttere = new Set();

// Trinnet, når siden åbnes: det valgte, ellers Tablet på touch og på pc Normal eller det, automatikken målte sidst
export function startTrin(v, touch, målt) {
  if (v !== 'auto') return v;
  if (touch) return 'tablet';
  return målt === 'hoej' ? 'hoej' : 'normal';
}

export const grafiktrin = () => nu;
export const grafikValg = () => valg;
export const automatisk = () => valg === 'auto';
// En værdi efter trinnet: efterTrin(tablet, normal, høj). Læses, når noget bygges (ikke som en konstant ved start).
export const efterTrin = (tablet, normal, høj = normal) => (nu === 'hoej' ? høj : nu === 'normal' ? normal : tablet);
// f(nyt, gammelt) kaldes, når trinnet skifter (scene3d.js skifter skarphed, kanter og glød med det samme)
export function vedTrinskift(f) { lyttere.add(f); return () => lyttere.delete(f); }

function sæt(nyt, grund = '') {
  if (nyt === nu || !TRIN.includes(nyt)) return;
  const gammelt = nu;
  nu = nyt;
  for (const f of lyttere) f(nyt, gammelt);
  globalThis.atomlabMåler?.(`Grafik: ${TRIN_NAVN[gammelt]} → ${TRIN_NAVN[nyt]}${grund ? ` (${grund})` : ''}`);
}

// Kontakten i hjælpen
export function vælgGrafik(v) {
  if (!VALG.includes(v)) return;
  valg = v;
  skriv(NØGLE, v === 'auto' ? null : v);
  sæt(startTrin(v, TOUCH, læs(NØGLE_MÅLT)), v === 'auto' ? 'automatisk' : 'valgt');
}

// ---------- Automatikken (kun pc, kun med valget Automatisk og ikke i testene, medmindre de slår den til) ----------
let autoTil = !TOUCH && !TEST;
export function autoGrafik(til, touch = TOUCH) { autoTil = !touch && til; måling = null; } // (til testene)

// Vurderer en måling: 'op', 'ned' eller null. gpuMs: grafikkortets tid pr. billede (null = kan ikke måles), fps og loft
// i billeder/s, trin det nuværende.
export function vurder({ gpuMs, fps, loft, trin }) {
  const g = HØJ_GRÆNSE;
  if (trin === 'normal') {
    // Op kun med grafikkortets tid: Billeder/s alene siger intet om luften, når skærmen sætter loftet (Iris Xe når 60)
    return gpuMs !== null && gpuMs < g.gpuMs && fps >= g.opAndel * loft ? 'op' : null;
  }
  if (trin === 'hoej') {
    return fps < Math.max(g.nedFps, g.nedAndel * loft) || (gpuMs !== null && gpuMs > g.nedGpuMs) ? 'ned' : null;
  }
  return null;
}

// En skærm beder om en måling (fx når man står på en måne, og billedet er roligt). Gælder kun Normal (op) med Automatisk
// og et grafikkort, der ikke er faldet før. Høj vogtes hele tiden (vogtGrafik).
let måling = null; // { tid, billeder, gpu: [], sidst }
export function maalGrafik() {
  if (!autoTil || valg !== 'auto' || nu !== 'normal' || læs(NØGLE_MÅLT) === 'normal') return false;
  måling = { tid: 0, billeder: 0, gpu: [], sidst: 0 };
  return true;
}
export const målerGrafik = () => måling !== null;
let høj = { tid: 0, billeder: 0, gpu: [], sidst: 0 };

// Kaldes hvert billede fra billedløkken i scene3d.js. ms: tiden mellem billederne, gpuMs: grafikkortets tid for det
// forrige billede (eller null), loft: skærmens loft, ro: sand lige efter nye shadere, et skærmskift eller et ryk.
export function vogtGrafik({ ms, gpuMs, loft, ro }) {
  if (!autoTil || valg !== 'auto') return;
  const m = nu === 'normal' ? måling : nu === 'hoej' ? høj : null;
  if (!m) return;
  if (ro || ms > HØJ_GRÆNSE.ryk * 1000) { m.tid = m.billeder = 0; m.gpu.length = 0; return; }
  m.tid += ms / 1000;
  m.billeder++;
  if (gpuMs !== null && gpuMs !== undefined) m.gpu.push(gpuMs);
  const nødvendig = nu === 'normal' ? HØJ_GRÆNSE.opTid : HØJ_GRÆNSE.nedTid;
  if (m.tid < nødvendig) return;
  const fps = m.billeder / m.tid;
  const gpu = m.gpu.length >= 10 ? m.gpu.reduce((s, x) => s + x, 0) / m.gpu.length : null;
  m.tid = m.billeder = 0;
  m.gpu.length = 0;
  const svar = vurder({ gpuMs: gpu, fps, loft, trin: nu });
  const tal = `${fps.toFixed(0)} billeder/s, loft ${loft}${gpu !== null ? `, grafikkortet ${gpu.toFixed(1)} ms` : ''}`;
  if (nu === 'normal') {
    måling = null; // én måling pr. anmodning
    if (svar === 'op') { skriv(NØGLE_MÅLT, 'hoej'); sæt('hoej', `målt: ${tal}`); }
    else globalThis.atomlabMåler?.(`Grafik: bliver i Normal (${tal})`);
  } else if (svar === 'ned') {
    skriv(NØGLE_MÅLT, 'normal'); // prøv ikke Høj igen (heller ikke næste gang siden åbnes)
    sæt('normal', `det hakkede: ${tal}`);
  }
}
// Grafikkortets tid måles kun, mens det bruges (en måling i Normal eller i Høj)
export const vilHaveGpu = () => autoTil && valg === 'auto' && ((nu === 'normal' && måling !== null) || nu === 'hoej');

// Til testene: hele tilstanden
export const grafikTilstand = () => ({ trin: nu, valg, målt: læs(NØGLE_MÅLT), auto: autoTil, måler: måling !== null });
