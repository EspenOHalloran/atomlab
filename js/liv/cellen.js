// Cellen, der står fremme i Liv: den fra Blender (js/liv/celle-blender.js). Kommer den ikke inden for 6 sekunder (js/blender/hent.js), eller er
// adressen ?celle=gammel, står den gamle fra js/liv/celle.js der i stedet. Udefra er det én tegning som de andre ({ gruppe, sætSynlighed … }).
import * as THREE from 'three';
import { ROLIG } from '../scene3d.js';
import { lavHentModel } from '../blender/hent.js';
import { introKører } from '../introflag.js';
import { lavCelle } from './celle.js';

const VIL_HAVE = new URLSearchParams(location.search).get('celle') !== 'gammel';
const TON_IND = 0.6; // sekunder om at tone frem, når den er hentet

export function lavCellen() {
  const gruppe = new THREE.Group();
  const midt = new THREE.Object3D(); // hvor cellekernen kommer til at stå (til den er hentet)
  midt.position.set(-2, 1, 0);
  gruppe.add(midt);
  let ny = null;
  let gammel = null;
  let henter = null;
  let fremme = false; // cellen skal vises
  let startet = false; // hentningen er i gang, eller cellen er fremme
  let klar = false; // en af de to celler står der
  let synlig = 0;
  let ind = 1; // 0-1: toner frem, når den er hentet
  let retning = 'ind';
  const nu = () => (klar ? ny ?? gammel : null);
  const vis = () => nu()?.sætSynlighed(synlig * ind * ind * (3 - 2 * ind));
  function frem(ton) {
    if (!fremme) return;
    if (!ny && !gammel) {
      gammel = lavCelle();
      gruppe.add(gammel.gruppe);
    }
    klar = true;
    ind = ton && !ROLIG ? 0 : 1;
    ny?.åbn(retning === 'ud' || ROLIG ? 1 : 0);
    vis();
  }
  const hentModel = () => lavHentModel({
    gammel: !VIL_HAVE, navn: 'Cellen', tekst: 'Henter cellen …', hent: () => import('./celle-blender.js').then((m) => m.hentCelle()),
    gruppe, aktiv: () => fremme, vis: () => frem(true),
    klæd(p) {
      ny = p;
      ny.sætSynlighed(0);
      gruppe.add(ny.gruppe);
      if (!gammel) return;
      gammel.gruppe.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
      gammel.gruppe.removeFromParent();
      gammel = null;
    },
  });
  function start() {
    startet = true;
    henter ??= hentModel();
    if (henter.åbn()) frem(false);
  }
  const kaster = new THREE.Raycaster();
  return {
    gruppe,
    radius: 20,
    målRadius: 7, // det, man trykker på i turen "Opskriften i dig": cellekernen
    get mål() { return nu()?.mål ?? midt; },
    // Hvorfra man kommer til cellen: 'ud' (fra cellekernen, så er den åben med det samme) eller 'ind' (den kommer hel og åbner sig)
    fra(r) { retning = r; if (klar) ny?.åbn(r === 'ud' || ROLIG ? 1 : 0); },
    sætSynlighed(a) {
      synlig = a;
      fremme = a > 0.005;
      gruppe.visible = fremme;
      if (fremme && !startet && !introKører()) start(); // (introturen viser aldrig cellen og skal ikke hente den)
      if (!fremme) {
        nu()?.sætSynlighed(0);
        henter?.luk();
        startet = klar = false;
      } else vis();
    },
    opdater(dt) {
      if (!klar) return;
      if (ind < 1) { ind = Math.min(1, ind + dt / TON_IND); vis(); }
      nu().opdater(dt);
    },
    klar: () => klar, // falsk, mens den hentes
    ståFast: () => klar && Boolean(ny), // den nye er åbnet mod kameraet, så kameraet skal ikke dreje af sig selv
    hel: () => klar && Boolean(ny?.hel()), // helt fremme og ikke ved at tone: så kan væsken tegnes til sidst
    // Det, der er ved en stråle: { id, punkt } (id'erne står i js/data/liv/cellen.js) eller null
    ved(stråle, finger) {
      if (!klar) return null;
      if (ny) return ny.ved(stråle, finger);
      kaster.ray.copy(stråle);
      const h = kaster.intersectObject(gammel.gruppe).filter((x) => !x.object.isPoints).map((x) => ({ x, id: x.object.parent === gammel.mål ? 'kerne' : x.object.geometry.type === 'CapsuleGeometry' ? 'mito' : 'hinde' }));
      const r = h.find((x) => x.id !== 'hinde') ?? h[0];
      if (!r) return null;
      const p = gammel.gruppe.worldToLocal(r.x.point.clone());
      return { id: r.id, punkt: (v) => gammel.gruppe.localToWorld(v.copy(p)) };
    },
    blender: () => (VIL_HAVE ? { på: klar && Boolean(ny), klar, åbnet: ny?.åbnet() ?? 0, tid: ny?.tid() ?? 0, åbn: ny?.åbn, dele: ny?.dele } : null), // (til testen og billederne)
  };
}
