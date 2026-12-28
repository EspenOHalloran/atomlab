// Skarpheden efter behov, mens man står på Mars (Småting · Ydelse, 29. november 2026). Målingen på Tab A11
// (docs/maalinger/tab-a11-2026-11-22.md, afsnit 7) viste lange striber med 15-18 billeder/s ved Gale og Hos Curiosity,
// mens "tegn" kun var ca. 1 ms: Det er grafikkortet, og landskabets shader dækker hele skærmen (1920 × 1200 punkter ved
// skarphed 1,5). Hvilken del der koster mest, vides ikke. Derfor prøver vagten selv:
// - Kun på touch og kun, mens man står (ikke under landingen). Ligger billedet under SKARP.ned af skærmens loft (dog
//   mindst SKARP.nedFps) i SKARP.tid sekunder, går skarpheden ned til SKARP.lav.
// - Så måles igen. Er billedet mindst SKARP.hjalp gange hurtigere, bliver den lave skarphed, til man letter. Ellers var
//   det ikke opløsningen, der kostede: Skarpheden går tilbage, og vagten prøver ikke igen, før siden lukkes.
// - Måleren (?maal) skriver begge tal, så næste måling på tabletten også viser, om opløsningen var årsagen.
// Ryk, en skjult fane og tiden lige efter nye shadere tæller ikke (som kvalitetstrinnet i scene3d.js).
// - Husket (11. december 2026, jeres måling på Tab A11 med striber på Europa, Enceladus og Titan, docs/maalinger/
//   grafiktrin-2026-12.md): Hjalp den lave skarphed ét sted, starter det næste sted af samme slags (fx månerne) med den
//   med det samme, også under flyvningen ned, i stedet for at hakke 3-10 s først. Det huskes i localStorage
//   (atomlabSkarphedLav), så tabletten heller ikke hakker næste gang siden åbnes. Tablet bliver aldrig tungere af det.
// Valgt af orkestratoren 2026-11-29, kan ændres af jer (tallene i SKARP).
import { LAV_KVALITET, skærmLoft, nyeShadere, sætSkarpLoft, skarphedNu } from '../scene3d.js';

export const SKARP = { lav: 1, ned: 0.6, nedFps: 45, hjalp: 1.2, tid: 2, ro: 1.5, ryk: 0.5 };
const AUTO = LAV_KVALITET && !new URLSearchParams(location.search).has('test');
let hjalpIkke = false; // opløsningen hjalp ikke i dette besøg af AtomLab: prøv ikke igen, før siden lukkes
// Stederne, hvor den lave skarphed hjalp (navnene, fx "Stå på månerne"), også fra tidligere besøg
const NØGLE = 'atomlabSkarphedLav';
const husket = new Set();
try { for (const n of JSON.parse(localStorage.getItem(NØGLE)) ?? []) husket.add(n); } catch { /* (intet gemt eller privat vindue) */ }
function husk(navn, til) {
  if (til) husket.add(navn); else husket.delete(navn);
  try { localStorage.setItem(NØGLE, JSON.stringify([...husket])); } catch { /* (privat vindue) */ }
}

// Næste skridt ud fra en måling: 'ned', 'behold', 'tilbage' eller null (ingen ændring). Ren funktion (til testene).
export function skarpSkift(tilstand, fps, loft, før = 0) {
  if (tilstand === 'måler') return fps < Math.max(SKARP.nedFps, SKARP.ned * loft) ? 'ned' : null;
  if (tilstand === 'prøver') return fps >= før * SKARP.hjalp ? 'behold' : 'tilbage';
  return null;
}

// navn: stedet i målerens linjer (før stod der altid "Stå på Mars", også på månerne, rettet 11. december 2026)
export function lavSkarphedVagt({ auto = AUTO, navn = 'Stå på Mars' } = {}) {
  // tilstand: 'måler' (alt er fint indtil videre), 'prøver' (lav skarphed, måler igen), 'lav' (den hjalp), 'slut'
  // (kan ikke gå lavere, eller den hjalp ikke) eller 'manuel' (måleruden har sat den)
  const v = { tilstand: 'måler', før: 0, efter: 0, tid: 0, billeder: 0, sidst: 0, fra: 0 };
  const melde = (t) => globalThis.atomlabMåler?.(`Skarphed (${navn}): ${t}`);
  function forud() {
    if (!husket.has(navn) || v.tilstand === 'manuel') return false; // (husket kan kun blive sat af målingen)
    sætSkarpLoft(SKARP.lav);
    v.tilstand = 'lav';
    return true;
  }
  function nulstilMåling(ro = 0) {
    v.tid = v.billeder = v.sidst = 0;
    v.fra = performance.now() + ro * 1000;
  }
  // fra: skarpheden nu (testene giver den, for de tegner altid med 0,5)
  function beslut(fps, loft = skærmLoft(), fra = skarphedNu()) {
    const skift = skarpSkift(v.tilstand, fps, loft, v.før);
    if (skift === 'ned') {
      if (hjalpIkke || fra <= SKARP.lav + 0.05) { v.tilstand = 'slut'; return; }
      v.før = fps;
      v.tilstand = 'prøver';
      sætSkarpLoft(SKARP.lav);
      melde(`skarphed ${fra.toFixed(2).replace('.', ',')} → ${SKARP.lav} (${fps.toFixed(0)} billeder/s, loft ${loft})`);
      nulstilMåling(SKARP.ro); // (lærredet får en ny størrelse: de første billeder tæller ikke)
    } else if (skift === 'behold') {
      v.efter = fps;
      v.tilstand = 'lav';
      husk(navn, true);
      melde(`skarphed ${SKARP.lav} hjalp (${v.før.toFixed(0)} → ${fps.toFixed(0)} billeder/s), bliver til man letter`);
    } else if (skift === 'tilbage') {
      v.efter = fps;
      v.tilstand = 'slut';
      hjalpIkke = true;
      sætSkarpLoft(null);
      melde(`skarphed ${SKARP.lav} hjalp ikke (${v.før.toFixed(0)} → ${fps.toFixed(0)} billeder/s), tilbage til fuld skarphed`);
    }
  }
  return {
    // Hvert billede, mens man står og ikke lander (real tid: det handler om grafikkortet, ikke Mars' ur)
    opdater() {
      if (!auto || (v.tilstand !== 'måler' && v.tilstand !== 'prøver')) return;
      const nu = performance.now();
      const dt = (nu - v.sidst) / 1000;
      const første = !v.sidst;
      v.sidst = nu;
      if (første || nu < v.fra || dt > SKARP.ryk || nyeShadere(nu)) { v.tid = v.billeder = 0; return; }
      v.tid += dt;
      v.billeder++;
      if (v.tid < SKARP.tid) return;
      const fps = v.billeder / v.tid;
      v.tid = v.billeder = 0;
      beslut(fps);
    },
    // Man er landet: målingen starter efter en kort pause. Hjalp den lave skarphed her før, bruges den med det samme.
    start() {
      if (forud()) return;
      if (v.tilstand === 'måler' || v.tilstand === 'prøver') nulstilMåling(SKARP.ro);
    },
    // Lige før landskabet ses (fx når flyvningen ned starter): den lave skarphed med det samme, hvis den hjalp her før
    forud,
    // Man bliver, men kameraet flytter sig (puslespillet på Europa, gåturen på Titan): Hjalp den lave skarphed, bliver den,
    // uden at lærredet skifter størrelse frem og tilbage. Ellers fuld skarphed og en ny måling, som når man letter.
    bliv() { if (!forud()) this.slip(); },
    // Måleruden (?maal): en fast skarphed (null = fuld skarphed og automatisk igen)
    manuel(x) {
      sætSkarpLoft(x);
      Object.assign(v, { tilstand: x == null ? 'måler' : 'manuel' });
      nulstilMåling(SKARP.ro);
    },
    // Man letter (eller forlader skærmen): fuld skarphed igen
    slip() {
      sætSkarpLoft(null);
      Object.assign(v, { tilstand: 'måler', før: 0, efter: 0 });
      nulstilMåling();
    },
    beslut, // (til testene)
    glemHjalpIkke: () => { hjalpIkke = false; }, // (til testene)
    glemHusket: () => husk(navn, false), // (til testene)
    test: () => ({ tilstand: v.tilstand, før: v.før, efter: v.efter, hjalpIkke, auto, husket: husket.has(navn) }),
  };
}
