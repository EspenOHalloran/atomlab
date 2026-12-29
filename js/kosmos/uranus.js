// Uranus (docs/plan-uranus-neptun.md). UN1: kloden og skelettet. UN2: årstiderne (skyderen "År" og kappen) og ringene. UN4: månerne. UN5: stederne og flybyen. Koden er fælles med Neptun (js/solsystem/isgigant.js).
// Tallene står i docs/fakta-solsystemet/del6-uranus-og-neptun.md og js/data/isgiganter.js.

import { lavIsgigant } from '../solsystem/isgigant.js';
import { SIDE, SIDER, MÅNE_STOP, SMÅ_STOP, MÅNE_NU, SMÅ_NU, STEDER, STED_STOP, TUR, TUR_SLUT } from '../data/sider/uranus.js';

// Der findes ingen lyseblå, rund emoji (🩵 er et hjerte), så ikonet er en lille tegnet kugle, der ligner 🔵 og 🟡. Den har
// størrelsen i sig selv, så den også virker med et ældre style.css. Ikoner sættes ind med innerHTML (js/faenomenskaerm.js).
const IKON = '<svg viewBox="0 0 24 24" width="1.18em" height="1.18em" style="display:block;margin:-0.09em 0" aria-hidden="true"><circle cx="12" cy="12" r="10.6" fill="#8fdce6"/><circle cx="12" cy="12" r="10.6" fill="none" stroke="#5fb4c6" stroke-width="1"/><ellipse cx="8.6" cy="7.4" rx="4" ry="2.7" transform="rotate(-35 8.6 7.4)" fill="#d9f8fa" opacity="0.75"/></svg>';

export default lavIsgigant({
  id: 'uranus',
  navn: 'Uranus',
  ikon: IKON,
  undertitel: 'Planeten, der ligger på siden',
  kort: 'uranus',
  kantFarve: [0.85, 0.95, 1.0],
  // UN2: skyderen "År" (1986, da Voyager 2 kom, til 2070, jeres svar 6), de mørke ringe og kappen over polerne
  år: { fra: 1986, til: 2100 }, // til 2100 som overblikket (JPL's tabel 1 er mindre præcis efter 2050)
  ringe: 'uranus',
  kapper: true,
  // UN4: de fem store måner og fire små (js/data/maaner-uranus.js)
  måner: 'uranus',
  måneTekster: { stop: MÅNE_STOP, små: SMÅ_STOP, nu: MÅNE_NU, småNu: SMÅ_NU },
  // UN5: stederne og flybyen
  steder: STEDER,
  stedTekster: STED_STOP,
  tur: { stop: TUR, slut: TUR_SLUT },
  tal: [
    ['Uranus\' bredde', 'ca. 51.000 km'],
    ['Døgn', '17 t 14 min'],
    ['Vægt', 'ca. 14,5 Jorder'],
    ['Afstand til Solen', 'ca. 2,9 mia. km'],
  ],
  side: SIDE,
  sider: SIDER,
});
