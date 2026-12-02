// Kvantefysik, scenen "Bakken" (forløb 3 "Gennem bakken", PR B1 i docs/plan-kvante-forloeb-2-3.md): laboratoriet, hvor
// man skyder kugler, protoner og elektroner mod en bakke, de ikke har energi nok til at komme over. Kuglen vender altid,
// protonen slipper en sjælden gang igennem (tunneleffekten), og elektronen næsten altid. Tegningen står i
// js/kvante/bakke.js, modellen og teksterne i js/data/kvante-bakke.js. js/kvante.js skifter mellem bænken og bakken og
// giver skiltet øverst i midten (js/kvante/skilt.js).
// "Skyd" virker som på bænken: mens knappen holdes nede, og hurtigere og hurtigere. "Vis bølgen" tegner bølgen for én ad
// gangen (de andre lander, når deres egen, usynlige bølge når frem).

import * as THREE from 'three';
import { verden, passerTilBoks, fokusPå, stopKamera, begrænsDrejning, ROLIG } from './scene3d.js';
import { lyd } from './lyd.js';
import { lavKontakt } from './kontakt.js';
import { HVORFOR } from './data/hvorfor.js';
import { øvelse } from './paneler.js';
import { lavBakke } from './kvante/bakke.js';
import {
  STANDARD, GRÆNSER, SLAGS, PANEL, panelNøgle, CHANCE_NAVN, MÅLT_FØR_CHANCE, chance, chanceTekst, skiltTekst, tælTekst, MÆRKER,
  vejTekst, BAKKE_KORT, pakkeTider, FLYVETID, overToppen, tilfældig,
} from './data/kvante-bakke.js';

const $ = (id) => document.getElementById(id);
const FARVE = { kugle: [1.1, 1.1, 1.15], proton: [1.5, 0.55, 0.4], elektron: [0.45, 0.9, 1.4] }; // prikkerne
const BØLGE = { proton: [1.05, 0.6, 0.42], elektron: [0.35, 0.82, 1.2] }; // bølgebåndet
const HØJST_PR_SEK = 40;
const KUGLER_PR_SEK = 4;

// vindue: #kvanteVindue. skilt: skiltet øverst i midten. ikoner: bølge, prik og kugle (som bænkens mærker).
export function lavBakkeDel({ vindue, skilt, ikoner }) {
  const bakke = lavBakke();
  bakke.gruppe.visible = false;
  verden.scene.add(bakke.gruppe);
  const v = { slags: 'proton', ...STANDARD, bølgen: true };
  let aktiv = false;
  let rng = tilfældig(1);
  let holder = false;
  let holdTid = 0;
  let rest = 0;
  let kø = 0;
  let køFart = 20;
  let selvMål = 0; // programmet holder selv "Skyd" nede, til så mange er landet (turen i B2 og testene)
  let påVej = []; // { tid, side, r, glimt }: protoner og elektroner, der lander om lidt
  let tilbage = 0;
  let igennem = 0;
  let panelTegnet = '';
  let panelTid = 0;

  // ---------- Mærkerne i scenen: fangernes navne, linjen, bakken og det, der er på vej ----------
  const mærker = {};
  for (const hvad of ['tilbage', 'igennem', 'linje', 'bakke', 'vej']) {
    const el = document.createElement('p');
    el.className = `kvb-mærke ${hvad}`;
    el.dataset.mærke = hvad;
    el.hidden = true;
    if (hvad === 'vej') el.innerHTML = '<i aria-hidden="true"></i><span></span>';
    else el.textContent = MÆRKER[hvad];
    vindue.append(el);
    mærker[hvad] = el;
  }

  // ---------- Venstre panel ----------
  for (const b of document.querySelectorAll('[data-kvb-slags]')) b.addEventListener('click', () => { lyd.klik(); vælgSlags(b.dataset.kvbSlags); });
  $('kvbTykkelse').addEventListener('input', (h) => sæt({ tykkelse: skala(h.target.value, GRÆNSER.tykkelse) }));
  $('kvbHøjde').addEventListener('input', (h) => sæt({ højde: skala(h.target.value, GRÆNSER.højde) }));
  const bølgeKontakt = lavKontakt($('kvbBølgen'));
  bølgeKontakt.knap.addEventListener('click', () => {
    lyd.klik();
    sæt({ bølgen: !v.bølgen });
    if (v.bølgen) skud(); // man ser bølgen med det samme
  });
  $('kvbForfra').addEventListener('click', () => { lyd.klik(); forfra(); });
  lavSkydKnap($('kvbSkyd'));

  const skala = (x, [lav, høj]) => lav + ((høj - lav) * Number(x)) / 100;
  const tilSkyder = (x, [lav, høj]) => Math.round(((x - lav) / (høj - lav)) * 100);
  const bølgeNu = () => v.bølgen && v.slags !== 'kugle';

  function start() {
    aktiv = true;
    bakke.gruppe.visible = true;
    verden.styring.autoRotate = false;
    begrænsDrejning({ vandret: 0.55, lodret: 0.7 });
    verden.styring.maxPolarAngle = Math.PI / 2 - 0.04; // ikke under bordet
    $('kvHvorfor').innerHTML = BAKKE_KORT.map((id) => `<button class="hvorfor" data-hvorfor="${id}">${HVORFOR[id].spørgsmål}</button>`).join('');
    ændret();
    kamera({ straks: true });
  }

  function stop() {
    aktiv = false;
    holder = false;
    selvMål = 0;
    kø = 0;
    påVej = [];
    bakke.ryd();
    bakke.gruppe.visible = false;
    for (const el of Object.values(mærker)) el.hidden = true;
    øvelse('kvante', false);
  }

  // Til start: kugle, proton eller elektron, standardbakken og "Vis bølgen" slået til
  function nulstil() {
    Object.assign(v, { slags: 'proton', ...STANDARD, bølgen: true });
  }

  function vælgSlags(slags) {
    if (!SLAGS.includes(slags) || slags === v.slags) return;
    v.slags = slags;
    forfra();
  }

  function sæt(nyt) {
    Object.assign(v, nyt);
    ændret();
  }

  // Noget er ændret: Fangerne tømmes, og tilfældet starter forfra med frø 1 (som på bænken)
  function ændret() {
    påVej = [];
    tilbage = igennem = 0;
    rng = tilfældig(1);
    bakke.ryd();
    bakke.sæt(v);
    visStyring();
    panel(true);
    tegnSkilt();
    tegnMærker();
  }

  function forfra() {
    holder = false;
    selvMål = 0;
    kø = 0;
    ændret();
  }

  // ---------- Skuddene ----------
  function lavSkydKnap(knap) {
    let fraFinger = false;
    knap.addEventListener('pointerdown', (h) => {
      if (h.button > 0) return;
      fraFinger = true;
      try { knap.setPointerCapture(h.pointerId); } catch { /* fx et kunstigt tryk */ }
      trykSkyd();
    });
    const slip = () => { holder = false; };
    for (const navn of ['pointerup', 'pointercancel', 'lostpointercapture']) knap.addEventListener(navn, slip);
    // Tastaturet (Enter og mellemrum) giver et klik uden finger: et lille salvo (kugler: én)
    knap.addEventListener('click', () => {
      if (fraFinger) { fraFinger = false; return; }
      trykSkyd();
      holder = false;
      if (v.slags !== 'kugle') kø += 4;
    });
  }

  function trykSkyd() {
    if (!aktiv) return;
    holder = true;
    holdTid = 0;
    rest = 0;
    skud();
  }

  // Ét skud. instant: prikken tændes straks (testene). Hvor den lander, trækkes med chancen (et fast frø fra sidste ændring).
  function skud(instant = false) {
    if (!aktiv) return;
    const r = [rng(), rng()];
    if (v.slags === 'kugle') {
      const side = overToppen(v) ? 1 : -1;
      if (instant) return land({ side, r });
      const z = (rng() - 0.5) * 0.8;
      if (bakke.kugle(z, (s) => { if (aktiv) land({ side: s, r }); })) lyd.klik();
      return;
    }
    const side = rng() < chance(v.slags, v) ? 1 : -1;
    if (instant) return land({ side, r });
    bakke.blink();
    if (bølgeNu()) {
      const tegnet = !bakke.pakkeKører(); // denne får den tegnede bølge (og et glimt, når den lander)
      if (tegnet) bakke.pakke(BØLGE[v.slags], v.slags);
      påVej.push({ tid: pakkeTider(v).prik, side, r, glimt: tegnet });
      return;
    }
    påVej.push({ tid: FLYVETID, side, r });
  }

  function land({ side, r, glimt = false }) {
    if (side > 0) igennem++;
    else tilbage++;
    bakke.prik(side, FARVE[v.slags], r);
    if (glimt) bakke.glimt();
  }

  // Programmet holder selv "Skyd" nede (det går hurtigere og hurtigere), til mål er landet
  function holdSelv(mål) {
    if (!aktiv) return;
    selvMål = mål;
    if (holder) return;
    trykSkyd();
  }

  const iGang = () => holder || kø > 0 || påVej.length > 0 || bakke.iLuften() > 0 || bakke.pakkeKører();

  // ---------- Hvert billede (kaldes af js/kvante.js, når Bakken er fremme) ----------
  function opdater(dt, tid) {
    if (!aktiv) return;
    const kugle = v.slags === 'kugle';
    if (holder) {
      holdTid += dt;
      rest += (kugle ? Math.min(KUGLER_PR_SEK, 1.2 + 1.2 * holdTid) : Math.min(HØJST_PR_SEK, 2 * 2 ** (holdTid / 0.8))) * dt;
    }
    if (selvMål && tilbage + igennem + påVej.length + bakke.iLuften() >= selvMål) {
      selvMål = 0;
      holder = false;
    }
    if (kø > 0) {
      const n = Math.min(kø, køFart * dt + 0.5);
      rest += n;
      kø = Math.max(0, kø - n);
    }
    let n = Math.floor(rest);
    rest -= n;
    if (kugle) n = Math.min(n, 1);
    while (n-- > 0) skud();
    let landet = false;
    for (const p of påVej) {
      p.tid -= dt;
      if (p.tid <= 0) landet = true;
    }
    if (landet) {
      const nu = påVej.filter((p) => p.tid <= 0);
      påVej = påVej.filter((p) => p.tid > 0);
      for (const p of nu) land(p);
    }
    bakke.opdater(dt, tid);
    // Mens der skydes, og noget er på vej, står højre panel tonet ned, til man rører det (F4, js/paneler.js)
    øvelse('kvante', iGang());
    tegnSkilt();
    tegnMærker();
    panelTid += dt;
    if (panelTid > 0.25) { panelTid = 0; panel(); }
  }

  function tegnSkilt() {
    if (!aktiv) return;
    skilt.sæt({ ...skiltTekst(v), tal: tælTekst(tilbage, igennem) });
  }

  // Mærkerne følger scenen. De holdes inden for scenen og rykker op over hinanden, hvis de dækker hinanden (stilguiden B18).
  // Fangernes navne og bakkens står over det, de hører til, linjens og vejens under.
  const tV = new THREE.Vector3();
  const vejTegnet = { nøgle: '' };
  function tegnMærker() {
    if (!aktiv) return;
    const vis = {
      tilbage: true, igennem: true, linje: true, vej: true,
      bakke: bølgeNu() && bakke.pakkeIBakken(),
    };
    const vej = vejTekst(v);
    const nøgle = `${vej.ikon}|${vej.tekst}`;
    if (vejTegnet.nøgle !== nøgle) {
      vejTegnet.nøgle = nøgle;
      mærker.vej.className = `kvb-mærke vej ${vej.ikon === 'bølge' ? 'bølge' : 'prik'}`;
      mærker.vej.querySelector('i').innerHTML = ikoner[vej.ikon];
      mærker.vej.querySelector('span').textContent = vej.tekst;
    }
    const r = vindue.getBoundingClientRect();
    const c = verden.renderer.domElement.getBoundingClientRect();
    const sat = [];
    for (const hvad of ['tilbage', 'igennem', 'vej', 'linje', 'bakke']) {
      const el = mærker[hvad];
      if (el.hidden === vis[hvad]) el.hidden = !vis[hvad];
      if (!vis[hvad]) continue;
      bakke.gruppe.localToWorld(bakke.punkt(hvad, tV)).project(verden.kamera);
      const b = el.offsetWidth;
      const h = el.offsetHeight;
      const under = hvad === 'vej' || hvad === 'linje';
      let x = c.left - r.left + ((tV.x + 1) / 2) * c.width - b / 2;
      let y = c.top - r.top + ((1 - tV.y) / 2) * c.height + (under ? 8 : -h - 6);
      x = Math.min(r.width - b - 6, Math.max(6, x));
      y = Math.min(r.height - h - 14, Math.max(4, y));
      for (const [x2, y2, b2, h2] of sat) {
        if (x < x2 + b2 + 4 && x + b + 4 > x2 && Math.abs(y - y2) < Math.max(h, h2) + 4) y = y2 - h - 4;
      }
      sat.push([x, y, b, h]);
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
    }
  }

  // ---------- Kameraet: scenen set fra siden, lidt oppefra (mere oppefra på et smalt billede) ----------
  const ret = new THREE.Vector3();
  const op = new THREE.Vector3();
  function udsnit() {
    const r = vindue.getBoundingClientRect();
    const forhold = r.height > 10 ? r.width / r.height : 1.5;
    const t = THREE.MathUtils.clamp((forhold - 0.7) / 0.9, 0, 1);
    const e = THREE.MathUtils.degToRad(26 - 10 * t);
    ret.set(0, Math.sin(e), Math.cos(e));
    op.set(0, Math.cos(e), -Math.sin(e));
    // Kassen står fast (bakken højst), så kameraet ikke hopper, mens man trækker i højden
    const kasse = bakke.kasse();
    kasse.max.y = Math.max(kasse.max.y, GRÆNSER.højde[1] + 0.1);
    const midt = kasse.getCenter(new THREE.Vector3());
    const str = kasse.getSize(new THREE.Vector3());
    const hb = (str.x / 2) * 1.06; // de nære hjørner er lidt større i billedet (perspektivet)
    const hh = (str.y / 2) * Math.cos(e) + (str.z / 2) * Math.sin(e);
    bakke.gruppe.localToWorld(midt);
    midt.addScaledVector(op, hh * 0.12); // plads øverst til skiltet
    return { mål: midt, kasse: [hb * 1.04, hh * 1.3] };
  }
  function kamera({ straks = false, blødt = false } = {}) {
    if (!aktiv) return;
    const { kamera: k, styring } = verden;
    const { mål, kasse } = udsnit();
    if (blødt && !straks) {
      k.position.copy(styring.target).addScaledVector(ret, Math.max(k.position.distanceTo(styring.target), 6));
      styring.update();
      return fokusPå({ mål, kasse });
    }
    stopKamera();
    styring.target.copy(mål);
    const afstand = straks ? 16 : Math.max(k.position.distanceTo(mål), 6);
    k.position.copy(mål).addScaledVector(ret, afstand);
    styring.update();
    passerTilBoks(kasse[0], kasse[1]);
    if (straks || ROLIG) {
      k.position.copy(mål).addScaledVector(ret, verden.målAfstand ?? afstand);
      verden.målAfstand = null;
      styring.update();
    }
  }

  // ---------- Panelerne ----------
  function visStyring() {
    for (const b of document.querySelectorAll('[data-kvb-slags]')) {
      b.classList.toggle('valgt', b.dataset.kvbSlags === v.slags);
      b.setAttribute('aria-pressed', String(b.dataset.kvbSlags === v.slags));
    }
    $('kvbTykkelse').value = String(tilSkyder(v.tykkelse, GRÆNSER.tykkelse));
    $('kvbHøjde').value = String(tilSkyder(v.højde, GRÆNSER.højde));
    bølgeKontakt.sæt(v.bølgen);
    bølgeKontakt.knap.disabled = v.slags === 'kugle';
  }

  // Højre panel: titel, tekst og chancen (som "?", til nogle er landet, så tallet ikke er svaret, før man har prøvet)
  function panel(straks = false) {
    if (!aktiv) return;
    const nøgle = panelNøgle(v);
    const p = PANEL[nøgle];
    const værdi = tilbage + igennem >= MÅLT_FØR_CHANCE ? chanceTekst(chance(v.slags, v)) : '?';
    const tegn = `${nøgle}|${værdi}`;
    if (tegn === panelTegnet && !straks) return;
    panelTegnet = tegn;
    $('kvTitel').textContent = p.titel;
    $('kvTekst').textContent = p.tekst;
    const dl = $('kvTal');
    dl.hidden = false;
    dl.innerHTML = '<div><dt></dt><dd></dd></div>';
    dl.querySelector('dt').textContent = CHANCE_NAVN;
    dl.querySelector('dd').textContent = værdi;
  }

  return {
    gruppe: bakke.gruppe,
    start,
    stop,
    nulstil,
    opdater,
    kamera,
    aktiv: () => aktiv,
    // Til tests (?test): atomlabTest.kvante.bakke
    testAdgang: () => ({
      valg: () => ({ ...v }),
      slags: (s) => vælgSlags(s),
      sæt: (nyt) => sæt(nyt),
      forfra: () => forfra(),
      // Skyder n med det samme (fast frø fra sidste ændring), så tallene kan regnes på
      skyd(n) {
        for (let i = 0; i < n; i++) skud(true);
        tegnSkilt();
        panel();
        return { tilbage, igennem };
      },
      skydÉn: () => skud(),
      holdSelv: (mål) => holdSelv(mål),
      tal: () => ({ tilbage, igennem, påVej: påVej.length, iLuften: bakke.iLuften(), prikker: bakke.antal() }),
      chance: () => chance(v.slags, v),
      holder: () => holder,
      synlig: () => bakke.gruppe.visible,
      // Bølgen lige nu: kører den, hvor langt er den, hvor stor er den ved x, og hvor meget lyser fangernes skærme
      pakke: (x = null) => ({ kører: bakke.pakkeKører(), t: bakke.pakkeTid(), ved: x == null ? null : bakke.bølgeVed(x), skærme: bakke.skærmLys() }),
      kugleX: () => bakke.kugleX(),
      mærker: () => Object.fromEntries(Object.entries(mærker).map(([k, el]) => [k, el.hidden ? '' : el.textContent])),
      // Mærkernes kasser på skærmen (til at se, at de står inden for scenen og ikke oven i hinanden)
      mærkeKasser: () => Object.values(mærker).filter((el) => !el.hidden).map((el) => { const b = el.getBoundingClientRect(); return { hvad: el.dataset.mærke, left: b.left, right: b.right, top: b.top, bottom: b.bottom }; }),
      skydeKnap: () => ({ bølgen: bølgeKontakt.til, bølgeSlået: bølgeKontakt.knap.disabled }),
      spol(sek) {
        for (let t = 0; t < sek; t += 0.05) opdater(0.05, t);
      },
    }),
  };
}
