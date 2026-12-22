// UDKAST: Ture-kortet i ringen, tre forslag (?udkast=1, 2 eller 3). Kun det valgte bliver, og stilen flytter til style.css.
import { lyd } from './lyd.js';
import { forløbTaget } from './fremgang.js';
import { åbnForløb } from './gaa.js';
import { FORLØB, verdenFor, næsteTur, forløbMed } from './data/forloeb/liste.js';

const UDKAST = new URLSearchParams(location.search).get('udkast') ?? '3';
const BLAND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h3.5c5 0 5.5 10 10.5 10h4M3 17h3.5c1.8 0 3-1.3 4-3M14 9.5c.8-1.5 1.7-2.5 3-2.5h4M18 4l3 3-3 3M18 14l3 3-3 3"/></svg>';
let el = null;
let vist = null;

const billede = (id) => `billeder/ture/${id}.jpg`;

function næste() {
  const tagne = FORLØB.filter((f) => forløbTaget(f.id));
  if (!tagne.length) return FORLØB[0];
  let gemt = {};
  try { gemt = JSON.parse(localStorage.getItem('atomlabFremgang')).forløb; } catch { /* tom */ }
  const sidst = tagne.reduce((a, b) => (gemt[b.id].taget >= gemt[a.id].taget ? b : a));
  return næsteTur(sidst.id, forløbTaget);
}

const TEKST = `<span class="tk-lille"></span><strong class="tk-navn"></strong><small class="tk-om"></small>`;
const KNAPPER = `<div class="tk-knapper"><button class="tk-start"><span aria-hidden="true">▶\uFE0E</span>Start</button><button class="tk-bland">${BLAND}Overrask mig</button></div>`;

export function lavTureKort(v) {
  document.head.insertAdjacentHTML('beforeend', `<style>${STIL}</style>`);
  el = document.createElement('div');
  el.className = `verden ture-kort tk-${UDKAST}`;
  el.dataset.verden = v.id;
  el.setAttribute('role', 'group');
  el.setAttribute('aria-label', v.navn);
  const ikon = '<span class="kort-ikon verden-ikon ikon-v-ture" aria-hidden="true"></span>';
  if (UDKAST === '1') el.innerHTML = `${ikon}<canvas class="tk-rute" aria-hidden="true"></canvas><div class="tk-steder" aria-hidden="true"></div><i class="tk-fyr" aria-hidden="true"></i><div class="tk-tekst">${TEKST}</div>${KNAPPER}`;
  if (UDKAST === '2') el.innerHTML = `${ikon}<div class="tk-bag b2"><img alt=""></div><div class="tk-bag b1"><img alt=""></div><div class="tk-plakat"><img alt=""><div class="tk-skygge"></div><div class="tk-tekst">${TEKST}</div>${KNAPPER}</div>`;
  if (UDKAST === '3') el.innerHTML = `${ikon}<div class="tk-portal"><i class="tk-halo"></i><i class="tk-hvirvel"></i><div class="tk-rude"><img alt=""><div class="tk-skygge"></div></div><i class="tk-strøm"></i><div class="tk-lys"></div><div class="tk-tekst">${TEKST}</div></div>${KNAPPER}`;
  el.querySelector('.tk-start').addEventListener('click', () => { lyd.klik(); åbnForløb(vist.del, vist.id); });
  return el;
}

export function startTureKort() {
  vist = næste();
  const nr = FORLØB.indexOf(vist);
  const ny = !FORLØB.some((f) => forløbTaget(f.id));
  el.querySelector('.tk-lille').textContent = ny ? 'Start her' : 'Næste tur';
  el.querySelector('.tk-navn').textContent = vist.titel;
  el.querySelector('.tk-om').textContent = `${verdenFor(vist).navn} · ${vist.trin.length} trin`;
  const b = el.querySelectorAll('img');
  if (UDKAST === '2') { b[0].src = billede('opskriften'); b[1].src = billede('under-isen'); b[2].src = billede(vist.id); }
  if (UDKAST === '3') { b[0].src = billede(vist.id); lys(nr); }
  if (UDKAST === '1') rute(nr);
}

// Udkast 3: 26 lys rundt på kanten
function lys(nr) {
  el.querySelector('.tk-lys').innerHTML = FORLØB.map((f, i) => {
    const v = (i / FORLØB.length) * 2 * Math.PI;
    return `<i class="${i === nr ? 'nu' : forløbTaget(f.id) ? 'taget' : ''}" style="left:${(50 + 47.6 * Math.sin(v)).toFixed(2)}%;top:${(50 - 47.6 * Math.cos(v)).toFixed(2)}%"></i>`;
  }).join('');
}

// Udkast 1: ruten fra atomkernen til galaksen
function rute(nr) {
  const c = el.querySelector('.tk-rute');
  const [W, H] = [290, 250];
  c.width = W * 2; c.height = H * 2;
  const g = c.getContext('2d');
  g.scale(2, 2);
  let frø = 7;
  const r = () => { frø = (frø * 16807) % 2147483647; return frø / 2147483647; };
  const skær = (x, y, rad, f) => { const q = g.createRadialGradient(x, y, 0, x, y, rad); q.addColorStop(0, f); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H); };
  g.globalCompositeOperation = 'lighter';
  skær(232, 40, 150, 'rgba(150,90,255,0.42)'); skær(60, 190, 150, 'rgba(40,150,255,0.35)'); skær(150, 110, 120, 'rgba(255,90,180,0.14)');
  for (let i = 0; i < 150; i++) { g.fillStyle = `rgba(220,235,255,${0.2 + r() * 0.7})`; const s = r() * 1.1 + 0.2; g.fillRect(r() * W, r() * H, s, s); }
  // Galaksen
  for (let i = 0; i < 900; i++) {
    const a = r() ** 0.7 * 44, v = Math.log(a / 3 + 1) * 3.1 + (i % 2) * Math.PI + (r() - 0.5) * 0.7;
    const [x, y] = [a * Math.cos(v), a * Math.sin(v) * 0.45];
    g.fillStyle = a < 9 ? 'rgba(255,225,170,0.6)' : i % 9 ? 'rgba(170,190,255,0.5)' : 'rgba(255,150,210,0.7)';
    g.fillRect(232 + x * 0.95 - y * 0.3, 42 + y + x * -0.25, 1, 1);
  }
  skær(232, 42, 20, 'rgba(255,235,200,0.75)');
  // Vejen: en S-kurve i perspektiv, bred ved kernen og smal ved galaksen
  const p = (t) => {
    const [x0, y0, x1, y1, x2, y2, x3, y3] = t < 0.5 ? [40, 196, 150, 214, 300, 176, 210, 138] : [210, 138, 120, 100, 96, 74, 232, 42];
    const u = t < 0.5 ? t * 2 : t * 2 - 1, w = 1 - u;
    return [w ** 3 * x0 + 3 * w * w * u * x1 + 3 * w * u * u * x2 + u ** 3 * x3, w ** 3 * y0 + 3 * w * w * u * y1 + 3 * w * u * u * y2 + u ** 3 * y3];
  };
  const ton = (t) => { const s = [[127, 247, 255], [140, 123, 255], [255, 123, 192]]; const k = Math.min(1.999, t * 2), i = Math.floor(k), f = k - i; return s[i].map((q, j) => Math.round(q + (s[i + 1][j] - q) * f)); };
  const bred = (t) => 13 * (1 - t) ** 1.3 + 1.4;
  // Gløden: bløde pletter langs vejen, og vejen selv som et bånd (en flade mellem to kanter), så der ingen samlinger er
  for (let i = 0; i <= 90; i++) { const t = i / 90, [x, y] = p(t); skær(x, y, bred(t) * 3.2 + 3, `rgba(${ton(t)},0.09)`); }
  const bånd = (b, f) => {
    const [v, h] = [[], []];
    for (let i = 0; i <= 200; i++) {
      const t = i / 200, [x, y] = p(t), [x2, y2] = p(Math.min(1, t + 0.004)), [x1, y1] = p(Math.max(0, t - 0.004));
      const l = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / l, ny = (x2 - x1) / l, w = (bred(t) * b) / 2;
      v.push([x + nx * w, y + ny * w]); h.unshift([x - nx * w, y - ny * w]);
    }
    const q = g.createLinearGradient(40, 200, 232, 42);
    for (const t of [0, 0.25, 0.5, 0.75, 1]) q.addColorStop(t, `rgba(${ton(t)},${f})`);
    g.fillStyle = q; g.beginPath(); [...v, ...h].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.fill();
  };
  bånd(1, 0.55); bånd(0.3, 0.8);
  skær(40, 196, 46, 'rgba(255,120,80,0.6)');
  g.globalCompositeOperation = 'source-over';
  for (const [x, y, f] of [[-7, -5, 0], [6, -7, 1], [-2, 6, 1], [9, 4, 0], [1, -1, 0], [-10, 4, 1]]) {
    const q = g.createRadialGradient(40 + x - 2, 196 + y - 3, 1, 40 + x, 196 + y, 8);
    q.addColorStop(0, f ? '#dcecff' : '#ffb0a8'); q.addColorStop(1, f ? '#4668d8' : '#d42f2f');
    g.fillStyle = q; g.beginPath(); g.arc(40 + x, 196 + y, 7.5, 0, 7); g.fill();
  }
  const steder = [];
  FORLØB.forEach((f, i) => {
    const t = 0.12 + 0.82 * (i / 25) ** 0.85, [x, y] = p(t), s = 1.6 + 4.6 * (1 - t) ** 1.2;
    const taget = forløbTaget(f.id);
    if (taget) { g.globalCompositeOperation = 'lighter'; skær(x, y, s * 3.6, 'rgba(255,200,60,0.75)'); g.globalCompositeOperation = 'source-over'; }
    g.beginPath(); g.arc(x, y, s, 0, 7); g.fillStyle = taget ? '#ffe27a' : '#0c1230'; g.fill();
    g.lineWidth = 1.2; g.strokeStyle = taget ? '#fff3c4' : 'rgba(210,225,255,0.85)'; g.stroke();
    if (i === nr) Object.assign(el.querySelector('.tk-fyr').style, { left: `${x}px`, top: `${y}px` });
    const v = verdenFor(f).id;
    if (i === 0 || verdenFor(FORLØB[i - 1]).id !== v) {
      const [a, b] = p(t + 0.03), side = { atomer: [2, -24], kemi: [-22, -20], liv: [27, -2], elektricitet: [16, -22], rummet: [-30, 4], biblioteket: [-6, -24] }[v];
      steder.push(`<span class="kort-ikon ikon-v-${v}" style="left:${(a + side[0]).toFixed(1)}px;top:${(b + side[1]).toFixed(1)}px"></span>`);
    }
  });
  el.querySelector('.tk-steder').innerHTML = steder.join('');
}

const STIL = `
.ikon-v-ture { border-radius: 0; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 52 52' fill='none'%3E%3Cdefs%3E%3ClinearGradient id='a' x1='8' y1='46' x2='44' y2='8' gradientUnits='userSpaceOnUse'%3E%3Cstop stop-color='%237ff7ff'/%3E%3Cstop offset='.55' stop-color='%238c7bff'/%3E%3Cstop offset='1' stop-color='%23ff7bc0'/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath d='M9 43c16 3 36-2 29-11S8 24 15 15c4-5 13-6 23-5' stroke='url(%23a)' stroke-width='4.5' stroke-linecap='round'/%3E%3Ccircle cx='9' cy='43' r='5' fill='%237ff7ff'/%3E%3Ccircle cx='38' cy='31' r='3.6' fill='%23fff'/%3E%3Cpath d='M41 1l2.4 6.2 6.6.4-5.1 4.2 1.7 6.4L41 14.6l-5.6 3.6 1.7-6.4L32 7.6l6.6-.4z' fill='%23ffd43b'/%3E%3C/svg%3E") center / 100% no-repeat; }
.ture-kort .verden-ikon { display: none; }
#menu.karrusel-tilstand .menukort > .ture-kort { cursor: default; }
.ture-kort .tk-tekst { display: flex; flex-direction: column; gap: 3px; }
.ture-kort .tk-lille { font-size: 11.5px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: #9deeff; }
.ture-kort .tk-navn { font-size: 26px; font-weight: 780; line-height: 1.1; letter-spacing: -0.02em; text-wrap: balance; }
.ture-kort .tk-om { font-size: 14px; color: rgba(225, 233, 255, 0.8); }
.ture-kort .tk-knapper { display: flex; gap: 8px; align-items: center; }
.ture-kort button { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 46px; border-radius: 23px; font: inherit; font-size: 15px; white-space: nowrap; cursor: pointer; }
.ture-kort .tk-start { flex: 1 1 auto; padding: 0 18px; border: 0; background: var(--accent); color: #031018; font-size: 17px; font-weight: 750; box-shadow: 0 0 26px rgba(95, 227, 255, 0.5); }
.ture-kort .tk-bland { padding: 0 14px; border: 1px solid rgba(255, 255, 255, 0.22); background: rgba(8, 12, 28, 0.55); color: rgba(235, 240, 255, 0.95); font-size: 14px; }
.ture-kort svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
@keyframes tk-rund { to { transform: rotate(360deg); } }
@keyframes tk-puls { 50% { transform: translate(-50%, -50%) scale(1.5); opacity: 0.55; } }

/* 1 Ruten */
#menu.karrusel-tilstand .menukort > .tk-1 { padding: 0 14px 14px; justify-content: flex-end; gap: 12px; overflow: hidden; align-items: stretch; background: linear-gradient(180deg, #0b1030, #080c22 60%, #0a1028); border-color: rgba(150, 140, 255, 0.4); }
.tk-1 .tk-rute { position: absolute; left: 0; top: 0; width: 290px; height: 250px; -webkit-mask: linear-gradient(#000 80%, transparent); mask: linear-gradient(#000 80%, transparent); }
.tk-1 .tk-fyr { position: absolute; width: 22px; height: 22px; border-radius: 50%; transform: translate(-50%, -50%); background: radial-gradient(circle, #fff 0 22%, rgba(95, 227, 255, 0.9) 30%, rgba(95, 227, 255, 0.25) 55%, transparent 70%); animation: tk-puls 1.8s ease-in-out infinite; }

.tk-1 .tk-steder .kort-ikon { position: absolute; width: 52px; height: 52px; margin: -26px 0 0 -26px; transform: scale(0.5); }

/* 2 Plakaten */
#menu.karrusel-tilstand .menukort > .tk-2 { padding: 0; background: none; border: 0; box-shadow: none !important; backdrop-filter: none; -webkit-backdrop-filter: none; }
.tk-2 .tk-plakat, .tk-2 .tk-bag { position: absolute; inset: 0; border-radius: 24px; overflow: hidden; }
.tk-2 .tk-plakat { display: flex; flex-direction: column; justify-content: flex-end; gap: 14px; padding: 16px; text-align: left; border: 1.5px solid rgba(160, 240, 255, 0.6); box-shadow: 0 0 44px rgba(95, 227, 255, 0.3), 0 30px 60px -20px #000; }
.tk-2 .tk-bag { border: 1px solid rgba(255, 255, 255, 0.28); box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6); }
.tk-2 .b1 { transform: translate(34px, -6px) rotate(9deg) scale(0.95); }
.tk-2 .b2 { transform: translate(-34px, -6px) rotate(-9deg) scale(0.95); }
.tk-2 img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.tk-2 .tk-bag img { filter: brightness(0.85); }
.tk-2 .tk-skygge { position: absolute; inset: 0; background: linear-gradient(180deg, transparent 50%, rgba(3, 5, 16, 0.66) 70%, rgba(3, 5, 16, 0.92)); }
.tk-2 .tk-tekst, .tk-2 .tk-knapper { position: relative; }
.tk-2 .tk-navn { font-size: 31px; line-height: 1.04; text-shadow: 0 2px 18px rgba(0, 0, 0, 0.8); }

/* 3 Portalen */
#menu.karrusel-tilstand .menukort > .tk-3 { padding: 0; gap: 0; background: none; border: 0; box-shadow: none !important; backdrop-filter: none; -webkit-backdrop-filter: none; justify-content: space-between; }
.tk-3 .tk-portal { position: relative; width: 304px; height: 304px; margin: -10px -7px 0; }
.tk-3 .tk-portal > i, .tk-3 .tk-lys { position: absolute; inset: 0; border-radius: 50%; }
.tk-3 .tk-halo { inset: -46px !important; background: radial-gradient(circle, transparent 50%, rgba(110, 150, 255, 0.55) 54%, rgba(130, 90, 255, 0.2) 61%, transparent 70%); }
.tk-3 .tk-hvirvel { background: conic-gradient(from 20deg, #7ff7ff, #8c7bff 30%, #ff7bc0 52%, #8c7bff 74%, #7ff7ff); -webkit-mask: radial-gradient(circle, transparent 64%, #000 65.5% 69.6%, transparent 71%); mask: radial-gradient(circle, transparent 64%, #000 65.5% 69.6%, transparent 71%); animation: tk-rund 16s linear infinite; }
.tk-3 .tk-rude { position: absolute; inset: 14px; border-radius: 50%; overflow: hidden; background: #04060f; box-shadow: inset 0 0 40px 10px #04060f; }
.tk-3 .tk-rude img { width: 100%; height: 100%; object-fit: cover; }
.tk-3 .tk-skygge { position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(circle, transparent 52%, rgba(95, 140, 255, 0.4) 70%), linear-gradient(180deg, transparent 50%, rgba(3, 5, 16, 0.62) 66%, rgba(3, 5, 16, 0.9) 88%); }
.tk-3 .tk-strøm { background: repeating-conic-gradient(from 0deg, transparent 0 7deg, rgba(190, 240, 255, 0.35) 9deg, transparent 12deg 17deg, rgba(200, 150, 255, 0.3) 20deg, transparent 23deg 31deg); -webkit-mask: radial-gradient(circle, transparent 47%, #000 60%, transparent 63%); mask: radial-gradient(circle, transparent 47%, #000 60%, transparent 63%); animation: tk-rund 30s linear infinite reverse; }
.tk-3 .tk-lys i { position: absolute; width: 9px; height: 9px; margin: -4.5px 0 0 -4.5px; border-radius: 50%; background: #0d1434; border: 1.5px solid rgba(190, 210, 255, 0.7); }
.tk-3 .tk-lys .taget { background: #ffe27a; border-color: #fff3c4; box-shadow: 0 0 10px 2px rgba(255, 205, 70, 0.8); }
.tk-3 .tk-lys .nu { width: 17px; height: 17px; margin: -8.5px 0 0 -8.5px; background: #fff; border: 3px solid #5fe3ff; box-shadow: 0 0 18px 5px rgba(95, 227, 255, 0.9); }
.tk-3 .tk-tekst { position: absolute; left: 44px; right: 44px; top: 180px; align-items: center; }
.tk-3 .tk-navn { font-size: 25px; text-shadow: 0 2px 16px #000; }
.tk-3 .tk-knapper { align-self: stretch; }
`;
