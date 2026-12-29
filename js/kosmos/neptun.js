// Neptun (docs/plan-uranus-neptun.md). UN1: kloden og skelettet. UN3: vejret (høje skyer, "Neptun i 1989", Voyagers
// farver og pilene) og ringene med buerne. UN5: stederne og flybyen. Triton (december 2026): månen, banen og gejserne. Koden er fælles med Uranus (js/solsystem/isgigant.js).
// Tallene står i docs/fakta-solsystemet/del6-uranus-og-neptun.md og js/data/isgiganter.js.

import { lavIsgigant } from '../solsystem/isgigant.js';
import { SIDE, SIDER, STEDER, STED_STOP, TUR, TUR_SLUT, BANE_STOP, TRITON_STOP } from '../data/sider/neptun.js';

export default lavIsgigant({
  id: 'neptun',
  navn: 'Neptun',
  ikon: '🔵',
  undertitel: 'Den yderste planet',
  kort: 'neptun',
  kantFarve: [0.85, 0.95, 1.0],
  ringe: 'neptun',
  vejr: true,
  // Triton (js/data/maaner-neptun.js). Banen ses 30° over ækvator fra nord, så Neptun drejer mod uret og Triton med uret.
  måner: 'neptun',
  måneTræ: { titel: 'Tritons bane', undertitel: 'Månen, der går baglæns' },
  måneTekster: { oversigt: BANE_STOP, stop: { triton: TRITON_STOP.tekst }, nu: TRITON_STOP.nu },
  måneKamera: { vinkel: -20, højde: 30, nord: true, pile: true },
  // UN5: stederne, flybyen og "Infrarødt (som JWST)" (alle med ringe har den)
  steder: STEDER,
  stedTekster: STED_STOP,
  tur: { stop: TUR, slut: TUR_SLUT },
  tal: [
    ['Neptuns bredde', 'ca. 49.500 km'],
    ['Døgn', '16 t 7 min'],
    ['Vægt', 'ca. 17 Jorder'],
    ['Afstand til Solen', 'ca. 4,5 mia. km'],
  ],
  side: SIDE,
  sider: SIDER,
});
