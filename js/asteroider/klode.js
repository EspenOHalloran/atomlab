// Vesta (A3b) og Ceres (A3c) i asteroidebæltet (docs/drejebog-asteroidebaeltet.md, byggetrin A3): flyvningen langs Dawns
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
// - Fra den ene klode til den anden: Den gamle bliver, til den er for lille til at ses (gammel), og datoen venter så længe.
// - De lyse pletter på Ceres er lysere og har en glød set langt fra, som på Dawns første billeder. Tæt på ligner de salt.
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
import { KLODER, STEDER, MØDER, DAWN_START, VÆK_FRA_VESTA, dawnPlads, dawnPunkt, meridian, pol, knude } from '../data/asteroider/kloder.js';
import { blødKurve, drejMod } from './dyk.js';

const GRAD = Math.PI / 180;
const klem = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const glat = (t) => t * t * (3 - 2 * t);
const Y = new THREE.Vector3(0, 1, 0), ID = new THREE.Quaternion();
const MARGEN_KM = 2.5; // kameraet er mindst så højt over jorden
const T2 = 4.5, T3 = 3; // s: Dawns vej, og det sidste stykke ned
const W_VEJ = 0.35; // AU: afstanden, når Dawn er fremme

// tone: kortets gråtoner ganges med den (Vesta er en af de lyseste asteroider). omgang: s pr. omgang. fra: Dawns start
// net: de skarpere kort (lokalt i klippeplanet.js) over sydpolen (syd) og stederne, med kanten i km, og ved(sted): hvor de
// tegnes (hvert net koster billeder i sekundet). fyld: lyset fra jorden omkring i skyggerne (Vesta er lys, Ceres mørk).
// pletter: kortet over de lyse pletter. vend: [stedet, grader efter middag], der vender mod kameraet, når man kommer frem
const VALG = {
  vesta: { tone: [0.74, 0.7, 0.64], omgang: 30, fra: DAWN_START, fyld: 0.6, net: [{ fil: 'syd', pol: true, kant: 14, ved: (s) => s !== 'snemanden' }, { fil: 'snemand', kant: 12, ved: (s) => s === 'snemanden' }] },
  ceres: {
    tone: [0.38, 0.373, 0.362], omgang: 50, fra: VÆK_FRA_VESTA, fyld: 0.4, pletter: 'occator', vend: ['cerealia', 8],
    net: [{ fil: 'occator', kant: 14, ved: (s) => s === 'occator' }, { fil: 'ahuna', kant: 12, ved: (s) => s === 'ahuna' }],
  },
};
// Skyggekortene (klippeskygge.js) og nettenes punkter
const SKYGGE = TEST_HURTIG ? { grov: { hele: [256, 128], lokal: 128 }, skarp: { hele: [512, 256], lokal: 256 }, skridt: 32 }
  : LAV_KVALITET ? { grov: { hele: [512, 256], lokal: 256 }, skarp: { hele: [1024, 512], lokal: 1024 }, skridt: 32 }
    : { grov: { hele: [1024, 512], lokal: 512 }, skarp: { hele: [2048, 1024], lokal: 1536 }, skridt: 48 };
// Pletterne på Ceres: så meget lysere er de ud over kortet, set langt fra (som på Dawns første billeder) og tæt på (i alt ca.
// 6 gange så lyse som resten, for i kortet er de allerede dobbelt så lyse). Gløden går væk mellem de to afstande (km)
const PLET = { langt: 6, tæt: 2, fra: 1500, til: 450 };
const NET = TEST_HURTIG ? 64 : LAV_KVALITET ? 160 : 320;
// Stederne: kameraets afstand (km) og højde over jorden (grader), Solens højde og kameraets retning i forhold til Solen.
// ned: så mange km under stedet ser kameraet. morgen: Solen i øst (ellers i vest). Snemanden ses fra vestsydvest, så den står
// op med Marcia nederst og Minucia som hoved
const BLIKKE = {
  rheasilvia: { afstand: 700, højde: 52, sol: 18, side: 100 },
  toppen: { afstand: 225, højde: 14, sol: 13, side: 102, ned: 18 },
  snemanden: { afstand: 330, højde: 66, sol: 27, side: -98, morgen: true },
  occator: { afstand: 190, højde: 36, sol: 24, side: 100 },
  ahuna: { afstand: 85, højde: 24, sol: 18, side: -95 }, // den stribede side mod kameraet i sollys
};
export const ER_KLODE = (id) => id in VALG;
export const klodeFor = (id) => (id in VALG ? id : id in BLIKKE ? STEDER[id].klode : null);

// passer(au): afstanden, hvor en kreds med radius au (i Jordens baneplan) kan være i billedet
export function lavKloder({ verden, system, gruppe, vindue, tekst, dyk, passer }) {
  let id = null; // kloden, man er ved
  let sted = null; // stedet på den, eller null (hele kloden)
  let næste = null; // stedet, man flyver videre til, når man er fremme ved kloden
  let netSted = null; // (Ceres) stedet, man kommer fra: dets net tegnes den første halvdel af vejen, så det ikke ses skifte
  let k = null; // { klode, hæld, omdrejning, V (AU), S (mod Solen), akse, M0 }
  let fase = 0; // grader, kloden har drejet, siden Dawn kom
  let dato = 0; // datoen under flyvningen (ms)
  let påVej = false; // Dawns vej vises
  const hent2 = { kort: false, højde: false, net: 0 };
  let gammel = null; // kloden, man kommer fra (som k), til den er for lille til at ses
  let nr = 0; // hver klode har sin egen ejer til billederne
  let rest = null; // grader, kloden må dreje endnu, før den er stille (turen, så pletten ikke drejer ind i natten), eller null

  // ---------- Dawns vej (AU, i system) og Dawn ----------
  const HALE = 290; // (hver 10. dag fra 2007 til 2015)
  const vejGeo = new THREE.BufferGeometry();
  vejGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(HALE * 3), 3));
  const vejMat = new THREE.LineBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0, depthWrite: false });
  const vejLinje = new THREE.Line(vejGeo, vejMat);
  vejLinje.frustumCulled = false;
  system.add(vejLinje);
  const dawn = glød(0x9fd8ff, 1, 0), dawnKerne = glød(0xffffff, 1, 0), prik = glød(0xfff0dc, 1, 0), fraPrik = glød(0xfff0dc, 1, 0);
  gruppe.add(dawn, dawnKerne, prik, fraPrik);
  // Gløden om de to lyse pletter på Ceres (kun langt fra)
  const pletGlød = [['cerealia', 1], ['vinalia', 0.7]].map(([s, stor]) => { const e = glød(0xf4f8ff, 1, 0); e.material.depthTest = false; e.renderOrder = 5; e.visible = false; gruppe.add(e); return { s, stor, e }; });
  const dawnAU = new THREE.Vector3(), prikAU = new THREE.Vector3(), fraAU = new THREE.Vector3(), h = new THREE.Vector3(), h2 = new THREE.Vector3();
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
  // På vej til Ceres: Vestas plads på datoen (Keplers bane, flyttet så den passer med Horizons, da Dawn kom til Vesta)
  const vestaFejl = new THREE.Vector3(...tilProgram(MØDER.vesta.plads)).sub(new THREE.Vector3(...tilProgram(kendtPlads('vesta', dagFraEpoke(MØDER.vesta.dato)))));
  const vestaPlads = (ms) => fraAU.set(...tilProgram(kendtPlads('vesta', dagFraEpoke(ms)))).add(vestaFejl);

  // ---------- Kloden ----------
  function byg(ny) {
    if (id === ny) return;
    rydGammel();
    if (k) { gammel = k; k = null; } // (den gamle bliver, til man er langt væk)
    hent2.kort = hent2.højde = false;
    hent2.net = 0;
    id = ny;
    const d = KLODER[id], v = VALG[id];
    const net = TEST_HURTIG ? [256, 128] : LAV_KVALITET ? [640, 320] : [1024, 512];
    const klode = lavKlippeplanet({ skala: 1, radius: d.radius, højdeMin: d.højdeMin, højdeMax: d.højdeMax, net, farve: [0.02, 0.02, 0.02], midte: d.midte, tone: v.tone, skygge: { ...SKYGGE, fyld: v.fyld }, pletter: v.pletter ? d.lokale[v.pletter] : null });
    // Aksen mod nordpolen og længde 0° mod knuden (som Merkur), og omdrejningen om polen
    const akse = new THREE.Vector3(...pol(id)), nul = new THREE.Vector3(...knude(id)), øst = new THREE.Vector3().crossVectors(akse, nul);
    const hæld = new THREE.Group(), omdrejning = new THREE.Group();
    hæld.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(nul, akse, øst.clone().negate()));
    omdrejning.add(klode.mesh);
    hæld.add(omdrejning);
    const rod = new THREE.Group(), ejer = `asteroider-klode-${++nr}`; // 1 enhed = 1 km
    rod.visible = false;
    rod.add(hæld);
    gruppe.add(rod);
    const V = new THREE.Vector3(...tilProgram(MØDER[id].plads)), S = V.clone().negate().normalize();
    // Solen i klodens retninger: bredden under Solen, og hvor langt den står øst for knuden
    const net_ = v.net.map((x) => ({ fil: x.fil, ved: x.ved, net: klode.lokalt(x.pol ? { pol: d.syd, net: [NET], kant: x.kant } : { ...d.lokale[x.fil], net: [NET, NET], kant: x.kant }) }));
    k = {
      id, ejer, rod, klode, net: net_, hæld, omdrejning, V, S, M0: meridian(id, new Date(MØDER[id].dato)) % 360,
      solB: Math.asin(S.dot(akse)), solL: Math.atan2(S.dot(øst), S.dot(nul)) / GRAD,
    };
    fase = 0;
    // Shaderne laves nu, mens datoen spoler tilbage, og ikke når kloden først ses på vej ned (kun hvis det kan ske i baggrunden)
    const aktiv = () => k?.klode === klode;
    lavShadereFørst(hæld, aktiv, { hovedtråd: false, alle: true });
    klode.skygger.shadereFørst(aktiv);
    const str = LAV_KVALITET || TEST_HURTIG ? '2k' : '4k';
    hent(`asteroider/${id}-kort-${str}.jpg`, (t) => { if (aktiv()) { klode.sætKort(t); hent2.kort = true; } }, { farve: false, kanaler: 1, anisotropi: 8, ejer });
    hent(`asteroider/${id}-hoejde-${str}.png`, (t) => { if (aktiv()) { klode.sætHøjde(t); hent2.højde = true; } }, { farve: false, kanaler: 2, ejer });
    if (v.pletter) hent(`asteroider/${id}-pletter-1k.png`, (t) => { if (aktiv()) klode.sætPletter(t); }, { farve: false, kanaler: 1, anisotropi: 4, rundt: false, ejer });
    // De skarpere net (sydpolen i 2k på pc, ellers 1k). Kuglen er der, til de er hentet
    for (const [i, { fil, pol: overPol }] of v.net.entries()) {
      const n = net_[i].net;
      const s2 = overPol && str === '4k' ? '2k' : '1k';
      hent(`asteroider/${id}-${fil}-kort-${s2}.jpg`, (t) => { if (aktiv()) n.sætKort(t); }, { farve: false, kanaler: 1, anisotropi: 8, rundt: false, ejer });
      hent(`asteroider/${id}-${fil}-hoejde-${s2}.png`, (t) => { if (aktiv()) { n.sætHøjde(t); hent2.net++; } }, { farve: false, kanaler: 2, rundt: false, mip: false, ejer });
    }
  }
  function rydKlode(x) { x.rod.removeFromParent(); x.klode.stop(); frigivBilleder(x.ejer); }
  function rydGammel() { if (gammel) { rydKlode(gammel); gammel = null; } }
  function ryd() {
    rydGammel();
    if (!id) return;
    rydKlode(k);
    k = null;
    id = sted = næste = netSted = null;
    hent2.kort = hent2.højde = false;
    hent2.net = 0;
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
    if (!id || !k.rod.visible) return false;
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
    grænser: () => (sted ? [14 / AU_KM, 1500 / AU_KM] : [330 * KLODER[id].radius / 255 / AU_KM, 4500 * KLODER[id].radius / 255 / AU_KM]),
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
    const { fra: start, vend, omgang } = VALG[id], slut = MØDER[id].dato;
    // Fra en anden klode: Datoen venter, til den gamle klode er for lille til at ses (den står på sin plads fra dengang)
    const vent = gammel ? 0.6 : 0;
    // Pletterne på Ceres vender mod kameraet i sollys, når man kommer frem
    const faseSlut = vend ? k.solL + vend[1] - STEDER[vend[0]].længde - k.M0 : 0;
    return {
      T,
      stilling(t, ud) {
        ud.w = Math.exp(lw(t));
        if (vend) fase = faseSlut - (360 / omgang) * (T - Math.min(t, T));
        ud.Q.slerpQuaternions(fra.Q, ID, glat(klem(t / T1)));
        if (t < T1) {
          const e = glat(t / T1);
          ud.F.copy(fra.F).multiplyScalar(1 - (w0 < W1 ? klem((ud.w - w0) / (W1 - w0)) : e));
          drejMod(fra.r, rA, v1 * e, ud.r);
          dato = datoFra + (start - datoFra) * glat(klem((t / T1 - vent) / (1 - vent)));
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
      netSted = VALG[id].pletter ? sted : null;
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
  // En klode (k eller gammel) på sin plads i scenen: AU → km, og lyset fra Solen
  function placér(x) {
    dyk.tilVerden(x.V, x.rod.position);
    x.rod.scale.setScalar(dyk.k / AU_KM);
    x.rod.quaternion.copy(dyk.Q);
    x.klode.sæt(h.copy(x.S).applyQuaternion(dyk.Q));
  }
  // Klodens prik, når den er for lille til at ses som en klode. Giver radius i pixel
  function sætPrik(p, au, kl) {
    const afst = dyk.tilVerden(au, p.position), rPx = (KLODER[kl].radius / AU_KM) * dyk.k * dyk.faktor / pxPr(afst);
    p.visible = rPx < 3;
    p.scale.setScalar(12 * pxPr(afst));
    p.material.opacity = 1 - THREE.MathUtils.smoothstep(rPx, 1, 3);
    return rPx;
  }
  // De lyse pletter: lysere og med en glød langt fra, og væk igen tæt på, så saltet ligner salt
  function tegnPletter(rPx) {
    const langt = THREE.MathUtils.smoothstep(dyk.w * AU_KM, PLET.til, PLET.fra);
    k.klode.sætPletLys(PLET.tæt + (PLET.langt - PLET.tæt) * langt);
    for (const { s, stor, e } of pletGlød) {
      const mod = h2.copy(punktKm(STEDER[s], h)).normalize(), sol = mod.dot(k.S);
      const afst = dyk.tilVerden(h.divideScalar(AU_KM).add(k.V), e.position);
      const set = dyk.kamAU(h).sub(k.V).normalize().dot(mod); // (1: lige under kameraet, 0: ved kanten)
      const styrke = langt * THREE.MathUtils.smoothstep(sol, 0.02, 0.2) * THREE.MathUtils.smoothstep(set, 0.08, 0.35) * THREE.MathUtils.smoothstep(rPx, 6, 40);
      e.visible = styrke > 0.01;
      // Langt fra er de ét lysende punkt. Når kloden fylder mere, bliver gløden mindre end afstanden mellem dem, så man ser to
      const tæt = THREE.MathUtils.smoothstep(rPx, 40, 100);
      e.material.opacity = (0.85 - 0.5 * tæt) * styrke;
      e.scale.setScalar(stor * klem(rPx * (0.11 - 0.06 * tæt), 5, 24) * pxPr(afst));
    }
  }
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
    if (!id || !k.klode || !VALG[id].pletter) for (const { e } of pletGlød) e.visible = false;
    if (!id) { prik.visible = fraPrik.visible = false; return; }
    if (flyver) {
      const m = månedTekst(dato);
      if (m !== månedVist) { månedVist = m; skilt.lastChild.textContent = m.toLowerCase(); }
      dyk.øverst(skilt);
    }
    if (lys > 0) {
      const ms = Math.max(dato, VALG[id].fra), ind = lys * klem((dyk.fremdrift() - 0.08) / 0.06);
      dawnAU.set(...tilProgram(dawnPlads(ms)));
      tegnVej(DAWN_START, ms); // (hele vejen fra Jorden, også på vej til Ceres)
      vejMat.opacity = 0.75 * ind;
      const px = pxPr(dyk.tilVerden(dawnAU, dawn.position));
      dawnKerne.position.copy(dawn.position);
      dawn.scale.setScalar(26 * px); dawnKerne.scale.setScalar(9 * px);
      dawn.material.opacity = 0.9 * ind; dawnKerne.material.opacity = ind;
    }
    // Kloden: en prik langt væk (fra Keplers plads til Horizons' på vej derhen), og formen, når den er over en halv pixel
    if (påVej) klodePlads(dato); else prikAU.copy(k.V);
    const rPx = sætPrik(prik, prikAU, id);
    k.rod.visible = rPx > 0.5;
    if (k.rod.visible) {
      const nu = netSted && dyk.flyver() && dyk.fremdrift() < 0.5 ? netSted : sted;
      for (const n of k.net) n.net.aktiv = n.ved(nu);
      k.klode.regnSkygge(verden.renderer, h.copy(k.S).applyQuaternion(q3.copy(sætDrejning()).invert()));
      placér(k);
      if (VALG[id].pletter) tegnPletter(rPx);
    }
    // På vej til Ceres: Vesta, som Dawn kommer fra. Og kloden, kameraet selv kommer fra, til den er for lille til at ses
    fraPrik.visible = false;
    if (påVej && id === 'ceres') sætPrik(fraPrik, vestaPlads(dato), 'vesta');
    if (gammel) {
      const d = dyk.tilVerden(gammel.V, gammel.rod.position);
      if (dyk.tilstand === 'inde' || (KLODER[gammel.id].radius / AU_KM) * dyk.k * dyk.faktor / pxPr(d) < 0.5) rydGammel();
      else { gammel.rod.visible = true; placér(gammel); }
    }
  }

  return {
    gåTil, opdater, ryd, skjuler,
    get id() { return id; },
    get sted() { return sted; },
    get påVej() { return påVej; },
    get dato() { return dato; },
    prikAU,
    fraAU, // Vestas plads på vej til Ceres
    // Kloden drejer, når tiden går (ikke ved et sted eller på vej til et)
    drej(dt) {
      if (!id || sted || næste || (påVej && VALG[id].vend)) return;
      const d = (360 / VALG[id].omgang) * dt * (rest == null ? 1 : klem(rest / 14));
      fase += d;
      if (rest != null) rest = Math.max(0, rest - d);
    },
    begræns(grader) { rest = grader; },
    // Turen (A4): kloden i scenen (km fra midten), et sted på den (km, systemets retninger) og vinklen fra kameraet til sydpolen
    get rod() { return k?.rod ?? null; },
    stedKm: (s, ud) => punktKm(STEDER[s], ud),
    sydVinkel() { sætDrejning(); const p = h2.set(0, -1, 0).applyQuaternion(drejning); return Math.acos(klem(p.dot(dyk.kamAU(h).sub(k.V).normalize()), -1, 1)) / GRAD; },
    // Sydpolen (AU). Er den på den anden side, er det punktet ved klodens kant i den retning (falsk)
    sydpol(ud) {
      punktKm({ bredde: -89.9, længde: 0 }, ud);
      const mod = h2.copy(ud).normalize(), kam = dyk.kamAU(h).sub(k.V).multiplyScalar(AU_KM);
      const synlig = p3.copy(kam).sub(ud).normalize().dot(mod) > 0.05;
      if (!synlig) { kam.normalize(); ud.copy(mod).addScaledVector(kam, -mod.dot(kam)).normalize().multiplyScalar(KLODER[id].radius * 0.98); }
      ud.divideScalar(AU_KM).add(k.V);
      return synlig;
    },
    // Et sted på kloden (AU), og om det vender mod kameraet
    stedAU(s, ud) { punktKm(STEDER[s], ud); const mod = h2.copy(ud).normalize(), v = dyk.kamAU(h).sub(k.V).multiplyScalar(AU_KM).sub(ud).normalize().dot(mod); ud.divideScalar(AU_KM).add(k.V); return v > 0.05; },
    stop() { ryd(); skilt.remove(); },
    test: {
      tilstand: () => ({ id, sted, næste, påVej, dato, fase, ...hent2, tabel: Boolean(k?.klode.harTabel), skilt: skilt.hidden ? null : skilt.textContent, gammel: gammel?.id ?? null, pletter: pletGlød.filter((x) => x.e.visible).map((x) => x.s) }),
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
