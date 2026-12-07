// "Stå på månerne" i Solsystemet (spor Måner, docs/drejebog-maaner-landing.md afsnit 5-8, 10 og 12): Europa fra
// kredsløb med en gul ring over Conamara Chaos, flyvningen ned og landingen på en isflage med Jupiter stor og stille på
// himlen mod vest, puslespillet med Galileos billede og turen "Stå på månerne" (trin 1-2 i L2). Landskabet og himlen er
// isverdenen (js/maaner/isverden.js), kloden er js/maaner/maaneklode.js og puslespillet js/maaner/puslespil.js. Tallene
// og teksterne står i js/data/maaner/staamaaner.js og turens tekster i js/data/forloeb/staa-paa-maanerne.js.
// Står under Saturn ("Forsøg") som "Under isen" og "Land med Huygens" (drejebogens afsnit 18, svar 2).
//
// Én verden hele vejen ned (L2): Kloden og landskabet står i stedets egne retninger (1 enhed = 1 km, x mod øst, y op, z
// mod syd, stedet i 0), så kameraet kan flyve fra kredsløb til øjenhøjde uden at skifte verden og uden en toning. Højt
// oppe skaleres månen ned med k, og kameraet holdes i verdens midte (som js/solsystem/rejse.js), så kloden står inden for
// himlen (kuplen 500 enheder ude, Jupiter 300 og stjernerne fra 700), og stjernerne ikke flytter sig, når man drejer.
// Stående er k = 1, og kameraet står i (0, 1,7 m, 0) som i L1.
//
// Tilstandene: 'kredsløb' (man drejer om kloden) → 'ned' (flyvningen og landingen, FLYV_TID.ned s) → 'står' (L1: man
// drejer hovedet, kikkerten og klokken) ⇄ 'pusleOp'/'pusle'/'pusleNed' (kameraet stiger op og ser lige ned på Galileos
// billede) og 'op' (op i kredsløb igen). Kortene lægges i grafikkortet, og skyggerne regnes, mens man er i kredsløb
// (kameraet står stille). Flyvningen starter først, når landskabet er klar, og landskabet vises fra ca. 900 km.

import * as THREE from 'three';
import { verden, ROLIG, drejHimmel, LAV_KVALITET, TEST_HURTIG, centrerVindue } from '../scene3d.js';
import { hent, MAPPE } from '../solsystem/hent.js';
import { lavShadereFørst } from '../solsystem/shadere.js';
import { lavSkarphedVagt } from '../solsystem/skarphed.js';
import { navneKnap, navneTil } from '../solsystem/navne.js';
import { lavHentebjælke } from '../hentning.js';
import { startForløb, stopForløb, starterSelv, kørerForløb, forløbVenter, forløbRørt, forløbVink, forløbTest, forløbFase, visFærdig, lukFærdig } from '../forloeb.js';
import { tagVentForløb } from '../gaa.js';
import * as fremgang from '../fremgang.js';
import { lavIsverden, ØJE } from './isverden.js';
import { lavMåneklode } from './maaneklode.js';
import { lavPuslespil } from './puslespil.js';
import { STÅ_PÅ_MÅNERNE } from '../data/forloeb/staa-paa-maanerne.js';
import { UNDER_ISEN } from '../data/forloeb/under-isen.js';
import { STEDER, EUROPA, DØGN, TAL, SIDE, KNAP, TEKST, KREDSLØB, FLYV_TID, PUSLE, klokken, formørkelsenStarter, jupiterSet, højdeOgKompas, lokalt } from '../data/maaner/staamaaner.js';

// Sekunder for et døgn på Europa, når dagen går (▶) og går hurtigt (⏩)
const DAG_TID = { spil: 600, hurtig: 100 };
const GANGE = (s) => Math.round((DØGN * 86400) / s / 100) * 100; // så mange gange hurtigere end i virkeligheden
const GRAD = Math.PI / 180;
const ST = STEDER.europa;
const RK = EUROPA.r; // km
const JUP = højdeOgKompas(jupiterSet(ST).retning); // Jupiters midte set fra stedet (højde og kompas, grader)
const JUP_R = THREE.MathUtils.radToDeg(jupiterSet(ST).halv); // Jupiters halve bredde (grader)
const HIMMEL = 250; // enheder: så langt væk må det synlige af månen højst være (kuplen står 500 ude, Jupiter 300)
const LANDSKAB_FRA = 900; // km: under denne højde vises landskabet over kloden
const EKS_KREDSLØB = 0.3; // eksponeringen i kredsløb (den solbeskinnede is fylder billedet)
const ØJE_KM = ØJE / 1000;
const KORT = `europa-${TEST_HURTIG ? '2k' : LAV_KVALITET ? '4k' : '8k'}.jpg`;
const Y = new THREE.Vector3(0, 1, 0);
const glat = (t) => t * t * (3 - 2 * t);
const klem = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const blødt = (s) => s - Math.sin(2 * Math.PI * s) / (2 * Math.PI); // blød start og slutning (0 til 1)

export default {
  id: 'staamaaner',
  navn: 'Stå på månerne',
  ikon: '🧍',
  undertitel: 'Land på isen på Europa med Jupiter på himlen',
  kamera: { retning: [0, 0, 1], radius: 1, mål: [0, ØJE_KM, 0], drej: false },
  tal: TAL,
  side: SIDE,
  tåger: false,
  lav(gruppe, ctx) {
    const { fase, opdaterKnapper, forklaring, tiden } = ctx;
    const kamera = verden.kamera;
    const orbit = verden.styring;
    const skærm = document.getElementById('solsystem');
    const vindue = document.getElementById('solsystemVindue');
    let aktiv = true;
    let tempo = 'spil';
    let land = null; // isverdenen (landskabet, himlen og Jupiter)
    let data = null;
    let hentet = false; // landskabets lag og Jupiters kort er hentet
    let shadere = null; // null, 'i gang' eller 'klar'
    let klar = false; // landskabet er klar til at blive vist (kortene i grafikkortet, shaderne og de første skygger)
    let kortHentet = false; // klodens kort
    let vist = false; // tæppet er tonet ud
    let startet = false; // kameraet er stillet i kredsløb (første billede)
    let tilstand = 'kredsløb';
    let kikkert = 1;
    let tid = 0; // sekunder (til ringens puls og vinkene, også under pause)
    let landetT = -1; // sekunder siden kameraet nåede isen
    let ventLand = false; // man trykkede på ringen, før landskabet var klar
    const gemt = {};
    const bjælke = lavHentebjælke();
    bjælke.vent('Henter Europa …', () => aktiv);
    const skarpVagt = lavSkarphedVagt(); // skarpheden efter behov på touch, mens man står (som Stå på Mars)

    // ---------- Månen: kloden og landskabet i stedets retninger ----------
    const måne = new THREE.Group();
    gruppe.add(måne);
    const klode = lavMåneklode({ st: ST, R: RK });
    måne.add(klode.gruppe);
    let h0km = 0; // højden lige under stedet (km), når lagene er hentet
    const midt = new THREE.Vector3(0, -RK, 0); // klodens midte (km, stedets retninger)
    const Rc = () => RK + h0km; // afstanden fra midten til isen ved stedet
    const kamM = new THREE.Vector3(0, ØJE_KM, 0); // kameraet (km, stedets retninger)
    const kamQ = new THREE.Quaternion();
    const off = new THREE.Vector3(); // det punkt (km), der står i verdens midte
    let k = 1; // enheder pr. km
    const højdeAf = (p) => p.distanceTo(midt) - Rc();
    const skalaVed = (h) => Math.min(1, HIMMEL / Math.sqrt(Math.max(1e-9, 2 * Rc() * h + h * h)));

    // Tæppet: sort, til kloden er hentet (så man ikke ser den blive bygget), og toner så ud
    const tæppe = document.createElement('div');
    tæppe.className = 'maane-taeppe'; // til tests
    tæppe.style.cssText = 'position:fixed;pointer-events:none;background:#000;opacity:1;z-index:1';
    document.body.appendChild(tæppe);
    function dækHul() {
      const h = verden.hul;
      if (h) Object.assign(tæppe.style, { left: `${h.left}px`, top: `${h.top}px`, width: `${h.width}px`, height: `${h.height}px` });
    }
    dækHul();

    // ---------- Det, der står i scenen: ringens knap, navnene, højden og "Jupiter ›" ----------
    const ringKnap = document.createElement('button');
    ringKnap.className = 'maane-ring';
    ringKnap.type = 'button';
    ringKnap.hidden = true;
    ringKnap.setAttribute('aria-label', `${TEKST.ring}: land her`);
    ringKnap.innerHTML = `<span class="maane-ring-navn">${TEKST.ring}</span>`;
    ringKnap.addEventListener('click', () => trykRing());
    const højdeSkilt = document.createElement('p');
    højdeSkilt.className = 'maane-hoejde';
    højdeSkilt.hidden = true;
    const modJupiter = document.createElement('button');
    modJupiter.className = 'maane-mod';
    modJupiter.type = 'button';
    modJupiter.hidden = true;
    modJupiter.addEventListener('click', () => drejMod(...startBlik()));
    const navneLag = document.createElement('div');
    navneLag.className = 'maane-navne';
    const navneSkilte = [TEKST.modJupiter, TEKST.solen].map((t, i) => {
      const p = document.createElement('p');
      p.className = i === 0 ? 'maane-navn' : 'fl-skilt'; // (Jupiters navn står ved dens venstre kant, ikke over den)
      p.textContent = t;
      p.hidden = true;
      navneLag.append(p);
      return p;
    });
    vindue.append(ringKnap, højdeSkilt, modJupiter, navneLag);

    // Puslespillet (trin 2 og i laboratoriet)
    const pusle = lavPuslespil({
      forælder: vindue, mappe: new URL('maaner-landskab/', MAPPE), rolig: ROLIG,
      vedLagt: () => {},
      vedForbi: () => { if (kører()) forløbVink(STÅ_PÅ_MÅNERNE.vink.pusle); },
    });
    pusle.el.addEventListener('pointerdown', () => {
      // Et tryk på billedet, mens man gætter, er det samme som at gå i gang (stilguiden B4)
      if (kører() && trinNu === 'pusle' && forløbFase() === 'gæt') forløbRørt();
    });

    // ---------- Hentningen ----------
    // Kortene lægges i grafikkortet ét pr. billede (som ved Mars, G1 trin 3)
    let lægKø = null;
    const læg = (teksturer, videre) => { lægKø = { teksturer, videre }; };
    function lægÉt() {
      const kø = lægKø;
      if (kø.teksturer.length) verden.renderer.initTexture(kø.teksturer.shift());
      if (kø.teksturer.length || lægKø !== kø) return;
      lægKø = null;
      kø.videre();
    }
    hent(KORT, (t) => {
      if (!aktiv) return;
      klode.sætKort(t);
      kortHentet = true;
      if (!land) bjælke.vent('Henter isen på Europa …', () => aktiv);
    }, { farve: false, kanaler: 1, anisotropi: Math.min(8, verden.renderer.capabilities.getMaxAnisotropy()), fejl: () => { kortHentet = true; } });
    fetch(new URL(`maaner-landskab/${ST.json}`, MAPPE)).then((s) => s.json()).then((d) => {
      if (!aktiv) return;
      data = d;
      land = lavIsverden({ renderer: verden.renderer, data, hent, st: ST });
      land.gruppe.visible = false;
      måne.add(land.gruppe);
      gruppe.add(land.himmelGruppe);
      land.tid = ST.klokke;
      lavShadereFørst(land.gruppe, () => aktiv, { hovedtråd: false });
      land.gåTil(() => { hentet = true; h0km = land.højde / 1000; klode.sætH0(h0km); midt.set(0, -Rc(), 0); if (kortHentet) bjælke.færdig(); }, læg);
    }).catch(() => {});

    // Før landskabet kan vises: kortene i grafikkortet, shaderne og de første skygger, ét skridt pr. billede (som ved
    // Mars). Det sker i kredsløb, hvor kameraet står stille.
    function forbered() {
      if (lægKø) { lægÉt(); return; }
      if (!hentet || klar) return;
      if (!shadere) {
        shadere = 'i gang';
        lavShadereFørst(land.gruppe, () => aktiv, { færdig: () => { shadere = 'klar'; } });
        return;
      }
      if (shadere !== 'klar' || !land.forbered()) return;
      klar = true;
      bjælke.færdig();
      if (ventLand) { ventLand = false; land1(); }
    }

    // ---------- Kameraet ----------
    const fwd = new THREE.Vector3();
    const upv = new THREE.Vector3();
    const eu = new THREE.Euler(0, 0, 0, 'YXZ');
    const qFra = (kompas, vinkel, q = new THREE.Quaternion()) => q.setFromEuler(eu.set(vinkel * GRAD, -kompas * GRAD, 0));
    // Kameraet i verden ud fra kamM og kamQ (k og off sættes af den, der kalder)
    function anvend() {
      måne.scale.setScalar(k);
      måne.position.copy(off).multiplyScalar(-k);
      kamera.position.copy(kamM).sub(off).multiplyScalar(k);
      fwd.set(0, 0, -1).applyQuaternion(kamQ);
      upv.set(0, 1, 0).applyQuaternion(kamQ);
      kamera.up.copy(upv);
      orbit.target.copy(kamera.position).addScaledVector(fwd, 1e-4); // (styringen ser mod målet, så blikket bliver)
      kamera.quaternion.copy(kamQ);
      const h = Math.max(ØJE_KM, højdeAf(kamM));
      const nær = klem(0.3 * h * k, 0.0003, 40);
      if (Math.abs(kamera.near - nær) > nær * 0.01) { kamera.near = nær; kamera.updateProjectionMatrix(); }
    }
    // Pixel pr. radian midt i billedet, og hullets halve bredde og højde (radianer)
    function synsfelt() {
      const hul = verden.hul ?? { width: innerWidth, height: innerHeight };
      const f = innerHeight / 2 / Math.tan(THREE.MathUtils.degToRad(20));
      return { f, b: Math.atan(hul.width / 2 / f), h: Math.atan(hul.height / 2 / f), hul };
    }
    // Kredsløbet: kameraet over KREDSLØB-punktet, så Europa fylder ca. 86 % af hullet
    const tilM = (v) => { const [ø, n, o] = lokalt(ST, v); return new THREE.Vector3(ø, o, -n); };
    const retningKredsløb = (() => {
      const φ = KREDSLØB.bredde * GRAD, λ = KREDSLØB.længde * GRAD;
      return tilM([Math.cos(φ) * Math.cos(λ), Math.cos(φ) * Math.sin(λ), Math.sin(φ)]).normalize();
    })();
    const afstandKredsløb = () => { const s = synsfelt(); return Rc() / Math.sin(0.86 * Math.min(s.b, s.h)); };
    const D_MAKS = 9000; // km: så langt væk kan man zoome i kredsløb
    let kKredsløb = 1;
    let flyttet = false; // man har selv drejet eller zoomet i kredsløb
    function tilKredsløb(D = afstandKredsløb(), retning = retningKredsløb) {
      tilstand = 'kredsløb';
      flyvning = null;
      kKredsløb = HIMMEL / Math.sqrt(D_MAKS * D_MAKS - Rc() * Rc());
      k = kKredsløb;
      kamM.copy(midt).addScaledVector(retning, D);
      off.copy(kamM);
      måne.scale.setScalar(k);
      måne.position.copy(off).multiplyScalar(-k);
      kamera.position.set(0, 0, 0);
      kamera.up.copy(Y);
      orbit.target.copy(midt).sub(off).multiplyScalar(k);
      Object.assign(orbit, { minDistance: (Rc() + 250) * k, maxDistance: D_MAKS * k, enableZoom: true, rotateSpeed: 0.6, enabled: true });
      orbit.minPolarAngle = 0;
      orbit.maxPolarAngle = Math.PI;
      kamera.lookAt(orbit.target);
      kamQ.copy(kamera.quaternion);
      kamera.near = klem(0.3 * (D - Rc()) * k, 0.0003, 40);
      kamera.zoom = 1;
      kikkert = 1;
      kamera.updateProjectionMatrix();
      if (land) land.gruppe.visible = false;
      skarpVagt.slip();
      flyttet = false;
      visTilstand();
    }
    // I kredsløb: Styringen drejer kameraet om kloden. Bagefter flyttes verden, så kameraet står i midten igen.
    function følgKredsløb() {
      if (kamera.position.lengthSq() > 1e-12) {
        kamM.copy(off).addScaledVector(kamera.position, 1 / k);
        off.copy(kamM);
        orbit.target.sub(kamera.position);
        kamera.position.set(0, 0, 0);
        måne.position.copy(off).multiplyScalar(-k);
      }
      kamQ.copy(kamera.quaternion);
      const nær = klem(0.3 * højdeAf(kamM) * k, 0.0003, 40);
      if (Math.abs(kamera.near - nær) > nær * 0.01) { kamera.near = nær; kamera.updateProjectionMatrix(); }
    }
    orbit.addEventListener('start', vedStart);
    function vedStart() { if (tilstand === 'kredsløb') flyttet = true; }

    // ---------- Flyvningerne ----------
    let flyvning = null; // { pose(s, pos, q), t, T, op, færdig }
    // Fra kredsløb til isen (og omvendt): Højden falder jævnt i logaritmer (som en zoom), kameraet glider hen over stedet
    // (a: helt over det under ca. 40 km), og blikket går fra midten af kloden til lige ned og så op mod horisonten
    // (stedets blik og vinkel). Skærmens "op" peger først mod stedet (som i kredsløb, kompas ret0) og drejer så langsomt
    // mod blikket på jorden mellem ca. 60 og 3 km.
    function vejNed({ fra, ret, kompas, vinkel, hSlut = ØJE_KM }) {
      const u0 = fra.clone().sub(midt).normalize();
      const h0 = Math.max(1, fra.distanceTo(midt) - Rc());
      const l0 = Math.log(h0), l1 = Math.log(hSlut), l40 = Math.log(40);
      const qOrb = ret.clone();
      const qJord = new THREE.Quaternion();
      const dir = new THREE.Vector3();
      const qHen = new THREE.Quaternion().setFromUnitVectors(u0, Y);
      const ret0 = (Math.atan2(-u0.x, u0.z) / GRAD + 360) % 360; // retningen fra kameraet mod stedet set ovenfra
      const dRet = ((((kompas - ret0) % 360) + 540) % 360) - 180;
      const qId = new THREE.Quaternion();
      const qT = new THREE.Quaternion();
      const m = new THREE.Matrix4();
      return (s, pos, q) => {
        const l = l0 + (l1 - l0) * blødt(s);
        const h = Math.exp(l);
        const a = glat(klem((l0 - l) / Math.max(1e-6, l0 - l40)));
        qT.slerpQuaternions(qId, qHen, a);
        dir.copy(u0).applyQuaternion(qT);
        pos.copy(midt).addScaledVector(dir, Rc() + h);
        // Blikket på jorden: lige ned over 40 km, -32° ved 1,2 km og stedets vinkel i øjenhøjde
        let v;
        if (h >= 40) v = -90;
        else if (h >= 1.2) v = -90 + 58 * glat(klem((l40 - l) / (l40 - Math.log(1.2))));
        else { const t = klem((Math.log(1.2) - l) / (Math.log(1.2) - l1)); v = -32 + (vinkel + 32) * (1 - (1 - t) ** 2); }
        qFra(ret0 + dRet * glat(klem((Math.log(60) - l) / (Math.log(60) - Math.log(3)))), v, qJord);
        // Højt oppe: mod klodens midte (med stedets "op" opad, som styringen i kredsløb)
        if (a < 0.999) qOrb.setFromRotationMatrix(m.lookAt(pos, midt, Y));
        q.slerpQuaternions(qOrb, qJord, glat(klem((a - 0.3) / 0.45)));
        return h;
      };
    }
    // Fra isen op over puslespillet (og ned igen): Højden stiger jævnt i logaritmer, og over ca. 300 m glider kameraet
    // hen over billedets midte, mens blikket drejer, til nord er opad og det ser lige ned.
    function vejPusle({ kompas, vinkel, hTop }) {
      const midtP = new THREE.Vector3((PUSLE.øst[0] + PUSLE.øst[1]) / 2000, 0, -(PUSLE.nord[0] + PUSLE.nord[1]) / 2000);
      const l0 = Math.log(ØJE_KM), l1 = Math.log(hTop);
      const dk = ((((0 - kompas) % 360) + 540) % 360) - 180; // korteste vej til nord
      return (s, pos, q) => {
        const l = l0 + (l1 - l0) * blødt(s);
        const h = Math.exp(l);
        const w = glat(klem((l - Math.log(0.3)) / (l1 - Math.log(0.3))));
        pos.set(midtP.x * w, h, midtP.z * w);
        const d = glat(klem((l - l0) / (Math.log(2.5) - l0)));
        qFra(kompas + dk * d, vinkel + (-90 - vinkel) * d, q);
        return h;
      };
    }
    // Med "reducer bevægelse" (ROLIG) er flyvningen en toning (drejebogens afsnit 6): Tæppet toner ind, kameraet står
    // stille imens, hopper så til målet, og tæppet toner ud igen.
    const TON = 0.3;
    function flyv(pose, T, { op = false, færdig } = {}) {
      const f = { pose, t: op ? 1 : 0, T: ROLIG ? 1e9 : T, op, færdig, rolig: ROLIG };
      flyvning = f;
      if (ROLIG) {
        tæppe.style.transition = `opacity ${TON}s ease`;
        tæppe.style.opacity = '1';
        setTimeout(() => { if (aktiv && flyvning === f) f.T = 1e-6; }, TON * 1000 + 30);
      }
      orbit.enabled = false;
      Object.assign(orbit, { minDistance: 1e-4, maxDistance: 1e-4, enableZoom: false });
      lukFærdig();
      visTilstand();
    }
    const posNy = new THREE.Vector3();
    const qNy = new THREE.Quaternion();
    let højdeNu = 0;
    function kørFlyvning(dt) {
      const f = flyvning;
      f.t = klem(f.t + (f.op ? -dt : dt) / f.T);
      højdeNu = f.pose(f.t, posNy, qNy);
      kamM.copy(posNy);
      kamQ.copy(qNy);
      k = skalaVed(Math.max(højdeNu, ØJE_KM));
      off.copy(kamM);
      if (land) land.gruppe.visible = klar && højdeNu < LANDSKAB_FRA;
      anvend();
      if ((f.op && f.t <= 0) || (!f.op && f.t >= 1)) {
        flyvning = null;
        f.færdig?.();
        if (f.rolig) requestAnimationFrame(() => { if (aktiv && !flyvning) tæppe.style.opacity = '0'; });
      }
    }

    // Landingen: fra kredsløb (eller hvor kameraet er) ned på flagen med blikket mod Jupiter
    function land1() {
      if (tilstand !== 'kredsløb') return;
      if (!klar) { ventLand = true; bjælke.vent('Henter isen på Europa …', () => aktiv); return; }
      const [kompas, vinkel] = startBlik();
      tilstand = 'ned';
      landetT = -1;
      tiden('pause');
      skærm.classList.add('maane-flyver');
      fase(TEKST.sted(ST.navn), TEKST.flyver);
      flyv(vejNed({ fra: kamM.clone(), ret: kamQ.clone(), kompas, vinkel }), FLYV_TID.ned, { færdig: påIsen });
    }
    function trykRing() {
      if (tilstand !== 'kredsløb') return;
      if (kører() && forløbVenter() && forløbFase() === 'gæt') forløbRørt();
      land1();
    }
    // På isen: k = 1, kameraet står i (0, 1,7 m, 0), og man drejer hovedet (som L1)
    function påIsen() {
      tilstand = 'står';
      k = 1;
      off.set(0, 0, 0);
      kamM.set(0, ØJE_KM, 0);
      eu.setFromQuaternion(kamQ, 'YXZ');
      sætBlik(-eu.y / GRAD, eu.x / GRAD);
      Object.assign(orbit, { minDistance: 1e-4, maxDistance: 1e-4, enableZoom: false, rotateSpeed: -0.35 / kikkert, enabled: true });
      kamera.up.copy(Y);
      kamera.near = 0.0003;
      kamera.updateProjectionMatrix();
      if (land) land.gruppe.visible = true;
      landetT = 0;
      skarpVagt.start();
      fase(TEKST.sted(ST.navn), TEKST.stå);
      visTilstand();
    }
    function sætBlik(kompas, vinkel) {
      qFra(kompas, vinkel, kamQ);
      k = 1;
      off.set(0, 0, 0);
      anvend();
      kamera.up.copy(Y);
    }
    // Op i kredsløb igen (fra isen eller puslespillet)
    function op1(færdig) {
      if (tilstand === 'pusle' || tilstand === 'pusleOp') { pusleNed(() => op1(færdig)); return; }
      if (tilstand !== 'står') return;
      const [kompas, vinkel] = nuBlik();
      tilstand = 'op';
      skarpVagt.slip();
      fase('Europa', TEKST.op);
      // Vejen ned fra kredsløb, kørt baglæns (kompas og vinkel er blikket nu)
      const fraOrb = midt.clone().addScaledVector(retningKredsløb, afstandKredsløb());
      const mOrb = new THREE.Matrix4().lookAt(fraOrb, midt, Y);
      flyv(vejNed({ fra: fraOrb, ret: new THREE.Quaternion().setFromRotationMatrix(mOrb), kompas, vinkel }), FLYV_TID.op, { op: true, færdig: () => {
        tilKredsløb();
        færdig?.();
      } });
      kamera.zoom = 1;
      kikkert = 1;
      kamera.updateProjectionMatrix();
    }
    // Blikket nu (kompas og vinkel over vandret, grader)
    function nuBlik() {
      fwd.set(0, 0, -1).applyQuaternion(kamera.quaternion);
      return [(Math.atan2(fwd.x, -fwd.z) / GRAD + 360) % 360, Math.asin(klem(fwd.y, -1, 1)) / GRAD];
    }
    // Blikket ved ankomsten: stedets blik, men drejet og løftet, så hele Jupiter står i hullet mellem panelerne med lidt
    // luft (ellers står Jupiter i kanten og under knapperne på en smal skærm, fx en tablet på højkant)
    function startBlik() {
      const s = synsfelt();
      const halvB = s.b / GRAD, halvH = s.h / GRAD;
      const pladsB = JUP_R + 1.5, pladsH = JUP_R + 2.5; // (knapperne foroven)
      const kompas = halvB <= pladsB ? JUP.kompas : THREE.MathUtils.clamp(ST.blik, JUP.kompas + pladsB - halvB, JUP.kompas - pladsB + halvB);
      return [kompas, Math.max(ST.vinkel, JUP.højde + pladsH - halvH)];
    }
    // Drej hovedet mod et blik (0,8 s, "Jupiter ›")
    let drej = null;
    function drejMod(kompas, vinkel) {
      if (tilstand !== 'står') return;
      const [k0, v0] = nuBlik();
      drej = { k0, v0, dk: ((((kompas - k0) % 360) + 540) % 360) - 180, dv: vinkel - v0, t: ROLIG ? 1 : 0 };
      orbit.enabled = false;
    }

    // ---------- Puslespillet ----------
    let pusleHøjde = 40;
    function pusleTop() {
      // Så højt, at billedet fylder scenen (telefonen) eller er højst ca. 760 px bredt (tablet og pc)
      const s = synsfelt();
      const B = (PUSLE.øst[1] - PUSLE.øst[0]) / 1000, H = (PUSLE.nord[1] - PUSLE.nord[0]) / 1000;
      const maksB = s.hul.height > 500 ? Math.min(s.hul.width * 0.94, 760) : s.hul.width * 0.96;
      const pxKm = Math.min(maksB / B, (s.hul.height * 0.9) / H);
      return s.f / pxKm;
    }
    let pusleBlik = null; // blikket på isen, før kameraet steg op
    let labFærdig = false; // kortet "Puslespillet ✓" er vist (laboratoriet)
    function pusleOp(færdig) {
      if (tilstand !== 'står') return;
      pusleBlik = nuBlik();
      tilstand = 'pusleOp';
      skarpVagt.slip();
      pusle.nulstil();
      labFærdig = false;
      kamera.zoom = 1;
      kikkert = 1;
      kamera.updateProjectionMatrix();
      pusleHøjde = pusleTop();
      flyv(vejPusle({ kompas: pusleBlik[0], vinkel: pusleBlik[1], hTop: pusleHøjde }), FLYV_TID.pusle, { færdig: () => {
        tilstand = 'pusle';
        pusle.vis(true);
        fase(TEKST.sted(ST.navn), TEKST.pusle);
        visTilstand();
        færdig?.();
      } });
    }
    function pusleNed(færdig) {
      if (tilstand !== 'pusle' && tilstand !== 'pusleOp') return;
      pusle.vis(false);
      lukFærdig();
      const [kompas, vinkel] = pusleBlik ?? startBlik();
      tilstand = 'pusleNed';
      flyv(vejPusle({ kompas, vinkel, hTop: Math.max(højdeNu, pusleHøjde) }), FLYV_TID.pusle * 0.8, { op: true, færdig: () => { påIsen(); færdig?.(); } });
    }
    // Billedets kanter på skærmen (laget står præcis over landskabet, som kameraet ser lige ned på)
    const hjørne = new THREE.Vector3();
    function placerPusle() {
      const c = verden.renderer.domElement.getBoundingClientRect();
      const v = vindue.getBoundingClientRect();
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const ø of PUSLE.øst) for (const n of PUSLE.nord) {
        hjørne.set(ø / 1000, -((ø / 1000) ** 2 + (n / 1000) ** 2) / (2 * Rc()), -n / 1000).sub(off).multiplyScalar(k).project(kamera);
        const x = c.left + ((hjørne.x + 1) / 2) * c.width - v.left, y = c.top + ((1 - hjørne.y) / 2) * c.height - v.top;
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
      pusle.sætPlads({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 });
    }
    function lavPusleLab() {
      if (tilstand === 'står') pusleOp(() => pusle.start());
    }

    // ---------- Navnene, ringen og højden i scenen ----------
    const tP = new THREE.Vector3();
    const jupTop = new THREE.Vector3();
    // Et punkt i verden på skærmen (px i vinduet), eller null, hvis det er bag kameraet eller uden for billedet
    function påSkærm(p, margen = 0) {
      tP.copy(p).project(kamera);
      if (tP.z > 1) return null;
      const c = verden.renderer.domElement.getBoundingClientRect();
      const v = vindue.getBoundingClientRect();
      const x = c.left + ((tP.x + 1) / 2) * c.width - v.left, y = c.top + ((1 - tP.y) / 2) * c.height - v.top;
      if (x < -margen || y < -margen || x > v.width + margen || y > v.height + margen) return null;
      return [x, y, v];
    }
    const lokal = (v, ud) => ud.set(v[0], v[2], -v[1]); // fra [øst, nord, op] til verden
    const tilJ = lokal(jupiterSet(ST).retning, new THREE.Vector3());
    // Jupiters top i verden (skiltet står over den): lodret op fra midten, vinkelret på retningen mod Jupiter
    const jupOp = Y.clone().addScaledVector(tilJ, -tilJ.y).normalize();
    function jupiterTop(v) {
      return v.copy(kamera.position).addScaledVector(tilJ, 300).addScaledVector(jupOp, 300 * Math.tan((JUP_R + 0.5) * GRAD));
    }
    const jupVenstre = new THREE.Vector3().crossVectors(Y, tilJ).normalize();
    const jupiterKant = (v) => v.copy(kamera.position).addScaledVector(tilJ, 300).addScaledVector(jupVenstre, 300 * Math.tan(JUP_R * GRAD));
    let modJupiterT = 0;
    function opdaterScenen(dt) {
      // Ringen og dens knap (kun i kredsløb, når stedet vender mod kameraet)
      const iKredsløb = tilstand === 'kredsløb';
      let ringA = 0;
      if (iKredsløb && vist) {
        const D = kamM.distanceTo(midt);
        const s = synsfelt();
        const r = klem((30 * (D - Rc())) / (s.f * Rc()), 0.02, 0.14);
        const vender = tP.copy(kamM).normalize().y; // (stedet står i 0, og dets "op" er y)
        ringA = glat(klem((vender - 0.05) / 0.2));
        klode.ring(r, ringA, tid);
        const p = ringA > 0.3 ? påSkærm(tP.set(0, 0, 0).sub(off).multiplyScalar(k)) : null;
        ringKnap.hidden = !p;
        if (p) {
          const d = Math.max(56, 2.4 * r * Rc() * s.f / (D - Rc()));
          Object.assign(ringKnap.style, { left: `${p[0]}px`, top: `${p[1]}px`, width: `${d}px`, height: `${d}px` });
        }
      } else {
        ringKnap.hidden = true;
        klode.ring(0.05, flyvning && tilstand === 'ned' ? Math.max(0, 1 - flyvning.t * 4) : 0, tid);
      }
      // Højden under flyvningerne (øverst i midten)
      const flyver = Boolean(flyvning) && højdeNu > 0.004;
      if (flyver) {
        const t = TEKST.højde(højdeNu);
        if (højdeSkilt.textContent !== t) højdeSkilt.textContent = t;
      }
      if (højdeSkilt.hidden === flyver) højdeSkilt.hidden = !flyver;
      // Navnene (Jupiter og Solen), mens man står (kun i laboratoriet med "Navne", turen har sine egne skilte)
      const navne = tilstand === 'står' && !drej && navneTil() && !kørerForløb() && land;
      const ps = [navne ? påSkærm(jupiterKant(jupTop)) : null, navne && land.solSynlig > 0.5 ? påSkærm(tP.copy(land.sol).multiplyScalar(300).add(kamera.position)) : null];
      navneSkilte.forEach((el, i) => {
        const p = ps[i];
        if (el.hidden !== !p) el.hidden = !p;
        if (p) Object.assign(el.style, { left: `${p[0]}px`, top: `${p[1] - (i === 1 ? 12 : 0)}px` });
      });
      // "Jupiter ›": når Jupiter har været helt uden for billedet et øjeblik, mens man står
      if (tilstand === 'står' && !drej && landetT > 3) {
        const p = påSkærm(tP.copy(kamera.position).addScaledVector(tilJ, 300), 40);
        modJupiterT = p ? 0 : modJupiterT + dt;
      } else modJupiterT = 0;
      const vis = modJupiterT > 1.2;
      if (modJupiter.hidden === vis) modJupiter.hidden = !vis;
      if (vis) {
        const [kompas] = nuBlik();
        const venstre = ((((JUP.kompas - kompas) % 360) + 540) % 360) - 180 < 0;
        const t = venstre ? `‹ ${TEKST.modJupiter}` : `${TEKST.modJupiter} ›`;
        if (modJupiter.textContent !== t) { modJupiter.textContent = t; modJupiter.classList.toggle('venstre', venstre); }
      }
    }

    // ---------- Bjælken og Indstillinger ----------
    const styring = [];
    let tidsSkyder = null;
    let sidstTilstand = null;
    function solenBagJupiter() {
      if (!land) return;
      land.tid = formørkelsenStarter(ST) - 0.25; // ca. 3,8° før Solen rører Jupiter
      tidsSkyder?.sæt?.(land.tid);
      tiden('spil');
      fase(TEKST.sted(ST.navn), TEKST.formørkelse);
    }
    function knap1() {
      if (tilstand === 'kredsløb') land1();
      else if (tilstand === 'står') op1();
      else if (tilstand === 'pusle') pusleNed();
    }
    function visTilstand() {
      skærm.classList.toggle('maane-flyver', tilstand === 'ned' || (tilstand === 'står' && landetT >= 0 && landetT < 2.2));
      if (tilstand === sidstTilstand) return;
      sidstTilstand = tilstand;
      const t1 = tilstand === 'kredsløb' || tilstand === 'ned' ? KNAP.land : tilstand === 'pusle' || tilstand === 'pusleOp' || tilstand === 'pusleNed' ? KNAP.ned : KNAP.op;
      tidsSkyder = { skyder: true, navn: KNAP.klokke, min: 0, max: 24, trin: 0.02, værdi: land?.tid ?? ST.klokke, vis: klokken, ændring: (t) => { if (land) land.tid = t; } };
      styring.splice(0, styring.length,
        { tekst: t1, handling: knap1, deaktiv: () => Boolean(flyvning) || !vist },
        { tekst: KNAP.pusle, handling: lavPusleLab, deaktiv: () => tilstand !== 'står' || Boolean(drej) },
        { tekst: KNAP.formørkelse, handling: solenBagJupiter, deaktiv: () => tilstand !== 'står' },
        tidsSkyder,
        navneKnap(() => {}),
      );
      opdaterKnapper();
      if (tilstand === 'kredsløb' && vist) fase('Europa', TEKST.kredsløb);
    }
    // Kun med ?maal: kontakter i måleren, så en måling på tabletten kan skille delene ad
    function måleKontakter() {
      globalThis.atomlabMålerKontakter?.('Stå på månerne', [
        { navn: 'Isklumper og rimfrost', til: true, skift: (til) => land?.nærTest(til) },
        { navn: 'Skarphed 1,0', til: false, skift: (til) => skarpVagt.manuel(til ? 1 : null) },
      ]);
    }
    function opdaterForklaring() {
      forklaring(`<p>Klokken på Europa er delt i 24 lige store dele af et døgn, som varer 3,55 af vores døgn. ▶ lader dagen gå (ca. ${GANGE(DAG_TID.spil)} gange hurtigere end i virkeligheden).</p>`);
    }

    // ---------- Kikkerten (mens man står): rul med musen eller knib med to fingre ----------
    const fingre = new Map();
    let knibStart = null;
    function zoom(f) {
      kikkert = THREE.MathUtils.clamp(kikkert * f, 1, 6);
      kamera.zoom = kikkert;
      kamera.updateProjectionMatrix();
      orbit.rotateSpeed = -0.35 / kikkert;
    }
    const vedHjul = (h) => {
      if (tilstand !== 'står' || drej) return;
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
      if (tilstand === 'står' && fingre.size === 2 && knibStart) zoom((knibStart.z * knibAfstand()) / knibStart.d / kikkert);
    };
    const vedFingerOp = (h) => { fingre.delete(h.pointerId); if (fingre.size < 2) knibStart = null; };
    const lærred = verden.renderer.domElement;
    lærred.addEventListener('wheel', vedHjul, { passive: false });
    lærred.addEventListener('pointerdown', vedFingerNed);
    addEventListener('pointermove', vedFingerFlyt);
    addEventListener('pointerup', vedFingerOp);
    addEventListener('pointercancel', vedFingerOp);

    // ---------- Turen "Stå på månerne" (L2: trin 1-2 på Europa) ----------
    const kører = () => kørerForløb() === STÅ_PÅ_MÅNERNE.id;
    let trinNu = null;
    let ventVink = 0;
    let tilLab = false;
    function gåTil(mål) {
      // En knap med data-gaa: gaa.js' lytter på hele siden tager den (som Land med Huygens)
      const b = document.createElement('button');
      b.dataset.gaa = mål;
      b.hidden = true;
      skærm.append(b);
      b.click();
      b.remove();
    }
    const FL_DEL = {
      trin: {
        land: {
          start: () => {
            trinNu = 'land';
            ventVink = 10;
            pusle.vis(false);
            if (tilstand === 'kredsløb') { if (!flyttet) tilKredsløb(); }
            else if (tilstand === 'står' || tilstand.startsWith('pusle')) op1();
          },
          knapper: [],
          // Billedet først (stilguiden A6): Så kommer ca. 2 s efter, at kameraet står på isen
          færdig: () => tilstand === 'står' && landetT >= 2.2,
          visMig: () => { if (tilstand === 'kredsløb') land1(); else if (flyvning && !flyvning.op && !flyvning.rolig) flyvning.T = Math.min(flyvning.T, 3); },
          skilte: () => (tilstand === 'står' ? [{ tekst: TEKST.jupiter, punkt: (v) => jupiterTop(v), når: 'så' }] : []),
        },
        pusle: {
          start: () => {
            trinNu = 'pusle';
            ventVink = 12;
            if (tilstand === 'står') pusleOp();
            else if (tilstand === 'pusle') { pusle.nulstil(); pusle.vis(true); }
            else if (tilstand === 'kredsløb') { tilstand = 'står'; påIsen(); pusleOp(); }
          },
          knapper: [],
          mærke: 'Puslespillet',
          // Så kommer, når ryggene har lyst op
          færdig: () => pusle.lagt && pusle.test().ryg > 1.3,
          visMig: () => {
            if (tilstand === 'står') pusleOp(() => pusle.løs());
            else if (tilstand === 'pusle') pusle.løs();
            else if (flyvning) flyvning.færdig = ((f) => () => { f?.(); pusle.løs(); })(flyvning.færdig);
          },
        },
      },
      slutTekst: () => STÅ_PÅ_MÅNERNE.slut,
      // Vejene videre (drejebogens afsnit 5): "Under isen" (eller Europa ved Jupiter, hvis den tur er taget), Leg frit og
      // Tag turen igen
      get veje() {
        return [
          fremgang.forløbTaget(UNDER_ISEN.id)
            ? { tekst: 'Se Europa ved Jupiter', primær: true, gør: () => gåTil('solsystem:jupiter:europa') }
            : { tekst: 'Under isen', primær: true, gør: () => ctx.vælgFænomen('underisen') },
          { tekst: 'Leg frit', her: true, gør: () => requestAnimationFrame(() => { if (aktiv) { centrerVindue(); tilLab = false; } }) },
          { tekst: 'Tag turen igen', her: true, gør: () => requestAnimationFrame(() => { if (aktiv) { tilLab = false; startTur(); } }) },
        ];
      },
      layout: () => {
        if (tilstand === 'kredsløb' && !flyttet) tilKredsløb();
        if (tilstand === 'pusle') { pusleHøjde = pusleTop(); const [kompas, vinkel] = pusleBlik ?? [0, -3]; vejPusle({ kompas, vinkel, hTop: pusleHøjde })(1, kamM, kamQ); k = skalaVed(pusleHøjde); off.copy(kamM); anvend(); }
      },
      slut: () => {
        tilLab = true;
        trinNu = null;
        ventVink = 0;
        // Fra puslespillet ned på isen igen (bag kortet "Det så du")
        if (tilstand === 'pusle' || tilstand === 'pusleOp') pusleNed();
      },
    };
    function startTur() {
      if (!aktiv) return;
      startForløb(STÅ_PÅ_MÅNERNE, FL_DEL);
    }
    if (tagVentForløb([STÅ_PÅ_MÅNERNE.id]) || starterSelv(STÅ_PÅ_MÅNERNE)) requestAnimationFrame(() => requestAnimationFrame(startTur));

    // ---------- Hvert billede (også under pause) ----------
    const qPol = new THREE.Quaternion();
    const qDrej = new THREE.Quaternion();
    const polRet = new THREE.Vector3();
    const midtFraKam = new THREE.Vector3();
    const kamProxy = { position: kamM };
    function hvertBillede(dt) {
      if (!aktiv) return;
      tid += dt;
      if (!startet) {
        startet = true;
        verden.målAfstand = null;
        Object.assign(gemt, {
          min: orbit.minDistance, max: orbit.maxDistance, zoom: orbit.enableZoom, drej: orbit.rotateSpeed, auto: orbit.autoRotate,
          polMin: orbit.minPolarAngle, polMaks: orbit.maxPolarAngle, nær: kamera.near, eksponering: verden.renderer.toneMappingExposure,
          glød: verden.glød?.enabled ?? true,
        });
        orbit.autoRotate = false;
        if (verden.glød) verden.glød.enabled = false;
        tiden('pause'); // klokken står stille, når man ankommer (▶ lader dagen gå)
        tilKredsløb();
      }
      dækHul();
      if (land && !klar) forbered();
      // Tæppet toner ud, når kloden er hentet
      if (!vist && kortHentet && land) {
        vist = true;
        opdaterForklaring();
        måleKontakter();
        sidstTilstand = null;
        visTilstand();
        requestAnimationFrame(() => {
          tæppe.style.transition = `opacity ${ROLIG ? 0.01 : 0.8}s ease`;
          tæppe.style.opacity = '0';
        });
      }
      // Kameraet
      if (flyvning) kørFlyvning(dt);
      else if (tilstand === 'kredsløb') følgKredsløb();
      else if (drej) {
        drej.t = klem(drej.t + dt / 0.8);
        const e = glat(drej.t);
        sætBlik(drej.k0 + drej.dk * e, drej.v0 + drej.dv * e);
        if (drej.t >= 1) { drej = null; orbit.enabled = true; }
      } else if (tilstand === 'står') { kamM.copy(kamera.position); kamQ.copy(kamera.quaternion); }
      if (tilstand === 'står' && landetT >= 0) {
        landetT += dt;
        if (landetT > 2.2 && landetT - dt <= 2.2) visTilstand();
      }
      if (tilstand === 'pusle') placerPusle();
      pusle.opdater(dt);
      // I laboratoriet: et kort "Puslespillet ✓" med vejen ned igen, når ryggene har lyst op (stilguiden B16)
      if (!kørerForløb() && tilstand === 'pusle' && pusle.lagt && pusle.test().ryg > 1.4 && !labFærdig) {
        labFærdig = true;
        visFærdig(skærm, { titel: 'Puslespillet', tekst: TEKST.lagt, veje: [
          { tekst: KNAP.ned, primær: true, gør: () => pusleNed() },
          { tekst: 'Forfra', gør: () => { labFærdig = false; pusle.nulstil(); pusle.start(); } },
        ] });
      }
      // Trin 2: Flagerne bliver gule og flyttes, når man har gættet (eller rørt billedet)
      if (kører() && trinNu === 'pusle' && tilstand === 'pusle' && pusle.fase === 'billede' && forløbFase() !== 'gæt') pusle.start();
      // "Det så du": kameraet sænker sig ned på isen igen bag kortet (drejebogens afsnit 6, trin 2: "Bagefter")
      if (kører() && forløbFase() === 'slut' && tilstand === 'pusle') pusleNed();
      // Lyset, himlen og stjernerne
      if (land) {
        if (tilstand === 'står' && !drej) skarpVagt.opdater();
        const h = Math.max(ØJE_KM, højdeAf(kamM));
        const w = tilstand === 'kredsløb' ? 1 : glat(klem((Math.log(h) - Math.log(3)) / (Math.log(400) - Math.log(3))));
        const eks = land.eksponering() * (1 - w) + EKS_KREDSLØB * w;
        verden.renderer.toneMappingExposure = eks;
        midtFraKam.copy(midt).sub(kamM);
        land.opdater(kamera, eks, kamProxy, midtFraKam);
        klode.lys(land.sol, land.solLys, land.jupLys);
        // Stjernerne: himlens nordpol står over den nordlige horisont i en vinkel lig med bredden, og himlen drejer om den
        const b = ST.bredde * GRAD;
        polRet.set(0, Math.sin(b), -Math.cos(b));
        qPol.setFromUnitVectors(Y, polRet);
        qDrej.setFromAxisAngle(Y, -(land.tid / 24) * Math.PI * 2);
        drejHimmel(qPol.multiply(qDrej));
      }
      if (vist) opdaterScenen(dt);
      // Vinkene, mens trinet venter
      if (kører() && forløbVenter() && ventVink > 0 && (ventVink -= dt) <= 0) {
        if (trinNu === 'land' && tilstand === 'kredsløb') forløbVink(STÅ_PÅ_MÅNERNE.vink.land);
        else if (trinNu === 'pusle' && pusle.fase === 'spil') forløbVink(STÅ_PÅ_MÅNERNE.vink.pusle);
      }
    }

    return {
      styring,
      hurtig: `ca. ${GANGE(DAG_TID.hurtig)} gange hurtigere end i virkeligheden`,
      tempo(t) { tempo = t; },
      altid: hvertBillede,
      // Kaldes kun, når tiden går: dagen går (et døgn på DAG_TID sekunder)
      opdater(dt) {
        if (!land) return;
        land.tid += (dt * 24) / (tempo === 'hurtig' ? DAG_TID.hurtig : DAG_TID.spil);
        tidsSkyder?.sæt?.(land.tid);
      },
      stop() {
        aktiv = false;
        if (kører()) stopForløb();
        lukFærdig();
        bjælke.fjern();
        tæppe.remove();
        ringKnap.remove();
        højdeSkilt.remove();
        modJupiter.remove();
        navneLag.remove();
        pusle.stop();
        skærm.classList.remove('maane-flyver');
        skarpVagt.slip();
        globalThis.atomlabMålerKontakter?.('', null);
        orbit.removeEventListener('start', vedStart);
        lærred.removeEventListener('wheel', vedHjul);
        lærred.removeEventListener('pointerdown', vedFingerNed);
        removeEventListener('pointermove', vedFingerFlyt);
        removeEventListener('pointerup', vedFingerOp);
        removeEventListener('pointercancel', vedFingerOp);
        if (startet) {
          Object.assign(orbit, { minDistance: gemt.min, maxDistance: gemt.max, enableZoom: gemt.zoom, rotateSpeed: gemt.drej, autoRotate: gemt.auto, enabled: true });
          orbit.minPolarAngle = gemt.polMin;
          orbit.maxPolarAngle = gemt.polMaks;
          kamera.up.copy(Y);
          kamera.near = gemt.nær;
          kamera.zoom = 1;
          kamera.updateProjectionMatrix();
          verden.renderer.toneMappingExposure = gemt.eksponering;
          if (verden.glød) verden.glød.enabled = gemt.glød;
        }
        drejHimmel(null);
        if (land) {
          land.frigiv();
          land.stop();
          gruppe.remove(land.himmelGruppe);
        }
        klode.stop();
        fase(null);
        forklaring('');
      },
      // Kun til tests
      test: {
        ...forløbTest(),
        start: startTur,
        tilstand: () => tilstand,
        vist: () => vist,
        klar: () => klar,
        stillet: () => tilstand === 'står' && !flyvning,
        land: () => (land && land.klar ? land.test() : null),
        kamera: () => {
          fwd.set(0, 0, -1).applyQuaternion(kamera.quaternion);
          return {
            højde: tilstand === 'står' ? kamera.position.y * 1000 : højdeAf(kamM) * 1000, near: kamera.near, zoom: kamera.zoom, eksponering: verden.renderer.toneMappingExposure, glød: verden.glød?.enabled ?? null,
            kompas: (THREE.MathUtils.radToDeg(Math.atan2(fwd.x, -fwd.z)) + 360) % 360, vinkel: THREE.MathUtils.radToDeg(Math.asin(fwd.y)), k,
            ret: kamM.clone().sub(midt).normalize().toArray(), afstand: kamM.distanceTo(midt),
          };
        },
        // Landskabet vises, ringen og dens knap, og højden
        scenen: () => ({ landskab: Boolean(land?.gruppe.visible), ring: !ringKnap.hidden, højde: højdeSkilt.hidden ? null : højdeSkilt.textContent, modJupiter: !modJupiter.hidden, navne: navneSkilte.map((e) => !e.hidden), flyver: Boolean(flyvning) }),
        // Står Jupiters midte inden for hullet mellem panelerne?
        jupiterSes: () => Boolean(påSkærm(tP.copy(kamera.position).addScaledVector(tilJ, 300))),
        ringPå: () => { const r = ringKnap.getBoundingClientRect(); return ringKnap.hidden ? null : [r.left + r.width / 2, r.top + r.height / 2, r.width]; },
        land1, op1, trykRing, pusleOp: lavPusleLab, pusleNed,
        // Gør den igangværende flyvning færdig
        hop: () => { if (flyvning) flyvning.T = 1e-6; },
        // Stil flyvningen ned på et bestemt sted (0-1) og hold den dér (til billeder af nedstigningen)
        flyvTil: (s) => { if (tilstand === 'kredsløb') land1(); if (flyvning) { flyvning.t = s; flyvning.T = 1e9; } },
        pusle: () => pusle.test(),
        pusleFlyt: (nr, x, y) => pusle.flytTil(nr, x, y),
        pusleSkærm: (nr) => pusle.påSkærm(nr),
        pusleLøs: () => pusle.løs(),
        // Kig i en retning (kompas og vinkel over vandret, grader) og med kikkerten (1-6)
        kig: (kompas, vinkel, z = 1) => { sætBlik(kompas, vinkel); zoom(z / kikkert); },
        klokke: (t) => { if (land) { land.tid = t; tidsSkyder?.sæt?.(land.tid); } return land?.tid ?? null; },
        solenBagJupiter,
        formørkelse: () => formørkelsenStarter(ST),
        veje: () => FL_DEL.veje.map((v) => v.tekst),
      },
    };
  },
};
