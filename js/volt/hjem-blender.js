// Det runde bord, skinnen, elkedlen og cyklisten til turens trin 5 fra Blender (billeder/volt/lav_hjem.py). klæd(dele) bytter de simple former i
// js/volt/hjem.js ud i de samme grupper. Hvornår det hentes, står i js/volt/hjem.js. Træet og rummet er de samme som ved bordet i trin 1-4.

import { lavMappe, tekstur, former, fjern, sætForm } from '../blender/bagt.js';
import { lavMateriale } from './lys.js';
import { hentFælles } from './bord-blender.js';

const MAPPE = lavMappe('volt');
// Bordets lys: lampen (bagt med elkedlens skygge) og natten. Før elkedlen er tændt (uTaend 0), lyser lampen kun om cyklisten (uPlet: x, z, radius)
const BORD = {
  felter: 'uniform sampler2D tFlade, tPaere, tNat; uniform float uTaend; uniform vec4 uPlet;',
  kode: /* glsl */ `
        vec2 uvLys = vec2( ( vMapUv.x - 0.5 ) / 0.66675 + 0.5, vMapUv.y / 0.95 );
        vec2 cm = ( uvLys - 0.5 ) * 35.0 - uPlet.xy;
        float taendt = mix( uPlet.w * exp( - dot( cm, cm ) / ( uPlet.z * uPlet.z ) ), 1.0, uTaend );
        vec3 paere = texture2D( tPaere, uvLys ).rgb;
        bagtLys = paere * uPaere * 0.085 * taendt + texture2D( tNat, uvLys ).rgb * uNat * 0.12;
        bagtSkygge = smoothstep( 0.0, 0.05, paere.g ) * taendt;
        seGlans = ( 0.35 + 0.65 * bagtSkygge ) * mix( 0.25, 1.0, taendt );`,
};

export async function hentPynt() {
  const [form, [trae, flade, rum], lampe, nat, skive] = await Promise.all([
    former(MAPPE, 'hjem'), hentFælles(), tekstur(MAPPE, 'hjem-lampe', true), tekstur(MAPPE, 'hjem-nat', true), tekstur(MAPPE, 'hjem-skive', true),
  ]);
  return {
    // dele: { rod, kedel, faste: [net], viser, laag, knap: grupper, cyklister, lys, lysBord, uSelv }
    klæd({ rod, kedel, faste, viser, laag, knap, cyklister, lys, lysBord, uSelv }) {
      fjern(faste);
      lysBord.tPaere = { value: lampe, elkedel: lampe }; // (skiftes, når en anden ting står på bordet)
      const M = {
        bord: lavMateriale({ envMap: rum, map: trae, roughness: 1 }, 'bord', { mat: 0, glans: 0.34, bord: BORD, navn: 'volt-hjem', ekstra: { tFlade: { value: flade }, tPaere: lysBord.tPaere, tNat: { value: nat }, ...lysBord } }),
        metal: lavMateriale({ envMap: rum, metalness: 1, roughness: 0.24 }, 'metal', { mat: 1, glans: 0.95, ekstra: lys }),
        lak: lavMateriale({ envMap: rum, roughness: 0.3 }, 'lak', { mat: 0.45, glans: 0.8, ekstra: lys }),
        rød: lavMateriale({ envMap: rum, roughness: 0.3 }, 'lak', { mat: 0.45, glans: 0.8, ekstra: { ...lys, uSelv } }),
        papir: lavMateriale({ envMap: rum, map: skive, roughness: 0.42 }, 'lak', { mat: 0.4, glans: 0.5, ekstra: lys }),
      };
      sætForm(form, 'hjem_bord', M.bord, rod);
      sætForm(form, 'hjem_metal', M.metal, rod);
      sætForm(form, 'kedel_metal', M.metal, kedel);
      sætForm(form, 'kedel_lak', M.lak, kedel);
      sætForm(form, 'kedel_skive', M.papir, kedel);
      sætForm(form, 'viser_lak', M.lak, viser);
      sætForm(form, 'laag_lak', M.lak, laag);
      sætForm(form, 'taend_lak', M.rød, knap);
      cyklister.klæd(Object.fromEntries(['krop', 'troeje', 'hjul', 'krank', 'laar', 'ben', 'noegle'].map((n) => [n, form(n)])), rum);
    },
  };
}

// Spilcomputeren og telefonen med opladeren (billeder/volt/lav_ting.py), til laboratoriet. klæd giver lampens bagte lys på bordet for hver af dem
export async function hentTing() {
  const [form, spil, oplader, rum] = await Promise.all([former(MAPPE, 'ting'), tekstur(MAPPE, 'hjem-lampe-spil', true), tekstur(MAPPE, 'hjem-lampe-oplader', true), hentFælles().then((f) => f[2])]);
  return {
    klæd({ ting, lys }) {
      fjern(ting.faste);
      const metal = lavMateriale({ envMap: rum, metalness: 1, roughness: 0.24 }, 'metal', { mat: 1, glans: 0.95, ekstra: lys });
      const lak = lavMateriale({ envMap: rum, roughness: 0.3 }, 'lak', { mat: 0.45, glans: 0.8, ekstra: lys });
      for (const g of [ting.stykke.spilFod, ting.stykke.opladerFod]) sætForm(form, 'fod_lak', lak, g);
      for (const navn of ['taarn_lak', 'taarn_metal', 'skaerm_lak', 'skaerm_metal', 'taster_lak', 'daase_lak', 'mobil_lak', 'mobil_metal', 'staa_metal']) sætForm(form, navn, navn.endsWith('metal') ? metal : lak, ting.stykke[navn.split('_')[0]]);
      sætForm(form, 'kabel_lak', lak, ting.stykke.opladerFod);
      for (const v of ting.vifter) sætForm(form, 'vifte_lak', lak, v);
      return { spil, oplader };
    },
  };
}
