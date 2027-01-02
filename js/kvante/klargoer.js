// Det, der ellers først laves, når Atomets toner og Gennem bakken ses eller toner (hakkene på tabletten, 26. december 2026). Kaldes i klæd(), altså
// mens scenen er tom, og lige før js/blender/hent.js laver shaderne: Skjulte kopier af nettene får dem med, og de tegnes aldrig.
// - Skyggerne tegnes med deres egen shader (en for almindelige net og en for InstancedMesh).
// - toner: nettene, der toner ud og ind (de skal stå fuldt fremme, når klargør kaldes). Et fast materiale får en anden shader, mens det er gennemsigtigt, så begge udgaver laves.
// - teksturer: billederne lægges i grafikkortet nu og ikke i det første billede med bordet.
import * as THREE from 'three';
import { verden } from '../scene3d.js';

// Giver gruppen med kopierne. Den tages ud af scenen, når bordet kommer frem. Materialerne må ikke frigives (dispose), for så slettes shaderne
export function klargør(gruppe, { toner = [], teksturer = [] } = {}) {
  const kopier = new THREE.Group();
  kopier.name = 'shaderkopier';
  kopier.visible = false;
  const set = new Set();
  const kopi = (net, materiale) => {
    const k = net.clone(false);
    k.material = materiale;
    k.castShadow = false;
    k.visible = true; // (gruppen er skjult)
    kopier.add(k);
  };
  gruppe.traverse((o) => {
    if (!o.isMesh || !o.castShadow) return;
    const side = o.material.shadowSide ?? { [THREE.FrontSide]: THREE.BackSide, [THREE.BackSide]: THREE.FrontSide, [THREE.DoubleSide]: THREE.DoubleSide }[o.material.side];
    const nøgle = `skygge|${Boolean(o.isInstancedMesh)}|${Boolean(o.material.map)}|${side}`;
    if (set.has(nøgle)) return;
    set.add(nøgle);
    kopi(o, new THREE.MeshDepthMaterial({ side, map: o.material.map }));
  });
  for (const o of toner) o.traverse((x) => {
    const m = x.material;
    if (!m || Array.isArray(m) || set.has(m)) return;
    set.add(m);
    if (m.transparent) return; // (det skifter ikke)
    for (const transparent of [false, true]) {
      const anden = Object.assign(m.clone(), { transparent, onBeforeCompile: m.onBeforeCompile, customProgramCacheKey: m.customProgramCacheKey }); // (clone tager ikke de to sidste med)
      kopi(x, anden);
    }
  });
  gruppe.add(kopier);
  for (const t of teksturer) verden.renderer.initTexture(t);
  return kopier;
}
