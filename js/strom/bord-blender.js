// Bordet i Strøm og magneter fra Blender (docs/plan-grafisk-loeft.md): bytter bordet, kompasset, stativerne, batteriet og afbryderen i
// bord.js, og elektromagnetens batteri, afbryder, stativ og søm, ud med formerne fra billeder/strom/bord.glb og det lys,
// billeder/strom/lav_bord.py har bagt. Alt, der bevæger sig, sidder i de samme grupper som før, så fysikken, trækkene og målene er
// bord.js' og elektromagnet.js' egne. Hvornår det hentes, og hvad man ser imens, står i js/strom/hent-bord.js.
//
// Lyset er delt i tre, så der ikke kommer dobbelte skygger:
// 1. Lampen (spotten fra lampe.js) regnes her og ganges med den bagte skygge fra det, der står stille. Kun det, der bevæger sig, kaster ægte
//    skygge. Batteriets og stativernes bagte skygger har hver sit lag og toner væk, når de løfter sig (så kaster de selv).
// 2. Resten af lyset er bagt: på bordet i billeder, på skiven og soklerne i hvert punkt. De fælles lamper (scene3d.js) tæller ikke med.
// 3. Metal, lak og glas spejler rummet fra Blender (rum.webp). Hvor meget af det et punkt kan se, er bagt i punktet.

import * as THREE from 'three';
import { bagt as bagtMateriale, glasMateriale, lavMappe, tekstur as hentTekstur, rummet, former, fjern, sætForm, LYS_MAKS } from '../blender/bagt.js';
import { BATTERI } from './kilde.js';

const MAPPE = lavMappe('strom');
const tekstur = (navn, srgb) => hentTekstur(MAPPE, navn, srgb);
const DÆKKER = 29.6; // cm: så bredt er lampens skyggekort nede ved bordet

// ---------- Bordets eget lys ----------
const NAVN = 'bord-blender';
const LYS = { rumlys: [3.7, 3.2, 2.5], bund: [0.080, 0.058, 0.040], loft: 2.0 }; // (forklaret i js/blender/bagt.js)
const BORD = {
  felter: 'uniform sampler2D tFlade, tLys, tLysTom, tSkygger, tKontakt; uniform vec4 uLag;',
  kode: /* glsl */ `
        vec3 skyg = texture2D( tSkygger, vMapUv ).rgb;
        vec3 kont = texture2D( tKontakt, vMapUv ).rgb;
        // uLag: hvor meget af kompasset, soklerne, batteriet og stativerne der står på bordet. Kompasset og soklerne er bagt i det samme lag.
        // De deles midt imellem (z = 2,4 til 3,0 cm), så elektromagneten kan have soklerne uden kompasset
        float fast = mix( uLag.x, uLag.y, smoothstep( 0.574, 0.605, vMapUv.y ) );
        bagtSkygge = mix( 1.0, skyg.r, fast ) * mix( 1.0, skyg.g, uLag.z ) * mix( 1.0, skyg.b, uLag.w );
        float taet = mix( 1.0, kont.r, uLag.z ) * mix( 1.0, kont.g, uLag.w );
        bagtLys = mix( texture2D( tLysTom, vMapUv ).rgb, texture2D( tLys, vMapUv ).rgb, fast ) * ( ${LYS_MAKS.toFixed(2)} * uLampe * taet ) * RUMLYS + BUND * ( uLampe * taet );
        seGlans = mix( 1.0, kont.b, fast ) * taet;`,
};
const bagt = (materiale, slags, uniforms) => bagtMateriale(materiale, slags, uniforms, { navn: NAVN, lys: LYS, bord: slags === 'bord' ? BORD : null });

// Henter formerne og billederne og laver materialerne. klæd(nålebord, elmagnet) i svaret bytter så det hele på én gang
export async function hentPynt() {
  const [form, trae, flade, lys, lysTom, skygger, kontakt, skive, papir, rum] = await Promise.all([
    former(MAPPE, 'bord'),
    tekstur('trae', true), tekstur('trae-flade'), tekstur('lys', true), tekstur('lys-tom', true), tekstur('skygger', true), tekstur('kontakt'), tekstur('skive', true), tekstur('batteri', true),
    rummet(),
  ]);
  const uLampe = { value: 0 };
  const u = (blød, mat, glans, ekstra = {}) => ({ uLampe, uSelv: { value: 0 }, uBlod: { value: blød / DÆKKER }, uRumMat: { value: mat }, uRumGlans: { value: glans }, ...ekstra });
  const std = (p) => new THREE.MeshStandardMaterial({ envMap: rum, ...p });
  const uLag = { value: new THREE.Vector4(1, 1, 1, 1) };
  const M = {
    bord: bagt(std({ map: trae, roughness: 1 }), 'bord', u(0.26, 0, 0.5, { tFlade: { value: flade }, tLys: { value: lys }, tLysTom: { value: lysTom }, tSkygger: { value: skygger }, tKontakt: { value: kontakt }, uLag })),
    mahogni: bagt(std({ map: trae, color: 0xe8b09a, roughness: 0.36 }), 'bagt', u(0.12, 0, 0.9)),
    skive: bagt(std({ map: skive, roughness: 0.42 }), 'bagt', u(0.07, 0, 0.4)),
    metal: bagt(std({ metalness: 1, roughness: 0.2 }), 'metal', u(0.1, 1, 1)),
    lak: bagt(std({ roughness: 0.26 }), 'lak', u(0.1, 0.35, 1)),
    nål: bagt(std({ color: 0xdcdcdc, roughness: 0.55 }), 'lak', u(0.05, 0.35, 0.7, { uSelv: { value: 0.2 } })), // (lyser lidt selv, så den er det klareste på skiven)
    papir: bagt(std({ map: papir, roughness: 0.4 }), 'lak', u(0.1, 0.35, 0.8)),
    glas: glasMateriale(rum, { uLampe }, NAVN),
  };
  // Skivens alfa siger, hvor der er messing: Så spejler tallene og rosen rummet, når man drejer
  M.skive.metalness = 1;
  const før = M.skive.onBeforeCompile;
  M.skive.onBeforeCompile = (s, r) => {
    før(s, r);
    s.fragmentShader = s.fragmentShader
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = 0.6 * diffuseColor.a; diffuseColor.a = 1.0;');
  };
  M.skive.customProgramCacheKey = () => 'bord-blender-skive';

  const ryd = (o) => fjern(o.children.filter((m) => m.isMesh));
  const sæt = (navn, materiale, forælder, kaster) => sætForm(form, navn, materiale, forælder, kaster);
  // Batteriet og afbryderen (kilde.js): den samme model på begge borde. Soklen og kontakterne står stille, så deres skygge er bagt
  const kilder = [];
  function klædKilde(gruppe, { batteri, arm, faste }) {
    fjern(faste);
    ryd(batteri);
    ryd(arm);
    sæt('kilde_metal', M.metal, gruppe);
    sæt('fast_trae', M.mahogni, gruppe);
    kilder.push({ gruppe, batteri, net: [sæt('batteri_papir', M.papir, batteri), sæt('batteri_metal', M.metal, batteri)] });
    sæt('arm_metal', M.metal, arm, true);
    sæt('arm_lak', M.lak, arm, true);
  }

  let bord = null; // grupperne fra bord.js
  let stativ = [];
  let tændt = 0; // lampen tones op, når bordet er klar
  return {
    // nålebord og elmagnet: grupperne og nettene fra bord.js og elektromagnet.js
    klæd(nålebord, elmagnet) {
      bord = nålebord;
      const { gruppe, plade, kompas, glas, stativer, klemmer, nål, ledning } = nålebord;
      // Glasset bliver det samme net (bord.js tænder og slukker det), men med en ny form
      kompas.remove(glas);
      for (const o of [kompas, nål, ...stativer, ...klemmer]) ryd(o);
      fjern([plade]);
      glas.geometry.dispose();
      glas.material.dispose();
      const g = form('glas');
      glas.geometry = g.geometry;
      glas.material = M.glas;
      glas.position.copy(g.position);
      glas.scale.copy(g.scale);
      gruppe.add(glas);
      sæt('bord', M.bord, gruppe.parent);
      sæt('fast_metal', M.metal, gruppe);
      sæt('skive', M.skive, gruppe);
      stativ = stativer.map((s) => sæt('stativ', M.metal, s));
      for (const k of klemmer) sæt('klemme', M.metal, k, true);
      sæt('naal_lak', M.nål, nål, true);
      sæt('naal_metal', M.metal, nål, true);
      Object.assign(ledning, { envMap: rum, envMapIntensity: 0.6, needsUpdate: true });
      klædKilde(gruppe, nålebord.kilde);
      // Elektromagnetens stativ og søm kaster ægte skygge (der er ikke bagt nogen for dem)
      fjern(elmagnet.faste);
      sæt('el_stativ', M.metal, elmagnet.gruppe, true);
      sæt('el_soem', M.metal, elmagnet.gruppe, true);
      klædKilde(elmagnet.gruppe, elmagnet.kilde);
    },
    // Kaldes hvert billede før skyggen regnes. drejet: 0-1, hvor langt stativerne er løftet og drejet
    opdater(dt, drejet) {
      tændt = Math.min(1, tændt + dt / 0.6);
      uLampe.value = tændt * tændt * (3 - 2 * tændt) * (bord.lampe.lys.intensity / bord.styrke);
      const oppe = (g) => (g.visible ? Math.min(1, g.scale.y) : 0); // (bordene rejser sig og lægger sig, lavRejsning)
      let [sokler, batteri] = [0, 0];
      for (const k of kilder) {
        const løft = k.batteri.position.y - BATTERI.y;
        sokler = Math.max(sokler, oppe(k.gruppe));
        batteri = Math.max(batteri, oppe(k.gruppe) * (1 - THREE.MathUtils.smoothstep(løft, 0, 1.4)));
        for (const m of k.net) m.castShadow = løft > 0.02;
      }
      const kompas = oppe(bord.gruppe);
      uLag.value.set(kompas, sokler, batteri, kompas * (1 - THREE.MathUtils.smoothstep(drejet, 0, 0.3)));
      for (const m of stativ) m.castShadow = drejet > 0;
    },
    lag: () => uLag.value.toArray(),
    teksturer: () => [trae, flade, lys, lysTom, skygger, kontakt, skive, papir, rum], // (til målingen i tests/vaerktoejer/bord-sammenlign.mjs)
  };
}
