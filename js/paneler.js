// Vis eller skjul panelerne (jeres ønske, se docs/plan-lag.md), så man kan nyde grafikken:
// - En lille fane på kanten af 3D-billedet (‹ og ›) folder panelet på den side væk, og 3D-billedet fylder pladsen.
//   En foldet fane siger altid, hvad der er bag den ("‹ Om Jupiter"), og er mindst 44 px (P1 i docs/eftersyn-ture-ux.md,
//   22. december 2026). Kun et klik åbner: Musen får den bare til at lyse op.
// - "Kun grafik" (knappen i toplinjen eller tasten G) folder begge paneler væk. Esc eller knappen igen henter dem.
// - Valget huskes for hver skærm (atomlabPaneler), men første gang er panelerne fremme. Undtagen i Solsystemet, hvor højre
//   panel starter foldet (P2, FOLDET_START): Billedet først, og det, man læser, åbner man selv (stilguiden B8).
// - På højkant står panelerne under 3D-billedet. Der bruges fanerne ikke, og "Kun grafik" viser 3D-billedet på hele skærmen.
// - Telefon på højkant med fingre (jeres ønske 19. november 2026): Et swipe ned på panelerne, når de er rullet helt op, er det
//   samme som "Kun grafik". En greb-streg mellem scenen og panelerne (nederst, når de er væk) henter dem igen med et tryk eller
//   et swipe op. Lytterne sidder kun på panelerne og stregen, så det at dreje scenen er urørt.
// Tilbage i 3D-billedet er underteksten, tidsknappen, "Næste skridt" og det, delen selv har lagt i billedet.
// - Laboratorierne (M5 i docs/plan-mindre-paa-skaermen.md, F4, jeres fund 28. november 2026: "højre modul fadet lidt ud"):
//   På en lav skærm på langs (telefon) står højre panel foldet første gang i Værkstedet, Molekyler, Ild og Kvantefysik.
//   Mens en øvelse kører i scenen (øvelse(id, true)), står højre panel tonet ned (60 %), til man rører det, eller øvelsen
//   er færdig, og belønningspillerne venter imens (holdPiller).

import { centrerVindue, ROLIG } from './scene3d.js';
import { lyd } from './lyd.js';
import { holdPiller } from './beskeder.js';
import { introKører } from './introflag.js';

const NØGLE = 'atomlabPaneler';
// De skærme, der har et panel til venstre, 3D-billedet i midten og et panel til højre.
// nede: de paneler, der står under 3D-billedet på telefonen og kan swipes ned.
// navne: det, der står på en foldet fane [venstre, højre]. Solsystemet og Kosmos skifter selv det højre (navngivPanel).
const SIDER = { venstre: '.venstre-panel', højre: '.højre-panel', nede: '.side-panel' };
const SKÆRME = {
  vaerksted: { venstre: '#byggepanel', højre: '#infopanel', nede: '#byggepanel, #minitabelPanel', navne: ['Byg', 'Om atomet'] },
  fusion: { ...SIDER, navne: ['Styr ovnen', 'Om fusionen'] },
  reaktor: { ...SIDER, navne: ['Styr reaktoren', 'Om reaktoren'] },
  volt: { ...SIDER, navne: ['Styr kredsløbet', 'Om kredsløbet'] },
  batteri: { ...SIDER, navne: ['Styr batteriet', 'Om batteriet'] },
  lys: { ...SIDER, navne: ['Vælg lys', 'Om lyset'] },
  strom: { ...SIDER, navne: ['Styr strømmen', 'Om strømmen'] },
  ild: { ...SIDER, navne: ['Styr ilden', 'Om ilden'] },
  liv: { ...SIDER, navne: ['Leg frit', 'Om livet'] },
  begyndelsen: { ...SIDER, navne: ['Leg frit', 'Om begyndelsen'] },
  kvante: { ...SIDER, navne: ['Vælg forsøg', 'Om forsøget'] },
  molekyler: { ...SIDER, navne: ['Byg', 'Om bindingen'] },
  solsystem: { ...SIDER, navne: ['Vælg et sted', 'Om Solsystemet'] },
  kosmos: { ...SIDER, navne: ['Vælg et fænomen', 'Om Kosmos'] },
};
// Samme grænse som i style.css: her står panelerne under 3D-billedet
const STABLET = matchMedia('(max-width: 820px) and (orientation: portrait), (max-width: 820px) and (min-height: 501px)');
// Samme grænse som telefonen i style.css (.panel-greb): her kan panelerne swipes ned
const TELEFON = matchMedia('(max-width: 560px) and (orientation: portrait) and (pointer: coarse)');
// Samme grænse som kolonnen i forløbene (style.css): telefon på langs. Her starter højre panel foldet i laboratorierne (F4)
const LAV = matchMedia('(max-height: 500px) and (orientation: landscape)');
const FOLD_LAVT = new Set(['vaerksted', 'molekyler', 'ild', 'kvante', 'volt', 'batteri', 'lys', 'strom', 'reaktor', 'fusion']);
// Her starter højre panel foldet på alle skærme på langs (P2). Kun Solsystemet, til jeres søn har prøvet det.
const FOLDET_START = new Set(['solsystem']);
const SWIPE = 60; // px lodret, før et swipe tæller
const GLID = 250; // ms, panelerne glider ned
const IKON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M8 5v14M16 5v14"/></svg>';

let tilstand = hent();
let aktiv = null; // den skærm, der vises lige nu
let sidstSwipe = 0; // så trykket efter et swipe på stregen ikke slår tilbage igen
const øvelser = {}; // id → { kører, rørt }: en øvelse i scenen, og om man har rørt højre panel, siden den startede
let pillerHoldt = false;
const faneTekst = {}; // id → { navn, spørgsmål }: det, højre fane siger lige nu (navngivPanel)

function hent() {
  try {
    return JSON.parse(localStorage.getItem(NØGLE)) || {};
  } catch {
    return {};
  }
}

function gem() {
  try {
    localStorage.setItem(NØGLE, JSON.stringify(tilstand));
  } catch {
    // ingen lagring
  }
}

const valg = (id) => (tilstand[id] ??= { venstre: true, højre: true, kunGrafik: false });

// Sætter klasserne på skærmen ud fra valget og layoutet
function vis(id) {
  const skærm = document.getElementById(id);
  const v = valg(id);
  const stablet = STABLET.matches;
  skærm.classList.toggle('kun-grafik', v.kunGrafik);
  skærm.classList.toggle('skjul-venstre', !stablet && !v.kunGrafik && !v.venstre);
  skærm.classList.toggle('skjul-højre', !stablet && !v.kunGrafik && !v.højre);
  for (const side of ['venstre', 'højre']) {
    const fane = skærm.querySelector(`.panel-fane.${side}`);
    const skjult = v.kunGrafik || !v[side];
    fane.hidden = stablet || v.kunGrafik;
    fane.classList.toggle('foldet', skjult);
    // Pilen peger den vej, panelet vil glide
    fane.querySelector('.fane-pil').textContent = (side === 'venstre') === skjult ? '›' : '‹';
    fane.setAttribute('aria-expanded', String(!skjult));
    skrivFane(id, side);
  }
  const greb = skærm.querySelector('.panel-greb');
  const grebTekst = v.kunGrafik ? 'Vis panelerne' : 'Skjul panelerne';
  greb.title = grebTekst;
  greb.setAttribute('aria-label', grebTekst);
  greb.setAttribute('aria-expanded', String(!v.kunGrafik));
  const knap = skærm.querySelector('.knap-kungrafik');
  knap.classList.toggle('valgt', v.kunGrafik);
  knap.setAttribute('aria-pressed', String(v.kunGrafik));
  knap.title = v.kunGrafik ? 'Vis panelerne (G eller Esc)' : 'Kun grafik (G)';
  // 3D-billedet skal centreres i det nye hul, når layoutet har ændret sig
  requestAnimationFrame(() => centrerVindue());
}

// Teksten på fanen: navnet, og til højre i Solsystemet og Kosmos et spørgsmål, man kan få svar på derinde (kun når den er foldet)
function skrivFane(id, side) {
  const fane = document.querySelector(`#${id} .panel-fane.${side}`);
  if (!fane) return;
  const egen = side === 'højre' ? faneTekst[id] : null;
  const navn = egen?.navn ?? SKÆRME[id].navne[side === 'venstre' ? 0 : 1];
  fane.querySelector('strong').textContent = navn;
  fane.querySelector('small').textContent = egen?.spørgsmål ?? '';
  const tekst = fane.classList.contains('foldet') ? `Vis panelet: ${navn}` : `Skjul panelet til ${side}`;
  fane.title = tekst;
  fane.setAttribute('aria-label', tekst);
}

// Skærmen siger, hvad højre panel handler om lige nu (fx "Om Jupiter" og "Hvorfor har Jupiter bånd?")
export function navngivPanel(id, navn, spørgsmål = '') {
  faneTekst[id] = { navn, spørgsmål };
  skrivFane(id, 'højre');
}

export function skiftKunGrafik(id = aktiv, til = null) {
  if (!SKÆRME[id]) return;
  const v = valg(id);
  v.kunGrafik = til ?? !v.kunGrafik;
  // Kommer panelerne tilbage, så kommer begge. Hvor højre panel starter foldet, er det kun fanen, der åbner det.
  if (!v.kunGrafik) {
    v.venstre = true;
    if (!FOLDET_START.has(id)) v.højre = true;
  }
  gem();
  vis(id);
}

export function skiftPanel(id, side) {
  const v = valg(id);
  v[side] = !v[side];
  gem();
  vis(id);
  if (v[side]) document.getElementById(id).dispatchEvent(new CustomEvent('panelåbnet', { detail: side }));
}

// Første gang en øvelse åbner (fx knaldgassen på telefon på langs), står panelet på denne side foldet (F4 i
// docs/plan-mindre-paa-skaermen.md, M2). Fanen ved kanten henter det med ét tryk, og valget huskes som før.
// nøgle: øvelsen, der huskes under først i atomlabPaneler, så det kun sker én gang.
export function foldFørsteGang(id, side, nøgle) {
  if (introKører()) return; // (introturen er ikke "første gang": panelerne ses ikke, og intet gemmes)
  // Starter panelet foldet, og er det åbent nu, har man selv åbnet det
  if (!SKÆRME[id] || (side === 'højre' && FOLDET_START.has(id) && nøgle !== 'start')) return;
  const v = valg(id);
  v.først ??= {};
  if (v.først[nøgle]) return;
  v.først[nøgle] = true;
  v[side] = false;
  gem();
  if (aktiv === id) vis(id);
}

// Laboratorierne på en lav skærm på langs: højre panel foldet første gang (F4). Valget huskes bagefter som før.
function foldLavt(id) {
  if (LAV.matches && FOLD_LAVT.has(id)) foldFørsteGang(id, 'højre', 'lab');
}

// En øvelse kører i scenen (fx en kerne, der henfalder, eller elektroner, der flyver): Højre panel tones ned (F4), til man
// rører det, eller øvelsen er færdig, og belønningerne venter (F5). Kaldes gerne hvert billede: Kun et skift gør noget.
export function øvelse(id, kører) {
  if (!SKÆRME[id]) return;
  const ø = (øvelser[id] ??= { kører: false, rørt: false });
  kører = Boolean(kører);
  if (ø.kører === kører) return;
  ø.kører = kører;
  ø.rørt = false;
  tonHøjre(id);
  const holdt = Object.values(øvelser).some((x) => x.kører);
  if (holdt !== pillerHoldt) {
    pillerHoldt = holdt;
    holdPiller(holdt);
  }
}

function tonHøjre(id) {
  const ø = øvelser[id];
  document.getElementById(id).classList.toggle('højre-tonet', Boolean(ø?.kører && !ø.rørt));
}

// Panelerne glider ned (0,25 s) og forsvinder, eller de kommer op igen. Med "reducer bevægelse" sker det med det samme.
function glid(id, ned) {
  const skærm = document.getElementById(id);
  if (valg(id).kunGrafik === ned) return;
  if (ROLIG) return skiftKunGrafik(id, ned);
  if (!ned) {
    skiftKunGrafik(id, false);
    skærm.classList.add('paneler-ind');
    setTimeout(() => skærm.classList.remove('paneler-ind'), GLID + 50);
    return;
  }
  skærm.classList.add('paneler-ud');
  setTimeout(() => {
    skærm.classList.remove('paneler-ud');
    skiftKunGrafik(id, true);
  }, GLID);
}

// Er noget mellem fingeren og skærmen rullet ned, så ruller et swipe ned bare op igen som før
function rulletNed(el, skærm) {
  for (let e = el; e && e !== skærm.parentElement; e = e.parentElement) if (e.scrollTop > 0) return true;
  return false;
}

// Swipe ned på panelerne (eller stregen) skjuler dem, swipe op på stregen henter dem. Passive lyttere, så rulning er urørt.
function lavSwipe(id, skærm, greb) {
  let start = null;
  skærm.addEventListener('touchstart', (h) => {
    start = null;
    if (!TELEFON.matches || h.touches.length !== 1 || skærm.classList.contains('i-forløb')) return;
    const mål = h.target;
    const påGreb = greb.contains(mål);
    if (!påGreb && (valg(id).kunGrafik || !mål.closest?.(SKÆRME[id].nede))) return;
    if (mål.closest?.('input, select, textarea, [data-ingen-stryg]')) return;
    if (!påGreb && rulletNed(mål, skærm)) return;
    start = { x: h.touches[0].clientX, y: h.touches[0].clientY, påGreb };
  }, { passive: true });
  skærm.addEventListener('touchend', (h) => {
    const s = start;
    start = null;
    if (!s || !h.changedTouches.length) return;
    const dx = h.changedTouches[0].clientX - s.x;
    const dy = h.changedTouches[0].clientY - s.y;
    if (Math.abs(dy) < SWIPE || Math.abs(dy) < 2 * Math.abs(dx)) return;
    const ned = dy > 0;
    // Op på et panel er almindelig rulning
    if ((!ned && !s.påGreb) || valg(id).kunGrafik === ned) return;
    sidstSwipe = performance.now();
    lyd.klik();
    glid(id, ned);
  }, { passive: true });
  skærm.addEventListener('touchcancel', () => { start = null; }, { passive: true });
}

export function lavPaneler() {
  for (const id of Object.keys(SKÆRME)) {
    const skærm = document.getElementById(id);
    const vindue = skærm.querySelector('.vindue');
    for (const side of ['venstre', 'højre']) {
      const fane = document.createElement('button');
      fane.className = `panel-fane ${side}`;
      fane.innerHTML = '<span class="fane-pil" aria-hidden="true"></span><span class="fane-tekst"><strong></strong><small></small></span>';
      fane.addEventListener('click', () => {
        lyd.klik();
        skiftPanel(id, side);
      });
      vindue.append(fane);
    }
    // Greb-stregen: en stribe mellem 3D-billedet og panelerne (kun på telefonen, se style.css)
    const greb = document.createElement('button');
    greb.className = 'panel-greb';
    greb.innerHTML = '<span aria-hidden="true"></span>';
    greb.addEventListener('click', () => {
      if (performance.now() - sidstSwipe < 500) return;
      lyd.klik();
      glid(id, !valg(id).kunGrafik);
    });
    vindue.after(greb);
    lavSwipe(id, skærm, greb);
    // Et tryk eller fokus i højre panel under en øvelse: det står helt frem igen (F4)
    for (const type of ['pointerdown', 'focusin']) {
      skærm.addEventListener(type, (h) => {
        const ø = øvelser[id];
        if (!ø?.kører || ø.rørt || !h.target.closest?.(SKÆRME[id].højre)) return;
        ø.rørt = true;
        tonHøjre(id);
      });
    }
    const knap = document.createElement('button');
    knap.className = 'knap lille ikon knap-kungrafik';
    knap.innerHTML = IKON;
    knap.addEventListener('click', () => {
      lyd.klik();
      skiftKunGrafik(id);
    });
    const fuld = skærm.querySelector('.topknapper .knap-fuldskaerm');
    fuld.before(knap);
  }
  // G slår "Kun grafik" til og fra, og Esc henter panelerne tilbage (men ikke, mens man skriver noget)
  addEventListener('keydown', (h) => {
    // (på Kosmos' forside er der ingen paneler at skjule)
    if (!aktiv || introKører() || document.getElementById(aktiv).classList.contains('kun-forside') || h.ctrlKey || h.metaKey || h.altKey || h.target.closest?.('input, textarea, select')) return;
    if (document.querySelector('.overlag:not(.skjult)')) return;
    if (h.key === 'g' || h.key === 'G') skiftKunGrafik(aktiv);
    else if (h.key === 'Escape' && valg(aktiv).kunGrafik) skiftKunGrafik(aktiv, false);
  }, true);
  STABLET.addEventListener('change', () => aktiv && vis(aktiv));
  // Drejer man telefonen på langs første gang i et laboratorium, folder højre panel også
  LAV.addEventListener('change', () => aktiv && foldLavt(aktiv));
}

// Kaldes ved hvert skærmskift (main.js)
export function startPaneler(id) {
  // En øvelse, der kørte på den skærm, man forlod, er slut (så pillerne ikke venter for evigt)
  for (const andet of Object.keys(øvelser)) if (andet !== id) øvelse(andet, false);
  aktiv = SKÆRME[id] ? id : null;
  if (!aktiv) return;
  foldLavt(aktiv);
  if (FOLDET_START.has(aktiv)) foldFørsteGang(aktiv, 'højre', 'start');
  vis(aktiv);
}

// Kun til automatiske tests
export function testAdgang() {
  return {
    valg: (id) => ({ ...valg(id) }),
    skiftKunGrafik: (id, til) => skiftKunGrafik(id, til),
    skiftPanel: (id, side) => skiftPanel(id, side),
    fane: (id, side) => document.querySelector(`#${id} .panel-fane.${side} .fane-tekst`).innerText.trim(),
    telefon: () => TELEFON.matches,
    tonet: (id) => document.getElementById(id).classList.contains('højre-tonet'),
    øvelse: (id) => Boolean(øvelser[id]?.kører),
  };
}
