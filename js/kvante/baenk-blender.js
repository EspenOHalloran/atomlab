// Kvantebænken fra Blender (docs/kode/kvante-3.md): bytter bordet, kilden, væggen, målerens fatninger og rammen om bagvæggen i baenk.js ud med
// formerne fra billeder/kvante/baenk.glb (billeder/kvante/lav_baenk.py) og giver karret en kant, en bro og en motor. Vises kun med
// ?baenk=blender, til bænken er valgt. Bagvæggen, prikkerne, gløden, kuglerne og vandet er baenk.js' egne, og målene er de samme.
//
// Lyset: Lampen (lampe.js) regnes her med ægte skygger fra det hele, så lukkerne og sprækkerne aldrig efterlader mærker. Rummets bløde lys på
// bordet er bagt i billeder, og hvor meget et punkt på formerne kan se af rummet, er bagt i punktet. Det hele ganges med uLampe (lampens styrke
// nu), så apparatet bliver mørkt sammen med lampen, og detektoren stadig lyser op.

import * as THREE from 'three';
import { bagt as bagtMateriale, lavMappe, tekstur, rummet, former, fjern, sætForm, LYS_MAKS } from '../blender/bagt.js';
import { lavHentModel } from '../blender/hent.js';
import { SPRÆKKE_HØJDE, VÆG_HALV } from '../data/kvante.js';

const MAPPE = lavMappe('kvante');
const TRÆ = lavMappe('strom'); // træet er Ørsteds bords
const NAVN = 'baenk-blender';
const TRAE_V = 0.9370; // så meget af træets billede bruges på tværs (TRAE_V i lav_baenk.py)
const DÆKKER = 10; // bænkens enheder: så bredt er lampens skyggekort nede ved bordet
// Lampen er fire gange så stærk som på Ørsteds bord (13 mod 3,3), og træet er lige så meget mørkere. Så det bagte lys løftes tilsvarende
const LYS = { rumlys: [13.0, 11.6, 9.4], bund: [0.30, 0.26, 0.22], loft: 1.1 };
const BORD = {
  felter: 'uniform sampler2D tFlade, tLys, tKontakt; uniform float uKilde;',
  kode: /* glsl */ `
        vec2 uvLys = vec2( vMapUv.x, ( vMapUv.y - 0.5 ) / ${TRAE_V.toFixed(4)} + 0.5 );
        vec2 kont = texture2D( tKontakt, uvLys ).rg;
        float taet = mix( 1.0, kont.r, uKilde ); // kildens mørke går væk sammen med kilden
        bagtLys = texture2D( tLys, uvLys ).rgb * ( ${LYS_MAKS.toFixed(2)} * uLampe * taet ) * RUMLYS + BUND * ( uLampe * taet );
        seGlans = kont.g * taet;`,
};

// Væggen er bygget med d = 1 og a = 0,25. Når skyderne ændrer dem, flyttes punkterne langs z: Kanterne følger sprækkerne, det nærmeste stykke
// uden for hver kant (læben og huset) er stift, resten strækkes jævnt, og rammen (fra 2,2) bliver stående
const BYGGET = { d: 1, a: 0.25 };
const STIFT = 0.06;
const knæk = ({ d, a }) => [0, d / 2 - a / 2 - STIFT, d / 2 - a / 2, d / 2 + a / 2, d / 2 + a / 2 + STIFT, VÆG_HALV - 0.1, VÆG_HALV];
export function flyt(z, mål) {
  const fra = knæk(BYGGET), til = knæk(mål), q = Math.abs(z);
  let i = 1;
  while (i < fra.length - 1 && q > fra[i]) i++;
  const ny = til[i - 1] + ((q - fra[i - 1]) / (fra[i] - fra[i - 1])) * (til[i] - til[i - 1]);
  return Math.sign(z) * ny;
}

async function hentPynt() {
  const [form, trae, flade, lys, kontakt, rum] = await Promise.all([
    former(MAPPE, 'baenk'), tekstur(TRÆ, 'trae', true), tekstur(TRÆ, 'trae-flade'), tekstur(MAPPE, 'lys', true), tekstur(MAPPE, 'kontakt'), rummet(),
  ]);
  const uLampe = { value: 0 };
  const uKilde = { value: 1 };
  const u = (blød, mat, glans, ekstra = {}) => ({ uLampe, uSelv: { value: 0 }, uBlod: { value: blød / DÆKKER }, uRumMat: { value: mat }, uRumGlans: { value: glans }, ...ekstra });
  const lav = (p, slags, uniforms) => bagtMateriale(new THREE.MeshStandardMaterial({ envMap: rum, ...p }), slags, uniforms, { navn: NAVN, lys: LYS, bord: slags === 'bord' ? BORD : null });
  const M = {
    bord: lav({ map: trae, color: 0x686c74, roughness: 1 }, 'bord', u(0.09, 0, 0.35, { tFlade: { value: flade }, tLys: { value: lys }, tKontakt: { value: kontakt }, uKilde })),
    metal: lav({ metalness: 1, roughness: 0.26 }, 'metal', u(0.05, 1, 0.8)),
    lak: lav({ roughness: 0.34 }, 'lak', u(0.05, 1.1, 0.8)),
  };
  let væg = []; // [net, punkternes z fra Blender]
  let maskine = null;
  let dele = null;
  let lister = [];
  return {
    // dele: nettene fra baenk.js
    klæd(d) {
      dele = d;
      const { gruppe, kar } = d;
      const sæt = (navn, slags, forælder = gruppe, kaster = true) => sætForm(form, navn, M[slags], forælder, kaster);
      fjern([d.bord]);
      d.kant.visible = false;
      d.væg.visible = false;
      for (const m of d.kilden) m.visible = false;
      sæt('bord', 'bord', gruppe, false);
      dele.nyKilde = [sæt('kilde_lak', 'lak'), sæt('kilde_metal', 'metal')];
      væg = [sæt('vaeg_lak', 'lak'), sæt('vaeg_metal', 'metal')].map((m) => {
        // Punkterne er pakket i 16 bit. Her gøres de til almindelige tal på deres rigtige sted, så de kan flyttes
        const p = m.geometry.attributes.position;
        const ny = new Float32Array(p.count * 3);
        for (let i = 0; i < p.count; i++) for (let k = 0; k < 3; k++) ny[i * 3 + k] = p.getComponent(i, k) * m.scale.getComponent(k) + m.position.getComponent(k);
        m.geometry.setAttribute('position', new THREE.BufferAttribute(ny, 3));
        m.position.set(0, 0, 0);
        m.scale.set(1, 1, 1);
        m.geometry.boundingBox = null; // (filens kasse er i de pakkede tal)
        m.geometry.computeBoundingSphere();
        return [m, Float32Array.from({ length: p.count }, (_, i) => ny[i * 3 + 2])];
      });
      sæt('bag_metal', 'metal');
      // Lukkerne beholder deres form og farve (kobberfarven siger "lukket") og får en liste forneden
      lister = d.lukkere.map(() => {
        const m = sæt('liste', 'metal');
        m.visible = false;
        m.userData.x = m.scale.x;
        return m;
      });
      // Målerens fatninger: Holderen skiftes, pæren og skæret bliver
      for (const l of d.lamper) {
        l.children[0].visible = false;
        sæt('fatning', 'metal', l);
      }
      // Karret: kanten, broen og bølgemaskinen kaster ikke skygge ned i vandet (den kan forveksles med bølgerne). Bunden er mørk, som bordet var,
      // for ellers bliver vandet brunligt af træet
      sæt('kar_metal', 'metal', kar, false);
      sæt('motor_lak', 'lak', kar, false);
      maskine = sæt('boelge_metal', 'metal', kar, false);
      maskine.userData.y = maskine.position.y;
      for (const m of [d.stang, ...d.arme]) m.visible = false;
      const [x0, x1] = d.karX;
      const bund = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.012, 2 * VÆG_HALV + 0.1), d.bordMat);
      bund.position.set((x0 + x1) / 2, 0.006, 0);
      bund.receiveShadow = true;
      kar.add(bund);
    },
    // Sprækkerne har fået en ny afstand eller bredde
    sæt(d, a) {
      for (const [m, z] of væg) {
        const p = m.geometry.attributes.position;
        for (let i = 0; i < z.length; i++) p.array[i * 3 + 2] = flyt(z[i], { d, a });
        p.needsUpdate = true;
      }
    },
    // Kilden og karret bytter plads
    kar(ja) {
      for (const m of dele.nyKilde) m.visible = !ja;
      for (const m of dele.kilden) m.visible = false;
      uKilde.value = ja ? 0 : 1;
    },
    // Hvert billede, efter lampen. lys: lampens styrke nu, delt med fuld styrke
    opdater(lys) {
      uLampe.value = lys;
      lister.forEach((m, i) => {
        const l = dele.lukkere[i];
        m.visible = l.visible;
        m.position.set(l.position.x, l.position.y - l.scale.y / 2 + 0.02, l.position.z);
        m.scale.z = m.userData.x * l.scale.z;
      });
      maskine.position.y = maskine.userData.y + dele.stang.position.y;
    },
    teksturer: () => [trae, flade, lys, kontakt, rum],
    lysNu: () => uLampe.value,
  };
}

// Hentningen (js/blender/hent.js): Bænken er skjult, til modellen er der, og kommer den ikke, vises den gamle
export const lavHentBænk = (valg) => lavHentModel({ ...valg, hent: hentPynt, navn: 'Bænken', tekst: 'Henter bænken …' });
