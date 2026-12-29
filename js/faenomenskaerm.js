// Den fælles skal om fænomenerne i Kosmos og Solsystemet: listen (i Solsystemet et træ), panelet, underteksterne med
// trin, toplag og overlag i 3D-billedet og skærmens eget ur. Styringen står i selve 3D-billedet (U2 i docs/plan-ux.md):
// - bjælken forneden: turen og trinene (‹, "Næste: … ›", ↺ Forfra og ✕) og scenens handlinger (fx "▶ Start flyby")
// - Styr-boksen øverst til højre: kontakter (tændt er fyldt med ✓) og skydere
// - tidsknappen nederst til højre: ⏸ ▶ og ⏩, hvor scenen kan gå hurtigere (mellemrum skifter pausen)
// Hvert fænomen ligger i sin egen fil i js/kosmos/ og har samme opbygning (se fx rumtid.js):
// { id, navn, ikon, undertitel, citat, kamera, tal, side, lav(gruppe, ctx) → { styring, opdater(dt, tid), stop() } }
// side er teksten i højre panel i lag fra let til dybt (U3 i docs/plan-ux.md, se visSide):
// { kort, emner: [{ titel, tekst, hvorfor?: [id], kontakt?: navn }], videre: [knapper], nørd, billeder, ærligt }.
// Knapperne i teksterne laves med js/sideknap.js. Et fænomen med træ har også sider: { stedets id: { tal, ...side } }.
// lav() kan også give: trin() (trinene i bjælken, se tegnBjælke), tur (en tur som flybyen, øverst i træet:
// { navn, stop, klar(), kører(), start(), skjul()? }),
// hurtig (teksten til ⏩, fx 'ca. 820 gange hurtigere'), tempo(tilstand) (kaldes, når tidsknappen skifter) og
// altid(dt) (kaldes hvert billede, også under pause, fx når Jorden glider hen til en dato fra en skyder).
//
// Elementerne i index.html har skærmens navn foran (fx kosmosListe og solsystemListe), så CSS og tests kan finde dem.

import * as THREE from 'three';
import { verden, sætVindue, centrerVindue, passerTil, ROLIG, TEST_HURTIG, piletaster, solsystemHimmel, erSolsystemHimmel, visRumstøv, rumstøvVist } from './scene3d.js';
import { Effekter } from './effekter.js';
import { lyd } from './lyd.js';
import { citatHTML } from './data/citater.js';
import { visBesked, skjulUndertekst, bundIVindue } from './beskeder.js';
import { lavLagBokse } from './lag.js';
import { HVORFOR } from './data/hvorfor.js';
import { ryd, stjerneUr } from './kosmos/faelles.js';
import { lavTidsknap } from './pause.js';
import { lavRejseskilt } from './rejseskilt.js';
import { NØGLER } from './data/faenomener.js';
import { tagVentSted, tagVentFænomen, ventendeForløb, sætVentForløb, åbnForløb } from './gaa.js';
import { forløbMed, forløbI } from './data/forloeb/liste.js';
import { lavTurKnap, kørerForløb } from './forloeb.js';
import { visSti, trinLinje } from './sti.js';
import { forløbTaget } from './fremgang.js';
import { sætBilledEjer, frigivBilleder } from './hentning.js';
import { navngivPanel } from './paneler.js';
import { skjulTilKlar, lavShadereFørst } from './solsystem/shadere.js';
import { introKører } from './introflag.js';

// Tablet på højkant, telefoner og telefon på langs: Styr-boksen er foldet sammen fra start
const SMAL = matchMedia('(max-width: 820px), (max-height: 500px)');

// "Om …" på den foldede fane ved højre panel (js/paneler.js): Navne, der ikke kan stå lige efter "Om"
const OM = {
  aarstider: 'årstiderne', asteroider: 'asteroidebæltet', formoerkelser: 'formørkelser', solstorm: 'solstormen',
  underisen: 'havet under isen', landhuygens: 'landingen på Titan', staamaaner: 'månerne', hviddvaerg: 'den hvide dværg',
  kilonova: 'kilonovaen', kvasar: 'kvasaren', ormehul: 'ormehullet', pulsar: 'pulsaren', rumtid: 'rumtiden', sorthul: 'det sorte hul',
  stjernefoedsel: 'den nye stjerne', supernova: 'supernovaen', tid: 'tiden', tidhvorfor: 'tiden', tyngdebolger: 'tyngdebølger',
};
const STED_SÆTNING = /^(Hos|Ved|Hvor|Ned|Inde|Solen vender|Mars set) /; // fx "Hos Curiosity": så hedder det "Om stedet"
const STED_LILLE = /^(De |Is |Små |Bjergene |Calderaen|Hjertet|Hullerne|Månerne|Pandekage|Ring|Skrænten|Toppen)/;
const omSted = (navn) => `Om ${STED_SÆTNING.test(navn) ? 'stedet' : STED_LILLE.test(navn) ? navn[0].toLowerCase() + navn.slice(1) : navn}`;

// Nøglerne til det gemte og springet til et fænomen på en anden skærm ligger uden for skallen, så menuen kan bruge dem
// uden at hente den (10a). De eksporteres også herfra som før.
export { NØGLER } from './data/faenomener.js';
export { åbnFænomen } from './gaa.js';

// skærm: navnet (fx 'kosmos'). liste: fænomenerne i rækkefølge, eller grupper { navn, ikon, f, under: [fænomener] },
// hvor f er gruppens eget fænomen (uden f åbner gruppen sit første underpunkt). Grupper uden f (Kosmos' fire grupper)
// har ingen overskrift "Forsøg" over punkterne og intet rejseskilt.
// forside: id'et på skærmens forside (Solsystemets overblik). Skærmen starter dér, medmindre et link eller et forløb
// har valgt et fænomen, og titlen i toplinjen bliver en knap tilbage til den. Forsiden selv står ikke i vejen.
// forsideAlene: Kosmos' forside har ingen paneler (eftersynets fund 4, 22. december 2026): Kortene står alene over et billede.
// Klassen kun-forside skjuler panelerne, fanerne og "Kun grafik" (style.css), og valget i atomlabPaneler er urørt.
// styrLukket: "Indstillinger" er foldet sammen fra start på alle skærme (Solsystemet, eftersynet 22. december 2026).
// En gruppe kan have ture: [id'er], ture fra en anden klodes fænomen, der også står øverst hos den (Jupiter).
export function lavFænomenSkærm({ skærm, liste, forside = null, forsideAlene = false, styrLukket = false }) {
  const $ = (navn) => document.getElementById(skærm + navn);
  const sektion = document.getElementById(skærm);
  const nøgler = NØGLER[skærm];
  const grupper = liste.map((x) => (x.lav ? { f: x, under: [] } : { under: [], ...x }));
  const FÆNOMENER = grupper.flatMap((g) => [g.f, ...g.under].filter(Boolean));
  // Et fænomen med hørerTil (fx "Hvordan kan det ske?" under "Tid") står ikke i listen og tælles ikke med i "x af y
  // set". Det åbnes med knapper (gå('kosmos:tidhvorfor')), og imens er knappen for det, det hører til, valgt.
  const LISTET = FÆNOMENER.filter((f) => !f.hørerTil);
  const grupperet = grupper.some((g) => g.under.length);
  const TURE = forløbI(skærm); // skærmens ture (forløb), i listen under deres fænomen og bag "▶ Tur"

  let set = new Set();
  let rod = null;
  let gruppe = null;
  let effekter = null;
  let aktiv = false;
  let valgt = null;
  let kørende = null; // det, fænomenets lav() gav tilbage
  let tjekTid = 0;
  let tidsknap = null; // ⏸ ▶ ⏩ (tidsknap.til er true, mens tiden står stille)
  let tid = 0; // skærmens eget ur, som står stille under pause
  let forklaringVist = ''; // teksten i panelet lige nu (fra fænomenets forklaring())
  let kameraTur = null;

  function valgKnap(f) {
    const b = document.createElement('button');
    b.className = 'kosmos-valg';
    b.dataset.id = f.id;
    b.title = f.undertitel;
    b.innerHTML = `<span class="kosmos-valg-ikon">${f.ikon}</span><span class="kosmos-valg-navn">${f.navn}</span>`;
    b.addEventListener('click', () => {
      if (valgt === f) return;
      lyd.klik();
      vælg(f.id);
    });
    return b;
  }

  function lav() {
    rod = new THREE.Group();
    rod.visible = false;
    verden.scene.add(rod);
    gruppe = new THREE.Group();
    rod.add(gruppe);
    effekter = new Effekter(rod);
    // Styr-boksen øverst til højre i 3D-billedet. Foldet sammen til "Indstillinger" på tablet på højkant og telefon.
    const styr = document.createElement('details');
    styr.className = 'styr';
    styr.id = `${skærm}Styr`;
    styr.open = !styrLukket && !SMAL.matches;
    styr.innerHTML = '<summary>Indstillinger</summary><div class="styr-indhold"></div>';
    styr.addEventListener('toggle', () => lyd.klik());
    bundIVindue($('Vindue')); // laver laget med toppen og bunden, hvis det mangler
    $('Vindue').querySelector('.vindue-top').prepend(styr);
    // Bjælken forneden (turen, trinene og handlingerne) og tidsknappen ved siden af
    const række = document.createElement('div');
    række.className = 'bjælke-række';
    const bjælke = document.createElement('div');
    bjælke.className = 'bjælke';
    bjælke.id = `${skærm}Bjælke`;
    række.append(bjælke);
    bundIVindue($('Vindue')).append(række);

    const boks = $('Liste');
    if (!grupperet) {
      for (const g of grupper) if (!g.f.hørerTil) boks.append(valgKnap(g.f));
    } else {
      // Kloderne på én række (fx Jorden), og under dem et træ med den valgte klodes steder, måner og forsøg
      const kloder = document.createElement('div');
      kloder.className = 'sol-kloder';
      if (grupper.some((g) => g.f && g.f.id !== forside)) rejseskilt = lavRejseskilt($('Vindue')); // kun til kloder (Solsystemet)
      for (const [i, g] of grupper.entries()) {
        const b = document.createElement('button');
        b.className = 'kosmos-valg sol-klode';
        b.dataset.gruppe = i;
        if (g.f) {
          b.dataset.id = g.f.id;
          b.title = g.f.undertitel;
        }
        b.innerHTML = `<span class="kosmos-valg-ikon">${g.f?.ikon ?? g.ikon}</span><span class="kosmos-valg-navn">${g.f?.navn ?? g.navn}</span>`;
        b.addEventListener('click', () => gåTilKlode(g));
        kloder.append(b);
      }
      const træ = document.createElement('div');
      træ.className = 'sol-træ';
      træ.id = `${skærm}Træ`;
      træ.addEventListener('click', (h) => {
        const b = h.target.closest('button');
        if (!b) return;
        const g = visGruppe();
        if (b.dataset.forloeb) startForløbFraListe(forløbMed(b.dataset.forloeb));
        else if (b.dataset.tur) {
          if (!kørende?.tur?.kører()) startTur();
        } else if (b.dataset.sted) gå(g, b.dataset.sted);
        else if (b.dataset.id && valgt?.id !== b.dataset.id) {
          lyd.klik();
          vælg(b.dataset.id);
        } else if (b.dataset.klode) gåTilKlode(g);
      });
      boks.append(kloder, træ);
    }
    // Knapperne i teksterne (js/sideknap.js)
    sektion.querySelector('.højre-panel').addEventListener('click', brugSideKnap);
    // Åbner man panelet med fanen, rulles det emne frem, en kontakt foldede ud imens (det, fanen spurgte om)
    sektion.addEventListener('panelåbnet', (h) => { if (h.detail === 'højre') rulFrem($('Tekst').querySelector('details.side-emne[data-auto][open]')); });
    const hjælp = document.getElementById(`hjælp${skærm[0].toUpperCase()}${skærm.slice(1)}`);
    $('Hjælp').addEventListener('click', () => { lyd.klik(); hjælp.classList.remove('skjult'); });
    // "▶ Tur" i toplinjen (E20): Turens fænomen vælges forfra og starter turen selv (som knapperne i hjælpen)
    lavTurKnap(sektion, TURE, (fl) => {
      sætVentForløb(fl.id);
      vælg(fl.fænomen);
    });
    // Knapper med data-forloeb i hjælpen starter et forløb (js/forloeb.js): Fænomenet vælges forfra og starter det selv
    hjælp.addEventListener('click', (h) => {
      const fl = forløbMed(h.target.closest('[data-forloeb]')?.dataset.forloeb);
      if (!fl?.fænomen || fl.del !== skærm) return;
      lyd.klik();
      hjælp.classList.add('skjult');
      sætVentForløb(fl.id);
      vælg(fl.fænomen);
    });
    tidsknap = lavTidsknap({ holder: række, aktiv: () => aktiv, ændret: (t) => kørende?.tempo?.(t) });
    tidsknap.knap = række.querySelector('.tidsknap');
    tidsknap.knap.id = `${skærm}Tid`;
    // ← og → bladrer i fænomenets trin, når det beder om det (piletrin(), fx turen ned på Venus). Ellers drejer de
    // kameraet (piletaster i scene3d.js), så tasten må ikke nå dertil.
    addEventListener('keydown', (h) => {
      if (!aktiv || (h.key !== 'ArrowLeft' && h.key !== 'ArrowRight') || h.altKey || h.ctrlKey || h.metaKey || !kørende?.piletrin?.()) return;
      if (h.target.closest?.('input, textarea, select, [contenteditable]') || document.querySelector('.overlag:not(.skjult)')) return;
      const t = kørende.trin?.();
      if (!t) return;
      h.preventDefault();
      h.stopImmediatePropagation();
      const nr = t.nr + (h.key === 'ArrowLeft' ? -1 : 1);
      if (!h.repeat && nr >= 0 && nr < t.ialt) brugTrin((x) => x.gå(nr));
    }, true);
  }

  // introSted: introturen vælger selv fænomenet, så det sidst valgte ikke bygges først
  function start(introSted = null) {
    aktiv = true;
    rod.visible = true;
    verden.opdateringer.add(opdater);
    piletaster(true); // piletasterne drejer kameraet
    sætVindue($('Vindue'));
    if (introSted) return vælg(introSted);
    let id = null;
    try {
      id = localStorage.getItem(nøgler.valgt);
      set = new Set(JSON.parse(localStorage.getItem(nøgler.set) || '[]')); // læses igen, hvis fremgangen er nulstillet
    } catch {
      // ingen lagring
    }
    // Et forløb, der venter (fra "Din fremgang" i menuen eller ?forloeb=…), vælger sit fænomen. Fænomenet starter det selv.
    const fl = forløbMed(ventendeForløb());
    const link = tagVentFænomen(skærm);
    if (forside && !link) id = forside;
    if (fl?.del === skærm && fl.fænomen) id = fl.fænomen;
    vælg(id, link);
    const sted = tagVentSted(skærm);
    if (sted) gå(åbenGruppe(), sted);
  }

  function stop() {
    aktiv = false;
    rod.visible = false;
    verden.opdateringer.delete(opdater);
    piletaster(false);
    solsystemHimmel(false);
    visRumstøv(true);
    const før = valgt;
    luk();
    frigivBilleder(før); // billederne slettes fra grafikkortet, når man forlader skærmen (G1 trin 3, retning.md)
    tidsknap.sæt('spil');
    stjerneUr.tid = null;
    verden.styring.target.set(0, 0, 0);
    verden.styring.autoRotate = true;
    verden.styring.autoRotateSpeed = 0.5;
  }

  // Rydder det nuværende fænomen helt væk (så det ikke bruger grafikkortet, når man er et andet sted)
  function luk() {
    kameraTur = null;
    kørende?.stop?.();
    kørende = null;
    verden.vindue = $('Vindue'); // (forsiden kan have valgt et andet hul, ctx.hul)
    bjælkeNøgle = null;
    effekter.opdater(1e6); // alle effekter bliver færdige med det samme
    ryd(gruppe);
    $('Overlag').innerHTML = '';
    $('Toplag').innerHTML = '';
    valgt = null;
  }

  function setTekst() {
    const antal = LISTET.filter((x) => set.has(x.id)).length;
    return antal < LISTET.length ? `${antal} af ${LISTET.length} set` : 'Alle set ★';
  }

  // fraLink: et link på en anden skærm har valgt fænomenet (så starter overblikkets tur ikke af sig selv)
  function vælg(id, fraLink = false) {
    const f = FÆNOMENER.find((x) => x.id === id) ?? FÆNOMENER[0];
    const før = valgt;
    luk();
    tidsknap.hurtig(null);
    tidsknap.sæt('spil'); // et nyt fænomen starter altid med tiden i gang
    valgt = f;
    if (forsideAlene) sektion.classList.toggle('kun-forside', f.id === forside);
    centrerVindue(); // før fænomenet laves, så kameraets afstand passer til det nye hul
    if (!introKører()) {
      set.add(f.id);
      try {
        localStorage.setItem(nøgler.valgt, f.id);
        localStorage.setItem(nøgler.set, JSON.stringify([...set]));
      } catch {
        // ingen lagring
      }
    }
    visFase(null);
    solsystemHimmel(f.tåger === false); // tåger: false = vores eget solsystem: himlen er svagere og driver ikke
    visRumstøv(f.tåger !== false); // og intet blåligt rumstøv (det hører til atomet og lignede prikker på himlen)
    $('Forklaring').innerHTML = '';
    forklaringVist = '';
    sætBilledEjer(f); // de billeder, fænomenet henter, hører til det (js/hentning.js)
    gruppe.visible = true; // (skjulTilKlar skjuler den igen under rejseskiltet)
    kørende = f.lav(gruppe, {
      effekter,
      lyd,
      verden,
      fase: visFase,
      kamera: stilKamera,
      opdaterKnapper: lavStyring,
      // Fænomenet slår selv en kontakt til eller fra uden at bygge Styr-boksen om (fx midt i et træk i en skyder)
      sætKontakt: (tekst, til) => {
        const k = findKontakt(tekst);
        if (!k) return;
        k.til = til;
        k.knap?.classList.toggle('til', til);
        k.knap?.setAttribute('aria-checked', String(til));
        tjekSideKnapper();
      },
      // Fænomenet kan selv stille tidsknappen (fx står tiden stille, når man lander ved et sted på Mars)
      tiden: (tilstand) => tidsknap.sæt(tilstand),
      // Skrives kun om, når teksten ændrer sig (ellers forsvinder ordforklaringerne hver gang)
      forklaring: (html) => {
        if (html === forklaringVist) return;
        forklaringVist = html;
        $('Forklaring').innerHTML = html;
      },
      // Et sted oven på 3D-billedet, hvor fænomenet kan vise fx en graf
      overlag: () => $('Overlag'),
      // Et sted øverst til venstre i 3D-billedet (fx en lille tabel)
      toplag: () => $('Toplag'),
      // Fænomenet vælger et andet fænomen på samme skærm (fx en vej videre fra et forløb)
      vælgFænomen: (id) => { if (valgt?.id !== id) vælg(id); },
      // Den del af skærmen, 3D-billedet skal stå midt i, når det ikke er hele vinduet (forsiden: pladsen ved kortene)
      hul: (element) => { verden.vindue = element; centrerVindue(); },
      erSet: (id) => set.has(id),
      setTekst: setTekst(), // "3 af 14 set"
      forrige: før?.id ?? null, // det fænomen, man kom fra (overblikket flyver ud fra det)
      fraLink,
    });
    // Shaderne til alt i fænomenet, også det, der først vises senere (fx Supernovaens lag og resterne efter "Lad stjernen
    // eksplodere": tre nye shadere og et ryk på 176 ms på telefonen A56, 21. november 2026), laves nu, i baggrunden, hvor
    // browseren kan (js/solsystem/shadere.js). Effekternes glimt og bølger bruger de samme shadere som fænomenernes glød.
    lavShadereFørst(gruppe, () => valgt === f);
    // Det forrige fænomens billeder frigives først nu, så de billeder, det nye også bruger (fx Jorden), bliver liggende
    if (før !== f) frigivBilleder(før);
    tidsknap.hurtig(kørende.hurtig ?? null);
    for (const b of sektion.querySelectorAll('.kosmos-valg[data-id]')) {
      b.classList.toggle('valgt', b.dataset.id === (f.hørerTil ?? f.id));
      b.classList.toggle('ny', !set.has(b.dataset.id));
    }
    if (grupperet) {
      const åben = åbenGruppe();
      for (const b of sektion.querySelectorAll('.sol-klode')) {
        const g = grupper[b.dataset.gruppe];
        b.classList.toggle('valgt', g === åben);
        // En gruppe uden eget fænomen (Kosmos) får prikken, så længe et af dens punkter ikke er set
        if (!g.f) b.classList.toggle('ny', g.under.some((x) => !x.hørerTil && !set.has(x.id)));
      }
    }
    stedVist = undefined; // træet, panelets hoved og vejen tegnes nedenfor (visSted)
    // Er listen en vandret række (på telefoner), rulles det valgte fænomen frem
    const boks = $('Liste');
    if (!grupperet && boks.scrollWidth > boks.clientWidth + 4) {
      const b = boks.querySelector('.valgt').getBoundingClientRect();
      const l = boks.getBoundingClientRect();
      boks.scrollTo({ left: boks.scrollLeft + (b.left - l.left) - (l.width - b.width) / 2, behavior: ROLIG ? 'auto' : 'smooth' });
    }
    $('Set').textContent = setTekst();
    $('Ikon').innerHTML = f.ikon; // en emoji eller et lille SVG (Uranus)
    $('Navn').textContent = f.navn;
    $('Undertitel').textContent = f.undertitel;
    $('Citat').innerHTML = f.citat ? citatHTML(f.citat) : '';
    $('Citat').hidden = !f.citat;
    sideVist = null;
    visSide();
    lavStyring();
    stilKamera(f.kamera);
    visSted();
  }

  // ---------- Træet (Solsystemet): kloderne, deres steder og måner og forsøgene ----------
  // Et fænomen kan have træ: { rod, grupper: [{ navn, id?, titel?, undertitel?, punkter: [{ id, navn, undertitel?,
  // ikon?, under: [...] }] }] }. rod er id'et på kloden selv (fx 'mars'), og en gruppe med id er selv et sted (fx
  // månernes baner). lav() giver så gåTil(id) og sted() (det sted, man er ved) tilbage.
  // Forsøgene (fx Årstiderne) er gruppens andre fænomener (under i listen).
  let stedVist; // det sted, træet sidst blev tegnet for (undefined = tegn igen)
  const åbenGruppe = () => grupper.find((g) => g.f === valgt || g.under.includes(valgt));
  // Den klode, træet viser: den, fænomenet selv siger, det hører til lige nu (sti(), Stå på månerne på Europa: Jupiter),
  // ellers gruppen, fænomenet står i (Måner · Europas skygger, 17. december 2026: træet viste Saturn åben på Europa)
  const visGruppe = () => { const k = kørende?.sti?.()?.klode; return (k && grupper.find((x) => x.f?.id === k)) ?? åbenGruppe(); };
  const stedNu = () => (kørende?.sted ? kørende.sted() : null);
  const SLAGS = { Steder: { ikon: '📍', tekst: 'Et sted på' }, Måner: { ikon: '🌑', tekst: 'En måne ved' } };

  // Punktet med id i træet: { p, gruppe }. En gruppe, der selv er et sted, giver { p: gruppen, gruppe }.
  function findPunkt(træ, id) {
    for (const gruppe of træ?.grupper ?? []) {
      if (gruppe.id === id) return { p: gruppe, gruppe };
      for (const p of gruppe.punkter) {
        if (p.id === id) return { p, gruppe };
        const u = p.under?.find((x) => x.id === id);
        if (u) return { p: u, gruppe };
      }
    }
    return null;
  }

  // Et tryk på en klode: Er man ved den, flyver man tilbage til hele kloden. Ellers vælges den.
  function gåTilKlode(g) {
    if (!g) return;
    if (g.f && valgt === g.f) {
      if (g.f.træ && stedNu() !== g.f.træ.rod) gå(g, g.f.træ.rod);
      return;
    }
    if (!g.f && åbenGruppe() === g) return; // en åben gruppe uden klode (Kosmos): bliv ved det valgte punkt
    lyd.klik();
    // Til forsiden (overblikket) uden rejseskilt: Overblikket flyver selv ud fra den klode, man kom fra.
    // Fra forsiden flyver overblikket selv ind til kloden. I testbrowseren (TEST_HURTIG, få billeder i sekundet) bruges
    // rejseskiltet som før, så de andre skærmes tests kan vente på det. Flyvningen testes i tests/overblik.mjs.
    if (g.f && g.f.id === forside) vælg(forside);
    else if (valgt?.id === forside && kørende?.besøg && !TEST_HURTIG) kørende.besøg(g.f?.id ?? g.under[0].id);
    else rejsTil(g, () => vælg((g.f ?? g.under[0]).id));
  }
  // Til en anden klode: rejseskiltet ("Kurs mod Mars") vises, mens den bygges (kun i Solsystemet). Kloden er skjult,
  // til dens shadere er oversat (højst 1,5 s, skjulTilKlar), så det første billede ikke venter på dem.
  let rejseskilt = null;
  function rejsTil(g, gør) {
    if (!rejseskilt || !aktiv || !g.f) gør();
    else {
      rejseskilt.rejs(g.f?.navn ?? g.navn, g.f?.ikon ?? g.ikon, (klar) => {
        if (!aktiv) { klar(); return; }
        gør();
        skjulTilKlar(gruppe, klar);
      });
    }
  }

  // Gå til et sted i træet. Er et forsøg valgt, vælges kloden først.
  // I en gruppe uden klode (Kosmos) er stedet et sted i det valgte fænomen (fx 'kosmos:tidhvorfor:rumtid').
  function gå(g, id) {
    const mål = g?.f ?? (g?.under.includes(valgt) ? valgt : null);
    if (!mål) return;
    lyd.klik();
    if (valgt !== mål) {
      rejsTil(g, () => {
        vælg(mål.id);
        if (id === mål.træ?.rod) return; // kloden starter selv der
        kørende?.gåTil?.(id);
        visSted();
      });
      return;
    } else if (id === stedNu()) return;
    kørende?.gåTil?.(id); // flyvningen kører også, når tiden står stille
    visSted();
  }

  function stedKnap(id, navn, niveau, ikon = '') {
    const b = document.createElement('button');
    b.className = `sol-sted niveau-${niveau}`;
    b.dataset.sted = id;
    b.innerHTML = `${ikon ? `<span class="kosmos-valg-ikon">${ikon}</span>` : ''}<span>${navn}</span>`;
    return b;
  }

  // Turene (forløbene) i listen (jeres valg 17. november 2026): Under deres fænomen i Kosmos (▶ Tur: Rejsen i tid) og
  // øverst ved kloden i Solsystemet, med ✓, når turen er taget, og prikken (ny), når den ikke er. En tur i et fænomen
  // med hørerTil (fx "Hvordan kan det ske?") står under det, fænomenet hører til. Et tryk starter turen som "▶ Tur".
  const turePå = (f) => TURE.filter((fl) => fl.fænomen === f.id || FÆNOMENER.find((x) => x.id === fl.fænomen)?.hørerTil === f.id);
  function turRække(fl, niveau) {
    const taget = forløbTaget(fl.id);
    const k = stedKnap('', `Tur: ${fl.titel}`, niveau, '▶');
    delete k.dataset.sted;
    k.dataset.forloeb = fl.id;
    k.classList.add('fl-tur');
    k.classList.toggle('ny', !taget);
    k.classList.toggle('valgt', kørerForløb() === fl.id);
    k.title = taget ? 'Taget. Tryk for at tage turen igen.' : 'En tur, du ikke har taget endnu';
    if (taget) k.insertAdjacentHTML('beforeend', '<span class="tur-mærke" aria-label="taget">✓</span>');
    return k;
  }
  function startForløbFraListe(fl) {
    if (!fl?.fænomen || kørerForløb() === fl.id) return;
    lyd.klik();
    sætVentForløb(fl.id);
    vælg(fl.fænomen);
  }

  // Tegner træet for den åbne klode. Det tredje niveau (fx Calderaen) står kun under det sted, man er ved.
  function tegnTræ(sted) {
    const boks = $('Træ');
    const g = visGruppe();
    boks.replaceChildren();
    for (const b of sektion.querySelectorAll('.sol-klode')) b.classList.toggle('valgt', grupper[b.dataset.gruppe] === g);
    if (!g) return;
    const træ = g.f?.træ;
    // Turen (fx flybyen) står øverst: ▶ Flyby · 13 stop. Den lyser, mens den kører.
    const tur = valgt === g.f ? kørende?.tur : null;
    if (tur) {
      const t = stedKnap('', `${tur.navn} · ${tur.stop} stop${tur.klar() ? '' : ' (henter kort …)'}`, 0, '▶');
      delete t.dataset.sted;
      t.dataset.tur = '1';
      t.classList.add('sol-tur');
      t.classList.toggle('valgt', tur.kører());
      t.disabled = !tur.klar() || Boolean(tur.skjul?.());
      boks.append(t);
    }
    // (en tur fra gruppens ture står her, til dens fænomen er åbent: så står den under det i "Forsøg")
    const gæster = TURE.filter((fl) => g.ture?.includes(fl.id) && fl.fænomen !== valgt?.id);
    if (g.f) for (const fl of [...turePå(g.f), ...gæster]) boks.append(turRække(fl, 0));
    if (g.f) {
      const rod = træ ? stedKnap(træ.rod, g.f.navn, 0, g.f.ikon) : Object.assign(document.createElement('button'), { className: 'sol-sted niveau-0' });
      if (!træ) {
        rod.dataset.klode = g.f.id;
        rod.innerHTML = `<span class="kosmos-valg-ikon">${g.f.ikon}</span><span>${g.f.navn}</span>`;
      }
      rod.classList.toggle('valgt', valgt === g.f && (!træ || sted === træ.rod));
      boks.append(rod);
    }
    const overskrift = (tekst, id) => {
      const o = id ? stedKnap(id, tekst, 'gruppe') : Object.assign(document.createElement('div'), { textContent: tekst });
      o.classList.add('sol-gruppe-navn');
      if (id) o.classList.toggle('valgt', valgt === g.f && sted === id);
      boks.append(o);
    };
    for (const gruppe of træ?.grupper ?? []) {
      overskrift(gruppe.navn, gruppe.id);
      for (const p of gruppe.punkter) {
        const k = stedKnap(p.id, p.navn, 1);
        k.classList.toggle('valgt', valgt === g.f && sted === p.id);
        boks.append(k);
        if (valgt === g.f && p.under && (sted === p.id || p.under.some((u) => u.id === sted))) {
          for (const u of p.under) {
            const ku = stedKnap(u.id, u.navn, 2);
            ku.classList.toggle('valgt', sted === u.id);
            boks.append(ku);
          }
        }
      }
    }
    const forsøg = g.under.filter((x) => !x.hørerTil);
    // (et fænomen, der står under en anden klode, men hører til denne lige nu, står med her: Stå på månerne ved Jupiter)
    if (valgt && valgt !== g.f && !g.under.includes(valgt) && !valgt.hørerTil) forsøg.push(valgt);
    if (forsøg.length) {
      if (g.f) overskrift('Forsøg');
      for (const f of forsøg) {
        const k = stedKnap('', f.navn, 1, f.ikon);
        delete k.dataset.sted;
        k.dataset.id = f.id;
        k.title = f.undertitel;
        k.classList.toggle('valgt', valgt === f || valgt?.hørerTil === f.id);
        k.classList.toggle('ny', !set.has(f.id));
        boks.append(k);
        for (const fl of turePå(f)) boks.append(turRække(fl, 2));
      }
    }
  }

  // Træet, panelets hoved (navnet på stedet) og vejen i toplinjen. Kaldes, når fænomenet skifter, og når stedet gør
  // (tjekkes fire gange i sekundet, for et sted kan også vælges på kloden eller på flybyen).
  function visSted() {
    if (!grupperet || !valgt) return;
    const sted = stedNu();
    const tur = kørende?.tur;
    // Træet tegnes også igen, når flybyen starter eller er klar, og når et forløb starter, slutter eller bliver taget
    const ture = TURE.map((fl) => (forløbTaget(fl.id) ? 1 : 0)).join('');
    const nøgle = `${sted}|${tur?.kører()}|${tur?.klar()}|${tur?.skjul?.()}|${kørerForløb()}|${ture}|${kørende?.side?.()?.nøgle ?? ''}`;
    if (nøgle === stedVist) { visStien(); return; }
    stedVist = nøgle;
    tegnTræ(sted);
    const træ = valgt.træ;
    const fundet = træ && sted !== træ.rod ? findPunkt(træ, sted) : null;
    sektion.classList.toggle('ved-sted', Boolean(fundet));
    if (fundet) {
      const { p, gruppe } = fundet;
      const slags = SLAGS[gruppe.navn] ?? {};
      $('Ikon').innerHTML = p.ikon ?? slags.ikon ?? valgt.ikon;
      $('Navn').textContent = p.titel ?? p.navn;
      $('Undertitel').textContent = p.undertitel ?? (slags.tekst ? `${slags.tekst} ${valgt.navn}` : valgt.navn);
    } else {
      $('Ikon').innerHTML = valgt.ikon;
      $('Navn').textContent = valgt.navn;
      $('Undertitel').textContent = valgt.undertitel;
    }
    visSide();
    navngivFanen();
    visStien();
  }

  // Fanen ved højre panel, når det er foldet: navnet på siden og et spørgsmål fra den. Har en kontakt lige foldet et emne
  // ud (foldUd), er det dets titel, ellers det første emne, man kan se.
  function navngivFanen() {
    const emner = [...$('Tekst').querySelectorAll('details.side-emne:not([hidden])')];
    const emne = emner.find((d) => d.dataset.auto) ?? emner[0];
    const vedSted = sektion.classList.contains('ved-sted');
    navngivPanel(skærm, vedSted ? omSted($('Navn').textContent) : `Om ${OM[valgt.id] ?? valgt.navn}`, emne?.querySelector('summary strong').textContent ?? '');
  }

  // Stien i toplinjen (js/sti.js, stilguiden A2): "Solsystemet › Mars › Olympus Mons" og "Kosmos › Tid og rum › Hvordan kan
  // det ske?" med "Scene 1 af 5: Den mærkelige regel" under, når fænomenet har trin. Kloden er et link, når man er et andet
  // sted end ved hele kloden, og delens navn fører til forsiden (overblikket). Kaldes fire gange i sekundet (trinene kan skifte).
  function visStien() {
    if (!grupperet || !valgt) return;
    const sted = stedNu();
    const træ = valgt.træ;
    const fundet = træ && sted !== træ.rod ? findPunkt(træ, sted) : null;
    // Et fænomen kan selv sige, hvilken klode det hører til lige nu (Stå på månerne: "Jupiter › Stå på Europa", selv om
    // fænomenet står under Saturn i træet): sti() giver { klode: id, her: tekst }
    const egen = kørende?.sti?.();
    const egenG = egen && grupper.find((x) => x.f?.id === egen.klode);
    const g = egenG ?? åbenGruppe();
    const klode = g?.f ?? valgt;
    const herunder = egenG ? egen.her : fundet ? (fundet.p.titel ?? fundet.p.navn) : valgt !== klode ? valgt.navn : null;
    const led = [];
    // En gruppe uden klode (Kosmos): gruppens navn er emnet (fx "Tid og rum")
    if (g && !g.f && g.navn) led.push({ tekst: g.navn });
    if (klode.id !== forside) led.push({ tekst: klode.navn, op: herunder ? () => gåTilKlode(egenG ?? åbenGruppe()) : null });
    if (herunder) led.push({ tekst: herunder });
    visSti(skærm, led, {
      op: forside ? () => gåTilKlode(grupper.find((x) => x.f?.id === forside)) : null,
      opTitel: skærm === 'solsystem' ? 'Tilbage til overblikket' : 'Tilbage til forsiden',
      linje: trinLinje(kørende?.trin?.()),
    });
  }

  // ---------- Siden i højre panel (U3 i docs/plan-ux.md) ----------
  // Fra let øverst til dybt nederst: tallene, "Lige nu" (fænomenets forklaring()), Kort (står fremme), emnerne
  // (foldebokse, "Hvorfor?"-kortene står ved deres emne), "Gå videre", Billederne, "Vil du vide mere?" og Ærligt talt (altid
  // sidst) og citatet. Ved et sted i træet viser panelet stedets egen side (sider[id]), ellers fænomenets (side).
  // Emnerne starter foldet sammen. "Vil du vide mere?", Billederne og Ærligt talt husker, om man har foldet dem ud (atomlabLag),
  // så de står åbne på alle sider.
  let sideVist = null; // nøglen på den side, der står i panelet
  function sideNu() {
    const sted = stedNu();
    // Et fænomen kan selv skifte side (fx Stå på månerne: én side pr. måne): kørende.side() giver { nøgle, side, tal }
    const skiftet = kørende?.side?.();
    if (skiftet) return { nøgle: `${valgt?.id}:${skiftet.nøgle}`, side: skiftet.side, tal: skiftet.tal };
    const egen = valgt?.træ && sted && sted !== valgt.træ.rod ? valgt.sider?.[sted] : null;
    return egen ? { nøgle: `${valgt.id}:${sted}`, side: egen, tal: egen.tal } : { nøgle: valgt?.id, side: valgt?.side ?? {}, tal: valgt?.tal };
  }

  function visSide() {
    if (!valgt) return;
    const { nøgle, side, tal } = sideNu();
    if (nøgle === sideVist) return;
    sideVist = nøgle;
    $('Tal').innerHTML = (tal ?? []).map(([navn, værdi]) => `<div><dt>${navn}</dt><dd>${værdi}</dd></div>`).join('');
    const boks = $('Tekst');
    boks.innerHTML = sideHTML(side);
    lavLagBokse(boks);
    // En ny side starter øverst, når panelet selv ruller (på telefoner ruller hele siden, og den lader vi være)
    const panel = boks.closest('.højre-panel');
    if (panelRuller(panel)) panel.scrollTop = 0;
    tjekSideKnapper();
  }

  function sideHTML(side) {
    const hvorfor = (ider) => (ider?.length
      ? `<p class="hvorfor-linje">${ider.map((id) => `<button class="hvorfor" data-hvorfor="${id}">${HVORFOR[id].spørgsmål}</button>`).join(' ')}</p>`
      : '');
    const boks = (titel, indhold, lag, klasse = '') => `<details class="lag-boks side-boks side-del ${klasse}"${lag ? ` data-lag="${lag}"` : ''}><summary><strong>${titel}</strong></summary>${indhold}</details>`;
    let html = side.kort ? `<div class="side-del side-kort"><p>${side.kort}</p></div>` : '';
    // foto: { src, alt, tekst } et foto under den korte tekst (fx Venera 13's foto fra jorden på Venus)
    if (side.foto) html += `<figure class="side-del side-foto"><img src="${side.foto.src}" alt="${side.foto.alt}" loading="lazy" draggable="false"><figcaption>${side.foto.tekst}</figcaption></figure>`;
    for (const e of side.emner ?? []) {
      // gemt: emnet står først, når dets kontakt eller skyder bruges (foldUd), så panelet starter med få spørgsmål
      html += boks(e.titel, e.tekst + hvorfor(e.hvorfor), null, 'side-emne').replace('<details ', `<details ${e.kontakt ? `data-kontakt="${e.kontakt}" ` : ''}${e.gemt ? 'hidden ' : ''}`);
    }
    if (side.videre?.length) html += `<p class="side-videre"><span>Gå videre</span>${side.videre.join('')}</p>`;
    if (side.billeder) html += boks('Billederne', side.billeder, 'side-billeder');
    // "Vil du vide mere?" er en lille, lys linje lige over "Ærligt talt" (18. november 2026), ikke endnu et emne
    if (side.nørd) html += boks('Vil du vide mere?', side.nørd, 'side-nørd', 'lag-mere');
    if (side.ærligt) html += boks('Ærligt talt', side.ærligt, 'side-ærligt', 'side-ærligt');
    return html;
  }

  const panelRuller = (panel) => panel && panel.scrollHeight > panel.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(panel).overflowY);

  // En kontakt i Styr-boksen med det navn (fx 'Modlys' eller 'Under disen (infrarødt)')
  const findKontakt = (navn) => (kørende?.styring ?? []).find((s) => s.til !== undefined && !s.skyder && s.tekst.startsWith(navn));
  const findHandling = (navn) => (kørende?.styring ?? []).find((s) => s.handling && s.tekst.includes(navn));

  // Når en kontakt bliver slået til, folder dens emne sig ud (regel 3 i docs/plan-lag.md). De andre emner, som
  // siden selv har foldet ud, folder sig sammen igen.
  function foldUd(navn) {
    const boks = [...$('Tekst').querySelectorAll('details.side-emne[data-kontakt]')].find((d) => navn.startsWith(d.dataset.kontakt));
    if (!boks) return;
    boks.hidden = false; // et gemt emne kommer frem og bliver stående
    for (const d of $('Tekst').querySelectorAll('details.side-emne[data-auto]')) {
      if (d === boks) continue;
      delete d.dataset.auto;
      d.open = false;
    }
    if (boks.open) return;
    boks.open = true;
    boks.dataset.auto = '1';
    navngivFanen();
    rulFrem(boks);
  }

  // Kan panelet selv rulle (pc og tablet på langs), rulles emnet frem. På telefoner ruller hele siden, og den lader vi være.
  function rulFrem(boks) {
    const panel = boks?.closest('.højre-panel');
    if (panelRuller(panel)) {
      const b = boks.getBoundingClientRect();
      const p = panel.getBoundingClientRect();
      if (b.bottom > p.bottom || b.top < p.top) panel.scrollTo({ top: panel.scrollTop + b.top - p.top - 12, behavior: ROLIG ? 'auto' : 'smooth' });
    }
  }

  // Et tryk på en knap i teksten (js/sideknap.js) gør det samme som det rigtige sted (træet, Styr-boksen, bjælken)
  function brugSideKnap(h) {
    const b = h.target.closest('.side-knap, [data-gaa]');
    if (!b || b.disabled) return;
    const d = b.dataset;
    if (d.gaa) {
      const [skærmNavn, id, sted] = d.gaa.split(':');
      if (skærmNavn !== skærm) return; // en anden skærm (klaret af lytteren øverst i filen)
      h.stopPropagation();
      lyd.klik();
      if (id && valgt?.id !== id) vælg(id);
      if (sted) gå(åbenGruppe(), sted);
      return;
    }
    if (d.forloeb) { // (en tur i en anden del)
      lyd.klik();
      return åbnForløb(d.del, d.forloeb);
    }
    if (d.sted) gå(åbenGruppe(), d.sted);
    else if (d.kontakt) findKontakt(d.kontakt)?.knap?.click();
    else if (d.handling) {
      const s = findHandling(d.handling);
      if (!s || s.deaktiv?.()) return;
      lyd.klik();
      fortsæt();
      s.handling();
      tjekKnapper();
    } else if (d.tur) startTur();
    else if (d.tid) {
      lyd.klik();
      tidsknap.sæt(d.tid);
    }
  }

  // Knapperne i teksten følger med: En kontakt viser, om den er tændt, og en handling, der ikke kan bruges lige nu, er grå
  function sideKnapFindes(b) {
    const d = b.dataset;
    if (d.kontakt) return Boolean(findKontakt(d.kontakt));
    if (d.handling) { const s = findHandling(d.handling); return Boolean(s && !s.skjul?.() && !s.deaktiv?.()); }
    if (d.tur) { const t = kørende?.tur; return Boolean(t && !t.kører() && t.klar() && !t.skjul?.()); }
    if (d.sted) { // et sted ved den klode, man er ved (fra et forsøg går man til kloden, fx "Solen" fra Solstorm)
      const klode = åbenGruppe()?.f;
      return Boolean(klode && (d.sted === klode.id || d.sted === klode.træ?.rod || findPunkt(klode.træ, d.sted)));
    }
    return true;
  }
  function tjekSideKnapper() {
    for (const b of sektion.querySelectorAll('.højre-panel button.side-knap')) {
      const findes = sideKnapFindes(b);
      if (b.disabled === findes) b.disabled = !findes;
      if (b.dataset.kontakt) b.classList.toggle('til', Boolean(findKontakt(b.dataset.kontakt)?.til));
    }
  }

  // En undertekst nederst i 3D-billedet, der fortæller, hvad der sker lige nu (fx "Jernkernen falder sammen").
  // Den bliver stående, til den næste fase kommer. trin = [nr, ialt] viser prikker. titel = null fjerner den.
  // Har fænomenet trin i bjælken (trin()), kan man trykke på prikkerne og gå til et trin.
  let faseNu = null; // { titel, tekst, trin, klikbar } den fase, der står nu
  // log: true gemmer underteksten i loggen 🔔 (ellers gemmes faser ikke, fx på turen ned på Venus). skift: true = noget nyt
  // begynder (fx en ny måne): teksten kommer med det samme, og det, der venter i køen, glemmes (js/beskeder.js).
  function visFase(titel, tekst = '', trin = null, { log = false, skift = false } = {}) {
    if (!titel) {
      faseNu = null;
      skjulUndertekst('fase');
      return;
    }
    const t = kørende?.trin?.();
    const klikbar = Boolean(t && trin && trin[1] === t.ialt);
    faseNu = { titel, tekst, trin, klikbar };
    const vedTrin = klikbar ? (nr) => brugTrin((x) => x.gå(nr - 1)) : null;
    visBesked({ titel, tekst, type: 'fase', varighed: 0, trin, vedTrin, log, skift });
  }

  // Kameraet: retning (hvorfra vi kigger), radius (hvor stort det, vi skal se, er) og mål (midten).
  // flyv: true = kameraet flyver ind langt udefra. false = det glider blødt fra, hvor det er nu.
  function stilKamera({ retning, radius = 16, mål = [0, 0, 0], drej = true, flyv = true } = {}) {
    const s = verden.styring;
    const k = verden.kamera;
    s.autoRotate = drej;
    s.autoRotateSpeed = 0.35;
    const nu = k.position.clone().sub(s.target);
    if (flyv) {
      s.target.set(...mål);
      k.position.copy(s.target).addScaledVector(new THREE.Vector3(...(retning ?? [0, 0.4, 1])).normalize(), radius * 7);
      kameraTur = null;
      passerTil(radius);
      return;
    }
    passerTil(radius);
    kameraTur = {
      t: 0,
      fraMål: s.target.clone(),
      tilMål: new THREE.Vector3(...mål),
      fraRetning: nu.clone().normalize(),
      tilRetning: retning ? new THREE.Vector3(...retning).normalize() : nu.clone().normalize(),
      fraAfstand: nu.length(),
      tilAfstand: verden.målAfstand ?? nu.length(),
    };
    verden.målAfstand = null; // vi styrer selv afstanden under turen
  }

  function kørKameraTur(dt) {
    if (!kameraTur) return;
    const tur = kameraTur;
    tur.t = ROLIG ? 1 : Math.min(1, tur.t + dt / 1.3); // "reducer bevægelse": hop straks på plads
    const e = tur.t * tur.t * (3 - 2 * tur.t); // blød start og slutning
    const s = verden.styring;
    s.target.lerpVectors(tur.fraMål, tur.tilMål, e);
    const retning = tur.fraRetning.clone().lerp(tur.tilRetning, e).normalize();
    verden.kamera.position.copy(s.target).addScaledVector(retning, tur.fraAfstand + (tur.tilAfstand - tur.fraAfstand) * e);
    if (tur.t >= 1) kameraTur = null;
  }

  // Styringen fra fænomenet: Kontakter (til/fra) og skydere står i Styr-boksen, og handlingerne (knapper, der
  // starter noget, fx "💥 Send en solstorm") står i bjælken. Et punkt med skjul() vises ikke, når den giver true.
  // Et punkt med mere: true står foldet under "Mere" nederst (højst fem valg fremme, Tid 14. november 2026). Om "Mere"
  // er foldet ud, huskes, når Styr-boksen bygges om (fx når en kontakt derinde slås til).
  let mereÅben = false;
  function lavStyring() {
    const styrBoks = $('Styr').querySelector('.styr-indhold');
    styrBoks.replaceChildren();
    let mere = null;
    for (const s of kørende?.styring ?? []) {
      let boks = styrBoks;
      if (s.mere) {
        if (!mere) {
          mere = document.createElement('details');
          mere.className = 'styr-mere';
          mere.open = mereÅben;
          mere.innerHTML = '<summary>Mere</summary><div></div>';
          mere.addEventListener('toggle', () => { mereÅben = mere.open; });
        }
        boks = mere.lastChild;
      }
      if (s.skyder) {
        const div = document.createElement('label');
        div.className = 'skyder-boks';
        div.innerHTML = `<span class="skyder-top"><span></span><strong></strong></span><input type="range">`;
        div.querySelector('.skyder-top span').textContent = s.navn;
        const vis = div.querySelector('strong');
        const input = div.querySelector('input');
        Object.assign(input, { min: s.min, max: s.max, step: s.trin ?? 1, value: s.værdi });
        vis.textContent = s.vis ? s.vis(s.værdi) : s.værdi;
        input.addEventListener('input', () => {
          s.værdi = Number(input.value);
          vis.textContent = s.vis ? s.vis(s.værdi) : s.værdi;
          s.ændring(s.værdi);
          foldUd(s.navn); // et emne om skyderen (kontakt: navnet) folder sig ud, som ved en kontakt
        });
        // slip(værdi): kaldes, når man slipper skyderen (fx glider skalaen i overblikket selv i mål)
        if (s.slip) input.addEventListener('change', () => s.slip(Number(input.value)));
        // Fænomenet kan selv flytte skyderen (fx når Jorden kører rundt i Årstidernes første trin)
        s.sæt = (v) => {
          s.værdi = v;
          input.value = v;
          vis.textContent = s.vis ? s.vis(v) : v;
        };
        boks.append(div);
      } else if (s.til !== undefined) {
        // En kontakt: tændt er fyldt med ✓, slukket er en tynd kant
        const b = document.createElement('button');
        b.className = 'kontakt';
        b.setAttribute('role', 'switch');
        b.innerHTML = '<span class="kontakt-boks" aria-hidden="true"></span><span></span>';
        b.lastChild.textContent = s.tekst;
        const vis = () => {
          b.classList.toggle('til', s.til);
          b.setAttribute('aria-checked', String(s.til));
        };
        vis();
        b.addEventListener('click', () => {
          s.til = !s.til;
          vis();
          lyd.klik();
          s.skift(s.til);
          if (s.til) foldUd(s.tekst); // emnet om kontakten folder sig ud
          tjekSideKnapper();
        });
        s.knap = b;
        boks.append(b);
      }
    }
    if (mere) styrBoks.append(mere);
    $('Styr').hidden = !styrBoks.children.length;
    bjælkeNøgle = null; // handlingerne kan have skiftet
    tjekKnapper();
  }

  // En handling eller et trin skal kunne ses: Står tiden stille, går den igen (et sted på Mars stopper den selv)
  function fortsæt() {
    if (tidsknap.til) tidsknap.sæt('spil');
  }
  function brugTrin(gør) {
    const t = kørende?.trin?.();
    if (!t) return;
    lyd.klik();
    fortsæt();
    gør(t);
    tjekKnapper();
  }
  function startTur() {
    const tur = kørende?.tur;
    if (!tur || tur.kører() || !tur.klar()) return;
    lyd.klik();
    fortsæt();
    tur.start();
    tjekKnapper();
  }

  // Bjælken i 3D-billedet. Fænomenets trin() giver { nr, ialt, næste, gå(nr), forfra?, stop?, navn?, ord? } (nr starter
  // ved 0, og næste er navnet på det næste trin eller ''), eller null, når der ikke er trin lige nu. navn (trinets eget
  // navn) og ord ('Scene', ellers 'Trin') bruger stien i toplinjen: "Scene 1 af 5: Den mærkelige regel" (js/sti.js). Uden trin står
  // handlingerne og turens start ("▶ Start flyby"). Bjælken bygges kun om, når den har ændret sig.
  let bjælkeNøgle = null;
  function tegnBjælke() {
    const bjælke = $('Bjælke');
    const t = kørende?.trin?.() ?? null;
    const tur = kørende?.tur;
    const handlinger = (kørende?.styring ?? []).filter((s) => s.handling && !s.skjul?.());
    const turStart = tur && !tur.kører() && !tur.skjul?.() ? (tur.klar() ? `▶ Start ${tur.navn.toLowerCase()}` : `▶ Start ${tur.navn.toLowerCase()} (henter kort …)`) : null;
    const nøgle = JSON.stringify([t && [t.nr, t.ialt, t.næste, !!t.forfra, !!t.stop], handlinger.map((s) => [s.tekst, !!s.vigtig]), turStart]);
    if (nøgle !== bjælkeNøgle) {
      bjælkeNøgle = nøgle;
      bjælke.replaceChildren();
      const knap = (tekst, klasse, gør) => {
        const b = Object.assign(document.createElement('button'), { className: `knap lille ${klasse}`, textContent: tekst });
        b.addEventListener('click', () => { if (!b.disabled) gør(); });
        bjælke.append(b);
        return b;
      };
      if (t) {
        const tilbage = knap('‹', 'bjælke-tilbage', () => brugTrin((x) => x.gå(x.nr - 1)));
        tilbage.title = 'Et trin tilbage';
        tilbage.setAttribute('aria-label', tilbage.title);
        tilbage.disabled = t.nr <= 0;
        if (t.nr < t.ialt - 1) knap(t.næste ? `Næste: ${t.næste} ›` : 'Næste ›', 'bjælke-næste', () => brugTrin((x) => x.gå(x.nr + 1)));
        else if (t.forfra) knap('↺ Forfra', 'bjælke-forfra', () => brugTrin((x) => x.forfra()));
        if (t.stop) {
          const stop = knap('✕', 'bjælke-stop', () => brugTrin((x) => x.stop()));
          stop.title = `Stop ${tur?.navn.toLowerCase() ?? 'turen'}`;
          stop.setAttribute('aria-label', stop.title);
        }
      }
      // vigtig: den ene vigtige knap (stilguiden A3, fx "🧍 Stå på Europa" ved et sted med en landing). data: knappens
      // data-felter (fx { maane: 'europa' }: data-maane vælger månen i Stå på månerne, som knappen i panelet)
      for (const s of handlinger) {
        s.knap = knap(s.tekst, s.vigtig ? 'bjælke-handling bjælke-vigtig' : 'bjælke-handling', () => {
          lyd.klik();
          fortsæt(); // en handling (fx "Lad stjernen eksplodere") skal kunne ses
          s.handling();
          tjekKnapper();
        });
        if (s.data) Object.assign(s.knap.dataset, s.data);
      }
      if (turStart) {
        const b = knap(turStart, 'bjælke-handling bjælke-tur', startTur);
        b.disabled = !tur.klar();
      }
      bjælke.hidden = !bjælke.children.length;
      // Prikkerne i underteksten kan bruges, når der er trin (fasen kom måske, før trinene var klar)
      if (faseNu?.trin && !faseNu.klikbar && t) visFase(faseNu.titel, faseNu.tekst, faseNu.trin);
    }
    for (const s of handlinger) if (s.knap) s.knap.disabled = Boolean(s.deaktiv?.());
  }

  // Nogle knapper kan ikke bruges hele tiden (fx "Eksplodér", når stjernen allerede er eksploderet)
  function tjekKnapper() {
    tegnBjælke();
    visSted(); // stedet kan være valgt på kloden eller på flybyen
    tjekSideKnapper();
    pladsTilStyr();
  }

  // Styr-boksen dækker ikke toplaget (fx Årstidernes tabel): Er der ikke plads ved siden af, rykker den ned under det
  function pladsTilStyr() {
    const top = $('Toplag');
    const styr = $('Styr');
    const v = $('Vindue');
    const ved = top.offsetWidth > 0 && top.offsetLeft + top.offsetWidth + 8 > v.clientWidth - styr.offsetWidth - 8;
    const ned = ved ? `${top.offsetTop + top.offsetHeight}px` : '';
    if (styr.style.marginTop !== ned) styr.style.marginTop = ned;
  }

  function opdater(dt) {
    if (!aktiv || !kørende) return;
    kørKameraTur(dt); // kameraet kan stadig flyve under pause
    kørende.altid?.(dt);
    if (!tidsknap.til) {
      tid += dt;
      stjerneUr.tid = tid; // stjernernes overflade står også stille under pause
      kørende.opdater(dt, tid);
      effekter.opdater(dt);
    }
    tjekTid += dt;
    if (tjekTid > 0.25) {
      tjekTid = 0;
      tjekKnapper();
    }
  }

  // Introturens dør (js/introtur.js): vælger fænomenet, hvis det ikke er valgt, og giver dets greb (intro(scene) fra lav())
  function tilIntro(s) {
    if (valgt?.id !== s.sted) vælg(s.sted);
    return kørende.intro?.(s) ?? {};
  }

  // Billederne, introturen henter på forhånd til et sted (adresserne)
  const introFiler = (sted) => FÆNOMENER.find((f) => f.id === sted)?.introFiler?.() ?? [];

  // Adgang for automatiske tests
  function testAdgang() {
    return {
      fænomener: LISTET.map((f) => f.id), // dem i listen (som FÆNOMEN_IDER i js/data/faenomener.js)
      alle: FÆNOMENER.map((f) => f.id), // også dem med hørerTil
      vælg: (id) => vælg(id),
      valgt: () => valgt?.id,
      // Teksterne på knapperne i bjælken og navnene i Styr-boksen
      knapper: () => {
        tjekKnapper();
        return [...$('Bjælke').querySelectorAll('button'), ...$('Styr').querySelectorAll('.kontakt, .skyder-top > span')].map((b) => b.textContent.trim());
      },
      // Knapperne i bjælken: { tekst, slået } (slået = kan ikke bruges lige nu)
      bjælke: () => {
        tjekKnapper();
        return [...$('Bjælke').querySelectorAll('button')].map((b) => ({ tekst: b.textContent.trim(), slået: b.disabled }));
      },
      // Punkterne i Styr-boksen: { slags: 'kontakt' | 'skyder' | 'andet', navn, til }
      // (også dem under "Mere", i rækkefølge)
      styr: () => [...$('Styr').querySelector('.styr-indhold').children].flatMap((e) => (e.classList.contains('styr-mere') ? [...e.lastChild.children] : [e])).map((e) => ({
        slags: e.classList.contains('kontakt') ? 'kontakt' : e.classList.contains('skyder-boks') ? 'skyder' : 'andet',
        navn: (e.classList.contains('kontakt') ? e : e.querySelector('.skyder-top > span'))?.textContent.trim(),
        til: e.classList.contains('kontakt') ? e.classList.contains('til') : undefined,
      })),
      styrÅben: () => $('Styr').open && !$('Styr').hidden,
      // Tryk på en knap i bjælken eller en kontakt i Styr-boksen ud fra teksten (uden forskel på store og små
      // bogstaver). Giver false, hvis den ikke findes eller ikke kan bruges.
      trykPå: (tekst) => {
        tjekKnapper();
        const t = tekst.toLowerCase();
        const b = [...$('Bjælke').querySelectorAll('button'), ...$('Styr').querySelectorAll('.kontakt')]
          .find((x) => x.textContent.trim().toLowerCase().includes(t));
        if (!b || b.disabled) return false;
        b.click();
        return true;
      },
      trin: () => { const t = kørende?.trin?.(); return t ? { nr: t.nr, ialt: t.ialt, næste: t.næste } : null; },
      pause: () => tidsknap.til,
      tidsknap: () => tidsknap.tilstand, // 'pause', 'spil' eller 'hurtig'
      sætTid: (tilstand) => tidsknap.sæt(tilstand),
      kamera: () => verden.kamera.position.toArray(),
      fænomen: () => kørende?.test, // fænomenets egen testadgang (fx Saturns måner)
      // Siden i højre panel: nøglen (fænomenet eller fænomen:sted), teksten, emnerne og knapperne i teksten
      side: () => {
        tjekKnapper();
        const boks = $('Tekst');
        const titel = (d) => d.querySelector('summary').textContent.trim();
        return {
          nøgle: sideVist,
          tal: [...$('Tal').querySelectorAll('dt')].map((x) => x.textContent),
          kort: boks.querySelector('.side-kort')?.textContent.trim() ?? '',
          tekst: boks.textContent.replace(/\s+/g, ' '),
          emner: [...boks.querySelectorAll('details.side-emne')].map((d) => ({ titel: titel(d), åben: d.open, kontakt: d.dataset.kontakt ?? null, gemt: d.hidden })),
          bokse: [...boks.querySelectorAll('details.side-boks')].map(titel),
          sidst: boks.lastElementChild ? titel(boks.lastElementChild) : null,
          knapper: [...sektion.querySelectorAll('.højre-panel .side-knap')].map((b) => ({
            tekst: b.textContent.trim(), slags: Object.keys(b.dataset)[0] ?? 'link', mål: Object.values(b.dataset)[0] ?? b.getAttribute('href'), findes: b.tagName === 'A' || sideKnapFindes(b), slået: Boolean(b.disabled), til: b.classList.contains('til'),
          })),
        };
      },
      // Tryk på en knap i teksten ud fra teksten (false, hvis den ikke findes eller er grå)
      trykISide: (tekst) => {
        tjekKnapper();
        const t = tekst.toLowerCase();
        const b = [...sektion.querySelectorAll('.højre-panel .side-knap')].find((x) => x.textContent.trim().toLowerCase().includes(t));
        if (!b || b.disabled) return false;
        b.click();
        return true;
      },
      fase: () => (faseNu ? { titel: faseNu.titel, tekst: faseNu.tekst } : null), // underteksten (bjælkens linje)
      // Træet (Solsystemet): punkterne, der vises ({ id, navn, valgt, niveau }), det sted, man er ved, og gå til et sted
      træ: () => [...sektion.querySelectorAll('.sol-træ button')].map((b) => ({
        id: b.dataset.forloeb ? `tur:${b.dataset.forloeb}` : b.dataset.tur ? 'tur' : b.dataset.sted ?? b.dataset.id ?? b.dataset.klode,
        navn: b.textContent, valgt: b.classList.contains('valgt'), ny: b.classList.contains('ny'),
        niveau: b.classList.contains('niveau-2') ? 2 : b.classList.contains('niveau-0') ? 0 : 1,
      })),
      sted: () => stedNu(),
      gåTil: (id) => { kørende?.gåTil?.(id); visSted(); },
      tåger: () => !erSolsystemHimmel(), // himlen uden for vores eget solsystem (kraftigere, og den driver)
      rumstøv: () => rumstøvVist(), // det blålige rumstøv fra scene3d.js
      tid: () => tid,
      stjerneTid: () => stjerneUr.tid,
      antalObjekter: () => { let n = 0; gruppe.traverse(() => n++); return n; },
      // Antal trin i efterbehandlingen (Sort hul lægger et trin til, som skal fjernes igen)
      efterbehandling: () => verden.komponist.passes.length,
      // Spoler tiden frem (testbrowseren tegner kun få billeder i sekundet)
      spol: (sekunder) => {
        for (let t = 0; t < sekunder; t += 0.05) opdater(0.05);
      },
      // Kameraet springer straks derhen, hvor det er på vej hen
      kameraFrem: () => {
        kørKameraTur(10);
        const { kamera, styring, målAfstand } = verden;
        const retning = kamera.position.clone().sub(styring.target);
        if (målAfstand != null) kamera.position.copy(styring.target).add(retning.setLength(målAfstand));
        verden.målAfstand = null;
      },
    };
  }

  return { FÆNOMENER, lav, start, stop, tilIntro, introFiler, testAdgang };
}
