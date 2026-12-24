// Årstidernes byggeklodser: lysbundtet, der rammer Danmark kl. middag, de tynde stråler, aksen med pil, de fire kloder på
// banen, skilte med flere linjer og kameraets plads, så alt passer ind mellem kortet og linjen. Bruges af aarstider.js og
// kan bruges igen af turen (B2 i docs/review-aarstider.md). Alle retninger er enhedsvektorer i verdens koordinater.

import * as THREE from 'three';
import { lavJorden } from './jorden.js';
import { verden, LAV_KVALITET } from '../scene3d.js';

const RAD = Math.PI / 180;

// ---------- Lys: et bundt eller en stråle (en kasse, der formes i shaderen) ----------
// bund: hvor lyset rammer. langs og tvaers: jordstykkets to retninger. sol: retningen op mod Solen. maal: pletten på jorden
// (langs, tværs) og bundtets længde. Så ender bundtet altid præcis i jordens overflade, også når det kommer skråt.
const BUNDT_VERTEX = `
  uniform vec3 bund;
  uniform vec3 langs;
  uniform vec3 tvaers;
  uniform vec3 sol;
  uniform vec3 maal;
  varying float vVej;
  void main() {
    vVej = position.y;
    vec3 p = bund + langs * position.x * maal.x + tvaers * position.z * maal.y + sol * position.y * maal.z;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`;
const BUNDT_FRAGMENT = `
  uniform vec3 farve;
  uniform vec3 maal;
  uniform float styrke;
  uniform float puls;
  uniform float tid;
  varying float vVej;
  void main() {
    float boelge = pow(0.5 + 0.5 * sin(vVej * maal.z * 3.2 + tid * 5.0), 6.0); // glimt, der løber ned mod Jorden
    float ud = 1.0 - smoothstep(0.45, 1.0, vVej); // toner ud op mod Solen
    gl_FragColor = vec4(farve * styrke * ud * (1.0 - puls + puls * 1.6 * boelge), 1.0);
  }`;
let kasse = null; // deles af bundtet og strålerne (y går fra 0 ved jorden til 1 oppe mod Solen)
function lavLys(farve, puls) {
  kasse ??= new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const materiale = new THREE.ShaderMaterial({
    uniforms: {
      bund: { value: new THREE.Vector3() }, langs: { value: new THREE.Vector3(1, 0, 0) }, tvaers: { value: new THREE.Vector3(0, 0, 1) },
      sol: { value: new THREE.Vector3(0, 1, 0) }, maal: { value: new THREE.Vector3(1, 1, 1) },
      farve: { value: new THREE.Color(farve) }, styrke: { value: 1 }, puls: { value: puls }, tid: { value: 0 },
    },
    vertexShader: BUNDT_VERTEX, fragmentShader: BUNDT_FRAGMENT,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(kasse, materiale);
  mesh.frustumCulled = false;
  return mesh;
}

// De tynde stråler, der rammer Jorden (y i kloderadier, midt for den side, der vender mod Solen)
export function lavStråler(R, højder = [-0.3, -0.58, -0.85], længde = 7.5) {
  const gruppe = new THREE.Group();
  const stråler = højder.map((y) => ({ y: y * R, mesh: lavLys('#ffc65c', 0.4) }));
  gruppe.add(...stråler.map((s) => s.mesh));
  const op = new THREE.Vector3(0, 1, 0);
  const ender = stråler.map(() => new THREE.Vector3());
  return {
    gruppe,
    ender, // hvor strålerne rammer (i forhold til Jordens midte, til testen)
    sæt(sol) {
      stråler.forEach(({ y, mesh }, i) => {
        const u = mesh.material.uniforms;
        u.bund.value.copy(ender[i].copy(sol).multiplyScalar(Math.sqrt(R * R - y * y)).setY(y));
        u.sol.value.copy(sol);
        u.langs.value.copy(op);
        u.tvaers.value.crossVectors(sol, op);
        u.maal.value.set(0.028, 0.028, længde);
      });
    },
    tænd(styrke, tid) {
      for (const { mesh } of stråler) { mesh.material.uniforms.styrke.value = styrke * 0.6; mesh.material.uniforms.tid.value = tid; }
      gruppe.visible = styrke > 0.01;
    },
  };
}

// Bundtet kl. middag: altid lige bredt (bredde), men pletten på jorden bliver bredde / sin(Solens højde) lang. Pletten er
// også svagere, jo større den er, for det er det samme lys. akse: Jordens akse. breddegrad: stedet på Jorden.
export function lavLysbundt(R, breddegrad, bredde = 0.3) {
  const gruppe = new THREE.Group();
  const bundt = lavLys('#ffb938', 0.16);
  // Jorden i Danmark: et lille, fladt stykke, og pletten ovenpå
  const jordMat = new THREE.MeshBasicMaterial({ color: '#5f74a3', transparent: true });
  const jord = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.04, 0.42), jordMat);
  const pletMat = new THREE.MeshBasicMaterial({ color: '#fff0c2', transparent: true });
  const plet = new THREE.Mesh(new THREE.BoxGeometry(1, 0.075, bredde + 0.05), pletMat);
  // Hvor stor pletten er på årets længste dag (to små streger, når pletten er større end det)
  const stregMat = new THREE.MeshBasicMaterial({ color: '#dfe7ff', transparent: true });
  const streger = [-1, 1].map((side) => {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.2, 0.022), stregMat);
    s.userData.side = side;
    return s;
  });
  const stykke = new THREE.Group();
  stykke.add(jord, plet, ...streger);
  gruppe.add(bundt, stykke);
  const n = new THREE.Vector3(), t = new THREE.Vector3(), d = new THREE.Vector3(), midt = new THREE.Vector3();
  const m = new THREE.Matrix4();
  const stærk = new THREE.Color('#fff0c2'), farve = new THREE.Color();
  const tilstand = { højde: 0, længde: 0, vist: 0, normal: n, midt };
  return {
    gruppe,
    tilstand,
    bredde,
    // sol: fra Jorden mod Solen. vækst (0-1): fra mindste (fx plettens længde i juni) til den rigtige længde
    sæt(sol, akse, vækst = 1, mindste = 0) {
      const dekl = akse.dot(sol);
      n.copy(sol).addScaledVector(akse, -dekl).normalize().multiplyScalar(Math.cos(breddegrad * RAD)).addScaledVector(akse, Math.sin(breddegrad * RAD)).normalize();
      const sinH = Math.max(0.02, n.dot(sol));
      t.copy(sol).addScaledVector(n, -sinH).normalize();
      d.crossVectors(t, n);
      midt.copy(n).multiplyScalar(R * 1.012);
      const længde = bredde / sinH;
      tilstand.højde = Math.asin(sinH) / RAD;
      tilstand.længde = længde;
      tilstand.vist = mindste ? mindste + (længde - mindste) * vækst : længde;
      const u = bundt.material.uniforms;
      u.bund.value.copy(midt).addScaledVector(n, 0.03);
      u.langs.value.copy(t);
      u.tvaers.value.copy(d);
      u.sol.value.copy(sol);
      u.maal.value.set(længde, bredde, 8);
      stykke.quaternion.setFromRotationMatrix(m.makeBasis(t, n, d));
      stykke.position.copy(midt);
      plet.scale.x = tilstand.vist;
      plet.position.y = 0.012;
      pletMat.color.copy(farve.copy(stærk).multiplyScalar(0.5 + 1.1 * (bredde / tilstand.vist)));
      const vis = mindste > 0 && tilstand.vist > mindste * 1.35;
      for (const s of streger) {
        s.visible = vis;
        s.position.set((s.userData.side * mindste) / 2, 0.1, bredde / 2);
      }
    },
    tænd(styrke, tid) {
      const u = bundt.material.uniforms;
      u.styrke.value = styrke * 0.36;
      u.tid.value = tid;
      jordMat.opacity = pletMat.opacity = stregMat.opacity = styrke;
      gruppe.visible = styrke > 0.01;
    },
    streger: () => streger[0].visible, // vises plettens størrelse i juni?
  };
}

// ---------- Aksen: en tyk stang med en pil mod nord (sættes i klodens hældning) ----------
export function lavAkse(R, tyk = 0.022) {
  const gruppe = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: '#8d9cc2' });
  const stang = new THREE.Mesh(new THREE.CylinderGeometry(R * tyk, R * tyk, R * 2.7, 10), mat);
  const pil = new THREE.Mesh(new THREE.ConeGeometry(R * tyk * 3.6, R * 0.26, 16), new THREE.MeshBasicMaterial({ color: '#b4c2e2' }));
  pil.position.y = R * 1.46;
  gruppe.add(stang, pil);
  return gruppe;
}
export const AKSE_TOP = 1.6; // pilens spids i kloderadier

// ---------- Skilte med flere linjer. sæt([{ tekst, farve, stor? }]) tegner det igen, sætPx giver bogstaverne en højde i rummet ----------
export function lavSkilt(linjer = [], ankerX = 0.5, ankerY = 0.5) {
  const PX = 40; // bogstavernes højde i lærredet
  const mat = new THREE.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.center.set(ankerX, ankerY);
  sprite.renderOrder = 3;
  let nøgle = '', b = 1, h = 1, str = 0.4;
  const skaler = () => sprite.scale.set((b / PX) * str, (h / PX) * str, 1);
  function sæt(nye) {
    const ny = JSON.stringify(nye);
    if (ny === nøgle) return;
    nøgle = ny;
    const c = document.createElement('canvas');
    const g = c.getContext('2d');
    const font = (l) => `800 ${Math.round(PX * (l.stor ?? 1))}px system-ui, sans-serif`;
    b = 0; h = 16;
    for (const l of nye) { g.font = font(l); b = Math.max(b, Math.ceil(g.measureText(l.tekst).width) + 24); h += PX * (l.stor ?? 1) * 1.24; }
    c.width = b;
    c.height = h = Math.ceil(h);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.lineWidth = 8;
    g.strokeStyle = 'rgba(5,8,20,0.9)';
    let y = 8;
    for (const l of nye) {
      const høj = PX * (l.stor ?? 1) * 1.24;
      g.font = font(l);
      g.strokeText(l.tekst, b / 2, y + høj / 2);
      g.fillStyle = l.farve;
      g.fillText(l.tekst, b / 2, y + høj / 2);
      y += høj;
    }
    mat.map?.dispose();
    mat.map = new THREE.CanvasTexture(c);
    mat.map.colorSpace = THREE.SRGBColorSpace;
    mat.needsUpdate = true;
    skaler();
  }
  if (linjer.length) sæt(linjer);
  return {
    sprite,
    sæt,
    tekst: () => (nøgle ? JSON.parse(nøgle).map((l) => l.tekst) : []),
    størrelse: (s) => { str = s; skaler(); }, // bogstavernes højde i rummets enheder
    // Bogstaverne er px høje på skærmen, uanset hvor langt væk skiltet er
    følgPx: (px) => {
      const k = verden.kamera;
      str = (px * Math.max(1, sprite.getWorldPosition(hj).applyMatrix4(k.matrixWorldInverse).negate().z)) / pxVed1();
      skaler();
    },
    mål: () => [sprite.scale.x, sprite.scale.y],
  };
}

// ---------- De fire kloder på banen ----------
// datoer: [{ n, linjer, drej?, vedSiden? }] (n = dagen i året, linjer = skiltet under kloden, eller til højre for den med
// vedSiden, så det ikke ligger oven i Solen). plads(n) giver klodens plads.
export function lavKloder(datoer, plads, r, hældning) {
  const gruppe = new THREE.Group();
  // Små på skærmen: færre punkter (jorden.js laver kuglerne til at blive set tæt på)
  const [bred, høj] = LAV_KVALITET ? [40, 26] : [64, 42];
  const kugle = new THREE.SphereGeometry(r, bred, høj);
  const kloder = datoer.map(({ n, linjer, drej = 0, vedSiden = false }) => {
    const j = lavJorden(r, { hældning });
    j.klode.traverse((o) => {
      if (o.geometry?.type !== 'SphereGeometry') return;
      const R = o.geometry.parameters.radius;
      o.geometry.dispose();
      o.geometry = R === r ? kugle : new THREE.SphereGeometry(R, bred, høj);
    });
    const luft = j.klode.children.find((o) => o.material?.uniforms?.H)?.material.uniforms;
    j.klode.position.copy(plads(n));
    j.sætLys(new THREE.Vector3(), 2);
    j.sætDato(n);
    j.omdrejning.rotation.y = drej;
    j.hældning.add(lavAkse(r, 0.045));
    const skilt = vedSiden ? lavSkilt(linjer, 0, 0.5) : lavSkilt(linjer, 0.5, 1);
    gruppe.add(j.klode, skilt.sprite);
    return { n, r, vedSiden, linjer, plads: j.klode.position, klode: j.klode, skilt, omdrejning: j.omdrejning, luft, luftH: luft?.H.value };
  });
  return {
    gruppe,
    kloder,
    // mængde: 0 = væk, 1 = fremme. stor: Jorden, der kører (kloden på datoen viger for den). op: kameraets opad
    sæt(mængde, stor, storR, op, tilHøjre, px) {
      gruppe.visible = mængde > 0.01;
      if (!gruppe.visible) return;
      for (const k of kloder) {
        const fri = Math.min(1, Math.max(0, (k.plads.distanceTo(stor) - storR) / k.r));
        const s = Math.max(0.001, mængde * fri);
        k.klode.visible = s > 0.02;
        k.klode.scale.setScalar(s);
        if (k.luft) { k.luft.R.value = k.r * s; k.luft.H.value = k.luftH * s; } // (luften regner i verdens mål)
        k.skilt.sprite.material.opacity = mængde;
        const ud = (k.r + (storR - k.r) * (1 - fri)) * 1.12;
        if (k.vedSiden) k.skilt.sprite.position.copy(k.plads).addScaledVector(tilHøjre, ud);
        else k.skilt.sprite.position.copy(k.plads).addScaledVector(op, -ud);
        k.skilt.følgPx(px);
      }
    },
  };
}

// ---------- Målebåndet: en blå streg fra Solen til Jorden med afstanden på ----------
export function lavMålebånd() {
  const gruppe = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: '#7fb2ff', transparent: true, depthWrite: false });
  const streg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 8), mat);
  const ender = [0, 1].map(() => new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.7, 8), mat));
  const skilt = lavSkilt([], 0.5, 0);
  gruppe.add(streg, ...ender, skilt.sprite);
  const ret = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  return {
    gruppe,
    tekst: () => skilt.tekst()[0] ?? '',
    // Solen er i midten. fra og luft: hvor langt fra Solens og Jordens midte stregen holder op
    sæt(mængde, jord, fra, luft, tekst, op, px) {
      gruppe.visible = mængde > 0.01;
      if (!gruppe.visible) return;
      const til = jord.length() - luft;
      ret.copy(jord).normalize();
      streg.quaternion.setFromUnitVectors(Y, ret);
      streg.scale.y = til - fra;
      streg.position.copy(ret).multiplyScalar((fra + til) / 2);
      ender[0].position.copy(ret).multiplyScalar(fra);
      ender[1].position.copy(ret).multiplyScalar(til);
      mat.opacity = skilt.sprite.material.opacity = mængde;
      skilt.sæt([{ tekst, farve: '#9fc4ff', stor: 1.25 }]);
      skilt.sprite.position.copy(ret).multiplyScalar(fra + (til - fra) * 0.6).addScaledVector(op, 0.25); // (lidt nærmest Jorden, fri af Solen)
      skilt.følgPx(px);
    },
  };
}

// ---------- Pilene, der bliver stående, hvor Jorden har været: De peger alle samme vej ----------
export function lavPile(pladser, r, hældning) {
  const gruppe = new THREE.Group();
  const pile = pladser.map((plads) => {
    const pil = lavAkse(r, 0.045);
    pil.position.copy(plads);
    pil.rotation.z = -hældning * RAD;
    gruppe.add(pil);
    return { pil, plads, set: false, str: 0 };
  });
  const før = new THREE.Vector3(), nu = new THREE.Vector3();
  let harFør = false;
  return {
    gruppe,
    antal: () => (gruppe.visible ? pile.filter((p) => p.set).length : 0),
    nulstil() { harFør = false; for (const p of pile) { p.set = false; p.str = 0; } },
    // Jorden har passeret pilens plads: Pladsen ligger på buen fra det sidste billede til nu (så et hurtigt træk også tæller)
    sæt(mængde, jord, storR, dt) {
      gruppe.visible = mængde > 0.01;
      if (!gruppe.visible) return;
      nu.copy(jord);
      for (const p of pile) {
        if (harFør && !p.set) {
          const hel = før.angleTo(nu);
          if (hel < 3 && før.angleTo(p.plads) + p.plads.angleTo(nu) <= hel + 0.002) p.set = true;
        }
        // Pilen kommer frem, når Jorden er forbi
        const fri = p.plads.distanceTo(nu) > storR * 1.1;
        p.str = p.set && fri ? Math.min(1, p.str + dt * 4) : p.set ? p.str : 0;
        p.pil.visible = p.str > 0.01;
        p.pil.scale.setScalar(Math.max(0.001, p.str * mængde));
      }
      før.copy(nu);
      harFør = true;
    },
  };
}

// ---------- Kameraets plads: tingene skal kunne ses i ruden og må ikke stå bag kortet eller en knap ----------
// ting(afstand): [[Vector3, …], …] (hver ting er de punkter, der ligger om den. Skilte har en fast størrelse i px, så de
// fylder mere i rummet, jo længere væk kameraet er). az og el: hvorfra kameraet ser (radianer, 0 = fra
// +z). rude og forbudt: { x0, x1, y0, y1 } i px fra hullets midte (y opad). Man kan starte fra det sidste resultat
// (afstand og mål), og loft er den bedste pris indtil nu, så dårligere ruder opgives tidligt. Giver { mål, afstand, straf }, så
// alt lige passer i ruden. straf er 0, når ingen ting rammer noget forbudt, og ingen skilte (punkter.skilt) rammer hinanden.
const høj = new THREE.Vector3(), side = new THREE.Vector3(), mod = new THREE.Vector3(), hj = new THREE.Vector3();
export const retningAf = (az, el, v = new THREE.Vector3()) => v.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
// Pixel pr. enhed i afstanden 1 fra kameraet (hullet er kun et udsnit af kameraets billede, se centrerVindue)
export const pxVed1 = () => (verden.kamera.view?.fullHeight ?? innerHeight) / (2 * Math.tan((verden.kamera.fov * RAD) / 2));
export function pasIRude(ting, az, el, rude, forbudt = [], { afstand: start = 30, mål: startMål, loft = Infinity } = {}) {
  retningAf(az, el, mod);
  side.set(Math.cos(az), 0, -Math.sin(az));
  høj.crossVectors(mod, side);
  const px = pxVed1();
  const mål = startMål?.clone() ?? new THREE.Vector3();
  let d = start, kasser;
  const mål1 = () => ting(d).map((punkter) => {
    const k = { skilt: punkter.skilt, x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
    for (const p of punkter) {
      hj.copy(p).sub(mål);
      const dyb = Math.max(0.5, d - hj.dot(mod));
      const x = (hj.dot(side) * px) / dyb, y = (hj.dot(høj) * px) / dyb;
      k.x0 = Math.min(k.x0, x); k.x1 = Math.max(k.x1, x); k.y0 = Math.min(k.y0, y); k.y1 = Math.max(k.y1, y);
    }
    return k;
  });
  for (let i = 0; i < 22; i++) {
    kasser = mål1();
    const x0 = Math.min(...kasser.map((k) => k.x0)), x1 = Math.max(...kasser.map((k) => k.x1));
    const y0 = Math.min(...kasser.map((k) => k.y0)), y1 = Math.max(...kasser.map((k) => k.y1));
    // (dæmpet, for skiltene vokser med afstanden, og så svinger det ellers)
    const f = Math.min(1.6, Math.max(0.65, 6 / d, (x1 - x0) / (rude.x1 - rude.x0), (y1 - y0) / (rude.y1 - rude.y0)));
    mål.addScaledVector(side, (((x0 + x1) / 2 / f - (rude.x0 + rude.x1) / 2) * d * f) / px);
    mål.addScaledVector(høj, (((y0 + y1) / 2 / f - (rude.y0 + rude.y1) / 2) * d * f) / px);
    d *= f;
    const flyt = Math.hypot(((x0 + x1) / f - rude.x0 - rude.x1) / 2, ((y0 + y1) / f - rude.y0 - rude.y1) / 2);
    if (i > 5 && f > 0.99 && d > loft * 1.1) break; // en anden rude er allerede bedre
    if (Math.abs(f - 1) < 0.002 && flyt < 0.7) break; // på plads
  }
  kasser = mål1();
  // straf: hvor mange px² af tingene, der står bag noget, uden for ruden eller oven i et andet skilt
  const fælles = (k, f) => Math.max(0, Math.min(k.x1, f.x1) - Math.max(k.x0, f.x0)) * Math.max(0, Math.min(k.y1, f.y1) - Math.max(k.y0, f.y0));
  const skilte = kasser.filter((k) => k.skilt);
  let straf = 0;
  for (const k of kasser) {
    for (const f of forbudt) straf += fælles(k, f);
    straf += Math.max(0, (k.x1 - k.x0) * (k.y1 - k.y0) - fælles(k, { x0: rude.x0 - 6, x1: rude.x1 + 6, y0: rude.y0 - 6, y1: rude.y1 + 6 }));
  }
  skilte.forEach((k, i) => skilte.forEach((m, j) => { if (j > i) straf += fælles(k, m); }));
  return { mål, afstand: d, straf: Math.round(straf / 40) };
}
