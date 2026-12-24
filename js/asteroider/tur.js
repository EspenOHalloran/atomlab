// Turen "Ind i asteroidebæltet" (docs/drejebog-asteroidebaeltet.md, afsnit 5 og 6, A4). Teksterne står i
// js/data/forloeb/asteroider.js, klodsen i js/forloeb.js. Her står det, der rører scenen. js/kosmos/asteroider.js giver et
// api med stederne, dykket, kloderne, sorteringen, samlingen, takten, slaget og lupen.
//
// Trin "dyk": ringen i bæltet og dykket ned til klippen (A2). Trin "saml": rammen med Månen står der fra starten, og kuglen
//   kommer ved siden af. Trin "huller": skinnen under scenen sorterer klipperne, og når Så kommer, kører takten roligt selv
//   (én omgang for Jupiter, de samme to mødesteder, og klippen slynges ud). Trin "vesta": man drejer Vesta, til sydpolen
//   vender mod kameraet (FANG grader), så glider kameraet selv til Rheasilvia, og slaget spilles med Så. Trin "ceres": et
//   tryk på pletten flyver ned i Occator, og lupen åbner med Så.
// Hvert trin er selvstændigt (start stiller hele scenen), så "‹" og prikkerne virker.

import { centrerVindue } from '../scene3d.js';
import { startForløb, stopForløb, starterSelv, kørerForløb, forløbFase, forløbVenter, forløbRørt, forløbVink, forløbTest } from '../forloeb.js';
import { tagVentForløb } from '../gaa.js';
import { lyd } from '../lyd.js';
import { ASTEROIDEBÆLTET as TUR } from '../data/forloeb/asteroider.js';

const FANG = 38; // grader: så tæt på sydpolen glider kameraet selv det sidste stykke (stilguiden B5)
const SLIP = 85; // skinnen: slippes ringen efter så mange procent, glider den selv i mål
const VENT = { dyk: 1.2, saml: 0.5, huller: 0.9, vesta: 0.3, ceres: 0.4 }; // s: billedet først (A6), så Så
const STORT_EFTER = 1.9; // s efter Så: rammen med Månen og kuglen vokser (trin 2)
const VIS_EFTER = { huller: 1.4, vesta: 0.3, ceres: 0.3 }; // s efter Så: takten, slaget og lupen

export function lavAsteroideTur(api) {
  const { dyk, kloder, tekst } = api;
  let stoppet = false;
  let trin = null;
  let vindueHøj = 0; // scenens højde sidst (linjen vokser, når Så kommer)
  let fremme = 0; // s, trinets handling har været gjort
  let iSå = 0, spillet = false; // s i fasen Så, og om takten, slaget eller lupen er sat i gang
  let vinkel0 = null, vinketTil = ''; // Vesta: vinklen til sydpolen, da man kom frem, og det vink, der står

  const kører = () => kørerForløb() === TUR.id;
  const fri = () => !dyk.flyver() && !kloder.påVej;
  const GJORT = {
    dyk: () => api.sted() === 'inde' && dyk.tilstand === 'inde',
    saml: () => api.samlet(),
    huller: () => api.sorter() >= 0.999,
    vesta: () => fri() && kloder.sted === 'rheasilvia',
    ceres: () => fri() && kloder.sted === 'occator',
  };

  // Skinnen (trin 3): en gul ring, der trækkes fra "Som de er nu" til "Efter banens størrelse"
  const skinne = document.createElement('div');
  skinne.className = 'ab-skinne';
  skinne.hidden = true;
  skinne.innerHTML = '<input type="range" min="0" max="100" step="1" value="0"><div><span></span><span></span></div>';
  const [skyder, ender] = skinne.children;
  skyder.setAttribute('aria-label', tekst.skinne.navn);
  ender.firstChild.textContent = tekst.skinne.fra;
  ender.lastChild.textContent = tekst.skinne.til;
  api.overlag().prepend(skinne);
  let trækkes = false;
  skyder.addEventListener('input', () => { trækkes = true; forløbRørt(); vink(''); api.sorterTil(Number(skyder.value) / 100); });
  skyder.addEventListener('change', () => {
    trækkes = false;
    if (Number(skyder.value) >= SLIP) api.sorterTil(1, true);
    else if (Number(skyder.value) > 5) vink(TUR.vink.skinne);
  });

  // Ringen om pletten (trin 5). Målet er større end ringen (60 px til hver side), så man kan ramme med en finger
  const plet = document.createElement('button');
  plet.type = 'button';
  plet.className = 'ab-dyk ab-plet';
  plet.hidden = true;
  plet.innerHTML = '<span class="ab-dyk-ring"></span><span class="ab-dyk-navn"></span>';
  plet.lastChild.textContent = tekst.pletRing;
  api.vindue.append(plet);
  plet.addEventListener('click', () => { forløbRørt(); lyd.klik(); api.gåTil('occator'); });
  // Ringen ved Vestas sydpol (kan ikke trykkes på: man drejer kloden)
  const syd = api.mærke(tekst.sydpolen, 'med-ring ab-sted ab-syd over');

  function vink(t) {
    if (t === vinketTil) return;
    vinketTil = t;
    forløbVink(t);
  }
  const forfra = (id) => {
    trin = id;
    fremme = iSå = 0;
    spillet = false;
    vinkel0 = null;
    vinketTil = '';
    api.rydEffekter();
    api.begræns(null);
  };

  const DEL = {
    trin: {
      dyk: {
        start: () => { forfra('dyk'); if (api.sted() !== 'asteroider' || api.sorter() || api.samler()) api.gåTil('asteroider'); },
        færdig: () => fremme > VENT.dyk,
        visMig: () => { forløbRørt(); api.gåTil('inde'); },
      },
      saml: {
        start: () => { forfra('saml'); api.gåTil('asteroider'); },
        knapper: [{ id: 'saml', tekst: tekst.samlTur, gør: () => { forløbRørt(); api.saml(); }, aktiv: () => !api.samler() && dyk.tilstand === 'ude' }],
        færdig: () => fremme > VENT.saml,
        visMig: () => { forløbRørt(); api.saml(); },
        mærke: 'Hele bæltet',
      },
      huller: {
        start: () => { forfra('huller'); skyder.value = 0; skinne.hidden = false; api.gåTil('hullerne'); }, // (skinnen først, så bæltet passes ind over den)
        færdig: () => fremme > VENT.huller,
        visMig: () => { forløbRørt(); api.sorterTil(1, true); },
        mærke: 'Hullerne',
      },
      vesta: {
        start: () => { forfra('vesta'); api.gåTil('vesta'); },
        færdig: () => fremme > VENT.vesta,
        visMig: () => { if (kloder.id === 'vesta' && fri()) api.gåTil('rheasilvia'); },
      },
      ceres: {
        start: () => { forfra('ceres'); api.begræns(26); api.gåTil('ceres'); },
        færdig: () => fremme > VENT.ceres,
        visMig: () => { if (kloder.id === 'ceres' && fri()) api.gåTil('occator'); },
        mærke: 'Saltvand',
      },
    },
    slutTekst: () => TUR.slutTekst,
    veje: [
      { tekst: 'Besøg Jupiter', primær: true, gør: () => api.vælgFænomen('jupiter') },
      { tekst: 'Leg frit', her: true, gør: () => efterVej() },
    ],
    layout: () => api.stilKamera(),
    slut: () => {
      trin = null;
      if (stoppet) return;
      api.begræns(null);
      api.rydEffekter();
    },
  };
  // En vej med gør lægger ikke siden om (js/forloeb.js), så scenen centreres her, når panelerne er tilbage
  const efterVej = () => requestAnimationFrame(() => { if (!stoppet) { centrerVindue(); api.stilKamera(); } });

  function start() {
    if (stoppet) return;
    api.tiden('spil');
    startForløb(TUR, DEL);
  }
  // Første gang man åbner Asteroidebæltet, fra "Din fremgang", listen, hjælpen eller ?forloeb=asteroidebaeltet#solsystem.
  // Et link fra en anden skærm viser det, linket lovede, og ikke turen
  if (tagVentForløb([TUR.id]) || (!api.fraLink && starterSelv(TUR))) requestAnimationFrame(start);

  return {
    kører,
    trin: () => (kører() ? trin : null),
    // rammen med Månen (trin 2) står der, før kuglen kommer
    visMånen: () => kører() && trin === 'saml',
    // ... og når "✓" er gledet væk, fylder den scenen (bæltet er tomt, og kuglen ved siden af Månen er svaret)
    stortKort: () => kører() && trin === 'saml' && iSå > STORT_EFTER,
    vedDyk() { if (kører()) forløbRørt(); },
    hvertBillede(dt) {
      const til = kører();
      const fase = til ? forløbFase() : null;
      const venter = til && forløbVenter();
      skinne.hidden = !(venter && trin === 'huller'); // (når hullerne er fremme, står skiltet ved ringen der, hvor skinnen var)
      if (!skinne.hidden && !trækkes) { const x = Math.round(api.sorter() * 100); if (Number(skyder.value) !== x) skyder.value = x; }
      // Pletten på Ceres: ringen står, når kloden er fremme, og pletten vender mod kameraet
      const visPlet = venter && trin === 'ceres' && kloder.id === 'ceres' && !kloder.sted && fri();
      api.stilVed(plet, 'cerealia', visPlet);
      // Vestas sydpol: ringen følger polen, og er den på den anden side, står den ved kanten
      const visSyd = venter && trin === 'vesta' && kloder.id === 'vesta' && !kloder.sted && fri();
      api.stilSyd(syd, visSyd);
      if (!til || !trin) return;
      if (fase === 'slut' && spillet) { spillet = false; api.rydEffekter(); } // (kortet "Det så du" står alene)
      // Linjen under scenen er vokset: Scenen måles igen, og så passer kameraet billedet ind
      const h = api.vindue.clientHeight;
      if (h !== vindueHøj) { vindueHøj = h; centrerVindue(); api.stilKamera(); }
      if (visSyd) {
        const v = kloder.sydVinkel();
        vinkel0 ??= v;
        if (v < FANG) { vink(''); lyd.klik(); api.gåTil('rheasilvia'); } else vink(v > vinkel0 + 14 ? TUR.vink.syd : '');
      }
      fremme = GJORT[trin]() ? fremme + dt : 0;
      if (fase === 'så') {
        iSå += dt;
        if (!spillet && fremme > 0 && iSå > (VIS_EFTER[trin] ?? Infinity)) {
          spillet = true;
          ({ huller: api.taktTur, vesta: api.slag, ceres: api.lupe })[trin]();
        }
      }
    },
    stop() {
      stoppet = true;
      if (kører()) stopForløb();
      skinne.remove();
      plet.remove();
    },
    test: { ...forløbTest(), start, trinNu: () => trin, fremme: () => fremme, spillet: () => spillet, sydVinkel: () => (kloder.id ? kloder.sydVinkel() : null), skinne: () => !skinne.hidden, plet: () => !plet.hidden, syd: () => !syd.hidden },
  };
}
