// "Stå på månerne" i Solsystemet (spor Måner, docs/drejebog-maaner-landing.md afsnit 5-8, 10 og 12): en måne fra
// kredsløb med en gul ring over stedet, flyvningen ned og landingen, og turen "Stå på månerne".
// - Europa (L1-L2): landingen på en isflage i Conamara Chaos med Jupiter stor og stille på himlen mod vest, og
//   puslespillet med Galileos billede (trin 1-2).
// - Enceladus (L3): landingen på kanten af revnen Damascus Sulcus med Saturn over revnens anden kant, fontænerne og sneen
//   (js/maaner/fontaener-naer.js), hoppet (dobbelttryk eller mellemrum) og banetegningen (js/maaner/banetegning.js) med
//   fontænerne kraftigst længst fra Saturn (trin 3-4).
// Landskabet og himlen er isverdenen (js/maaner/isverden.js), kloden er js/maaner/maaneklode.js og puslespillet
// js/maaner/puslespil.js. Tallene og teksterne står i js/data/maaner/staamaaner.js og turens tekster i
// js/data/forloeb/staa-paa-maanerne.js. Står under Saturn ("Forsøg") som "Under isen" og "Land med Huygens"
// (drejebogens afsnit 18, svar 2), og "🧍 Stå på Europa" ved Europa og "🧍 Stå på Enceladus" ved Enceladus åbner det
// (data-maane på knappen vælger månen).
//
// Én verden hele vejen ned (L2): Kloden og landskabet står i stedets egne retninger (1 enhed = 1 km, x mod øst, y op, z
// mod syd, stedet i 0), så kameraet kan flyve fra kredsløb til øjenhøjde uden at skifte verden og uden en toning. Højt
// oppe skaleres månen ned med k, og kameraet holdes i verdens midte (som js/solsystem/rejse.js), så kloden står inden for
// himlen (kuplen 500 enheder ude, planeten 300 og stjernerne fra 700), og stjernerne ikke flytter sig, når man drejer.
// Stående er k = 1, og kameraet står i (0, 1,7 m, 0) som i L1.
//
// Tilstandene: 'kredsløb' (man drejer om kloden) → 'ned' (flyvningen og landingen, FLYV_TID.ned s) → 'står' (man drejer
// hovedet, kikkerten, klokken og på Enceladus hoppet) ⇄ 'pusleOp'/'pusle'/'pusleNed' (Europa: kameraet stiger op og ser
// lige ned på Galileos billede) og 'op' (op i kredsløb igen). 'rejse' (L3): fra kredsløb om én måne til kredsløb om den
// anden (kameraet trækker sig væk, toner til sort, mens den nye måne hentes, og flyver ind til den). Kortene lægges i
// grafikkortet, og skyggerne regnes, mens man er i kredsløb (kameraet står stille). Flyvningen starter først, når
// landskabet er klar. Kun én måne ad gangen: Den forriges billeder frigives (sin egen ejer pr. måne), når man rejser.

import * as THREE from 'three';
import { verden, ROLIG, drejHimmel, stedHimmel, LAV_KVALITET, TEST_HURTIG, centrerVindue, holdBasis, sætHøjPrøve, højPrøveNu } from '../scene3d.js';
import { efterTrin, maalGrafik } from '../grafiktrin.js';
import { kunStoej } from './detalje.js';
import { BLOKKE_TRIN } from './blokke.js';
import { hent, MAPPE } from '../solsystem/hent.js';
import { detaljeFil } from './detalje.js';
import { lavShadereFørst } from '../solsystem/shadere.js';
import { skyggeMåling, skyggeMålingLinjer } from '../solsystem/landskab-kerne.js';
import { lavSkarphedVagt } from '../solsystem/skarphed.js';
import { navneKnap, navneTil } from '../solsystem/navne.js';
import { lavHentebjælke, frigivBilleder } from '../hentning.js';
import { foldFørsteGang } from '../paneler.js';
import { startForløb, stopForløb, starterSelv, kørerForløb, forløbVenter, forløbRørt, forløbVink, forløbTest, forløbFase, visFærdig, lukFærdig } from '../forloeb.js';
import { tagVentForløb } from '../gaa.js';
import { lavRytme, sætLevende, delTal } from '../data/levende-tal.js';
import { lavIsverden, ØJE } from './isverden.js';
import { lavTitanverden } from './titanverden.js';
import { lavMåneklode } from './maaneklode.js';
import { lavPuslespil } from './puslespil.js';
import { lavFontæner } from './fontaener-naer.js';
import { lavBanetegning } from './banetegning.js';
import { lavIsklump } from './isklump.js';
import { STÅ_PÅ_MÅNERNE } from '../data/forloeb/staa-paa-maanerne.js';
import { TEKST_TITAN, KNAP_TITAN } from '../data/maaner/titan.js';
import { introKører } from '../introflag.js';
import {
  STEDER, MÅNER, PLANETER, TAL, SIDE, KNAP, TEKST, KREDSLØB_PÅ, FLYV_TID, PUSLE, PÅ_MÅNEN, REJSE, MÅNE_KNAP, HOP, BANE_TEKST,
  klokken, formørkelsenStarter, planetSet, højdeOgKompas, lokalt, døgnPå, fontæneStyrke, middelAnomali,
} from '../data/maaner/staamaaner.js';

// Sekunder for et døgn på månen, når dagen går (▶) og går hurtigt (⏩). Enceladus: et omløb på ca. 20 s med ⏩
// (drejebogens afsnit 6, trin 4).
// Titan (L4): et døgn på ca. 4 min (drejebogens afsnit 8).
const DAG_TIDER = { europa: { spil: 600, hurtig: 100 }, enceladus: { spil: 240, hurtig: 20 }, titan: { spil: 240, hurtig: 40 } };
const GRAD = Math.PI / 180;
const HIMMEL = 250; // enheder: så langt væk må det synlige af månen højst være (kuplen står 500 ude, planeten 300)
const LANDSKAB_FRA = 900; // km: under denne højde vises landskabet over kloden
const LANDSKAB_FRA_TITAN = 60; // km: (højere oppe skjuler disen det helt: under 5 % af lyset fra jorden når op)
// Hvor meget landskabet ser ud som kloden under flyvningen fra og til kredsløb (1 = helt): over ca. 800 km og i
// begyndelsen af flyvningen (t under ca. 0,2), så det ikke springer frem, når det slås til. Enceladus' kredsløb ligger
// under LANDSKAB_FRA (ca. 690 km), og skiftet sås, når flyvningen startede (brugerens fund 11. december 2026).
const KLODE_VÆGT = { fra: 250, til: 800, t0: 0.03, t1: 0.22 };
const glatTrin = (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const klodeVægt = (h, t) => Math.max(glatTrin(h, KLODE_VÆGT.fra, KLODE_VÆGT.til), 1 - glatTrin(t, KLODE_VÆGT.t0, KLODE_VÆGT.t1));
const EKS_KREDSLØB = 0.3; // eksponeringen i kredsløb (den solbeskinnede is fylder billedet)
const ØJE_KM = ØJE / 1000;
const KORT_KVALITET = () => (TEST_HURTIG || introKører() ? '2k' : efterTrin('4k', '8k')); // (grafiktrinnet, når kortet hentes. Introturen ser aldrig kloden udefra)
const Y = new THREE.Vector3(0, 1, 0);
const glat = (t) => t * t * (3 - 2 * t);
const klem = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const blødt = (s) => s - Math.sin(2 * Math.PI * s) / (2 * Math.PI); // blød start og slutning (0 til 1)
const HEL_TID = 1.5; // s: isen står hel i turens trin 2, før flagerne glider fra hinanden
const REJSE_TID = { væk: 1.6, mod: 2.4, ton: 0.35 }; // s: fra den ene måne og ind til den anden

// Den måne, man står ved (til panelets side og undertitlen), og den måne, en knap med data-maane har valgt (fx "🧍 Stå
// på Enceladus" ved Enceladus): sat, før knappens data-gaa vælger fænomenet
let aktivMåne = 'europa';
let ventMåne = null;
document.addEventListener('click', (h) => {
  const b = h.target.closest?.('[data-maane]');
  if (b && MÅNER[b.dataset.maane]) ventMåne = b.dataset.maane;
}, true);

// Billederne til Enceladus, som introturen henter på forhånd (de samme navne som i isverden.js)
function introFiler() {
  if (TEST_HURTIG) return [];
  const lag = [0, 1, 2, 3].flatMap((n) => [`maaner-landskab/enceladus-h${n}.png`, `maaner-landskab/enceladus-f${n}.jpg`]);
  return [`enceladus-${KORT_KVALITET()}.jpg`, ...lag, `saturn-${efterTrin('2k', '4k')}.jpg`, detaljeFil('enceladus')].map((f) => new URL(f, MAPPE).href);
}

export default {
  id: 'staamaaner',
  introFiler,
  navn: 'Stå på månerne',
  ikon: '🧍',
  get undertitel() { return PÅ_MÅNEN[aktivMåne].undertitel; },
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
    let tidKører = false; // tiden går (▶ eller ⏩): opdater er kaldt inden for de sidste 0,25 s
    let opdaterT = -1;
    const startMåne = introKører() ? 'enceladus' : ventMåne ?? 'europa'; // (introturen står på Enceladus)
    ventMåne = null;
    let tilstand = 'kredsløb';
    let kikkert = 1;
    let tid = 0; // sekunder (til ringens puls, fontænerne og vinkene, også under pause)
    let landetT = -1; // sekunder siden kameraet nåede isen
    let ventLand = false; // man trykkede på ringen, før landskabet var klar
    let vist = false; // tæppet er tonet ud
    let startet = false; // kameraet er stillet i kredsløb (første billede)
    let grafikMålt = false; // grafiktrinnet er målt (eller skulle ikke måles) i dette besøg
    const gemt = {};
    const bjælke = lavHentebjælke();
    const skarpVagt = lavSkarphedVagt({ navn: 'Stå på månerne' }); // skarpheden efter behov på touch, mens man står (som Stå på Mars)
    // Telefon på langs (drejebogens afsnit 7 og stilguiden B19, L5): højre panel står foldet første gang, så scenen har
    // pladsen (før var scenen 329 px bred i laboratoriet). Fanen "‹" henter det, og valget huskes (js/paneler.js).
    if (matchMedia('(max-height: 500px) and (orientation: landscape)').matches) foldFørsteGang('solsystem', 'højre', 'staamaaner');

    // ---------- Månen: kloden og landskabet i stedets retninger ----------
    // Alt, der hører til én måne, sættes i sætMåne og fjernes i fjernMåne (rejsen mellem månerne)
    const måne = new THREE.Group();
    gruppe.add(måne);
    let id, ST, MÅ, RK, PM, KNAP_M, TEKST_M, JUP, JUP_R, DØGN_M, DAG_TID;
    let klode = null, land = null, data = null, fontæner = null, klumpen = null;
    let stedNu = 'kant'; // Titan: 'kant' (kløftens kant) eller 'strand' (nede ved bugten)
    let plaskVed = -1; // (tid, da isklumpen ramte søen)
    let hentet = false; // landskabets lag og planetens kort er hentet
    let shadere = null; // null, 'i gang' eller 'klar' (anden runde, når lagene er hentet)
    // Første runde: alle månens shadere (også skyggernes og AO's regneshadere), lavet så snart landskabet er bygget, mens
    // tæppet er sort. På Tab A11 (Mali) kostede hver 133-269 ms i ét stræk på hovedtråden (måling 3 i
    // docs/maalinger/grafiktrin-2026-12.md), og det skete i kredsløb, hvor kloden kunne ses. Tæppet venter på dem, dog
    // højst SHADER_FRIST s (så det aldrig bliver ved med at være sort, hvis en browser ikke siger, at de er klar).
    let shadereFørst = null; // null, 'i gang' eller 'klar'
    let landT = 0; // (tid, da landskabet blev bygget)
    const SHADER_FRIST = 8;
    const shadereKlar = () => shadereFørst === 'klar' || tid - landT > SHADER_FRIST;
    let klar = false; // landskabet er klar til at blive vist (kortene i grafikkortet, shaderne og de første skygger)
    let kortHentet = false; // klodens kort
    let måneNr = 0; // tæller op ved hvert skift, så svar fra en forladt måne ignoreres
    let ejer = null; // månens billeder (frigives, når man rejser videre)
    let h0km = 0; // højden lige under stedet (km), når lagene er hentet
    const midt = new THREE.Vector3(); // klodens midte (km, stedets retninger)
    const Rc = () => RK + h0km; // afstanden fra midten til isen ved stedet
    const kamM = new THREE.Vector3(0, ØJE_KM, 0); // kameraet (km, stedets retninger)
    const kamQ = new THREE.Quaternion();
    const off = new THREE.Vector3(); // det punkt (km), der står i verdens midte
    let k = 1; // enheder pr. km
    const højdeAf = (p) => p.distanceTo(midt) - Rc();
    const skalaVed = (h) => Math.min(1, HIMMEL / Math.sqrt(Math.max(1e-9, 2 * Rc() * h + h * h)));
    const lokal = (v, ud) => ud.set(v[0], v[2], -v[1]); // fra [øst, nord, op] til verden
    const tilM = (v) => { const [ø, n, o] = lokalt(ST, v); return new THREE.Vector3(ø, o, -n); };
    const tilJ = new THREE.Vector3(); // mod planetens midte (verden)
    const jupOp = new THREE.Vector3(); // lodret op fra planetens midte, vinkelret på retningen mod den
    const jupVenstre = new THREE.Vector3();
    const retningKredsløb = new THREE.Vector3();

    let himmelFra = null;
    function sætMåne(nyId) {
      id = nyId;
      aktivMåne = nyId;
      ST = STEDER[id];
      MÅ = MÅNER[id];
      himmelFra = stedHimmel(MÅ.planet, MÅ.deklination); // de rigtige stjerner på den årstid
      RK = MÅ.r;
      PM = PÅ_MÅNEN[id];
      KNAP_M = PM.knap;
      TEKST_M = PM.tekst;
      const js = planetSet(ST);
      JUP = højdeOgKompas(js.retning); // planetens midte set fra stedet (højde og kompas, grader)
      JUP_R = THREE.MathUtils.radToDeg(js.halv); // planetens halve bredde (grader)
      lokal(js.retning, tilJ);
      jupOp.copy(Y).addScaledVector(tilJ, -tilJ.y).normalize();
      jupVenstre.crossVectors(Y, tilJ).normalize();
      const kr = KREDSLØB_PÅ[id];
      const φ = kr.bredde * GRAD, λ = kr.længde * GRAD;
      retningKredsløb.copy(tilM([Math.cos(φ) * Math.cos(λ), Math.cos(φ) * Math.sin(λ), Math.sin(φ)])).normalize();
      DØGN_M = døgnPå(MÅ);
      DAG_TID = DAG_TIDER[id];
      hentet = false;
      shadere = null;
      shadereFørst = null;
      klar = false;
      kortHentet = false;
      h0km = 0;
      midt.set(0, -RK, 0);
      const mit = ++måneNr;
      const nu = () => aktiv && mit === måneNr;
      ejer = { navn: `staamaaner-${id}-${mit}` };
      const hentM = (navn, f, valg = {}) => hent(navn, f, { ...valg, ejer });
      klode = lavMåneklode({ st: ST, R: RK });
      måne.add(klode.gruppe);
      bjælke.vent(`Henter ${MÅ.navn} …`, () => aktiv);
      if (id === 'titan') kortHentet = true; // (Titan: jorden ses ikke gennem disen fra rummet, så kloden har intet kort)
      // (vendt: pakket ud uden for hovedtråden og lagt i grafikkortet i strimler, ét stykke pr. billede, js/solsystem/kortkoe.js.
      // Som et <img> i ét stykke gav 8k-kortet et ryk på ca. 300 ms på en RTX 4060 og 400-750 ms på Iris Xe, 11. december 2026)
      else hentM(`${id}-${KORT_KVALITET()}.jpg`, (t) => {
        if (!nu()) return;
        klode.sætKort(t);
        land?.klodeKort?.(t, klode.kortSrgb, klode.tilMåne); // (overgangen ved landskabets kant, isverden.js)
        kortHentet = true;
        if (!land) bjælke.vent(`Henter isen på ${MÅ.navn} …`, () => aktiv);
      }, { farve: false, kanaler: 1, anisotropi: Math.min(8, verden.renderer.capabilities.getMaxAnisotropy()), fejl: () => { kortHentet = true; }, vendt: true });
      fetch(new URL(`maaner-landskab/${ST.json}`, MAPPE)).then((s) => s.json()).then((d) => {
        if (!nu()) return;
        data = d;
        land = (id === 'titan' ? lavTitanverden : lavIsverden)({ renderer: verden.renderer, data, hent: hentM, st: ST });
        land.gruppe.visible = false;
        if (klode.harKort) land.klodeKort?.(klode.kort, klode.kortSrgb, klode.tilMåne);
        måne.add(land.gruppe);
        gruppe.add(land.himmelGruppe);
        if (land.regn) gruppe.add(land.regn);
        land.tid = ST.klokke;
        if (land.titan) {
          klumpen = lavIsklump({
            forælder: vindue, lu: land.luft, tekst: TEKST_TITAN,
            vedPlask: () => { plaskVed = tid; },
            vedBund: () => {},
          });
          gruppe.add(klumpen.gruppe);
        }
        if (d.fontæner) {
          fontæner = lavFontæner({ st: ST, R: RK, kilder: d.fontæner });
          fontæner.vis = fontæneKontakt;
          måne.add(fontæner.gruppe);
        }
        // Hele månens scene (også det skjulte: regnen, fontænerne, isklumpen og landskabet) og regneshaderne, før tæppet
        // toner ud (se shadereFørst). Lagenes billeder ændrer ikke shaderne, så det behøver ikke vente på dem.
        shadereFørst = 'i gang';
        landT = tid;
        const regne = land.regneShadere ?? [];
        let mangler = 1 + regne.length;
        const én = () => { if (nu() && --mangler === 0) shadereFørst = 'klar'; };
        lavShadereFørst(gruppe, () => nu(), { alle: true, færdig: én });
        for (const lav of regne) lav({ hovedtråd: true, aktiv: () => nu(), færdig: én });
        land.gåTil(() => {
          if (!nu()) return;
          hentet = true;
          h0km = land.højde / 1000;
          klode.sætH0(h0km);
          fontæner?.sætH0(land.højde);
          midt.set(0, -Rc(), 0);
          if (kortHentet) bjælke.færdig();
        }, læg);
      }).catch((e) => { if (aktiv) console.warn('Stå på månerne: lagene kunne ikke hentes', e); });
    }
    function fjernMåne() {
      måneNr++;
      lægKø = null;
      efterKlar = null;
      if (land) {
        land.frigiv();
        land.stop();
        måne.remove(land.gruppe);
        gruppe.remove(land.himmelGruppe);
        if (land.regn) gruppe.remove(land.regn);
      }
      if (fontæner) { måne.remove(fontæner.gruppe); fontæner.stop(); }
      if (klumpen) { gruppe.remove(klumpen.gruppe); klumpen.stop(); klumpen = null; }
      stedNu = 'kant';
      if (klode) { måne.remove(klode.gruppe); klode.stop(); }
      land = klode = data = fontæner = null;
      if (ejer) frigivBilleder(ejer);
      ejer = null;
      pusle.vis(false);
      bane.vis(false);
    }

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

    // ---------- Det, der står i scenen: ringens knap, navnene, højden og "Jupiter ›" (planeten ›) ----------
    const ringKnap = document.createElement('button');
    ringKnap.className = 'maane-ring';
    ringKnap.type = 'button';
    ringKnap.hidden = true;
    ringKnap.innerHTML = '<span class="maane-ring-navn"></span>';
    ringKnap.addEventListener('click', () => trykRing());
    const højdeSkilt = document.createElement('p');
    højdeSkilt.className = 'maane-hoejde';
    const højdeRytme = lavRytme();
    højdeSkilt.hidden = true;
    const modJupiter = document.createElement('button');
    modJupiter.className = 'maane-mod';
    modJupiter.type = 'button';
    modJupiter.hidden = true;
    modJupiter.addEventListener('click', () => drejMod(...startBlik()));
    const navneLag = document.createElement('div');
    navneLag.className = 'maane-navne';
    const navneSkilte = [0, 1].map((i) => {
      const p = document.createElement('p');
      p.className = i === 0 ? 'maane-navn' : 'fl-skilt'; // (planetens navn står ved dens venstre kant, ikke over den)
      p.hidden = true;
      navneLag.append(p);
      return p;
    });
    vindue.append(ringKnap, højdeSkilt, modJupiter, navneLag);
    function skrivNavne() {
      ringKnap.setAttribute('aria-label', `${TEKST_M.ring}: land her`);
      ringKnap.firstChild.textContent = TEKST_M.ring;
      navneSkilte[0].textContent = TEKST_M.modJupiter;
      navneSkilte[1].textContent = TEKST_M.solen;
      for (const el of navneSkilte) el.mål = null; // (bredden måles igen med det nye navn)
    }

    // Puslespillet (Europa, trin 2 og i laboratoriet)
    const pusle = lavPuslespil({
      forælder: vindue, mappe: new URL('maaner-landskab/', MAPPE), rolig: ROLIG,
      vedLagt: () => {},
      vedForbi: () => { if (kører()) forløbVink(STÅ_PÅ_MÅNERNE.vink.pusle); },
    });
    // Banetegningen (Enceladus, trin 4 og i laboratoriet, mens tiden går)
    // I laboratoriet står den foldet sammen, til man folder den ud (det huskes, mens man er her). I turens trin 4 står
    // den foldet ud (jeres fund 7. december 2026: den stod der hele tiden og forstyrrede).
    let baneÅben = false, baneVist = false;
    const bane = lavBanetegning({ forælder: vindue, tekst: BANE_TEKST, vedFold: (f) => { if (!kører()) baneÅben = !f; } });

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
    // Før landskabet kan vises: kortene i grafikkortet, shaderne og de første skygger, ét skridt pr. billede (som ved
    // Mars). Det sker i kredsløb, hvor kameraet står stille.
    function forbered() {
      if (lægKø) { lægÉt(); return; }
      if (!hentet || klar) return;
      if (!shadere) {
        shadere = 'i gang';
        const mit = måneNr;
        // Hele månens scene, også det, der er skjult (regnen, fontænerne, isklumpen), så landingen ikke laver nye shadere
        lavShadereFørst(gruppe, () => aktiv && mit === måneNr, { alle: true, færdig: () => { if (mit === måneNr) shadere = 'klar'; } });
        return;
      }
      if (shadere !== 'klar' || !land.forbered()) return;
      klar = true;
      bjælke.færdig();
      if (ventLand) { ventLand = false; land1(); }
      if (efterKlar) { const f = efterKlar; efterKlar = null; f(); }
    }
    let efterKlar = null; // det, der skal ske, når landskabet er klar (fx at stå på stedet efter "‹" i turen)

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
    // Kredsløbet: kameraet over KREDSLØB-punktet, så månen fylder ca. 86 % af hullet
    const afstandKredsløb = () => { const s = synsfelt(); return Rc() / Math.sin(0.86 * Math.min(s.b, s.h)); };
    const dMaks = () => 9000 * (RK / 1560.8) ** 0.5; // km: så langt væk kan man zoome i kredsløb
    let kKredsløb = 1;
    let flyttet = false; // man har selv drejet eller zoomet i kredsløb
    // Kameraet i kredsløb D km fra midten i retningen og med blikket mod midten (også under rejsen)
    function stilKredsløb(D, retning = retningKredsløb) {
      const DM = dMaks();
      kKredsløb = HIMMEL / Math.sqrt(DM * DM - Rc() * Rc());
      k = Math.min(kKredsløb, (0.95 * HIMMEL) / Math.sqrt(Math.max(1, D * D - Rc() * Rc())));
      kamM.copy(midt).addScaledVector(retning, D);
      off.copy(kamM);
      måne.scale.setScalar(k);
      måne.position.copy(off).multiplyScalar(-k);
      kamera.position.set(0, 0, 0);
      kamera.up.copy(Y);
      orbit.target.copy(midt).sub(off).multiplyScalar(k);
      kamera.lookAt(orbit.target);
      kamQ.copy(kamera.quaternion);
      kamera.near = klem(0.3 * (D - Rc()) * k, 0.0003, 40);
      kamera.updateProjectionMatrix();
    }
    function tilKredsløb(D = afstandKredsløb(), retning = retningKredsløb) {
      tilstand = 'kredsløb';
      flyvning = null;
      stilKredsløb(D, retning);
      k = kKredsløb;
      stilKredsløb(D, retning);
      Object.assign(orbit, { minDistance: (Rc() + 0.16 * RK) * k, maxDistance: dMaks() * k, enableZoom: true, rotateSpeed: 0.6, enabled: true });
      orbit.minPolarAngle = 0;
      orbit.maxPolarAngle = Math.PI;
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
    // (a: helt over det under ca. 40 km på Europa, ca. 8 km på Enceladus), og blikket går fra midten af kloden til lige
    // ned og så op mod horisonten (stedets blik og vinkel). Skærmens "op" peger først mod stedet (som i kredsløb, kompas
    // ret0) og drejer så langsomt mod blikket på jorden mellem ca. 60 og 3 km (Enceladus: 15 og 1 km).
    function vejNed({ fra, ret, kompas, vinkel, hSlut = ØJE_KM }) {
      const lille = RK / 1560.8; // (Enceladus er ca. 6 gange mindre: alt sker lavere)
      const hA = 40 * Math.max(0.2, lille), hB = 60 * Math.max(0.25, lille), hC = 3 * Math.max(0.33, lille);
      const u0 = fra.clone().sub(midt).normalize();
      const h0 = Math.max(1, fra.distanceTo(midt) - Rc());
      const l0 = Math.log(h0), l1 = Math.log(hSlut), lA = Math.log(hA);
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
        const a = glat(klem((l0 - l) / Math.max(1e-6, l0 - lA)));
        qT.slerpQuaternions(qId, qHen, a);
        dir.copy(u0).applyQuaternion(qT);
        pos.copy(midt).addScaledVector(dir, Rc() + h);
        // Blikket på jorden: lige ned over hA, -32° ved 1,2 km og stedets vinkel i øjenhøjde
        let v;
        if (h >= hA) v = -90;
        else if (h >= 1.2) v = -90 + 58 * glat(klem((lA - l) / (lA - Math.log(1.2))));
        else { const t = klem((Math.log(1.2) - l) / (Math.log(1.2) - l1)); v = -32 + (vinkel + 32) * (1 - (1 - t) ** 2); }
        qFra(ret0 + dRet * glat(klem((Math.log(hB) - l) / (Math.log(hB) - Math.log(hC)))), v, qJord);
        // Højt oppe: mod klodens midte (med stedets "op" opad, som styringen i kredsløb)
        if (a < 0.999) qOrb.setFromRotationMatrix(m.lookAt(pos, midt, Y));
        q.slerpQuaternions(qOrb, qJord, glat(klem((a - 0.3) / 0.45)));
        return h;
      };
    }
    // Titan (L4, drejebogens afsnit 6, trin 5): faldet gennem disen. Højden falder i logaritmer, men langsommere gennem
    // disen og der, hvor jorden dukker frem (knudepunkterne K, glattet med en monoton kurve), så det føles som at dykke i
    // tåge: ca. 2,5 s ind mod disen, ca. 4 s i disen (420 til 35 km, intet at se), ca. 4 s, hvor jorden dukker frem, og
    // ca. 3,5 s ned på kanten. Blikket: mod klodens midte i kredsløb, så skråt ned i disen (-48°, så den lyse horisont
    // ses foroven), stejlere ned, hvor jorden dukker frem (-62° ved 30 km), og op mod stedets blik til sidst.
    const TITAN_K = [[0, null], [0.17, Math.log(420)], [0.44, Math.log(35)], [0.74, Math.log(1.2)], [1, null]];
    function vejNedTitan({ fra, ret, kompas, vinkel, hSlut = ØJE_KM }) {
      const u0 = fra.clone().sub(midt).normalize();
      const h0 = Math.max(1, fra.distanceTo(midt) - Rc());
      const K = TITAN_K.map(([t, l], i) => [t, l ?? (i === 0 ? Math.log(h0) : Math.log(hSlut))]);
      // Hældningerne i knudepunkterne (Fritsch-Carlson, så kurven ikke slår bugter), 0 i enderne
      const d = K.slice(1).map((k, i) => (k[1] - K[i][1]) / (k[0] - K[i][0]));
      const m = K.map((k, i) => (i === 0 || i === K.length - 1 ? 0 : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
      const lAf = (s) => {
        let i = 0;
        while (i < K.length - 2 && s > K[i + 1][0]) i++;
        const [t0, y0] = K[i], [t1, y1] = K[i + 1];
        const hh = t1 - t0, t = klem((s - t0) / hh), t2 = t * t, t3 = t2 * t;
        return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * hh * m[i] + (-2 * t3 + 3 * t2) * y1 + (t3 - t2) * hh * m[i + 1];
      };
      const l0 = Math.log(h0), lA = Math.log(66);
      const qOrb = ret.clone();
      const qJord = new THREE.Quaternion();
      const dir = new THREE.Vector3();
      const qHen = new THREE.Quaternion().setFromUnitVectors(u0, Y);
      const ret0 = (Math.atan2(-u0.x, u0.z) / GRAD + 360) % 360;
      const dRet = ((((kompas - ret0) % 360) + 540) % 360) - 180;
      const qId = new THREE.Quaternion();
      const qT = new THREE.Quaternion();
      const mm = new THREE.Matrix4();
      const vVed = (h) => {
        if (h >= 400) return -90;
        if (h >= 60) return -90 + 42 * glat(klem((Math.log(400) - Math.log(h)) / (Math.log(400) - Math.log(60))));
        if (h >= 30) return -48 - 14 * glat(klem((Math.log(60) - Math.log(h)) / Math.log(2)));
        if (h >= 1.2) return -62 + 30 * glat(klem((Math.log(30) - Math.log(h)) / (Math.log(30) - Math.log(1.2))));
        const t = klem((Math.log(1.2) - Math.log(h)) / (Math.log(1.2) - Math.log(hSlut)));
        return -32 + (vinkel + 32) * (1 - (1 - t) ** 2);
      };
      return (s, pos, q) => {
        const l = lAf(s);
        const h = Math.exp(l);
        const a = glat(klem((l0 - l) / Math.max(1e-6, l0 - lA)));
        qT.slerpQuaternions(qId, qHen, a);
        dir.copy(u0).applyQuaternion(qT);
        pos.copy(midt).addScaledVector(dir, Rc() + h);
        qFra(ret0 + dRet * glat(klem((Math.log(60) - l) / (Math.log(60) - Math.log(3)))), vVed(h), qJord);
        if (a < 0.999) qOrb.setFromRotationMatrix(mm.lookAt(pos, midt, Y));
        q.slerpQuaternions(qOrb, qJord, glat(klem((a - 0.25) / 0.5)));
        return h;
      };
    }
    const vejNedFor = (valg) => (id === 'titan' ? vejNedTitan(valg) : vejNed(valg));
    const FLYV_TID_TITAN = { ned: 14, op: 6 };
    // Fra isen op over puslespillet (og ned igen): Højden stiger jævnt i logaritmer, og over ca. 300 m glider kameraet
    // hen over billedets midte, mens blikket drejer, til nord er opad og det ser lige ned.
    // syd: så mange km syd for midten ser kameraet ned, så billedet står højere på skærmen (over teksten, se puslePlads).
    function vejPusle({ kompas, vinkel, hTop, syd = 0 }) {
      const midtP = new THREE.Vector3((PUSLE.øst[0] + PUSLE.øst[1]) / 2000, 0, -(PUSLE.nord[0] + PUSLE.nord[1]) / 2000 + syd);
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
    function flyv(pose, T, { op = false, færdig, kredsløb = false } = {}) {
      const f = { pose, t: op ? 1 : 0, T: ROLIG ? 1e9 : T, op, færdig, rolig: ROLIG, kredsløb };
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
      if (land) {
        land.gruppe.visible = klar && højdeNu < (id === 'titan' ? LANDSKAB_FRA_TITAN : LANDSKAB_FRA);
        // Fra og til kredsløb ser landskabet ud som kloden, når det slås til, og får sine detaljer i løbet af de første ca.
        // 20 % af flyvningen eller under 800 km (rettelsen 12. december 2026, KLODE_VÆGT). Op igen omvendt.
        land.klodeVægt?.(f.kredsløb ? klodeVægt(højdeNu, f.t) : 0);
      }
      anvend();
      if ((f.op && f.t <= 0) || (!f.op && f.t >= 1)) {
        flyvning = null;
        f.færdig?.();
        if (f.rolig) requestAnimationFrame(() => { if (aktiv && !flyvning) tæppe.style.opacity = '0'; });
      }
    }

    // Landingen: fra kredsløb (eller hvor kameraet er) ned på stedet med blikket mod planeten
    function land1() {
      if (tilstand !== 'kredsløb') return;
      if (!klar) { ventLand = true; bjælke.vent(`Henter isen på ${MÅ.navn} …`, () => aktiv); return; }
      const [kompas, vinkel] = startBlik();
      tilstand = 'ned';
      landetT = -1;
      tiden('pause');
      skærm.classList.add('maane-flyver');
      skarpVagt.forud(); // (hjalp den lave skarphed før, bruges den også under flyvningen ned)
      fase(TEKST_M.sted(ST.navn), TEKST_M.flyver);
      flyv(vejNedFor({ fra: kamM.clone(), ret: kamQ.clone(), kompas, vinkel }), id === 'titan' ? FLYV_TID_TITAN.ned : FLYV_TID.ned, { færdig: påIsen, kredsløb: true });
    }
    function trykRing() {
      if (tilstand !== 'kredsløb') return;
      land1();
    }
    // På isen: k = 1, kameraet står i (0, 1,7 m, 0), og man drejer hovedet (som L1)
    function påIsen() {
      tilstand = 'står';
      stedNu = 'kant';
      k = 1;
      off.set(0, 0, 0);
      kamM.set(0, ØJE_KM, 0);
      eu.setFromQuaternion(kamQ, 'YXZ');
      sætBlik(-eu.y / GRAD, eu.x / GRAD);
      Object.assign(orbit, { minDistance: 1e-4, maxDistance: 1e-4, enableZoom: false, rotateSpeed: -0.35 / kikkert, enabled: true });
      kamera.up.copy(Y);
      kamera.near = 0.0003;
      kamera.updateProjectionMatrix();
      if (land) { land.gruppe.visible = true; land.klodeVægt?.(0); }
      landetT = 0;
      skarpVagt.start();
      fase(TEKST_M.sted(ST.navn), TEKST_M.stå);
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
      if (id === 'titan' && tilstand === 'står' && stedNu === 'strand') { tilKant(() => op1(færdig)); return; } // (først op på kanten)
      if (tilstand !== 'står') return;
      stopHop();
      const [kompas, vinkel] = nuBlik();
      tilstand = 'op';
      skarpVagt.slip();
      fase(MÅ.navn, TEKST_M.op);
      // Vejen ned fra kredsløb, kørt baglæns (kompas og vinkel er blikket nu)
      const fraOrb = midt.clone().addScaledVector(retningKredsløb, afstandKredsløb());
      const mOrb = new THREE.Matrix4().lookAt(fraOrb, midt, Y);
      flyv(vejNedFor({ fra: fraOrb, ret: new THREE.Quaternion().setFromRotationMatrix(mOrb), kompas, vinkel }), id === 'titan' ? FLYV_TID_TITAN.op : FLYV_TID.op, { op: true, kredsløb: true, færdig: () => {
        tilKredsløb();
        færdig?.();
      } });
      kamera.zoom = 1;
      kikkert = 1;
      kamera.updateProjectionMatrix();
    }
    // ---------- Titan: ned til søen og op på kanten igen (L4) ----------
    // Stranden (titan.json): nede ved bugten, hvor kløften åbner sig, ca. 1,3 km fra kanten og 300 m lavere. Kameraet går
    // i en bue ud over kløften og ned (4,5 s, en toning med ROLIG) og ser ud over bugten.
    const STRAND_TID = 4.5;
    // (krum: så langt er jorden sunket x og z km fra kanten, fordi Titan er rund, som i nettet: 35 cm ved stranden. Uden den
    // stod man 2,05 m over jorden i stedet for 1,7, og isklumpen plaskede over søen, 23. december 2026)
    const krum = (x, z) => (x * x + z * z) / (2 * RK);
    function strandPunkt(v = new THREE.Vector3()) {
      const sd = data.strand;
      const h = land.højdeVed(sd.øst, sd.nord), x = (sd.øst - ST.øst) / 1000, z = -(sd.nord - ST.nord) / 1000;
      return v.set(x, (h - land.højde) / 1000 - krum(x, z) + ØJE_KM, z);
    }
    const strandBlik = () => [data.strand.blik, -12];
    // Landskabets højde (verden, km) under punktet p: den højeste af punktet og fire punkter r km rundt om det, så vejen
    // heller ikke går tæt forbi en stejl væg
    function jordUnder(p, r = 0) {
      let h = -Infinity;
      for (const [dx, dz] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) h = Math.max(h, land.højdeVed(ST.øst + (p.x + dx) * 1000, ST.nord - (p.z + dz) * 1000));
      return (h - land.højde) / 1000 - krum(p.x, p.z);
    }
    // Vejen løftes, hvor kurven ville gå ind i landskabet (jeres fund 8. december 2026: "Ned til søen" fløj gennem
    // klippen). Midt på mindst STRAND_FRI over jorden (og over alt inden for STRAND_R), i enderne øjenhøjden. Løftet
    // glattes over 0,2 af vejen, så kameraet glider op over klippen i stedet for at hoppe.
    const STRAND_FRI = 0.04, STRAND_R = 0.03, LØFT_N = 120, LØFT_BRED = 0.2;
    function løftLangs(kurve) {
      const p = new THREE.Vector3();
      const behov = new Float64Array(LØFT_N + 1);
      for (let i = 0; i <= LØFT_N; i++) {
        const t = i / LØFT_N;
        kurve(t, p);
        const kant = glat(klem(Math.min(t, 1 - t) / 0.2));
        behov[i] = Math.max(0, jordUnder(p, STRAND_R * kant) + ØJE_KM + (STRAND_FRI - ØJE_KM) * kant - p.y);
      }
      const løft = new Float64Array(LØFT_N + 1);
      for (let i = 0; i <= LØFT_N; i++) {
        let m = 0;
        for (let j = 0; j <= LØFT_N; j++) {
          const d = Math.abs(i - j) / LØFT_N;
          if (d < LØFT_BRED) m = Math.max(m, behov[j] * glat(1 - d / LØFT_BRED));
        }
        løft[i] = m;
      }
      return (t) => {
        const x = klem(t) * LØFT_N, i = Math.min(LØFT_N - 1, Math.floor(x)), f = x - i;
        return løft[i] + (løft[i + 1] - løft[i]) * f;
      };
    }
    function vejStrand({ fra, til, b0, b1 }) {
      // En kubisk kurve: op og ud fra kanten, hen over kløften og ned på stranden bagfra, løftet over landskabet
      const P0 = fra.clone(), P3 = til.clone();
      const vandret = P3.clone().sub(P0).setY(0);
      const P1 = P0.clone().addScaledVector(vandret, 0.3).add(new THREE.Vector3(0, 0.07, 0));
      const P2 = P3.clone().addScaledVector(vandret, -0.3).add(new THREE.Vector3(0, 0.09, 0));
      const kurve = (t, ud) => {
        const m = 1 - t;
        return ud.set(0, 0, 0).addScaledVector(P0, m * m * m).addScaledVector(P1, 3 * m * m * t).addScaledVector(P2, 3 * m * t * t).addScaledVector(P3, t * t * t);
      };
      const løft = løftLangs(kurve);
      const qa = qFra(...b0), qb = qFra(...b1);
      const qv = new THREE.Quaternion();
      const tmp = new THREE.Vector3();
      return (s, pos, q) => {
        const t = blødt(s), m = 1 - t;
        kurve(t, pos).y += løft(t);
        // Blikket: fremad langs vejen midt på (lidt nedad), og stedernes blik i enderne
        tmp.set(0, 0, 0).addScaledVector(P0, -3 * m * m).addScaledVector(P1, 3 * m * m - 6 * m * t).addScaledVector(P2, 6 * m * t - 3 * t * t).addScaledVector(P3, 3 * t * t);
        qFra((Math.atan2(tmp.x, -tmp.z) / GRAD + 360) % 360, -16, qv);
        const midt_ = Math.sin(Math.PI * t);
        q.slerpQuaternions(qa, qb, glat(t));
        q.slerp(qv, 0.55 * midt_);
        return 0.003; // (ingen højde øverst)
      };
    }
    function tilStrand(færdig) {
      if (id !== 'titan' || tilstand !== 'står' || stedNu !== 'kant' || !land || flyvning) return;
      tilstand = 'gåNed';
      skarpVagt.bliv(); // (gåturen på Titan: den lave skarphed bliver, hvis den hjalp)
      fase(TEKST_M.sted(ST.navn), TEKST_TITAN.nedTil);
      kamera.zoom = 1; kikkert = 1; kamera.updateProjectionMatrix();
      flyv(vejStrand({ fra: kamM.clone(), til: strandPunkt(), b0: nuBlik(), b1: strandBlik() }), STRAND_TID, { færdig: () => { påStrand(); færdig?.(); } });
    }
    function tilKant(færdig) {
      if (id !== 'titan' || tilstand !== 'står' || stedNu !== 'strand' || flyvning) return;
      klumpen?.nulstil();
      tilstand = 'gåOp';
      skarpVagt.bliv(); // (gåturen på Titan: den lave skarphed bliver, hvis den hjalp)
      fase(TEKST_M.sted(ST.navn), TEKST_TITAN.opTil);
      kamera.zoom = 1; kikkert = 1; kamera.updateProjectionMatrix();
      flyv(vejStrand({ fra: kamM.clone(), til: new THREE.Vector3(0, ØJE_KM, 0), b0: nuBlik(), b1: startBlik() }), STRAND_TID, { færdig: () => { påIsen(); landetT = 3; færdig?.(); } });
    }
    function påStrand() {
      påIsen();
      stedNu = 'strand';
      strandPunkt(kamM);
      kamera.position.copy(kamM);
      sætBlik(...strandBlik());
      landetT = 3;
      fase(TEKST_M.sted(ST.navn), TEKST_TITAN.strand);
      visTilstand();
    }
    // Kast en isklump: mod punktet på søen under skærmpunktet (x, y), eller (uden x og y) ca. 18 m frem
    const stråle = new THREE.Raycaster();
    const plan = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const ramt = new THREE.Vector3();
    function kastVed(x, y) {
      if (id !== 'titan' || tilstand !== 'står' || stedNu !== 'strand' || !klumpen || flyvning) return false;
      if (klumpen.fase === 'luft' || klumpen.fase === 'synker') return false;
      const hav = (data.hav - land.højde) / 1000 - krum(kamM.x, kamM.z); // søens overflade i verden (km)
      plan.constant = -hav;
      if (x === undefined) {
        const [kompas] = nuBlik();
        const a = kompas * GRAD;
        ramt.set(kamM.x + Math.sin(a) * 0.018, hav, kamM.z - Math.cos(a) * 0.018);
      } else {
        const c = verden.renderer.domElement.getBoundingClientRect();
        stråle.setFromCamera(new THREE.Vector2(((x - c.left) / c.width) * 2 - 1, -((y - c.top) / c.height) * 2 + 1), kamera);
        if (!stråle.ray.intersectPlane(plan, ramt)) return false;
      }
      // Ikke for tæt på, ikke for langt væk, og kun på søen (dybere end ca. 0,4 m)
      const afst = Math.hypot(ramt.x - kamM.x, ramt.z - kamM.z) * 1000;
      if (afst < 3 || afst > 45) return false;
      const dyb = data.hav - land.højdeVed(ST.øst + ramt.x * 1000, ST.nord - ramt.z * 1000);
      if (dyb < 0.25) return false;
      fwd.set(0, 0, -1).applyQuaternion(kamera.quaternion);
      const hånd = kamM.clone().addScaledVector(fwd, 0.0004).add(new THREE.Vector3(0, -0.0003, 0));
      klumpen.kast(hånd, ramt, dyb);
      if (kører() && forløbVenter() && forløbFase() === 'gæt') forløbRørt();
      return true;
    }

    // Blikket nu (kompas og vinkel over vandret, grader)
    function nuBlik() {
      fwd.set(0, 0, -1).applyQuaternion(kamera.quaternion);
      return [(Math.atan2(fwd.x, -fwd.z) / GRAD + 360) % 360, Math.asin(klem(fwd.y, -1, 1)) / GRAD];
    }
    // Blikket ved ankomsten.
    // Europa: stedets blik, men drejet og løftet, så hele Jupiter står i hullet mellem panelerne med lidt luft (ellers står
    // Jupiter i kanten og under knapperne på en smal skærm, fx en tablet på højkant).
    // Enceladus: Saturn er 29° bred og kan ikke altid stå helt i billedet (en tablet på højkant er ca. 25° bred). Saturn
    // står i højre side af billedet (eller i midten, hvis den ikke kan være der), og til venstre løber revnen og den
    // solbeskinnede vold mod revnens ende. Blikket løftes, til Saturns top næsten er med.
    function startBlik() {
      const s = synsfelt();
      const halvB = s.b / GRAD, halvH = s.h / GRAD;
      if (id === 'titan') return [ST.blik, ST.vinkel];
      if (id === 'enceladus') {
        const bred = JUP_R / Math.cos(JUP.højde * GRAD) + 1; // Saturns halve bredde i kompasgrader
        const kompas = halvB <= bred ? JUP.kompas : JUP.kompas + bred - halvB + 1.5;
        return [kompas, klem(JUP.højde + 0.85 * JUP_R - halvH, ST.vinkel - 4, ST.vinkel + 6)];
      }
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

    // ---------- Rejsen mellem månerne (L3) ----------
    // Fra kredsløb om én måne til kredsløb om den anden: Kameraet trækker sig væk (REJSE_TID.væk), tæppet toner ind, den
    // forrige måne fjernes og den næste hentes (bag tæppet), og når dens kort og landskab er hentet, toner tæppet ud, og
    // kameraet flyver ind til kredsløbet (REJSE_TID.mod). Med ROLIG er det kun toningen.
    let rejse = null; // { fase, t, D0, dir, ny, færdig }
    function rejsTil(nyId, færdig) {
      if (nyId === id || rejse) return;
      if (tilstand === 'står' || tilstand.startsWith('pusle')) { op1(() => rejsTil(nyId, færdig)); return; }
      if (tilstand !== 'kredsløb') return;
      tilstand = 'rejse';
      lukFærdig();
      skarpVagt.slip();
      ventLand = false;
      fase(MÅNER[nyId].navn, REJSE[nyId], null, { skift: true }); // (det, der venter om den forrige måne, glemmes)
      rejse = { fase: ROLIG ? 'mørk' : 'væk', t: 0, D0: kamM.distanceTo(midt), dir: kamM.clone().sub(midt).normalize(), ny: nyId, færdig };
      orbit.enabled = false;
      if (ROLIG) { tæppe.style.transition = `opacity ${REJSE_TID.ton}s ease`; tæppe.style.opacity = '1'; }
      visTilstand();
    }
    function kørRejse(dt) {
      const r = rejse;
      r.t += dt;
      if (r.fase === 'væk') {
        const s = klem(r.t / REJSE_TID.væk);
        stilKredsløb(r.D0 * (1 + 5 * s * s), r.dir);
        if (s >= 1) {
          r.fase = 'mørk';
          r.t = 0;
          tæppe.style.transition = `opacity ${REJSE_TID.ton}s ease`;
          tæppe.style.opacity = '1';
        }
      } else if (r.fase === 'mørk') {
        if (r.t < REJSE_TID.ton + 0.05) return;
        fjernMåne();
        sætMåne(r.ny);
        tiden('pause'); // (klokken står stille, når man kommer til en ny måne, som ved ankomsten)
        skrivNavne();
        opdaterForklaring();
        r.fase = 'venter';
        r.t = 0;
        sidstTilstand = null;
        visTilstand();
      } else if (r.fase === 'venter') {
        if (!kortHentet || !land || !shadereKlar()) return;
        r.fase = 'mod';
        r.t = 0;
        r.D1 = afstandKredsløb();
        stilKredsløb(r.D1 * (ROLIG ? 1 : 6));
        requestAnimationFrame(() => { if (aktiv) { tæppe.style.transition = `opacity ${REJSE_TID.ton}s ease`; tæppe.style.opacity = '0'; } });
      } else if (r.fase === 'mod') {
        const s = ROLIG ? 1 : klem(r.t / REJSE_TID.mod);
        const e = 1 - (1 - s) ** 3;
        stilKredsløb(r.D1 * (1 + 5 * (1 - e)));
        if (s >= 1) {
          rejse = null;
          tilKredsløb();
          fase(MÅ.navn, TEKST_M.kredsløb);
          r.færdig?.();
        }
      }
    }

    // Den gule ring om ⏩ i tidsknappen (trin 4)
    let pegVist = false;
    function pegPåHurtig(til) {
      if (til === pegVist) return;
      pegVist = til;
      document.querySelector(`#${skærm.id}Tid button[data-tid="hurtig"]`)?.classList.toggle('gul-ring', til);
    }

    // ---------- Hoppet på Enceladus (dobbelttryk, mellemrum eller knappen) ----------
    // Lodret op med farten fra et hop på ca. 45 cm på Jorden (HOP): ca. 39 m op og ca. 52 s i luften, regnet med
    // Enceladus' tyngde. Man kan dreje hovedet undervejs. Med ROLIG: en toning op til toppen, 5 s dér og en toning ned.
    let hop = null; // { t, rolig }
    function hopp() {
      if (id !== 'enceladus' || tilstand !== 'står' || hop || drej || flyvning) return;
      hop = { t: 0, rolig: ROLIG, fase: ROLIG ? 'ud' : 'luft' };
      fase(TEKST_M.sted(ST.navn), TEKST_M.hopper);
      if (ROLIG) { tæppe.style.transition = `opacity ${TON}s ease`; tæppe.style.opacity = '1'; }
      visTilstand();
    }
    function sætØjeHøjde(m) {
      const dy = m / 1000 - kamera.position.y;
      kamera.position.y += dy;
      orbit.target.y += dy;
      kamM.y = kamera.position.y;
    }
    function kørHop(dt) {
      hop.t += dt;
      if (!hop.rolig) {
        const t = Math.min(hop.t, HOP.tid);
        sætØjeHøjde(ØJE + HOP.fart * t - 0.5 * MÅ.g * t * t);
        if (hop.t >= HOP.tid) landet();
        return;
      }
      // ROLIG: toning til toppen, vent, toning ned
      if (hop.fase === 'ud' && hop.t > TON + 0.05) { sætØjeHøjde(ØJE + HOP.højde); hop.fase = 'top'; hop.t = 0; tæppe.style.opacity = '0'; }
      else if (hop.fase === 'top' && hop.t > 5) { hop.fase = 'ned'; hop.t = 0; tæppe.style.opacity = '1'; }
      else if (hop.fase === 'ned' && hop.t > TON + 0.05) { landet(); requestAnimationFrame(() => { if (aktiv) tæppe.style.opacity = '0'; }); }
    }
    function landet() {
      sætØjeHøjde(ØJE);
      hop = null;
      fase(TEKST_M.sted(ST.navn), TEKST_M.landet);
      visTilstand();
    }
    function stopHop() { if (hop) { const r = hop.rolig; hop = null; sætØjeHøjde(ØJE); if (r) tæppe.style.opacity = '0'; } }
    // Dobbelttryk (to tryk inden for 0,35 s og 30 px uden at trække) og mellemrum
    let sidsteTryk = null;
    let trykNed = null;
    const vedTrykNed = (h) => { trykNed = { x: h.clientX, y: h.clientY, t: performance.now() }; };
    const vedTrykOp = (h) => {
      if (!trykNed || Math.hypot(h.clientX - trykNed.x, h.clientY - trykNed.y) > 10 || performance.now() - trykNed.t > 300) { trykNed = null; return; }
      const nu = { x: h.clientX, y: h.clientY, t: performance.now() };
      if (id === 'titan') { if (!kastVed(h.clientX, h.clientY) && stedNu === 'strand' && kører() && trinNu === 'isklump') forløbVink(STÅ_PÅ_MÅNERNE.vink.isklump); trykNed = null; return; }
      if (sidsteTryk && nu.t - sidsteTryk.t < 350 && Math.hypot(nu.x - sidsteTryk.x, nu.y - sidsteTryk.y) < 30) { sidsteTryk = null; hopp(); }
      else sidsteTryk = nu;
      trykNed = null;
    };
    const vedTast = (h) => {
      if (h.key !== ' ' || h.repeat || !aktiv || location.hash !== '#solsystem') return;
      if (h.target.closest?.('input, textarea, button, select, [contenteditable]')) return;
      if (id !== 'enceladus' || tilstand !== 'står') return;
      h.preventDefault();
      hopp();
    };

    // ---------- Puslespillet (Europa) ----------
    let pusleHøjde = 40, pusleSyd = 0;
    const bund = vindue.querySelector('.vindue-bund');
    function puslePlads() {
      // Så højt, at billedet fylder scenen (telefonen) eller er højst ca. 760 px bredt (tablet og pc), og så det står
      // over teksten og bjælken nederst i scenen (i laboratoriet, 23. december 2026)
      const s = synsfelt();
      const B = (PUSLE.øst[1] - PUSLE.øst[0]) / 1000, H = (PUSLE.nord[1] - PUSLE.nord[0]) / 1000;
      const { width, height, top = 0 } = s.hul;
      const b = bund.getBoundingClientRect();
      const nede = b.height > 0 ? Math.min(top + height, b.top - 8) : top + height;
      const maksB = height > 500 ? Math.min(width * 0.94, 760) : width * 0.96;
      const pxKm = Math.min(maksB / B, (height * 0.9) / H, Math.max(120, nede - top - 8) / H);
      const op = Math.max(0, top + height / 2 + (H * pxKm) / 2 - nede); // px, billedet rykkes op
      return { h: s.f / pxKm, syd: op / pxKm };
    }
    const stilPusle = (kompas, vinkel) => {
      vejPusle({ kompas, vinkel, hTop: pusleHøjde, syd: pusleSyd })(1, kamM, kamQ);
      k = skalaVed(pusleHøjde);
      off.copy(kamM);
      anvend();
    };
    // Pladsen ændrer sig, når teksten eller panelerne skifter, mens man ser på billedet: Kameraet glider med
    function følgPlads(dt) {
      const m = puslePlads();
      if (Math.abs(m.h / pusleHøjde - 1) < 0.002 && Math.abs(m.syd - pusleSyd) < 0.002 * m.h) return;
      const w = ROLIG ? 1 : 1 - Math.exp(-dt * 8);
      pusleHøjde += (m.h - pusleHøjde) * w;
      pusleSyd += (m.syd - pusleSyd) * w;
      stilPusle(0, -90);
    }
    let pusleBlik = null; // blikket på isen, før kameraet steg op
    let labFærdig = false; // kortet "Puslespillet ✓" er vist (laboratoriet)
    function pusleOp(færdig) {
      if (tilstand !== 'står' || id !== 'europa') return;
      pusleBlik = nuBlik();
      tilstand = 'pusleOp';
      // Den lave skarphed bliver, hvis den hjalp: Set lige ned fylder isen hele billedet, og med fuld skarphed (2,25 gange så
      // mange pixel) hakkede puslespillet på Tab A11 (ca. 30 ryk på 50-124 ms, målingen 26. december 2026)
      skarpVagt.bliv();
      pusle.nulstil();
      labFærdig = false;
      kamera.zoom = 1;
      kikkert = 1;
      kamera.updateProjectionMatrix();
      ({ h: pusleHøjde, syd: pusleSyd } = puslePlads());
      flyv(vejPusle({ kompas: pusleBlik[0], vinkel: pusleBlik[1], hTop: pusleHøjde, syd: pusleSyd }), FLYV_TID.pusle, { færdig: () => {
        tilstand = 'pusle';
        pusle.vis(true);
        fase(TEKST_M.sted(ST.navn), TEKST_M.pusle);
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
      flyv(vejPusle({ kompas, vinkel, hTop: Math.max(højdeNu, pusleHøjde), syd: pusleSyd }), FLYV_TID.pusle * 0.8, { op: true, færdig: () => { påIsen(); færdig?.(); } });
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
    // Planetens top i verden (skiltet står over den): lodret op fra midten, vinkelret på retningen mod planeten
    function jupiterTop(v) {
      return v.copy(kamera.position).addScaledVector(tilJ, 300).addScaledVector(jupOp, 300 * Math.tan((JUP_R + 0.5) * GRAD));
    }
    const jupiterKant = (v) => v.copy(kamera.position).addScaledVector(tilJ, 300).addScaledVector(jupVenstre, 300 * Math.tan(JUP_R * GRAD));
    // Fontænerne (skiltet i trin 3): et punkt ca. 0,35 km over revnens midte dér, hvor blikket rammer den (revnen er her
    // en ret linje gennem midte i retningen revne.retning)
    const fontænePunkt = (v) => {
      const r = data?.revne;
      if (!r) return v.set(0, 0.35, -1).sub(off).multiplyScalar(k);
      const [kompas] = nuBlik();
      const bx = Math.sin(kompas * GRAD), by = Math.cos(kompas * GRAD);
      const lx = Math.sin(r.retning * GRAD), ly = Math.cos(r.retning * GRAD);
      const mx = r.midte[0] / 1000, my = r.midte[1] / 1000;
      // stedet + t·b = midte + u·l (km, øst og nord)
      const det = bx * -ly - by * -lx;
      let t = Math.abs(det) > 1e-3 ? (mx * -ly - my * -lx) / det : Math.hypot(mx, my);
      t = klem(t, 0.6, 6);
      return v.set(bx * t, 0.35, -by * t).sub(off).multiplyScalar(k);
    };
    // Titan: et punkt (øst og nord i m fra lagenes midte) i højden h km over havet, i verden
    const titanPunkt = ([ø, n], h, v) => v.set((ø - ST.øst) / 1000, (data.hav - land.højde) / 1000 + h, -(n - ST.nord) / 1000).sub(off).multiplyScalar(k);
    // Det punkt på floden ca. 650 m fra stedet nedstrøms, der ses fra kanten (linjen begynder 4 km nedstrøms)
    function flodPunkt() {
      let bedst = null;
      for (const p of data.flod.linje.slice(0, 40)) {
        const d = Math.abs(Math.hypot(p[0] - ST.øst, p[1] - ST.nord) - 650);
        if (!bedst || d < bedst[0]) bedst = [d, p];
      }
      return bedst[1];
    }
    let modJupiterT = 0;
    // Ringen tegnes både på kloden og på landskabet (på Enceladus dækker landskabet kloden, så snart man flyver ned).
    // ring: vinkelradius og synlighed nu, og synligheden, da man forlod kredsløbet
    const ring = { r: 0.05, a: 0, fra: 0 };
    const visRing = (a) => { klode?.ring(ring.r, a, tid); land?.ring?.(ring.r, a, tid); };
    function opdaterScenen(dt) {
      // Ringen og dens knap (kun i kredsløb, når stedet vender mod kameraet)
      const iKredsløb = tilstand === 'kredsløb';
      if (iKredsløb && vist && klode) {
        const D = kamM.distanceTo(midt);
        const s = synsfelt();
        const r = ring.r = klem((30 * (D - Rc())) / (s.f * Rc()), 0.02, 0.14);
        const vender = tP.copy(kamM).normalize().y; // (stedet står i 0, og dets "op" er y)
        ring.a = ring.fra = glat(klem((vender - 0.05) / 0.2));
        const p = ring.a > 0.3 ? påSkærm(tP.set(0, 0, 0).sub(off).multiplyScalar(k)) : null;
        ringKnap.hidden = !p;
        if (p) {
          const d = Math.max(56, 2.4 * r * Rc() * s.f / (D - Rc()));
          Object.assign(ringKnap.style, { left: `${p[0]}px`, top: `${p[1]}px`, width: `${d}px`, height: `${d}px` });
        }
      } else {
        ringKnap.hidden = true;
        // Den toner ud med samme størrelse: i flyvningens første fjerdedel, og på 0,8 s, når man rejser til en anden måne
        // (med "reducer bevægelse" følger den tæppet)
        if (flyvning && tilstand === 'ned') ring.a = ring.fra * Math.max(0, 1 - flyvning.t * 4);
        else if (tilstand === 'rejse') ring.a = Math.max(0, ring.a - dt / (ROLIG ? REJSE_TID.ton : 0.8));
        else ring.a = 0;
      }
      visRing(ring.a);
      // Højden under flyvningerne og hoppet (øverst i midten). Under hoppet: fødderne over isen med en pil ned, og under
      // banetegningen, hvis den står der (jeres fund 7. december 2026)
      const hopH = hop && !hop.rolig ? kamera.position.y * 1000 - ØJE : 0;
      const hopper = !flyvning && hopH > 2;
      const flyver = (Boolean(flyvning) && højdeNu > 0.004) || hopper;
      if (flyver) {
        // Et levende tal (stilguiden A10): tallet i sit eget felt, og teksten skifter højst 4 gange i sekundet
        if (højdeRytme(dt) || højdeSkilt.hidden) {
          const { tal, enhed } = delTal(hopper ? TEKST_M.hopHøjde(hopH) : TEKST_M.højde(højdeNu));
          sætLevende(højdeSkilt, '', tal, enhed);
        }
        const top = hopper && !bane.el.hidden ? `${bane.el.offsetTop + bane.el.offsetHeight + 6}px` : '';
        if (højdeSkilt.style.top !== top) højdeSkilt.style.top = top;
      }
      højdeSkilt.classList.toggle('hop', hopper);
      if (højdeSkilt.hidden === flyver) højdeSkilt.hidden = !flyver;
      // Navnene (planeten og Solen), mens man står (kun i laboratoriet med "Navne", turen har sine egne skilte)
      const navne = tilstand === 'står' && !drej && navneTil() && !kørerForløb() && land;
      const ps = [navne && id !== 'titan' ? påSkærm(jupiterKant(jupTop)) : null, navne && land.solSynlig > 0.5 ? påSkærm(tP.copy(land.sol).multiplyScalar(300).add(kamera.position)) : null];
      navneSkilte.forEach((el, i) => {
        const p = ps[i];
        if (el.hidden !== !p) el.hidden = !p;
        if (!p) return;
        // Inden for scenen (stilguiden B18, L5: Saturns navn stod over panelet på telefonen, for Saturn er 29° bred).
        // Planetens navn står til venstre for kanten (transform -100 % - 10 px), Solens over prikken (-50 %, -100 % - 6 px).
        // Bredden måles, når navnet vises første gang (teksten skifter kun med månen, sætMåne nulstiller den).
        const [b, h] = el.mål ??= [el.offsetWidth, el.offsetHeight];
        const v = p[2], kl = THREE.MathUtils.clamp;
        const x = i === 0 ? kl(p[0], b + 16, v.width - 6) : kl(p[0], b / 2 + 6, v.width - b / 2 - 6);
        const y = i === 0 ? kl(p[1], h / 2 + 6, v.height - h / 2 - 6) : kl(p[1] - 12, h + 12, v.height - 6);
        Object.assign(el.style, { left: `${x}px`, top: `${y}px` });
      });
      // "Jupiter ›" ("Saturn ›"): når planeten har været helt uden for billedet et øjeblik, mens man står
      if (tilstand === 'står' && !drej && landetT > 3 && id !== 'titan') {
        const p = påSkærm(tP.copy(kamera.position).addScaledVector(tilJ, 300), 40);
        modJupiterT = p ? 0 : modJupiterT + dt;
      } else modJupiterT = 0;
      const vis = modJupiterT > 1.2;
      if (modJupiter.hidden === vis) modJupiter.hidden = !vis;
      if (vis) {
        const [kompas] = nuBlik();
        const venstre = ((((JUP.kompas - kompas) % 360) + 540) % 360) - 180 < 0;
        const t = venstre ? `‹ ${TEKST_M.modJupiter}` : `${TEKST_M.modJupiter} ›`;
        if (modJupiter.textContent !== t) { modJupiter.textContent = t; modJupiter.classList.toggle('venstre', venstre); }
      }
    }

    // ---------- Bjælken og Indstillinger ----------
    const styring = [];
    let tidsSkyder = null;
    let sidstTilstand = null;
    let fontæneKontakt = true;
    let regnKontakt = false; // Titan: "Regn (sjælden)" (kun i laboratoriet)
    let regnNu = 0;
    function solenBagJupiter() {
      if (!land) return;
      land.tid = formørkelsenStarter(ST) - 0.25; // ca. 3,8° før Solen rører planeten
      tidsSkyder?.sæt?.(land.tid);
      tiden('spil');
      fase(TEKST_M.sted(ST.navn), TEKST_M.formørkelse);
    }
    function knap1() {
      if (tilstand === 'kredsløb') land1();
      else if (tilstand === 'står') op1();
      else if (tilstand === 'pusle') pusleNed();
    }
    function visTilstand() {
      skærm.classList.toggle('maane-flyver', tilstand === 'ned' || tilstand === 'rejse' || (tilstand === 'står' && landetT >= 0 && landetT < 2.2));
      const nøgle = `${id}|${tilstand}|${stedNu}`;
      if (nøgle === sidstTilstand) return;
      sidstTilstand = nøgle;
      const t1 = tilstand === 'kredsløb' || tilstand === 'ned' || tilstand === 'rejse' ? KNAP_M.land : tilstand === 'pusle' || tilstand === 'pusleOp' || tilstand === 'pusleNed' ? KNAP_M.ned : KNAP_M.op;
      tidsSkyder = { skyder: true, navn: KNAP_M.klokke, min: 0, max: 24, trin: 0.02, værdi: land?.tid ?? ST.klokke, vis: klokken, ændring: (t) => { if (land) land.tid = t; } };
      const enc = id === 'enceladus';
      const tit = id === 'titan';
      const ingen = () => Boolean(flyvning) || Boolean(rejse) || !vist;
      styring.splice(0, styring.length,
        { tekst: t1, handling: knap1, deaktiv: ingen },
        ...(tit ? [
          { tekst: stedNu === 'strand' ? KNAP_TITAN.tilKant : KNAP_TITAN.tilSøen, handling: () => (stedNu === 'strand' ? tilKant() : tilStrand()), deaktiv: () => tilstand !== 'står' || Boolean(drej) || Boolean(flyvning) },
          { tekst: KNAP_TITAN.kast, handling: () => kastVed(), deaktiv: () => tilstand !== 'står' || stedNu !== 'strand' || (klumpen && (klumpen.fase === 'luft' || klumpen.fase === 'synker')) },
        ] : [
          enc
            ? { tekst: KNAP_M.hop, handling: hopp, deaktiv: () => tilstand !== 'står' || Boolean(hop) || Boolean(drej) }
            : { tekst: KNAP_M.pusle, handling: lavPusleLab, deaktiv: () => tilstand !== 'står' || Boolean(drej) },
          { tekst: KNAP_M.formørkelse, handling: solenBagJupiter, deaktiv: () => tilstand !== 'står' },
        ]),
        ...Object.keys(MÅNE_KNAP).map((m) => ({ tekst: MÅNE_KNAP[m], handling: () => rejsTil(m), deaktiv: () => m === id || ingen() || kørerForløb() === STÅ_PÅ_MÅNERNE.id })),
        tidsSkyder,
        ...(enc ? [{ tekst: KNAP_M.fontæner, til: fontæneKontakt, skift: (til) => { fontæneKontakt = til; if (fontæner) fontæner.vis = til; } }] : []),
        ...(tit ? [{ tekst: KNAP_TITAN.regn, til: regnKontakt, skift: (til) => { regnKontakt = til; } }] : []),
        navneKnap(() => {}),
      );
      opdaterKnapper();
      if (tilstand === 'kredsløb' && vist) fase(MÅ.navn, TEKST_M.kredsløb);
    }
    // Kun med ?maal: kontakter i måleren, så en måling på tabletten kan skille delene ad
    const højPixel = []; // (de to kontakter for skarpheden i Høj)
    const blokkeFindes = () => BLOKKE_TRIN().til; // (blokkene i 3D findes kun i Normal og Høj)
    function måleKontakter() {
      højPixel.length = 0;
      // (L5, målepakken til Tab A11 og Iris Xe: kun de kontakter, der gør noget på denne måne. De står til igen ved en ny
      // måne, for den nye måne laves med alt til)
      const tit = id === 'titan';
      globalThis.atomlabMålerKontakter?.(`Stå på månerne (${MÅ.navn})`, [
        // ("Detaljerne tæt på" hed "Isklumper og rimfrost" før Jorden tæt på: nu er det flisen med hældningen, krogene og
        // skyggerne i det små, og uden flisen de tegnede klumper, revner og rim)
        { navn: 'Detaljerne tæt på', til: true, skift: (til) => land?.nærTest(til) },
        ...(kunStoej(id) ? [{ navn: 'Detaljer længere ud', til: true, skift: (til) => land?.målDel?.('langt', til) }] : []), // (kun Normal)
        ...(blokkeFindes() ? [{ navn: tit ? 'Sten i 3D' : 'Blokke i 3D', til: true, skift: (til) => land?.målDel?.('blokke', til) }] : []),
        ...(tit ? [] : [
          { navn: 'Skygger', til: true, skift: (til) => land?.målDel?.('skygger', til) },
          { navn: `${PLANETER[MÅ.planet].navn} på himlen`, til: true, skift: (til) => land?.målDel?.('planet', til) },
        ]),
        ...(tit && land?.test().spejl ? [{ navn: 'Spejling af kysten', til: true, skift: (til) => land?.målDel?.('spejl', til) }] : []),
        ...(id === 'enceladus' ? [{ navn: 'Fontæner og sne', til: fontæneKontakt, skift: (til) => { fontæneKontakt = til; if (fontæner) fontæner.vis = til; } }] : []),
        { navn: 'Skarphed 1,0', til: false, skift: (til) => skarpVagt.manuel(til ? 1 : null) },
        // (skyggerne, mens dagen går: følger de Solen, og hvad koster hver strimmel på grafikkortet, Måner · Skyggerne glider)
        ...(tit ? [] : [
          { navn: 'Skygger følger Solen', til: skyggeMåling.følg, skift: (til) => { skyggeMåling.følg = til; } },
          { navn: 'Skygger: vent på grafikkortet', til: skyggeMåling.vent, skift: (til) => { skyggeMåling.vent = til; } },
        ]),
        // (Høj som ægte Høj, docs/plan-hoej-2.md: virker kun i Høj. Pixel ×1,25 og ×1,5 udelukker hinanden)
        { navn: 'Høj: MSAA 4×', til: højPrøveNu().msaa, skift: (til) => sætHøjPrøve({ msaa: til }) },
        ...[1.25, 1.5].map((x) => ({
          navn: `Høj: pixel ×${String(x).replace('.', ',')}`, til: højPrøveNu().skarp === x,
          skift(til) { if (til) for (const k of højPixel) if (k !== this) k.til = false; sætHøjPrøve({ skarp: til ? x : null }); },
        })),
      ].map((k) => { if (k.navn.startsWith('Høj: pixel')) højPixel.push(k); return k; }));
      globalThis.atomlabMålerLinjer?.('Skyggernes strimler (med "Skygger: vent på grafikkortet")', skyggeMålingLinjer);
    }
    function opdaterForklaring() {
      const gange = Math.round((DØGN_M * 86400) / DAG_TID.spil / 100) * 100;
      forklaring(`<p>Klokken på ${MÅ.navn} er delt i 24 lige store dele af et døgn, som varer ${DØGN_M.toFixed(2).replace('.', ',')} af vores døgn. ▶ lader dagen gå (ca. ${gange} gange hurtigere end i virkeligheden).</p>`);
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
    const vedFingerNed = (h) => { fingre.set(h.pointerId, { x: h.clientX, y: h.clientY }); if (fingre.size === 2) knibStart = { d: knibAfstand(), z: kikkert }; vedTrykNed(h); };
    const vedFingerFlyt = (h) => {
      if (!fingre.has(h.pointerId)) return;
      fingre.set(h.pointerId, { x: h.clientX, y: h.clientY });
      if (tilstand === 'står' && fingre.size === 2 && knibStart) zoom((knibStart.z * knibAfstand()) / knibStart.d / kikkert);
    };
    const vedFingerOp = (h) => { const én = fingre.size === 1; fingre.delete(h.pointerId); if (fingre.size < 2) knibStart = null; if (én && h.type === 'pointerup') vedTrykOp(h); };
    const lærred = verden.renderer.domElement;
    lærred.addEventListener('wheel', vedHjul, { passive: false });
    lærred.addEventListener('pointerdown', vedFingerNed);
    addEventListener('pointermove', vedFingerFlyt);
    addEventListener('pointerup', vedFingerOp);
    addEventListener('pointercancel', vedFingerOp);
    addEventListener('keydown', vedTast, true); // capture: før tidsknappens mellemrum (js/pause.js)

    // ---------- Turen "Stå på månerne" (L2: trin 1-2 på Europa, L3: trin 3-4 på Enceladus) ----------
    const kører = () => kørerForløb() === STÅ_PÅ_MÅNERNE.id;
    let trinNu = null;
    let helT = 0; // trin 2: sekunder, isen har stået hel
    let ventVink = 0;
    let tilLab = false;
    let baneStart = null; // land.dage, da ⏩ blev trykket i trin 4
    function gåTil(mål) {
      // En knap med data-gaa: gaa.js' lytter på hele siden tager den (som Land med Huygens)
      const b = document.createElement('button');
      b.dataset.gaa = mål;
      b.hidden = true;
      skærm.append(b);
      b.click();
      b.remove();
    }
    // Stå på stedet nu (uden flyvning, fx efter "‹" til et trin, der begynder stående), eller så snart landskabet er klar
    function ståNu(færdig) {
      if (tilstand !== 'kredsløb' || !land) return;
      if (!klar) { efterKlar = () => ståNu(færdig); return; }
      const [kompas, vinkel] = startBlik();
      qFra(kompas, vinkel, kamQ);
      påIsen();
      landetT = 3;
      færdig?.();
    }
    const FL_DEL = {
      trin: {
        land: {
          start: () => {
            trinNu = 'land';
            ventVink = 10;
            pusle.vis(false);
            if (id !== 'europa') { rejsTil('europa'); return; }
            if (tilstand === 'kredsløb') { if (!flyttet) tilKredsløb(); }
            else if (tilstand === 'står' || tilstand.startsWith('pusle')) op1();
          },
          knapper: [],
          // Billedet først (stilguiden A6): Så kommer ca. 2 s efter, at kameraet står på isen
          færdig: () => id === 'europa' && tilstand === 'står' && landetT >= 2.2,
          visMig: () => { if (tilstand === 'kredsløb' && id === 'europa') land1(); else if (flyvning && !flyvning.op && !flyvning.rolig) flyvning.T = Math.min(flyvning.T, 3); },
          skilte: () => (tilstand === 'står' && id === 'europa' ? [{ tekst: TEKST_M.jupiter, punkt: (v) => jupiterTop(v), når: 'så' }] : []),
        },
        pusle: {
          start: () => {
            trinNu = 'pusle';
            helT = 0;
            ventVink = 12;
            bane.vis(false);
            if (id !== 'europa') { rejsTil('europa', () => ståNu(() => pusleOp())); return; }
            if (tilstand === 'står') pusleOp();
            else if (tilstand === 'pusle') { pusle.nulstil(); pusle.vis(true); }
            else if (tilstand === 'kredsløb') ståNu(() => pusleOp());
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
        revne: {
          start: () => {
            trinNu = 'revne';
            ventVink = 12;
            bane.vis(false);
            pusle.vis(false);
            if (id !== 'enceladus') rejsTil('enceladus');
            else if (tilstand === 'står') op1();
            else if (tilstand === 'kredsløb' && !flyttet) tilKredsløb();
          },
          knapper: [],
          færdig: () => id === 'enceladus' && tilstand === 'står' && landetT >= 2.2,
          visMig: () => {
            if (tilstand === 'kredsløb' && id === 'enceladus') land1();
            else if (rejse) rejse.færdig = () => land1();
            else if (flyvning && !flyvning.op && !flyvning.rolig) flyvning.T = Math.min(flyvning.T, 3);
          },
          skilte: () => (tilstand === 'står' && id === 'enceladus' ? [
            { tekst: TEKST_M.jupiter, punkt: (v) => jupiterTop(v), når: 'så' },
            { tekst: TEKST_M.fontæner, punkt: (v) => fontænePunkt(v), når: 'så' },
          ] : []),
        },
        banen: {
          start: () => {
            trinNu = 'banen';
            ventVink = 12;
            baneStart = null;
            pusle.vis(false);
            if (id !== 'enceladus') { rejsTil('enceladus', () => ståNu()); return; }
            if (tilstand === 'kredsløb') ståNu();
          },
          knapper: [],
          // Tidsknappen står i dette trin (turen skjuler den ellers), og ⏩ har en gul ring, til man har trykket på den
          // (stilguiden B9, jeres fund 7. december 2026: "Tryk ⏩ øverst" kunne ikke findes)
          vis: ['.bjælke-række'],
          // En hel omgang med tiden gående (et døgn på Enceladus er næsten præcis ét omløb)
          færdig: () => baneStart !== null && land && land.dage - baneStart >= 1,
          visMig: () => { tiden('hurtig'); },
        },
        // Titan (L4): faldet gennem disen og landingen på kløftens kant (trin 5)
        disen: {
          start: () => {
            trinNu = 'disen';
            ventVink = 12;
            bane.vis(false);
            pusle.vis(false);
            if (id !== 'titan') rejsTil('titan');
            else if (tilstand === 'står') { if (stedNu === 'strand') tilKant(() => op1()); else op1(); }
            else if (tilstand === 'kredsløb' && !flyttet) tilKredsløb();
          },
          knapper: [],
          færdig: () => id === 'titan' && tilstand === 'står' && stedNu === 'kant' && landetT >= 2.2,
          visMig: () => {
            if (tilstand === 'kredsløb' && id === 'titan') land1();
            else if (rejse) rejse.færdig = () => land1();
            else if (flyvning && !flyvning.op && !flyvning.rolig) flyvning.T = Math.min(flyvning.T, 4);
          },
          skilte: () => (tilstand === 'står' && id === 'titan' && stedNu === 'kant' && data?.flod ? [
            { tekst: TEKST_TITAN.søen, punkt: (v) => titanPunkt(data.flod.bugt, 0.02, v), når: 'så' },
            { tekst: TEKST_TITAN.floden, punkt: (v) => titanPunkt(flodPunkt(), 0.004, v), når: 'så' },
          ] : []),
        },
        // Titan (L4): nede ved bugten, isklumpen og lupen (trin 6)
        isklump: {
          start: () => {
            trinNu = 'isklump';
            ventVink = 12;
            klumpen?.nulstil();
            if (id !== 'titan') { rejsTil('titan', () => ståNu(() => tilStrand())); return; }
            if (tilstand === 'kredsløb') ståNu(() => tilStrand());
            else if (tilstand === 'står' && stedNu === 'kant') tilStrand();
          },
          knapper: [],
          mærke: 'Isen synker',
          // Så kommer, når klumpen har ligget lidt på bunden i lupen
          færdig: () => Boolean(klumpen) && klumpen.fase === 'bund' && klumpen.bundT > 1.2,
          visMig: () => {
            if (tilstand === 'står' && stedNu === 'strand') kastVed();
            else if (tilstand === 'står') tilStrand(() => kastVed());
            else if (flyvning && flyvning.færdig) flyvning.færdig = ((f) => () => { f?.(); kastVed(); })(flyvning.færdig);
          },
        },
      },
      slutTekst: () => STÅ_PÅ_MÅNERNE.slut,
      // Vejene videre (drejebogens afsnit 5). "Under isen" og "Land med Huygens" kommer som "Næste tur" (klodsen)
      veje: [
        { tekst: 'Leg frit', primær: true, her: true, gør: () => requestAnimationFrame(() => { if (aktiv) { centrerVindue(); tilLab = false; } }) },
        { tekst: 'Se Europa ved Jupiter', gør: () => gåTil('solsystem:jupiter:europa') },
        { tekst: 'Tag turen igen', her: true, gør: () => requestAnimationFrame(() => { if (aktiv) { tilLab = false; startTur(); } }) },
      ],
      layout: () => {
        if (tilstand === 'kredsløb' && !flyttet) tilKredsløb();
        if (tilstand === 'pusle') { ({ h: pusleHøjde, syd: pusleSyd } = puslePlads()); stilPusle(...(pusleBlik ?? [0, -3])); }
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
    // Turen starter selv første gang, men ikke, når man er kommet fra knappen ved Enceladus (så starter man dér)
    if (tagVentForløb([STÅ_PÅ_MÅNERNE.id]) || (startMåne === 'europa' && starterSelv(STÅ_PÅ_MÅNERNE))) requestAnimationFrame(() => requestAnimationFrame(startTur));

    // ---------- Hvert billede (også under pause) ----------
    const qPol = new THREE.Quaternion();
    const qDrej = new THREE.Quaternion();
    const polRet = new THREE.Vector3();
    const midtFraKam = new THREE.Vector3();
    const opVed = new THREE.Vector3();
    const kamProxy = { position: kamM };
    function hvertBillede(dt) {
      if (!aktiv) return;
      tid += dt;
      tidKører = opdaterT >= 0 && tid - opdaterT < 0.25;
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
      if (land && !klar && (!rejse || rejse.fase === 'venter')) forbered();
      // Grafiktrinnene (pc, Automatisk): Første gang man står stille på en måne i dette besøg, måles grafikkortet i ca. 3 s
      // (js/grafiktrin.js). Er der masser af luft i Normal, går den til Høj.
      if (!grafikMålt && tilstand === 'står' && !flyvning && !hop && klar) grafikMålt = maalGrafik() || true;
      // Tæppet toner ud, når kloden er hentet, og månens shadere er lavet (shadereFørst)
      if (!vist && kortHentet && land && shadereKlar()) {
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
      if (rejse) kørRejse(dt);
      else if (flyvning) kørFlyvning(dt);
      else if (tilstand === 'kredsløb') følgKredsløb();
      else if (drej) {
        drej.t = klem(drej.t + dt / 0.8);
        const e = glat(drej.t);
        sætBlik(drej.k0 + drej.dk * e, drej.v0 + drej.dv * e);
        if (drej.t >= 1) { drej = null; orbit.enabled = true; }
      } else if (tilstand === 'står') { kamM.copy(kamera.position); kamQ.copy(kamera.quaternion); }
      if (hop && tilstand === 'står') kørHop(dt);
      if (tilstand === 'står' && landetT >= 0) {
        landetT += dt;
        if (landetT > 2.2 && landetT - dt <= 2.2) visTilstand();
      }
      if (tilstand === 'pusle') { følgPlads(dt); placerPusle(); }
      pusle.opdater(dt);
      // I laboratoriet: et kort "Puslespillet ✓" med vejen ned igen, når ryggene har lyst op (stilguiden B16)
      if (!kørerForløb() && tilstand === 'pusle' && pusle.lagt && pusle.test().ryg > 1.4 && !labFærdig) {
        labFærdig = true;
        visFærdig(skærm, { titel: 'Puslespillet', tekst: TEKST.lagt, veje: [
          { tekst: KNAP.ned, primær: true, gør: () => pusleNed() },
          { tekst: 'Forfra', gør: () => { labFærdig = false; pusle.nulstil(); pusle.start(); } },
        ] });
      }
      // Trin 2: Isen står hel lidt, så man kan se den, og så bliver flagerne gule og glider fra hinanden
      if (kører() && trinNu === 'pusle' && tilstand === 'pusle' && pusle.fase === 'billede' && (helT += dt) >= HEL_TID) pusle.start();
      // "Det så du": kameraet sænker sig ned på isen igen bag kortet (drejebogens afsnit 6, trin 2: "Bagefter")
      if (kører() && forløbFase() === 'slut' && tilstand === 'pusle') pusleNed();
      // Trin 4: Omgangen tælles fra, når tiden går hurtigt (⏩). Indtil da har ⏩ en gul ring.
      if (kører() && trinNu === 'banen' && baneStart === null && tidKører && tempo === 'hurtig' && land && forløbFase() !== 'gæt') baneStart = land.dage;
      pegPåHurtig(kører() && trinNu === 'banen' && baneStart === null && forløbFase() === 'gør');
      // Lyset, himlen og stjernerne
      if (land) {
        if (tilstand === 'står' && !drej) skarpVagt.opdater();
        const h = Math.max(ØJE_KM, højdeAf(kamM));
        const lille = RK / 1560.8;
        const w = tilstand === 'kredsløb' || tilstand === 'rejse' ? 1 : glat(klem((Math.log(h) - Math.log(3 * lille)) / (Math.log(400 * lille) - Math.log(3 * lille))));
        const eks = land.titan ? land.eksponering() : land.eksponering() * (1 - w) + EKS_KREDSLØB * w;
        verden.renderer.toneMappingExposure = eks;
        midtFraKam.copy(midt).sub(kamM);
        land.opdater(kamera, eks, kamProxy, midtFraKam, tid);
        klode.lys(land.sol, land.solLys, land.jupLys, land.jupFarve);
        if (land.titan) {
          // Titan: isklumpen og plasket, regnen (kun når man står, og den toner ind og ud)
          if (klumpen) {
            klumpen.opdater(dt, kamera, verden.renderer);
            const pk = klumpen.plaskT;
            if (pk >= 0) land.plask(klumpen.x, klumpen.z, pk, Math.max(0, 1 - pk / 14));
          }
          regnNu = klem(regnNu + (regnKontakt && tilstand === 'står' && !kører() ? dt : -dt) / 1.5);
          land.regnStyrke = regnNu;
          // Titan: kloden får disen fra kameraet, og lagene af dis ses kun under faldet (mellem ca. 2 og 330 km)
          klode.luft(land.luft, kamM, land.højdeKm, opVed.copy(midtFraKam).negate().normalize());
          const hk = land.højdeKm;
          land.dislag = flyvning && !flyvning.rolig ? glat(klem((hk - 1.5) / 4.5)) * (1 - glat(klem((hk - 250) / 150))) : 0;
        }
        klode.visKappe(!land.gruppe.visible);
        // Stjernerne: himlens pol står over horisonten i en vinkel lig med bredden, og himlen drejer om den
        const b = ST.bredde * GRAD;
        polRet.set(0, Math.sin(b), -Math.cos(b));
        qPol.setFromUnitVectors(Y, polRet);
        qDrej.setFromAxisAngle(Y, -(land.tid / 24) * Math.PI * 2);
        drejHimmel(qPol.multiply(qDrej).multiply(himmelFra));
        // Fontænerne og sneen (Enceladus): slukket i trin 3, til man flyver ned (de er overraskelsen)
        if (fontæner) {
          const styrke = fontæneStyrke(middelAnomali(land.dage * 24));
          fontæner.vis = fontæneKontakt && !(kører() && trinNu === 'revne' && (tilstand === 'kredsløb' || tilstand === 'rejse'));
          const f = (verden.renderer.domElement.height / 2 / Math.tan(THREE.MathUtils.degToRad(kamera.fov / 2))) * kamera.zoom;
          fontæner.opdater({
            tid, kamera, sol: land.sol, solH: Math.asin(klem(land.sol.y, -1, 1)), lys: (land.solLys / 3.2) * 2.2,
            styrke, højde: h, px: f * k, kamM, k,
          });
          // Banetegningen: i trin 4 efter gættet, og i laboratoriet, mens tiden går, og man står
          const visBane = tilstand === 'står' && (kører() ? trinNu === 'banen' && forløbFase() !== 'gæt' && forløbFase() !== 'slut' : tidKører);
          if (visBane && !baneVist) bane.fold(kører() ? false : !baneÅben); // (når den kommer frem)
          baneVist = visBane;
          bane.vis(visBane);
          if (visBane) bane.sæt(middelAnomali(land.dage * 24) % (Math.PI * 2), styrke);
        }
      }
      if (vist) opdaterScenen(dt);
      // Vinkene, mens trinet venter
      if (kører() && forløbVenter() && ventVink > 0 && (ventVink -= dt) <= 0) {
        if ((trinNu === 'land' || trinNu === 'revne' || trinNu === 'disen') && tilstand === 'kredsløb') forløbVink(STÅ_PÅ_MÅNERNE.vink.land);
        else if (trinNu === 'isklump' && stedNu === 'strand' && tilstand === 'står' && klumpen?.fase === 'klar') forløbVink(STÅ_PÅ_MÅNERNE.vink.isklump);
        else if (trinNu === 'pusle' && pusle.fase === 'spil') forløbVink(STÅ_PÅ_MÅNERNE.vink.pusle);
        else if (trinNu === 'banen' && baneStart === null) forløbVink(STÅ_PÅ_MÅNERNE.vink.banen);
      }
    }

    sætMåne(startMåne);
    skrivNavne();
    holdBasis(true); // undertrinnet på touch (Tablet) prøver ikke Høj her (js/scene3d.js)

    // Introturens dør (js/introtur.js): Man står på isen med det samme (uden kredsløb og landing), og blikket løftes langs
    // fontænerne op til Saturn. blik: [[kompas fra stedets blik, grader over horisonten], …] fra start til slut.
    const intro = ({ sek = 7, blik = [[0, 0], [0, 10]] }) => {
      tæppe.style.display = 'none'; // (turens kopi dækker, til isen er klar)
      const [kompas] = startBlik();
      const klarNu = new Promise((r) => { const se = () => (!aktiv ? r() : vist && klar ? ståNu(r) : requestAnimationFrame(se)); se(); });
      return {
        kunSynligt: true,
        klar: () => klarNu,
        opdater(dt, t) {
          if (tilstand !== 'står') return;
          const u = klem(t / sek, 0, 1.6), e = u < 1 ? u * u * (3 - 2 * u) * 0.6 + u * 0.4 : 1 + (u - 1) * 0.4;
          const [a, b] = blik;
          sætBlik(kompas + a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e);
        },
      };
    };

    return {
      styring,
      intro,
      hurtig: 'mange tusind gange hurtigere end i virkeligheden',
      tempo(t) { tempo = t; },
      // Panelets side følger månen (js/faenomenskaerm.js)
      side: () => ({ nøgle: id, side: PM.side, tal: PM.tal }),
      // Stien i toplinjen følger også månen: "Solsystemet › Jupiter › Stå på Europa" (et tryk på planeten fører dertil)
      sti: () => ({ klode: MÅ.planet, her: `Stå på ${MÅ.navn}` }),
      altid: hvertBillede,
      // Kaldes kun, når tiden går: dagen går (et døgn på DAG_TID sekunder)
      opdater(dt) {
        opdaterT = tid;
        if (!land) return;
        land.tid += (dt * 24) / (tempo === 'hurtig' ? DAG_TID.hurtig : DAG_TID.spil);
        tidsSkyder?.sæt?.(land.tid);
      },
      stop() {
        aktiv = false;
        holdBasis(false);
        pegPåHurtig(false);
        if (kører()) stopForløb();
        lukFærdig();
        bjælke.fjern();
        tæppe.remove();
        ringKnap.remove();
        højdeSkilt.remove();
        modJupiter.remove();
        navneLag.remove();
        pusle.stop();
        bane.stop();
        skærm.classList.remove('maane-flyver');
        skarpVagt.slip();
        globalThis.atomlabMålerKontakter?.('', null);
        if (højPrøveNu().skarp !== null || !højPrøveNu().msaa) sætHøjPrøve({ skarp: null, msaa: true }); // (kontakterne glemmes)
        globalThis.atomlabMålerLinjer?.('Skyggernes strimler (med "Skygger: vent på grafikkortet")', null);
        Object.assign(skyggeMåling, { følg: true, vent: false });
        orbit.removeEventListener('start', vedStart);
        lærred.removeEventListener('wheel', vedHjul);
        lærred.removeEventListener('pointerdown', vedFingerNed);
        removeEventListener('pointermove', vedFingerFlyt);
        removeEventListener('pointerup', vedFingerOp);
        removeEventListener('pointercancel', vedFingerOp);
        removeEventListener('keydown', vedTast, true);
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
        fjernMåne();
        aktivMåne = 'europa';
        fase(null);
        forklaring('');
      },
      // Kun til tests
      test: {
        ...forløbTest(),
        start: startTur,
        måne: () => id,
        // Hentningen indefra (til at finde fejl): lagene hentet, shaderne, køen, isverdenen klar, klodens kort
        indre: () => ({ hentet, shadere, shadereFørst, læg: lægKø ? lægKø.teksturer.length : null, landKlar: land?.klar ?? null, kortHentet, rejse: rejse?.fase ?? null }),
        tilstand: () => tilstand,
        vist: () => vist,
        klar: () => klar,
        stillet: () => tilstand === 'står' && !flyvning && !hop,
        land: () => (land && land.klar ? land.test() : null),
        kamera: () => {
          fwd.set(0, 0, -1).applyQuaternion(kamera.quaternion);
          return {
            højde: tilstand === 'står' ? kamera.position.y * 1000 : højdeAf(kamM) * 1000, near: kamera.near, zoom: kamera.zoom, eksponering: verden.renderer.toneMappingExposure, glød: verden.glød?.enabled ?? null,
            kompas: (THREE.MathUtils.radToDeg(Math.atan2(fwd.x, -fwd.z)) + 360) % 360, vinkel: THREE.MathUtils.radToDeg(Math.asin(fwd.y)), k,
            ret: kamM.clone().sub(midt).normalize().toArray(), afstand: kamM.distanceTo(midt),
          };
        },
        // Titan: kameraet, som kloden sidst tegnede disen med, og hvor kameraet står nu (km, stedets retninger). Lige
        // efter et billede skal de være ens (disen følger kloden, også mens man trækker).
        skarphed: () => skarpVagt, // skarpheden efter behov (js/solsystem/skarphed.js)
        disKamera: () => {
          if (!klode?.luftKamera()) return null;
          kamera.updateMatrixWorld();
          måne.updateMatrixWorld();
          const nu = måne.worldToLocal(new THREE.Vector3().setFromMatrixPosition(kamera.matrixWorld));
          return { dis: klode.luftKamera(), nu: nu.toArray(), midt: midt.toArray() };
        },
        // Landskabet vises, ringen og dens knap, og højden
        scenen: () => ({ landskab: Boolean(land?.gruppe.visible), ring: !ringKnap.hidden, højde: højdeSkilt.hidden ? null : højdeSkilt.textContent, modJupiter: !modJupiter.hidden, navne: navneSkilte.map((e) => !e.hidden), flyver: Boolean(flyvning), rejse: rejse?.fase ?? null, kappe: klode ? !land?.gruppe.visible : null }),
        // Står planetens midte inden for hullet mellem panelerne?
        jupiterSes: () => Boolean(påSkærm(tP.copy(kamera.position).addScaledVector(tilJ, 300))),
        // Hvor meget den gule ring kan ses: tegner billedet med og uden den (med pulsen på sit højeste) og giver middel af
        // forskellen (0-255) i 72 punkter på cirklen, og om det er landskabet, der ses
        ringPrøve: () => {
          const r = verden.renderer, gl = r.getContext(), px = new Uint8Array(4), v = new THREE.Vector3();
          const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, rk = RK * Math.sin(ring.r), fald = RK * (1 - Math.cos(ring.r));
          kamera.updateMatrixWorld();
          const læs = () => {
            r.render(verden.scene, kamera);
            return Array.from({ length: 72 }, (_, i) => {
              v.set(rk * Math.cos((i * Math.PI) / 36), -fald, rk * Math.sin((i * Math.PI) / 36)).sub(off).multiplyScalar(k).project(kamera);
              if (Math.abs(v.x) > 0.98 || Math.abs(v.y) > 0.98) return null;
              gl.readPixels(Math.round((v.x * 0.5 + 0.5) * W), Math.round((v.y * 0.5 + 0.5) * H), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
              return [px[0], px[1], px[2]];
            });
          };
          const tidNu = tid;
          tid = Math.PI / 6;
          visRing(ring.a);
          const med = læs();
          visRing(0);
          const uden = læs();
          tid = tidNu;
          visRing(ring.a);
          const d = med.flatMap((p, i) => (p ? [(Math.abs(p[0] - uden[i][0]) + Math.abs(p[1] - uden[i][1]) + Math.abs(p[2] - uden[i][2])) / 3] : []));
          return { forskel: d.reduce((x, y) => x + y, 0) / Math.max(1, d.length), antal: d.length, a: ring.a, r: ring.r, landskab: Boolean(land?.gruppe.visible) };
        },
        ringPå: () => { const r = ringKnap.getBoundingClientRect(); return ringKnap.hidden ? null : [r.left + r.width / 2, r.top + r.height / 2, r.width]; },
        land1, op1, trykRing, pusleOp: lavPusleLab, pusleNed,
        rejsTil: (m) => rejsTil(m),
        // Gør den igangværende flyvning (eller rejse) færdig
        hop: () => { if (flyvning) flyvning.T = 1e-6; if (rejse && rejse.fase === 'væk') rejse.t = 1e3; if (rejse && rejse.fase === 'mod') rejse.t = 1e3; },
        // Hullet i kloden under landskabet (Måner, 10. december 2026): tegner billedet og læser pixlerne i et gitter af
        // punkter over hullet (ud til 90 % af kappens kant), der vender mod kameraet og er i billedet. Giver den mørkeste
        // (0-255) og antal punkter. Sort betyder, at man ser gennem hullet (hverken kappen eller landskabet er tegnet dér).
        hulPrøve: () => {
          if (!land || !klode) return null;
          const r = verden.renderer, gl = r.getContext();
          kamera.updateMatrixWorld();
          land.udenSkygger?.(true); // (ellers er dyb skygge på isen lige så mørk som hullet)
          r.render(verden.scene, kamera);
          land.udenSkygger?.(false);
          const rk = klode.kappe * 0.9 * RK, px = new Uint8Array(4), v = new THREE.Vector3(), n = new THREE.Vector3(), tilKam = new THREE.Vector3();
          const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight;
          let mørkest = 255, antal = 0;
          for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
            const ø = (i / 4) * rk, s = (j / 4) * rk, d2 = ø * ø + s * s;
            if (d2 > rk * rk) continue;
            const fald = RK - Math.sqrt(RK * RK - d2); // (klodens krumning)
            v.set(ø, -fald, s);
            n.set(ø, RK - fald, s).normalize(); // (lodret op i punktet)
            land.gruppe.localToWorld(v);
            n.transformDirection(land.gruppe.matrixWorld);
            if (n.dot(tilKam.copy(kamera.position).sub(v)) <= 0) continue; // (bag kloden)
            v.project(kamera);
            if (Math.abs(v.x) > 0.95 || Math.abs(v.y) > 0.95 || v.z > 1) continue;
            gl.readPixels(Math.round((v.x * 0.5 + 0.5) * W), Math.round((v.y * 0.5 + 0.5) * H), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
            mørkest = Math.min(mørkest, Math.max(px[0], px[1], px[2]));
            antal++;
          }
          return { mørkest, antal, landskab: land.gruppe.visible, kappe: !land.gruppe.visible };
        },
        // Skiftet mellem kloden og landskabet (rettelsen 12. december 2026): tegner billedet to gange, med kloden (kappen)
        // og med landskabet, som det ser ud nu (vægt: en anden klodevægt end den nuværende), og giver den gennemsnitlige og
        // største forskel (0-255) i et gitter over stedet (de punkter, der vender mod kameraet og er i billedet)
        skiftPrøve: (vægt, billeder = false) => {
          if (!land || !klode) return null;
          const r = verden.renderer, gl = r.getContext();
          const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight;
          const rk = klode.kappe * 0.6 * RK, px = new Uint8Array(4), v = new THREE.Vector3(), n = new THREE.Vector3(), tilKam = new THREE.Vector3();
          const punkter = [];
          kamera.updateMatrixWorld();
          for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
            const ø = (i / 4) * rk, s2 = (j / 4) * rk, d2 = ø * ø + s2 * s2;
            if (d2 > rk * rk) continue;
            const fald = RK - Math.sqrt(RK * RK - d2);
            v.set(ø, -fald, s2);
            n.set(ø, RK - fald, s2).normalize();
            land.gruppe.localToWorld(v);
            n.transformDirection(land.gruppe.matrixWorld);
            if (n.dot(tilKam.copy(kamera.position).sub(v)) <= 0) continue;
            v.project(kamera);
            if (Math.abs(v.x) > 0.95 || Math.abs(v.y) > 0.95 || v.z > 1) continue;
            punkter.push([Math.round((v.x * 0.5 + 0.5) * W), Math.round((v.y * 0.5 + 0.5) * H)]);
          }
          const læs = () => punkter.map(([x, y]) => { gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return [px[0], px[1], px[2]]; });
          const før = land.gruppe.visible;
          visRing(0); // (uden den gule ring; næste billede sætter den igen)
          land.gruppe.visible = false; klode.visKappe(true);
          r.render(verden.scene, kamera);
          const a = læs();
          const billedeA = billeder ? r.domElement.toDataURL() : null;
          land.gruppe.visible = true; klode.visKappe(false);
          if (vægt !== undefined) land.klodeVægt?.(vægt);
          r.render(verden.scene, kamera);
          const b = læs();
          const billedeB = billeder ? r.domElement.toDataURL() : null;
          land.gruppe.visible = før; klode.visKappe(!før);
          const alle = a.map((p, k) => (Math.abs(p[0] - b[k][0]) + Math.abs(p[1] - b[k][1]) + Math.abs(p[2] - b[k][2])) / 3).sort((x, y) => x - y);
          const sum = alle.reduce((x, y) => x + y, 0), maks = alle.at(-1) ?? 0;
          // (p90: ni ud af ti punkter er under. Den største er ét tilfældigt punkt på en fin streg)
          return { forskel: punkter.length ? sum / punkter.length : 0, p90: alle[Math.floor(alle.length * 0.9)] ?? 0, maks, antal: punkter.length, km: højdeNu, ...(billeder ? { billedeA, billedeB } : {}) };
        },
        // Stil flyvningen ned på et bestemt sted (0-1) og hold den dér (til billeder af nedstigningen)
        flyvTil: (s) => { if (tilstand === 'kredsløb') land1(); if (flyvning) { flyvning.t = s; flyvning.T = 1e9; } },
        // Hoppet: start det, og (til billeder) stil det på t sekunder
        hopp: () => { hopp(); return Boolean(hop); },
        hopTil: (t) => { if (!hop) hopp(); if (hop && !hop.rolig) hop.t = t; return kamera.position.y * 1000; },
        hopNu: () => (hop ? { t: hop.t, højde: kamera.position.y * 1000 } : null),
        fontæner: () => fontæner?.test() ?? null,
        fontænerTil: (til) => { fontæneKontakt = til; if (fontæner) fontæner.vis = til; },
        // Målepakken (L5, som kontakterne i måleren): 'nær' (isklumper, rimfrost og småsten), 'blokke', 'skygger',
        // 'planet', 'spejl' (Titan) og 'fontæner' til og fra. Giver delenes tilstand.
        skyggeFelter: () => land?.skyggeFelter?.() ?? null, // (pixel med skygge i blokkenes store og nære felt)
        målDel: (navn, til) => {
          if (navn === 'nær') land?.nærTest(til);
          else if (navn === 'fontæner') { fontæneKontakt = til; if (fontæner) fontæner.vis = til; }
          else land?.målDel?.(navn, til);
          return land?.målDele?.() ?? null;
        },
        bane: () => bane.test(),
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
        // Titan (L4): ned til søen og op igen, kast en isklump (mod skærmpunktet eller ca. 14 m frem), isklumpen og lupen,
        // regnen og hvor man står
        tilStrand: () => tilStrand(), tilKant: () => tilKant(),
        // Vejen ned til søen og op igen: den laveste højde over landskabet (m) undervejs (jeres fund 8. december 2026)
        strandVej: () => {
          if (id !== 'titan' || !land) return null;
          const kant = new THREE.Vector3(0, ØJE_KM, 0), strand = strandPunkt();
          const ud = {};
          for (const [navn, vej] of [['ned', vejStrand({ fra: kant, til: strand, b0: startBlik(), b1: strandBlik() })], ['op', vejStrand({ fra: strand, til: kant, b0: strandBlik(), b1: startBlik() })]]) {
            const p = new THREE.Vector3(), q = new THREE.Quaternion();
            let min = Infinity, midt = Infinity;
            for (let i = 0; i <= 400; i++) {
              const s = i / 400;
              vej(s, p, q);
              const over = (p.y - jordUnder(p)) * 1000;
              min = Math.min(min, over);
              if (s > 0.35 && s < 0.65) midt = Math.min(midt, over);
            }
            ud[navn] = { min, midt };
          }
          return ud;
        },
        kast: (x, y) => kastVed(x, y),
        isklump: () => klumpen?.test() ?? null,
        regn: (til) => { if (til !== undefined) regnKontakt = til; return regnNu; },
        sted: () => (id === 'titan' ? stedNu : null),
        skærmPunkt: (ø, n, h) => { const p = påSkærm(titanPunkt([ø, n], h, new THREE.Vector3())); return p && [p[0], p[1]]; },
      },
    };
  },
};
