// Lampen over bænken i Kvantefysik (3D-reviewets nr. 5, docs/review-3d.md): én varm lampe skråt ovenfra med ægte skygger
// og svagere almindeligt lys. Kan genbruges af andre dele, der står stille på et bord (fx Batteriet).
// - Lampen findes fra start og ligger i delens gruppe, så shaderne kun laves én gang, og den lyser ikke i de andre dele.
//   Den dæmpes med styrken og ikke med visible: Et andet antal lamper laver alle shaderne om, og det giver et ryk.
// - Rendereren og det almindelige lys er fælles for alle dele: tænd() slår skyggerne til og dæmper det almindelige lys, og
//   sluk() stiller begge dele tilbage. Slags skygge (shadowMap.type) røres ikke, for så skal alle dele have nye shadere.
// - Skyggen regnes kun igen, når nytSkygge() er kaldt (noget er flyttet), ikke når lampen dæmpes.

import * as THREE from 'three';
import { verden, LAV_KVALITET, ROLIG } from '../scene3d.js';

const VARM = 0xffd9a8; // en varm pære
export const SKYGGEKORT = LAV_KVALITET ? 1024 : 2048; // pixel på hver led
// Sekunder, før lampen er næsten nede (ca. 63 %) og oppe igen. Med "reducer bevægelse" går det langsommere.
const NED = ROLIG ? 1.0 : 0.45;
const OP = ROLIG ? 2.0 : 1.1;

// pos og mål står i gruppens koordinater. styrke: fuldt tændt, vinkel: keglens halve bredde (radianer),
// almindeligt: så meget er der tilbage af det fælles lys, mørkest: så meget er der tilbage af lampen, når den er dæmpet helt
export function lavLampe(gruppe, { pos, mål, styrke = 5, vinkel = 0.6, almindeligt = 0.4, mørkest = 0.25 }) {
  const lys = new THREE.SpotLight(VARM, styrke, 0, vinkel, 1, 0); // (uden afstandstab: keglens bløde kant giver skæret)
  lys.position.set(...pos);
  lys.target.position.set(...mål);
  lys.castShadow = true;
  lys.shadow.mapSize.set(SKYGGEKORT, SKYGGEKORT);
  const afstand = lys.position.distanceTo(lys.target.position);
  lys.shadow.camera.near = afstand * 0.35;
  lys.shadow.camera.far = afstand * 1.8;
  lys.shadow.bias = -0.0004;
  lys.shadow.normalBias = 0.02;
  lys.shadow.radius = 2.5; // en blød kant
  lys.shadow.autoUpdate = false;
  gruppe.add(lys, lys.target);

  let før = null; // { lys: Map(lampe → styrke), miljø }, mens lampen er tændt
  let dæmp = 0; // 0 fuldt lys, 1 dæmpet helt
  let regnet = 0; // så mange gange er skyggen regnet (til testen)

  function sæt() {
    const k = 1 - (1 - mørkest) * dæmp;
    lys.intensity = styrke * k;
    if (!før) return;
    // Det almindelige lys følger lidt med ned, så rummet bliver mørkere og ikke bare lampens plet
    const al = almindeligt * (0.6 + 0.4 * k);
    for (const [o, s] of før.lys) o.intensity = s * al;
    verden.scene.environmentIntensity = før.miljø * al;
  }

  return {
    lys,
    tænd() {
      if (før) return;
      const { scene, renderer } = verden;
      før = { lys: new Map(scene.children.filter((o) => o.isLight).map((o) => [o, o.intensity])), miljø: scene.environmentIntensity, skygger: renderer.shadowMap.enabled };
      renderer.shadowMap.enabled = true;
      lys.shadow.needsUpdate = true;
      dæmp = 0;
      sæt();
    },
    sluk() {
      if (!før) return;
      const { scene, renderer } = verden;
      for (const [o, s] of før.lys) o.intensity = s;
      scene.environmentIntensity = før.miljø;
      renderer.shadowMap.enabled = før.skygger;
      før = null;
      // Skyggekortet frigives (4-32 MB) og laves igen, næste gang delen åbnes
      lys.shadow.dispose();
      lys.shadow.map = null;
    },
    // mål: 0 fuldt lys til 1 dæmpet helt. Glider derhen (følger dt, så den også står stille i pause)
    opdater(dt, mål) {
      if (Math.abs(mål - dæmp) < 0.001) { if (dæmp === mål) return; dæmp = mål; }
      else dæmp += (mål - dæmp) * (1 - Math.exp(-dt / (mål > dæmp ? NED : OP)));
      sæt();
    },
    nytSkygge() { lys.shadow.needsUpdate = true; regnet++; },
    tilstand: () => ({ tændt: Boolean(før), dæmp, styrke: lys.intensity, regnet, kort: lys.shadow.mapSize.x }),
  };
}
