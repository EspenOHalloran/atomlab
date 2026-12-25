// Opslaget "Svarsedlerne" i bogen om Niels Bohr: Bells spil (Opdagelserne, docs/drejebog-bohr.md, afsnit 8, B6 24. december 2026).
// Del 1: To venner i hver sit rum får hver ét af tre spørgsmål. Man udfylder den seddel, de begge har med, og måleren viser, hvor
// tit de svarer det samme på to forskellige spørgsmål. Alle otte sedler står på eller over stregen ved 1 ud af 3.
// Del 2: To lyspartikler tager deres plads. Mindst 400 par, og måleren falder gennem stregen til omkring 1 ud af 4 (bogens wow).
//
// lavSedler(felt, { rolig, tekster, tilfældig, påVidere }) bygger opslaget og giver { fjern, test }. Teksterne er SPIL i
// js/data/opdagelser/bohr.js, og reglerne og tallene står i js/data/bell.js.
//
// Scenen er en SVG (viewBox 400 × 210), og måleren er almindelige elementer, hvis højde (bottom i procent) regnes af plads(p).
// Alt, der tager tid, styres af glid(dt): plan() er det, der skal ske om lidt, og i del 2 sender den par af sted.
// Den gule tåge på måleren er usikkerheden (to standardafvigelser). Først når hele tågen er under stregen, knækker den.
//
// Det, tegningen snyder med: Computeren trækker svarene efter kvantefysikkens regel (teksten siger det). Lyset er langsomt, og
// filtrene når ikke at dreje for hvert par, når det går stærkt (så skifter de kun nogle gange i sekundet).

import { lyd } from '../lyd.js';
import { visHvorfor, lukHvorfor, vistHvorfor } from '../lag.js';
import { lavRytme, fyld } from '../data/levende-tal.js';
import { SPØRGSMÅL, PAR, SEDLER, GRÆNSE, TAL_FRA, ANTAL, nøgle, ensPåSeddel, lavForsøg } from '../data/bell.js';
import { holderMed } from './bohr-ven.js';

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
let medForord = true; // forordet vises, til man har trykket "Prøv legen" (huskes, så længe programmet er åbent)

const LANGSOMME = 3; // så mange par flyver ét ad gangen, så man kan se spørgsmålene og svarene
const FART = [0.62, 115], VOKS = 0.95; // par i sekundet fra start og højst, og hvor hurtigt det går op (eksponentielt)
const FLYV = [0.95, 0.34]; // sekunder i luften, langsomt og hurtigt
const OMRÅDE = { 1: [-0.05, 1.24], 2: [0.1, 0.54] }; // målerens nederste og øverste værdi i del 1 og 2 (del 2 er zoomet ind)
const PULJE = 44; // par, der kan være i luften på én gang

// ---------- Tegningerne ----------
// Spørgsmålets figur: fyldt betyder ja, og tom betyder nej
function figur(i, x, y, r, klasse = '') {
  const k = klasse ? ` class="${klasse}"` : '';
  if (i === 0) return `<circle${k} cx="${x}" cy="${y}" r="${r}"/>`;
  if (i === 1) return `<path${k} d="M${x} ${(y - r * 1.12).toFixed(1)}L${(x + r * 1.12).toFixed(1)} ${(y + r * 0.88).toFixed(1)}H${(x - r * 1.12).toFixed(1)}Z"/>`;
  return `<rect${k} x="${x - r * 0.93}" y="${y - r * 0.93}" width="${r * 1.86}" height="${r * 1.86}"/>`;
}
// En lille seddel: tre figurer, og en bue under de svar, der er ens
function lilleSeddel(s, navne) {
  const ens = ensPåSeddel(s) === 3 ? [0, 2] : PAR.find(([a, b]) => s[a] === s[b]);
  const x = [11, 27, 43];
  return `<svg viewBox="0 0 54 27" width="54" height="27" aria-hidden="true">${s.map((ja, i) => figur(i, x[i], 9.5, 5.4, ja ? 'sl-ja' : 'sl-nej')).join('')}`
    + `<path class="sl-ens" d="M${x[ens[0]]} 18.5Q${(x[ens[0]] + x[ens[1]]) / 2} ${ens[1] - ens[0] === 2 ? 28 : 25} ${x[ens[1]]} 18.5"/></svg><span class="sl-usynlig">${esc(s.map((ja, i) => `${navne[i]} ${ja ? 'ja' : 'nej'}`).join(', '))}</span>`;
}

// Et rum med vægge, et spørgsmål over hovedet, en ven ved et bord og (i del 2) filteret i stedet for vennen
function rum(side, T) {
  const x = side ? 252 : 6, spejl = (u) => (side ? 400 - u : u); // højre rum er spejlvendt, undtagen teksten
  const hår = side
    ? '<path d="M-17 -2C-19 -21 -6 -26 3 -24C16 -23 20 -12 17 0C14 -9 8 -13 -2 -13C-9 -13 -14 -9 -17 -2Z" class="sl-fyldt"/><path d="M17 -2C22 6 20 14 18 18M-17 -2C-22 6 -20 14 -18 18" class="sl-tyk"/>'
    : '<path d="M-17 -3C-20 -20 -8 -27 2 -25L-1 -21C8 -26 19 -19 17 -3C14 -10 10 -14 3 -14L-3 -11L-6 -14C-12 -13 -15 -9 -17 -3Z" class="sl-fyldt"/>';
  // I del 2 står svaret på en plade ude ved siden af filteret, for boblen peger på vennens mund
  const plade = `<rect class="sl-plade" x="${spejl(48) - 25}" y="76" width="50" height="32" rx="6"/>`;
  return `<g class="sl-rum" data-side="${side}"><rect class="sl-væg" x="${x}" y="8" width="142" height="142" rx="2"/>
    <g class="sl-spm"><path d="M${spejl(56)} 8V18"/><rect class="sl-kort" x="${spejl(56) - 19}" y="18" width="38" height="36" rx="3"/><g class="sl-spm-figur"></g><text class="sl-spm-ukendt" x="${spejl(56)}" y="44">?</text></g>
    <g class="sl-ven"><g transform="translate(${spejl(56)} 96)"><path class="sl-krop" d="M-32 47C-32 28 -20 21 0 21C20 21 32 28 32 47Z"/><path d="M-6 16V22M6 16V22"/><circle class="sl-hoved" r="17.5"/>${hår}<circle class="sl-fyldt" cx="-6" cy="0" r="1.5"/><circle class="sl-fyldt" cx="6" cy="0" r="1.5"/><path d="M-5 7Q0 11 5 7"/></g>
      <path class="sl-tyk" d="M${x + 6} 143H${x + 136}"/><rect class="sl-lap" x="${spejl(108) - 15}" y="130" width="30" height="12" rx="1" transform="rotate(${side ? 5 : -5} ${spejl(108)} 137)"/><text class="sl-hvem" x="${side ? 262 : 138}" y="29">${esc(side ? T.ven : T.dig)}</text></g>
    <g class="sl-filter"><g class="sl-skive" style="transform-origin:${spejl(116)}px 92px"><circle cx="${spejl(116)}" cy="92" r="21"/>${[-12, -6, 0, 6, 12].map((u) => `<path d="M${spejl(116) + u} ${(92 - Math.sqrt(400 - u * u)).toFixed(1)}V${(92 + Math.sqrt(400 - u * u)).toFixed(1)}"/>`).join('')}</g></g>
    <g class="sl-svar"><path class="sl-boble" d="${side ? 'M300 62H262A7 7 0 0 0 255 69V85A7 7 0 0 0 262 92H292L313 99L304 88V69A7 7 0 0 0 297 62' : 'M100 62H138A7 7 0 0 1 145 69V85A7 7 0 0 1 138 92H108L87 99L96 88V69A7 7 0 0 1 103 62'}Z"/>${plade}<text class="sl-svar-ven" x="${spejl(120)}" y="83"></text><text class="sl-svar-lys" x="${spejl(48)}" y="98.5"></text></g></g>`;
}

export function lavSedler(felt, { rolig = false, tekster: T, tilfældig = Math.random, påVidere = null } = {}) {
  const S = T.scene, M = T.måler, D1 = T.del1, D2 = T.del2, U = T.slut;
  let del = 0; // 0 forordet, 1 sedlen, 2 lyspartiklerne og 3 det, det betyder
  let seddel = [null, null, null];
  let prøvet = []; // nøglerne til de sedler, man selv har prøvet
  let alle = false; // alle otte sedler er fremme
  let linje = '', travl = false; // en prøve er i gang
  let forsøg = null, sender = false, kø = 0, fart = FART[0], sendt = 0, fly = [], nr = 0, vistSiden = 0, færdig = false, målt = null;
  let plan = [], levende = true, ramme = 0, sidst = 0;
  const rytme = lavRytme();

  felt.classList.add('tg-felt');
  felt.innerHTML = `<div class="sl${rolig ? ' sl-rolig' : ''}" data-del="1" hidden><div class="sl-scene"><svg viewBox="0 0 400 210" role="img"><defs><radialGradient id="slGlød"><stop offset="0" stop-color="#fffbe6"/><stop offset="0.22" stop-color="#ffdf6b"/><stop offset="0.55" stop-color="#ffb52e" stop-opacity="0.35"/><stop offset="1" stop-color="#ff9d00" stop-opacity="0"/></radialGradient><linearGradient id="slStråle" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb52e" stop-opacity="0"/><stop offset="0.42" stop-color="#ffd257" stop-opacity="0.55"/><stop offset="0.5" stop-color="#fffbe6"/><stop offset="0.58" stop-color="#ffd257" stop-opacity="0.55"/><stop offset="1" stop-color="#ffb52e" stop-opacity="0"/></linearGradient></defs>
    <rect class="sl-nat" x="0" y="2" width="400" height="206" rx="6"/>${rum(0, S)}${rum(1, S)}
    <g class="sl-mur"><path d="M148 8V150M252 8V150"/></g><g class="sl-kilde"><circle class="sl-kilde-glød" cx="200" cy="92" r="34"/><path d="M200 74L206 86L218 92L206 98L200 110L194 98L182 92L194 86Z"/><text x="200" y="134">${esc(S.kilde)}</text></g>
    <g class="sl-lys-lag"><rect class="sl-straale" x="108" y="77" width="184" height="30" rx="15" opacity="0"/>${Array.from({ length: PULJE * 2 }, () => '<circle class="sl-foton" r="11" visibility="hidden"/>').join('')}</g>
    <text class="sl-dom" x="200" y="40"></text>
    <g class="sl-taelling">${PAR.map(([a, b], i) => `<g data-par="${i}"><rect x="${56 + i * 100}" y="162" width="88" height="36" rx="5"/>${figur(a, 76 + i * 100, 180, 8)}${figur(b, 124 + i * 100, 180, 8)}<text x="${100 + i * 100}" y="187"></text></g>`).join('')}</g></svg>
    <p class="sl-stempel" hidden>${esc(U.stempel)}</p></div>
    <div class="sl-midt"><div class="sl-seddel"><span class="sl-seddel-navn">${esc(D1.seddel)}</span>${SPØRGSMÅL.map((q, i) => `<button class="sl-felt" data-felt="${i}"><svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">${figur(i, 16, 16, 11)}</svg><b>?</b></button>`).join('')}</div>
      <div class="sl-tal" hidden>${['samme', 'forskellige'].map((x) => `<p class="sl-tal-${x}"><span>${esc(D2.tæller[x])}</span><b></b><i></i></p>`).join('')}</div></div>
    <div class="sl-ord" aria-live="polite"></div>
    <div class="sl-maaler" role="img"><p class="sl-m-titel">${esc(M.titel)}<small>${esc(M.under)}</small></p><div class="sl-m-felt"><div class="sl-under"><span>${esc(M.mål)}<br><b>↓</b></span></div>
      ${[[1, 1, ''], [1 / 2, 2, 'zoom'], [1 / 4, 4, 'svar'], [1 / 5, 5, 'zoom'], [1 / 10, 10, 'zoom']].map(([p, n, k]) => `<div class="sl-hak ${k}" data-p="${p}"><span>${esc(M.hak[n])}</span></div>`).join('')}
      <div class="sl-streg" data-p="${GRÆNSE}"><span>${esc(M.hak[3])}</span><i></i><i></i><i></i><i></i></div>
      <div class="sl-hylde" data-hylde="3" data-p="1"></div><div class="sl-hylde" data-hylde="1" data-p="${GRÆNSE}"></div>
      <div class="sl-viser" hidden></div><div class="sl-taage" hidden><i></i></div></div></div></div>`;
  const $ = (v) => felt.querySelector(v), $$ = (v) => [...felt.querySelectorAll(v)];
  const boks = $('.sl'), svg = $('.sl-scene svg'), ord = $('.sl-ord'), måler = $('.sl-maaler'), tåge = $('.sl-taage'), viser = $('.sl-viser');
  const fotoner = $$('.sl-foton'), stråle = $('.sl-straale');
  let stråler = 0; // 0-1: hvor meget lyset er blevet til en stråle

  // ---------- Måleren ----------
  const plads = (p) => { const [a, b] = OMRÅDE[del >= 2 ? 2 : 1]; return ((p - a) / (b - a)) * 100; };
  function stilMåler() {
    for (const e of måler.querySelectorAll('[data-p]')) e.style.bottom = `${plads(+e.dataset.p).toFixed(2)}%`;
    $('.sl-under').style.height = `${plads(GRÆNSE).toFixed(2)}%`;
    måler.setAttribute('aria-label', `${M.titel} ${M.under}: ${færdig ? `${U.stempel}. ${M.hak[4]}` : seddel.includes(null) ? M.hak[3] : M.hak[ensPåSeddel(seddel) === 3 ? 1 : 3]}`);
  }
  function stilTåge() {
    if (!målt) return;
    const [lav, høj] = [plads(målt.p - målt.u), plads(målt.p + målt.u)].map((x) => Math.max(-4, Math.min(104, x)));
    tåge.style.bottom = `${lav.toFixed(2)}%`;
    tåge.style.height = `${(høj - lav).toFixed(2)}%`;
    tåge.firstElementChild.style.bottom = `${(((plads(målt.p) - lav) / (høj - lav)) * 100).toFixed(1)}%`;
  }
  // Sætter sedlen på målerens hylde. Den flyver derhen fra sedlen
  function tilHylden(s, { fra = $('.sl-seddel'), vent = 0 } = {}) {
    const k = document.createElement('span');
    k.className = `sl-lille${prøvet.includes(nøgle(s)) ? ' egen' : ''}`;
    k.dataset.seddel = nøgle(s);
    k.innerHTML = lilleSeddel(s, T.navne);
    $(`.sl-hylde[data-hylde="${ensPåSeddel(s)}"]`).append(k);
    if (rolig) return;
    const a = fra.getBoundingClientRect(), b = k.getBoundingClientRect();
    k.animate([{ transform: `translate(${a.x + a.width / 2 - b.x - b.width / 2}px, ${a.y + a.height / 2 - b.y - b.height / 2}px) scale(1.7)`, opacity: vent ? 0 : 1 }, { transform: 'none', opacity: 1 }], { duration: 650, delay: vent, easing: 'cubic-bezier(0.3, 0, 0.2, 1)', fill: 'backwards' });
  }

  // ---------- Scenen ----------
  function visRum(side, spm, svar = null) {
    const g = $(`.sl-rum[data-side="${side}"]`), x = side ? 344 : 56;
    g.querySelector('.sl-spm-figur').innerHTML = spm === null ? '' : figur(spm, x, 36.5, 10.5);
    g.querySelector('.sl-spm-ukendt').textContent = spm === null ? '?' : '';
    if (spm !== null) g.querySelector('.sl-skive').style.transform = `rotate(${SPØRGSMÅL[spm].vinkel}deg)`;
    g.classList.toggle('svarer', svar !== null);
    g.classList.toggle('ja', svar === true);
    for (const t of g.querySelectorAll('.sl-svar text')) t.textContent = svar === null ? '' : svar ? T.svar.ja : T.svar.nej;
  }
  function visPar(a, b, svar) {
    visRum(0, a, svar[0]);
    visRum(1, b, svar[1]);
    const ens = svar[0] === svar[1], dom = $('.sl-dom');
    dom.textContent = ens ? S.samme : S.forskellige;
    dom.classList.toggle('ens', ens);
  }
  function rydScenen() {
    visRum(0, null);
    visRum(1, null);
    $('.sl-dom').textContent = '';
    for (const g of $$('.sl-taelling g')) { g.removeAttribute('class'); g.querySelector('text').textContent = ''; }
  }

  // ---------- Ordene ----------
  const knap = (gør, tekst, klasse = '') => `<button class="knap ${klasse}" data-gør="${gør}">${esc(tekst)}${/vigtig/.test(klasse) ? ' ›' : ''}</button>`;
  const pille = (h) => `<button class="hvorfor" data-pille aria-expanded="false">${esc(h.spørgsmål)}</button>`;
  const hvorfor = () => (del === 1 ? D1.hvorfor : U.hvorfor);
  function visOrd() {
    let t = '';
    if (del === 1 && alle) {
      t = `<p class="sl-stor">${esc(D1.alle[0])}</p><p>${esc(D1.alle[1])}</p>${pille(D1.hvorfor)}<div class="sl-knapper">${knap('lys', D1.videre, 'vigtig')}</div>`;
    } else if (del === 1) {
      t = `${prøvet.length ? '' : `<p>${esc(D1.tekst)}</p>`}<ol class="sl-regler">${D1.regler.map(([a, b]) => `<li><b>${esc(a)}</b> ${esc(b)}</li>`).join('')}</ol><p class="sl-gør">${esc(linje || D1.gør)}</p>`
        + (prøvet.length ? `<div class="sl-knapper">${knap('alle', D1.knap, prøvet.length > 2 ? 'vigtig' : '')}</div>` : '');
    } else if (del === 2 && færdig) {
      const f = forsøg.tal;
      t = `<p class="sl-stor">${esc(U.tekst(f.ens, f.forskellige))}</p><p>${esc(U.navn)}</p><div class="sl-knapper">${knap('betyder', U.videre, 'vigtig')}${knap('send', U.igen)}</div>`;
    } else if (del === 2 && forsøg) {
      t = `<p class="sl-stor">${esc(linje)}</p>`;
    } else if (del === 2) {
      t = `${D2.tekst.map((x) => `<p>${esc(x)}</p>`).join('')}<p class="sl-lille-tekst">${esc(D2.lille)}</p><div class="sl-knapper">${knap('send', D2.knap, 'sl-handling')}</div>`;
    } else if (del === 3) {
      const h = holderMed();
      t = `<p class="sl-stor">${esc(U.betyder)}</p><p>${esc(U.forsøg)}</p>${h ? `<p class="sl-holdt">${esc(U.holdt[h])}</p>` : ''}<p class="sl-lille-tekst">${esc(U.ærligt)}</p>${pille(U.hvorfor)}<div class="sl-knapper">${påVidere ? knap('videre', U.ord, 'vigtig sl-videre') : ''}${knap('send', U.igen)}${knap('forfra', U.forfra)}</div>`;
    }
    const havde = ord.contains(document.activeElement);
    if (ord.innerHTML !== t) ord.innerHTML = t;
    if (havde && !ord.contains(document.activeElement)) (ord.querySelector('.vigtig, .sl-handling, .knap') ?? boks).focus?.({ preventScroll: true });
  }
  const sig = (t) => { if (linje !== t) { linje = t; visOrd(); } };

  // ---------- Del 1: sedlen ----------
  function visSeddel() {
    $$('.sl-felt').forEach((k, i) => {
      const s = seddel[i];
      k.classList.toggle('ja', s === true);
      k.classList.toggle('nej', s === false);
      k.querySelector('b').textContent = s === null ? '?' : s ? T.svar.ja : T.svar.nej;
      k.setAttribute('aria-label', `${T.navne[i]}: ${s === null ? '?' : s ? T.svar.ja : T.svar.nej}`);
    });
    boks.classList.toggle('udfyldt', !seddel.includes(null));
  }
  function tryk(i) {
    if (del !== 1 || alle) return;
    seddel[i] = seddel[i] === null ? true : !seddel[i];
    lyd.klik();
    visSeddel();
    if (!seddel.includes(null)) prøv();
  }
  // Vennerne bruger sedlen: første gang også et par med det samme spørgsmål (regel 1), så de tre par med to forskellige
  function prøv() {
    const s = [...seddel], n = ensPåSeddel(s), kendt = prøvet.includes(nøgle(s)), første = !prøvet.length;
    plan = [];
    travl = true;
    rydScenen();
    let t = rolig ? 0 : 0.35;
    const om = (gør) => plan.push({ t, gør });
    if (første) {
      om(() => { visPar(0, 0, [s[0], s[0]]); sig(D1.linjer.regel1); if (!rolig) lyd.spring(true); });
      t += rolig ? 2 : 2.4;
      om(() => sig(D1.linjer.prøver));
      t += rolig ? 0 : 0.5;
    }
    const trin = rolig ? 0.35 : første ? 1.15 : 0.55;
    PAR.forEach(([a, b], i) => {
      om(() => {
        const ens = s[a] === s[b], g = $(`.sl-taelling g[data-par="${i}"]`);
        visPar(a, b, [s[a], s[b]]);
        g.setAttribute('class', ens ? 'ens' : 'ikke');
        g.querySelector('text').textContent = ens ? '=' : '≠';
        if (!rolig) lyd.spring(ens);
      });
      t += trin;
    });
    om(() => {
      travl = false;
      if (!kendt) { prøvet.push(nøgle(s)); tilHylden(s); }
      viser.hidden = false;
      viser.style.bottom = `${plads(n / 3).toFixed(2)}%`;
      viser.dataset.p = n / 3;
      linje = kendt ? D1.linjer.igen : n === 3 ? D1.linjer.tre : D1.linjer.en;
      boks.classList.add('prøvet');
      stilMåler();
      visOrd();
    });
    kør();
  }
  function visAlle() {
    if (alle || del !== 1) return;
    afslutPlan();
    alle = true;
    boks.classList.add('alle');
    SEDLER.filter((s) => !prøvet.includes(nøgle(s))).forEach((s, i) => tilHylden(s, { vent: 60 + i * 130 }));
    viser.hidden = true;
    visOrd();
  }

  // ---------- Del 2: lyspartiklerne ----------
  function tilLyset() {
    afslutPlan();
    del = 2;
    forsøg = null; færdig = false; målt = null;
    boks.dataset.del = '2';
    svg.setAttribute('aria-label', S.alt2);
    $('.sl-seddel').hidden = true;
    $('.sl-tal').hidden = false;
    viser.hidden = true;
    rydScenen();
    skrivTal();
    stilMåler();
    visOrd();
    felt.scrollTop = 0;
  }
  function skrivTal() {
    const f = forsøg?.tal ?? { samme: 0, forskellige: 0, ens: 0 }, c = 3;
    const sæt = (id, tal, tekst) => { const p = $(`.sl-tal-${id}`); p.children[1].textContent = tal; p.children[2].textContent = tekst; };
    sæt('samme', `${fyld(f.samme, c)} ${D2.tæller.par}`, f.samme ? `${D2.altid} ✓` : '');
    sæt('forskellige', `${fyld(f.forskellige, c)} ${D2.tæller.par}`, f.forskellige >= TAL_FRA ? `${D2.tæller.svar}: ${fyld(f.ens, c)}` : '');
  }
  function send() {
    if (del === 3) { del = 2; boks.dataset.del = '2'; }
    if (del !== 2) return;
    lukHvorfor();
    forsøg = lavForsøg(tilfældig);
    sender = true; færdig = false; kø = 1; fart = FART[0]; sendt = 0; vistSiden = 0; nr = 0; plan = [];
    for (const f of fly) skjul(f);
    fly = [];
    målt = null;
    boks.classList.remove('knækket', 'færdig');
    $('.sl-stempel').hidden = true;
    tåge.hidden = false;
    rydScenen();
    rytme.nulstil();
    linje = D2.linjer.første;
    skrivTal();
    visOrd();
    felt.scrollTo({ top: 0, behavior: rolig ? 'auto' : 'smooth' });
    if (rolig) {
      // Uden bevægelse: måleren går ned i fire trin
      for (let i = 1; i <= 4; i++) {
        plan.push({ t: i * 0.8, gør: () => {
          while (i < 4 ? forsøg.tal.forskellige < (ANTAL / 4) * i : !forsøg.slut() && forsøg.tal.forskellige < 5000) forsøg.næste();
          linje = D2.linjer.flere;
          målt = { p: forsøg.bud(), u: forsøg.usikkerhed() };
          skrivTal(); stilTåge(); visOrd();
          if (i === 4) slut();
        } });
      }
    }
    kør();
  }
  const skjul = (f) => { for (const k of f.k) k.setAttribute('visibility', 'hidden'); };
  function nytPar() {
    const k = [fotoner[nr * 2], fotoner[nr * 2 + 1]];
    nr = (nr + 1) % PULJE;
    const hurtig = Math.min(1, fart / 20), stille = sendt < LANGSOMME;
    if (stille) { visRum(0, null); visRum(1, null); $('.sl-dom').textContent = ''; }
    fly.push({ k, t: 0, tid: FLYV[0] + (FLYV[1] - FLYV[0]) * hurtig, y: stille ? 0 : Math.sin(sendt * 2.4) * 13 * hurtig, stille });
    sendt++;
  }
  function ankommet(f) {
    skjul(f);
    if (færdig) return;
    // Spørgsmålet bliver først trukket nu, mens lyset er på vej, så det ikke kan kende det på forhånd
    const r = forsøg.næste();
    if (f.stille || vistSiden > 0.34) { visPar(r.a, r.b, r.svar); vistSiden = 0; if (!rolig) lyd.tik(); }
    if (f.stille) skrivTal();
    if (forsøg.slut()) slut();
  }
  function slut() {
    færdig = true;
    sender = false;
    skrivTal();
    målt = { p: forsøg.bud(), u: forsøg.usikkerhed() };
    stilTåge();
    boks.classList.add('knækket', 'færdig');
    $('.sl-stempel').hidden = false;
    rydScenen();
    stilMåler();
    if (!rolig) lyd.opdaget(); else lyd.klaret();
    visOrd();
  }
  function betyder() {
    if (!færdig) return;
    del = 3;
    boks.dataset.del = '3';
    visOrd();
    felt.scrollTop = 0;
  }

  // ---------- Tiden ----------
  const afslutPlan = () => { const p = plan; plan = []; for (const x of p) x.gør(); travl = false; };
  function glid(dt) {
    for (const x of plan) x.t -= dt;
    while (plan.length && plan[0].t <= 0) plan.shift().gør();
    if (del >= 2 && forsøg && !rolig) { // også i del 3, så strålen toner ud, når man går hurtigt videre
      vistSiden += dt;
      if (sender) {
        if (sendt >= LANGSOMME) fart = Math.min(FART[1], fart * Math.exp(VOKS * dt));
        kø += fart * dt;
        while (kø >= 1) { kø--; nytPar(); }
      }
      for (const f of fly) {
        f.t += dt;
        const u = Math.min(1, f.t / f.tid);
        f.k.forEach((k, i) => {
          k.setAttribute('visibility', f.t < f.tid ? 'visible' : 'hidden');
          k.setAttribute('transform', `translate(${(200 + (i ? 1 : -1) * 84 * u).toFixed(1)} ${(92 + f.y * u).toFixed(1)})`);
        });
      }
      // Mange par i sekundet bliver til en stråle, og filtrene lyser op med den
      stråler += ((sender ? Math.min(1, fart / 80) : 0) - stråler) * (1 - Math.exp(-dt * 4));
      stråle.setAttribute('opacity', (stråler * 0.85).toFixed(3));
      boks.style.setProperty('--sl-lys', stråler.toFixed(3));
      const nåede = fly.filter((f) => f.t >= f.tid);
      fly = fly.filter((f) => f.t < f.tid);
      for (const f of nåede) ankommet(f);
      // Måleren glider hen mod målingen, så den ikke ryster for hvert par
      const mål = { p: forsøg.bud(), u: forsøg.usikkerhed() }, g = 1 - Math.exp(-dt * 7);
      if (!målt) målt = mål;
      else målt = { p: målt.p + (mål.p - målt.p) * g, u: målt.u + (mål.u - målt.u) * g };
      stilTåge();
      if (!færdig && rytme(dt)) {
        skrivTal();
        const n = forsøg.tal.forskellige;
        sig(sendt <= LANGSOMME ? D2.linjer.første : n < TAL_FRA * 2 ? D2.linjer.få : D2.linjer.flere);
      }
    }
    return plan.length > 0 || (del >= 2 && forsøg && !rolig && (sender || fly.length > 0 || stråler > 0.01));
  }
  function billede(nu) {
    ramme = 0;
    if (!levende) return;
    const dt = sidst ? Math.min(0.05, (nu - sidst) / 1000) : 0.016;
    sidst = nu;
    if (glid(dt)) ramme = requestAnimationFrame(billede);
    else sidst = 0;
  }
  const kør = () => { if (!ramme && levende) { sidst = 0; ramme = requestAnimationFrame(billede); } };

  // ---------- Start ----------
  function forfra() {
    plan = [];
    del = 1;
    seddel = [null, null, null]; prøvet = []; alle = false; linje = ''; travl = false; forsøg = null; færdig = false; sender = false; målt = null;
    for (const f of fly) skjul(f);
    fly = [];
    stråler = 0;
    stråle.setAttribute('opacity', '0');
    boks.style.removeProperty('--sl-lys');
    boks.classList.remove('alle', 'knækket', 'færdig', 'prøvet');
    boks.dataset.del = '1';
    svg.setAttribute('aria-label', S.alt1);
    $('.sl-stempel').hidden = true;
    $('.sl-seddel').hidden = false;
    $('.sl-tal').hidden = true;
    for (const h of $$('.sl-hylde')) h.replaceChildren();
    viser.hidden = true;
    tåge.hidden = true;
    rydScenen();
    visSeddel();
    stilMåler();
    visOrd();
    felt.scrollTop = 0;
  }
  function begynd() {
    medForord = false;
    $('.ag-forord')?.remove();
    boks.hidden = false;
    forfra();
  }
  function klik(h) {
    const k = h.target.closest('button');
    if (!k) return;
    if (k.dataset.felt) return tryk(+k.dataset.felt);
    if (k.hasAttribute('data-pille')) {
      if (k.getAttribute('aria-expanded') === 'true' && vistHvorfor()) lukHvorfor();
      else visHvorfor(hvorfor(), k);
      return;
    }
    const gør = { begynd, alle: visAlle, lys: tilLyset, send, betyder, forfra, videre: påVidere }[k.dataset.gør];
    if (!gør) return;
    lyd.klik();
    lukHvorfor();
    gør();
    if (gør === begynd || gør === forfra) $('.sl-felt').focus({ preventScroll: true });
  }
  felt.addEventListener('click', klik);
  if (medForord) {
    const O = T.forord;
    boks.insertAdjacentHTML('beforebegin', `<div class="ag-forord"><p class="ag-sted">${esc(O.sted)}</p><p class="ag-forord-tekst">${esc(O.tekst)}</p><p class="ag-forord-lille">${esc(O.lille)}</p><button class="knap ag-forord-knap" data-gør="begynd">${esc(O.knap)} ›</button></div>`);
  } else begynd();

  return {
    fjern() {
      levende = false;
      cancelAnimationFrame(ramme);
      felt.removeEventListener('click', klik);
      felt.classList.remove('tg-felt');
      lukHvorfor();
    },
    test: {
      begynd, tryk, visAlle, tilLyset, send, betyder, forfra,
      sætTilfældig: (f) => { tilfældig = f; },
      spol: (sek) => { for (let i = 0; i < sek / 0.02; i++) glid(0.02); kør(); },
      tilstand: () => ({
        del, forord: Boolean($('.ag-forord')), seddel: nøgle(seddel.map((s) => s ?? false)), udfyldt: !seddel.includes(null), prøvet: [...prøvet], alle, travl, linje, færdig,
        tal: forsøg ? { ...forsøg.tal } : null, målt, iLuften: fly.length, fart, knækket: boks.classList.contains('knækket'),
        hylder: Object.fromEntries($$('.sl-hylde').map((h) => [h.dataset.hylde, [...h.children].map((k) => k.dataset.seddel)])),
      }),
    },
  };
}
