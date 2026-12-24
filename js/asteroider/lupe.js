// Lupen under Occator (docs/drejebog-asteroidebaeltet.md, afsnit 6 trin 5, A4): et rundt billede af et snit ned gennem Ceres'
// skorpe. Nederst ligger saltvandet (ca. 40 km nede), det siver op gennem revner, og saltet bliver liggende i krateret.
// lavLupe i js/maaner/snit.js tegner Europas lag og måler på en skåret måne, så den passer ikke her: Dette er sin egen tegning
// (et lærred, der er tegnet efter Dawns målinger af tyngden, og det står under den). Mål og farver er tegnet, ikke målt.
// - vis(til): åbner og lukker. opdater(dt, hul, vr): pladsen (nederst til venstre i hullet) og tegningen (30 gange i sekundet).

import { ROLIG } from '../scene3d.js';

const TOP = 0.3, HAV = 0.74; // jordens overflade og saltvandets overkant (dele af lupens bredde)
// Revnerne fra saltvandet op til kuplen i midten og til pletterne ved siden af: [x, y] i dele af bredden
const REVNER = [
  [[0.44, HAV], [0.47, 0.64], [0.43, 0.55], [0.49, 0.46], [0.485, 0.37]],
  [[0.56, HAV + 0.01], [0.53, 0.66], [0.57, 0.57], [0.51, 0.48], [0.505, 0.37]],
  [[0.63, HAV], [0.66, 0.65], [0.63, 0.56], [0.69, 0.48], [0.675, 0.385]],
];
const glat = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };

export function lavOccatorLupe(vindue, tekst) {
  const boks = document.createElement('div');
  boks.className = 'ab-lupe';
  boks.hidden = true;
  boks.innerHTML = '<canvas role="img"></canvas><p></p>';
  const [lærred, note] = boks.children;
  const streg = document.createElement('div'); // fra lupens kant op til saltet i krateret
  streg.className = 'ab-lupe-streg';
  streg.hidden = true;
  lærred.setAttribute('aria-label', tekst.titel);
  note.textContent = tekst.note;
  vindue.append(streg, boks);
  const g = lærred.getContext('2d');
  let t = 0, sidst = -1, W = 0, dpr = 0;

  // Jordens overflade: krateret med stejle kanter, en flad bund og kuplen i midten
  const jord = (x) => {
    const d = Math.abs(x - 0.5);
    let y = TOP;
    y -= 0.035 * Math.exp(-(((d - 0.33) / 0.035) ** 2)); // kanten
    y += 0.085 * (1 - glat((d - 0.24) / 0.08)); // hullet
    return y - 0.03 * Math.exp(-((d / 0.06) ** 2)); // kuplen
  };
  const langs = (vej, f) => { // punktet f (0-1) op langs en revne
    const i = Math.min(vej.length - 2, Math.floor(f * (vej.length - 1))), r = f * (vej.length - 1) - i;
    return [vej[i][0] + (vej[i + 1][0] - vej[i][0]) * r, vej[i][1] + (vej[i + 1][1] - vej[i][1]) * r];
  };
  function skilt(s, x, y, just = 'center') {
    g.font = `600 ${Math.max(11.5, W * 0.062)}px system-ui, sans-serif`;
    g.textAlign = just;
    g.lineWidth = 3;
    g.strokeStyle = 'rgba(5, 8, 18, 0.85)';
    g.strokeText(s, x * W, y * W);
    g.fillStyle = '#fff';
    g.fillText(s, x * W, y * W);
  }
  function tegn() {
    g.setTransform(dpr * W, 0, 0, dpr * W, 0, 0);
    g.clearRect(0, 0, 1, 1);
    g.save();
    g.beginPath(); g.arc(0.5, 0.5, 0.49, 0, 7); g.clip();
    g.fillStyle = '#04060d';
    g.fillRect(0, 0, 1, 1);
    g.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 26; i++) g.fillRect((i * 0.6180339) % 1, ((i * 0.754877) % 1) * 0.26, 0.006, 0.006);
    // Skorpen: mørk og grå, lidt lysere øverst
    const sk = g.createLinearGradient(0, TOP, 0, 1);
    sk.addColorStop(0, '#77736c'); sk.addColorStop(0.2, '#57534d'); sk.addColorStop(0.7, '#3d3a37'); sk.addColorStop(1, '#24211f');
    g.beginPath(); g.moveTo(0, 1);
    for (let i = 0; i <= 80; i++) g.lineTo(i / 80, jord(i / 80));
    g.lineTo(1, 1); g.closePath(); g.fillStyle = sk; g.fill();
    // Saltvandet: et blåt, sjapet lag med en blød, bølget kant
    const hav = g.createLinearGradient(0, HAV - 0.03, 0, 0.93);
    hav.addColorStop(0, '#3f8fd6'); hav.addColorStop(0.5, '#1d5aa6'); hav.addColorStop(1, 'rgba(18, 40, 80, 0)');
    g.beginPath(); g.moveTo(0, 1);
    for (let i = 0; i <= 60; i++) { const x = i / 60; g.lineTo(x, HAV + 0.05 * (2 * x - 1) ** 2 + 0.008 * Math.sin(x * 21 + t * 0.7)); }
    g.lineTo(1, 1); g.closePath(); g.fillStyle = hav; g.fill();
    // Revnerne og saltvandet, der siver op (de lyse dråber), og saltet, der vokser i krateret
    const frem = glat(t / 1.6);
    g.lineCap = g.lineJoin = 'round';
    for (const vej of REVNER) {
      g.beginPath();
      for (let i = 0; i <= 24; i++) { const [x, y] = langs(vej, (i / 24) * frem); i ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.strokeStyle = '#15325c'; g.lineWidth = 0.022; g.stroke();
      g.strokeStyle = '#4fa3ea'; g.lineWidth = 0.01; g.stroke();
      for (let i = 0; i < 5; i++) {
        const f = (t * 0.16 + i / 5) % 1;
        if (f > frem) continue;
        const [x, y] = langs(vej, f);
        g.beginPath(); g.arc(x, y, 0.011, 0, 7); g.fillStyle = `rgba(205, 235, 255, ${0.95 * Math.sin(Math.PI * Math.min(1, f * 1.1))})`; g.fill();
      }
    }
    const salt = glat((t - 1.2) / 2.4);
    if (salt > 0) {
      g.strokeStyle = '#fbfdff'; g.lineWidth = 0.022;
      for (const [x0, b] of [[0.495, 0.085], [0.675, 0.04]]) {
        g.beginPath();
        for (let i = 0; i <= 16; i++) { const x = x0 + b * salt * (i / 8 - 1); i ? g.lineTo(x, jord(x) - 0.004) : g.moveTo(x, jord(x) - 0.004); }
        g.stroke();
      }
    }
    // Målet: fra jorden ned til saltvandet
    g.strokeStyle = '#ffd36b'; g.fillStyle = '#ffd36b'; g.lineWidth = 0.008;
    const mx = 0.17, y0 = jord(mx) + 0.012, y1 = HAV + 0.005;
    g.beginPath(); g.moveTo(mx, y0); g.lineTo(mx, y1); g.stroke();
    for (const [y, s] of [[y0, 1], [y1, -1]]) { g.beginPath(); g.moveTo(mx, y); g.lineTo(mx - 0.018, y + s * 0.035); g.lineTo(mx + 0.018, y + s * 0.035); g.fill(); }
    // Skiltene (i pixel, så bogstaverne er skarpe)
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (salt > 0.3) skilt(tekst.salt, 0.5, 0.235);
    tekst.dybde.forEach((s, i) => skilt(s, 0.2, 0.52 + i * 0.075, 'left'));
    skilt(tekst.saltvand, 0.5, 0.86);
    g.restore();
    g.setTransform(dpr * W, 0, 0, dpr * W, 0, 0);
    g.beginPath(); g.arc(0.5, 0.5, 0.488, 0, 7); g.strokeStyle = 'rgba(200, 225, 255, 0.85)'; g.lineWidth = 2.5 / W; g.stroke();
  }
  return {
    vis(til) { if (til && boks.hidden) { t = ROLIG ? 9 : 0; sidst = -1; } boks.hidden = !til; if (!til) streg.hidden = true; },
    vist: () => !boks.hidden,
    sætTid: (x) => { t = x; sidst = -1; }, // (til billeder)
    // tid: datoboksen (rect), salt: saltets plads på skærmen eller null
    opdater(dt, hul, vr, tid, salt) {
      if (boks.hidden) return;
      t += dt;
      const x0 = hul.left + 10;
      boks.style.left = `${x0 - vr.left}px`;
      boks.style.bottom = tid.width && tid.left < x0 + boks.offsetWidth + 8 ? `${vr.bottom - tid.top + 8}px` : '';
      const r = lærred.offsetWidth / 2, cx = x0 + r, cy = vr.top + boks.offsetTop + r;
      const dx = salt ? salt.x - cx : 0, dy = salt ? salt.y - cy : 0, l = Math.hypot(dx, dy) - r - 12;
      streg.hidden = !(l > 20) || t < 0.5;
      if (!streg.hidden) {
        streg.style.width = `${l.toFixed(1)}px`;
        streg.style.transform = `translate(${(cx - vr.left).toFixed(1)}px, ${(cy - vr.top).toFixed(1)}px) rotate(${Math.atan2(dy, dx).toFixed(4)}rad) translateX(${r}px)`;
      }
      const nyW = lærred.offsetWidth, nyDpr = Math.min(2, devicePixelRatio || 1);
      if (!nyW) return;
      if (nyW !== W || nyDpr !== dpr) { W = nyW; dpr = nyDpr; lærred.width = lærred.height = Math.round(W * dpr); sidst = -1; }
      if (t - sidst < 1 / 30 && sidst >= 0) return;
      sidst = t;
      tegn();
    },
    stop() { boks.remove(); streg.remove(); },
  };
}
