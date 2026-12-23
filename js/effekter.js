// Fælles effekter til Stjerneovnen og Reaktoren: lysglimt, chokbølger,
// små partikler med hale (elektron, positron, neutrino, gamma) og tekst, der svæver op.
// Glimtlampe: en lampe, der tænder et øjeblik ved et glimt, så det lyser på det omkring sig (også i Værkstedet).

import * as THREE from 'three';
import { verden, lavPrikTekstur, ROLIG } from './scene3d.js';

const prik = () => (prik.t ??= lavPrikTekstur(true));

let ringTekstur = null;
function lavRingTekstur() {
  if (ringTekstur) return ringTekstur;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,0)');
  grad.addColorStop(0.7, 'rgba(255,255,255,0)');
  grad.addColorStop(0.86, 'rgba(255,255,255,0.9)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  ringTekstur = new THREE.CanvasTexture(c);
  ringTekstur.colorSpace = THREE.SRGBColorSpace;
  return ringTekstur;
}
export { lavRingTekstur };

export const FARVER = {
  elektron: new THREE.Color(1.3, 3.4, 4.2),
  elektronSvag: new THREE.Color(0.45, 1.3, 1.7), // til steder med meget lys omkring (fx Batteriet)
  positron: new THREE.Color(4.2, 1.0, 3.4),
  neutrino: new THREE.Color(0.9, 0.9, 1.0),
  gamma: new THREE.Color(3.5, 3.2, 1.6),
  neutron: new THREE.Color(1.6, 1.9, 2.6),
  nytGrundstof: new THREE.Color(0xb8ffc4), // lampen i Værkstedet, når et nyt grundstof er opdaget
};

const kugleGeo = new THREE.SphereGeometry(0.2, 12, 8);

// Lyset fra et glimt (3D-reviewets nr. 6, 22. december 2026). Lampen findes fra start med styrken 0 og bliver aldrig lagt
// til eller fjernet undervejs: Et andet antal lamper laver alle shaderne om, og det giver et ryk. Derfor bruges styrken og
// ikke visible. Der er én lampe pr. del, og den ligger i delens gruppe, så den ikke lyser i de andre dele.
const LAMPE_TID = 0.35; // sekunder (0,2-0,4)
const LAMPE_OP = 0.04; // så hurtigt tænder den
export class Glimtlampe {
  // kraft: ganges på styrken (de røde protoner skal have mere lys end de grå neutroner, før man ser det)
  constructor(forælder, kraft = 1) {
    this.kraft = kraft;
    this.lys = new THREE.PointLight(0xffffff, 0, 0, 1.6);
    forælder.add(this.lys);
    this.tid = Infinity;
    this.varighed = LAMPE_TID;
    this.top = 0;
  }

  // styrke: som glimtets størrelse (2-8). frem: så langt mod kameraet står lampen, så den side, man ser, bliver lyst op.
  // Er et kraftigere glimt i gang, bliver lampen dér.
  tænd(pos, styrke = 3, farve = FARVER.gamma, { varighed = LAMPE_TID, frem = 1.2 } = {}) {
    const top = Math.min(styrke, 8) * 10 * this.kraft * (ROLIG ? 0.35 : 1); // dæmpet ved "reducer bevægelse"
    if (top < this.lys.intensity) return;
    this.top = top;
    this.tid = 0;
    this.varighed = varighed;
    this.lys.color.copy(farve).multiplyScalar(1 / Math.max(farve.r, farve.g, farve.b));
    this.lys.position.copy(verden.kamera.position).sub(pos).setLength(frem).add(pos);
  }

  get tændt() { return this.tid < this.varighed; }

  opdater(dt) {
    if (!this.tændt) return;
    this.tid += dt;
    const t = Math.min(1, this.tid / this.varighed);
    this.lys.intensity = this.top * Math.min(1, this.tid / LAMPE_OP) * (1 - t) * (1 - t);
  }

  sluk() {
    this.tid = Infinity;
    this.lys.intensity = 0;
  }

  tilstand() { return { styrke: this.lys.intensity, pos: this.lys.position.toArray() }; }
}

export class Effekter {
  // lampe: glimtene lyser på det omkring sig med så stor kraft (Glimtlampe, 0 = ingen lampe)
  constructor(forælder, { lampe = 0 } = {}) {
    this.forælder = forælder;
    this.liste = [];
    this.lampe = lampe ? new Glimtlampe(forælder, lampe) : null;
    if (lampe) this.forvarm();
  }

  // Shaderne til de tre slags effekter (sprite, kugle og hale) laves i delens første billede og ikke ved det første glimt,
  // hvor det gav et lille ryk. Én af hver tegnes usynligt lille én gang og bliver liggende skjult, så shaderne beholdes.
  forvarm() {
    const additiv = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
    const ting = [
      new THREE.Sprite(new THREE.SpriteMaterial({ map: prik(), ...additiv })),
      new THREE.Mesh(kugleGeo, new THREE.MeshBasicMaterial({ transparent: true })),
      new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial(additiv)),
    ];
    for (const o of ting) {
      o.scale.setScalar(1e-5);
      o.frustumCulled = false;
      o.onAfterRender = () => { o.visible = false; };
      this.forælder.add(o);
    }
  }

  // Et lysglimt, der vokser og falmer. frem: se Glimtlampe.tænd
  glimt(pos, størrelse = 3, farve = FARVER.gamma, varighed = 0.6, frem = undefined) {
    this.lampe?.tænd(pos, størrelse, farve, { frem });
    if (ROLIG) størrelse *= 0.6; // dæmpet ved "reducer bevægelse"
    const s = new THREE.Sprite(new THREE.SpriteMaterial({
      map: prik(), color: farve, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    s.position.copy(pos);
    this.forælder.add(s);
    this.liste.push({ obj: s, tid: 0, varighed, opdater: (e, t) => {
      s.scale.setScalar(størrelse * (0.4 + 0.9 * t));
      s.material.opacity = (1 - t) * 0.95;
    } });
  }

  // En lysende ring, der udvider sig (chokbølge)
  bølge(pos, størrelse = 8, farve = new THREE.Color(2.2, 1.8, 1.2), varighed = 0.9) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({
      map: lavRingTekstur(), color: farve, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    s.position.copy(pos);
    this.forælder.add(s);
    this.liste.push({ obj: s, tid: 0, varighed, opdater: (e, t) => {
      s.scale.setScalar(0.5 + størrelse * t);
      s.material.opacity = (1 - t) * 0.9;
    } });
  }

  // En lille partikel, der skydes ud og trækker en hale efter sig
  skyd(fra, retning, slags = 'elektron', fart = 26, varighed = 1.6) {
    const farve = FARVER[slags] || FARVER.elektron;
    const spøgelse = slags === 'neutrino';
    const kugle = new THREE.Mesh(kugleGeo, new THREE.MeshBasicMaterial({ color: farve, transparent: true }));
    kugle.scale.setScalar(spøgelse ? 0.45 : slags === 'neutron' ? 1.6 : 1.1);
    kugle.position.copy(fra);
    const n = 16;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const hale = new THREE.Line(geo, new THREE.LineBasicMaterial({
      color: farve, transparent: true, opacity: spøgelse ? 0.25 : 0.8, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    hale.frustumCulled = false;
    const historik = Array.from({ length: n }, () => fra.clone());
    const v = retning.clone().normalize().multiplyScalar(spøgelse ? fart * 1.6 : fart);
    this.forælder.add(kugle, hale);
    this.liste.push({ obj: kugle, ekstra: hale, tid: 0, varighed, opdater: (dt, t) => {
      kugle.position.addScaledVector(v, dt);
      historik.pop();
      historik.unshift(kugle.position.clone());
      const a = geo.attributes.position.array;
      historik.forEach((p, i) => { a[i * 3] = p.x; a[i * 3 + 1] = p.y; a[i * 3 + 2] = p.z; });
      geo.attributes.position.needsUpdate = true;
      const synlig = Math.min(1, (1 - t) * 3);
      kugle.material.opacity = synlig;
      hale.material.opacity = Math.min(hale.material.opacity, synlig * 0.8);
    } });
  }

  // Tekst, der svæver op og forsvinder (fx "+5,49 MeV"). Lærredet er 256 px bredt og bliver kun bredere, når teksten med
  // skyggen ikke kan være der ("+ ca. 200 MeV" blev skåret over). Skiltet vokser lige så meget, så skriften er lige stor.
  tekst(pos, tekst, farve = '#ffd43b', størrelse = 1.6, varighed = 1.8) {
    const c = document.createElement('canvas');
    const g = c.getContext('2d');
    const SKRIFT = '800 40px system-ui, sans-serif';
    g.font = SKRIFT;
    c.width = Math.max(256, Math.ceil(g.measureText(tekst).width) + 16);
    c.height = 64;
    g.font = SKRIFT; // (en ny bredde nulstiller lærredet)
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.shadowColor = 'rgba(0,0,0,0.8)';
    g.shadowBlur = 8;
    g.fillStyle = farve;
    g.fillText(tekst, c.width / 2, 34);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false }));
    s.scale.set((størrelse * c.width) / c.height, størrelse, 1);
    s.position.copy(pos);
    s.renderOrder = 10;
    this.forælder.add(s);
    this.liste.push({ obj: s, egenTekstur: true, tid: 0, varighed, opdater: (dt, tt) => {
      s.position.y += dt * 1.6;
      s.material.opacity = tt < 0.7 ? 1 : (1 - tt) / 0.3;
    } });
  }

  opdater(dt) {
    this.lampe?.opdater(dt);
    for (const e of this.liste) {
      e.tid += dt;
      const t = Math.min(1, e.tid / e.varighed);
      e.opdater(dt, t);
      if (t >= 1) {
        this.forælder.remove(e.obj);
        if (e.egenTekstur) e.obj.material.map.dispose(); // delte teksturer må ikke smides væk
        e.obj.material.dispose();
        if (e.ekstra) {
          this.forælder.remove(e.ekstra);
          e.ekstra.geometry.dispose();
          e.ekstra.material.dispose();
        }
      }
    }
    this.liste = this.liste.filter((e) => e.tid < e.varighed);
  }
}
