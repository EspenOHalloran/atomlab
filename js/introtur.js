// Introturen: en film gennem AtomLab, der kører selv (docs/drejebog-introtur.md, docs/kode/introtur.md). Hentes kun, når adressen er
// #introtur eller #introtur:kort. Scenerne står i js/data/introtur.js.
//
// Den første scene bygges bag startkortet, så turen begynder, når man trykker. Imens hentes delene og billederne til de senere scener.
//
// Et skift: (1) det sidste billede kopieres til et lærred oven på scenen, og kopien zoomer videre med CSS, (2) den næste scene
// bygges bagved (delens dør, tilIntro(scene)), og der ventes, til dens shadere er lavet og tre billeder er tegnet, (3) kopien
// toner væk, og scenens ur starter. Så ser man aldrig en scene, der ikke er klar.
//
// En dør (tilIntro i delens modul) stiller scenen op og giver { klar?(), opdater?(dt, t), slut?(), kunSynligt? }:
// klar() er et løfte om, at det, den henter, er på plads. t er sekunder siden, scenen blev vist (0, mens den venter).
// egneShadere: døren har selv lavet dem i klar().
import * as THREE from 'three';
import { verden, ROLIG, TEST_HURTIG, LAV_KVALITET, centrerVindue, stopKamera, holdBasis } from './scene3d.js';
import { hentSkærm } from './skaerme.js';
import { lavShadereFørst } from './solsystem/shadere.js';
import { hentForud, glemForud } from './hentning.js';
import { sætIntro } from './introflag.js';
import { lyd, lydErTændt, skiftLyd } from './lyd.js';
import { lavIntrolyd } from './introlyd.js';
import { grafiktrin, lånGrafik } from './grafiktrin.js';
import { LISTER, SLUT } from './data/introtur.js';

export const VENT = { maks: 30 }; // sekunder, mens fanen kan ses: er en scene ikke klar så længe efter, springes den over (den sidste vises, som den er). Testen ændrer den
const HENTER_EFTER = 2.5; // sekunder: så længe ventes der, før "Henter …" vises
const KNAPPER_TID = 3; // sekunder uden bevægelse, før knapperne toner væk
const IKON = {
  pause: '<path d="M8 5v14M16 5v14"/>', spil: '<path d="M8 5l11 7-11 7z"/>', næste: '<path d="M6 5l9 7-9 7zM18 5v14"/>',
  stop: '<path d="M6 6l12 12M18 6L6 18"/>', tekst: '<path d="M4 6h16v12H4zM8 11h8M8 14.5h5"/>',
};
const ikon = (navn) => `<svg viewBox="0 0 24 24" aria-hidden="true">${IKON[navn]}</svg>`;

let boks = null; // hele laget oven på scenen
let el = null; // dets dele
let liste = null;
let hel = false; // hele turen (ellers den korte udgave)
let åbnDel = null; // (id, sted) fra main.js: viser en skærm uden at røre adressen
let nr = -1; // scenen
let greb = null; // det, døren gav
let del = null; // den skærm, der er åben
let fase = 'start'; // 'start', 'skifter', 'kører', 'slut'
let tid = 0; // sekunder i scenen
let skiftNr = 0; // så et gammelt skift ikke rører et nyt
let vedStart = null; // den første scene er bygget (eller bygges) bag startkortet og venter på et tryk
let skjultFra = 0, skjultTid = 0; // hvornår fanen blev skjult (0 = den kan ses), og hvor længe den i alt har været det (ms)
let ventetSiden = 0; // hvornår ventetiden begyndte (ms)
let sidstRørt = 0;
let tegnede = 0; // billeder, der er begyndt på, siden turen startede
let visTekster = true;
let fart = 0; // hvor hurtigt kameraet zoomer ind lige nu (andel pr. sekund), så kopien fortsætter med den fart
let lås = null; // skærmen må ikke slukke (wake lock)
let forhånd = false; // er alt hentet på forhånd?
let skrift = null; // et løfte: sætningernes skrift er hentet (eller kan ikke hentes)
let forudShadere = []; // det, der slipper shaderne på forhånd igen (lavForud)
let filmlyd = null; // musikken og lydene (js/introlyd.js)
const log = []; // til testene og måleren: hvert skifts tider i ms

// ---------- Start og stop ----------
export function start({ kort = false, åbn }) {
  if (boks) stop();
  sætIntro(true);
  liste = LISTER[kort ? 'kort' : 'hel'];
  hel = !kort;
  if (!LAV_KVALITET) lånGrafik(grafiktrin()); // (låst, så grafikken ikke skifter midt i filmen. Valget på startkortet kan ændre den)
  åbnDel = åbn;
  nr = -1; greb = null; del = null; fase = 'start'; tid = 0; fart = 0;
  log.length = 0;
  forhånd = false;
  filmlyd = lavIntrolyd(liste, hel);
  filmlyd.hentFørst();
  document.body.classList.add('introtur');
  verden.helSkærm = true;
  lavLag();
  hentSkrift();
  verden.opdateringer.add(opdater);
  addEventListener('keydown', vedTast, true);
  addEventListener('pointermove', rørt);
  document.addEventListener('visibilitychange', vedSkjult);
  skjultFra = document.hidden ? performance.now() : 0;
  skift(0, new Promise((r) => { vedStart = r; }));
}

export function stop() {
  if (!boks) return;
  skiftNr++;
  filmlyd.stop();
  greb?.slut?.();
  greb = null;
  verden.stille = false;
  verden.helSkærm = false;
  verden.opdateringer.delete(opdater);
  removeEventListener('keydown', vedTast, true);
  removeEventListener('pointermove', rørt);
  document.removeEventListener('visibilitychange', vedSkjult);
  lås?.release?.().catch(() => {});
  lås = null;
  boks.remove();
  boks = el = null;
  if (!LAV_KVALITET) lånGrafik(null);
  vedStart = null;
  for (const slip of forudShadere) slip();
  forudShadere = [];
  glemForud();
  verden.styring.enabled = true;
  verden.kamera.up.set(0, 1, 0);
  document.body.classList.remove('introtur');
  sætIntro(false);
}

// ---------- Laget oven på scenen ----------
// Sætningernes og skiltenes skrift (fonts/KILDER.md). Klassen filmskrift giver den og dens størrelse, så systemskriften ser ud som før, hvis
// filen mangler. Den første scene venter på den (højst 4 s), så skriften ikke skifter foran øjnene
function hentSkrift() {
  skrift ??= window.FontFace ? new FontFace('AtomLab Film', "url('fonts/atomlab-film.woff2') format('woff2')", { weight: '500' }).load().then((f) => { document.fonts.add(f); return true; }).catch(() => false) : Promise.resolve(false);
  skrift.then((hentet) => { if (hentet) boks?.classList.add('filmskrift'); else skrift = null; }); // (null: prøv igen næste gang)
}

function lavLag() {
  // Stilarket hentes med turen (de andre dele bruger det ikke)
  if (!document.querySelector('link[href="introtur.css"]')) {
    document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'introtur.css' }));
  }
  boks = document.createElement('div');
  boks.className = `intro-lag${hel ? ' hel' : ''}`;
  boks.style.cssText = 'position:fixed;inset:0;z-index:200'; // (også før stilarket er hentet)
  boks.innerHTML = `
    <canvas class="intro-kopi" hidden></canvas>
    <div class="intro-sloer" style="position:absolute;inset:0;background:#000"></div>
    <p class="intro-tekst" aria-live="polite"></p>
    <p class="intro-skilt"><b></b><span></span></p>
    <p class="intro-henter" role="status"></p>
    <div class="intro-start">
      <button class="intro-stor">${ikon('spil')}<span>Start</span></button>
      <p>${længde()}. Sæt lyden til, og læn dig tilbage.</p>
      <div class="intro-raekke"><button data-hvad="fuld">Fuld skærm</button><button data-hvad="lyd"></button></div>
      ${LAV_KVALITET ? '' : `<div class="intro-raekke intro-grafik" role="group" aria-label="Grafik"><span>Grafik</span>${GRAFIK.map(([id, navn]) => `<button data-hvad="grafik" data-trin="${id}">${navn}</button>`).join('')}</div>
      <p class="intro-lille">Høj er til en pc med et godt grafikkort.</p>`}
      <p class="intro-lille">I rummet er der ingen luft til at bære lyden. Lydene her er filmlyd.</p>
    </div>
    <div class="intro-slut" hidden>
      <h1 class="logo">Atom<span>Lab</span></h1>
      ${hel ? `<div class="intro-videre intro-veje">
        <h2>${SLUT.spørgsmål}</h2>
        ${SLUT.veje.map(([navn, sted, måne]) => `<button ${sted[0] === '#' ? `data-hash="${sted}"` : `data-gaa="${sted}"`}${måne ? ` data-maane="${måne}"` : ''}>${navn}</button>`).join('')}
        <p>${SLUT.ærligt}</p>
        <button class="intro-stille" data-hvad="videre">${SLUT.menu}</button><button class="intro-stille" data-hvad="igen">${SLUT.igen}</button>
      </div>` : `<div class="intro-videre">
        <button class="intro-vigtig" data-hvad="videre">${SLUT.videre} ›</button><button data-hvad="igen">${SLUT.igen}</button>
        <p>${SLUT.ærligt}</p>
      </div>`}
    </div>
    <div class="intro-knapper" role="toolbar" aria-label="Introturen">
      <button data-hvad="pause" title="Pause (mellemrum)" aria-label="Pause">${ikon('pause')}</button>
      <button data-hvad="næste" title="Næste (→)" aria-label="Næste">${ikon('næste')}</button>
      <button data-hvad="tekst" title="Skjul teksten (T)" aria-label="Teksten" aria-pressed="true">${ikon('tekst')}</button>
      <button data-hvad="stop" title="Stop (Esc)" aria-label="Stop">${ikon('stop')}</button>
    </div>`;
  document.body.append(boks);
  const find = (v) => boks.querySelector(v);
  el = {
    kopi: find('.intro-kopi'), slør: find('.intro-sloer'), tekst: find('.intro-tekst'), skilt: find('.intro-skilt'), henter: find('.intro-henter'), start: find('.intro-start'), slut: find('.intro-slut'),
    videre: find('.intro-videre'), knapper: find('.intro-knapper'),
  };
  find('.intro-stor').addEventListener('click', () => begynd());
  const fuld = find('[data-hvad="fuld"]');
  fuld.hidden = !document.fullscreenEnabled;
  visLyd();
  visGrafik();
  boks.addEventListener('click', (h) => {
    const b = h.target.closest('button');
    rørt();
    if (!b) { if (fase === 'kører' || fase === 'skifter') pause(!verden.stille); return; } // et tryk i billedet er pause
    if (b.dataset.hash || b.dataset.gaa) history.replaceState(null, '', '#menu'); // (så browserens tilbage-knap fører til forsiden og ikke ind i turen igen)
    if (b.dataset.hash) { lyd.klik(); location.hash = b.dataset.hash; return; } // (data-gaa klarer js/gaa.js selv)
    const gør = {
      fuld: () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}),
      lyd: () => { if (skiftLyd()) filmlyd.hentResten(); visLyd(); lyd.klik(); },
      grafik: () => { lånGrafik(b.dataset.trin); visGrafik(); lyd.klik(); },
      pause: () => pause(!verden.stille), næste: () => næste(), tekst: () => sætTekster(!visTekster),
      stop: () => ud(), videre: () => ud(), igen: () => begynd(),
    }[b.dataset.hvad];
    gør?.();
  });
}
function visLyd() { boks.querySelector('[data-hvad="lyd"]').textContent = lydErTændt() ? 'Lyden er tændt' : 'Lyden er slukket'; }

// Grafikken på startkortet (kun pc). Den gælder kun, mens turen kører, og alt, der bygges bagefter, læser trinnet
const GRAFIK = [['normal', 'Normal'], ['hoej', 'Høj']];
function visGrafik() {
  for (const b of boks.querySelectorAll('[data-hvad="grafik"]')) b.setAttribute('aria-pressed', String(b.dataset.trin === grafiktrin()));
}
// Turens længde i ord, i halve minutter: "Ca. et minut", "Ca. 2½ minut" eller "Ca. 3 minutter"
function længde() {
  const halve = Math.max(2, Math.round((liste.reduce((n, s) => n + s.sek, 0) + SLUT.sek) / 30)), min = Math.floor(halve / 2);
  if (halve === 2) return 'Ca. et minut';
  return halve % 2 ? `Ca. ${min}½ minut` : `Ca. ${min} minutter`;
}

// Ud af turen: til forsiden (main.js stopper turen, når adressen skifter). Turens adresse erstattes, så tilbage-knappen ikke åbner den igen
function ud() { location.replace('#menu'); }

function rørt() {
  sidstRørt = performance.now();
  boks?.classList.add('rørt');
}

function vedTast(h) {
  if (h.altKey || h.ctrlKey || h.metaKey) return;
  const gør = { ' ': () => (fase === 'start' ? begynd() : pause(!verden.stille)), Enter: () => fase === 'start' && begynd(), ArrowRight: () => næste(), ArrowLeft: () => næste(-1), Escape: () => ud(), t: () => sætTekster(!visTekster) }[h.key.length === 1 ? h.key.toLowerCase() : h.key];
  if (!gør || ((h.key === ' ' || h.key === 'Enter') && h.target.closest?.('button'))) return;
  h.preventDefault();
  h.stopImmediatePropagation();
  rørt();
  gør();
}

function pause(til) {
  if (fase === 'start' || fase === 'slut') return;
  verden.stille = til;
  filmlyd.pause(til);
  boks.classList.toggle('pause', til);
  const b = boks.querySelector('[data-hvad="pause"]');
  b.innerHTML = ikon(til ? 'spil' : 'pause');
  b.setAttribute('aria-label', til ? 'Fortsæt' : 'Pause');
}

function sætTekster(til) {
  visTekster = til;
  boks.classList.toggle('uden-tekst', !til);
  boks.querySelector('[data-hvad="tekst"]').setAttribute('aria-pressed', String(til));
}

// Er fanen skjult, tegner browseren ikke, så scenens ur står selv stille. Skærmlåsen skal tages igen bagefter.
function vedSkjult() {
  if (document.hidden) { skjultFra ||= performance.now(); return; }
  if (skjultFra) skjultTid += performance.now() - skjultFra;
  skjultFra = 0;
  if (fase !== 'start') holdSkærmen();
}
function holdSkærmen() {
  navigator.wakeLock?.request('screen').then((l) => { if (boks) lås = l; else l.release(); }).catch(() => {});
}

// ---------- Gangen ----------
// fra: et andet nummer end 0 kun fra testene
function begynd(fra = 0) {
  filmlyd.start();
  holdSkærmen();
  el.start.hidden = true;
  el.slut.hidden = true;
  el.slut.classList.remove('vist', 'videre');
  boks.classList.remove('faerdig');
  sidstRørt = 0;
  ventetSiden = performance.now();
  const venter = vedStart;
  vedStart = null;
  if (fase === 'start') fase = 'skifter';
  if (venter && fra === 0) venter();
  else skift(fra);
}

function næste(skridt = 1) {
  if (fase === 'start' || fase === 'slut') return;
  pause(false);
  const ny = Math.max(0, nr + skridt);
  if (ny < liste.length) skift(ny);
  else visSlut();
}

// Venter, til n billeder er tegnet
const tegnet = (n) => new Promise((klar) => {
  const mål = tegnede + n + 1; // (opdater kaldes, før billedet tegnes)
  const se = () => { if (!boks || tegnede >= mål) klar(); else requestAnimationFrame(se); };
  se();
});
const vent = (sek) => new Promise((r) => setTimeout(r, sek * 1000)).then(() => false);
// Venter sek sekunder, hvor fanen kan ses. I en skjult fane (eller et vindue, der er minimeret) tegner browseren ikke, så dér bliver en scene aldrig klar
const synligTid = () => performance.now() - skjultTid - (skjultFra ? performance.now() - skjultFra : 0);
async function ventSynlig(sek) {
  const slut = synligTid() + sek * 1000;
  while (boks && synligTid() < slut) await vent((slut - synligTid()) / 1000);
  return false;
}
// Kun de dele, der ses: renderer.compile tager ellers alt i 3D-verdenen, også de andre deles materialer. (Lamperne findes i verden.scene,
// så traverseVisible er tom. Ellers blev de talt to gange, og det gav en forkert udgave af shaderne)
// Det, der er skjult inde i en del, tages med, for det kan komme frem i scenen (fx eksplosionen). kunSynligt: døren siger, at intet kommer frem
const shadere = () => new Promise((klar) => lavShadereFørst({
  traverse: (f) => { if (greb?.kunSynligt) verden.scene.traverseVisible(f); else for (const o of verden.scene.children) if (o.visible) o.traverse(f); },
  traverseVisible: () => {},
}, () => Boolean(boks), { færdig: klar }));

// tryk: den første scene bygges bag startkortet og vises først, når der er trykket
async function skift(ny, tryk = null) {
  const mit = ++skiftNr;
  const gælder = () => mit === skiftNr && boks;
  const s = liste[ny];
  const t0 = performance.now();
  const før = fase;
  if (!tryk) fase = 'skifter';
  ventetSiden = t0;
  visTekst('');
  visSkilt(null);
  // Kopien af det sidste billede (er vi midt i et skift, står den gamle kopi eller sløret allerede)
  if (før === 'kører' || før === 'slut') frys(s.ind ?? 'blød');
  nr = ny;
  tid = 0;
  await tegnet(1); // kopien skal være på skærmen, før det tunge arbejde begynder
  if (!gælder()) return;
  const t1 = performance.now();
  greb?.slut?.();
  greb = null;
  const modul = await hentSkærm(s.del).catch(() => null);
  if (!gælder()) return;
  if (!modul) return videre(ny, tryk); // (nettet er væk)
  if (del !== s.del) { åbnDel(s.del, s.sted); del = s.del; }
  verden.kamera.up.set(0, 1, 0);
  greb = modul.tilIntro(s) ?? {};
  // Kameraet er turens: ingen drejning, ingen grænser og ingen glidning fra delen
  stopKamera();
  const o = verden.styring;
  Object.assign(o, { autoRotate: false, enabled: false, minDistance: 0, maxDistance: Infinity, minPolarAngle: 0, maxPolarAngle: Math.PI, minAzimuthAngle: -Infinity, maxAzimuthAngle: Infinity });
  if (LAV_KVALITET) holdBasis(true); // undertrinnet Høj gav ryk ved skift på tabletten
  verden.opdateringer.delete(opdater); // sidst i rækken, så kameraet er turens og ikke delens
  verden.opdateringer.add(opdater);
  centrerVindue();
  const t2 = performance.now();
  const del3 = []; // tiden til døren er klar, til shaderne er lavet, og til de tre billeder er tegnet (ms)
  const mål = () => del3.push(Math.round(performance.now() - t2));
  const klar = await Promise.race([Promise.all([greb.klar?.(), Promise.race([skrift, vent(4)])]).then(mål).then(() => (greb?.egneShadere ? null : shadere())).then(mål).then(() => tegnet(3)).then(mål).then(() => true, () => false), ventSynlig(VENT.maks)]);
  if (tryk) hentPåForhånd();
  if (!gælder()) return;
  if (!klar && ny + 1 < liste.length) return videre(ny, tryk);
  const t3 = performance.now();
  log.push({ id: s.id, kopi: Math.round(t1 - t0), byg: Math.round(t2 - t1), klar: Math.round(t3 - t2), dele: del3, ialt: Math.round(t3 - t0) });
  globalThis.atomlabMåler?.(`Introturen: ${s.id} klar efter ${Math.round(t3 - t0)} ms`);
  await tryk;
  if (!gælder()) return;
  tid = 0;
  fase = 'kører';
  boks.dataset.scene = s.id; // (til stilarket)
  afslør(s.ind ?? 'blød', s.mørkt);
  if (ny > 0) lavForud();
}

// Scenen kunne ikke vises: turen går videre til den næste
function videre(ny, tryk) {
  console.warn(`Introturen: ${liste[ny].id} blev ikke klar`);
  if (ny + 1 < liste.length) return skift(ny + 1, tryk);
  visSlut();
}

// Det sidste billede i en kopi oven på scenen. Den skal tages lige efter en tegning, ellers er den sort.
function frys(slags) {
  const { renderer, komponist } = verden;
  const fra = renderer.domElement;
  if (TEST_HURTIG) renderer.render(verden.scene, verden.kamera);
  else komponist.render(0);
  const { kopi, slør } = el;
  if (kopi.width !== fra.width || kopi.height !== fra.height) { kopi.width = fra.width; kopi.height = fra.height; }
  kopi.getContext('2d').drawImage(fra, 0, 0);
  for (const a of [...kopi.getAnimations(), ...slør.getAnimations()]) a.cancel();
  kopi.hidden = false;
  kopi.style.opacity = '1';
  slør.style.opacity = '0';
  // Kopien zoomer videre med kameraets fart (ikke med "reducer bevægelse")
  if (!ROLIG) {
    const z = Math.min(0.35, Math.max(0.09, fart));
    // (og langsommere og langsommere, så den ikke går i stå, hvis ventetiden er lang)
    const trin = Array.from({ length: 13 }, (_, i) => ({ transform: `scale(${Math.exp(z * 2.5 * (1 - Math.exp(-i / 2.5)))})` }));
    kopi.animate(trin, { duration: 12000, fill: 'forwards' });
  }
  if (slags !== 'blød') {
    slør.style.background = slags === 'hvid' ? '#fff6e6' : '#000';
    slør.animate([{ opacity: 0 }, { opacity: 1 }], { duration: slags === 'hvid' ? 420 : 700, fill: 'forwards', easing: 'ease-in' });
  }
}

// Den nye scene er klar: kopien (og det hvide eller sorte) toner væk
function afslør(slags, mørkt = 0) {
  const { kopi, slør } = el;
  const dækket = slags !== 'blød' || kopi.hidden;
  const ud = (e, varighed, delay = 0) => {
    const nu = Number(getComputedStyle(e).opacity);
    for (const a of e.getAnimations()) if (a.effect.getKeyframes().some((k) => 'opacity' in k)) a.cancel();
    e.style.opacity = '0';
    return e.animate([{ opacity: nu }, { opacity: 0 }], { duration: varighed, delay: delay * 1000, fill: 'backwards', easing: 'ease-in-out' });
  };
  const mit = skiftNr;
  if (dækket) {
    // (sløret når altid helt op, før kopien fjernes)
    const op = slør.getAnimations()[0];
    const videre = () => { if (mit !== skiftNr || !el) return; kopi.hidden = true; ud(slør, slags === 'hvid' ? 900 : 1100, mørkt); };
    if (op && op.playState === 'running') op.finished.then(videre, () => {});
    else videre();
  } else ud(kopi, 900).finished.then(() => { if (mit === skiftNr && el) kopi.hidden = true; }, () => {});
}

function visTekst(tekst) {
  if (el.tekst.dataset.nu === tekst) return;
  el.tekst.dataset.nu = tekst;
  el.tekst.classList.toggle('vist', Boolean(tekst));
  if (tekst) el.tekst.textContent = tekst; // (den gamle tekst toner ud med sine ord)
}

// Skiltet med delens navn, og hvad man kan dér (skilt i scenen). Pladsen skifter først, når et nyt vises
function visSkilt(skilt, nede = false) {
  const nu = skilt?.join() ?? '', p = el.skilt;
  if (p.dataset.nu === nu) return;
  p.dataset.nu = nu;
  p.classList.toggle('vist', Boolean(skilt));
  if (!skilt) return;
  p.classList.toggle('nede', nede);
  p.children[0].textContent = skilt[0];
  p.children[1].textContent = skilt[1];
}

// Slutkortet: scenen kører videre bagved, navnet kommer, og så vejene videre
function visSlut() {
  fase = 'slut';
  tid = 0;
  visTekst('');
  visSkilt(null);
  el.slut.hidden = false;
  boks.classList.add('faerdig');
  requestAnimationFrame(() => el?.slut.classList.add('vist'));
}

// Teksten i scenen lige nu: hele sætningen eller det stykke af den, der er nået til
const tekstVed = (s, t) => (s.tekster ?? [[s.tekstFra ?? 0.8, s.tekst ?? '']]).findLast(([fra]) => t >= fra)?.[1] ?? '';
// Sætningen og skiltet på et tidspunkt i scenen. Begge er væk det sidste halve sekund
function visOrd(s, t) {
  const fremme = t <= s.sek - 0.5;
  visTekst(fremme ? tekstVed(s, t) : '');
  visSkilt(fremme && t >= s.skiltFra ? s.skilt : null, s.skiltNede);
}

// ---------- Hvert billede ----------
function opdater(dt) {
  tegnede++;
  if (!boks) return;
  if (boks.classList.contains('rørt') && !verden.stille && performance.now() - sidstRørt > KNAPPER_TID * 1000) boks.classList.remove('rørt');
  el.henter.textContent = fase === 'skifter' && performance.now() - ventetSiden > HENTER_EFTER * 1000 ? 'Henter …' : '';
  if (nr < 0) return;
  filmlyd.følg(fase, nr, tid);
  const s = liste[nr];
  if (fase === 'kører') {
    tid += dt;
    if (tid >= s.sek) {
      if (nr + 1 < liste.length) { tegnKamera(s, s.sek); skift(nr + 1); return; }
      visSlut();
    } else visOrd(s, tid);
  } else if (fase === 'slut') {
    tid += dt;
    if (tid > SLUT.sek) el.slut.classList.add('videre');
  }
  const t = fase === 'skifter' || fase === 'start' ? 0 : fase === 'slut' ? s.sek + tid : tid;
  if (del === s.del) {
    greb?.opdater?.(dt, t);
    if (greb) tegnKamera(s, t, dt);
  }
}

// Kameraets vej mellem nøglerne. Afstanden glider i logaritmer, så zoomet føles jævnt.
const retning = new THREE.Vector3(), fraMål = new THREE.Vector3(), tilMål = new THREE.Vector3();
const HALV = Math.tan(THREE.MathUtils.degToRad(20));
export const afstandTil = (r, B = innerWidth, H = innerHeight) => (r * 1.18) / (HALV * (Math.min(B, H) / H));
export function vej(nøgler, t) {
  let i = 0;
  while (i < nøgler.length - 2 && t >= nøgler[i + 1].t) i++;
  const a = nøgler[i], b = nøgler[i + 1] ?? a;
  let u = b === a ? 0 : Math.max(0, (t - a.t) / (b.t - a.t));
  if (b.ud) u = 1 - (1 - Math.min(1, u)) ** 3; // et kast, der bremser
  else if (b.blød !== false) { u = Math.min(1, u); u = u * u * (3 - 2 * u) * 0.7 + u * 0.3; } // blød, men aldrig helt stille
  else u = Math.min(1.6, u); // (jævn fart går videre under slutkortet)
  const bland = (x, y) => x + (y - x) * u;
  return { mål: a.mål.map((x, k) => bland(x, b.mål[k])), az: bland(a.az, b.az), el: bland(a.el, b.el), r: Math.exp(bland(Math.log(a.r), Math.log(b.r))) };
}
let sidsteR = null;
function tegnKamera(s, t, dt = 0) {
  verden.målAfstand = null;
  if (!s.kamera) return;
  const v = vej(s.kamera, ROLIG ? s.kamera.at(-1).t * 0.6 : t);
  const az = THREE.MathUtils.degToRad(v.az), h = THREE.MathUtils.degToRad(v.el);
  retning.set(Math.sin(az) * Math.cos(h), Math.sin(h), Math.cos(az) * Math.cos(h));
  verden.styring.target.fromArray(v.mål);
  verden.kamera.position.copy(verden.styring.target).addScaledVector(retning, afstandTil(v.r));
  if (dt > 0 && sidsteR) fart = Math.log(sidsteR / v.r) / dt;
  sidsteR = v.r;
}

// ---------- Hentning på forhånd ----------
// Delene hentes og bygges, når den første scene står klar bag startkortet (og videre under de første scener), én ad gangen i pauserne.
// Så hentes lyden (hvis den er tændt) og de store billeder til Enceladus og Jorden, to ad gangen. De bliver liggende som filer og kommer først i grafikkortet i deres scene
const pause0 = () => new Promise((r) => (globalThis.requestIdleCallback ? requestIdleCallback(r, { timeout: 400 }) : setTimeout(r, 60)));
async function hentPåForhånd() {
  for (const id of [...new Set(liste.map((s) => s.del))]) {
    await pause0();
    if (!boks) return;
    await hentSkærm(id).catch(() => {});
  }
  await filmlyd.hentResten();
  const filer = [];
  for (const s of liste) filer.push(...(await hentSkærm(s.del).then((m) => m.introFiler?.(s.sted) ?? [], () => [])));
  const næsteFil = async () => { while (boks && filer.length) await hentForud(filer.shift()); };
  await Promise.all([næsteFil(), næsteFil()]);
  forhånd = true;
}

// De to shadere, der tager længst (lysbøjningen om det sorte hul i Sort hul og i Gådernes lampe, 1-3 s hver på en pc med Windows), oversættes i
// baggrunden fra den anden scene, så skærmen ikke er sort så længe. Først efter Start, for grafikken på startkortet vælger udgaven. De slippes i stop()
const FORUD = {
  sorthul: () => import('./kosmos/linse.js').then((m) => m.forudLinse()),
  gaaderne: () => import('./gaader/lys.js').then((m) => m.forudLampe()),
};
async function lavForud() {
  if (forudShadere.length) return;
  const mine = (forudShadere = [() => {}]);
  for (const s of liste.slice(nr)) {
    const slip = await FORUD[s.id]?.().catch(() => null);
    if (!slip) continue;
    if (mine !== forudShadere || !boks) slip(); else mine.push(slip);
  }
}

// Adgang for automatiske tests (?test, atomlabTest.introtur)
export function testAdgang() {
  return {
    tilstand: () => ({ fase, nr, id: liste?.[nr]?.id ?? null, tid, stille: verden.stille, del, tekst: el?.tekst.classList.contains('vist') ? el.tekst.textContent : '', skilt: el?.skilt.classList.contains('vist') ? el.skilt.innerText : '' }),
    forhånd: () => forhånd,
    begynd, næste, pause, log: () => [...log], sekunder: () => liste.reduce((n, s) => n + s.sek, 0) + SLUT.sek,
    ider: () => liste.map((s) => s.id),
    ord: (n, t) => visOrd(liste[n], t), // (på startkortet: ordene i en scene, uden at den bygges)
    lyd: () => filmlyd.tilstand(),
    udgang: () => filmlyd.udgang(),
    // Går til et tidspunkt i scenen (sekunder) og tegner det
    tilTid: (t) => { for (let i = 0; i < 400 && tid < t && fase === 'kører'; i++) for (const f of [...verden.opdateringer]) f(0.05, performance.now() / 1000); },
  };
}
