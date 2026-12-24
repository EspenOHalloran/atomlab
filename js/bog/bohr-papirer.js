// Opslaget "Artiklen fra 1913" i bogen om Niels Bohr (Opdagelserne, docs/drejebog-bohr.md, afsnit 9, B7 24. december 2026).
// To ark i vores egen opsætning i stedet for fotos af siderne, for artiklen er beskyttet til og med 2032:
//   citater  tre korte steder på engelsk med en lille figur. Et tryk giver oversættelsen i panelet ved siden af (js/bog.js)
//   ringe    Bohrs ringe for grundstof 1-11 ved siden af i dag. Man begynder med at finde fejlen i neon
//
// lavArk(side, { ark, steder, forklaring, rolig, tekster }) tegner arket og giver { fjern, tast, test } til klodsen "sider" i
// js/bog.js. ark er sidens plads, steder er pladsen til knapper, og forklaring er teksten under dem. Teksterne og skemaet
// (RINGE_1913) står i js/data/opdagelser/bohr.js, og ringene i dag kommer fra skaller() i js/data/grundstoffer.js.
//
// Bevægelsen er fejlen: Tegningen "I dag" begynder som Bohrs, og de elektroner, der stod forkert, glider ud på deres plads.
// Det, tegningen snyder med: Ringene er lige langt fra hinanden, og elektronerne løber ikke rundt i ringe (står på siden).

import { lyd } from '../lyd.js';
import { visHvorfor, lukHvorfor, vistHvorfor } from '../lag.js';
import { GRUNDSTOFFER, skaller } from '../data/grundstoffer.js';
import { lysFarve } from '../data/lysfarve.js';
import { RINGE_1913, passerIDag, STJERNE, UDSNIT, HOP, hopLys } from '../data/opdagelser/bohr.js';

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const NEON = 10;
// Huskes, så længe programmet er åbent: det valgte grundstof, om fejlen i neon er fundet, og hvilke man har set
const husk = { nr: NEON, løst: false, set: new Set() };

// ---------- Ark 1: de små figurer ved citaterne (viewBox 64 × 64). Kun lyset har farve ----------
const rgb = (nm) => `rgb(${lysFarve(nm).map((x) => Math.round(x * 255)).join(',')})`;
const FIGUR = {
  // Elektronen nærmer sig kernen i en spiral
  faldet() {
    let d = '';
    for (let i = 0; i <= 150; i++) {
      const t = i / 150, r = 28 * Math.cbrt(1 - t * 0.985), v = -1.2 + t * 19;
      d += `${i ? 'L' : 'M'}${(32 + r * Math.cos(v)).toFixed(1)} ${(32 + r * Math.sin(v)).toFixed(1)}`;
    }
    return `<path d="${d}"/><circle class="bp-fyldt" cx="32" cy="32" r="3.6"/><circle class="bp-fyldt" cx="${(32 + 28 * Math.cos(-1.2)).toFixed(1)}" cy="${(32 + 28 * Math.sin(-1.2)).toFixed(1)}" r="2.6"/>`;
  },
  // Et hop fra ring 3 til ring 2, og lyset fra det
  modet: () => `<circle cx="20" cy="44" r="13"/><path d="M20 15A29 29 0 0 1 49 44"/><circle class="bp-fyldt" cx="20" cy="44" r="3.6"/><path d="M40 24L31 33M31 27.5V33H36.5"/><path class="bp-lys" style="stroke:${rgb(hopLys(...HOP[0]))}" d="M36 21q3 -5 6 -2t6 -2t6 -2t6 -2"/>`,
  // Stjernens fem streger, og hver anden er også hydrogens
  stjernen: () => `<rect class="bp-nat" x="3" y="12" width="58" height="28" rx="2"/>${STJERNE.map((nm, i) => {
    const x = (7 + (50 * (UDSNIT[0] - nm)) / (UDSNIT[0] - UDSNIT[1])).toFixed(1);
    return `<path class="bp-lys" style="stroke:${rgb(nm)}" d="M${x} 14V38"/>${i % 2 ? '' : `<path d="M${x} 44V52"/>`}`;
  }).join('')}`,
};

function lavCitater(side, { ark, tekster: T }) {
  ark.innerHTML = `<p class="bp-maerke">${esc(T.mærke)}</p><h4 class="bp-titel" lang="en">${esc(side.titel)}</h4><p class="bp-af" lang="en">${esc(side.af)}</p>`
    + side.steder.map((s) => `<button class="bp-citat" data-sted="${s.id}" aria-pressed="false"><svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">${FIGUR[s.id]()}</svg><span><small>${esc(s.navn)} · ${esc(s.hvor)}</small><q lang="en">${esc(s.latin)}</q></span></button>`).join('');
  return { fjern() {}, test: { slags: 'citater' } };
}

// ---------- Ark 2: ringene ----------
const RADIUS = [31, 61, 90];
const GRÆNSER = [0, 46, 76, 100]; // hvor fingeren rammer hver ring
const TID = 1.7; // sekunder, elektronerne er om at finde deres plads
// Hver elektrons plads: ring for ring indefra, jævnt fordelt
const pladser = (ringe) => ringe.flatMap((n, k) => Array.from({ length: n }, (_, j) => ({ r: RADIUS[k], v: -Math.PI / 2 + k * 0.32 + (2 * Math.PI * j) / n })));
const parentes = (nr, ringe) => `${nr} (${ringe.join(', ')})`;
const jævn = (t) => t * t * (3 - 2 * t);

function lavRinge(side, { ark, steder, forklaring, rolig, tekster: T }) {
  let u = 1, fra = [], til = [], ramme = 0, sidst = 0, levende = true, vink = '';
  const navn = (nr) => GRUNDSTOFFER[nr - 1].navn;
  const gåden = () => husk.nr === NEON && !husk.løst;

  ark.innerHTML = `<p class="bp-maerke">${esc(T.mærke)}</p><h4 class="bp-titel"></h4><div class="bp-par">${['bohr', 'idag'].map((id) => `<figure class="bp-figur" data-figur="${id}"><figcaption>${esc(side.navne[id])}</figcaption>`
    + `<svg viewBox="0 0 200 200" role="img">${RADIUS.map((r) => `<circle class="bp-ring" cx="100" cy="100" r="${r}"/>`).join('')}<circle class="bp-kerne" cx="100" cy="100" r="9"/><g class="bp-elektroner"></g>${id === 'bohr' ? '<g class="bp-ram"></g>' : '<text class="bp-ukendt" x="100" y="100">?</text>'}</svg><p class="bp-tal"></p></figure>`).join('')}</div>`;
  const $ = (v) => ark.querySelector(v), figur = (id) => $(`[data-figur="${id}"]`);
  steder.innerHTML = `<div class="bp-valg" role="group" aria-label="${esc(side.vælg)}">${RINGE_1913.map((_, i) => `<button class="bp-stof" data-nr="${i + 1}" aria-label="${esc(`${navn(i + 1)}, ${side.nummer} ${i + 1}`)}"><small>${i + 1}</small>${esc(GRUNDSTOFFER[i].symbol)}<i aria-hidden="true"></i></button>`).join('')}</div>`;

  function tegnElektroner(g, p) {
    while (g.children.length < p.length) g.append(document.createElementNS('http://www.w3.org/2000/svg', 'circle'));
    while (g.children.length > p.length) g.lastChild.remove();
    p.forEach(({ r, v }, i) => {
      const c = g.children[i];
      c.setAttribute('cx', (100 + r * Math.cos(v)).toFixed(2));
      c.setAttribute('cy', (100 + r * Math.sin(v)).toFixed(2));
      c.setAttribute('r', '6.5');
    });
  }
  const visRinge = (id, antal) => figur(id).querySelectorAll('.bp-ring').forEach((c, k) => c.classList.toggle('væk', k >= antal));
  function tegnIDag() {
    // Elektronerne slipper én efter én, så man kan følge dem
    const p = til.map((b, i) => {
      const a = fra[i], t = jævn(Math.min(1, Math.max(0, (u * 1.5 - (i / til.length) * 0.5))));
      let dv = (b.v - a.v) % (2 * Math.PI);
      if (dv > Math.PI) dv -= 2 * Math.PI;
      if (dv < -Math.PI) dv += 2 * Math.PI;
      return { r: a.r + (b.r - a.r) * t, v: a.v + dv * t };
    });
    tegnElektroner(figur('idag').querySelector('.bp-elektroner'), p);
  }
  function billede(nu) {
    ramme = 0;
    if (!levende) return;
    glid(sidst ? Math.min(0.05, (nu - sidst) / 1000) : 0.016);
    sidst = nu;
    if (u < 1) ramme = requestAnimationFrame(billede);
    else sidst = 0;
  }
  function glid(dt) {
    if (u >= 1) return;
    u = Math.min(1, u + dt / TID);
    tegnIDag();
    if (u >= 1) visRinge('idag', skaller(husk.nr).length);
  }

  // ---------- Teksten ----------
  function visTekst() {
    const nr = husk.nr, ens = passerIDag(nr), alle = husk.set.size === RINGE_1913.length;
    let t;
    if (gåden()) {
      t = `<p class="bp-goer">${esc(side.find)}</p><p>${esc(side.parentes)}</p>${vink ? `<p class="bp-vink">${esc(vink)}</p>` : ''}<button class="knap bp-vis" data-vis>${esc(side.vis)}</button>`;
    } else {
      t = `<p class="bs-navn">${esc(ens ? side.ens : side.fejl.replace('{n}', RINGE_1913[nr - 1][0]))}</p>`
        + `<p>${esc(alle ? side.alle : side.prøv)}</p>${nr === NEON ? `<p><button class="link-knap" data-gaa="${esc(side.byg.gaa)}">${esc(side.byg.tekst)} ›</button></p>` : ''}${husk.løst ? `<button class="hvorfor" data-pille aria-expanded="false">${esc(side.hvorfor.spørgsmål)}</button>` : ''}`
        + `<p class="bp-aerligt">${esc(side.ærligt)}</p>`;
    }
    forklaring.innerHTML = t;
  }
  function visKnapper() {
    for (const k of steder.querySelectorAll('.bp-stof')) {
      const nr = +k.dataset.nr, set = husk.set.has(nr);
      k.setAttribute('aria-pressed', String(nr === husk.nr));
      k.classList.toggle('ens', set && passerIDag(nr));
      k.classList.toggle('ikke', set && !passerIDag(nr));
      k.querySelector('i').textContent = set ? (passerIDag(nr) ? '✓' : '≠') : '';
    }
  }

  // ---------- Et grundstof ----------
  function vis(nr) {
    if (!RINGE_1913[nr - 1]) return;
    lukHvorfor();
    husk.nr = nr;
    vink = '';
    const før = RINGE_1913[nr - 1], nu = skaller(nr), skjult = gåden();
    if (!skjult) husk.set.add(nr);
    $('.bp-titel').textContent = `${navn(nr)}, ${side.nummer} ${nr}`;
    forklaring.parentElement.classList.toggle('bp-leder', skjult); // opgaven står over grundstofferne, til fejlen er fundet
    // Med to ringe er tegningen zoomet ind, så den er stor nok på en telefon. Begge tegninger har altid samme mål
    const kant = Math.max(før.length, nu.length) > 2 ? 0 : 27;
    for (const s of ark.querySelectorAll('.bp-figur svg')) s.setAttribute('viewBox', `${kant} ${kant} ${200 - 2 * kant} ${200 - 2 * kant}`);
    const b = figur('bohr'), i = figur('idag');
    visRinge('bohr', før.length);
    tegnElektroner(b.querySelector('.bp-elektroner'), pladser(før));
    b.querySelector('.bp-tal').textContent = parentes(nr, før);
    b.querySelector('svg').setAttribute('aria-label', `${side.navne.bohr}: ${før.join(', ')}`);
    b.classList.toggle('for-mange', !skjult && !passerIDag(nr));
    // Ringene er kun knapper, mens man leder efter fejlen
    b.querySelector('svg').setAttribute('role', skjult ? 'group' : 'img');
    b.querySelector('.bp-ram').innerHTML = skjult ? før.map((n, k) => `<circle role="button" tabindex="0" data-ring="${k}" aria-label="${esc(side.ringe[k].replace('{n}', n))}" cx="100" cy="100" r="${(GRÆNSER[k] + GRÆNSER[k + 1]) / 2}" stroke-width="${GRÆNSER[k + 1] - GRÆNSER[k]}"/>`).join('') : '';
    i.classList.toggle('skjult-tegning', skjult);
    i.querySelector('.bp-tal').textContent = skjult ? '?' : parentes(nr, nu);
    i.querySelector('svg').setAttribute('aria-label', skjult ? side.navne.idag : `${side.navne.idag}: ${nu.join(', ')}`);
    fra = pladser(før);
    til = pladser(nu);
    u = rolig || passerIDag(nr) || skjult ? 1 : 0;
    visRinge('idag', skjult ? 0 : u < 1 ? Math.max(før.length, nu.length) : nu.length);
    if (skjult) tegnElektroner(i.querySelector('.bp-elektroner'), []);
    else tegnIDag();
    if (u < 1 && !ramme) { sidst = 0; ramme = requestAnimationFrame(billede); }
    visKnapper();
    visTekst();
    forklaring.parentElement.scrollTop = 0; // på en telefon på langs ruller panelet for sig selv
  }
  function løs() {
    husk.løst = true;
    vis(NEON);
    lyd.klaret();
    ark.scrollIntoView({ block: 'nearest', behavior: rolig ? 'auto' : 'smooth' }); // på en telefon: bevægelsen kan ses
  }
  function trykRing(k) {
    if (!gåden()) return;
    if (k === 0) { løs(); return; }
    lyd.klik();
    vink = side.vink;
    visTekst();
  }

  const klik = (h) => {
    const ring = h.target.closest('[data-ring]'), k = h.target.closest('button');
    if (ring) trykRing(+ring.dataset.ring);
    else if (k?.dataset.nr) { lyd.klik(); vis(+k.dataset.nr); }
    else if (k?.hasAttribute('data-vis')) {
      løs();
      steder.querySelector(`[data-nr="${NEON}"]`).focus({ preventScroll: true }); // knappen er væk nu
    } else if (k?.hasAttribute('data-pille')) {
      if (k.getAttribute('aria-expanded') === 'true' && vistHvorfor()) lukHvorfor();
      else visHvorfor(side.hvorfor, k);
    }
  };
  const tasten = (h) => {
    const ring = h.target.closest?.('[data-ring]');
    if (!ring || (h.key !== 'Enter' && h.key !== ' ')) return;
    h.preventDefault();
    trykRing(+ring.dataset.ring);
    if (husk.løst) steder.querySelector(`[data-nr="${NEON}"]`).focus({ preventScroll: true });
  };
  const dele = [ark, steder, forklaring];
  for (const d of dele) d.addEventListener('click', klik);
  ark.addEventListener('keydown', tasten);
  vis(husk.nr);

  return {
    fjern() {
      levende = false;
      cancelAnimationFrame(ramme);
      for (const d of dele) d.removeEventListener('click', klik);
      ark.removeEventListener('keydown', tasten);
      forklaring.parentElement.classList.remove('bp-leder');
      lukHvorfor();
    },
    // Piletasterne på et grundstof går til det næste. Ellers bladrer de i bogen
    tast(retning, mål) {
      const nr = +mål?.closest?.('.bp-stof')?.dataset.nr;
      if (!nr) return false;
      const ny = Math.max(1, Math.min(RINGE_1913.length, nr + retning));
      if (ny !== husk.nr) vis(ny);
      steder.querySelector(`[data-nr="${ny}"]`).focus({ preventScroll: true });
      return true;
    },
    test: {
      slags: 'ringe', vis, trykRing,
      spol: (sek) => { for (let i = 0; i < sek / 0.02; i++) glid(0.02); },
      // Elektronerne i hver ring, talt på tegningen
      tilstand: () => ({
        nr: husk.nr, løst: husk.løst, set: [...husk.set], u,
        ...Object.fromEntries(['bohr', 'idag'].map((id) => {
          const n = [0, 0, 0];
          for (const c of figur(id).querySelectorAll('.bp-elektroner circle')) { const r = Math.hypot(c.getAttribute('cx') - 100, c.getAttribute('cy') - 100), k = RADIUS.findIndex((x) => Math.abs(x - r) < 0.5); if (k >= 0) n[k]++; }
          return [id, n.filter(Boolean)];
        })),
      }),
    },
  };
}

export const lavArk = (side, valg) => (side.ark === 'ringe' ? lavRinge : lavCitater)(side, valg);
