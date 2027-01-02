// Solsystemet: Solen, Merkur, Venus, Jorden, Mars, Jupiter, Saturn, Uranus, Neptun, Pluto og Yderst ude i den rigtige størrelse (trin 1 i docs/plan-solsystemet.md og Mars M4).
// Skallen (listen, panelet, knapperne, pausen og underteksterne) er fælles med Kosmos (faenomenskaerm.js).

import { lavFænomenSkærm } from './faenomenskaerm.js';
import overblik from './kosmos/overblik.js';
import solen from './kosmos/solen.js';
import jordkloden from './kosmos/jordkloden.js';
import aarstider from './kosmos/aarstider.js';
import formoerkelser from './kosmos/formoerkelser.js';
import solstorm from './kosmos/solstorm.js';
import solensfremtid from './kosmos/solensfremtid.js';
import merkur from './kosmos/merkur.js';
import venus from './kosmos/venus.js';
import mars from './kosmos/mars.js';
import asteroider from './kosmos/asteroider.js'; // Asteroidebæltet (docs/drejebog-asteroidebaeltet.md, A1)
import jupiter from './kosmos/jupiter.js';
import saturn from './kosmos/saturn.js';
import underisen from './maaner/underisen.js'; // spor Måner (docs/drejebog-maaner.md): under Saturn
import landhuygens from './maaner/landhuygens.js'; // spor Måner (M5a): under Saturn
import staamaaner from './maaner/staamaaner.js'; // spor Måner (L1): under Saturn
import uranus from './kosmos/uranus.js';
import neptun from './kosmos/neptun.js';
import pluto from './kosmos/pluto.js';
import yderst from './kosmos/yderst.js'; // Kuiperbæltet og Voyager (docs/drejebog-ud-af-solsystemet.md, U1)

// Efter afstanden til Solen. Solen og Jorden har deres egne visninger (M4b), og under dem står de fænomener, der hører til.
// Overblikket (docs/drejebog-overblik.md) er den første klode og forsiden: Solsystemet starter dér, medmindre et link
// eller et forløb har valgt en planet.
const skærm = lavFænomenSkærm({
  skærm: 'solsystem',
  forside: 'overblik',
  styrLukket: true,
  liste: [
    overblik,
    { navn: 'Solen', ikon: '☀️', f: solen, under: [solstorm, solensfremtid] },
    merkur,
    venus,
    { navn: 'Jorden', ikon: '🌍', f: jordkloden, under: [aarstider, formoerkelser] },
    mars,
    asteroider,
    { navn: jupiter.navn, ikon: jupiter.ikon, f: jupiter, ture: ['staa-paa-maanerne'] }, // turen begynder på Europa, men fænomenet står under Saturn (eftersynet, fund 7)
    { navn: saturn.navn, ikon: saturn.ikon, f: saturn, under: [underisen, landhuygens, staamaaner] }, // "Under isen", "Land med Huygens" og "Stå på månerne" står under Saturn ("Forsøg"), så kloderne er de samme
    uranus,
    neptun,
    pluto,
    yderst,
  ],
});

export const FÆNOMENER = skærm.FÆNOMENER;
export const startSolsystem = skærm.start;
export const stopSolsystem = skærm.stop;
export const testAdgang = skærm.testAdgang;
export const { tilIntro, introFiler } = skærm; // introturens dør og dens billeder (js/introtur.js)

// Det gemte fra før 26. oktober 2026 (da fænomenerne lå i Kosmos) flyttes ved start i main.js (flytGemt i js/data/faenomener.js).
export const lavSolsystem = skærm.lav;

// De fælles navne, som skærmlisten (js/skaerme.js) bruger
export { lavSolsystem as lav, startSolsystem as start, stopSolsystem as stop };
