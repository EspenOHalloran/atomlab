// "Stå i Danmark" sat ind i Årstiderne (aarstider.js): hentningen, dykket fra kloden ned i haven, lyset, kameraets plads og oprydningen.
// - forbered() henter og bygger haven i småbidder, mens man ser på noget andet. åbn() dykker, også hvis den ikke er klar: Så venter skyen
//   for kameraet ("Henter haven …"), og efter VENT sekunder kommer de enkle former i stedet.
// - Dykket: kameraet flyver ned mod Danmark på kloden (NED s), en lys sky dækker billedet, og bag den skiftes scenen. Man lander tæt på barnet,
//   så man ser, hvem man er, og så trækker kameraet sig ud til hele haven. Med "reducer bevægelse" toner det bare over.
// - På telefoner bliver man stående tæt på barnet, for hele kuplen er for lille til, at man kan se skyggen vokse ("Hele haven" viser den).
// - Rummet (rum) er skjult, mens haven ses. Scenens fælles lys og himlens lys er skiftet ud imens og stilles tilbage bagefter.
// - Haven bliver liggende, til man forlader Årstiderne (stop), så det går hurtigt at komme tilbage. Skyggekortet tegnes kun, mens den ses.

import * as THREE from 'three';
import { verden, ROLIG } from '../scene3d.js';
import { lavHentebjælke } from '../hentning.js';
import { lavShadereFørst } from '../solsystem/shadere.js';
import { hentHaven, lavDanmark } from './staa-i-danmark.js';
import { pxVed1 } from './aarstider-dele.js';
import { lavBane } from './staa-i-danmark-bane.js';
import { HØJDE } from '../data/staa-i-danmark.js';

const VENT = 6; // sekunder, før de enkle former kommer frem i stedet
const SHADERE = 1.5; // sekunder: så længe må shaderne højst tage
const NED = 1.0, SKY = 0.4, BLIV = 0.7; // sekunder: flyveturen ned, skyen ind og ud, og hvor længe man står ved barnet
const RAD = Math.PI / 180, JUNI = 172, DEC = 355;
// Kameraet ser fra vest, så syd er til højre. az og el som i aarstider-dele.js (0 = fra syd). Tæt på må man ikke komme om bag huset
const HELE = { az: -109 * RAD, el: 13 * RAD, mindst: 15, mest: 170, sving: Infinity }, NÆR = { az: -114 * RAD, el: 9 * RAD, mindst: 3.2, mest: 13, sving: 68 * RAD };

// gruppe: fænomenets gruppe. rum: det, der skjules imens. danmark(v, k): Danmarks plads på kloden (k = 0: klodens midte, 1: overfladen). skift(inde): kaldes bag skyen, når scenen
// skifter. færdig(): kameraet må passe billedet ind. nyNær(): man er gået tæt på barnet eller ud igen. bogstaver(): skiltenes højde i px
export function lavHaven({ gruppe, rum, danmark, skift, færdig, nyNær, bogstaver }) {
  const { scene, renderer, kamera, styring } = verden;
  const bjælke = lavHentebjælke(), lærred = renderer.domElement;
  const slør = Object.assign(document.createElement('div'), { className: 'haven-sky' });
  slør.style.cssText = 'position:fixed;inset:0;pointer-events:none;opacity:0;background:radial-gradient(circle at 50% 42%, #f4f9ff, #b9d6f3 60%, #86b3e2)';
  slør.hidden = true;
  lærred.after(slør);
  let aktiv = true, inde = false, nær = false, have = null, bane = null, klar = null, vent = null, før = null;
  let fase = null; // { navn: 'ned' | 'sky' | 'frem' | 'bliv' | 'op', t }
  const LILLE = () => Math.min(innerWidth, innerHeight) < 500;
  let bilerTil = false, bilerNu = 0; // de to lysende biler ved siden af skyggen (turens sidste trin)
  const v = new THREE.Vector3(), midt = new THREE.Vector3(), fraMål = new THREE.Vector3(), fraPos = new THREE.Vector3(), hen = new THREE.Quaternion(), INGEN = new THREE.Quaternion();
  const billede = () => new Promise((løs) => requestAnimationFrame(() => løs(aktiv)));

  function forbered() {
    klar ??= (async () => {
      const sent = new Promise((løs) => { vent = () => setTimeout(løs, VENT * 1000, 'sent'); });
      let filer = null;
      try {
        const svar = await Promise.race([hentHaven(), sent]);
        if (svar === 'sent') console.warn('Haven tog for lang tid at hente. De enkle former bruges.'); else filer = svar;
      } catch (fejl) { console.warn('Haven kunne ikke hentes:', fejl); }
      if (!aktiv) return false;
      const ny = await lavDanmark(renderer, filer, { pust: billede });
      if (!ny || !aktiv) { ny?.frigiv(); return false; }
      have = ny;
      bane = lavBane(have.KUPPEL);
      have.gruppe.add(bane.gruppe);
      // Shaderne laves, før haven ses, med det lys og de skygger, den skal bruge. Den er ikke i scenen endnu, så Solen kun tælles med én gang
      const g = { miljø: scene.environment, skygger: renderer.shadowMap.enabled };
      scene.environment = have.tegnLys(0, true); renderer.shadowMap.enabled = true;
      await new Promise((løs) => { setTimeout(løs, SHADERE * 1000); lavShadereFørst(have.gruppe, () => aktiv, { hovedtråd: false, færdig: løs }); if (!inde) { scene.environment = g.miljø; renderer.shadowMap.enabled = g.skygger; } });
      if (!aktiv) return false;
      have.gruppe.visible = false;
      gruppe.add(have.gruppe);
      return true;
    })();
    return klar;
  }

  // Lyset og grænserne for kameraet. Scenens egne lamper slukkes med styrken, ikke med visible (så skulle alle shadere laves om)
  function tænd() {
    før = { lamper: scene.children.filter((o) => o.isLight).map((o) => [o, o.intensity]), miljø: scene.environment, styrke: scene.environmentIntensity, skygger: renderer.shadowMap.enabled };
    for (const [o] of før.lamper) o.intensity = 0;
    renderer.shadowMap.enabled = true;
    scene.environment = have.tegnLys(0, true); scene.environmentIntensity = 1;
  }
  function sluk() {
    if (!før) return;
    for (const [o, s] of før.lamper) o.intensity = s;
    Object.assign(scene, { environment: før.miljø, environmentIntensity: før.styrke });
    renderer.shadowMap.enabled = før.skygger;
    før = null;
  }
  function grænser(g) {
    Object.assign(styring, g ? { minDistance: g.mindst, maxDistance: g.mest, maxPolarAngle: 88 * RAD, minPolarAngle: 12 * RAD, minAzimuthAngle: g.az - g.sving, maxAzimuthAngle: g.az + g.sving }
      : { minDistance: 4, maxDistance: 250, maxPolarAngle: Math.PI, minPolarAngle: 0, minAzimuthAngle: -Infinity, maxAzimuthAngle: Infinity });
  }
  function byt(til) {
    inde = til; nær = false;
    rum.visible = !til; have.gruppe.visible = til;
    if (til) tænd(); else sluk();
    grænser(til ? HELE : null);
    skift(til);
  }
  // (kameraets plads huskes i forhold til kloden, så det kan flyve uden om den, hvis Danmark er på den anden side)
  const start = (navn) => { fase = { navn, t: 0 }; danmark(midt, 0); fraMål.copy(styring.target).sub(midt); fraPos.copy(kamera.position).sub(midt); };
  const sky = (x) => { slør.style.opacity = x; slør.hidden = x <= 0; };

  function åbn() {
    if (inde && fase?.navn === 'op') { sky(0); fase = null; færdig(); return; } // (fortrudt, før skyen lukkede)
    if (inde || (fase && fase.navn !== 'klode')) return;
    forbered();
    vent?.();
    bjælke.vent('Henter haven …', () => aktiv && !inde);
    verden.målAfstand = null; styring.autoRotate = false; styring.minDistance = 0.3;
    start(ROLIG ? 'sky' : 'ned');
  }
  function luk({ straks = false } = {}) {
    if (!inde) { if (straks && fase) { fase = null; sky(0); bjælke.færdig(); grænser(null); færdig(); } return; }
    if (straks) { fase = null; sky(0); byt(false); færdig(); } else start('op');
  }

  // Kører dykket. Giver sand, mens det er haven, der styrer kameraet
  function kørDyk(dt) {
    if (!fase) return false;
    const f = fase;
    f.t += dt;
    if (f.navn === 'ned') { // ned mod Danmark, og skyen kommer til sidst
      const e = Math.min(1, f.t / NED), k = e * e;
      danmark(midt, 0); danmark(v).sub(midt);
      styring.target.lerpVectors(fraMål, v, Math.min(1, e * 1.6)).add(midt);
      const langt = fraPos.length(), radius = v.length();
      hen.setFromUnitVectors(kamera.position.copy(fraPos).normalize(), v.normalize());
      kamera.position.applyQuaternion(hen.slerpQuaternions(INGEN, hen, e * (2 - e))).multiplyScalar(langt + (radius * 1.35 - langt) * k).add(midt);
      sky(Math.max(0, (f.t - NED + SKY) / SKY));
      if (e >= 1) start('sky');
    } else if (f.navn === 'sky') { // bag skyen: venter på haven, og så skiftes scenen
      const x = Math.min(1, ROLIG ? f.t / SKY : 1);
      sky(x);
      if (x >= 1 && have?.gruppe.parent) {
        bjælke.færdig();
        byt(true);
        if (!ROLIG) { // man lander tæt på barnet
          styring.target.set(0.6, 1.3, -0.7);
          kamera.position.copy(styring.target).add(v.set(Math.sin(NÆR.az) * Math.cos(NÆR.el), Math.sin(NÆR.el), Math.cos(NÆR.az) * Math.cos(NÆR.el)).multiplyScalar(9.5));
          grænser({ ...HELE, mindst: 3 });
        } else stilNær(LILLE());
        start('frem');
      }
    } else if (f.navn === 'frem') { // skyen forsvinder (det første billede tegner skygger og shadere, så det tæller ikke med)
      if (f.t - dt === 0) f.t = 0.001;
      sky(Math.max(0, 1 - f.t / SKY));
      if (f.t >= SKY) { if (ROLIG) { fase = null; sky(0); } else start('bliv'); }
    } else if (f.navn === 'bliv') {
      sky(0);
      if (f.t >= BLIV) { fase = null; stilNær(LILLE()); }
    } else if (f.navn === 'op') {
      sky(Math.min(1, f.t / SKY));
      if (f.t >= SKY) { byt(false); færdig(); start('klode'); }
    } else { sky(Math.max(0, 1 - f.t / SKY)); if (f.t >= SKY) { fase = null; sky(0); } return false; }
    return Boolean(fase);
  }

  // Det, der skal kunne ses, til pasIRude: haven, Solen i juni og december og skiltene (str(afstand) er bogstavernes højde i rummet)
  function ting(d, str) {
    if (nær) { // barnet, skiltet "dig" over det og skyggens skilt i græsset
      const { dig, skygge } = bane.skilte, b = str(d), om = (p, x, y) => p.clone().add(v.set(0, y * b, x * b)), h = dig.sprite.position, g = skygge.sprite.position;
      return [[new THREE.Vector3(0, 0, 0.7), new THREE.Vector3(0, 0, -3)], [om(h, -3, 1.4), om(h, 3, 0)], [om(g, -4.6, 0), om(g, 4.6, -1.5)]];
    }
    const s = str(d), K = have.KUPPEL, rand = [];
    for (let i = 0; i < 12; i++) rand.push(new THREE.Vector3(have.MIDT + Math.cos(i * 30 * RAD) * K, i % 2 ? -0.6 : 0, Math.sin(i * 30 * RAD) * K));
    rand.push(new THREE.Vector3(have.MIDT, K, 0));
    return [rand, ...[JUNI, DEC].map((dag) => { const p = bane.solPlads(dag); return [p.clone().add(v.set(0, 1.4 + s * 1.5, -s * 4.8)), p.clone().add(v.set(0, 0, s * 4.8))]; }),
      ...['nord', 'syd'].map((n) => { const p = bane.skilte[n].sprite.position; return [p.clone().add(v.set(0, s * 0.7, -s * 1.5)), p.clone().add(v.set(0, -s * 0.7, s * 1.5))]; })];
  }
  const vinkler = () => (nær ? NÆR : HELE);

  function stilNær(til) { nær = til; grænser({ ...vinkler(), mindst: 3, mest: HELE.mest }); nyNær(); færdig(); }
  function sætNær(til) { if (inde && nær !== til) stilNær(til); }

  // Et tryk på barnet (ikke et træk) flyver tæt på eller ud igen. Barnet er lille, så et tryk i nærheden tæller
  let ned = null;
  const vedNed = (h) => { ned = { x: h.clientX, y: h.clientY, tid: h.timeStamp }; };
  const påSkærmen = (y) => { const p = v.set(0, y, 0).project(kamera); return [((p.x + 1) / 2) * innerWidth, ((1 - p.y) / 2) * innerHeight]; };
  const vedOp = (h) => {
    if (!inde || fase || !ned || Math.hypot(h.clientX - ned.x, h.clientY - ned.y) > 8 || h.timeStamp - ned.tid > 500) return;
    const [x, y0] = påSkærmen(0), y1 = påSkærmen(HØJDE)[1], halv = Math.max(26, (y0 - y1) * 0.35);
    if (Math.abs(h.clientX - x) < halv && h.clientY > y1 - 22 && h.clientY < y0 + 22) sætNær(!nær);
  };
  // Kun til tests: hvor de synlige skilte begynder og slutter på skærmen (px fra venstre)
  const kanter = () => Object.fromEntries(Object.entries(bane.skilte).filter(([, k]) => k.sprite.visible).map(([navn, { sprite: q }]) => {
    v.copy(q.position).applyMatrix4(kamera.matrixWorldInverse);
    const halv = (q.scale.x / 2) * pxVed1() / -v.z, x = ((v.copy(q.position).project(kamera).x + 1) / 2) * innerWidth;
    return [navn, [Math.round(x - halv * 2 * q.center.x), Math.round(x + halv * 2 * (1 - q.center.x))]];
  }));
  lærred.addEventListener('pointerdown', vedNed); lærred.addEventListener('pointerup', vedOp);

  return {
    forbered, åbn, luk, kørDyk, ting, vinkler,
    inde: () => inde,
    dykker: () => Boolean(fase),
    nær: () => nær,
    // Tæt på barnet eller ud til hele haven (kameraet stilles af færdig)
    sætNær,
    // Turen siger "næsten så lang som to biler": To lysende omrids af biler viser det
    biler: (til) => { bilerTil = til; },
    // Kameraet er på plads: nu gælder de rigtige grænser
    påPlads() { if (inde && !fase) grænser(vinkler()); },
    // Hvert billede: datoen, lyset og skiltene
    opdater(dt, dag) {
      if (!inde) return;
      have.sæt(dag); bane.sæt(dag);
      scene.environment = have.tegnLys(dt);
      have.tydelig(nær ? 0.04 : 0.2);
      bane.skilteTil(bogstaver(), nær);
      const mål = bilerTil && dag > 345 ? 1 : 0;
      bilerNu = ROLIG ? mål : bilerNu + Math.max(-dt / 0.4, Math.min(dt / 1.2, mål - bilerNu));
      bane.biler(bilerNu, nær);
    },
    stop() {
      aktiv = false; fase = null;
      sluk(); if (inde) grænser(null);
      inde = false;
      rum.visible = true;
      bjælke.færdig(); slør.remove();
      lærred.removeEventListener('pointerdown', vedNed); lærred.removeEventListener('pointerup', vedOp);
      bane?.frigiv(); have?.frigiv();
      have = bane = null;
    },
    test: () => ({ inde, kanter: inde ? kanter() : null, nær, fase: fase?.navn ?? null, nød: have?.nød ?? null, regnet: have && { ...have.regnet }, skygger: renderer.shadowMap.enabled, biler: bilerNu, barn: inde ? [...påSkærmen(0), ...påSkærmen(HØJDE)] : null,
      skilte: bane && Object.fromEntries(Object.entries(bane.skilte).map(([n, s]) => [n, s.tekst()[0]])), målt: (dag) => have.måltSkygge(dag), uniforms: have && Object.fromEntries(['uLoev', 'uGul', 'uRim'].map((n) => [n, have.uniforms[n].value])) }),
  };
}
