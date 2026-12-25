// Gåderne (#gaader, docs/plan-gaader.md og plan-gaader-3d.md): det, videnskaben ikke ved endnu, i Biblioteket.
// Først skinnen med gåderne (G4b, js/gaader/skinne.js, hentet med import()), så ét kort ad gangen: tre trin (ét fortæller,
// ét er gættet "Målt eller gæt?", og ét har måder, man trykker på én efter én) og bagefter "Det så du". "Næste ›" står der altid:
// Første tryk viser svaret og scenens svar, næste tryk går videre (færre gæt, 22. december 2026).
// Et kort har en scene i 3D bag sig (G4a): js/gaader/scene.js hentes med import() første gang og får trinet med
// scene.vis(id, trin, valgt). Panelet står til højre eller forneden (klassen paa-kort på #gaader).
// Teksterne står i js/data/gaader.js. Gættets knapper og prikkerne har samme udseende som forløbene (js/forloeb.js),
// "Vil du vide mere?" og "Ærligt talt" er de fælles foldebokse (js/lag.js), "Se det selv" er en data-gaa-knap (js/gaa.js), og et trin
// med hvorfor får det fælles "Hvorfor?"-kort under Så (fx "Hvornår er noget opdaget?", Gåderne G3).

import { gådeMed, bygget, påSkinnen, SKINNE_ÆRLIGT, skalaOrd, førsteLinje, FØRSTE_GÅDE, MÅDER_LINJE, svarUdenGæt } from './data/gaader.js';
import { HVORFOR } from './data/hvorfor.js';
import { sætVindue, verden, ROLIG } from './scene3d.js';
import { lyd } from './lyd.js';
import { lavLagBokse } from './lag.js';
import { tagVentGåde } from './gaa.js';
import { udglat, prøver } from './gaader/kanter.js';
import { visSti } from './sti.js';
import { introKører } from './introflag.js';

const NØGLE = 'atomlabGaader'; // { id: tidspunkt } for de kort, man har gjort færdige
const NØGLE_SKINNE = 'atomlabGaaderSkinne'; // '1', når man har set lysene på skinnen tænde (første gang er forbi)
const $ = (id) => document.getElementById(id);

let lavet = false;
let gåde = null; // kortet, der vises (eller null i oversigten)
let trin = 0; // 0-2 er trinene, 3 er "Det så du"
const UDEN = -1; // svaret er vist med "Næste ›", uden at man har gættet
let valgt = null; // null, før svaret er vist, ellers nummeret på gættet (eller UDEN). Scenerne spørger kun om null.
let måden = null; // trin 3: den måde, hvis tekst står fremme (til svaret vises med "Næste ›")
let prøvede = new Set(); // de måder i trin 3, man har trykket på
let aktiv = false;
let scene = null; // js/gaader/scene.js, når den er hentet
let sceneLøfte = null;
const hentScene = () => (sceneLøfte ??= import('./gaader/scene.js').then((m) => (scene = m)));
let skinne = null; // js/gaader/skinne.js, når den er hentet
let skinneLøfte = null;
const hentSkinne = () => (skinneLøfte ??= import('./gaader/skinne.js').then((m) => (skinne = m)));
let visNr = 0; // den nyeste visning af skinnen (går man ud og ind, mens den hentes, må kun den nyeste vise den)
let ventInd = false; // der er trykket på "Flyv ind", før skinnen var hentet: flyv ind, så snart den er klar
let fokusId = null; // gåden i fokus på skinnen (bliver, når man går ind i et kort og ud igen, også via "Se det selv")

// Scenen følger kortet: samme gåde og samme trin. Hentes den stadig, får den trinet, når den er klar.
function følgScene() {
  if (!aktiv || !gåde) return;
  const id = gåde.id;
  if (scene) scene.vis(id, trin, valgt);
  else hentScene().then(() => { if (aktiv && gåde?.id === id) scene.vis(id, trin, valgt); });
}

// Skinnen fylder skærmen (panelet er skjult), og et kort har panelet ved siden af scenen
function sætLayout(påKort) {
  const s = $('gaader');
  s.classList.toggle('paa-kort', påKort);
  if (!påKort) s.classList.remove('gaetter');
  $('gaaderFokus').hidden = påKort;
  if (påKort) $('gaaderFørste').hidden = true;
  sætVindue($('gaaderVindue'));
}

function hentFærdige() {
  try {
    const d = JSON.parse(localStorage.getItem(NØGLE));
    return d && typeof d === 'object' ? d : {};
  } catch {
    return {};
  }
}

function gemFærdig(id) {
  const d = hentFærdige();
  if (d[id]) return;
  d[id] = Date.now();
  try { localStorage.setItem(NØGLE, JSON.stringify(d)); } catch { /* ingen lagring */ }
}

// Første gang: Man står foran det første kort, til man har fløjet ud af et kort én gang (eller har gjort et færdigt)
function førsteGang() {
  try {
    if (localStorage.getItem(NØGLE_SKINNE)) return false;
  } catch { /* ingen lagring */ }
  return !Object.keys(hentFærdige()).length;
}
function førsteGangForbi() {
  try { localStorage.setItem(NØGLE_SKINNE, '1'); } catch { /* ingen lagring */ }
}

// Panelet toner ud forneden, når der er mere at rulle til (klassen mere, som panelerne i js/main.js). Det gøres her,
// fordi indholdet skifter uden at panelet skifter størrelse.
const tjekRulning = () => {
  const p = $('gaaderPanel');
  p.classList.toggle('mere', p.scrollHeight - p.scrollTop - p.clientHeight > 8);
};
const tjekSnart = () => requestAnimationFrame(tjekRulning);

const tegn = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---------- Skinnen ----------
// Gåderne står langs en sti fra det mindste til det største med én i fokus. Teksten og knapperne under lyset står her.
// valg (til skinne.vis): ud (fra et kort: kameraet trækker sig ud af lyset) og videre (1: "Næste gåde ›").
let første = false; // første gang: kun det første lys, tæt foran
let linjeTekst = ''; // linjen over knappen ("Videnskaben er ikke færdig …" og "Der er flere.")
function visOversigt(valg = {}) {
  const fraKort = Boolean(gåde);
  gåde = null;
  visSti('gaader');
  sætLayout(false);
  scene?.skjul();
  const række = påSkinnen();
  første = førsteGang();
  // Ud af et kort første gang: lysene tændes ("Der er flere."), og første gang er forbi
  const tænd = fraKort && Boolean(valg.ud) && første;
  if (tænd) {
    førsteGangForbi();
    første = false;
  }
  // Første gang står man foran Antistof (efter navnet, så en ny, mindre gåde ikke bliver den første)
  if (første) fokusId = (række.find((g) => g.id === FØRSTE_GÅDE) ?? række[0])?.id ?? null;
  else if (!række.some((g) => g.id === fokusId)) {
    // En ukendt gåde: den første, man ikke har gjort færdig
    const færdige = hentFærdige();
    fokusId = (række.find((g) => !færdige[g.id]) ?? række[0])?.id ?? null;
  }
  linjeTekst = første ? førsteLinje(række.length) : tænd ? 'Der er flere.' : '';
  const id = fokusId;
  const vis = () => {
    skinne.vis(påSkinnen(), fokusId, hentFærdige(), { fokus: visFokus, vælg: flyvInd, første, ud: Boolean(valg.ud), tænd, videre: valg.videre ?? 0 });
    if (ventInd) flyvInd(fokusId);
    ventInd = false;
  };
  const nr = ++visNr;
  ventInd = false;
  if (!skinne) visFokus(id); // spørgsmålet står på knappen med det samme, også mens skinnen hentes
  if (skinne) vis();
  else hentSkinne().then(() => { if (nr === visNr && aktiv && !gåde && fokusId === id) vis(); });
}

// Gåden i fokus: spørgsmålet og linjen på knappen "Flyv ind", og pilene er grå i enderne. Første gang er der kun knappen.
function visFokus(id) {
  if (id !== fokusId && linjeTekst === 'Der er flere.') linjeTekst = ''; // linjen går væk, når man flytter sig
  fokusId = id;
  const g = gådeMed(id);
  if (!g) return;
  $('gaaderFokusSpm').textContent = g.spørgsmål;
  $('gaaderFokusSkala').textContent = skalaOrd(g.størrelse);
  $('gaaderFokusLinje').textContent = hentFærdige()[id] ? `✓ ${g.linje}` : g.linje;
  $('gaaderInd').dataset.gaade = id;
  const l = $('gaaderFørste');
  l.textContent = linjeTekst;
  l.hidden = !linjeTekst;
  const { første: ved1, sidste } = skinne?.ender() ?? { første: true, sidste: true }; // (pilene er grå, til skinnen er hentet)
  for (const [b, grå] of [[$('gaaderFokus').querySelector('[data-skinne="-1"]'), ved1], [$('gaaderFokus').querySelector('[data-skinne="1"]'), sidste]]) {
    b.disabled = grå;
    b.hidden = første;
  }
}

// Ind i en gåde: kameraet flyver ind i lyset (et tryk springer over), og så vises kortet
function flyvInd(id) {
  if (!aktiv || gåde || !skinne) return;
  if (skinne.flyvInd(() => { if (aktiv && !gåde) visGåde(id); })) {
    lyd.klik();
    hentScene().then((m) => m.forbered(id)); // (scenens fil hentes under flyvningen)
  }
}

// Fra et kort tilbage til skinnen ("Gåderne" i stien, Esc og "Alle gåder" under "Det så du")
function tilSkinnen(valg = {}) {
  if (!gåde) return;
  visOversigt({ ud: true, ...valg });
}

// ---------- Et kort ----------
// Viser en gåde (fra oversigten, fra en knap data-gaa="gaader:id" eller fra testen). En ukendt eller ikke bygget gåde
// giver oversigten.
export function visGåde(id) {
  const g = gådeMed(id);
  if (!bygget(g)) { visOversigt(); return; }
  gåde = g;
  fokusId = g.id;
  // Stien i toplinjen (js/sti.js): "Gåderne › Antistof", og "Gåderne" går til skinnen (kortets egen "‹ Alle gåder" er
  // væk, A2 12. december 2026)
  visSti('gaader', [{ tekst: g.navn, titel: g.spørgsmål }], { op: () => { lyd.klik(); tilSkinnen(); }, opTitel: 'Alle gåder' });
  skinne?.skjul();
  tilTrin(0);
  sætLayout(true);
  const kort = $('gaadeKort');
  kort.hidden = false;
  kort.innerHTML = `
    <h3 class="gaade-spørgsmål">${tegn(g.spørgsmål)}</h3>
    <p class="gaade-dato">${tegn(g.dato)}</p>
    ${g.løst ? `<p class="gaade-løst">Løst! (${tegn(g.løst)})</p>` : ''}
    ${g.nyt ? `<p class="gaade-nyt"><b>Nyt siden sidst (${tegn(g.nyt.dato)}):</b> ${tegn(g.nyt.tekst)}</p>` : ''}
    <div class="gaade-trin" id="gaadeTrin" aria-live="polite"></div>
    <div class="gaade-lag">
      ${g.nørd ? `<details class="lag-boks lag-mere" data-lag="gaade-nørd"><summary><strong>Vil du vide mere?</strong></summary>${g.nørd}</details>` : ''}
      ${g.ærligt ? `<details class="lag-boks ærligt" data-lag="gaade-ærligt"><summary><strong>Ærligt talt</strong><span class="lag-kort">Hvad kortet forenkler</span></summary>${g.ærligt}${g.scene?.ærligt ?? ''}<p>${tegn(SKINNE_ÆRLIGT)}</p></details>` : ''}
    </div>`;
  lavLagBokse(kort);
  visTrin();
  $('gaaderPanel').scrollTop = 0;
}

function prikker() {
  return `<span class="fl-prikker" aria-hidden="true">${gåde.trin.map((_, i) => `<i class="${i < trin ? 'ja' : i === trin ? 'nu' : ''}"></i>`).join('')}</span>`;
}

function tilTrin(n) {
  trin = n;
  valgt = null;
  måden = null;
  prøvede = new Set();
}

// Knapperne i trinet: gættets svar (låst, når svaret er vist) eller måderne (kan trykkes igen og igen)
function valgKnapper(t) {
  if (t.gæt) {
    const vis = valgt === UDEN ? t.gæt.rigtigt : valgt;
    return `<div class="fl-række gaade-gæt">${t.gæt.valg.map((v, i) => `<button class="fl-gæt${i === vis ? ' valgt' : ''}" data-gaet="${i}"${valgt !== null ? ' disabled' : ''}>${tegn(v.tekst)}</button>`).join('')}</div>`;
  }
  if (t.måder) return `<div class="fl-række gaade-måder">${t.måder.map((v, i) => `<button class="gaade-måde${prøvede.has(i) ? ' prøvet' : ''}" data-maade="${i}" aria-pressed="${i === måden}">${tegn(v.tekst)}</button>`).join('')}</div>`;
  return '';
}

// Den gule linje: svaret i trin 1, svaret på gættet (begge over Så) eller det, måden i trin 3 kan
function svarTekst(t) {
  if (måden !== null) return t.måder[måden].efter;
  if (valgt === null) return '';
  if (t.gæt) return valgt === UDEN ? svarUdenGæt(t.gæt) : t.gæt.valg[valgt].efter;
  return t.svar ?? '';
}

function visTrin() {
  tjekSnart();
  $('gaader').classList.toggle('gaetter', trin < gåde.trin.length && valgt === null);
  følgScene();
  const boks = $('gaadeTrin');
  const ord = `data-ord-kun="${gåde.ord.join(' ')}"`;
  if (trin >= gåde.trin.length) {
    // "Det så du": kernen og højst tre veje
    gemFærdig(gåde.id);
    // Den næste gåde på skinnen (den næste større)
    const række = påSkinnen();
    const næste = række[række.indexOf(gåde) + 1];
    boks.innerHTML = `
      <div class="gaade-hoved">${prikker()}<span class="gaade-overskrift">Det så du</span></div>
      <p class="fl-tekst fl-så" ${ord}>${tegn(gåde.slut)}</p>
      <div class="fl-række gaade-veje">
        <button class="fl-vej primær" data-gaa="${gåde.seDet[0]}">${tegn(gåde.seDet[1])} ›</button>
        ${næste ? `<button class="fl-vej" data-naeste-gaade>Næste gåde ›</button>` : ''}
        <button class="fl-vej" data-alle>Alle gåder</button>
      </div>
      <div class="fl-række"><span class="fl-nav"><button class="fl-tilbage" data-tilbage aria-label="Et trin tilbage">‹</button></span></div>`;
    return;
  }
  const t = gåde.trin[trin];
  const efter = svarTekst(t);
  const svar = valgt === null ? '' : `
      <p class="fl-tekst fl-så" ${ord}>${tegn(t.så)}</p>
      ${t.hvorfor ? `<p class="hvorfor-linje"><button class="hvorfor" data-hvorfor="${t.hvorfor}">${tegn(HVORFOR[t.hvorfor].spørgsmål)}</button></p>` : ''}`;
  // Indledningen (om): hvad emnet er, og hvorfor det er spændende, i trin 1, til svaret vises (jeres pc-prøve 4. december
  // 2026, stilguiden B20). I trinets boks, så den også står på højkant, hvor resten af kortet er skjult så længe.
  const om = trin === 0 && valgt === null && gåde.om ? `<p class="fl-tekst gaade-om" ${ord}>${tegn(gåde.om)}</p>` : '';
  boks.innerHTML = `
    <div class="gaade-hoved">${prikker()}<span class="gaade-overskrift">${trin + 1}. ${tegn(t.overskrift)}</span></div>
    ${om}
    <p class="fl-tekst gaade-spørg" ${ord}>${tegn(t.fortæl ?? t.spørg)}${t.måder ? ` ${tegn(MÅDER_LINJE)}` : ''}${t.gør && valgt === null ? ` ${tegn(t.gør)}` : ''}</p>
    ${valgKnapper(t)}
    ${efter ? `<p class="fl-tekst gaade-efter" ${ord}>${tegn(efter)}</p>` : ''}
    ${svar}
    <div class="fl-række"><span class="fl-nav">
      ${trin > 0 ? '<button class="fl-tilbage" data-tilbage aria-label="Et trin tilbage">‹</button>' : ''}
      <button class="fl-næste" data-naeste>${valgt === null || trin < gåde.trin.length - 1 ? 'Næste ›' : 'Færdig ›'}</button>
    </span></div>`;
}

function gæt(i) {
  if (!gåde || valgt !== null || !gåde.trin[trin]?.gæt?.valg[i]) return;
  visSvar(i);
}

// Trin 3: en måde. Man kan trykke på dem én efter én, og kun teksten skifter. Så kommer først med "Næste ›", ellers er der
// ikke plads til begge dele på telefonen. Er Så vist, går den væk igen, til man trykker "Næste ›".
function måde(i) {
  if (!gåde || !gåde.trin[trin]?.måder?.[i]) return;
  const panel = $('gaaderPanel');
  const top = panel.scrollTop;
  valgt = null;
  måden = i;
  prøvede.add(i);
  visTrin();
  // Panelet bliver, hvor det er (knapperne må ikke flytte sig under fingeren), og kun teksten og "Næste ›" rulles frem, hvis de er skjult
  panel.scrollTop = top;
  $('gaadeTrin').querySelector(`[data-maade="${i}"]`).focus({ preventScroll: true });
  $('gaadeTrin').querySelector('.fl-næste').scrollIntoView({ block: 'nearest', behavior: ROLIG ? 'auto' : 'smooth' });
}

function visSvar(i) {
  valgt = i;
  måden = null;
  visTrin();
  // Det nye svar kan ligge under kanten på en lille skærm
  $('gaadeTrin').querySelector('.fl-næste')?.scrollIntoView({ block: 'nearest', behavior: ROLIG ? 'auto' : 'smooth' });
}

function næste() {
  if (!gåde || trin >= gåde.trin.length) return;
  if (valgt === null) { visSvar(UDEN); return; } // første tryk viser svaret, næste går videre
  tilTrin(trin + 1);
  visTrin();
  $('gaadeTrin').scrollIntoView({ block: 'nearest' });
}

function tilbage() {
  if (!gåde || trin === 0) return;
  tilTrin(trin - 1);
  visTrin();
}

export function lavGåder() {
  if (lavet) return;
  lavet = true;
  const panel = $('gaaderPanel');
  panel.addEventListener('scroll', tjekRulning, { passive: true });
  new ResizeObserver(tjekSnart).observe(panel);
  panel.addEventListener('toggle', tjekSnart, true); // en foldeboks, der foldes ud
  // Skinnen: pilene "‹" og "›" (mindre og større) og gåden i fokus
  $('gaaderFokus').addEventListener('click', (h) => {
    const b = h.target.closest('button');
    if (!b || b.disabled) return;
    if (!skinne) { // trykket bliver husket, så det ikke går tabt på et langsomt net eller en langsom tablet
      ventInd = b.hasAttribute('data-ind');
      return;
    }
    if (b.dataset.skinne) { lyd.klik(); skinne.flyt(Number(b.dataset.skinne)); }
    else if (b.hasAttribute('data-ind')) flyvInd(b.dataset.gaade);
  });
  // Esc går fra et kort til skinnen. Lytter i capture-fasen, så en åben dialog ses, før main.js lukker den
  // ("Hvorfor?"-kortet og ordforklaringerne stopper selv Esc, når de lukkes). Er fotoet åbent i stor størrelse
  // (js/gaader/storfoto.js), lukker Esc kun det.
  addEventListener('keydown', (h) => {
    if (h.key !== 'Escape' || !aktiv || !gåde || document.querySelector('.overlag:not(.skjult), #gaader .gaade-storfoto')) return;
    h.preventDefault();
    h.stopPropagation(); // ellers springer skinnen straks flyvningen ud over (Esc springer en flyvning over)
    lyd.klik();
    tilSkinnen();
  }, true);
  panel.addEventListener('click', (h) => {
    const b = h.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.gaa || b.dataset.hvorfor) return; // "Se det selv" klares af js/gaa.js og "Hvorfor?" af js/lag.js
    lyd.klik();
    if (b.hasAttribute('data-naeste-gaade')) tilSkinnen({ videre: 1 });
    else if (b.hasAttribute('data-alle')) tilSkinnen();
    else if (b.dataset.gaet) gæt(Number(b.dataset.gaet));
    else if (b.dataset.maade) måde(Number(b.dataset.maade));
    else if (b.hasAttribute('data-naeste')) næste();
    else if (b.hasAttribute('data-tilbage')) tilbage();
  });
}

export function startGåder() {
  aktiv = true;
  udglat(true);
  if (introKører()) return; // (tilIntro nederst stiller selv skinnen op)
  const id = tagVentGåde();
  if (id) visGåde(id);
  else visOversigt();
}

export function stopGåder() {
  aktiv = false;
  udglat(false);
  scene?.stop();
  skinne?.fjern();
  verden.styring.autoRotate = false;
  $('gaader').classList.remove('paa-kort', 'gaetter');
}

// ---------- Introturens dør (js/introtur.js, docs/kode/introtur.md) ----------
// Skinnen med alle lysene tændt og et kamera, der følger rejse (js/gaader/skinne.js, film). Uden skinnens knapper og navne
export function tilIntro({ rejse }) {
  sætLayout(false);
  return {
    egneShadere: true,
    klar: () => hentSkinne().then(() => (aktiv && introKører() ? skinne.visFilm(påSkinnen(), rejse) : null)),
    opdater(dt, t) { skinne?.filmSted(ROLIG ? rejse.at(-1).t * 0.6 : t); },
  };
}

export function testAdgang() {
  return {
    vist: () => (gåde ? { id: gåde.id, trin, valgt, måde: måden } : null),
    visGåde,
    gæt,
    måde,
    næste,
    tilbage,
    færdige: () => Object.keys(hentFærdige()),
    scene: () => scene?.testAdgang() ?? null,
    skinne: () => skinne?.testAdgang() ?? null,
    prøver, // kantudglatningen: prøver pr. pixel i komponistens lag (0 uden for Gåderne og i testene med hurtig tegning)
    alle: tilSkinnen,
  };
}

// De fælles navne, som skærmlisten (js/skaerme.js) bruger
export { lavGåder as lav, startGåder as start, stopGåder as stop };
