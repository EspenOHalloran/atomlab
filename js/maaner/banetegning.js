// Banetegningen på Enceladus (spor Måner L3, docs/drejebog-maaner-landing.md afsnit 6, trin 4, og afsnit 7): en lille
// tegning øverst i midten af scenen med Saturn, Enceladus' bane (tegnet meget mere aflang end den er: e = 0,5 i stedet
// for 0,0047, og det står under tegningen), en prik for Enceladus og en måler for fontænerne. Prikken følger banen
// (middelanomalien fra js/data/maaner/staamaaner.js), og måleren følger fontænernes styrke. Kun 2D (SVG), ingen Three.js.
// Den kan foldes sammen til en lille knap (jeres fund 7. december 2026: den stod der hele tiden og forstyrrede), og
// størrelsen står også i selve elementerne, så tegningen aldrig bliver kæmpestor, hvis browseren har et ældre style.css
// i sin cache end JavaScript-filerne (det var det, der skete, da mellemrum startede tiden).

const E_TEGNET = 0.5;
const NS = 'http://www.w3.org/2000/svg';

// forælder: scenens vindue. Giver el (til tests), vis(til), fold(til), foldet, sæt(middelAnomali, styrke) og stop().
// vedFold(foldet): kaldes, når man selv folder den (så laboratoriet kan huske det).
export function lavBanetegning({ forælder, tekst, vedFold }) {
  const el = document.createElement('figure');
  el.className = 'maane-bane';
  el.hidden = true;
  el.setAttribute('aria-label', tekst.titel);
  // Uden style.css: lille og øverst i midten alligevel (se øverst)
  Object.assign(el.style, { position: 'absolute', top: '6px', left: '50%', transform: 'translateX(-50%)', maxWidth: '176px', margin: '0' });
  // Knappen, der folder tegningen sammen og ud
  const foldKnap = document.createElement('button');
  foldKnap.type = 'button';
  foldKnap.className = 'maane-bane-fold';
  foldKnap.setAttribute('aria-expanded', 'true');
  foldKnap.innerHTML = `<span></span><b aria-hidden="true">▾</b>`;
  foldKnap.firstChild.textContent = tekst.knap;
  foldKnap.title = tekst.titel;
  let foldet = false;
  const sætFold = (til) => {
    foldet = til;
    el.classList.toggle('foldet', til);
    foldKnap.setAttribute('aria-expanded', String(!til));
    foldKnap.lastChild.textContent = til ? '▸' : '▾';
  };
  foldKnap.addEventListener('click', () => { sætFold(!foldet); vedFold?.(foldet); });
  // Tegningen: 160 × 76 enheder. Ellipsen har midten i (80, 38), halvakserne a = 66 og b = a·√(1 − e²), og Saturn står i
  // brændpunktet tættest på venstre side (pericentret er til venstre)
  const a = 62, b = a * Math.sqrt(1 - E_TEGNET * E_TEGNET), c = a * E_TEGNET;
  const mx = 88, my = 36;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 176 72');
  svg.setAttribute('width', '160'); // (style.css giver den hele bredden)
  svg.setAttribute('height', '65');
  svg.setAttribute('aria-hidden', 'true');
  const ny = (navn, attr) => { const e = document.createElementNS(NS, navn); for (const [k, v] of Object.entries(attr)) e.setAttribute(k, v); svg.append(e); return e; };
  ny('ellipse', { cx: mx, cy: my, rx: a, ry: b, fill: 'none', stroke: 'rgba(200,215,240,0.55)', 'stroke-width': 1.2, 'stroke-dasharray': '3 3' });
  ny('circle', { cx: mx - c, cy: my, r: 9, fill: '#d9c08a' });
  ny('line', { x1: mx - c - 15, y1: my + 2.5, x2: mx - c + 15, y2: my - 2.5, stroke: '#e8dcc0', 'stroke-width': 1.4 });
  const prik = ny('circle', { cx: mx + a, cy: my, r: 4.5, fill: '#f4f8ff', stroke: '#ffd34d', 'stroke-width': 1.5 });
  const nær = ny('text', { x: mx - a - 2, y: my + b + 10, 'font-size': 10, fill: 'rgba(220,230,245,0.85)', 'text-anchor': 'start' });
  nær.textContent = tekst.nær;
  const fjern = ny('text', { x: mx + a + 2, y: my + b + 10, 'font-size': 10, fill: 'rgba(220,230,245,0.85)', 'text-anchor': 'end' });
  fjern.textContent = tekst.fjern;
  // Måleren
  const måler = document.createElement('div');
  måler.className = 'maane-maaler';
  måler.innerHTML = `<span>${tekst.måler}</span><b><i></i></b>`;
  const fyld = måler.querySelector('i');
  const note = document.createElement('figcaption');
  note.textContent = tekst.note;
  el.append(foldKnap, svg, måler, note);
  forælder.append(el);
  let sidst = { m: null, s: null };
  return {
    el,
    vis(til) { if (el.hidden === til) el.hidden = !til; },
    fold(til) { if (til !== foldet) sætFold(til); },
    get foldet() { return foldet; },
    // M: middelanomalien (0 tættest på Saturn), styrke: 0-1
    sæt(M, styrke) {
      // Den sande anomali i den tegnede bane (Keplers ligning løses med et par skridt)
      let E = M;
      for (let i = 0; i < 6; i++) E = M + E_TEGNET * Math.sin(E);
      const x = mx - c + a * Math.cos(E) * 1 + c * 1, y = my - b * Math.sin(E);
      // (Saturn i det venstre brændpunkt: pericentret er punktet længst til venstre)
      const px = 2 * mx - x, py = y;
      const m = `${px.toFixed(1)},${py.toFixed(1)}`;
      if (m !== sidst.m) { prik.setAttribute('cx', px.toFixed(1)); prik.setAttribute('cy', py.toFixed(1)); sidst.m = m; }
      const s = Math.round(styrke * 100);
      if (s !== sidst.s) { fyld.style.width = `${s}%`; sidst.s = s; }
    },
    test: () => ({ vist: !el.hidden, foldet, bund: el.hidden ? 0 : el.getBoundingClientRect().bottom, prik: [Number(prik.getAttribute('cx')), Number(prik.getAttribute('cy'))], måler: sidst.s }),
    stop() { el.remove(); },
  };
}
