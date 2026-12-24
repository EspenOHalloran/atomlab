// Beskeder. Hver slags har sin faste plads, så de ikke dækker det, man skal se på:
// - Undertekster nederst i 3D-billedet fortæller, hvad der sker lige nu (fortælleren, stilguiden A1). Der er kun én
//   ad gangen. Lange tekster bliver skåret af, og så kan man trykke "Mere". Reglerne står ved visUndertekst.
// - Belønninger (opgave klaret, nyt grundstof) er små piller øverst til højre i 3D-billedet.
//   Tryk på en pille for at læse mere.
// - Store advarsler (fast: true) bliver stående, til man lukker dem.
// - Næsten alt gemmes i loggen (🔔), så man kan læse det igen.
//
// visBesked({ titel, tekst, type, varighed, forsinkelse, fast, trin, vedTrin, log, hvorfor })
//   type: 'info', 'reaktion', 'henfald', 'advarsel', 'fase' (undertekster) eller 'klaret', 'opdaget' (piller)
//   varighed: mindste tid i ms (ellers STÅ_TID). 0 = bliv stående, til noget nyt kommer.
//   højst: står kun så mange ms (fx beskeden i en bog efter "Udforsk selv", der ellers dækker laboratoriets knap, B21).
//   forsinkelse: vent så mange ms, før beskeden vises (så man når at se det, der sker).
//   trin: [nr, ialt] viser små prikker, fx ved faserne i Kosmos. vedTrin(nr): et tryk på en prik går til trin nr.
//   log: false = gem ikke beskeden i loggen.
//   hvorfor: et id i data/hvorfor.js eller { spørgsmål, svar }. Så slutter underteksten med "Hvorfor?",
//   som åbner forklaringen (underteksten selv er kort, se docs/plan-lag.md).
//   iTur: true = vises også under en tur, false = aldrig under en tur (ellers afgør visUndertekst det).
//   skift: true = noget nyt begynder (fx en ny måne): teksten vises med det samme, og det, der venter, glemmes.

import { lyd } from './lyd.js';
import { visHvorfor, lukHvorfor, vistHvorfor } from './lag.js';
import { introKører } from './introflag.js';

const LOG_NØGLE = 'atomlabLog';
const LOG_MAKS = 40;
const MAKS_PILLER = 2;
const PILLE_TID = 4500;
const ÅBEN_TID = 30000; // en pille, man har åbnet, står længere
const IKONER = { info: '💬', reaktion: '✨', henfald: '☢', advarsel: '⚠', fase: '🌌', klaret: '★', opdaget: '🔬' };

let log = { sidstSet: 0, beskeder: [] };
let undertekst = null; // den undertekst, der vises nu: { el, b, timer }
let venter = null; // en undertekst, der venter på, at en stor advarsel bliver lukket
let fuldTekst = false; // har man trykket "Mere", vises hele teksten også i de næste undertekster
// Fortælleren (jeres valg 4. december 2026, forslag A efter pc-prøven, hvor teksten nederst var lille og nåede at
// skifte flere gange, før man så den). Se visUndertekst.
const STÅ_TID = 30000; // en undertekst står, til noget nyt kommer, eller man lukker den, dog højst 30 s
const HISTORIK_MAKS = 5; // "‹" henter de seneste 5 tekster på skærmen frem igen
const KØ_MAKS = 2; // højst 2 tekster venter. Kommer der flere, springes de ældste over (de står i loggen)
const SVAR_TID = 1500; // en tekst inden for 1,5 s efter et tryk er et svar på det, man lige gjorde
const TEST = Boolean(globalThis.atomlabTestHurtig);
let køITest = false; // med ?test er køen slået fra (testene venter ikke på læsetid), medmindre testen slår den til
const historik = []; // de seneste tekster på denne skærm (ikke trin og faste advarsler)
let bladret = 0; // hvor mange tekster man har bladret tilbage (0 = den nyeste)
const ventende = []; // tekster, der venter på, at den forrige har stået længe nok til at blive læst
let køTimer = null;
let sidsteHandling = -1e9; // tidspunktet for det sidste tryk eller den sidste tast (performance.now())
const piller = []; // { el, timer }
const kø = []; // piller, der venter på plads
const forsinkede = new Set();
let holdPillerne = false; // mens guiden kører, venter belønningerne
let dæmpPillerne = false; // mens et forløb kører, vises belønningerne slet ikke (de står kun i loggen)
let pillerFrosset = false; // kun i tests: pillerne står, til testen selv lader tiden løbe ud

function $(id) {
  return document.getElementById(id);
}

export function lavBeskeder() {
  // Fortælleren skal vide, om en tekst er et svar på det, man lige gjorde (se iTur i visUndertekst)
  for (const h of ['pointerdown', 'keydown']) addEventListener(h, () => { sidsteHandling = performance.now(); }, true);
  try {
    const gemt = JSON.parse(localStorage.getItem(LOG_NØGLE));
    if (gemt && Array.isArray(gemt.beskeder)) log = gemt;
  } catch {
    // ingen lagring
  }
  for (const v of document.querySelectorAll('.vindue[data-log]')) lag(v);
  opdaterKlokker();
  const dialog = $('beskedLog');
  dialog.addEventListener('click', (h) => {
    if (h.target === dialog || h.target.closest('[data-luk]')) dialog.classList.add('skjult');
  });
  $('logRyd').addEventListener('click', () => {
    lyd.klik();
    log.beskeder = [];
    gemLog();
    visLog();
    opdaterKlokker();
  });
}

export function visBesked(besked) {
  if (introKører()) return; // (introturen har sine egne tekster)
  const b = { titel: '', tekst: '', type: 'info', ...besked };
  if (b.forsinkelse > 0) {
    const id = setTimeout(() => {
      forsinkede.delete(id);
      visBesked({ ...b, forsinkelse: 0 });
    }, b.forsinkelse);
    forsinkede.add(id);
    return;
  }
  // Loggen får hele forklaringen med
  if (b.hvorfor && typeof b.hvorfor === 'object') b.logTekst ??= `${b.tekst} ${b.hvorfor.svar}`;
  if (b.log !== false) gemILog(b);
  if (b.type === 'klaret' || b.type === 'opdaget') {
    if (!dæmpPillerne) visPille(b);
  } else visUndertekst(b);
}

// Skjuler underteksten (fx når en fase i Kosmos er slut). Med en type skjules den kun, hvis den er af den type.
export function skjulUndertekst(type = null) {
  if (undertekst && (!type || undertekst.b.type === type)) fjernUndertekst();
}

// Guiden beder pillerne vente, så der ikke sker for meget på én gang. Bagefter kommer de.
export function holdPiller(til) {
  holdPillerne = til;
  if (!til && kø.length && !piller.length) visPille(kø.shift()); // resten kommer én ad gangen, når pillerne forsvinder
}

// Et forløb (js/forloeb.js) har sin egen linje. Imens vises belønningspillerne ikke, men de gemmes i loggen.
export function dæmpPiller(til) {
  dæmpPillerne = til;
}

// Fjerner alle beskeder med det samme (når man skifter skærm)
export function rydBeskeder() {
  for (const id of forsinkede) clearTimeout(id);
  forsinkede.clear();
  venter = null;
  kø.length = 0;
  ventende.length = 0;
  clearTimeout(køTimer);
  historik.length = 0;
  bladret = 0;
  if (undertekst) {
    clearTimeout(undertekst.timer);
    undertekst.el.remove();
    undertekst = null;
  }
  for (const p of piller) {
    clearTimeout(p.timer);
    p.el.remove();
  }
  piller.length = 0;
}

// ---------- Hvor skal beskeden stå? ----------
// I 3D-billedet på den skærm, der vises. Er det rullet væk (på telefoner), står beskeden nederst på skærmen i stedet.
function aktivtVindue() {
  const v = document.querySelector('.skærm:not(.skjult) > .vindue');
  if (!v) return null;
  const r = v.getBoundingClientRect();
  const synlig = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
  return r.width > 150 && synlig > Math.min(r.height, 240) * 0.6 ? v : null;
}

// Et lag oven på 3D-billedet med plads til piller (øverst) og undertekster (nederst)
function lag(v) {
  let l = v.querySelector(':scope > .vindue-lag');
  if (!l) {
    l = document.createElement('div');
    l.className = 'vindue-lag';
    l.innerHTML = '<div class="vindue-top"></div><div class="vindue-bund"></div>';
    v.prepend(l);
  }
  const top = l.querySelector('.vindue-top');
  if (!top.querySelector('.piller')) {
    if (v.hasAttribute('data-log')) {
      top.innerHTML = '<button class="logknap" title="Beskeder" aria-label="Se beskederne igen" hidden>🔔<b></b></button>';
      top.querySelector('.logknap').addEventListener('click', åbnLog);
    }
    top.insertAdjacentHTML('beforeend', '<div class="piller"></div>');
  }
  return l;
}

// Et fast sted nederst i et 3D-vindue, lige over underteksterne (fx Stjerneovnens pausemærke)
export function bundIVindue(v) {
  return lag(v).querySelector('.vindue-bund');
}

function bundHolder() {
  const v = aktivtVindue();
  return v ? lag(v).querySelector('.vindue-bund') : løftOverNav();
}

function pilleHolder() {
  const v = aktivtVindue();
  return v ? lag(v).querySelector('.piller') : løftOverNav();
}

// Beskeder dækker aldrig navigationen (stilguiden B21, jeres fund 8. december 2026: "Udforsk selv" lå oven i bogens
// bladring). Står der en bjælke nederst på skærmen, der er mærket [data-nav-bund] (fx bogens "‹ Side 2 af 6 ›"), står
// beskederne over den. Giver holderen nederst på skærmen
function løftOverNav() {
  const holder = $('beskeder');
  let bund = 0;
  for (const n of document.querySelectorAll('.skærm:not(.skjult) [data-nav-bund]')) {
    const r = n.getBoundingClientRect();
    if (r.height && r.bottom > innerHeight - 200) bund = Math.max(bund, Math.ceil(innerHeight - r.top) + 8);
  }
  holder.style.bottom = bund ? `${bund}px` : '';
  return holder;
}
// Når skærmen vendes, flyttes de beskeder, der står fremme
addEventListener('resize', () => { if ($('beskeder')?.childElementCount) løftOverNav(); });

// ---------- Undertekster: fortælleren ----------
// Fortælleren (stilguiden A1, jeres valg 4. december 2026):
// - En ny tekst glider ind med en kort glød (ingen glød med "reducer bevægelse"), så man ser, at noget nyt er kommet.
// - Den står, til noget nyt kommer, eller man lukker den med × (højst STÅ_TID, mens musen er over den, står den).
// - En ny tekst venter, til den forrige har stået længe nok til at blive læst (minLæst), så teksterne ikke skifter
//   flere gange, før man har set dem. Trin (prikker), advarsler og faste beskeder kommer med det samme.
// - "‹" henter de seneste tekster på skærmen frem igen ("2 af 3"), og "›" går frem igen. Ikke tekster med trin.
// - Under en tur er det turens linje, der fortæller. Så går teksterne kun til loggen, undtagen advarsler, faste
//   beskeder og svar på det, man lige har trykket på (inden for SVAR_TID). iTur i beskeden kan bestemme det selv.

// Tid til at læse teksten, før den næste må komme: 3 s plus 1 s pr. 15 tegn (højst 9 s)
function minLæst({ titel, tekst }) {
  return Math.min(9000, 3000 + (1000 * (titel.length + tekst.length)) / 15);
}

const iTur = () => Boolean(document.querySelector('.skærm.i-forløb:not(.skjult)'));

function visUndertekst(b) {
  // Under en tur: kun i loggen (den er allerede gemt i visBesked)
  if (iTur() && !b.fast && b.type !== 'advarsel' && b.iTur !== true && (b.iTur === false || performance.now() - sidsteHandling > SVAR_TID)) return;
  // En stor advarsel bliver stående. Almindelige beskeder venter, til den er lukket (kun den nyeste huskes).
  if (undertekst?.b.fast && !b.fast) {
    venter = b;
    return;
  }
  // En fase fortæller, hvordan det står til lige nu (fx "Du flyver ned mod Europa"), så den nyeste vinder (rettet
  // 11. december 2026, jeres fund: teksterne ved landingen på månerne kom for sent, stod i kø og handlede om den forrige
  // måne): En ny fase skubber de faser ud, der venter. Er den et svar på et tryk (inden for SVAR_TID), eller er den et
  // skift (skift: true, fx rejsen til en ny måne), vises den med det samme, og ved et skift glemmes alt, der venter.
  const nyFase = b.type === 'fase' && (b.skift || performance.now() - sidsteHandling <= SVAR_TID);
  const straks = b.fast || b.type === 'advarsel' || b.trin || nyFase || (TEST && !køITest);
  if (b.trin || b.skift) ventende.length = 0; // et nyt trin eller skift: det, der ventede, hører til det gamle
  if (b.type === 'fase') for (let i = ventende.length - 1; i >= 0; i--) if (ventende[i].type === 'fase') ventende.splice(i, 1);
  if (!straks && (ventende.length || (undertekst && restLæst() > 0))) {
    ventende.push(b);
    if (ventende.length > KØ_MAKS) ventende.shift();
    planlægKø();
    return;
  }
  vis(b);
}

// Hvor længe den viste tekst mangler at stå, før den næste må komme (ms)
function restLæst() {
  return undertekst ? undertekst.vist + minLæst(undertekst.b) - performance.now() : 0;
}

function planlægKø() {
  clearTimeout(køTimer);
  køTimer = setTimeout(næsteIKø, Math.max(50, restLæst()));
}

function næsteIKø() {
  if (!ventende.length || undertekst?.b.fast) return;
  if (restLæst() > 0) return planlægKø();
  vis(ventende.shift());
  if (ventende.length) planlægKø();
}

// fraHistorik: man har bladret med "‹" eller "›" (ingen glød, og historikken ændres ikke)
function vis(b, fraHistorik = false) {
  fjernUndertekst(true);
  if (!fraHistorik) {
    bladret = 0;
    if (!b.trin && !b.fast) {
      historik.push(b);
      if (historik.length > HISTORIK_MAKS) historik.shift();
    }
  }
  const el = document.createElement('div');
  el.className = `undertekst ${b.type}${b.fast ? ' fast' : ''}${fraHistorik ? '' : ' ny'}`;
  el.setAttribute('role', b.type === 'advarsel' ? 'alert' : 'status');
  const tekst = document.createElement('p');
  tekst.className = 'ut-tekst';
  // Bladring: den viste teksts plads i historikken (1 = den ældste)
  const nr = historik.length - bladret;
  const iHistorik = historik[nr - 1] === b;
  const bladr = document.createElement('div');
  bladr.className = 'ut-bladr';
  if (iHistorik && nr > 1) bladr.append(bladrKnap('‹', 'Forrige tekst', 1));
  if (iHistorik && bladret > 0) {
    bladr.append(bladrKnap('›', 'Næste tekst', -1));
    const tal = document.createElement('span');
    tal.className = 'ut-tal';
    tal.textContent = `${nr} af ${historik.length}`;
    tekst.append(tal);
  }
  if (b.trin) {
    const prikker = document.createElement('span');
    prikker.className = 'ut-trin';
    prikker.title = `Trin ${b.trin[0]} af ${b.trin[1]}`;
    for (let i = 1; i <= b.trin[1]; i++) {
      // Med vedTrin(nr) kan man trykke på en prik og gå til det trin (fx flybyen i Solsystemet)
      const p = document.createElement(b.vedTrin ? 'button' : 'i');
      p.className = i <= b.trin[0] ? 'ja' : '';
      if (b.vedTrin) {
        p.title = `Trin ${i}`;
        p.setAttribute('aria-label', `Gå til trin ${i} af ${b.trin[1]}`);
        if (i === b.trin[0]) p.setAttribute('aria-current', 'step');
        p.addEventListener('click', () => { if (i !== b.trin[0]) { lyd.klik(); b.vedTrin(i); } });
      }
      prikker.append(p);
    }
    tekst.append(prikker);
  }
  if (b.titel) {
    const t = document.createElement('strong');
    t.textContent = (b.type === 'advarsel' ? '⚠ ' : '') + b.titel;
    tekst.append(t, ' ');
  }
  tekst.append(b.tekst);
  if (b.hvorfor) {
    const knap = document.createElement('button');
    knap.className = 'hvorfor';
    knap.textContent = 'Hvorfor?';
    if (typeof b.hvorfor === 'string') knap.dataset.hvorfor = b.hvorfor;
    else {
      knap.addEventListener('click', () => {
        lyd.klik();
        if (vistHvorfor() === b.hvorfor.spørgsmål) lukHvorfor();
        else visHvorfor(b.hvorfor, knap);
      });
    }
    tekst.append(' ', knap);
  }
  const knapper = document.createElement('div');
  knapper.className = 'ut-knapper';
  knapper.innerHTML = '<button class="ut-luk" title="Luk" aria-label="Luk">×</button><button class="ut-mere" hidden>Mere</button>';
  el.append(bladr, tekst, knapper);
  bundHolder().prepend(el);

  const u = { el, b, timer: null, vist: performance.now() };
  undertekst = u;
  knapper.querySelector('.ut-luk').addEventListener('click', () => fjernUndertekst());
  const mere = knapper.querySelector('.ut-mere');
  mere.addEventListener('click', () => {
    fuldTekst = !el.classList.contains('fuld');
    el.classList.toggle('fuld', fuldTekst);
    mere.textContent = fuldTekst ? 'Mindre' : 'Mere';
    tidtager(u);
  });
  // "Mere" vises kun, hvis teksten er for lang til den forkortede udgave
  const afskåret = tekst.scrollHeight > tekst.clientHeight + 2;
  mere.hidden = !afskåret;
  if (afskåret && fuldTekst) {
    el.classList.add('fuld');
    mere.textContent = 'Mindre';
  }
  // Mens musen er over teksten, bliver den stående
  el.addEventListener('mouseenter', () => clearTimeout(u.timer));
  el.addEventListener('mouseleave', () => tidtager(u, 0.5));
  if (fraHistorik) el.classList.add('vist');
  else requestAnimationFrame(() => el.classList.add('vist'));
  tidtager(u);
}

function bladrKnap(tegn, navn, skridt) {
  const k = document.createElement('button');
  k.textContent = tegn;
  k.title = navn;
  k.setAttribute('aria-label', navn);
  k.addEventListener('click', () => {
    lyd.klik();
    bladret = Math.max(0, Math.min(historik.length - 1, bladret + skridt));
    vis(historik[historik.length - 1 - bladret], true);
  });
  return k;
}

function tidtager(u, faktor = 1) {
  clearTimeout(u.timer);
  if (u.b.fast || u.b.varighed === 0) return; // bliver stående, til den lukkes, eller noget nyt kommer
  const ms = (u.b.højst ?? Math.max(u.b.varighed ?? 0, STÅ_TID)) * (u.el.classList.contains('fuld') ? 1.3 : 1) * faktor;
  u.timer = setTimeout(() => {
    if (undertekst === u) fjernUndertekst();
  }, ms);
}

// straks: fjern uden at tone ud (fordi en ny undertekst tager pladsen)
function fjernUndertekst(straks = false) {
  const u = undertekst;
  if (!u) return;
  undertekst = null;
  clearTimeout(u.timer);
  if (straks) {
    u.el.remove();
    return;
  }
  u.el.classList.remove('vist');
  setTimeout(() => u.el.remove(), 260);
  if (venter) {
    const b = venter;
    venter = null;
    setTimeout(() => {
      if (!undertekst) visUndertekst(b);
    }, 300);
  } else if (ventende.length) {
    clearTimeout(køTimer);
    køTimer = setTimeout(næsteIKø, 300); // man har lukket den, så den næste må komme
  }
}

// ---------- Piller (belønninger) ----------
function kortTitel(b) {
  return b.kort ?? b.titel.replace(/^Opgave klaret: /, '').replace(/\s*★$/, '');
}

function visPille(b) {
  const holder = pilleHolder();
  // I et lille 3D-billede (fx værkstedet på en telefon) er der kun plads til én ad gangen
  const maks = (holder.closest('.vindue')?.clientHeight ?? 999) < 260 ? 1 : MAKS_PILLER;
  if (piller.length >= maks || holdPillerne) {
    kø.push(b);
    return;
  }
  undgåKort(holder);
  const el = document.createElement('div');
  el.className = `pille ${b.type}`;
  el.setAttribute('role', 'status');
  const knap = document.createElement('button');
  knap.className = 'pille-knap';
  knap.innerHTML = '<span class="pille-ikon"></span><span class="pille-titel"></span><span class="pille-pil" aria-hidden="true">›</span>';
  knap.querySelector('.pille-ikon').textContent = IKONER[b.type];
  knap.querySelector('.pille-titel').textContent = kortTitel(b);
  knap.title = 'Tryk for at læse mere';
  const mere = document.createElement('p');
  mere.className = 'pille-mere';
  mere.textContent = b.tekst;
  el.append(knap, mere);
  holder.append(el);
  const p = { el, timer: null };
  piller.push(p);
  knap.addEventListener('click', () => {
    lyd.klik();
    const åben = el.classList.toggle('åben');
    knap.querySelector('.pille-pil').textContent = åben ? '×' : '›';
    knap.querySelector('.pille-titel').textContent = åben ? b.titel.replace(/\s*★$/, '') : kortTitel(b);
    if (åben) startPilleTid(p, ÅBEN_TID);
    else fjernPille(p);
  });
  requestAnimationFrame(() => el.classList.add('vist'));
  startPilleTid(p, PILLE_TID);
  for (const k of document.querySelectorAll('.logknap')) {
    k.classList.remove('ring');
    void k.offsetWidth; // start animationen forfra
    k.classList.add('ring');
  }
}

// Står der et "Næste skridt"-kort øverst til venstre, og er der ikke plads ved siden af det, kommer pillerne under kortet
function undgåKort(holder) {
  const v = holder.closest('.vindue');
  const kort = v?.querySelector('.mission');
  holder.style.marginTop = '';
  if (!kort || !kort.offsetWidth) return;
  const k = kort.getBoundingClientRect();
  const r = v.getBoundingClientRect();
  if (r.right - k.right - 50 < 230) holder.style.marginTop = `${Math.round(k.bottom - holder.parentElement.getBoundingClientRect().top + 6)}px`;
}

function startPilleTid(p, ms) {
  clearTimeout(p.timer);
  p.timer = pillerFrosset ? null : setTimeout(() => fjernPille(p), ms);
}

function fjernPille(p) {
  const i = piller.indexOf(p);
  if (i < 0) return;
  piller.splice(i, 1);
  clearTimeout(p.timer);
  p.el.classList.remove('vist');
  setTimeout(() => p.el.remove(), 260);
  setTimeout(() => {
    if (kø.length && !holdPillerne) visPille(kø.shift());
  }, 300);
}

// ---------- Loggen (🔔) ----------
function gemLog() {
  try {
    localStorage.setItem(LOG_NØGLE, JSON.stringify(log));
  } catch {
    // ingen lagring
  }
}

function gemILog(b) {
  const vigtig = b.type === 'klaret' || b.type === 'opdaget' || Boolean(b.fast);
  const sidste = log.beskeder[0];
  const tekst = b.logTekst ?? b.tekst;
  if (sidste && sidste.titel === b.titel && sidste.tekst === tekst) {
    // Den samme besked igen: tæl den bare op
    sidste.t = Date.now();
    sidste.gange = (sidste.gange || 1) + 1;
  } else {
    const h2 = document.querySelector('.skærm:not(.skjult) .topbjælke h2');
    const skærm = h2?.dataset.del ?? h2?.textContent ?? ''; // delens navn (stien i h2 har også stedet, js/sti.js)
    log.beskeder.unshift({ t: Date.now(), titel: b.titel, tekst, type: b.type, skærm, vigtig });
    log.beskeder.length = Math.min(log.beskeder.length, LOG_MAKS);
  }
  gemLog();
  opdaterKlokker();
}

function antalNye() {
  return log.beskeder.filter((b) => b.vigtig && b.t > log.sidstSet).length;
}

function opdaterKlokker() {
  const nye = antalNye();
  for (const k of document.querySelectorAll('.logknap')) {
    k.hidden = log.beskeder.length === 0;
    k.querySelector('b').textContent = nye || '';
    k.title = nye ? `Beskeder (${nye} nye)` : 'Beskeder';
  }
}

function åbnLog() {
  lyd.klik();
  visLog();
  $('beskedLog').classList.remove('skjult');
  log.sidstSet = Date.now();
  gemLog();
  opdaterKlokker();
}

function tidTekst(t) {
  const d = new Date(t);
  const klokken = d.toLocaleTimeString('da-DK', { hour: '2-digit', minute: '2-digit' });
  return d.toDateString() === new Date().toDateString() ? klokken : `${d.toLocaleDateString('da-DK', { day: 'numeric', month: 'short' })} ${klokken}`;
}

function visLog() {
  const liste = $('logListe');
  liste.innerHTML = '';
  if (!log.beskeder.length) {
    liste.innerHTML = '<li class="log-tom">Ingen beskeder endnu.</li>';
    return;
  }
  for (const b of log.beskeder) {
    const li = document.createElement('li');
    li.className = b.type + (b.vigtig && b.t > log.sidstSet ? ' ny' : '');
    li.innerHTML = '<span class="log-ikon"></span><strong></strong><p></p><small></small>';
    li.querySelector('.log-ikon').textContent = IKONER[b.type] ?? '💬';
    li.querySelector('strong').textContent = b.titel.replace(/\s*★$/, '');
    li.querySelector('p').textContent = b.tekst;
    li.querySelector('small').textContent = [b.skærm, tidTekst(b.t), b.gange > 1 ? `${b.gange} gange` : ''].filter(Boolean).join(' · ');
    liste.append(li);
  }
}

// Kun til automatiske tests. Pillerne står 4,5 sekunder i rigtig tid, og på en travl maskine kan de nå at forsvinde,
// før testen trykker. Derfor kan testen fryse deres tid og selv lade den løbe ud.
export function testAdgang() {
  return {
    frysPiller(til) {
      pillerFrosset = til;
      for (const p of piller) startPilleTid(p, p.el.classList.contains('åben') ? ÅBEN_TID : PILLE_TID);
    },
    spolPiller: () => [...piller].forEach(fjernPille), // tiden løber ud for de piller, der står nu
    piller: () => piller.length,
    kø: () => kø.length,
    // Fortælleren: køen er slået fra med ?test, så testene ikke venter på læsetid. tændKø(true) slår den til.
    tændKø(til) { køITest = til; },
    undertekst: () => (undertekst ? { tekst: undertekst.b.tekst, titel: undertekst.b.titel, nr: historik.length - bladret, ialt: historik.length, ventende: ventende.length } : null),
    spolLæsning() { if (undertekst) undertekst.vist = -1e9; næsteIKø(); }, // den viste tekst er læst
  };
}
