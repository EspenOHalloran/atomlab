// Grafiktrinene (Småting, 10. december 2026, docs/prompt-grafik-hoej.md, docs/kode/grafiktrin.md): Tablet, Normal og
// Høj. Kontakten (Automatisk, Tablet, Normal, Høj) står i menuens hjælp og gemmes i localStorage (atomlabGrafik).
// - Tablet er det, telefoner og tablets fik før (LAV_KVALITET med undertrinnene Basis og Skarp i scene3d.js). Normal er
//   det, pc'en fik før. Høj giver "mere af alt" (skarpere billede, større og blødere skygger, finere net tæt på og flere
//   partikler) i de dele, der læser trinnet, når de bygges (først Stå på månerne).
// - Automatisk: Touch starter i Tablet og går ikke selv op (Tablet bliver ikke tungere uden en måling på Tab A11).
//   Pc'en starter i Normal (eller det, den målte sidst) og måler grafikkortets tid i de første ca. 3 sekunder på en skærm,
//   der beder om det (maalGrafik, fx når man står på en måne): Er grafikkortet travlt under HØJ_GRÆNSE.opTravl af tiden
//   mellem to billeder, prøver den Høj i 3 sekunder. Holder Høj skærmens loft, bliver den (huskes). Hakker det, går den
//   ned igen og bliver i Normal (huskes, så den ikke vipper). Rettet 11. december 2026 (docs/maalinger/grafiktrin-2026-12.md):
//   Før var grænsen fast (6 ms), og med ?maal brugte den målerens tal, der gik fra ét billede til det næste og derfor
//   også talte ventetiden på skærmen med (på RTX 4060 med loftet 100 altid ca. 10 ms, så den kom aldrig op).
// Uden Three.js, så logikken kan testes i Node.

const NØGLE = 'atomlabGrafik'; // valget: auto, tablet, normal eller hoej
const NØGLE_MÅLT = 'atomlabGrafikMaalt'; // automatikken på pc: 'hoej' (målt op) eller 'normal:<REGLER>' (faldet, prøv ikke igen)
// Reglernes udgave. Et fald huskes kun med den udgave, det skete under: Får reglerne eller Høj et nyt løft, tælles REGLER
// op, så en pc, der faldt før, prøver Høj igen. 2 (13. december 2026): Høj falder kun på billederne, ikke på
// grafikkortets tid (RTX 4060 faldt fra et Høj med 100 billeder/s, fordi grafikkortet brugte 9,6 af 10 ms). 3 (14. december
// 2026, docs/plan-hoej-2.md): Høj tegner højst PIXEL_LOFT pixel og får MSAA, så en pc, der faldt fra det gamle Høj, prøver.
export const REGLER = 3;
// Det gemte resultat: 'hoej', 'normal' (faldet under de nuværende regler) eller null (ikke målt, eller faldet før)
export function måltSom(gemt) {
  if (gemt === 'hoej') return 'hoej';
  return gemt === `normal:${REGLER}` ? 'normal' : null;
}
const målt = () => måltSom(læs(NØGLE_MÅLT));
// Skarpheden i Høj (14. december 2026, docs/plan-hoej-2.md punkt 1): Før var den altid mindst 1,5, så RTX 4060 på 3440 ×
// 1440 tegnede 5160 × 2160 (2,25 gange skærmens pixel). Nu tegnes højst PIXEL_LOFT pixel, men aldrig færre end skærmens
// egne (devicePixelRatio) og højst 1,5 gange, og kanterne glattes også med MSAA (scene3d.js). Rundet ned til 0,05.
// PIXEL_LOFT 8 mio. (PR 2, efter jeres måling 12 og øjne: "MSAA giver mest, men høj kan også ses"): 3440 × 1440 får 1,25
// med MSAA (6,3 ms på RTX 4060, ×1,5 med MSAA 9,4 ms), 2560 × 1440 1,45, 1920 × 1080 1,5. Før 5 mio. (PR 1).
// bredde, højde: lærredet i CSS-pixel (innerWidth, innerHeight).
export const PIXEL_LOFT = 8e6;
// maks: det højeste. På pc 3, så et 4K-fjernsyn, hvor Windows forstørrer til 300 % (dpr 3), får alle sine pixel i Høj (24. december 2026)
export function højSkarphed(dpr, bredde, højde, loft = PIXEL_LOFT, maks = 2) {
  const fyld = Math.floor(Math.sqrt(loft / Math.max(1, bredde * højde)) * 20) / 20;
  return Math.min(maks, Math.max(dpr, Math.min(1.5, fyld)));
}
export const TRIN = ['tablet', 'normal', 'hoej'];
export const VALG = ['auto', ...TRIN];
export const TRIN_NAVN = { auto: 'Automatisk', tablet: 'Tablet', normal: 'Normal', hoej: 'Høj' };

// Grænserne for automatikken på pc (valgt af sessionen 10. december 2026, rettet 11. december 2026, kan ændres af jer).
// Grafikkortets tid regnes i forhold til tiden mellem to billeder ved loftet (travlhed), og loftet regnes højst som
// målLoft (en skærm med 144 skal ikke holde 144 i Høj, 100 er glat nok):
// op: travlhed under opTravl (gennemsnit over opTid sekunder), mens billederne følger loftet (mindst opAndel). Så prøves
//   Høj i prøveTid sekunder: Høj bliver, hvis billederne følger loftet (mindst prøveAndel). RTX 4060 (loft 100) holdt 100 billeder/s i Høj med dobbelt så mange punkter, så Normal bruger højst
//   ca. 5 ms af de 10. Iris Xe (loft 60) holdt kun 51 billeder/s i Høj (jeres målinger 11. december 2026).
// ned (hele tiden i Høj): under nedAndel af loftet (dog mindst nedFps) i nedTid sekunder. Kun billederne afgør faldet
//   (13. december 2026): RTX 4060 kørte Høj med 100 billeder/s og 99 % under 10 ms, men grafikkortet brugte 9,6 af 10 ms
//   (måling 8 og 9). Travlheden over næsten (nedTravl) skrives kun i måleren som "grafikkortet næsten fuldt".
// ryk: billeder over så mange sekunder tæller ikke (testene sætter den højere, for testbrowseren er langsom).
export const HØJ_GRÆNSE = {
  opTravl: 0.6, opAndel: 0.92, opTid: 3, prøveAndel: 0.92, prøveTid: 3,
  nedAndel: 0.75, nedFps: 45, nedTravl: 0.95, nedTid: 2, målLoft: 100, ryk: 0.5,
};
// Loftet, som Høj skal holde, og tiden mellem to billeder ved det (ms)
export const målLoft = (loft) => Math.min(loft, HØJ_GRÆNSE.målLoft);
const periode = (loft) => 1000 / målLoft(loft);

const læs = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const skriv = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* (privat vindue) */ } };
const TOUCH = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
const TEST = typeof location !== 'undefined' && new URLSearchParams(location.search).has('test');

let valg = VALG.includes(læs(NØGLE)) ? læs(NØGLE) : 'auto';
let nu = startTrin(valg, TOUCH, målt());
const lyttere = new Set();
const høj = { tid: 0, billeder: 0, gpu: [], sidst: 0 }; // vagten i Høj (vogtGrafik)
let prøve = false; // Høj prøves (efter et automatisk skift op), til prøven er bestået eller faldet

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
  høj.tid = høj.billeder = 0; // (vagten i Høj starter forfra, så prøven kun tæller billeder i Høj)
  høj.gpu.length = 0;
  for (const f of lyttere) f(nyt, gammelt);
  globalThis.atomlabMåler?.(`Grafik: ${TRIN_NAVN[gammelt]} → ${TRIN_NAVN[nyt]}${grund ? ` (${grund})` : ''}`);
}

// Kontakten i hjælpen
export function vælgGrafik(v) {
  if (!VALG.includes(v)) return;
  valg = v;
  prøve = false;
  skriv(NØGLE, v === 'auto' ? null : v);
  sæt(startTrin(v, TOUCH, målt()), v === 'auto' ? 'automatisk' : 'valgt');
}

// Introturen låner et trin, mens den kører (js/introtur.js): Intet gemmes, og automatikken holder pause, så grafikken ikke skifter midt i
// filmen. lånGrafik(null) giver brugerens eget valg tilbage.
let lånt = null; // brugerens valg, mens et trin er lånt
export function lånGrafik(v) {
  if (v === null && lånt === null) return;
  if (v !== null) lånt ??= valg;
  valg = v ?? lånt;
  if (v === null) lånt = null;
  prøve = false;
  måling = null;
  sæt(startTrin(valg, TOUCH, målt()), v === null ? 'efter introturen' : 'introturen');
}

// ---------- Automatikken (kun pc, kun med valget Automatisk og ikke i testene, medmindre de slår den til) ----------
let autoTil = !TOUCH && !TEST;
export function autoGrafik(til, touch = TOUCH) { autoTil = !touch && til; måling = null; prøve = false; } // (til testene)

// Vurderer en måling: 'op', 'ned', 'bliv' eller null. gpuMs: grafikkortets tid pr. billede (null = kan ikke måles), fps og
// loft i billeder/s, trin det nuværende, prøve: Høj prøves lige nu (efter et automatisk skift op). 'bliv': prøven bestod.
// Grafikkortets tid bruges kun til at gå op. I Høj (prøven og bagefter) afgør billederne alene.
export function vurder({ gpuMs, fps, loft, trin, prøve = false }) {
  const g = HØJ_GRÆNSE;
  const mål = målLoft(loft);
  const travl = gpuMs === null || gpuMs === undefined ? null : gpuMs / periode(loft);
  if (trin === 'normal') {
    // Op kun med grafikkortets tid: Billeder/s alene siger intet om luften, når skærmen sætter loftet (Iris Xe når 60)
    return travl !== null && travl < g.opTravl && fps >= g.opAndel * mål ? 'op' : null;
  }
  if (trin === 'hoej' && prøve) {
    return fps >= g.prøveAndel * mål ? 'bliv' : 'ned';
  }
  if (trin === 'hoej') {
    return fps < Math.max(g.nedFps, g.nedAndel * mål) ? 'ned' : null;
  }
  return null;
}

// En skærm beder om en måling (fx når man står på en måne, og billedet er roligt). Gælder kun Normal (op) med Automatisk
// og et grafikkort, der ikke er faldet før. Høj vogtes hele tiden (vogtGrafik).
let måling = null; // { tid, billeder, gpu: [], sidst }
export function maalGrafik() {
  if (!autoTil || valg !== 'auto' || nu !== 'normal' || målt() === 'normal') return false;
  måling = { tid: 0, billeder: 0, gpu: [], sidst: 0 };
  return true;
}
export const målerGrafik = () => måling !== null;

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
  const nødvendig = nu === 'normal' ? HØJ_GRÆNSE.opTid : prøve ? HØJ_GRÆNSE.prøveTid : HØJ_GRÆNSE.nedTid;
  if (m.tid < nødvendig) return;
  const fps = m.billeder / m.tid;
  const gpu = m.gpu.length >= 10 ? m.gpu.reduce((s, x) => s + x, 0) / m.gpu.length : null;
  m.tid = m.billeder = 0;
  m.gpu.length = 0;
  const svar = vurder({ gpuMs: gpu, fps, loft, trin: nu, prøve });
  const fuldt = gpu !== null && gpu / periode(loft) > HØJ_GRÆNSE.nedTravl ? ' (næsten fuldt)' : '';
  const tal = `${fps.toFixed(0)} billeder/s, loft ${loft}${gpu !== null ? `, grafikkortet ${gpu.toFixed(1)} ms${fuldt}` : ', grafikkortets tid kan ikke måles'}`;
  if (nu === 'normal') {
    måling = null; // én måling pr. anmodning
    if (svar === 'op') { prøve = true; sæt('hoej', `prøver Høj, målt i Normal: ${tal}`); }
    else globalThis.atomlabMåler?.(`Grafik: bliver i Normal (${tal})`);
  } else if (svar === 'bliv') {
    prøve = false;
    skriv(NØGLE_MÅLT, 'hoej');
    globalThis.atomlabMåler?.(`Grafik: Høj holder (${tal}), bliver i Høj`);
  } else if (svar === 'ned') {
    const iPrøve = prøve;
    prøve = false;
    skriv(NØGLE_MÅLT, `normal:${REGLER}`); // prøv ikke Høj igen (heller ikke næste gang siden åbnes) under disse regler
    const g = HØJ_GRÆNSE, mål = målLoft(loft);
    const grænse = Math.round(iPrøve ? g.prøveAndel * mål : Math.max(g.nedFps, g.nedAndel * mål));
    sæt('normal', `${iPrøve ? 'prøven holdt ikke' : 'for få billeder'}, under ${grænse} billeder/s: ${tal}`);
  }
}
// Grafikkortets tid måles kun, mens det bruges (en måling i Normal eller i Høj)
export const vilHaveGpu = () => autoTil && valg === 'auto' && ((nu === 'normal' && måling !== null) || nu === 'hoej');

// Til testene: hele tilstanden
export const grafikTilstand = () => ({ trin: nu, valg, målt: målt(), auto: autoTil, måler: måling !== null, prøve });
