// Vesta (og senere Ceres) i asteroidebæltet (docs/drejebog-asteroidebaeltet.md, byggetrin A3b): flyvningen langs Dawns
// rigtige vej, kloden med Dawns højder og kort, og stederne på den.
//
// - Kloden står i dykkets flydende midte (dyk.js): Klodens gruppe har 1 enhed = 1 km og skaleres med k / AU_KM, så bæltets
//   prikker, Solen, Mars og Jupiter er himlen af sig selv.
// - Klodens plads er Horizons' på den dag, Dawn gik i bane (MØDER). Keplers bane fra 2026 rammer 4 mio. km forkert i 2011.
//   På vej derhen glider prikken fra Keplers plads til Horizons'.
// - Flyvningen (vejTilKlode): 1) datoen spoler tilbage til Dawns start, og kameraet ser hele vejen skråt oppefra, 2) Dawn
//   flyver langs sin vej forbi Mars, mens kameraet zoomer ind mod kloden, og 3) det sidste stykke ned.
// - Et sted (vejTilSted): Kloden drejes, til Solen står lavt over stedet, hele systemet drejes, så "op" er væk fra jorden,
//   og kameraet flyver uden om kloden (højden over midten går aldrig under jordens). Tiden står stille ved et sted.
// - Kortene har deres egen ejer og frigives, når man forlader kloden (ryd).

import * as THREE from 'three';
import { LAV_KVALITET, TEST_HURTIG } from '../scene3d.js';
import { glød } from '../kosmos/faelles.js';
import { hent } from '../solsystem/hent.js';
import { frigivBilleder } from '../hentning.js';
import { lavKlippeplanet } from '../solsystem/klippeplanet.js';
import { lavShadereFørst } from '../solsystem/shadere.js';
import { tilProgram } from '../data/planeter.js';
import { AU_KM } from '../data/asteroider/klipper.js';
import { kendtPlads, dagFraEpoke } from '../data/asteroider/baner.js';
import { KLODER, STEDER, MØDER, DAWN_START, dawnPlads, dawnPunkt, meridian, pol, knude } from '../data/asteroider/kloder.js';
import { blødKurve, drejMod } from './dyk.js';

const GRAD = Math.PI / 180;
const klem = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const glat = (t) => t * t * (3 - 2 * t);
const Y = new THREE.Vector3(0, 1, 0), ID = new THREE.Quaternion();
const EJER = 'asteroider-klode'; // billedernes ejer
const MARGEN_KM = 2.5; // kameraet er mindst så højt over jorden
const T2 = 4.5, T3 = 3; // s: Dawns vej, og det sidste stykke ned
const W_VEJ = 0.35; // AU: afstanden, når Dawn er fremme

// tone: kortets gråtoner ganges med den (Vesta er en af de lyseste asteroider). omgang: s pr. omgang. fra: Dawns start
// net: de skarpere kort (lokalt i klippeplanet.js) over sydpolen (syd) og stederne, med kanten i km
const VALG = {
  vesta: { tone: [0.74, 0.7, 0.64], omgang: 30, fra: DAWN_START, net: [{ fil: 'syd', pol: true, kant: 14 }, { fil: 'snemand', kant: 12 }] },
};
// Skyggekortene (klippeskygge.js) og nettenes punkter
const SKYGGE = TEST_HURTIG ? { grov: { hele: [256, 128], lokal: 128 }, skarp: { hele: [512, 256], lokal: 256 }, skridt: 32 }
  : LAV_KVALITET ? { grov: { hele: [512, 256], lokal: 256 }, skarp: { hele: [1024, 512], lokal: 1024 }, skridt: 32 }
    : { grov: { hele: [1024, 512], lokal: 512 }, skarp: { hele: [2048, 1024], lokal: 1536 }, skridt: 48 };
SKYGGE.fyld = 0.6; // lyset fra jorden omkring i skyggerne (Vesta er lys), så de er mørke, men ikke kulsorte
const NET = TEST_HURTIG ? 64 : LAV_KVALITET ? 160 : 320;
// Stederne: kameraets afstand (km) og højde over jorden (grader), Solens højde og kameraets retning i forhold til Solen.
// ned: så mange km under stedet ser kameraet. morgen: Solen i øst (ellers i vest). Snemanden ses fra vestsydvest, så den står
// op med Marcia nederst og Minucia som hoved
const BLIKKE = {
  rheasilvia: { afstand: 700, højde: 52, sol: 18, side: 100 },
  toppen: { afstand: 225, højde: 14, sol: 13, side: 102, ned: 18 },
  snemanden: { afstand: 330, højde: 66, sol: 27, side: -98, morgen: true },
};
export const ER_KLODE = (id) => id in VALG;
export const klodeFor = (id) => (id in VALG ? id : id in BLIKKE ? STEDER[id].klode : null);

// passer(au): afstanden, hvor en kreds med radius au (i Jordens baneplan) kan være i billedet
export function lavKloder({ verden, system, gruppe, vindue, tekst, dyk, passer }) {
  let id = null; // kloden, man er ved
  let sted = null; // stedet på den, eller null (hele kloden)
  let næste = null; // stedet, man flyver videre til, når man er fremme ved kloden
  let k = null; // { klode, hæld, omdrejning, V (AU), S (mod Solen), akse, M0 }
  let fase = 0; // grader, kloden har drejet, siden Dawn kom
  let dato = 0; // datoen under flyvningen (ms)
  let påVej = false; // Dawns vej vises
  const hent2 = { kort: false, højde: false, net: 0 };
  const rod = new THREE.Group(); // 1 enhed = 1 km
  rod.visible = false;
  gruppe.add(rod);

  // ---------- Dawns vej (AU, i system) og Dawn ----------
  const HALE = 260;
  const vejGeo = new THREE.BufferGeometry();
  vejGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(HALE * 3), 3));
  const vejMat = new THREE.LineBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0, depthWrite: false });
  const vejLinje = new THREE.Line(vejGeo, vejMat);
  vejLinje.frustumCulled = false;
  system.add(vejLinje);
  const dawn = glød(0x9fd8ff, 1, 0), dawnKerne = glød(0xffffff, 1, 0), prik = glød(0xfff0dc, 1, 0);
  gruppe.add(dawn, dawnKerne, prik);
  const dawnAU = new THREE.Vector3(), prikAU = new THREE.Vector3(), h = new THREE.Vector3(), h2 = new THREE.Vector3();
  const skilt = document.createElement('div');
  skilt.className = 'ab-afstand ab-dawn';
  skilt.hidden = true;
  skilt.innerHTML = '<span></span> <span></span>';
  skilt.firstChild.textContent = tekst.dawn;
  vindue.append(skilt);
  // Vejen fra Dawns start til datoen (så mange punkter, der er nået, og Dawn selv til sidst)
  function tegnVej(fra, ms) {
    const a = vejGeo.attributes.position.array, i0 = Math.max(0, Math.ceil((fra - DAWN_START) / 864e6)), i1 = Math.floor((ms - DAWN_START) / 864e6);
    let n = 0;
    for (let i = i0; i <= i1 && n < HALE - 1; i++) a.set(tilProgram(dawnPunkt(i)), 3 * n++);
    a.set(dawnAU.toArray(), 3 * n++);
    vejGeo.attributes.position.needsUpdate = true;
    vejGeo.setDrawRange(0, n);
  }

  // Klodens plads på datoen (AU): fra Keplers plads ved Dawns start til Horizons' plads, da Dawn kom frem
  function klodePlads(ms) {
    const slut = MØDER[id].dato, e = glat(klem((ms - VALG[id].fra) / (slut - VALG[id].fra)));
    h.set(...tilProgram(kendtPlads(id, dagFraEpoke(ms))));
    h2.set(...tilProgram(kendtPlads(id, dagFraEpoke(slut))));
    return prikAU.copy(k.V).sub(h2).multiplyScalar(e).add(h);
  }

  // ---------- Kloden ----------
  function byg(ny) {
    if (id === ny) return;
    ryd();
    id = ny;
    const d = KLODER[id], v = VALG[id];
    const net = TEST_HURTIG ? [256, 128] : LAV_KVALITET ? [640, 320] : [1024, 512];
    const klode = lavKlippeplanet({ skala: 1, radius: d.radius, højdeMin: d.højdeMin, højdeMax: d.højdeMax, net, farve: [0.02, 0.02, 0.02], midte: d.midte, tone: v.tone, skygge: SKYGGE });
    // Aksen mod nordpolen og længde 0° mod knuden (som Merkur), og omdrejningen om polen
    const akse = new THREE.Vector3(...pol(id)), nul = new THREE.Vector3(...knude(id)), øst = new THREE.Vector3().crossVectors(akse, nul);
    const hæld = new THREE.Group(), omdrejning = new THREE.Group();
    hæld.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(nul, akse, øst.clone().negate()));
    omdrejning.add(klode.mesh);
    hæld.add(omdrejning);
    rod.add(hæld);
    const V = new THREE.Vector3(...tilProgram(MØDER[id].plads)), S = V.clone().negate().normalize();
    // Solen i klodens retninger: bredden under Solen, og hvor langt den står øst for knuden
    const net_ = v.net.map((x) => ({ fil: x.fil, net: klode.lokalt(x.pol ? { pol: d.syd, net: [NET], kant: x.kant } : { ...d.lokale[x.fil], net: [NET, NET], kant: x.kant }) }));
    k = {
      klode, net: net_, hæld, omdrejning, V, S, M0: meridian(id, new Date(MØDER[id].dato)) % 360,
      solB: Math.asin(S.dot(akse)), solL: Math.atan2(S.dot(øst), S.dot(nul)) / GRAD,
    };
    fase = 0;
    // Shaderne laves nu, mens datoen spoler tilbage, og ikke når kloden først ses på vej ned (kun hvis det kan ske i baggrunden)
    const aktiv = () => k?.klode === klode;
    lavShadereFørst(hæld, aktiv, { hovedtråd: false, alle: true });
    klode.skygger.shadereFørst(aktiv);
    const str = LAV_KVALITET || TEST_HURTIG ? '2k' : '4k';
    const min = id;
    hent(`asteroider/${id}-kort-${str}.jpg`, (t) => { if (id === min) { klode.sætKort(t); hent2.kort = true; } }, { farve: false, kanaler: 1, anisotropi: 8, ejer: EJER });
    hent(`asteroider/${id}-hoejde-${str}.png`, (t) => { if (id === min) { klode.sætHøjde(t); hent2.højde = true; } }, { farve: false, kanaler: 2, ejer: EJER });
    // De skarpere net (sydpolen i 2k på pc, ellers 1k). Kuglen er der, til de er hentet
    for (const [i, { fil, pol: overPol }] of v.net.entries()) {
      const n = net_[i].net;
      const s2 = overPol && str === '4k' ? '2k' : '1k';
      hent(`asteroider/${id}-${fil}-kort-${s2}.jpg`, (t) => { if (id === min) n.sætKort(t); }, { farve: false, kanaler: 1, anisotropi: 8, rundt: false, ejer: EJER });
      hent(`asteroider/${id}-${fil}-hoejde-${s2}.png`, (t) => { if (id === min) { n.sætHøjde(t); hent2.net++; } }, { farve: false, kanaler: 2, rundt: false, ejer: EJER });
    }
  }
  function ryd() {
    if (!id) return;
    k.hæld.removeFromParent();
    k.klode.stop();
    k = null;
    id = sted = næste = null;
    hent2.kort = hent2.højde = false;
    hent2.net = 0;
    rod.visible = false;
    frigivBilleder(EJER);
  }
  const drejning = new THREE.Quaternion(); // kuglen → systemet (uden Q)
  function sætDrejning() {
    k.omdrejning.rotation.y = ((k.M0 + fase) % 360) * GRAD;
    return drejning.copy(k.hæld.quaternion).multiply(k.omdrejning.quaternion);
  }
  // Punktet på overfladen (km fra klodens midte, systemets retninger)
  const p3 = new THREE.Vector3(), q3 = new THREE.Quaternion();
  const punktKm = (s, ud) => k.klode.punkt(k.klode.sted(s.bredde, s.længde).retning, ud).multiplyScalar(KLODER[id].radius).applyQuaternion(sætDrejning());

  // Det, kameraet ser på ved et sted: stedet eller lidt nede i jorden under det (ned, km), så et bjerg står midt i billedet
  const målKm = (id2, ud) => { const l = punktKm(STEDER[id2], ud).length(); return ud.multiplyScalar(1 - (BLIKKE[id2].ned ?? 0) / l); };

  // Besøget (dyk.js): grænserne for zoom (AU), kameraet over jorden og punktet, det ser på
  // Er et punkt langt væk (AU, fx Jupiter) skjult bag kloden? Strålen fra kameraet følges ind over kloden, og højden tjekkes
  // i 24 skridt (kloden er skæv, og ved Toppen står kameraet lavt, så en kugle er ikke nok)
  const STØRST = 1.16; // radier: højere når jorden ikke
  function skjuler(au) {
    if (!id || !rod.visible) return false;
    const r = KLODER[id].radius, fra = dyk.kamAU(h), mod = h2.copy(au).sub(fra).normalize();
    fra.sub(k.V).multiplyScalar(AU_KM / r);
    q3.copy(sætDrejning()).invert();
    fra.applyQuaternion(q3); mod.applyQuaternion(q3);
    const b = fra.dot(mod), d = b * b - fra.lengthSq() + STØRST * STØRST;
    if (d < 0) return false;
    const t0 = Math.max(0, -b - Math.sqrt(d)), t1 = -b + Math.sqrt(d);
    if (t1 <= 0) return false;
    for (let i = 1; i <= 24; i++) {
      p3.copy(fra).addScaledVector(mod, t0 + ((t1 - t0) * i) / 24);
      if (p3.length() < k.klode.overflade(p3, false)) return true;
    }
    return false;
  }

  const besøg = {
    grænser: () => (sted ? [14 / AU_KM, 1500 / AU_KM] : [330 * KLODER[id].radius / 255 / AU_KM, 4500 / AU_KM]),
    hold(p) {
      const r = KLODER[id].radius;
      p3.copy(p).sub(k.V).multiplyScalar(AU_KM / r).applyQuaternion(q3.copy(sætDrejning()).invert());
      const mindst = k.klode.overflade(p3) + MARGEN_KM / r, l = p3.length();
      if (l >= mindst) return false;
      p.sub(k.V).multiplyScalar(mindst / Math.max(l, 1e-6)).add(k.V);
      return true;
    },
    fokus(ud) { if (sted) målKm(sted, ud).divideScalar(AU_KM).add(k.V); else ud.copy(k.V); },
  };

  // ---------- Vejene ----------
  const halvVinkel = () => { const { hul } = verden, t = Math.tan(20 * GRAD) / innerHeight; return Math.min(Math.atan(t * hul.height), Math.atan(t * hul.width)); };
  // Hele kloden: Den fylder 0,62 af den mindste halve vinkel, med lyset fra siden
  const wHele = () => (KLODER[id].radius * 1.1) / Math.tan(0.62 * halvVinkel()) / AU_KM;
  const rHele = () => k.S.clone().setY(0).normalize().applyAxisAngle(Y, 62 * GRAD).multiplyScalar(Math.cos(10 * GRAD)).addScaledVector(Y, Math.sin(10 * GRAD));
  function vejTilKlode(fra, datoFra) {
    const W1 = passer(2.7), w0 = fra.w, wS = wHele(), V = k.V;
    const T1 = klem(0.18 * Math.abs(Math.log(W1 / w0)), 1.2, 3), T = T1 + T2 + T3;
    const lw = blødKurve([0, T1, T1 + 0.45 * T2, T1 + T2, T], [w0, W1, W1 * 0.62, W_VEJ, wS].map(Math.log));
    // Først skråt oppefra (55°) med Vesta på den nære side, så hele vejen kan ses
    const rA = V.clone().setY(0).normalize().applyAxisAngle(Y, -0.5).multiplyScalar(Math.cos(55 * GRAD)).addScaledVector(Y, Math.sin(55 * GRAD));
    const rS = rHele(), v1 = fra.r.angleTo(rA), v2 = rA.angleTo(rS);
    const { fra: start } = VALG[id], slut = MØDER[id].dato;
    return {
      T,
      stilling(t, ud) {
        ud.w = Math.exp(lw(t));
        ud.Q.slerpQuaternions(fra.Q, ID, glat(klem(t / T1)));
        if (t < T1) {
          const e = glat(t / T1);
          ud.F.copy(fra.F).multiplyScalar(1 - (w0 < W1 ? klem((ud.w - w0) / (W1 - w0)) : e));
          drejMod(fra.r, rA, v1 * e, ud.r);
          dato = datoFra + (start - datoFra) * e;
        } else {
          drejMod(rA, rS, v2 * glat(klem((t - T1 - 0.7 * T2) / (T - T1 - 0.7 * T2))), ud.r);
          const x = klem((t - T1) / T2);
          dato = start + (slut - start) * (x + 0.25 * x * (1 - x)); // lidt langsommere til sidst
          // Kameraet følger kloden, som også flytter sig: Den glider ind i midten, og Dawn indhenter den
          ud.F.copy(klodePlads(dato)).multiplyScalar(1 - (ud.w / W1) * (1 - glat(klem((t - T1) / T2))));
        }
        if (t >= T) { dato = slut; ud.F.copy(V); }
        return ud;
      },
    };
  }
  // Til et sted på kloden, eller ud til hele kloden igen (nyt = null)
  function vejTilSted(fra, nyt) {
    const f0 = fra.F.clone().sub(k.V).multiplyScalar(AU_KM);
    const p0 = fra.r.clone().applyQuaternion(fra.Q.clone().invert()).multiplyScalar(fra.w * AU_KM).add(f0);
    const fase0 = fase, Q1 = new THREE.Quaternion();
    let fase1 = fase, r1, w1;
    if (nyt) {
      const b = BLIKKE[nyt], s = STEDER[nyt], bb = s.bredde * GRAD;
      // Solens højde over stedet vælges med klodens drejning (så lavt, som Solen kan stå den dag)
      const H = (b.morgen ? -1 : 1) * Math.acos(klem((Math.sin(b.sol * GRAD) - Math.sin(bb) * Math.sin(k.solB)) / (Math.cos(bb) * Math.cos(k.solB)), -1, 1)) / GRAD;
      fase1 = fase + THREE.MathUtils.euclideanModulo(k.solL - (s.længde - H) - k.M0 - fase + 180, 360) - 180;
      fase = fase1;
      const op = k.klode.sted(s.bredde, s.længde).op.applyQuaternion(sætDrejning());
      fase = fase0;
      Q1.setFromUnitVectors(op, Y);
      const sol = k.S.clone().applyQuaternion(Q1), az = Math.atan2(sol.x, sol.z) + b.side * GRAD, el = b.højde * GRAD;
      r1 = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
      w1 = b.afstand * Math.max(1, 0.28 / halvVinkel()); // (længere væk i et smalt billede)
    } else { r1 = rHele(); w1 = wHele() * AU_KM; }
    const vr = fra.r.angleTo(r1), vQ = fra.Q.angleTo(Q1), T = klem(2.4 + 0.5 * (vr + vQ), 2.4, 4.2);
    const f1 = new THREE.Vector3(), d = new THREE.Vector3(), R = KLODER[id].radius;
    return {
      T,
      stilling(t, ud) {
        const x = klem(t / T), e = glat(x), eD = glat(klem(x / 0.85));
        fase = fase0 + (fase1 - fase0) * eD;
        if (nyt) målKm(nyt, f1); else f1.set(0, 0, 0);
        ud.Q.slerpQuaternions(fra.Q, Q1, eD);
        drejMod(fra.r, r1, vr * eD, ud.r);
        const f = h.lerpVectors(f0, f1, e);
        // Kameraets højde over midten: jævnt fra start til slut med en bue uden om kloden, og aldrig nede i jorden
        const l1 = d.copy(r1).applyQuaternion(q3.copy(Q1).invert()).multiplyScalar(w1).add(f1).length();
        const l = Math.exp(Math.log(p0.length()) * (1 - e) + Math.log(l1) * e) + 0.45 * R * Math.sin(Math.PI * e) * klem((vr + vQ) / 3);
        d.copy(ud.r).applyQuaternion(q3.copy(ud.Q).invert());
        const b = f.dot(d);
        ud.w = (-b + Math.sqrt(Math.max(0, b * b - f.lengthSq() + Math.max(l, f.length()) ** 2))) / AU_KM;
        ud.F.copy(f).divideScalar(AU_KM).add(k.V);
        return ud;
      },
    };
  }

  // Flyv til en klode eller et sted. datoFra: programmets dato nu. forfra: hele Dawns vej igen, selv om man er der
  function gåTil(til, datoFra, forfra = false) {
    const kl = klodeFor(til), punkt = til in VALG ? null : til;
    if (id === kl && dyk.aktiv() && dyk.tilstand !== 'op' && !påVej && !forfra) {
      sted = punkt;
      næste = null;
      dyk.flyv((fra) => vejTilSted(fra, punkt), besøg);
      return;
    }
    if (påVej && id === kl) { næste = punkt; return; } // (allerede på vej: stedet kommer bagefter)
    byg(kl);
    sted = null;
    næste = punkt;
    påVej = true;
    dyk.flyv((fra) => vejTilKlode(fra, datoFra), besøg);
  }

  // ---------- Hvert billede (efter dyk.opdater) ----------
  const pxPr = (afstand) => (2 * afstand * Math.tan(20 * GRAD)) / innerHeight;
  let månedVist = '';
  function opdater(månedTekst) {
    if (!id) return;
    if (dyk.tilstand === 'ude') { påVej = false; ryd(); }
    else if (dyk.tilstand === 'inde' && påVej) {
      påVej = false;
      if (næste) { sted = næste; næste = null; dyk.flyv((fra) => vejTilSted(fra, sted), besøg); }
    }
    const w = dyk.w;
    const lys = påVej ? THREE.MathUtils.smoothstep(Math.log(w), Math.log(0.004), Math.log(0.08)) : 0;
    const flyver = påVej && dato <= MØDER[id ?? 'vesta'].dato && dyk.fremdrift() > 0.02;
    skilt.hidden = !id || !flyver;
    vejLinje.visible = dawn.visible = dawnKerne.visible = Boolean(id) && lys > 0;
    if (!id) { prik.visible = false; return; }
    if (flyver) {
      const m = månedTekst(dato);
      if (m !== månedVist) { månedVist = m; skilt.lastChild.textContent = m.toLowerCase(); }
      dyk.øverst(skilt);
    }
    if (lys > 0) {
      const ms = Math.max(dato, VALG[id].fra), ind = lys * klem((dyk.fremdrift() - 0.08) / 0.06);
      dawnAU.set(...tilProgram(dawnPlads(ms)));
      tegnVej(VALG[id].fra, ms);
      vejMat.opacity = 0.75 * ind;
      const px = pxPr(dyk.tilVerden(dawnAU, dawn.position));
      dawnKerne.position.copy(dawn.position);
      dawn.scale.setScalar(26 * px); dawnKerne.scale.setScalar(9 * px);
      dawn.material.opacity = 0.9 * ind; dawnKerne.material.opacity = ind;
    }
    // Kloden: en prik langt væk (fra Keplers plads til Horizons' på vej derhen), og formen, når den er over en halv pixel
    if (påVej) klodePlads(dato); else prikAU.copy(k.V);
    const afst = dyk.tilVerden(prikAU, prik.position), rPx = (KLODER[id].radius / AU_KM) * dyk.k * dyk.faktor / pxPr(afst);
    prik.visible = rPx < 3;
    prik.scale.setScalar(12 * pxPr(afst));
    prik.material.opacity = 1 - THREE.MathUtils.smoothstep(rPx, 1, 3);
    rod.visible = rPx > 0.5;
    if (rod.visible) {
      dyk.tilVerden(k.V, rod.position);
      rod.scale.setScalar(dyk.k / AU_KM);
      rod.quaternion.copy(dyk.Q);
      // Nettet over sydpolen tegnes, undtagen ved Snemanden, og Snemandens kun dér (hvert net koster billeder i sekundet)
      for (const n of k.net) n.net.aktiv = (n.fil === 'snemand') === (sted === 'snemanden');
      k.klode.regnSkygge(verden.renderer, h.copy(k.S).applyQuaternion(q3.copy(sætDrejning()).invert()));
      k.klode.sæt(h.copy(k.S).applyQuaternion(dyk.Q));
    }
  }

  return {
    gåTil, opdater, ryd, skjuler,
    get id() { return id; },
    get sted() { return sted; },
    get påVej() { return påVej; },
    get dato() { return dato; },
    prikAU,
    // Kloden drejer, når tiden går (ikke ved et sted eller på vej til et)
    drej(dt) { if (id && !sted && !næste) fase += (360 / VALG[id].omgang) * dt; },
    // Et sted på kloden (AU), og om det vender mod kameraet
    stedAU(s, ud) { punktKm(STEDER[s], ud); const mod = h2.copy(ud).normalize(), v = dyk.kamAU(h).sub(k.V).multiplyScalar(AU_KM).sub(ud).normalize().dot(mod); ud.divideScalar(AU_KM).add(k.V); return v > 0.05; },
    stop() { ryd(); skilt.remove(); },
    test: {
      tilstand: () => ({ id, sted, næste, påVej, dato, fase, ...hent2, tabel: Boolean(k?.klode.harTabel), skilt: skilt.hidden ? null : skilt.textContent }),
      // Solens højde (grader) over et sted, som det er tegnet
      sol: (s) => { const op = k.klode.sted(STEDER[s].bredde, STEDER[s].længde).op.applyQuaternion(sætDrejning()); return Math.asin(op.dot(k.S)) / GRAD; },
      // Jordens afstand fra midten ved et sted (km), og sol (1) eller skygge (0) km kilometer fra stedet, væk fra Solen
      radius: (s) => punktKm(STEDER[s], h).length(),
      iSol(s, km) {
        const n = k.klode.sted(STEDER[s].bredde, STEDER[s].længde).retning, sol = h.copy(k.S).applyQuaternion(q3.copy(sætDrejning()).invert());
        const v = sol.addScaledVector(n, -sol.dot(n)).normalize(), a = -km / KLODER[id].radius;
        n.multiplyScalar(Math.cos(a)).addScaledVector(v, Math.sin(a)).applyAxisAngle(Y, -KLODER[id].midte * GRAD);
        const m = k.klode.skygger.hele.skarp, ud = new Uint8Array(4);
        verden.renderer.readRenderTargetPixels(m, Math.floor((Math.atan2(-n.z, n.x) / (2 * Math.PI) + 0.5) * m.width), Math.floor((Math.asin(n.y) / Math.PI + 0.5) * m.height), 1, 1, ud);
        return ud[0] / 255;
      },
      blik: (s, ny) => Object.assign(BLIKKE[s], ny), // (til at prøve andre blikke med)
      // Drejer kloden d grader og regner skyggerne (og de skarpe kort færdige med skarp)
      regn: (d, skarp = false) => { fase += d; do k.klode.regnSkygge(verden.renderer, h.copy(k.S).applyQuaternion(q3.copy(sætDrejning()).invert())); while (skarp && k.klode.skygger.glid.value < 1); },
      skygger: () => ({ regnet: k.klode.skygger.regnet, glid: k.klode.skygger.glid.value, net: k.net.filter((n) => n.net.klar).map((n) => n.fil) }),
      // Kameraets højde over jorden (km)
      højde: () => { const r = KLODER[id].radius; p3.copy(dyk.kamAU(h)).sub(k.V).multiplyScalar(AU_KM / r).applyQuaternion(q3.copy(sætDrejning()).invert()); return (p3.length() - k.klode.overflade(p3, false)) * r; },
    },
  };
}
