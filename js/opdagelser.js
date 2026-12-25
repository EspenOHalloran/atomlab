// Opdagelserne (#opdagelser, del nr. 3 i Biblioteket, status prøve, docs/plan-videnskabsfolk.md): ti bøger om videnskabsfolk
// på en hylde, der også er en tidslinje. En bygget bog står med omslaget frem og åbnes med et tryk. Kun de næste to, der
// skal bygges, står som en grå ryg med navnet og året, og et tryk stiller bogens spørgsmål (E20 fund 6, stilguiden A9).
// Den åbne bog er klodsen i js/bog.js, og bogens tekster hentes med import(), først når den åbnes.
// H1 (16. november 2026): hylden, forsiden og bladringen med tomme opslag. H2: fortællingen som et forløb (Forløb-klodsen
// i js/forloeb.js) i bogens opslag af slags 'scene' med tegningerne fra js/bog/<id>.js. Første gang starter forløbet efter
// "Begynd". Imens er bladringen låst, og Esc går til hylden (og stopper forløbet, så det starter igen næste gang).
// H3 (17. november 2026): trin 4 (ANNULO) og vejene fra "Det så du": Saturns ringe fra kanten i Solsystemet, hele
// anagrammet (opslaget "Hemmeligheden") og ringen, man selv drejer. H4: Bogen selv (opslaget "Bogen fra 1659" i js/bog.js),
// og den tredje vej bladrer dertil. T2 (19. november 2026): Tychos tur, og vejene står som en liste i bogens VEJE.

import { bogMed, byggede, påHylden, rygLinje, HYLDE_LINJE } from './data/opdagelser.js';
import { forløbMed, forløbI } from './data/forloeb/liste.js';
import { sætVindue, verden, ROLIG, LAV_KVALITET } from './scene3d.js';
import { lyd } from './lyd.js';
import { skjulUndertekst } from './beskeder.js';
import { lavBog } from './bog.js';
import { startForløb, stopForløb, starterSelv, kørerForløb, forløbTest, lavTurKnap } from './forloeb.js';
import { tagVentForløb, åbnFænomen, tagVentBog } from './gaa.js';
import { visSti } from './sti.js';

const $ = (id) => document.getElementById(id);

// Gåderne, man har løst i bøgerne (et lille ✓, jeres svar 17. november 2026): { bog: tidspunkt } i localStorage
const LØSTE = 'atomlabOpdagelserGaader';
function løste() {
  try { return JSON.parse(localStorage.getItem(LØSTE)) ?? {}; } catch { return {}; }
}
function gemLøst(id) {
  try { localStorage.setItem(LØSTE, JSON.stringify({ ...løste(), [id]: Date.now() })); } catch { /* ingen lagring */ }
}
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

let lavet = false;
let aktiv = false;
let bog = null; // den åbne bog fra lavBog (eller null på hylden)
let åbnerNr = 0; // så en langsom hentning af teksterne ikke åbner en bog, man allerede har forladt
let åben = null; // { b, tekster, scenemodul } for den åbne bog

// Omslagene er billeder af introturens bøger (billeder/biblioteket/lav_hylde.mjs): læderet med guldrammen ligger som en
// ramme i ni felter (border-image, --bind), portrættet i ovalen er et <img>, og titel og navn er HTML, så de er skarpe i alle
// størrelser. Kan et billede ikke hentes, er omslaget farven --ryg med kanten --ryg-kant.
const HYLDEBILLEDER = 'billeder/biblioteket/hylde/';
function rygHTML(b) {
  if (b.bygget) {
    const fil = HYLDEBILLEDER + b.id;
    return `<button class="opd-omslag" data-bog="${b.id}" style="--ryg:${b.stil.ryg};--ryg-kant:${b.stil.rygKant};--bind:url('${fil}.webp');--bind-lille:url('${fil}-lille.webp');--bog-skrift:${b.stil.rygSkrift ?? b.stil.skrift}${b.stil.rygTekst ? `;--ryg-tekst:${b.stil.rygTekst}` : ''}" aria-label="Åbn ${esc(b.navn)}: ${esc(b.titel)}">`
      + `<img src="${fil}-oval.webp" srcset="${fil}-oval-lille.webp 170w, ${fil}-oval.webp 300w" sizes="(min-width: 821px) and (min-height: 501px) 13vw, (min-width: 561px) and (min-height: 501px) 90px, 56px" alt="" width="300" height="366" decoding="async">`
      + `<span class="opd-omslag-titel${b.titel.length > 24 ? ' lang' : ''}">${esc(b.titel)}</span><span class="opd-omslag-navn">${esc(b.kort)}</span></button>`;
  }
  return `<button class="opd-ryg" data-bog="${b.id}" aria-label="${esc(rygLinje(b))}">`
    + `<span class="opd-ryg-navn">${esc(b.kort)}</span></button>`;
}

// To rækker på pc og tablet: før 1700 øverst og efter 1800 nederst (delt efter året, ikke antallet). På telefonen er rækkerne
// slået sammen i CSS (display: contents), så bøgerne fylder hylden, som de kan være der.
function lavHylde() {
  const plads = (b) => `<div class="opd-plads${b.bygget ? ' bygget' : ''}" role="listitem">${rygHTML(b)}<span class="opd-år">${b.år}</span></div>`;
  const bøger = påHylden();
  $('opdHylde').innerHTML = [bøger.filter((b) => b.år < 1800), bøger.filter((b) => b.år >= 1800)]
    .map((r) => `<div class="opd-række" role="presentation">${r.map(plads).join('')}</div>`).join('');
  $('opdLinje').textContent = HYLDE_LINJE;
}

// Bogen åbner sig (Hylden, 25. december 2026): En kopi af omslaget løftes ud fra hylden til midten af skærmen, omslaget drejer
// om ryggen, man ser papiret, og den åbne bog toner frem. Bogens tekster hentes imens, og er de ikke klar, bliver papiret
// stående. Kun ved et tryk på hylden. Fra links og "▶ Tur" og med ROLIG åbner bogen straks.
const ÅBNE_MS = 450;
let opslået = null; // { færdig, fjern } mens bogen åbner sig
function slåOp(knap, b) {
  const side = $('opdHyldeSide'), r = knap.getBoundingClientRect(), s = getComputedStyle(knap);
  const lag = document.createElement('div');
  lag.className = 'opd-åbner';
  lag.setAttribute('aria-hidden', 'true');
  for (const n of ['--b', '--h', '--r']) lag.style.setProperty(n, s.getPropertyValue(n));
  lag.style.setProperty('--papir', b.stil.papir);
  lag.style.setProperty('--papir-mørk', b.stil.papirMørk);
  Object.assign(lag.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
  const stil = knap.style.cssText;
  const omslag = () => {
    const o = document.createElement('div');
    o.className = 'opd-omslag';
    o.style.cssText = stil;
    o.innerHTML = knap.innerHTML;
    return o;
  };
  const papir = document.createElement('div'), låg = document.createElement('div'), inderside = document.createElement('div');
  papir.className = 'opd-åbner-papir';
  låg.className = 'opd-åbner-låg';
  inderside.className = 'opd-åbner-inderside';
  låg.append(omslag(), inderside);
  lag.append(omslag(), papir, låg); // bagsiden med siderne i kanten, papiret og omslaget, der drejer
  $('opdagelser').append(lag);
  side.classList.add('åbner');
  knap.style.opacity = 0; // bogen er taget ud (stadig med fokus)
  // Ryggen ender midt på skærmen, så den åbne bog er lige om midten, og bogen fylder omkring to tredjedele af højden
  const skala = Math.max(1, Math.min((innerHeight * 0.66) / r.height, (innerWidth * 0.46) / r.width));
  const x = innerWidth / 2 - r.left, y = innerHeight / 2 - (r.top + r.height / 2);
  const valg = { duration: ÅBNE_MS, easing: 'cubic-bezier(0.45, 0.05, 0.3, 1)', fill: 'forwards' };
  const træk = [
    lag.animate([{ transform: 'none' }, { transform: `translate(${x}px, ${y}px) scale(${skala})` }], valg),
    låg.animate([{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-12deg)', offset: 0.25 }, { transform: 'rotateY(-172deg)' }], valg),
    side.animate([{ opacity: 1 }, { opacity: 0 }], valg),
  ];
  opslået = {
    færdig: Promise.all(træk.map((t) => t.finished)).catch(() => {}), // (afbrudt med Esc)
    fjern() {
      opslået = null;
      side.classList.remove('åbner');
      knap.style.opacity = '';
      træk.forEach((t) => t.cancel());
      lag.remove();
    },
    // Den åbne bog toner frem oven på papiret
    ton() {
      const t = $('opdBogSide').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' });
      const væk = lag.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' });
      t.finished.catch(() => {}).then(() => { if (this === opslået) this.fjern(); else væk.cancel(); });
    },
  };
  return opslået;
}

function visHylde() {
  åbnerNr++;
  opslået?.fjern();
  if (kørerForløb()) stopForløb();
  bog?.fjern();
  bog = null;
  åben = null;
  $('opdBogSide').hidden = true;
  $('opdHyldeSide').hidden = false;
  $('opdagelser').classList.remove('bog-åben');
  visSti('opdagelser');
}

// Fortællingens forløb i den åbne bog: bladrer til opslaget med tegningen, låser bladringen og starter forløbet. Når det
// slutter (taget, sprunget over eller stoppet), bliver opslaget et laboratorium (fri).
function startFortælling() {
  const fl = forløbMed(åben?.b.forløb);
  if (!bog || !fl) return false;
  const nr = bog.find('fortaelling');
  if (nr < 0) return false;
  if (bog.nr() !== nr) bog.vis(nr);
  const scene = bog.scene();
  if (!scene) return false;
  bog.lås(true);
  const del = scene.forløbDel(fl);
  // "Det så du": en linje og højst tre veje fra bogens VEJE (drejebogen, trin 5). Laboratoriet står stadig i opslaget, når
  // man bladrer tilbage. En vej til et opslag står kun, når opslaget er bygget (stilguiden A9, Tycho i T2), og er den
  // vigtige vej væk, bliver den første af de andre vigtig.
  // Den røde tråd (18. november 2026): Hos Huygens er den vigtige vej hemmeligheden på næste opslag, og sætningen fra
  // 1659 står ikke her, for den er svaret dér. Saturn står også som den vigtige knap i "Om Huygens".
  const v = åben.tekster.VEJE;
  // Bogen fortsætter (jeres fund 8. december 2026: efter turen troede man, at bogen var slut): "Det så du" siger, hvor mange
  // sider der er tilbage, og vejen til næste opslag hedder "Bladr videre: Side 3, 1905: Tiden". Springer man turen over,
  // siger beskeden det samme (del.udforsk i js/forloeb.js)
  const næste = åben.tekster.OPSLAG[nr + 1];
  const tilbage = bog.antal() - nr - 1;
  const bladrVidere = næste ? `Bladr videre: Side ${nr + 2}, ${næste.titel}` : null;
  const slutning = [v.sætning, tilbage > 0 ? `Bogen har ${tilbage} ${tilbage === 1 ? 'side' : 'sider'} mere.` : ''].filter(Boolean).join(' ');
  del.slutTekst = slutning ? () => slutning : null; // Curie har ingen sætning (C3)
  // Beskeden står kun 6 s (den dækker ellers laboratoriets knap på telefonen), og den forsvinder, når man bladrer
  del.udforsk = næste ? { titel: 'Udforsk selv', tekst: `Bogen fortsætter på side ${nr + 2}, "${næste.titel}". Turen kan tages igen med ▶ Tur øverst.`, højst: 6000 } : null;
  // "Hvorfor …?" står bag sit spørgsmål på alle telefoner, ikke kun på langs: Bogens lærred blev ellers 120 px højt på en
  // telefon på højkant, når forklaringen stod fremme under Så (B20, 30. november 2026)
  del.mereBagKnap = true;
  const veje = (v.veje ?? []).filter((x) => !x.opslag || bog.find(x.opslag) >= 0);
  if (næste && !veje.some((x) => x.opslag === næste.id)) veje.unshift({ opslag: næste.id, primær: true });
  const primær = veje.some((x) => x.primær);
  del.veje = veje.map((x, i) => ({
    // Er turen bogens sidste opslag (Galilei i G2), er næste tom, og så må vejen uden opslag ikke blive "Bladr videre"
    tekst: næste && x.opslag === næste.id ? bladrVidere : x.tekst,
    primær: primær ? Boolean(x.primær) : i === 0,
    gør: x.opslag ? () => visOpslag(x.opslag)
      : x.fænomen ? () => åbnFænomen(...x.fænomen)
        : x.her ? () => {} // man bliver i opslaget, som er laboratoriet, når turen er slut (Newton)
          : () => startFortælling(),
    her: Boolean(x.her),
  }));
  del.slut = () => {
    bog?.lås(false);
    if (bog?.scene() === scene) scene.fri();
  };
  startForløb(fl, del);
  return true;
}

// Opslaget efter id i den åbne bog (gåden fører videre til bogen fra 1659 eller 1573, hos Rømer til tidsskriftet)
const næsteEfter = (id) => { const o = åben?.tekster.OPSLAG ?? []; return o[o.findIndex((x) => x.id === id) + 1]?.id; };

// Bladrer til et opslag i den åbne bog (fx "Hemmeligheden" fra "Det så du")
function visOpslag(id) {
  const nr = bog?.find(id) ?? -1;
  if (nr >= 0 && bog.nr() !== nr) {
    bog.vis(nr);
    lyd.klik();
  }
}

// Forsidens portræt hentes sammen med teksterne, så siden ikke hopper, når det kommer (hylden har sine egne, små billeder).
// Er det ikke klar efter PORTRÆT_VENT, eller kan det ikke hentes, åbner bogen alligevel, og portrættet toner ind bagefter.
const PORTRÆT_VENT = 1200;
let portræt = null; // holdes, så browseren ikke smider billedet ud, før siden viser det
function hentPortræt(b) {
  portræt = new Image();
  portræt.src = b.portræt;
  return Promise.race([portræt.decode().catch(() => {}), new Promise((r) => setTimeout(r, PORTRÆT_VENT))]);
}

async function åbnBog(id, { fortælling = false, fra = null } = {}) {
  const b = bogMed(id);
  if (!b?.bygget) return false;
  const nr = ++åbnerNr;
  opslået?.fjern();
  const op = fra && !ROLIG && fra.animate ? slåOp(fra, b) : null;
  hentSkrift(b.stil.skriftfiler ?? []);
  let tekster, scenemodul;
  try {
    [tekster, scenemodul] = await Promise.all([b.tekster(), b.scene?.() ?? null, op?.færdig, hentPortræt(b)]);
  } catch (fejl) {
    if (op === opslået) op?.fjern(); // uden net: tilbage til hylden i stedet for en bog, der hænger
    throw fejl;
  }
  if (nr !== åbnerNr || !aktiv) return false;
  bog?.fjern();
  åben = { b, tekster, scenemodul };
  // Stien i toplinjen (js/sti.js): "Opdagelserne › Einstein", og "Opdagelserne" går til hylden. Siden står i bladringen.
  visSti('opdagelser', [{ tekst: b.kort ?? b.navn, titel: b.navn }], { op: () => { lyd.klik(); visHylde(); }, opTitel: 'Tilbage til hylden' });
  const fl = forløbMed(b.forløb);
  bog = lavBog($('opdBog'), b, tekster, {
    rolig: ROLIG,
    lav: LAV_KVALITET,
    påBladr: () => { lyd.klik(); skjulUndertekst(); },
    påHylden: () => { lyd.klik(); visHylde(); },
    // Første gang: "Begynd" starter fortællingen som et forløb. Ellers bladrer den bare til fortællingen.
    påBegynd: () => {
      if (fl && starterSelv(fl)) { lyd.klik(); return startFortælling(); }
      return false;
    },
    lavArk: scenemodul?.lavArk, // sider, vi selv sætter op, i stedet for billeder (Bohr B7)
    lavScene: (o, felt) => {
      if (!scenemodul) return null;
      if (o.id === 'gaaden') {
        return scenemodul.lavGåde(felt, tekster.ANAGRAM, { rolig: ROLIG, tekster: tekster.GÅDE, løst: Boolean(løste()[b.id]), påLøst: () => { lyd.klaret(); gemLøst(b.id); }, påVidere: () => visOpslag(næsteEfter('gaaden')) });
      }
      if (o.id === 'vennen') return scenemodul.lavVen(felt, { rolig: ROLIG, tekster: tekster.VEN, påVidere: () => visOpslag(næsteEfter('vennen')) }); // Bohr og Einstein (Bohr B5)
      if (o.id === 'sedlerne') return scenemodul.lavSedler(felt, { rolig: ROLIG, tekster: tekster.SPIL, påVidere: () => visOpslag(næsteEfter('sedlerne')) }); // Bells spil (Bohr B6)
      if (o.id === 'skuret') return scenemodul.lavSkur(felt, { rolig: ROLIG, lav: LAV_KVALITET, tekster: tekster.SKUR, påVidere: () => visOpslag(næsteEfter('skuret')) }); // Curie C5
      if (o.id === 'splinten') return scenemodul.lavSplint(felt, { rolig: ROLIG, lav: LAV_KVALITET, tekster: tekster.SPLINT, påVidere: () => visOpslag(næsteEfter('splinten')) }); // Curie C6
      const scene = scenemodul.lavFortælling(felt, { rolig: ROLIG, tekster: tekster.FRI, anagram: tekster.ANAGRAM, påIgen: () => { lyd.klik(); startFortælling(); } });
      // Uden for forløbet er opslaget et laboratorium
      queueMicrotask(() => { if (!kørerForløb() && bog?.scene() === scene) scene.fri(); });
      return scene;
    },
  });
  $('opdHyldeSide').hidden = true;
  $('opdBogSide').hidden = false;
  $('opdagelser').classList.add('bog-åben');
  op?.ton();
  $('opdBog').querySelector('.bog-begynd')?.focus({ preventScroll: true });
  if (fortælling) startFortælling();
  return true;
}

// Skrifterne til bøgerne (fonts/KILDER.md): Fell til 1600-tallet og Old Standard (også kursiv) til 1900-tallet, ca. 90 KB
// i alt. Hentes først, når Opdagelserne åbnes (ikke ved start af AtomLab), og med FontFace i stedet for @font-face i
// style.css. Indtil de er hentet, står overskrifterne med Georgia.
const SKRIFTER = [
  ['AtomLab Fell', 'fonts/atomlab-fell.woff2', {}],
  ['AtomLab Old Standard', 'fonts/atomlab-oldstandard.woff2', {}],
  ['AtomLab Old Standard', 'fonts/atomlab-oldstandard-kursiv.woff2', { style: 'italic' }],
];
const hentede = new Set(); // en bogs egne skrifter (stil.skriftfiler) hentes først, når bogen åbnes, og kun én gang
function hentSkrift(liste = SKRIFTER) {
  if (!window.FontFace || !document.fonts) return;
  for (const [navn, fil, valg] of liste) {
    if (hentede.has(fil)) continue;
    hentede.add(fil);
    const f = new FontFace(navn, `url('${fil}') format('woff2')`, { display: 'swap', ...valg });
    document.fonts.add(f);
    f.load().catch(() => {}); // uden skriften bruges Georgia
  }
}

export function lavOpdagelser() {
  if (lavet) return;
  lavet = true;
  hentSkrift();
  lavHylde();
  // "▶ Tur" i toplinjen (E20): åbner bogen og starter fortællingen
  lavTurKnap($('opdagelser'), forløbI('opdagelser'), (fl) => {
    const b = byggede().find((x) => x.forløb === fl.id);
    if (b) åbnBog(b.id, { fortælling: true });
  });
  $('opdHylde').addEventListener('click', (h) => {
    const k = h.target.closest('button[data-bog]');
    if (!k || opslået) return; // to hurtige tryk åbner kun én bog
    lyd.klik();
    const b = bogMed(k.dataset.bog);
    if (b.bygget) åbnBog(b.id, { fra: k });
    else $('opdLinje').textContent = rygLinje(b);
  });
  // Esc går fra bogen til hylden, og piletasterne bladrer. Esc lytter i capture-fasen, så en åben dialog ses, før
  // main.js lukker den.
  addEventListener('keydown', (h) => {
    if (!aktiv || !(bog || opslået) || document.querySelector('.overlag:not(.skjult)')) return;
    if (!bog && h.key !== 'Escape') return; // mens bogen åbner sig, virker kun Esc
    if (kørerForløb() && h.key !== 'Escape') return; // under forløbet bladrer piletasterne ikke
    if (h.key === 'Escape') {
      h.preventDefault();
      h.stopPropagation();
      lyd.klik();
      visHylde();
    } else if ((h.key === 'ArrowRight' || h.key === 'ArrowLeft') && !h.target.closest?.('input, textarea')) {
      const retning = h.key === 'ArrowRight' ? 1 : -1;
      // Regnestykket i Einsteins ligning tager piletasterne først (et trin frem eller tilbage)
      if (bog.scene()?.tast?.(retning, h.target) || bog.bladr(retning)) h.preventDefault();
    }
  }, true);
}

export function startOpdagelser() {
  aktiv = true;
  sætVindue($('opdagelser'));
  verden.styring.autoRotate = !ROLIG; // stjernehimlen drejer langsomt bag hylden
  $('opdLinje').textContent = HYLDE_LINJE;
  visHylde();
  // Et forløb fra "Din fremgang" (åbnForløb i gaa.js): åbn bogen, og start fortællingen
  const vent = tagVentForløb(byggede().map((b) => b.forløb).filter(Boolean));
  const b = vent && byggede().find((x) => x.forløb === vent);
  if (b) åbnBog(b.id, { fortælling: true });
  // En bog fra en knap et andet sted (data-gaa="opdagelser:huygens", fx citatet ved Saturn), evt. med et opslag
  else {
    const v = tagVentBog();
    if (v) visBog(v.id, v.opslag);
  }
}

// Åbner en bygget bog fra en knap (js/gaa.js). Første gang starter fortællingen efter "Begynd" som normalt. Med opslag
// (fx 'energien' fra Stjerneovnen, Einstein E5) åbnes bogen ved det opslag, hvis det findes
export async function visBog(id, opslag) {
  if (!id || !bogMed(id)?.bygget) return;
  if (await åbnBog(id) && opslag) visOpslag(opslag);
}

export function stopOpdagelser() {
  aktiv = false;
  visHylde();
  verden.styring.autoRotate = false;
}

// Introturens dør (js/introtur.js): hylden i 3D fra js/bog/intro-hylde.js, som kun hentes til turen
export function tilIntro() {
  let hylde = null, væk = false;
  const klar = import('./bog/intro-hylde.js').then((m) => { if (væk) return null; hylde = m.lavIntroHylde(); return hylde.klar(); });
  return { egneShadere: true, klar: () => klar, opdater: (dt, t) => hylde?.opdater(dt, t), slut() { væk = true; hylde?.slut(); } };
}
export const introFiler = () => import('./bog/intro-hylde.js').then((m) => m.introFiler());

export function testAdgang() {
  return {
    vist: () => (bog ? { bog: $('opdBog').dataset.bog, nr: bog.nr(), opslag: bog.opslag(), antal: bog.antal() } : null),
    åbn: åbnBog,
    hylden: visHylde,
    bladr: (r) => bog?.bladr(r) ?? false,
    hylde: () => [...document.querySelectorAll('#opdHylde [data-bog]')].map((k) => ({ id: k.dataset.bog, bygget: k.classList.contains('opd-omslag') })),
    fortælling: () => startFortælling(),
    scene: () => bog?.scene()?.test ?? null,
    // Den smarte rullebjælke: de elementer i bogen, der kan rulle nu ({ hvor, ned, op, mere, tommel })
    rulning: () => bog?.rulning() ?? [],
    låst: () => $('opdBog').classList.contains('bog-låst'),
    forløb: forløbTest(),
  };
}

// De fælles navne, som skærmlisten (js/skaerme.js) bruger
export { lavOpdagelser as lav, startOpdagelser as start, stopOpdagelser as stop };
