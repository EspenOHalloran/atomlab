// Turen "Sommer til jul" i Årstiderne. Teksterne står i js/data/forloeb/aarstider.js, klodsen i js/forloeb.js. Her står det, der
// rører scenen. js/kosmos/aarstider.js giver et api med kortet, datoen, kameraet og lyset (sæt og gåTil).
//
// Trin "afstand": overblikket. Jorden kører fra april til 3. januar (KØR_S), og målebåndet (en blå streg fra Solen til
//   Jorden) viser afstanden. Tallene kommer på skiltene, når Jorden har været der. Alt det er skjult under gættet.
// Trin "akse": overblikket. En pil bliver stående, hvor Jorden har været, så man ser, at de alle peger samme vej.
// Trin "sommer" og "vinter": tæt på med lysbundtet. Målet (21. juni og 21. december) har en gul ring på skyderen.
// Trin "lige": tæt på uden bundt, og kortet viser begge lande. Både marts og september tæller.
// Trin "danmark": ned i haven (js/kosmos/staa-i-danmark-scene.js). Haven hentes, når trin "vinter" starter, så dykket ikke venter.
// Datoen er let at ramme: Står den stille i STILLE_S inden for NÆR dage af målet, glider Jorden selv det sidste stykke.
// Hvert trin er selvstændigt (start stiller hele scenen), så "‹" virker, og der kan komme et trin mere.

import { centrerVindue, ROLIG, verden } from '../scene3d.js';
import { startForløb, stopForløb, tegnForløb, starterSelv, kørerForløb, forløbFase, forløbVenter, forløbRørt, forløbVink, forløbTest } from '../forloeb.js';
import { tagVentForløb } from '../gaa.js';
import { ÅRSTIDER } from '../data/forloeb/aarstider.js';
import { dagIÅret, dagslængde, datoTekst } from '../data/solbane.js';

const MARTS = dagIÅret(3, 20), JUNI = dagIÅret(6, 21), SEPT = dagIÅret(9, 23), DEC = dagIÅret(12, 21), NYTÅR = dagIÅret(1, 3);
const START = dagIÅret(4, 1); // trin 1: Jorden starter her, så man først kommer til juni og så til december
const NÆR = 8; // dage: så tæt på målet tæller
const STILLE_S = 0.5; // sekunder, datoen står stille, før Jorden glider det sidste stykke
const KØR_S = 9; // sekunder, turen rundt i trin 1 tager
const VIS_S = 4; // sekunder, "Næste ›" (Vis mig) er om at trække
const VINTEREN = NYTÅR + 365; // trin 1 kører hen over nytår

export function lavÅrstiderForløb(api) {
  const { skyder, kort, haven } = api;
  let stoppet = false;
  let trin = null;
  let vindueHøj = 0; // scenens højde sidst (linjen vokser, når Så kommer)
  let stille = null; // sekunder, til den dato, man har trukket til, bliver læst (null: man har ikke trukket)
  let ramt = false; // målet er nået
  let visNede = false; // "Næste ›" blev trykket under dykket: Vis mig venter, til man står i haven
  let set = { fra: 0, til: 0 }; // de dage, Jorden har været på i trinet (trin 1 og 2)
  let længst = false, tættest = false; // trin 1: Jorden har været ved juni og ved nytår

  const kører = () => kørerForløb() === ÅRSTIDER.id;
  const forfra = (id, scene, vis, mål = []) => {
    trin = id;
    stille = null;
    visNede = false;
    ramt = længst = tættest = false;
    set = { fra: scene.dag, til: scene.dag };
    api.sæt(scene);
    kort.dataset.vis = vis;
    kort.querySelectorAll('.ak-mærker span').forEach((e) => e.classList.toggle('mål', mål.includes(Number(e.dataset.dag))));
    api.pile(id === 'akse');
    tegnAfstand();
  };
  // Afstanden er skjult, til man har gættet eller rørt scenen. Tallene ved juni og december kommer, når Jorden har været der
  function tegnAfstand() {
    const fremme = trin === 'afstand' && forløbFase() !== 'gæt' && kører();
    api.målebånd(fremme);
    api.afstande((n) => trin === 'afstand' && ((n === JUNI && længst) || (n === DEC && tættest)));
  }
  const kørRundt = () => {
    forløbRørt();
    set = { fra: api.dag(), til: api.dag() };
    // (hen over nytår: dagen tælles videre fra 365)
    if (ROLIG) { længst = tættest = true; api.gåTil(NYTÅR); } else api.gåTil(NYTÅR, { sek: KØR_S, frem: (VINTEREN - api.dag()) % 365 || 365, jævn: true });
  };
  const trækTil = (dag, sek = VIS_S) => { stille = null; ramt = true; api.gåTil(dag, { sek }); };

  // Man har sluppet datoen (den står stille): Er den tæt på målet, glider Jorden derhen. Ellers et vink
  function læsDato() {
    const d = api.dag();
    const ved = (mål) => Math.abs(d - mål) <= NÆR || (mål === DEC && d > DEC); // (helt ude i enden af skyderen tæller med)
    const mål = { sommer: [JUNI], vinter: [DEC], lige: [MARTS, SEPT], danmark: [DEC] }[trin]?.find(ved);
    if (mål) {
      forløbVink('');
      trækTil(mål, 0.6);
    } else if (trin === 'sommer') forløbVink(d > JUNI ? ÅRSTIDER.vink.forbi(datoTekst(JUNI)) : '');
    else if (trin === 'lige') forløbVink(dagslængde(55.68, d) > dagslængde(-33.87, d) ? ÅRSTIDER.vink.dk : ÅRSTIDER.vink.au);
  }

  const vis = ['.aarstid-kort'];
  const påPlads = () => ramt && !api.undervejs();
  const iHaven = () => haven.inde() && !haven.dykker();
  let varIHaven = false;
  const barnKnap = () => (haven.nær() ? 'Hele haven' : 'Tæt på barnet');
  const DEL = {
    trin: {
      afstand: {
        vis,
        start: () => forfra('afstand', { dag: START, tæt: false }, 'dato'),
        knapper: [{ id: 'rundt', tekst: 'Kør Jorden rundt', gør: kørRundt, aktiv: () => !api.undervejs() }],
        færdig: () => længst && tættest && !api.undervejs(),
        visMig: kørRundt,
      },
      akse: {
        vis,
        start: () => forfra('akse', { dag: 1, tæt: false }, 'dato'),
        færdig: () => set.til - set.fra >= 335 && !api.undervejs(),
        visMig: () => api.gåTil(365, { sek: 5, frem: 365 - api.dag(), jævn: true }),
        skilte: [
          { tekst: 'Vi hælder mod Solen', punkt: (p) => api.overKlode(JUNI, p) },
          { tekst: 'Vi hælder væk fra Solen', punkt: (p) => api.overKlode(DEC, p) },
        ],
      },
      sommer: {
        vis,
        start: () => forfra('sommer', { dag: MARTS, tæt: true, hold: true, sammenlign: false }, 'danmark', [JUNI]),
        færdig: () => påPlads() && api.lysFremme(),
        visMig: () => trækTil(JUNI),
      },
      vinter: {
        vis,
        start: () => { forfra('vinter', { dag: JUNI, tæt: true, hold: true }, 'danmark', [DEC]); haven.forbered(); },
        færdig: () => påPlads() && api.lysFremme(),
        visMig: () => trækTil(DEC),
      },
      lige: {
        vis,
        start: () => forfra('lige', { dag: DEC, tæt: true, bundt: false }, 'begge'),
        færdig: påPlads,
        visMig: () => trækTil(SEPT),
        skilte: [{ tekst: 'Grænsen mellem dag og nat', punkt: (p) => api.dagNatGrænse(p) }],
      },
      danmark: {
        vis,
        start: () => forfra('danmark', { dag: JUNI, tæt: true, bundt: false, have: true }, 'danmark', [DEC]),
        get knapper() { return [{ id: 'barn', tekst: barnKnap(), gør: () => haven.sætNær(!haven.nær()), aktiv: iHaven }]; },
        færdig: () => påPlads() && iHaven(),
        visMig: () => { if (iHaven()) trækTil(DEC); else visNede = true; },
      },
    },
    slutTekst: () => ÅRSTIDER.slutTekst,
    veje: [
      { tekst: 'Leg frit', primær: true, her: true, gør: () => efterVej() },
      { tekst: 'Se formørkelser', gør: () => api.vælgFænomen('formoerkelser') },
    ],
    layout: () => api.stilKamera(),
    slut: () => {
      trin = null;
      haven.biler(false);
      delete kort.dataset.vis;
      for (const e of kort.querySelectorAll('.mål')) e.classList.remove('mål');
      api.pile(false);
      if (!stoppet) api.laboratorium();
    },
  };
  // En vej med gør lægger ikke siden om (js/forloeb.js), så scenen centreres her, når panelerne er tilbage
  const efterVej = () => requestAnimationFrame(() => { if (!stoppet) { centrerVindue(); api.stilKamera(); } });

  function start() {
    if (stoppet) return;
    api.tiden('spil');
    startForløb(ÅRSTIDER, DEL);
  }
  // Første gang man åbner Årstiderne, fra "Din fremgang", listen, hjælpen eller ?forloeb=aarstider#solsystem. Startes, når
  // fænomenet er bygget færdigt. Et link fra en anden skærm viser det, linket lovede, og ikke turen
  if (tagVentForløb([ÅRSTIDER.id]) || (!api.fraLink && starterSelv(ÅRSTIDER))) requestAnimationFrame(start);

  return {
    kører,
    // Man trækker i datoen (kortets skyder)
    træk() {
      if (!kører() || !forløbVenter()) return;
      forløbRørt();
      ramt = false;
      stille = STILLE_S;
    },
    hvertBillede(dt) {
      if (!kører()) return;
      // Linjen under scenen er vokset: Scenen måles igen, og så passer kameraet billedet ind (kørKamera i aarstider.js)
      const h = verden.vindue?.clientHeight ?? 0;
      if (h !== vindueHøj) { vindueHøj = h; centrerVindue(); }
      if (stille != null && (stille -= dt) <= 0) { stille = null; læsDato(); }
      if (iHaven() !== varIHaven) { varIHaven = !varIHaven; tegnForløb(); } // (knappen "Tæt på barnet" kan bruges nu)
      haven.biler(trin === 'danmark' && påPlads());
      if (visNede && iHaven()) { visNede = false; trækTil(DEC); }
      if (trin === 'afstand' || trin === 'akse') {
        const d = api.dag();
        set.fra = Math.min(set.fra, d);
        set.til = Math.max(set.til, d);
        if (trin === 'afstand' && forløbFase() !== 'gæt') {
          if (d >= JUNI && d <= JUNI + 30) længst = true;
          if (d >= DEC || d <= NYTÅR + 4) tættest = true;
        }
        tegnAfstand();
      }
    },
    // Et tryk på barnet i haven: Knappen i linjen skal sige det modsatte nu (tegnForløb virker kun, før Så er kommet)
    nyeKnapper() {
      if (!kører()) return;
      tegnForløb();
      const knap = document.querySelector('#solsystem .forløb-linje [data-knap="barn"]');
      if (knap) knap.textContent = barnKnap();
    },
    stop() {
      stoppet = true;
      if (kører()) stopForløb();
    },
    test: { ...forløbTest(), start, ramt: () => ramt, vist: () => kort.dataset.vis ?? '', undervejs: api.undervejs, skyder: () => Number(skyder.value) },
  };
}
