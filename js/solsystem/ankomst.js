// Ankomsten til en klode (3D-reviewets forslag 4, docs/review-3d.md): Første gang man åbner kloden, kommer kameraet ind
// over natsiden med byernes lys, Solen bryder frem over randen, og så svinger det om på dagsiden og ender præcis, hvor
// kloden ellers åbner. Alt i billedet står rigtigt, kun kameraet flytter sig.
//
// Første gang = én gang pr. besøg (til siden hentes igen), uden gemte data. Et tryk eller en tast springer over. Går man
// et andet sted hen (træet eller et link direkte til fx Månen), sker den ikke. Med "reducer bevægelse" (ROLIG) heller ikke.
// Turen er en almindelig flyvning i rejse.js (med bane), så den kører også under pause.
//
// Jorden, Mars, Jupiter og Saturn har den. Sådan får en klode den: const ankomst = lavAnkomst({ ... }) efter lavRejse,
// rejse.opdater(ankomst.opdater(dt)) i hvert billede, ankomst.stop() i begyndelsen af klodens egen flyv() og i dens stop(),
// og ankomst.brugte(h) i klodens pointerdown, hvis et tryk kan vælge noget (trykket, der springer over, må ikke også vælge).

import * as THREE from 'three';
import { ROLIG, TEST_HURTIG } from '../scene3d.js';
import { skærTekstur } from '../kosmos/faelles.js';

const MIDT = new THREE.Vector3(); // klodens midte
const TID = 5; // sekunder
const VENT = 8; // så længe ventes der højst på klodens billeder
const set = new Set(); // de kloder, man er ankommet til i dette besøg

// id: klodens navn. rejse, verden og gruppe (fænomenets, skjult under rejseskiltet). radius: klodens, i systemets enheder.
// sol(): retningen mod Solen (systemets retninger). slut(): { retning, afstand }, hvor kameraet ender, hvis kloden selv
// stiller det (Jupiter), ellers der, hvor stilKamera har sat det. tæt: hvor tæt på natsiden (andel af slutafstanden). bort: hvornår
// kameraet begynder at trække sig væk (andel af tiden). skær: { sprite, størrelse }, Solens bløde glød, der får det
// skarpere skær (skærTekstur) under ankomsten, så den ikke ligner en flad skive, når Solen står op. min og max: hvor tæt på og langt væk man må zoome bagefter. klar(): er billederne, der ses fra natsiden, hentet?
export function lavAnkomst({ id, rejse, verden, gruppe, radius, sol, min, max, slut: ende = null, tæt = 0.5, bort = 0.4, skær = null, klar = () => true }) {
  // I testene (TEST_HURTIG) er den slået fra, så de andre tests kan bruge kloden med det samme (tests/jorden.mjs tænder den)
  let venter = !ROLIG && !set.has(id) && (!TEST_HURTIG || Boolean(globalThis.atomlabAnkomst));
  let kører = false;
  let ventet = 0;
  let gået = 0; // sekunder af turen
  let tryk = null; // trykket, der sprang ankomsten over
  let hold = null; // kun til tests og billeder: turen står stille på denne andel (0-1)

  // Kameraets vej: i planen gennem Solen og slutstedet, fra natsiden og den korteste vej om på dagsiden
  function lavBane(slutRetning, afstand) {
    const s = sol().clone().normalize();
    const t = slutRetning.clone().addScaledVector(s, -slutRetning.dot(s));
    if (t.lengthSq() < 1e-6) t.set(0, 1, 0).addScaledVector(s, -s.y);
    t.normalize();
    const D0 = Math.max(afstand * tæt, radius * 1.4); // tæt på: kloden fylder mere end billedet
    const rand = Math.asin(radius / D0); // så langt fra klodens midte ses randen
    const start = Math.PI - 0.6 * rand; // Solen er stadig gemt bag kloden
    const slut = Math.acos(THREE.MathUtils.clamp(slutRetning.dot(s), -1, 1));
    const glid = Math.min(0.9 * rand, 0.6 * (start - slut)); // så meget af vejen er det rolige glid, hvor Solen står op
    const { smoothstep, smootherstep } = THREE.MathUtils;
    return (e, kam, mål) => {
      const x = e >= 1 ? 1 : gået / TID; // andelen af tiden (rejsens e er blød i begge ender, og her er vi i fart fra start)
      // Et roligt glid hen over natsiden, til Solen er brudt frem (efter ca. en fjerdedel), og så svinget om på dagsiden
      const v = start - glid * x * (2 - x) - (start - slut - glid) * smootherstep(x, 0.3, 1);
      const D = D0 * (1 + 0.25 * (1 - smoothstep(x, 0, 0.45))) * (afstand / D0) ** smoothstep(x, bort, 1);
      kam.copy(s).multiplyScalar(Math.cos(v)).addScaledVector(t, Math.sin(v)).multiplyScalar(D);
      // Først kigger kameraet ud mod randen, hvor Solen kommer, og til sidst midt på kloden
      mål.copy(s).multiplyScalar(Math.sin(v)).addScaledVector(t, -Math.cos(v))
        .multiplyScalar(D * Math.tan(rand * 0.75) * (1 - smoothstep(x, 0.35, 0.95)));
    };
  }

  // Solens skær (til) og gløden, som den var før (fra)
  const glødFør = skær && { map: skær.sprite.material.map, størrelse: skær.sprite.scale.x };
  function sætSkær(til) {
    if (!skær) return;
    skær.sprite.material.map = til ? skærTekstur() : glødFør.map;
    skær.sprite.scale.setScalar(til ? skær.størrelse : glødFør.størrelse);
  }

  function begynd() {
    kører = true;
    set.add(id);
    sætSkær(true);
    const fra = verden.kamera.position.clone().sub(verden.styring.target);
    // (kameraet er sat langt væk og skulle zoome ind til målAfstand)
    const { retning, afstand } = ende?.() ?? { afstand: verden.målAfstand ?? fra.length(), retning: fra.normalize() };
    rejse.flyv({ fokus: () => MIDT, afstand, retning, min, max, tid: TID, bane: lavBane(retning, afstand), færdig: slut });
    addEventListener('pointerdown', springOver, true);
    addEventListener('keydown', tast, true);
  }
  function slut() {
    if (kører) sætSkær(false);
    venter = kører = false;
    removeEventListener('pointerdown', springOver, true);
    removeEventListener('keydown', tast, true);
  }
  function springOver(h) {
    if (!kører || !gruppe.visible) return; // (rejseskiltet dækker endnu)
    tryk = h;
    hold = null;
    rejse.hop();
  }
  function tast(h) {
    if (h.key === 'Tab' || ['Shift', 'Control', 'Alt', 'Meta'].includes(h.key) || h.ctrlKey || h.metaKey || h.altKey) return;
    // Tasten bruges kun til at springe over (mellemrum giver ikke også pause), medmindre den trykker på en knap
    if (!h.target.closest?.('button, a, input, summary')) { h.preventDefault(); h.stopImmediatePropagation(); }
    springOver(h);
  }

  return {
    // Kaldes i hvert billede og giver den tid, rejsen skal gå (0, mens billederne hentes, så kameraet venter på natsiden)
    opdater(dt) {
      if (venter) { venter = false; begynd(); }
      if (!kører) return dt;
      if (hold !== null) dt = hold * TID - gået;
      else if (gået === 0 && !(gruppe.visible && (klar() || ventet >= VENT))) {
        if (gruppe.visible) ventet += dt;
        return 0;
      }
      gået += dt;
      return dt;
    },
    stop: slut, // en anden flyvning begynder, eller kloden lukkes
    brugte: (h) => h === tryk, // blev trykket h brugt til at springe over?
    get venter() { return venter; }, // den begynder i næste billede
    get kører() { return kører; },
    get fremme() { return venter ? 0 : kører ? Math.min(1, gået / TID) : 1; }, // andelen af tiden (0-1)
    // Kun til tests og billeder
    test: { hold: (andel) => { hold = andel; }, glem: () => set.delete(id), set: () => set.has(id), klar: () => klar() },
  };
}
