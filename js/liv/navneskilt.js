// Et lille skilt med et navn og én sætning ved det, man har trykket på i scenen. Det følger stedet (punkt(v) giver det i verdens koordinater),
// står inden for vinduet og går væk igen med skjul().
import * as THREE from 'three';
import { verden } from '../scene3d.js';

// fri: et element ("Næste skridt"), skiltet ikke må dække
export function lavNavneskilt(vindue, fri) {
  const boks = document.createElement('div');
  boks.className = 'liv-navn';
  boks.setAttribute('role', 'status');
  boks.hidden = true;
  boks.innerHTML = '<strong></strong><span></span>';
  vindue.append(boks);
  const prik = document.createElement('i');
  prik.className = 'liv-navn-prik';
  prik.hidden = true;
  vindue.append(prik);
  const v = new THREE.Vector3();
  let punkt = null;
  let id = null;
  const mål = { b: 0, h: 0 };
  function flyt() {
    if (!punkt) return;
    const r = vindue.getBoundingClientRect(), c = verden.renderer.domElement.getBoundingClientRect();
    punkt(v).project(verden.kamera);
    const x = c.left - r.left + ((v.x + 1) / 2) * c.width, y = c.top - r.top + ((1 - v.y) / 2) * c.height;
    const midt = Math.min(r.width - mål.b / 2 - 6, Math.max(mål.b / 2 + 6, x));
    // Over tingen, hvis der er plads, og det ikke dækker "Næste skridt". Ellers under
    const f = fri?.getBoundingClientRect();
    const dækker = f?.width && midt - mål.b / 2 < f.right - r.left && midt + mål.b / 2 > f.left - r.left && y - mål.h - 14 < f.bottom - r.top && y > f.top - r.top;
    const over = y - mål.h - 16 > 4 && !dækker;
    boks.style.left = `${midt.toFixed(1)}px`;
    boks.style.top = `${(over ? y - mål.h - 14 : Math.min(y + 14, r.height - mål.h - 6)).toFixed(1)}px`;
    prik.style.left = `${x.toFixed(1)}px`;
    prik.style.top = `${y.toFixed(1)}px`;
  }
  return {
    vis(nytId, { navn, tekst }, nytPunkt) {
      id = nytId;
      punkt = nytPunkt;
      boks.querySelector('strong').textContent = navn;
      boks.querySelector('span').textContent = tekst;
      boks.hidden = prik.hidden = false;
      mål.b = boks.offsetWidth;
      mål.h = boks.offsetHeight;
      flyt();
    },
    skjul() {
      if (!punkt) return;
      punkt = id = null;
      boks.hidden = prik.hidden = true;
    },
    flyt,
    id: () => id,
  };
}
