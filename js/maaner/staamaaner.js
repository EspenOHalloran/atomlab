// "Stå på månerne" i Solsystemet (spor Måner L1, docs/drejebog-maaner-landing.md afsnit 6, 10 og 16): Man står på isen
// i Conamara Chaos på Europa med Jupiter stor og stille på himlen mod vest. Landskabet og himlen er isverdenen
// (js/maaner/isverden.js), tallene og teksterne står i js/data/maaner/staamaaner.js. Står under Saturn ("Forsøg") som
// "Under isen" og "Land med Huygens" (drejebogens afsnit 18, svar 2).
//
// L1: Fænomenet åbner direkte på flagen (landingen fra kredsløb, turen og knapperne ved månerne kommer i L2). Man drejer
// hovedet ved at trække (man "tager fat i" landskabet, som Stå på Mars), kikkerten er hjulet eller to fingre (1-6
// gange), og klokken er Europas: ▶ lader dagen gå, ⏩ hurtigere, skyderen "Klokken på Europa" og knappen "Solen bag
// Jupiter", der stiller klokken lidt før formørkelsen og lader dagen gå.
// Lyset: gløden er slået fra, mens man står, og eksponeringen tilpasser sig lyset på isen (som Stå på Mars).

import * as THREE from 'three';
import { verden, ROLIG, drejHimmel } from '../scene3d.js';
import { hent, MAPPE } from '../solsystem/hent.js';
import { lavShadereFørst } from '../solsystem/shadere.js';
import { lavSkarphedVagt } from '../solsystem/skarphed.js';
import { lavHentebjælke } from '../hentning.js';
import { lavIsverden, ØJE } from './isverden.js';
import { STEDER, DØGN, TAL, SIDE, KNAP, TEKST, klokken, formørkelsenStarter, jupiterSet, højdeOgKompas } from '../data/maaner/staamaaner.js';

// Sekunder for et døgn på Europa, når dagen går (▶) og går hurtigt (⏩)
const DAG_TID = { spil: 600, hurtig: 100 };
const GANGE = (s) => Math.round((DØGN * 86400) / s / 100) * 100; // så mange gange hurtigere end i virkeligheden
const Y = new THREE.Vector3(0, 1, 0);
const ST = STEDER.europa;
const JUP = højdeOgKompas(jupiterSet(ST).retning); // Jupiters midte set fra stedet (højde og kompas, grader)
const JUP_R = THREE.MathUtils.radToDeg(jupiterSet(ST).halv); // Jupiters halve bredde (grader)

export default {
  id: 'staamaaner',
  navn: 'Stå på månerne',
  ikon: '🧍',
  undertitel: 'Stå på isen på Europa med Jupiter på himlen',
  kamera: { retning: [0, 0, 1], radius: 1, mål: [0, ØJE / 1000, 0], drej: false },
  tal: TAL,
  side: SIDE,
  tåger: false,
  lav(gruppe, ctx) {
    const { fase, opdaterKnapper, forklaring, tiden } = ctx;
    const kamera = verden.kamera;
    const orbit = verden.styring;
    let aktiv = true;
    let tempo = 'spil';
    let land = null; // isverdenen
    let data = null;
    let hentet = false;
    let shadere = null; // null, 'i gang' eller 'klar'
    let vist = false; // landskabet er vist (tæppet er tonet ud)
    let stillet = false; // kameraet står på jorden (efter skallens kameraflyvning)
    let kikkert = 1;
    const gemt = {};
    const bjælke = lavHentebjælke();
    bjælke.vent('Henter isen på Europa …', () => aktiv);
    const skarpVagt = lavSkarphedVagt(); // skarpheden efter behov på touch, mens man står (som Stå på Mars)

    // Tæppet: sort, til landskabet er klar (så man ikke ser det blive bygget), og toner så ud
    const tæppe = document.createElement('div');
    tæppe.className = 'maane-taeppe'; // til tests
    tæppe.style.cssText = 'position:fixed;pointer-events:none;background:#000;opacity:1;z-index:1';
    document.body.appendChild(tæppe);
    function dækHul() {
      const h = verden.hul;
      if (h) Object.assign(tæppe.style, { left: `${h.left}px`, top: `${h.top}px`, width: `${h.width}px`, height: `${h.height}px` });
    }
    dækHul();

    // Kortene lægges i grafikkortet ét pr. billede (som ved Mars, G1 trin 3)
    let lægKø = null;
    const læg = (teksturer, videre) => { lægKø = { teksturer, videre }; };
    function lægÉt() {
      const k = lægKø;
      if (k.teksturer.length) verden.renderer.initTexture(k.teksturer.shift());
      if (k.teksturer.length || lægKø !== k) return;
      lægKø = null;
      k.videre();
    }

    fetch(new URL(`maaner-landskab/${ST.json}`, MAPPE)).then((s) => s.json()).then((d) => {
      if (!aktiv) return;
      data = d;
      land = lavIsverden({ renderer: verden.renderer, data, hent, st: ST });
      land.gruppe.visible = false;
      gruppe.add(land.gruppe);
      land.tid = ST.klokke;
      lavShadereFørst(land.gruppe, () => aktiv, { hovedtråd: false });
      land.gåTil(() => { hentet = true; bjælke.færdig(); }, læg);
    }).catch(() => {});

    // Kameraet i landskabet: blik (kompas og vinkel over vandret, grader)
    const kamRet = new THREE.Vector3();
    function sætBlik(kompas, vinkel) {
      const a = THREE.MathUtils.degToRad(kompas), v = THREE.MathUtils.degToRad(vinkel);
      kamRet.set(Math.sin(a) * Math.cos(v), Math.sin(v), -Math.cos(a) * Math.cos(v));
      kamera.position.set(0, ØJE / 1000, 0);
      orbit.target.copy(kamera.position).addScaledVector(kamRet, 1e-4);
      kamera.lookAt(orbit.target);
    }
    // Blikket ved ankomsten: stedets blik, men drejet og løftet, så hele Jupiter står i hullet mellem panelerne med lidt
    // luft (ellers står Jupiter i kanten og under knapperne på en smal skærm, fx en tablet på højkant)
    function startBlik() {
      const hul = verden.hul ?? { width: innerWidth, height: innerHeight };
      const f = (kamera.view?.fullHeight ?? innerHeight) / 2 / Math.tan(THREE.MathUtils.degToRad(kamera.fov / 2)); // pixel pr. radian
      const halvB = THREE.MathUtils.radToDeg(Math.atan(hul.width / 2 / f));
      const halvH = THREE.MathUtils.radToDeg(Math.atan(hul.height / 2 / f));
      const pladsB = JUP_R + 1.5, pladsH = JUP_R + 2.5; // (knapperne foroven)
      const kompas = halvB <= pladsB ? JUP.kompas : THREE.MathUtils.clamp(ST.blik, JUP.kompas + pladsB - halvB, JUP.kompas - pladsB + halvB);
      return [kompas, Math.max(ST.vinkel, JUP.højde + pladsH - halvH)];
    }
    // Skallen stiller kameraet efter lav, så kameraet stilles på jorden i det første billede (som Betelgeuse)
    function stilPåJorden() {
      stillet = true;
      verden.målAfstand = null;
      Object.assign(gemt, {
        min: orbit.minDistance, max: orbit.maxDistance, zoom: orbit.enableZoom, drej: orbit.rotateSpeed, auto: orbit.autoRotate,
        nær: kamera.near, eksponering: verden.renderer.toneMappingExposure, glød: verden.glød?.enabled ?? true,
      });
      orbit.autoRotate = false;
      orbit.minDistance = orbit.maxDistance = 1e-4; // man drejer om et punkt lige foran øjnene (som at dreje hovedet)
      orbit.enableZoom = false;
      orbit.rotateSpeed = -0.35; // man "tager fat i" landskabet
      kamera.near = 0.0003; // 0,3 m (1 enhed = 1 km)
      kamera.zoom = 1;
      kamera.updateProjectionMatrix();
      if (verden.glød) verden.glød.enabled = false;
      sætBlik(...startBlik());
    }

    // Før landskabet vises: kortene i grafikkortet, shaderne og de første skygger, ét skridt pr. billede (som ved Mars)
    function forbered() {
      if (lægKø) { lægÉt(); return; }
      if (!hentet) return;
      if (!shadere) {
        shadere = 'i gang';
        lavShadereFørst(land.gruppe, () => aktiv, { færdig: () => { shadere = 'klar'; } });
        return;
      }
      if (shadere !== 'klar' || !land.forbered()) return;
      vist = true;
      land.gruppe.visible = true;
      tiden('pause'); // klokken står stille, når man ankommer (▶ lader dagen gå)
      fase(TEKST.sted(ST.navn), TEKST.stå);
      opdaterForklaring();
      lavKnapper();
      måleKontakter();
      skarpVagt.start();
      requestAnimationFrame(() => {
        tæppe.style.transition = `opacity ${ROLIG ? 0.01 : 0.8}s ease`;
        tæppe.style.opacity = '0';
      });
    }

    function opdaterForklaring() {
      forklaring(`<p>Klokken på Europa er delt i 24 lige store dele af et døgn, som varer 3,55 af vores døgn. ▶ lader dagen gå (ca. ${GANGE(DAG_TID.spil)} gange hurtigere end i virkeligheden).</p>`);
    }

    // Kikkerten: rul med musen eller knib med to fingre
    const fingre = new Map();
    let knibStart = null;
    function zoom(f) {
      kikkert = THREE.MathUtils.clamp(kikkert * f, 1, 6);
      kamera.zoom = kikkert;
      kamera.updateProjectionMatrix();
      orbit.rotateSpeed = -0.35 / kikkert;
    }
    const vedHjul = (h) => {
      if (!vist) return;
      h.preventDefault();
      zoom(Math.exp(-h.deltaY * 0.0015));
    };
    const knibAfstand = () => {
      const [a, b] = [...fingre.values()];
      return Math.max(10, Math.hypot(a.x - b.x, a.y - b.y));
    };
    const vedFingerNed = (h) => { fingre.set(h.pointerId, { x: h.clientX, y: h.clientY }); if (fingre.size === 2) knibStart = { d: knibAfstand(), z: kikkert }; };
    const vedFingerFlyt = (h) => {
      if (!fingre.has(h.pointerId)) return;
      fingre.set(h.pointerId, { x: h.clientX, y: h.clientY });
      if (vist && fingre.size === 2 && knibStart) zoom((knibStart.z * knibAfstand()) / knibStart.d / kikkert);
    };
    const vedFingerOp = (h) => { fingre.delete(h.pointerId); if (fingre.size < 2) knibStart = null; };
    const lærred = verden.renderer.domElement;
    lærred.addEventListener('wheel', vedHjul, { passive: false });
    lærred.addEventListener('pointerdown', vedFingerNed);
    addEventListener('pointermove', vedFingerFlyt);
    addEventListener('pointerup', vedFingerOp);
    addEventListener('pointercancel', vedFingerOp);

    // Knapperne: klokken i Styr-boksen og "Solen bag Jupiter" i bjælken
    const styring = [];
    let tidsSkyder = null;
    function solenBagJupiter() {
      if (!land) return;
      land.tid = formørkelsenStarter(ST) - 0.25; // ca. 3,8° før Solen rører Jupiter
      tidsSkyder?.sæt?.(land.tid);
      tiden('spil');
      fase(TEKST.sted(ST.navn), TEKST.formørkelse);
    }
    function lavKnapper() {
      tidsSkyder = { skyder: true, navn: KNAP.klokke, min: 0, max: 24, trin: 0.02, værdi: land.tid, vis: klokken, ændring: (t) => { land.tid = t; } };
      styring.splice(0, styring.length, tidsSkyder, { tekst: KNAP.formørkelse, handling: solenBagJupiter, deaktiv: () => !vist });
      opdaterKnapper();
    }
    // Kun med ?maal: kontakter i måleren, så en måling på tabletten kan skille delene ad
    function måleKontakter() {
      globalThis.atomlabMålerKontakter?.('Stå på månerne', [
        { navn: 'Isklumper og rimfrost', til: true, skift: (til) => land?.nærTest(til) },
        { navn: 'Skarphed 1,0', til: false, skift: (til) => skarpVagt.manuel(til ? 1 : null) },
      ]);
    }

    // Hvert billede (også under pause): kameraet på jorden, forberedelsen, himlen og stjernerne
    const qPol = new THREE.Quaternion();
    const qDrej = new THREE.Quaternion();
    const polRet = new THREE.Vector3();
    function hvertBillede() {
      if (!aktiv) return;
      if (!stillet) stilPåJorden();
      dækHul();
      if (!vist) { forbered(); return; }
      if (lægKø) lægÉt();
      skarpVagt.opdater();
      const eks = land.eksponering();
      verden.renderer.toneMappingExposure = eks;
      land.opdater(kamera, eks);
      // Stjernerne: himlens nordpol står over den nordlige horisont i en vinkel lig med bredden, og himlen drejer om den
      const b = THREE.MathUtils.degToRad(ST.bredde);
      polRet.set(0, Math.sin(b), -Math.cos(b));
      qPol.setFromUnitVectors(Y, polRet);
      qDrej.setFromAxisAngle(Y, -(land.tid / 24) * Math.PI * 2);
      drejHimmel(qPol.multiply(qDrej));
    }

    return {
      styring,
      hurtig: `ca. ${GANGE(DAG_TID.hurtig)} gange hurtigere end i virkeligheden`,
      tempo(t) { tempo = t; },
      altid: hvertBillede,
      // Kaldes kun, når tiden går: dagen går (et døgn på DAG_TID sekunder)
      opdater(dt) {
        if (!vist) return;
        land.tid += (dt * 24) / (tempo === 'hurtig' ? DAG_TID.hurtig : DAG_TID.spil);
        tidsSkyder?.sæt?.(land.tid);
      },
      stop() {
        aktiv = false;
        bjælke.fjern();
        tæppe.remove();
        skarpVagt.slip();
        globalThis.atomlabMålerKontakter?.('', null);
        lærred.removeEventListener('wheel', vedHjul);
        lærred.removeEventListener('pointerdown', vedFingerNed);
        removeEventListener('pointermove', vedFingerFlyt);
        removeEventListener('pointerup', vedFingerOp);
        removeEventListener('pointercancel', vedFingerOp);
        if (stillet) {
          Object.assign(orbit, { minDistance: gemt.min, maxDistance: gemt.max, enableZoom: gemt.zoom, rotateSpeed: gemt.drej, autoRotate: gemt.auto });
          kamera.near = gemt.nær;
          kamera.zoom = 1;
          kamera.updateProjectionMatrix();
          verden.renderer.toneMappingExposure = gemt.eksponering;
          if (verden.glød) verden.glød.enabled = gemt.glød;
        }
        drejHimmel(null);
        if (land) {
          land.frigiv();
          gruppe.remove(land.gruppe);
          land.stop();
        }
        fase(null);
        forklaring('');
      },
      // Kun til tests
      test: {
        vist: () => vist,
        stillet: () => stillet,
        land: () => (land && land.klar ? land.test() : null),
        kamera: () => {
          kamRet.copy(orbit.target).sub(kamera.position).normalize();
          return {
            højde: kamera.position.y * 1000, near: kamera.near, zoom: kamera.zoom, eksponering: verden.renderer.toneMappingExposure, glød: verden.glød?.enabled ?? null,
            kompas: (THREE.MathUtils.radToDeg(Math.atan2(kamRet.x, -kamRet.z)) + 360) % 360, vinkel: THREE.MathUtils.radToDeg(Math.asin(kamRet.y)),
          };
        },
        // Kig i en retning (kompas og vinkel over vandret, grader) og med kikkerten (1-6)
        kig: (kompas, vinkel, z = 1) => { sætBlik(kompas, vinkel); zoom(z / kikkert); },
        klokke: (t) => { if (land) { land.tid = t; tidsSkyder?.sæt?.(land.tid); } return land?.tid ?? null; },
        solenBagJupiter,
        formørkelse: () => formørkelsenStarter(ST),
      },
    };
  },
};
