// Lys og farver (#lys, docs/plan-lys.md): en del i verdenen Elektricitet. Turen "Flammens stregkode" (fire trin) og et
// laboratorium: seks salte i en flamme, en lampe og rør med hydrogen, helium og neon foran en sprække og et prisme. I turen står
// kun tre salte og ét rør på bordet. "Sammenlign" lægger to stregkoder over hinanden (js/lys/striber.js).
// Trin 4 viser Solens kant under formørkelsen i 1868 (js/lys/solkant.js), og man lægger sine stregkoder under Solens streger.
// Bordet i 3D står i js/lys/bord.js, linjerne og panelets tekster i js/data/lys.js, turens tekster i js/data/forloeb/lys.js.
// Man trækker en ske med salt hen i flammen eller en lyskilde hen foran sprækken, eller trykker på den. Hver stregkode, man
// har set, gemmes på tavlen øverst til venstre (kun så længe man er i delen).
// De mørke streger (kun i laboratoriet): Står flammen med natrium, lithium eller kalium foran sprækken, stiller lampen sig bag den
// (bagFlammen), og Solens lys er en kilde for sig (spejlet).
// De tre udfordringer (UDFORDRINGER i js/data/lys.js) bor i en fold til venstre og foregår i "Sammenlign".
// "Elektronens trin" (dyk, fra kortet "Hvorfor har hvert grundstof sine egne streger?") dykker ind i røret med hydrogen til ét atom og
// trappen (js/lys/trin.js).

import * as THREE from 'three';
import { verden, sætVindue, passerTilBoks, fokusPå, stopKamera, begrænsDrejning, ROLIG } from './scene3d.js';
import { lyd } from './lyd.js';
import { rydBeskeder } from './beskeder.js';
import { lukHvorfor, visHvorfor } from './lag.js';
import { tagVentForløb, tagVentLys } from './gaa.js';
import { startForløb, stopForløb, visFærdig, lukFærdig, færdigInfo, starterSelv, kørerForløb, forløbVenter, forløbRørt, forløbVink, forløbFase, forløbTest, lavTurKnap } from './forloeb.js';
import { STREGKODE } from './data/forloeb/lys.js';
import { SALTE, FYRSALTE, ALLE_SALTE, GÅDESALTE, RØR, STREGKODER, PANEL, KORT, UDFORDRINGER, FALD, TRIN, SOLKANT, SOLSVAR, HELIUM_GUL, NATRIUM_TO, LUP, FARVE, påSkala, mørkKode, mereOm, ærligtOm } from './data/lys.js';
import { lavLysbord, KILDE, BAG, TIL, LYS_Y, vægPunkt } from './lys/bord.js';
import { lavElektronTrin, PAUSE_EFTER, DYK_TID } from './lys/trin.js';
import { lavSolkant, SOL_R, SOL_STED } from './lys/solkant.js';
import { stregHtml, kodeHtml, lavSammenlign } from './lys/striber.js';
import { lavFyrværkeri } from './lys/fyrvaerkeri.js';
import { lavShadereFørst } from './solsystem/shadere.js';
import { lavKontakt } from './kontakt.js';
import { visSti } from './sti.js';
import { introKører } from './introflag.js';

const $ = (id) => document.getElementById(id);
const FANG = 52; // px: så tæt på en ting skal fingeren være for at tage fat …
const MÅL = 74; // … og så tæt på målet falder den selv på plads (stilguiden B5)
const TAVLE = 4; // så mange af de seneste stregkoder står på tavlen (resten findes i "Sammenlign")
const NAVN = {
  ...Object.fromEntries(ALLE_SALTE.map((id) => [id, `Salt med ${id}`])), lampe: 'Lampe', flamme: 'Den gule flamme', solen: 'Spejl med sollys', blandet: 'Blandet salt', lilla: 'Ukendt salt',
  ...Object.fromEntries(Object.entries(RØR).map(([id, gas]) => [id, `Rør med ${gas}`])),
};

let bord = null;
let aktiv = false;
let trin = null; // turens trin, mens den kører
let prøvet = new Set(); // saltene, der har været i flammen i dette trin
let koder = []; // stregkoderne på tavlen, i den rækkefølge man så dem
let træk = null; // { ting, id, plan } mens en finger holder noget
let timere = [];
let panelVist = '';
let lysFør = null; // det, der gik gennem prismet i sidste billede (til lyden, når lampen tændes)
let nyKode = null; // stregkoden, der lige er kommet på tavlen (toner ind)
let solkant = null; // formørkelsen (laves først, når turen er nået til trin 3)
let vedSolen = false; // kameraet ser på Solens kant (trin 4)
let drej = null; // { fra, til, tid } mens kameraet drejer mellem bordet og Solen
const sol = { valgt: null, lagt: new Set(), ur: 0, løs: null }; // trin 4: stregkoden under Solens streger, og dem, man har prøvet
const mærker = new Map(); // id → et lille navn i scenen
let sidsteRør = 'roer'; // røret, knappen "Røret" stiller frem
let fyrværkeri = null; // raketten, når man finder et af fyrværkeriets salte
let hul = null; // mærket ved den mørke streg på væggen
let saml = null; // "Sammenlign" (js/lys/striber.js) …
let samlKontakt = null; // … og kontakten til den
let udf = null; // udfordringen, der er i gang: { u, samlFør, løst, bevist, ur, kort }
const klaret = new Set(); // … og dem, man har løst (kun så længe man er i delen, og til "Forfra")
let atomet = null; // atomet og trappen (js/lys/trin.js, laves første gang) …
let dyk = null; // … og "Elektronens trin", mens den er i gang: { fase: 'vælg' | 'ind' | 'sværm' | 'nær' | 'ud', ur, venter, set, kort, sidst, tryk, s }
const trinMærker = {}; // navnene ved trappen og atomet
const stråle = new THREE.Raycaster();
const tV = new THREE.Vector3();
const tV2 = new THREE.Vector3();

const vent = (ms, f) => timere.push(setTimeout(f, ms));
// "Næste ›" viser handlingen, når bordet er fremme. Mens det hentes, ville saltene ellers skifte, uden at man så det
const nårKlar = (f) => (bord.klar() ? f() : vent(150, () => nårKlar(f)));
function rydTimere() {
  for (const t of timere) clearTimeout(t);
  timere = [];
}

export function lav() {
  lavTurKnap($('lys'), [STREGKODE], () => startTur());
  bord = lavLysbord();
  bord.gruppe.visible = false;
  verden.scene.add(bord.gruppe);
  fyrværkeri = lavFyrværkeri();
  bord.gruppe.add(fyrværkeri.gruppe);
  for (const id of Object.keys(NAVN)) {
    const m = document.createElement('p');
    m.className = `lys-mærke${GÅDESALTE.includes(id) ? ' lys-gåde' : ''}`;
    m.innerHTML = NAVN[id].replace('Salt med ', '<span>Salt med </span>').replace('Rør med ', '<span class="rør">Rør med </span>').replace('Spejl med ', '<span>Spejl med </span>'); // (i laboratoriet og på lave skærme kun "Natrium", style.css)
    m.hidden = true;
    $('lysVindue').append(m);
    mærker.set(id, m);
  }
  hul = document.createElement('p');
  hul.className = 'lys-mærke lys-hul';
  hul.hidden = true;
  $('lysVindue').append(hul);
  for (const id of ['trin1', 'trin2', 'top', 'atom']) {
    trinMærker[id] = Object.assign(document.createElement('p'), { className: 'lys-mærke lys-trin-mærke', hidden: true });
    $('lysVindue').append(trinMærker[id]);
  }
  $('lysTrinValg').innerHTML = FALD.map((f, i) => `<button data-fald="${i}"><b>${stregHtml(f.nm, '', [f.nm - 1, f.nm + 1])}</b><span>${f.navn}</span></button>`).join('');
  $('lysTrinValg').addEventListener('click', (h) => {
    const b = h.target.closest('[data-fald]');
    if (b) vælgFald(Number(b.dataset.fald));
  });
  $('lysTrinLuk').addEventListener('click', () => { lyd.klik(); lukTrin(); });
  for (const b of document.querySelectorAll('[data-lys-kilde]')) b.addEventListener('click', () => { lyd.klik(); vælgKilde(b.dataset.lysKilde === 'roer' ? sidsteRør : b.dataset.lysKilde); });
  for (const b of document.querySelectorAll('[data-lys-gas]')) b.addEventListener('click', () => { lyd.klik(); vælgKilde(b.dataset.lysGas); });
  for (const b of document.querySelectorAll('[data-lys-salt]')) b.addEventListener('click', () => { lyd.klik(); vælgSalt(b.dataset.lysSalt); });
  saml = lavSammenlign($('lysSaml'), (id) => (id === 'lampe' ? 'Lampen' : STREGKODER[id].navn));
  samlKontakt = lavKontakt($('lysSamlKnap'));
  $('lysSamlKnap').addEventListener('click', () => { lyd.klik(); slutTrin(false); if (udf) slutUdf(false); else visSammenlign(!samlKontakt.til); });
  $('lysUdfListe').innerHTML = UDFORDRINGER.map((u) => `<button class="knap lille svag" data-lys-udf="${u.id}">${u.navn}</button>`).join('');
  $('lysUdfListe').addEventListener('click', (h) => {
    const b = h.target.closest('[data-lys-udf]');
    if (!b) return;
    lyd.klik();
    if (udf?.u.id === b.dataset.lysUdf) slutUdf();
    else startUdf(b.dataset.lysUdf);
  });
  $('lysUdfLuk').addEventListener('click', () => { lyd.klik(); slutUdf(); });
  $('lysUdfSvar').addEventListener('click', (h) => {
    const b = h.target.closest('[data-svar]');
    if (b) svarUdf(Number(b.dataset.svar));
  });
  $('lysForfra').addEventListener('click', () => { lyd.klik(); forfra(); });
  $('lysHjælp').addEventListener('click', () => { lyd.klik(); $('hjælpLys').classList.remove('skjult'); });
  $('lysHjælpTur').addEventListener('click', () => {
    lyd.klik();
    $('hjælpLys').classList.add('skjult');
    startTur();
  });
  $('lysHvorfor').innerHTML = KORT.map((k) => `<button class="hvorfor" data-lys-kort="${k.id}">${k.spørgsmål}</button>`).join('');
  $('lysHvorfor').addEventListener('click', (h) => {
    const b = h.target.closest('[data-lys-kort]');
    if (b) visKort(b.dataset.lysKort, b);
  });
  lavTræk();
  lavSolTræk();
}

export function start() {
  aktiv = true;
  sætVindue($('lysVindue'));
  verden.styring.autoRotate = false;
  verden.opdateringer.add(opdater);
  for (const m of mærker.values()) m.hidden = true;
  bord.vis(true);
  visSti('lys');
  forfra();
  kamera();
  const sted = tagVentLys(); // et link til et bestemt sted starter ikke turen
  if (tagVentForløb([STREGKODE.id]) || (!sted && starterSelv(STREGKODE))) startTur();
  else if (sted === 'trin') nårKlar(startTrin);
}

export function stop() {
  stopForløb(); // kalder DEL.slut
  aktiv = false;
  slip();
  slutTrin(false);
  slutUdf(false);
  rydTimere();
  stopKamera();
  begrænsDrejning(null);
  verden.opdateringer.delete(opdater);
  bord.vis(false);
  bord.ring(false);
  fyrværkeri.stop();
  visSolkant(false);
  $('hjælpLys').classList.add('skjult');
}

function opdater(dt) {
  if (!bord.klar()) { // (bordet fra Blender hentes)
    $('lys').classList.add('sol-venter'); // (ellers står skiltene om Solen uden noget at pege på)
    return panel();
  }
  bord.opdater(dt, verden.kamera);
  const s = bord.iFlammen();
  if (s) prøvet.add(s);
  const lys = bord.lyset();
  if (lys !== lysFør && (lys === 'lampe' || lys === 'solen') && !STREGKODER[lysFør]?.salt) lyd.tændes();
  lysFør = lys;
  if (bord.fremme() && STREGKODER[lys] && !koder.includes(lys) && !introKører()) {
    koder.push(lys);
    lyd.proton();
    nyKode = lys;
    tegnTavle();
    nyKode = null;
    if (!trin && FYRSALTE.includes(lys)) fyrværkeri.affyr(FARVE[lys].map((x) => x ** 2.2), !$('lysSaml').hidden);
  }
  if (fyrværkeri.opdater(dt)) lyd.klaret();
  if (!trin && !udf && !dyk) saml.opdater(bord.fremme() ? lys : null, koder);
  opdaterUdf(dt, lys);
  opdaterTrin(dt, lys);
  bord.ring(ringVises(), træk?.id === 'lampe' && kanBag() ? BAG : KILDE);
  if (solkant) {
    solkant.opdater(dt);
    bord.åbnVæg(solkant.åben());
    if (trin === 'solkant') opdaterSol(dt);
  }
  drejKamera(dt);
  tegnMærker();
  panel();
}

// ---------- Kameraet ----------
// Kameraet står foran bordet og lidt oppe, så man ser viften fra siden og væggen skråt. Er billedet højt og smalt, går det længere om bag
// kilden, så bordet strækker sig væk fra en i stedet for på tværs.
function vinkler() {
  const f = verden.hul.width / Math.max(1, verden.hul.height);
  const t = THREE.MathUtils.clamp((1.35 - f) / 0.75, 0, 1); // 0 på en bred skærm, 1 på en telefon på højkant
  return { om: 0.08 + 0.55 * t, op: 0.42 + 0.18 * t };
}
const HELE = [[-7.5, 0, 3.6], [-4.6, 0, 3.9], [-3.6, 2.5, -3], [KILDE.x, 2.8, 0], ...[380, 780].flatMap((nm) => [0.1, 3.9].map((y) => vægPunkt(nm, y).toArray()))];
const STEDER = {
  hele: HELE,
  lab: [...HELE, [-6.7, 3.3, -3.5], [-0.2, 0, 3.9]], // laboratoriet: også rørene bagest og kobberet
  labLav: [...HELE, [-6.7, 3.3, -3.5], [-7.2, -1.5, 3.9], [-0.2, -1.5, 3.9]], // … og på lave skærme plads til navnene i to rækker
  salte: [[-7.8, 0, 3.4], [-4.2, 0, 3.6], [-6.3, 2.9, 1.9], [-7.2, 1.6, 3], [-4.3, 1.6, 3.4]],
  streger: [[KILDE.x - 0.7, 0, 0.8], [KILDE.x - 0.7, 3.5, 0], ...HELE.slice(4)], // "Elektronens trin": røret med hydrogen og væggen
  lys: [[-6.9, 0, 2.2], [-6.3, 2.8, 1.9], [KILDE.x, 0, 0.6], ...HELE.slice(4)], // trin 2: flammen, der venter, og væggen
};

// Et sted som kassen fokusPå bruger: midten og de halve mål set fra kameraets retning
const sted = (navn) => pasInd((STEDER[navn] ?? HELE).map((x) => new THREE.Vector3(...x)), vinkler());
function pasInd(p, { om, op }) {
  const ret = new THREE.Vector3(-Math.sin(om) * Math.cos(op), Math.sin(op), Math.cos(om) * Math.cos(op));
  const højre = new THREE.Vector3(Math.cos(om), 0, Math.sin(om));
  const opad = new THREE.Vector3().crossVectors(ret, højre);
  const mål = p.reduce((s, v) => s.add(v), new THREE.Vector3()).divideScalar(p.length);
  const kasse = [6, 3];
  // Det, der er tæt på kameraet, fylder mere: Midten og kassen regnes om med perspektivet et par gange
  const t = Math.tan(THREE.MathUtils.degToRad(verden.kamera.fov / 2));
  for (let i = 0; i < 6; i++) {
    const { width: b, height: h } = verden.hul;
    const d = Math.max((kasse[0] * innerHeight) / (t * b), (kasse[1] * innerHeight) / (t * h)) * 1.06;
    const q = p.map((v) => {
      const w = v.clone().sub(mål);
      const k = d / Math.max(2, d - w.dot(ret));
      return [w.dot(højre) * k, w.dot(opad) * k];
    });
    const [x0, x1] = [Math.min(...q.map((a) => a[0])), Math.max(...q.map((a) => a[0]))];
    const [y0, y1] = [Math.min(...q.map((a) => a[1])), Math.max(...q.map((a) => a[1]))];
    kasse[0] = (x1 - x0) / 2;
    kasse[1] = (y1 - y0) / 2;
    mål.addScaledVector(højre, (x0 + x1) / 2).addScaledVector(opad, (y0 + y1) / 2);
  }
  return { ret, om, op, mål, kasse: [kasse[0] * 1.03, kasse[1] * 1.03] };
}

// Drejer kameraet hen i retningen for skærmens form (uden at zoome) og sætter grænserne for, hvor meget man kan dreje
function ret(s) {
  drej = null;
  const { kamera: k, styring } = verden;
  const d = Math.max(k.position.distanceTo(styring.target), 6);
  Object.assign(styring, { minAzimuthAngle: -s.om - 0.55, maxAzimuthAngle: -s.om + 0.55, minPolarAngle: Math.PI / 2 - s.op - 0.35, maxPolarAngle: Math.PI / 2 - Math.max(0.08, s.op - 0.3) });
  k.position.copy(styring.target).addScaledVector(s.ret, d);
}

// Fra bordet til Solens kant og tilbage drejer kameraet i en blød bue (fokusPå flytter målet og afstanden imens)
function retBlødt(s) {
  const { styring } = verden;
  const fra = { om: -styring.getAzimuthalAngle(), op: Math.PI / 2 - styring.getPolarAngle() };
  if (ROLIG) return ret(s);
  Object.assign(styring, { minAzimuthAngle: -Infinity, maxAzimuthAngle: Infinity, minPolarAngle: 0.1, maxPolarAngle: Math.PI / 2 });
  drej = { fra, til: s, tid: 0 };
}
function drejKamera(dt) {
  if (!drej) return;
  drej.tid += dt / 1.7;
  if (drej.tid >= 1) return ret(drej.til);
  const k = THREE.MathUtils.smootherstep(drej.tid, 0, 1);
  const om = THREE.MathUtils.lerp(drej.fra.om, drej.til.om, k), op = THREE.MathUtils.lerp(drej.fra.op, drej.til.op, k);
  const { kamera: kam, styring } = verden;
  const d = kam.position.distanceTo(styring.target);
  kam.position.copy(styring.target).add(tV.set(-Math.sin(om) * Math.cos(op), Math.sin(op), Math.cos(om) * Math.cos(op)).multiplyScalar(d));
}

// Solens kant: Kameraet ser lige på væggens åbning, og Solen står midt i det, der er frit over Solens streger
function solSted() {
  const h = Math.max(1, verden.hul.height);
  const dæk = Math.min(0.6 * h, $('lysSol').offsetHeight + 12);
  const halv = (1.55 * SOL_R * h) / (h - dæk);
  const om = Math.atan2(TIL.x, -TIL.z), op = 0.2;
  const retning = new THREE.Vector3(-Math.sin(om) * Math.cos(op), Math.sin(op), Math.cos(om) * Math.cos(op));
  return { ret: retning, om, op, mål: SOL_STED.clone().setY(SOL_STED.y - (dæk / h) * halv), kasse: [1.5 * SOL_R, halv] };
}

function kamera() {
  const s = labSted();
  verden.styring.target.copy(s.mål);
  ret(s);
  passerTilBoks(...s.kasse);
}

// Laboratoriet. Står "Sammenlign" øverst i scenen, passes bordet ind under den
function labSted() {
  const { width: b, height: h } = verden.hul;
  const dæk = $('lysSaml').hidden ? 0 : Math.min(0.5 * h, $('lysSaml').offsetHeight + 10);
  const s = sted(h - dæk < 420 ? 'labLav' : 'lab');
  if (!dæk) return s;
  const halv = Math.max((s.kasse[1] * h) / (h - dæk), (s.kasse[0] * h) / Math.max(1, b));
  const opad = new THREE.Vector3(Math.sin(s.om) * Math.sin(s.op), Math.cos(s.op), -Math.cos(s.om) * Math.sin(s.op));
  return { ...s, mål: s.mål.clone().addScaledVector(opad, (dæk / h) * halv), kasse: [s.kasse[0], halv] };
}

function visSammenlign(til) {
  samlKontakt.sæt(til);
  if ($('lysSaml').hidden === !til) return;
  $('lysSaml').hidden = !til;
  tegnTavle();
  tilLab();
}
// Kameraet glider hen, så bordet kan ses under "Sammenlign" (eller i hele scenen)
function tilLab() {
  if (trin || kørerForløb()) return;
  const s = labSted();
  retBlødt(s);
  fokusPå({ mål: s.mål, kasse: s.kasse });
}

// ---------- Udfordringerne ----------
// "Sammenlign" åbner med spørgsmålet over stregkoderne og svarene under dem, og udfordringens salt kommer på bordet. Et forkert svar
// siger, hvad der ikke passer. Et rigtigt lægger beviset under stregkoden, en raket springer, og så kommer kortet med "✓".
function startUdf(id) {
  if (trin || kørerForløb()) return;
  slutTrin(false);
  const samlFør = udf ? udf.samlFør : samlKontakt.til;
  slutUdf(samlFør);
  const u = UDFORDRINGER.find((x) => x.id === id);
  udf = { u, samlFør, løst: false, bevist: false, ur: 0, kort: false };
  saml.ryd();
  bord.gådesalt(u.salt ?? null);
  tegnUdf();
  $('lysUdfListe').closest('details').open = true; // (også når den startes fra "Det så du", så man kan se, hvor den bor)
  $('lys').scrollTo({ top: 0, behavior: ROLIG ? 'auto' : 'smooth' }); // (på telefonen er folden længere nede end scenen)
  if (samlKontakt.til) tilLab(); // (feltet er blevet højere)
  else visSammenlign(true);
}

// samlTil: om "Sammenlign" skal stå åben bagefter (som før udfordringen)
function slutUdf(samlTil = udf?.samlFør) {
  if (!udf) return;
  udf = null;
  lukFærdig();
  if (GÅDESALTE.includes(træk?.id)) slip();
  bord.gådesalt(null);
  koder = koder.filter((id) => !GÅDESALTE.includes(id));
  saml.ryd();
  tegnUdf();
  tegnTavle();
  if (samlTil && samlKontakt.til) tilLab();
  else visSammenlign(Boolean(samlTil));
}

function tegnUdf() {
  const u = udf?.u;
  $('lysSaml').classList.toggle('udfordring', Boolean(u));
  $('lysUdfTop').hidden = !u;
  $('lysUdfSvar').hidden = !u;
  $('lysUdfSpørg').textContent = u?.spørgsmål ?? '';
  $('lysUdfSvar').innerHTML = u ? u.svar.map((s, i) => `<button data-svar="${i}">${s.tekst}</button>`).join('') : '';
  $('lysUdfAntal').textContent = klaret.size ? `${klaret.size} af ${UDFORDRINGER.length} ✓` : '';
  for (const b of $('lysUdfListe').children) {
    const { lysUdf: id } = b.dataset;
    b.classList.toggle('valgt', id === u?.id);
    b.setAttribute('aria-pressed', String(id === u?.id));
    b.textContent = `${UDFORDRINGER.find((x) => x.id === id).navn}${klaret.has(id) ? ' ✓' : ''}`;
  }
}

function svarUdf(nr) {
  if (!udf || udf.løst) return;
  const s = udf.u.svar[nr];
  const b = $('lysUdfSvar').children[nr];
  if (s.under && koder.includes(udf.u.lys)) saml.læg(s.under);
  if (!s.rigtig) {
    b.classList.add('forkert');
    lyd.elektron();
    saml.sig(s.nej);
    return;
  }
  b.classList.add('rigtig');
  lyd.proton();
  udf.løst = true;
}

// Udfordringens lys foran sprækken: saltet i flammen eller Solens spejl
const udfPlads = (u) => u.kilde ?? 'flamme';
function opdaterUdf(dt, lys) {
  if (!udf) return;
  const { u } = udf;
  if (udf.kort) {
    if (!færdigInfo()) slutUdf(); // (kortet er lukket ved siden af)
    return;
  }
  const set = koder.includes(u.lys);
  const kan = [...new Set([...(u.kort ? [u.lys, ...u.kort] : koder), ...(udf.løst ? [u.bevis] : [])])].filter((id) => id !== 'lampe' && (id !== u.lys || set));
  saml.opdater(bord.fremme() ? lys : null, kan, { først: set || udf.løst ? '' : u.vink, mangler: u.såVink });
  if (!udf.løst || træk) return;
  if (bord.plads() !== udfPlads(u) || (u.salt && bord.salt() !== u.salt)) {
    if (u.salt) vælgSalt(u.salt);
    else vælgKilde(u.kilde);
  }
  if (lys !== u.lys || !bord.fremme()) return;
  if (!udf.bevist) {
    udf.bevist = true;
    saml.læg(u.bevis, u.mærk);
    fyrværkeri.affyr(FARVE[u.raket].map((x) => x ** 2.2), true);
  }
  udf.ur += dt;
  if (udf.ur < 3.2) return;
  udf.kort = true;
  klaret.add(u.id);
  tegnUdf();
  $('lysUdfSvar').children[u.svar.findIndex((s) => s.rigtig)].classList.add('rigtig');
  const næste = UDFORDRINGER.find((x) => !klaret.has(x.id));
  visFærdig($('lys'), {
    titel: u.titel, tekst: u.tekst,
    veje: næste
      ? [{ tekst: 'Næste udfordring ›', primær: true, gør: () => startUdf(næste.id) }, { tekst: 'Leg videre', gør: () => slutUdf() }]
      : [{ tekst: 'Leg videre', primær: true, gør: () => slutUdf() }],
  });
}

// ---------- "Elektronens trin" ----------
// Røret med hydrogen stilles frem, og feltet nederst beder om at trykke på en af de fire streger. Så dykker kameraet ind i røret til ét
// atom (et skær af rørets lys dækker skiftet, og så suser en sværm af atomer forbi), og hvert tryk viser faldet, stregen kommer fra.
// Efter alle fire kommer kortet med "✓". Med "reducer bevægelse" er der ingen sværm.
function startTrin() {
  if (!aktiv) return;
  if (trin || kørerForløb()) stopForløb();
  slutTrin(false);
  slutUdf(false);
  visSammenlign(false);
  slip();
  if (!atomet) {
    atomet = lavElektronTrin(bord, { landet: (nr) => { dyk?.set.add(nr); lyd.proton(); tegnTrin(); } });
    bord.gruppe.add(atomet.gruppe);
    lavShadereFørst(atomet.gruppe, () => aktiv, { alle: true }); // (så det ikke hakker midt i dykket)
  }
  sidsteRør = 'roer';
  bord.stil('roer');
  dyk = { fase: 'vælg', ur: 0, venter: null, set: new Set(), kort: false, sidst: null, tryk: null, b: verden.hul.width, h: verden.hul.height };
  tegnTrin();
  tegnTavle();
  $('lys').scrollTo({ top: 0, behavior: ROLIG ? 'auto' : 'smooth' });
  tilTrin();
}

// Kameraet: først røret og væggen, og inde ved atomet trappen og stregerne over (eller ved siden af) den. Feltet nederst holdes fri
function trinSted() {
  const { width: b, height: h } = verden.hul;
  const dæk = Math.min(0.45 * h, $('lysTrin').offsetHeight + 14);
  let s;
  if (dyk.fase === 'nær' || dyk.fase === 'sværm') {
    const form = b / Math.max(1, h - dæk);
    const ved = form > 1.8;
    atomet.stil(ved, THREE.MathUtils.clamp((1.6 - form) / 0.6, 0, 1));
    s = pasInd([...atomet.kanter(), ...[380, 780].flatMap((nm) => [0.5, 3.1].map((y) => vægPunkt(nm, y)))], { om: Math.atan2(TIL.x, -TIL.z), op: ved ? 0.2 : 0.5 });
  } else s = sted('streger');
  const halv = Math.max((s.kasse[1] * h) / (h - dæk), (s.kasse[0] * h) / Math.max(1, b));
  const opad = new THREE.Vector3(Math.sin(s.om) * Math.sin(s.op), Math.cos(s.op), -Math.cos(s.om) * Math.sin(s.op));
  return { ...s, opad, dæk, mål: s.mål.clone().addScaledVector(opad, -(dæk / h) * halv), kasse: [s.kasse[0], halv] };
}
function tilTrin() {
  const s = trinSted();
  if (dyk.fase === 'nær') ret(s);
  else retBlødt(s);
  fokusPå({ mål: s.mål, kasse: s.kasse });
}

// Gennem sværmen: Kameraet flyver i en svag bue hen mod atomet, hurtigst først. ur er sekunder fra starten
const NÆR = 4.4; // så tæt på atomet stopper det, før det går tilbage, og trappen og væggen kommer frem
const vejen = (ur) => (1 - Math.min(1, ur / DYK_TID)) ** 1.9;
function flyvGennem(dt) {
  const { kamera: kam, styring } = verden;
  const k = vejen(dyk.ur), { ret: r, om, opad, dæk } = dyk.s;
  const d = NÆR + (atomet.sværm.LANGT - NÆR) * k;
  // (målet ligger lidt under atomet, så det står midt i det, der er frit over feltet)
  atomet.punkt('kerne', styring.target).addScaledVector(opad, (-dæk / innerHeight) * Math.tan(THREE.MathUtils.degToRad(kam.fov / 2)) * d);
  kam.position.copy(styring.target).addScaledVector(r, d)
    .add(tV.set(Math.cos(om), 0, Math.sin(om)).multiplyScalar(1.5 * Math.sin(k * 2.6))).add(tV.set(0, -0.8 * k, 0));
  atomet.sværm.opdater(dt, dt ? ((atomet.sværm.LANGT - NÆR) * (vejen(dyk.ur - dt) - k)) / dt : 0);
}
function stilSværm() {
  dyk.s = trinSted();
  ret(dyk.s);
  atomet.sværm.stil(atomet.punkt('kerne', tV), dyk.s.ret);
}

function vælgFald(nr) {
  if (!dyk || dyk.fase === 'ud') return;
  lyd.elektron();
  lukFærdig();
  dyk.venter = nr;
  tegnTrin();
}

function opdaterTrin(dt, lys) {
  if (!dyk) return;
  dyk.ur += dt;
  const { fase } = dyk;
  if (fase === 'vælg' && dyk.venter !== null && lys === 'hydrogen' && bord.fremme()) {
    // Ind i røret: Kameraet flyver helt tæt på, og rørets lys fylder billedet
    Object.assign(dyk, { fase: 'ind', ur: 0 });
    drej = null;
    fokusPå({ mål: KILDE.clone().setY(LYS_Y), kasse: [0.3, 0.3] });
    $('lysDyk').classList.add('til');
  } else if (fase === 'ind' && dyk.ur > (ROLIG ? 0.3 : 1)) {
    Object.assign(dyk, { fase: ROLIG ? 'nær' : 'sværm', ur: 0 });
    bord.ryd(true);
    atomet.vis(true);
    tegnTrin();
    if (ROLIG) {
      const s = trinSted();
      ret(s);
      atomet.punkt('kerne', verden.styring.target);
      verden.kamera.position.copy(verden.styring.target).addScaledVector(s.ret, NÆR);
      fokusPå({ mål: s.mål, kasse: s.kasse });
    } else {
      stopKamera();
      atomet.sværmFremme(true);
      stilSværm();
      flyvGennem(0);
    }
    $('lysDyk').classList.remove('til');
  } else if (fase === 'sværm') {
    flyvGennem(dt);
    if (dyk.ur >= DYK_TID) {
      // Fremme: Gassen og de andre atomer toner ud, mens kameraet går tilbage, så trappen og væggen kommer frem
      Object.assign(dyk, { fase: 'nær', ur: 0 });
      atomet.sværmFremme(false, true);
      tegnTrin();
      fokusPå({ mål: dyk.s.mål, kasse: dyk.s.kasse });
    }
  } else if (fase === 'ud' && dyk.ur > 0.45) return slutTrin(true);
  if (dyk.fase === 'nær') {
    if (dyk.venter !== null && dyk.ur > 1.2) {
      dyk.sidst = dyk.venter;
      dyk.venter = null;
      atomet.fald(dyk.sidst);
    }
    atomet.opdater(dt);
    atomet.sværm.opdater(dt, 0);
    const nu = atomet.nu();
    if (!dyk.kort && dyk.set.size === FALD.length && nu?.fase === 'landet' && nu.ur > PAUSE_EFTER) {
      dyk.kort = true;
      lyd.klaret();
      visFærdig($('lys'), { titel: TRIN.færdig.titel, tekst: TRIN.færdig.tekst, veje: [{ tekst: 'Leg videre', primær: true, gør: lukTrin }, { tekst: `${TRIN.færdig.toner} ›`, gør: () => gåTil('kvante:toner') }] });
    }
  }
  tegnTrinTekst();
  if (dyk.b === verden.hul.width && dyk.h === verden.hul.height) return;
  Object.assign(dyk, { b: verden.hul.width, h: verden.hul.height }); // (skærmen er drejet)
  if (dyk.fase === 'sværm') stilSværm();
  else if (dyk.fase !== 'ind') tilTrin();
}

function tegnTrin() {
  $('lysTrin').hidden = !dyk;
  if (!dyk) return;
  const valgt = dyk.venter ?? dyk.sidst;
  [...$('lysTrinValg').children].forEach((b, i) => {
    b.classList.toggle('valgt', i === valgt);
    b.setAttribute('aria-pressed', String(i === valgt));
    b.classList.toggle('set', dyk.set.has(i)); // (et lille ✓ i hjørnet, style.css)
    b.setAttribute('aria-label', `${FALD[i].navn}${dyk.set.has(i) ? ', set' : ''}`);
  });
  // Vejen til Atomets toner kommer, når det første fald er landet. Pladsen er der fra dykket, så feltet ikke vokser op over atomet
  $('lysToner').hidden = dyk.fase === 'vælg' || dyk.fase === 'ind';
  $('lysToner').classList.toggle('snart', !dyk.set.size);
  tegnTrinTekst();
}
function tegnTrinTekst() {
  const nu = atomet.nu();
  const tekst = dyk.sidst === null ? (dyk.fase === 'vælg' ? TRIN.spørg : TRIN.ind) : nu?.fase === 'løft' ? TRIN.løft(FALD[nu.nr]) : `${TRIN.fald(FALD[dyk.sidst])}${nu || dyk.set.size === FALD.length ? '' : `. ${TRIN.igen}`}`;
  if ($('lysTrinTekst').textContent !== tekst) $('lysTrinTekst').textContent = tekst;
}

// Tilbage til bordet gennem det samme skær. slutTrin rydder op med det samme (glid: kameraet skal også tilbage)
function lukTrin() {
  if (!dyk || dyk.fase === 'vælg') return slutTrin(true);
  lukFærdig();
  Object.assign(dyk, { fase: 'ud', ur: 0 });
  $('lysDyk').classList.add('til');
}
function slutTrin(glid) {
  if (!dyk) return;
  const inde = dyk.fase !== 'vælg';
  dyk = null;
  lukFærdig();
  $('lysDyk').classList.remove('til');
  atomet.vis(false);
  bord.ryd(false);
  tegnTrin();
  tegnTavle();
  for (const m of Object.values(trinMærker)) m.hidden = true;
  panelVist = '';
  if (!glid) return;
  if (inde) kamera();
  else tilLab();
}

// Navnene ved trinene til højre for trappen og under atomet. De står aldrig oven i hinanden (stilguiden B18)
function tegnTrinMærker(r) {
  const nu = dyk?.fase === 'nær' ? atomet.nu() : null;
  const vis = dyk?.fase === 'nær' && (ROLIG || dyk.ur > 0.7) && !$('lys').querySelector('.færdig-kort');
  let loft = Infinity;
  const bund = r.height - ($('lysTrin').offsetHeight + 14); // (over feltet)
  const kant = r.width > 560 ? 28 : 6; // (fanen, der folder venstre panel, står i scenens kant)
  for (const [id, m] of Object.entries(trinMærker)) {
    const her = vis && (id !== 'top' || Boolean(nu));
    if (m.hidden === her) m.hidden = !her;
    if (!her) continue;
    const n = id === 'top' ? FALD[nu.nr].fra : Number(id.slice(4));
    const tekst = id === 'atom' ? (nu?.fase === 'ned' ? TRIN.uv : 'Ét hydrogenatom') : `Trin ${n}`;
    if (m.textContent !== tekst) m.textContent = tekst;
    const p = påSkærm(atomet.punkt(id === 'atom' ? 'atom' : `trin${n}`, tV));
    const b = m.offsetWidth, h = m.offsetHeight;
    let y = p.y - r.top - (id === 'atom' ? 0 : h / 2);
    if (id !== 'atom') loft = y = Math.min(y, loft - h - 2);
    const x = p.x - r.left - (id === 'atom' ? b / 2 : -4);
    m.style.transform = `translate(${Math.round(THREE.MathUtils.clamp(x, kant, r.width - b - 6))}px, ${Math.round(THREE.MathUtils.clamp(y, 6, bund - h))}px)`;
  }
}

// Et tryk på en streg på væggen (tæt på dens plads på skærmen) er det samme som knappen i feltet
function stregVed(x, y) {
  const a = FALD.map((f, nr) => ({ nr, top: påSkærm(vægPunkt(f.nm, 3)), bund: påSkærm(vægPunkt(f.nm, 0.8)) }))
    .filter((q) => y > q.top.y - 14 && y < q.bund.y + 14).map((q) => ({ nr: q.nr, a: Math.abs((q.top.x + q.bund.x) / 2 - x) })).sort((q, w) => q.a - w.a)[0];
  return a && a.a < 26 ? a.nr : null;
}

// ---------- Handlingerne ----------
function vælgSalt(id) {
  if (!(trin ? SALTE : ALLE_SALTE).includes(id) && !(id && id === udf?.u.salt)) return;
  slutTrin(true);
  bord.holdSalt(id);
  // I laboratoriet hører flammen til foran sprækken, når man vælger et salt (og lampen bliver bag den, hvis saltet giver en mørk streg)
  if (!trin) bord.stil('flamme', bord.bag());
  lyd.elektron();
}

function vælgKilde(id) {
  slutTrin(true);
  if (RØR[id]) sidsteRør = id;
  bord.stil(id);
  lyd.elektron();
  if (id === 'flamme' && !bord.salt()) bord.holdSalt('natrium');
}

// Lampen bag flammen: Regnbuen går gennem flammen, og saltets egen farve bliver mørk
const kanBag = () => !trin && bord.plads() === 'flamme' && !bord.bag() && Boolean(mørkKode(bord.salt()));
function bagFlammen(salt = bord.salt()) {
  slutTrin(true);
  bord.holdSalt(salt);
  bord.stil('flamme', true);
  lyd.elektron();
}

function forfra() {
  slutTrin(true);
  slutUdf(false);
  klaret.clear();
  tegnUdf();
  koder = [];
  prøvet.clear();
  sidsteRør = 'roer';
  saml.ryd();
  fyrværkeri.stop();
  bord.heleBordet(true);
  visSammenlign(false);
  bord.opstil({ kilde: 'lampe' });
  tegnTavle();
  panel();
}

// ---------- Træk og tryk i 3D ----------
// Det, man kan tage fat i lige nu, med punktet, fingeren skal ramme
function ting() {
  if (trin === 'solkant' || dyk || !bord.klar()) return [];
  const ud = (trin ? SALTE : udf?.u.salt ? [...ALLE_SALTE, udf.u.salt] : ALLE_SALTE).map((id) => ({ id, slags: 'salt', punkt: (v) => v.copy(bord.skeer[id].gruppe.position).setY(bord.skeer[id].gruppe.position.y + 0.15) }));
  if (trin !== 'salte') for (const id of trin ? ['lampe', 'flamme', 'roer'] : Object.keys(bord.kilder)) ud.push({ id, slags: 'kilde', punkt: (v) => v.copy(bord.kilder[id].gruppe.position).setY(id === 'flamme' ? 0.75 : 1.2) });
  return ud;
}
// (lampen skal hen bag flammen, når den står foran sprækken)
const målPunkt = (slags, v, id) => (slags === 'salt' ? bord.flammePunkt(v) : v.copy(id === 'lampe' && kanBag() ? BAG : KILDE).setY(1.2));

function påSkærm(v) {
  const r = verden.renderer.domElement.getBoundingClientRect();
  v.project(verden.kamera);
  return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height };
}
const afstand = (p, x, y) => Math.hypot(p.x - x, p.y - y);
function sigt(x, y) {
  const r = verden.renderer.domElement.getBoundingClientRect();
  stråle.setFromCamera({ x: ((x - r.left) / r.width) * 2 - 1, y: -((y - r.top) / r.height) * 2 + 1 }, verden.kamera);
}

function lavTræk() {
  const lærred = verden.renderer.domElement;
  lærred.addEventListener('pointerdown', (h) => {
    if (!aktiv || træk || (kørerForløb() && !forløbVenter() && !document.querySelector('#lys .forløb-linje[data-fase="så"]'))) return;
    if (dyk) dyk.tryk = { finger: h.pointerId, x: h.clientX, y: h.clientY };
    let bedst = null;
    for (const t of ting()) {
      const a = afstand(påSkærm(t.punkt(tV)), h.clientX, h.clientY);
      if (a < FANG && (!bedst || a < bedst.a)) bedst = { ...t, a };
    }
    if (!bedst) return;
    h.stopPropagation(); // (kameraet må ikke dreje med)
    verden.styring.enabled = false;
    const gr = (bedst.slags === 'salt' ? bord.skeer : bord.kilder)[bedst.id];
    // Et salt følger fingeren i en flade mod kameraet, en kilde glider på bordet
    const plan = new THREE.Plane();
    if (bedst.slags === 'salt') plan.setFromNormalAndCoplanarPoint(verden.kamera.getWorldDirection(tV).negate(), bord.flammePunkt(tV2));
    else plan.set(new THREE.Vector3(0, 1, 0), -1.2);
    træk = { ...bedst, gr, plan, finger: h.pointerId, x: h.clientX, y: h.clientY, flyttet: false };
  }, { capture: true });
  addEventListener('pointermove', (h) => {
    if (!træk || h.pointerId !== træk.finger) return;
    if (!træk.flyttet && Math.hypot(h.clientX - træk.x, h.clientY - træk.y) < 8) return;
    if (!træk.flyttet && kørerForløb()) forløbRørt();
    træk.flyttet = true;
    træk.gr.trukket = true;
    if (afstand(påSkærm(målPunkt(træk.slags, tV, træk.id)), h.clientX, h.clientY) < MÅL) return læg();
    sigt(h.clientX, h.clientY);
    if (!stråle.ray.intersectPlane(træk.plan, tV)) return;
    if (træk.slags === 'salt') træk.gr.gruppe.position.set(tV.x, Math.max(0.35, tV.y), tV.z);
    else træk.gr.gruppe.position.set(THREE.MathUtils.clamp(tV.x, -8, 5), 0, THREE.MathUtils.clamp(tV.z, -5, 4));
  });
  addEventListener('pointerup', (h) => {
    const t = dyk?.tryk;
    if (!t || h.pointerId !== t.finger) return;
    dyk.tryk = null;
    const nr = Math.hypot(h.clientX - t.x, h.clientY - t.y) < 8 && (dyk.fase === 'vælg' || dyk.fase === 'nær') ? stregVed(h.clientX, h.clientY) : null; // (i sværmen kan væggen ikke ses)
    if (nr !== null) vælgFald(nr);
  });
  for (const slags of ['pointerup', 'pointercancel']) {
    addEventListener(slags, (h) => {
      if (!træk || h.pointerId !== træk.finger) return;
      const { flyttet, slags: hvad } = træk;
      if (!flyttet && slags === 'pointerup') {
        if (kørerForløb()) forløbRørt();
        return læg();
      }
      slip();
      if (kørerForløb()) forløbVink(hvad === 'salt' ? 'Træk det helt hen i flammen.' : 'Træk den helt hen til den gule ring.');
    });
  }
}

// Tingen falder på plads: saltet i flammen, kilden foran sprækken
function læg() {
  const { slags, id } = træk;
  slip();
  if (kørerForløb()) forløbVink('');
  if (slags === 'salt') vælgSalt(id);
  else if (id === 'lampe' && kanBag()) bagFlammen();
  else vælgKilde(id);
}

function slip() {
  if (!træk) return;
  træk.gr.trukket = false;
  træk = null;
  verden.styring.enabled = true;
}

// ---------- Mærkerne i scenen og tavlen ----------
// Hvad har et navn lige nu: det, trinet handler om, og i laboratoriet det hele
function navneNu() {
  if (trin === 'solkant' || dyk || !bord.klar()) return [];
  if (trin === 'salte') return SALTE;
  if (trin === 'prisme') return bord.plads() === 'flamme' ? [] : ['lampe', 'flamme'];
  if (trin === 'koder') return [...SALTE.slice(1, 2), 'roer'].filter((id) => !koder.includes(id === 'roer' ? 'hydrogen' : id));
  if (udf) return udf.u.navne;
  return [...ALLE_SALTE, ...Object.keys(RØR), 'lampe', 'solen'];
}
const HØJDE = { lampe: 2.55, flamme: 2.95, roer: 3.45, helium: 3.45, neon: 3.45, solen: 2.7, blandet: 1.75, lilla: 1.75 };

function tegnMærker() {
  const nu = navneNu();
  const r = $('lysVindue').getBoundingClientRect();
  // Tavlen med stregkoderne tæller med, så intet navn dækker den
  const t = $('lysTavle');
  const brugt = t.hidden ? [] : [{ x: t.offsetLeft, y: t.offsetTop, b: t.offsetWidth, h: t.offsetHeight }];
  for (const [id, m] of mærker) {
    const vis = nu.includes(id) && træk?.id !== id && bord.salt() !== id && !$('lys').classList.contains('fl-slut-kort');
    if (m.hidden === vis) m.hidden = !vis;
    if (!vis) continue;
    m.classList.toggle('kort', !trin);
    const under = ALLE_SALTE.includes(id) || (id === 'solen' && bord.plads() !== 'solen'); // (det parkerede spejls navn ville ellers dække væggen)
    if (ALLE_SALTE.includes(id)) tV.copy(bord.skeer[id].hjem).setY(-0.25);
    else tV.copy(bord.skeer[id]?.hjem ?? bord.kilder[id].gruppe.position).setY(under ? -0.25 : HØJDE[id]);
    const p = påSkærm(tV);
    const b = m.offsetWidth;
    const h = m.offsetHeight;
    let x = THREE.MathUtils.clamp(p.x - r.left - b / 2, 6, r.width - b - 6);
    let y = THREE.MathUtils.clamp(p.y - r.top - (under ? 0 : h), 6, r.height - h - 6);
    // To mærker står aldrig oven i hinanden (stilguiden B18): under det andet, ellers til højre for det (lave skærme) eller over
    const rammer = () => brugt.find((q) => x < q.x + q.b + 4 && x + b + 4 > q.x && y < q.y + q.h + 3 && y + h + 3 > q.y);
    // (et nyt sted kan ramme et tredje navn, så der prøves et par gange, og skal det først opad, bliver det ved med det)
    let opad = false;
    for (let q = rammer(), i = 0; q && i < 9; q = rammer(), i++) {
      if (!opad && q.y + q.h + 3 <= r.height - h - 4) y = q.y + q.h + 3;
      else if (q.x + q.b + 4 + b <= r.width - 6) x = q.x + q.b + 4;
      else {
        opad = true;
        y = q.y - h - 3;
      }
    }
    brugt.push({ x, y, b, h });
    m.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  }
  tegnHul(r, brugt);
  tegnTrinMærker(r);
}

// Mærket under den mørke streg siger, hvad der mangler (kun når lampen står bag flammen. Solens streger skal man selv finde)
function tegnHul(r, brugt) {
  const kode = STREGKODER[bord.lyset()];
  const iSolen = Boolean(udf?.bevist) && udf.u.id === 'sollys'; // (svaret er fundet)
  const vis = !trin && (Boolean(kode?.salt) || iSolen) && kode?.salt !== 'kalium' && bord.fremme();
  if (hul.hidden === vis) hul.hidden = !vis;
  if (!vis) return;
  const tekst = `Her mangler ${kode.salt ?? 'natrium'}s farve`;
  if (hul.textContent !== tekst) hul.textContent = tekst;
  const p = påSkærm(vægPunkt(kode.mørke[0][0], 0.72));
  const b = hul.offsetWidth, h = hul.offsetHeight;
  const x = THREE.MathUtils.clamp(p.x - r.left - b / 2, 6, r.width - b - 6);
  let y = THREE.MathUtils.clamp(p.y - r.top, 6, r.height - h - 6);
  for (const q of brugt) if (x < q.x + q.b + 4 && x + b + 4 > q.x && y < q.y + q.h + 3 && y + h + 3 > q.y) y = q.y + q.h + 3;
  hul.style.setProperty('--pil', `${Math.round(p.x - r.left - x)}px`);
  hul.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
}

function tegnTavle() {
  const t = $('lysTavle');
  t.hidden = koder.length === 0 || trin === 'solkant' || Boolean(dyk) || !$('lysSaml').hidden;
  t.innerHTML = koder.slice(-TAVLE).map((id) => `<div class="lys-kode${id === nyKode ? ' ny' : ''}" data-kode="${id}"><span>${STREGKODER[id].navn}</span><b>${kodeHtml(id)}</b></div>`).join('');
}

// Ringen på bordet viser, hvor kilden skal hen (stilguiden: et træk har en start og et slut)
function ringVises() {
  if (træk?.slags === 'kilde') return true;
  if (trin === 'prisme') return bord.plads() !== 'flamme';
  return trin === 'koder' && koder.includes('lithium') && bord.plads() !== 'roer';
}

// ---------- Trin 4: Solens streger, stregkoderne og luppen ----------
const SOLKODER = ['hydrogen', 'natrium', 'lithium'];
function visSolkant(til) {
  Object.assign(sol, { valgt: null, ur: 0 });
  sol.lagt.clear();
  slipKode();
  solkant?.åbn(til);
  bord.åbnVæg(solkant?.åben() ?? 0);
  $('lysSol').hidden = !til;
  $('lysSolStreger').classList.remove('fremme');
  if (til) tegnSol();
}

function tegnSol() {
  const { valgt } = sol;
  const helium = trin === 'solkant' && ['så', 'slut'].includes(forløbFase());
  const navne = sol.lagt.has('hydrogen') ? STREGKODER.hydrogen.linjer.map(([nm]) => `<em${nm < 420 ? ' class="før"' : ''} style="left:${(påSkala(nm) * 100).toFixed(2)}%">H</em>`).join('') : '';
  $('lysSolStreger').innerHTML = SOLKANT.map(([nm]) => stregHtml(nm)).join('') + navne
    + `<em class="gul" style="left:${(påSkala(HELIUM_GUL) * 100).toFixed(2)}%">${helium ? 'Helium' : '?'}</em>`;
  $('lysSolLæg').innerHTML = valgt ? kodeHtml(valgt, false) : 'Læg en stregkode her';
  $('lysSolSvar').textContent = valgt ? SOLSVAR[valgt] : '';
  $('lysSol').classList.toggle('svaret', Boolean(valgt)); // (på små skærme får svaret hele linjen, style.css)
  $('lysSolKort').innerHTML = SOLKODER.map((id) => `<button class="lys-sol-kode${id === valgt ? ' valgt' : ''}" data-lys-kode="${id}">${STREGKODER[id].navn}<b>${kodeHtml(id, false)}</b></button>`).join('');
  const lup = $('lysLup');
  lup.hidden = valgt !== 'natrium';
  if (lup.hidden) return;
  lup.style.left = `${(påSkala((LUP[0] + LUP[1]) / 2) * 100).toFixed(2)}%`;
  lup.innerHTML = `${stregHtml(HELIUM_GUL, 'sol', LUP)}${NATRIUM_TO.map((nm) => stregHtml(nm, 'salt', LUP)).join('')}<span>Solen</span><span>Natrium</span>`;
}

let solFase = '';
function opdaterSol(dt) {
  const fremme = solkant.fremme();
  if (fremme) sol.ur += dt;
  $('lysSolStreger').classList.toggle('fremme', fremme);
  $('lys').classList.toggle('sol-venter', !fremme); // (skiltene ved flammerne venter, til de kan ses)
  if (forløbFase() === solFase) return;
  solFase = forløbFase();
  tegnSol();
}

function lægKode(id) {
  if (trin !== 'solkant' || !SOLKODER.includes(id)) return;
  forløbVink('');
  sol.valgt = id;
  sol.lagt.add(id);
  sol.ur = Math.min(sol.ur, 0); // tid til at se på den, før trinet er færdigt
  (id === 'hydrogen' ? lyd.proton : lyd.elektron)();
  tegnSol();
}

function slipKode() {
  sol.løs?.el.remove();
  sol.løs = null;
  $('lysSolFelt').classList.remove('mål');
}

// Kortet følger fingeren og får samme bredde som Solens streger, så de kan lægges lige under dem
function lavSolTræk() {
  $('lysSolKort').addEventListener('pointerdown', (h) => {
    const b = h.target.closest('[data-lys-kode]');
    if (b && !sol.løs) sol.løs = { id: b.dataset.lysKode, finger: h.pointerId, x: h.clientX, y: h.clientY, el: document.createElement('div'), flyttet: false };
  });
  $('lysSolKort').addEventListener('click', (h) => {
    const b = h.target.closest('[data-lys-kode]');
    if (!b) return;
    forløbRørt();
    lægKode(b.dataset.lysKode);
  });
  const oveni = (h) => {
    const r = $('lysSolFelt').getBoundingClientRect();
    return h.clientX > r.left - 30 && h.clientX < r.right + 30 && h.clientY > r.top - 40 && h.clientY < r.bottom + 6;
  };
  addEventListener('pointermove', (h) => {
    const l = sol.løs;
    if (!l || h.pointerId !== l.finger || (!l.flyttet && Math.hypot(h.clientX - l.x, h.clientY - l.y) < 8)) return;
    const r = $('lysSolLæg').getBoundingClientRect();
    if (!l.flyttet) {
      l.flyttet = true;
      forløbRørt();
      l.el.className = 'lys-sol-kode løs';
      l.el.innerHTML = kodeHtml(l.id, false);
      document.body.append(l.el);
    }
    // Tæt på falder den selv på plads (stilguiden B5)
    const inde = oveni(h);
    $('lysSolFelt').classList.toggle('mål', inde);
    Object.assign(l.el.style, { width: `${r.width}px`, height: `${r.height}px`, left: `${inde ? r.left : h.clientX - r.width / 2}px`, top: `${inde ? r.top : h.clientY - r.height - 14}px` });
  });
  for (const slags of ['pointerup', 'pointercancel']) {
    addEventListener(slags, (h) => {
      const l = sol.løs;
      if (!l || h.pointerId !== l.finger) return;
      slipKode();
      if (!l.flyttet || slags === 'pointercancel') return; // (et tryk klares af click)
      if (oveni(h)) lægKode(l.id);
      else forløbVink('Træk den helt op under Solens streger.');
    });
  }
}

// ---------- Panelerne ----------
function panel() {
  const id = bord.plads() === 'flamme' ? (bord.bag() && mørkKode(bord.salt())) || (bord.salt() ?? 'tom') : RØR[bord.plads()] ?? (bord.plads() === 'solen' ? 'solen' : 'lampe');
  const inde = dyk && dyk.fase !== 'vælg'; // (til man er dykket ind, handler panelet om røret med hydrogen)
  const f = inde && FALD[dyk.sidst];
  const nøgle = inde ? `trin${dyk.sidst}` : id;
  if (nøgle === panelVist) return;
  panelVist = nøgle;
  const p = inde ? TRIN.panel : PANEL[id];
  $('lysTitel').textContent = p.titel;
  $('lysTekst').textContent = p.tekst;
  const om = inde ? 'trin' : id;
  if ($('lysMere').dataset.om !== om) { // (ikke ved hvert fald, for de kan stå åbne)
    $('lysMere').dataset.om = om;
    $('lysMere').innerHTML = mereOm(om).map((t) => `<p>${t}</p>`).join('');
    $('lysErligt').innerHTML = ærligtOm(om).map((t) => `<p>${t}</p>`).join('');
  }
  const tal = inde ? (f ? [['Faldet', `trin ${f.fra} → 2`], ['Lyset', `${f.nm.toFixed(1).replace('.', ',')} nm`]] : [PANEL.hydrogen.tal]) : [p.tal];
  $('lysTal').innerHTML = tal.map(([navn, værdi]) => `<div><dt>${navn}</dt><dd>${værdi}</dd></div>`).join('');
  for (const b of document.querySelectorAll('[data-lys-kilde], [data-lys-salt], [data-lys-gas]')) {
    const { lysKilde, lysSalt, lysGas } = b.dataset;
    const p2 = bord.plads();
    const valgt = lysKilde ? lysKilde === (RØR[p2] ? 'roer' : p2) : lysGas ? lysGas === p2 : p2 === 'flamme' && lysSalt === bord.salt();
    b.classList.toggle('valgt', valgt);
    b.setAttribute('aria-pressed', String(valgt));
  }
}

const PRØV = { trin: () => startTrin(), bagFlammen: () => bagFlammen('natrium'), stjerneovn: () => { location.hash = '#fusion'; } };
const kort = (k) => ({ spørgsmål: k.spørgsmål, svar: k.svar, ...(k.prøv ? { link: { tekst: k.prøv[1], handling: PRØV[k.prøv[0]] } } : {}) });
function visKort(id, knap) {
  lyd.klik();
  visHvorfor(kort(KORT.find((x) => x.id === id)), knap);
}

// En knap med data-gaa et andet sted (js/gaa.js lytter på klik i hele dokumentet)
function gåTil(gaa) {
  const b = document.createElement('button');
  b.dataset.gaa = gaa;
  b.hidden = true;
  document.body.append(b);
  b.click();
  b.remove();
}

// ---------- Turen ----------
function startTur() {
  if (!aktiv) return;
  lukHvorfor();
  startForløb(STREGKODE, DEL);
}

function lavFormørkelse() {
  if (solkant) return;
  solkant = lavSolkant();
  bord.gruppe.add(solkant.gruppe);
}

function trinStart(id, opsæt) {
  rydTimere();
  rydBeskeder();
  slip();
  slutTrin(false);
  slutUdf(false);
  klaret.clear();
  tegnUdf();
  trin = id;
  prøvet.clear();
  if (id !== 'solkant') visSolkant(false);
  bord.heleBordet(false);
  fyrværkeri.stop();
  visSammenlign(false);
  opsæt();
  tegnTavle();
  panel();
}

const saltKnap = (id) => ({ id, tekst: STREGKODER[id].navn, gør: () => vælgSalt(id), valgt: () => bord.salt() === id });

const DEL = {
  trin: {
    salte: {
      start: () => trinStart('salte', () => { koder = []; bord.opstil(); }),
      knapper: SALTE.map(saltKnap),
      færdig: () => SALTE.every((id) => prøvet.has(id)),
      // "Næste ›" før handlingen: de tre salte ét ad gangen
      visMig: () => nårKlar(() => SALTE.filter((id) => !prøvet.has(id)).forEach((id, i) => vent(i * 1700, () => vælgSalt(id)))),
    },
    prisme: {
      // Rummet bliver mørkt, mens kameraet flytter sig. Så tændes lampen, og dens regnbue folder sig ud (wow-øjeblikket).
      // Flammen venter med natrium i.
      start: () => trinStart('prisme', () => { koder = []; bord.opstil({ salt: 'natrium', kilde: 'lampe', vent: 1.3 }); }),
      knapper: [{ id: 'flamme', tekst: 'Den gule flamme', gør: () => vælgKilde('flamme'), valgt: () => bord.plads() === 'flamme' }],
      færdig: () => bord.lyset() === 'natrium' && bord.fremme(),
      visMig: () => nårKlar(() => { bord.holdSalt('natrium'); vælgKilde('flamme'); }),
    },
    koder: {
      start: () => trinStart('koder', () => { koder = ['natrium']; bord.opstil({ salt: 'natrium', kilde: 'flamme' }); vent(900, lavFormørkelse); }),
      knapper: [saltKnap('lithium'), { id: 'roer', tekst: 'Rør med hydrogen', gør: () => vælgKilde('roer'), valgt: () => bord.plads() === 'roer' }],
      færdig: () => koder.includes('lithium') && koder.includes('hydrogen') && bord.fremme(),
      visMig: () => nårKlar(() => {
        if (!koder.includes('lithium')) {
          vælgKilde('flamme');
          vælgSalt('lithium');
        }
        vent(koder.includes('lithium') ? 0 : 3200, () => vælgKilde('roer'));
      }),
    },
    // Væggen glider op til formørkelsen. Kortene med stregkoderne er trinets knapper
    solkant: {
      start: () => trinStart('solkant', () => { koder = ['natrium', 'lithium', 'hydrogen']; solFase = ''; bord.opstil(); lavFormørkelse(); visSolkant(true); }),
      færdig: () => sol.lagt.has('hydrogen') && sol.lagt.has('natrium') && sol.ur > 2.2,
      visMig: () => nårKlar(() => ['hydrogen', 'natrium'].filter((x) => !sol.lagt.has(x)).forEach((x, i) => vent(i * 2400, () => lægKode(x)))),
      skilte: [
        { tekst: 'Månen foran Solen', når: 'altid', punkt: (v) => solkant.punkt(v, Math.PI / 2, -0.45) },
        { tekst: 'Røde flammer af gas', når: 'altid', punkt: (v) => solkant.punkt(v, 2.5, 0.2) },
      ],
    },
  },
  // Trin 1 ser på skålene og flammen, resten på hele bordet. Kameraet drejes efter skærmens form.
  fokus: (navn) => {
    const s = trin === 'solkant' ? solSted() : sted(navn ?? 'hele'); // ("Det så du" bliver ved Solen)
    const nu = trin === 'solkant';
    if (nu !== vedSolen) retBlødt(s);
    else if (drej) drej.til = s; // (en ny størrelse midt i drejningen)
    else ret(s);
    vedSolen = nu;
    return { mål: s.mål, kasse: s.kasse };
  },
  veje: [
    { tekst: 'Leg med stregkoderne', primær: true, her: true, gør: () => requestAnimationFrame(() => kamera()) },
    { tekst: KORT[1].spørgsmål, hvorfor: kort(KORT[1]) },
    // Turen skal være helt slut først, og slut stiller kameraet i det næste billede
    { tekst: `Prøv en udfordring: ${UDFORDRINGER[0].navn}`, gør: () => requestAnimationFrame(() => aktiv && startUdf(UDFORDRINGER[0].id)) },
  ],
  slut: () => {
    const varVedSolen = vedSolen;
    trin = null;
    vedSolen = false;
    visSolkant(false);
    bord.heleBordet(true);
    saml.ryd();
    tegnTavle();
    if (varVedSolen) requestAnimationFrame(() => aktiv && !kørerForløb() && !dyk && kamera());
    rydTimere();
    bord.ring(false);
    panelVist = '';
    panel();
  },
};

// ---------- Til tests (?test) ----------
// ---------- Introturens dør (js/introtur.js, docs/kode/introtur.md) ----------
// Mørkt, og så tændes røret med hydrogen (tændes: sekunder inde i scenen). Lyset løber gennem prismet og hen på væggen (langs: sekunder)
export function tilIntro({ tændes = 1, langs = 3 } = {}) {
  bord.heleBordet(false);
  bord.opstil({ kilde: 'roer', vent: Infinity });
  bord.film(langs);
  let tændt = false;
  return {
    kunSynligt: true,
    klar: () => new Promise((klar) => { const se = () => (!aktiv || bord.klar() ? klar() : setTimeout(se, 80)); se(); }), // (bordet fra Blender hentes)
    opdater(dt, t) {
      if (tændt || t < tændes) return;
      tændt = true;
      bord.stil('roer');
    },
    slut() { bord.film(null); },
  };
}
export const introFiler = () => import('./lys/bord-blender.js').then((m) => m.pyntFiler());

export function testAdgang() {
  return {
    forløb: forløbTest(),
    startTur: () => startTur(),
    trin: () => trin,
    synlig: () => bord.gruppe.visible,
    opdateres: () => verden.opdateringer.has(opdater),
    bord: () => bord.tilstand(),
    blender: () => bord.blender(),
    koder: () => [...koder],
    fremme: () => bord.fremme(),
    prøvet: () => [...prøvet],
    vælgSalt,
    vælgKilde,
    bagFlammen,
    hul: () => (hul.hidden ? '' : hul.textContent),
    lægKode,
    sammenlign: (til) => { visSammenlign(til); return saml.nu(); },
    saml: () => ({ til: samlKontakt.til, ...saml.nu() }),
    fyrværkeri: () => fyrværkeri.tilstand(),
    startUdf,
    svarUdf,
    startTrin,
    vælgFald,
    lukTrin,
    dyk: () => (dyk ? { fase: dyk.fase, set: [...dyk.set], tekst: $('lysTrinTekst').textContent, kort: færdigInfo(), ...atomet.tilstand() } : null),
    stregNr: stregVed,
    udf: () => ({ id: udf?.u.id ?? null, løst: udf?.løst ?? false, klaret: [...klaret], kort: færdigInfo(), skål: GÅDESALTE.filter((id) => bord.skeer[id].gruppe.visible) }),
    ting: () => ting().map((t) => t.id),
    sol: () => ({ valgt: sol.valgt, lagt: [...sol.lagt], ur: sol.ur, løs: sol.løs?.id ?? null, ...(solkant?.tilstand() ?? { åben: false }) }),
    // Hvor en ting og dens mål står på skærmen (til at trække med musen)
    plads: (id) => påSkærm(ting().find((t) => t.id === id).punkt(new THREE.Vector3())),
    mål: (slags, id) => påSkærm(målPunkt(slags, new THREE.Vector3(), id)),
    streg: (nm) => påSkærm(vægPunkt(nm)),
    trækker: () => træk?.id ?? null,
    spol(sek) {
      for (let t = 0; t < sek; t += 0.05) opdater(0.05);
    },
  };
}
