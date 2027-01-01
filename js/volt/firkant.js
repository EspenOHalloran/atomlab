// Firkanten i Volt og ampere (turens trin 4): så høj som volt og så bred som ampere. Hver rude er 1 watt (2 volt høj og en halv ampere bred).
// Venstre kant er hvid som pilen (volt), og den nederste har elektronernes farve (ampere). "Fire gange" lægger den gamle firkant fire gange ind
// i den nye. Hjørnet nederst til venstre står fast, så man ser, hvor den vokser hen.

import * as THREE from 'three';
import { bløde } from '../strom/faelles.js';
import { ROLIG } from '../scene3d.js';

export const PR_VOLT = 1.25, PR_AMPERE = 7.5; // cm på skærmen
const RUDE = [0.5 * PR_AMPERE, 2 * PR_VOLT];
const MAKS = [5, 3]; // ruder i bredden og højden (2,5 ampere og 6 volt)
export const HJØRNE = [-3.75, 5.3, -4.5];

export function lavFirkant() {
  const gruppe = new THREE.Group();
  gruppe.name = 'firkant';
  gruppe.position.set(...HJØRNE);
  gruppe.rotation.x = -0.12;
  gruppe.visible = false;
  const lag = (maks, farve, styrke, orden) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(maks * 12), 3));
    geo.setIndex(Array.from({ length: maks }, (_, i) => [0, 1, 2, 0, 2, 3].map((k) => i * 4 + k)).flat());
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: farve, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
    m.frustumCulled = false;
    m.renderOrder = orden;
    gruppe.add(m);
    return Object.assign(m, { styrke, nr: 0, kvad(x0, y0, x1, y1) { geo.attributes.position.array.set([x0, y0, 0, x1, y0, 0, x1, y1, 0, x0, y1, 0], this.nr++ * 12); }, slut() { geo.setDrawRange(0, this.nr * 6); geo.attributes.position.needsUpdate = true; this.nr = 0; } });
  };
  const ruder = lag(MAKS[0] * MAKS[1], 0xff8a2e, 0.42, 13);
  const kant = lag(4, 0xc8803f, 0.9, 14);
  const høj = lag(1, 0xc3cadb, 0.95, 15);
  const bred = lag(1, 0x86ecff, 0.95, 15);
  const kopier = lag(16, 0x9d8f78, 1, 16);
  const S = { volt: 0, ampere: 0, syn: 0, til: false };
  let gange = null; // { b, h, tid }: den gamle firkants mål

  const ramme = (m, x0, y0, x1, y1, t) => { m.kvad(x0, y0, x1, y0 + t); m.kvad(x0, y1 - t, x1, y1); m.kvad(x0, y0 + t, x0 + t, y1 - t); m.kvad(x1 - t, y0 + t, x1, y1 - t); };
  return {
    gruppe,
    vis(til, straks = false) { S.til = til; if (straks) S.syn = til ? 1 : 0; if (!til) gange = null; },
    sæt(volt, ampere) { S.volt = volt; S.ampere = ampere; },
    // Den gamle firkant (volt og ampere) lægger sig fire gange i den nye
    fireGange(volt, ampere) { gange ??= { b: ampere * PR_AMPERE, h: volt * PR_VOLT, tid: 0 }; },
    glemGange() { gange = null; },
    gangeFærdig: () => Boolean(gange) && gange.tid > 2.2,
    mål: () => ({ b: S.ampere * PR_AMPERE, h: S.volt * PR_VOLT, syn: S.syn }),
    // Et sted på firkanten (u og v fra 0 til 1) i verden
    punkt: (u, v, ud) => ud.set(S.ampere * PR_AMPERE * u, S.volt * PR_VOLT * v, 0).applyMatrix4(gruppe.matrixWorld),
    opdater(dt, volt, ampere) {
      S.syn = THREE.MathUtils.clamp(S.syn + ((S.til ? 1 : -1) * dt) / (ROLIG ? 0.01 : 0.5), 0, 1);
      gruppe.visible = S.syn > 0.01;
      if (!gruppe.visible) return;
      const k = ROLIG ? 1 : 1 - Math.exp(-dt / 0.28);
      S.volt += (volt - S.volt) * k;
      S.ampere += (ampere - S.ampere) * k;
      const [b, h] = [S.ampere * PR_AMPERE, S.volt * PR_VOLT];
      const luft = 0.07;
      for (let i = 0; i < MAKS[0]; i++) {
        for (let j = 0; j < MAKS[1]; j++) {
          const [x, y] = [i * RUDE[0], j * RUDE[1]];
          const [x1, y1] = [Math.min(b, x + RUDE[0]), Math.min(h, y + RUDE[1])];
          if (x1 - x > 2 * luft && y1 - y > 2 * luft) ruder.kvad(x + luft, y + luft, x1 - (x1 === b ? 0 : luft), y1 - (y1 === h ? 0 : luft));
        }
      }
      if (b > 0.1 && h > 0.1) {
        ramme(kant, 0, 0, b, h, 0.07);
        høj.kvad(-0.2, 0, 0, h);
        bred.kvad(-0.2, -0.2, b, 0);
      }
      if (gange) {
        gange.tid += dt;
        for (let i = 0; i < 4; i++) {
          const t = ROLIG ? 1 : bløde(THREE.MathUtils.clamp((gange.tid - 0.45 * i) / 0.5, 0, 1));
          if (!t) continue;
          const [x, y] = [(i % 2) * gange.b * t, Math.floor(i / 2) * gange.h * t];
          ramme(kopier, x + 0.1, y + 0.1, x + gange.b - 0.1, y + gange.h - 0.1, 0.1);
        }
      }
      for (const m of [ruder, kant, høj, bred, kopier]) { m.material.opacity = m.styrke * S.syn; m.slut(); }
    },
  };
}
