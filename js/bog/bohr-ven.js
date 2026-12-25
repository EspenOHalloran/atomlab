// Opslaget "Vennen, der sagde nej" i bogen om Niels Bohr (Opdagelserne, docs/drejebog-bohr.md, afsnit 7, B5 24. december 2026).
// Ehrenfests fotografi af Bohr og Einstein, fire årstal med hver sin lille tegning, der gør noget, og et valg uden facit.
//
// lavVen(felt, { rolig, tekster, påVidere }) bygger opslaget i felt og giver { fjern, tast, test }. Teksterne er VEN i
// js/data/opdagelser/bohr.js. holderMed() giver valget ('einstein', 'bohr', 'vedikke' eller null), til siden hentes igen. Det
// gemmes ikke i localStorage. "Svarsedlerne" (B6) bruger det til én linje, og påVidere() bladrer dertil.
//
// Tegningerne er SVG med tynde, sorte streger som i et tidsskrift, og kun lyset har farve. En klasse på tegningen (gjort) er
// sluttilstanden, og CSS står for bevægelsen, så ROLIG (klassen bv-rolig) bare viser slutningen.
// Snyd: Kassens hop og væggens rystelser er tegnet alt for store (det første står i teksten).

import { lyd } from '../lyd.js';
import { visHvorfor, lukHvorfor, vistHvorfor } from '../lag.js';

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
let valg = null; // huskes, så længe programmet er åbent
export const holderMed = () => valg;

// ---------- Tegningerne (viewBox 320 × 180) ----------
const svg = (alt, indhold) => `<svg viewBox="0 0 320 180" width="320" height="180" role="img" aria-label="${esc(alt)}">${indhold}</svg>`;

// En linje håndskrift: små buer, der er lidt forskellige, og et mellemrum mellem ordene
function skriblerier(x, y, bred, frø) {
  let d = '', u = x;
  for (let i = 0; u < x + bred; i++) {
    const r = (Math.sin((i + 1) * 12.9898 + frø * 78.233) * 43758.5453) % 1, h = 1.6 + 2.6 * Math.abs(r);
    if (i % (4 + (frø % 3)) === 0) { d += `M${u.toFixed(1)} ${y}`; }
    d += `q1.4 ${(-h).toFixed(1)} 2.6 0`;
    u += 2.6;
    if (i % (4 + (frø % 3)) === 3 + (frø % 3)) u += 3;
  }
  return `<path d="${d}"/>`;
}

function kuvert(a) {
  return svg(a.alt, '<path class="bv-flap-op" d="M90 92 L160 40 L230 92Z"/><rect class="bv-papir" x="90" y="92" width="140" height="78"/>'
    + `<g class="bv-brev"><rect class="bv-ark" x="100" y="98" width="120" height="68"/><text x="211" y="112" text-anchor="end">${esc(a.dato)}</text><g class="bv-skrift">${[124, 134, 144, 154].map((y, i) => skriblerier(109, y, i === 3 ? 48 : 96, i + 2)).join('')}</g></g>`
    + '<path class="bv-lomme" d="M90 92 L90 170 L230 170 L230 92 L160 142Z"/><path d="M90 170 L146 132 M230 170 L174 132"/>'
    + '<path class="bv-flap-ned" d="M90 92 L160 146 L230 92Z"/>');
}

// 1927: først to tankebobler, og så lys gennem væggen med ét eller to huller. Skærmens lys er regnet som cos² i en bred bue
const boble = (id, x, y, huller) => `<g class="bv-boble" data-tanke="${id}"><path class="bv-ark" d="M${x - 46} ${y + 6}c-14 -6 -10 -28 8 -26 4 -20 34 -24 44 -10 16 -10 38 2 34 18 16 6 10 30 -8 28 -8 14 -32 14 -40 4 -14 10 -36 4 -38 -14Z"/>`
  + `<circle class="bv-ark" cx="${x - 26}" cy="${y + 42}" r="5"/><circle class="bv-ark" cx="${x - 36}" cy="${y + 56}" r="3"/>`
  + `<g class="bv-lyslinje"><path d="M${x - 28} ${y}H${x - 8}M${x - 14} ${y - 5}l6 5-6 5"/></g><path class="bv-tyk" d="M${x} ${y - 20}V${y - (huller === 1 ? 4 : 11)}${huller === 2 ? `M${x} ${y - 5}V${y + 5}` : ''}M${x} ${y + (huller === 1 ? 4 : 11)}V${y + 20}"/></g>`;
function skærm(to) {
  let s = '';
  for (let y = 24; y < 156; y += 2) {
    const u = (y + 1 - 90) / 66, bred = Math.exp(-3.2 * u * u), lys = to ? bred * Math.cos(u * 11) ** 2 : bred;
    s += `<rect x="276" y="${y}" width="16" height="2.1" opacity="${lys.toFixed(2)}"/>`;
  }
  return s;
}
function morgen(a) {
  const S = a.skilte;
  const forsøg = (to) => {
    const h = to ? [72, 108] : [90];
    const væg = `M150 22V${h[0] - 6}${to ? `M150 ${h[0] + 6}V${h[1] - 6}` : ''}M150 ${h[h.length - 1] + 6}V158`;
    return `<g class="bv-forsøg" data-forsøg="${to ? 'to' : 'et'}"><g class="bv-lyslinje"><path d="M30 90H138M128 84l10 6-10 6"/>${h.map((y) => [16, 32, 48, 64, 80, 96].map((r) => `<path class="bv-bue" d="M${(150 + r * 0.64).toFixed(1)} ${(y - r * 0.77).toFixed(1)}A${r} ${r} 0 0 1 ${(150 + r * 0.64).toFixed(1)} ${(y + r * 0.77).toFixed(1)}"/>`).join('')).join('')}</g>`
      + `<path class="bv-væg bv-skygge" d="${væg}"/><path class="bv-væg bv-tyk" d="${væg}"/>`
      // Skubbet: en lille pil ved væggen (Einsteins måling)
      + '<path class="bv-skub" d="M136 48V28M131 35l5-7 5 7"/>'
      + `<rect class="bv-ark" x="276" y="24" width="16" height="132"/><g class="bv-stribet">${skærm(to)}</g><g class="bv-udvisket">${skærm(false)}</g><rect class="bv-ramme" x="276" y="24" width="16" height="132"/>`
      + `<text x="30" y="78">${esc(S.lys)}</text><text x="150" y="173" text-anchor="middle">${esc(S.væg)}</text><text x="284" y="173" text-anchor="middle">${esc(S.skærm)}</text></g>`;
  };
  return svg(a.alt, `<g class="bv-bobler">${boble('et', 92, 76, 1)}${boble('to', 236, 76, 2)}</g>${forsøg(false)}${forsøg(true)}`);
}

function kasse(a) {
  const fjeder = Array.from({ length: 8 }, (_, i) => `L${i % 2 ? 151 : 169} ${20 + i * 5}`).join('');
  const mærker = Array.from({ length: 12 }, (_, i) => { const v = i * Math.PI / 6; return `M${(160 + 20 * Math.sin(v)).toFixed(1)} ${(112 - 20 * Math.cos(v)).toFixed(1)}L${(160 + 23 * Math.sin(v)).toFixed(1)} ${(112 - 23 * Math.cos(v)).toFixed(1)}`; }).join('');
  return svg(a.alt, '<path class="bv-tyk" d="M70 12H200M78 12V172M56 172H104"/>'
    + `<g class="bv-fjeder"><path d="M160 12V17${fjeder}L160 58V66"/></g>`
    + '<path d="M250 78h8M250 92h8M250 106h8M250 120h8M250 134h8M250 148h8M258 70V156"/>'
    + '<g class="bv-lyskugle"><circle class="bv-glød" cx="196" cy="112" r="13"/><circle cx="196" cy="112" r="5"/></g>'
    + `<g class="bv-kasse"><rect class="bv-ark bv-tyk" x="116" y="66" width="88" height="86"/><path d="M204 134h44M242 130l6 4-6 4"/><circle class="bv-ark" cx="160" cy="112" r="26"/><path d="${mærker}"/><path class="bv-viser" d="M160 112V94"/><path class="bv-tyk" d="M160 112L171 118"/><circle class="bv-prik" cx="160" cy="112" r="2"/><path class="bv-låge" d="M204 100V124"/><path d="M160 152v8M150 160h20v12h-20Z"/></g>`);
}

const ark = (a) => `<div class="bv-arkene" role="group" aria-label="${esc(a.alt)}">${a.ark.map((x) => `<button class="bv-artikel" data-ark="${x.id}" aria-expanded="false"><span class="bv-overskrift" lang="en">${esc(a.overskrift)}</span><span class="bv-hvem">${esc(x.hvem)}</span><span class="bv-linjer" aria-hidden="true"></span><span class="bv-svar" hidden><b>${esc(x.svar)}</b>${esc(x.tekst)}</span></button>`).join('')}</div>`;
const TEGNING = { 1920: kuvert, 1927: morgen, 1930: kasse, 1935: ark };

// ---------- Opslaget ----------
export function lavVen(felt, { rolig = false, tekster: T, påVidere = null } = {}) {
  const V = T.valg, faner = [...T.år.map((a) => a.id), 'valg'];
  let her = null; // det åbne årstal, 'valg' eller null (kun fotoet)
  let tanke = null; // 1927
  const gjort = new Set(), set = new Set();

  felt.classList.add('tg-felt');
  felt.innerHTML = `<div class="bv${rolig ? ' bv-rolig' : ''}">`
    + `<figure class="bv-foto"><img src="${esc(T.foto.fil)}" alt="${esc(T.foto.alt)}" width="${T.foto.bredde}" height="${T.foto.højde}" decoding="async"><figcaption>${esc(T.foto.tekst)}</figcaption></figure>`
    + `<div class="bv-aar" role="group" aria-label="${esc(T.gruppe)}">${T.år.map((a) => `<button class="bv-fane" data-aar="${a.id}" aria-pressed="false">${a.id}</button>`).join('')}<button class="bv-fane bv-du" data-aar="valg" aria-pressed="false">${esc(V.fane)}</button></div>`
    + '<div class="bv-tegning" hidden></div><div class="bv-ord" aria-live="polite"></div></div>';
  const $ = (s) => felt.querySelector(s);
  const boks = $('.bv'), tegning = $('.bv-tegning'), ord = $('.bv-ord'), img = $('.bv-foto img');
  // Fotoet toner ind, når det er hentet (som portrættet på forsiden)
  if (!img.complete) {
    img.classList.add('henter');
    for (const h of ['load', 'error']) img.addEventListener(h, () => img.classList.remove('henter'), { once: true });
  }

  const år = (id) => T.år.find((a) => a.id === id);
  const færdig = (id) => (id === '1927' ? tanke !== null : gjort.has(id));
  function videre(id) {
    const næste = T.år[T.år.findIndex((a) => a.id === id) + 1];
    return `<button class="knap bv-videre${færdig(id) ? ' vigtig' : ''}" data-aar="${næste?.id ?? 'valg'}">${esc(næste ? `${næste.id}: ${næste.navn}` : V.spørg)} ›</button>`;
  }
  function visOrd() {
    if (!her) {
      ord.innerHTML = `<p class="bv-linje">${esc(T.linje)}</p><p>${esc(T.intro)}</p><p class="bv-gør">${esc(T.vælg)}</p>`;
    } else if (her === 'valg') {
      const s = V.svar.find((x) => x.id === valg);
      ord.innerHTML = `<p>${esc(V.tekst)}</p><p class="bv-linje">${esc(V.spørg)}</p>`
        + `<div class="bv-knapper"><div class="bv-valg" role="group" aria-label="${esc(V.spørg)}">${V.svar.map((x) => `<button class="knap bv-gør-knap" data-valg="${x.id}" aria-pressed="${x.id === valg}">${esc(x.tekst)}</button>`).join('')}</div>${påVidere ? `<button class="knap bv-videre${s ? ' vigtig' : ''}" data-videre>${esc(V.videre)} ›</button>` : ''}</div>`
        + `<p class="bv-svaret">${esc(s?.linje ?? '')} <span>${esc(V.lille)}</span></p><button class="hvorfor bv-spørg" aria-expanded="false">${esc(V.hvorfor.spørgsmål)}</button>`;
    } else {
      const a = år(her), klar = færdig(her), t = a.tanker?.find((x) => x.id === tanke);
      const knapper = a.tanker ? a.tanker.map((x) => `<button class="knap bv-gør-knap" data-tanke="${x.id}" aria-pressed="${x.id === tanke}">${esc(x.knap)}</button>`).join('')
        : a.knap && (!klar || a.igen) ? `<button class="knap bv-gør-knap" data-gør>${esc(klar ? a.igen : a.knap)}</button>` : '';
      const tekst = t ? `<p><b>${esc(a.navne.einstein)}:</b> ${esc(t.einstein)}</p><p class="bv-bohr"><b>${esc(a.navne.bohr)}:</b> ${esc(t.bohr)}</p>` : `<p>${esc(klar && a.efter ? a.efter : a.tekst)}</p>`;
      ord.innerHTML = `<h4>${a.id}: ${esc(a.navn)}</h4>${tekst}${a.lille && klar ? `<p class="bv-lille">${esc(a.lille)}</p>` : ''}<div class="bv-knapper">${knapper}${videre(her)}</div>`;
    }
  }
  // Skriver ordene om uden at tabe tastaturets fokus
  function skrivOm() {
    const f = document.activeElement, i = ord.contains(f) ? [...ord.querySelectorAll('button')].indexOf(f) : -1;
    visOrd();
    if (i >= 0) { const k = [...ord.querySelectorAll('button')]; (k[Math.min(i, k.length - 1)])?.focus({ preventScroll: true }); }
  }

  // På en lille skærm kan ordene være rullet op: Tegningen skal kunne ses, når den bevæger sig
  const tilTegningen = () => felt.scrollTo({ top: 0, behavior: rolig ? 'auto' : 'smooth' });

  function vis(id) {
    her = faner.includes(id) ? id : null;
    lukHvorfor();
    tanke = null;
    // Tegningen begynder forfra, hver gang årstallet åbnes
    if (her) { gjort.delete(her); set.add(her); }
    boks.dataset.aar = her ?? '';
    for (const f of felt.querySelectorAll('.bv-fane')) {
      f.setAttribute('aria-pressed', String(f.dataset.aar === her));
      f.classList.toggle('set', set.has(f.dataset.aar));
    }
    const a = år(her);
    tegning.hidden = !a;
    tegning.className = 'bv-tegning';
    delete tegning.dataset.tanke; // ellers tager tanken fra 1927 trykket på kassen og kuverten
    tegning.innerHTML = a ? TEGNING[a.id](a) : '';
    visOrd();
    felt.scrollTop = 0;
  }
  function gør() {
    if (her !== '1920' && her !== '1930') return;
    const igen = gjort.has(her);
    if (igen && her === '1920') return;
    gjort.add(her);
    if (igen) { tegning.classList.remove('gjort'); void tegning.offsetWidth; } // kassen: samme bevægelse forfra
    tegning.classList.add('gjort');
    if (her === '1930') { if (!rolig) lyd.streng(3); } else lyd.klik();
    skrivOm();
    tilTegningen();
  }
  function visTanke(id) {
    if (her !== '1927' || !år('1927').tanker.some((x) => x.id === id)) return;
    tanke = id;
    tegning.classList.remove('gjort');
    tegning.dataset.tanke = id;
    void tegning.offsetWidth;
    tegning.classList.add('gjort');
    lyd.klik();
    skrivOm();
    tilTegningen();
  }
  function visArk(id) {
    const k = tegning.querySelector(`[data-ark="${id}"]`);
    if (!k) return;
    k.setAttribute('aria-expanded', 'true');
    k.querySelector('.bv-svar').hidden = false;
    lyd.klik();
    if (tegning.querySelectorAll('[aria-expanded="true"]').length === 2 && !gjort.has('1935')) { gjort.add('1935'); skrivOm(); }
  }
  function vælg(id) {
    if (!V.svar.some((x) => x.id === id)) return;
    valg = id;
    lyd.klik();
    skrivOm();
  }

  const klik = (h) => {
    const k = h.target.closest('button, [data-tanke]');
    if (k?.dataset.aar) {
      const fane = k.classList.contains('bv-fane');
      lyd.klik();
      vis(fane && k.dataset.aar === her ? null : k.dataset.aar); // et tryk på det åbne årstal viser fotoet igen
      if (!fane) $(`.bv-fane[data-aar="${her}"]`).focus({ preventScroll: true }); // "Næste"-knappen findes ikke længere
    } else if (k?.dataset.tanke) visTanke(k.dataset.tanke);
    else if (k?.dataset.ark) visArk(k.dataset.ark);
    else if (k?.dataset.valg) vælg(k.dataset.valg);
    else if (k?.hasAttribute('data-videre')) påVidere(); // til "Svarsedlerne" (B6), også uden et valg
    else if (k?.classList.contains('bv-spørg')) {
      if (k.getAttribute('aria-expanded') === 'true' && vistHvorfor()) lukHvorfor();
      else visHvorfor(V.hvorfor, k);
    } else if (k?.hasAttribute('data-gør') || h.target.closest('.bv-tegning svg')) gør(); // man kan også trykke på selve tegningen
  };
  felt.addEventListener('click', klik);
  visOrd();

  return {
    // Piletasterne på et årstal går til det næste årstal. Ellers bladrer de i bogen
    tast(retning, mål) {
      const i = faner.indexOf(mål?.closest?.('.bv-fane')?.dataset.aar);
      if (i < 0) return false;
      const ny = faner[Math.max(0, Math.min(faner.length - 1, i + retning))];
      if (ny !== her) vis(ny);
      $(`.bv-fane[data-aar="${ny}"]`).focus({ preventScroll: true });
      return true;
    },
    fjern() {
      felt.removeEventListener('click', klik);
      lukHvorfor();
    },
    test: { vis, gør, visTanke, visArk, vælg, tilstand: () => ({ her, tanke, valg, gjort: [...gjort], foto: img.complete && img.naturalWidth > 0, fil: img.getAttribute('src') }) },
  };
}
