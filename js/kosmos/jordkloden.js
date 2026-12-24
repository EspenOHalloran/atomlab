// Jorden i Solsystemet (Mars M4b i docs/plan-mars.md): kloden og Månen i den rigtige størrelse og afstand, med lyset,
// som det er lige nu. Solens retning, Jordens drejning og Månens plads regnes ud fra tidspunktet (js/data/himmel.js).
// Kloden og Månen er de samme som i Årstiderne og Formørkelser (js/kosmos/jorden.js).
// Tal fra NSSDC's faktaark for Jorden og Månen (docs/fakta-solsystemet.md, del 4).
//
// 1 enhed = 1.000 km. Retningerne er ekliptikkens: y peger mod nord (vinkelret på Jordens bane), z mod forårspunktet
// (Solens længde 0°) og x mod Solens længde 90° (sommersolhverv). Jordaksen hælder mod +x (lavJorden).
// Hele systemet er én gruppe, som kameraets rejse (js/solsystem/rejse.js) flytter, så Månen kan stå i midten.

import * as THREE from 'three';
import { LAV_KVALITET, ROLIG, passerTil } from '../scene3d.js';
import { glød, skilt, skærTekstur } from './faelles.js';
import { lavJorden, lavMånen, overflade, billedAdresser } from './jorden.js';
import { introKører } from '../introflag.js';
import { lavRejse } from '../solsystem/rejse.js';
import { lavAnkomst } from '../solsystem/ankomst.js';
import { SIDE, SIDER } from '../data/sider/jorden.js';
import { dageSidenJ2000, hældningVed, solen, månen, stjernetid, månefase, faseNavn, solHøjde } from '../data/himmel.js';
import { startDato } from '../solsystem/dato.js';

const S = 1000; // km pr. enhed
const JORD_R = 6371; // km (NSSDC: middelradius 6.371,0 km)
const MÅNE_R = 1737.4; // km (NSSDC: middelradius 1.737,4 km)
const SOL_R = 695700; // km (NSSDC)
const OMDREJNING = (2 * Math.PI) / 86164.1; // Jordens drejning i forhold til stjernerne (radianer i sekundet, 23 t 56 min 4 s)
const DREJ = 0.06; // ⏩ på tidsknappen: radianer i sekundet (et døgn på ca. 1¾ minut, som Mars)
const HURTIG = DREJ / OMDREJNING; // så meget hurtigere går tiden (ca. 820 gange)
const KBH = { bredde: 55.68, længde: 12.57 }; // København
const RAD = Math.PI / 180;
const BANE_DAGE = 27.3217; // Månens omløbstid (NSSDC): banen tegnes en omgang omkring tidspunktet
const DANSK_TID = new Intl.DateTimeFormat('da-DK', { timeZone: 'Europe/Copenhagen', weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

// En retning ud fra længde og bredde i ekliptikken (grader)
function ekliptik(længde, bredde, ud = new THREE.Vector3()) {
  const l = længde * RAD, b = bredde * RAD;
  return ud.set(Math.cos(b) * Math.sin(l), Math.sin(b), Math.cos(b) * Math.cos(l));
}

let startRetning = [0.3, 0.3, 1]; // kameraets retning, når Jorden åbnes (sættes i lav, så Danmark og dagsiden ses)

export default {
  id: 'jorden',
  introFiler: () => billedAdresser(['dag', 'nat', 'skyer', 'højde', 'hav']),
  navn: 'Jorden',
  ikon: '🌍',
  tåger: false, // vores eget solsystem: sort himmel med stjerner
  undertitel: 'Vores klode og Månen, lige nu',
  træ: { rod: 'jorden', grupper: [{ navn: 'Måner', punkter: [{ id: 'månen', navn: 'Månen', undertitel: 'Jordens måne, lige nu' }] }] },
  get kamera() { return { retning: startRetning, radius: JORD_R / S, drej: false }; },
  tal: [
    ['Jordens bredde', 'ca. 12.740 km'],
    ['Et døgn', '24 timer'],
    ['Et år', 'ca. 365¼ døgn'],
    ['Aksen hælder', 'ca. 23,4°'],
  ],
  side: SIDE, // teksten i højre panel (js/data/sider/jorden.js)
  sider: SIDER,

  lav(gruppe, { opdaterKnapper, forklaring, overlag, verden }) {
    const { kamera } = verden;
    const orbit = verden.styring; // kameraets styring med mus og fingre
    const gammelt = { min: orbit.minDistance, max: orbit.maxDistance, nær: kamera.near, fjern: kamera.far };
    orbit.minDistance = 0.001; // rejsen holder selv afstanden (i systemets enheder)
    orbit.maxDistance = 1e5;
    kamera.near = 0.01;
    kamera.far = 20000;
    kamera.updateProjectionMatrix();

    let nu = startDato(); // tidspunktet, der vises (overblikkets dato, går ca. 820 gange hurtigere, når Jorden drejer)
    let d = dageSidenJ2000(new Date(nu));

    // ---------- Jorden, Månen og Månens bane ----------
    const system = new THREE.Group();
    gruppe.add(system);
    const jR = JORD_R / S, mR = MÅNE_R / S;
    const jorden = lavJorden(jR, { hældning: hældningVed(d) });
    const måneKlode = lavMånen(mR, { kort: !introKører() });
    system.add(jorden.klode, måneKlode.måne);
    // Danmark: en lille gul prik, der drejer med Jorden
    const danmark = glød(0xffd166, jR * 0.06);
    danmark.position.copy(overflade(KBH.bredde, KBH.længde, jR * 1.006));
    jorden.omdrejning.add(danmark);
    const måneNavn = skilt('Månen', '#cfe0ff', 1);
    system.add(måneNavn);
    const baneGeo = new THREE.BufferGeometry().setFromPoints(Array.from({ length: 241 }, () => new THREE.Vector3()));
    const bane = new THREE.Line(baneGeo, new THREE.LineBasicMaterial({ color: 0x8aa6d8, transparent: true, opacity: 0.25, depthWrite: false }));
    system.add(bane);
    let baneDag = null; // tidspunktet, banen er tegnet omkring
    function tegnBane() {
      baneDag = d;
      const p = baneGeo.attributes.position;
      const v = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) {
        const m = månen_(d + (i / (p.count - 1) - 0.5) * BANE_DAGE, v);
        p.setXYZ(i, m.x, m.y, m.z);
      }
      p.needsUpdate = true;
      baneGeo.computeBoundingSphere();
    }
    // Månens plads (systemets enheder) på dag d
    function månen_(dag, ud) {
      const m = månen(dag);
      return ekliptik(m.længde, m.bredde, ud).multiplyScalar(m.afstand / S);
    }

    // Solen: en lille, skarp prik langt væk i lysets retning
    const solKerne = glød(new THREE.Color(3, 2.85, 2.5), LAV_KVALITET ? 0.024 : 0.02);
    const solGlød = glød(0xffe2b0, 0.5, 0.8);
    solGlød.material.map = skærTekstur();
    for (const s of [solKerne, solGlød]) {
      s.material.sizeAttenuation = false;
      s.renderOrder = -1;
      gruppe.add(s);
    }

    // ---------- Tidspunktet: Solen, Jordens drejning og Månen ----------
    const solRetning = new THREE.Vector3();
    const månePos = new THREE.Vector3();
    function stil() {
      d = dageSidenJ2000(new Date(nu));
      const s = solen(d);
      ekliptik(s.længde, 0, solRetning);
      // Greenwich står stjernetiden mod øst for forårspunktet (+z). Længde 0° på kuglen peger mod +x, 90° øst mod -z.
      jorden.omdrejning.rotation.y = (stjernetid(d) - 90) * RAD;
      månen_(d, månePos);
      måneKlode.måne.position.copy(månePos);
      if (baneDag === null || Math.abs(d - baneDag) > 0.5) tegnBane();
    }
    stil();
    // Kameraet starter, så man ser Danmark og lidt af dagsiden
    {
      jorden.klode.updateMatrixWorld(true);
      const dk = danmark.getWorldPosition(new THREE.Vector3()).normalize();
      const r = dk.multiplyScalar(1.2).add(solRetning).normalize();
      startRetning = [r.x, r.y + 0.15, r.z];
    }

    // ---------- Kameraets rejse ----------
    const rejse = lavRejse({ system, verden, nær: 0.01 }); // nær: systemet skaleres aldrig (Jorden og Månen er store nok)
    rejse.grænser(jR * 1.08, 450);
    // Første gang kommer kameraet ind over natsiden. Den venter på kortet, byernes lys og skyerne.
    const kort = jorden.materiale.uniforms;
    const ankomst = lavAnkomst({
      id: 'jorden', rejse, verden, gruppe, radius: jR, sol: () => solRetning, min: jR * 1.08, max: 450,
      klar: () => kort.synlig.value > 0 && kort.harNat.value > 0 && kort.harSkyer.value > 0,
    });
    const nul = new THREE.Vector3();
    function passer(radius) {
      passerTil(10);
      const f = (verden.målAfstand ?? 40) / 10;
      verden.målAfstand = null;
      return radius * f;
    }
    let ved = 'jorden';
    function flyv(til) {
      ankomst.stop();
      ved = til;
      if (til !== 'månen') ditLys = false; // "Lys på hele Månen" slås fra, når man forlader Månen
      else måneKlode.skarp(); // skarpere højder (4k på pc), nu man skal se Månen tæt på
      lavKnapper();
      if (til === 'månen') {
        const tilJorden = månePos.clone().normalize().negate();
        const retning = solRetning.clone().add(tilJorden).add(new THREE.Vector3(0, 0.35, 0)).normalize();
        rejse.flyv({ fokus: () => månePos, afstand: passer(mR * 1.1), retning, min: mR * 1.15, max: 450 });
      } else {
        const retning = kamera.position.clone().sub(orbit.target).normalize(); // samme retning som nu
        rejse.flyv({ fokus: () => nul, afstand: passer(jR * 1.02), retning, min: jR * 1.08, max: 450 });
      }
      vis();
    }

    // ---------- Knapperne og teksten ----------
    let drejer = false; // ⏩ på tidsknappen: tiden går ca. 820 gange hurtigere
    const styring = [];
    // "Lys på hele Månen" (kun ved Månen): lyset kommer fra kameraets side, så man kan se den side, man kigger på,
    // også bagsiden, når den er i mørke. Det glider over på ca. 0,4 s (dit: 0-1).
    let ditLys = false, dit = 0;
    function lavKnapper() {
      styring.length = 0;
      if (ved === 'månen') styring.push({ tekst: 'Lys på hele Månen', til: ditLys, skift: (til) => { ditLys = til; vis(); } });
      opdaterKnapper();
    }
    // "Lige nu" i panelet: hvor hurtigt tiden går (ved Månen står Månens egen side)
    function vis() {
      if (ved === 'månen') {
        forklaring(ditLys
          ? '<p><b>Lige nu:</b> Lyset kommer fra dig, så du kan se hele Månen. I virkeligheden er den halvdel, der vender væk fra Solen, altid i mørke.</p>'
          : '');
        return;
      }
      forklaring(drejer
        ? '<p><b>Lige nu:</b> Tiden går ca. 800 gange hurtigere. Danmark (den gule prik) kommer ind i dagen om morgenen og ud i natten om aftenen.</p>'
        : '<p><b>Lige nu:</b> Den lyse side har dag, og den mørke side har nat. Om natten kan du se lyset fra byerne. Uret nederst viser tiden i Danmark.</p>');
    }
    vis();
    lavKnapper();

    // Uret nederst i 3D-billedet (skrives kun om, når teksten ændrer sig)
    const ur = document.createElement('div');
    ur.className = 'kosmos-graf jord-ur';
    const linje1 = document.createElement('span');
    const linje2 = document.createElement('span');
    ur.append(linje1, linje2);
    overlag().append(ur);
    function skrivUr() {
      const oppe = solHøjde(d, KBH.bredde, KBH.længde) > -0.833; // Solens øverste kant over horisonten (med lysbrydning)
      const fase = månefase(d);
      const afstand = Math.round(månen(d).afstand / 100) * 100;
      const t1 = `Danmark: ${DANSK_TID.format(new Date(nu))}. Solen er ${oppe ? 'oppe' : 'nede'}.`;
      const t2 = `Månen: ${faseNavn(fase)}, ${Math.round(fase.belyst * 100)} % belyst, ${afstand.toLocaleString('da-DK')} km væk.`;
      if (linje1.textContent !== t1) linje1.textContent = t1;
      if (linje2.textContent !== t2) linje2.textContent = t2;
    }
    skrivUr();
    let urTid = 0;

    // ---------- Hvert billede: kameraet, lys og skygger ----------
    const hjælp = new THREE.Vector3();
    const solPos = new THREE.Vector3();
    const månePosV = new THREE.Vector3();
    const jordPosV = new THREE.Vector3();
    const kamOp = new THREE.Vector3(), kamHøjre = new THREE.Vector3(), ditPos = new THREE.Vector3();
    function hvertBillede(dt) {
      for (const s of [solKerne, solGlød]) s.position.copy(kamera.position).addScaledVector(solRetning, 600);
      danmark.material.opacity = THREE.MathUtils.smoothstep(ankomst.fremme, 0.75, 1); // den gule prik kommer til sidst
      // Solen står i den rigtige afstand (ca. 150 mio. km), så skyggerne har den rigtige størrelse
      solPos.copy(solRetning).multiplyScalar(solen(d).afstand / S);
      system.localToWorld(solPos);
      måneKlode.måne.getWorldPosition(månePosV);
      jorden.klode.getWorldPosition(jordPosV);
      jorden.sætLys(solPos, SOL_R / S, månePosV, mR);
      måneKlode.sætLys(solPos, SOL_R / S, jordPosV, jR);
      måneKlode.vend(jordPosV);
      // "Lys på hele Månen": lyset kommer fra kameraet, ca. 27° skråt oppefra til venstre, så kratrene stadig har skygger
      dit = ROLIG ? Number(ditLys) : THREE.MathUtils.clamp(dit + (ditLys ? 1 : -1) * dt / 0.4, 0, 1);
      if (dit > 0) {
        kamHøjre.setFromMatrixColumn(kamera.matrixWorld, 0);
        kamOp.setFromMatrixColumn(kamera.matrixWorld, 1);
        ditPos.copy(kamera.position).sub(månePosV).normalize().addScaledVector(kamOp, 0.45).addScaledVector(kamHøjre, -0.25)
          .normalize().multiplyScalar(1e4).add(månePosV);
      }
      måneKlode.sætDitLys(ditPos, THREE.MathUtils.smoothstep(dit, 0, 1));
      // Navnet ses kun, når Månen er lille på skærmen. Banen forsvinder tæt på Månen (den skærer gennem den).
      const afstand = månePosV.distanceTo(kamera.position);
      måneNavn.visible = mR / afstand < 0.03;
      const str = afstand * 0.018;
      måneNavn.scale.set((måneNavn.scale.x / måneNavn.scale.y) * str, str, 1);
      måneNavn.position.copy(månePos).add(hjælp.set(0, mR + str * 0.8, 0));
      bane.material.opacity = 0.25 * THREE.MathUtils.smoothstep(afstand, 20, 80);
    }
    function hvertBilledeMedRejse(dt) {
      rejse.opdater(ankomst.opdater(dt));
      hvertBillede(dt);
    }
    verden.opdateringer.add(hvertBilledeMedRejse);

    // Introturens dør (js/introtur.js): Kameraet hænger bag Jorden på natsiden, og Solen bryder frem over kanten. Tidspunktet er fast
    // (juleaften 2026 kl. 23 UTC), så Danmark og Europas byer ligger i mørket midt i billedet.
    // afstand: jordradier fra midten. sol: Solens højde over kanten i grader ved start og slut. side: hvor langt til højre den står.
    const intro = ({ sek = 8, afstand = 1.9, sol = [-3, 3.5], side = 9, op = 6, dag = false }) => {
      ankomst.stop();
      nu = Date.UTC(2026, 11, 24, 23, 0);
      stil();
      for (const o of [danmark, måneNavn, bane, måneKlode.måne]) o.visible = false;
      ur.hidden = true;
      const n = new THREE.Vector3(0, 1, 0).addScaledVector(solRetning, -solRetning.y).normalize(); // op på skærmen
      const h = new THREE.Vector3().crossVectors(solRetning, n); // til højre på skærmen
      const kant = Math.asin(1 / afstand);
      const klar = () => kort.synlig.value > 0.99 && kort.harNat.value > 0 && kort.harSkyer.value > 0;
      return {
        kunSynligt: true,
        klar: () => new Promise((r) => { const se = () => (klar() || !gruppe.parent ? r() : requestAnimationFrame(se)); se(); }),
        opdater(dt, t) {
          for (const o of [måneNavn, bane]) o.visible = false;
          const u = t / sek, e = u < 1 ? u * u * (3 - 2 * u) * 0.5 + u * 0.5 : 1 + (u - 1) * 0.5;
          const b = kant + (sol[0] + (sol[1] - sol[0]) * e) * RAD; // vinklen mellem Jordens midte og Solen
          kamera.up.copy(n);
          kamera.position.copy(solRetning).multiplyScalar(-Math.cos(b)).addScaledVector(n, Math.sin(b)).multiplyScalar(jR * afstand);
          // Blikket: under Solen og til venstre for den, så kanten går hen over billedet
          hjælp.copy(solRetning).addScaledVector(n, -Math.tan(op * RAD)).addScaledVector(h, -Math.tan(side * RAD)).normalize();
          orbit.target.copy(kamera.position).addScaledVector(hjælp, jR);
          if (dag && u > 1) drejTilDag((t - sek) / 11, b);
        },
      };
      // Efter hele turen: kameraet glider over Nordpolen til dagsiden, så Jorden er hel og lys bag "Hvor vil du hen?"
      function drejTilDag(v, b) {
        const f = THREE.MathUtils.smootherstep(Math.min(1, v), 0, 1);
        if (f <= 0) return;
        const fra = orbit.target.clone().sub(kamera.position).normalize();
        const w = b + (Math.PI * 0.86 - b) * f; // vinklen fra den mørke side og over polen
        const D = afstand + (4.6 * Math.max(1, innerHeight / innerWidth) - afstand) * f;
        kamera.position.copy(solRetning).multiplyScalar(-Math.cos(w)).addScaledVector(n, Math.sin(w)).multiplyScalar(jR * D);
        const til = kamera.position.clone().negate().normalize();
        // (op på skærmen følger vejen over polen, så Jorden ikke vender sig)
        kamera.up.copy(n).multiplyScalar(Math.cos(w)).addScaledVector(solRetning, Math.sin(w)).normalize();
        orbit.target.copy(kamera.position).addScaledVector(fra.lerp(til, Math.min(1, f * 1.6)).normalize(), jR);
      }
    };

    return {
      styring,
      intro,
      gåTil: (id) => flyv(id), // træet i listen (js/faenomenskaerm.js): 'jorden' eller 'månen'
      sted: () => ved,
      hurtig: 'tiden går ca. 800 gange hurtigere',
      tempo: (t) => { drejer = t === 'hurtig'; vis(); },
      opdater(dt) {
        nu += dt * 1000 * (drejer ? HURTIG : 1);
        stil();
        urTid += dt;
        if (urTid > 0.25) {
          urTid = 0;
          skrivUr();
        }
      },
      stop() {
        verden.opdateringer.delete(hvertBilledeMedRejse);
        ankomst.stop();
        rejse.stop();
        baneGeo.dispose();
        bane.material.dispose();
        orbit.minDistance = gammelt.min;
        orbit.maxDistance = gammelt.max;
        kamera.near = gammelt.nær;
        kamera.far = gammelt.fjern;
        kamera.updateProjectionMatrix();
      },
      // Kun til tests
      test: {
        tid: () => nu,
        sætTid(ms) { nu = ms; stil(); skrivUr(); },
        ved: () => ved,
        ditLys: () => ({ til: ditLys, styrke: dit, højde: måneKlode.højdeBredde() }),
        flyver: () => rejse.flyver,
        hop: () => rejse.hop(),
        ankomst: () => ankomst,
        ur: () => [linje1.textContent, linje2.textContent],
        // Punktet, hvor Solen står lige over hovedet, regnet ud fra 3D-billedet (kuglens egne retninger)
        solUnder() {
          jorden.klode.updateMatrixWorld(true);
          const q = jorden.omdrejning.getWorldQuaternion(new THREE.Quaternion()).invert();
          const v = solRetning.clone().applyQuaternion(system.getWorldQuaternion(new THREE.Quaternion())).applyQuaternion(q);
          return { bredde: Math.asin(v.y) / RAD, længde: Math.atan2(-v.z, v.x) / RAD };
        },
        // Nordpolens retning, Månens afstand fra Jordens midte og radius (km)
        nordpol: () => new THREE.Vector3(0, 1, 0).applyQuaternion(jorden.hældning.getWorldQuaternion(new THREE.Quaternion())).toArray(),
        måne: () => ({ afstand: månePos.length() * S, radius: MÅNE_R, jord: JORD_R, solRetning: solRetning.toArray(), måneRetning: månePos.clone().normalize().toArray() }),
        drejning: () => jorden.omdrejning.rotation.y,
      },
    };
  },
};
