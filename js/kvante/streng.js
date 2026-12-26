// Strengen i scenen "Strengen og trappen" (Kvantefysik forløb 2 "Atomets toner", PR T1): en lysende streng spændt
// mellem en motor og en stolpe. Motoren ryster den venstre ende lidt op og ned, og strengen regnes som en rigtig streng
// (bølgeligningen med lidt dæmpning, punkt for punkt i små trin), så den selv finder sin form: Ved de rigtige toner
// svinger den sig op til en stor, rolig bølge med 1, 2 eller 3 buer, ved alle andre rokker den kun lidt. Modellen og
// tallene står i js/data/kvante-toner.js (STRENG og forstærkning til testen). Gruppen har sine egne enheder: Strengen
// går fra x = 0 (motorens arm) til x = LÆNGDE (stolpen) i højden y = 0, og js/kvante-toner.js stiller den i scenen.
// Turen (omarbejdet 6. december 2026): Uden motor (visMotor(false)) er strengen spændt mellem to stolper, og knips() giver
// den et knips (en spids form, der bliver blød, fordi de høje toner dør hurtigere ud, som på en rigtig streng). stående(n)
// tegner en stående bølge med n buer (trinet "Elektronens trin" sammenligner med skyen), og skinnen med knoppen under
// strengen er motorens fart ("Langsomt" til "Hurtigt", trinet "Find strengens toner").

import * as THREE from 'three';
import { blødTekstur } from '../kosmos/faelles.js';
import { ROLIG } from '../scene3d.js';
import { STRENG } from '../data/kvante-toner.js';

export const LÆNGDE = 5.0; // strengens længde i scenen
export const HØJDE = 3.0; // strengens laveste højde over bordet (stolpen og motorens søjle går ned til bordet)
const N = STRENG.punkter;
const DT = 0.0125; // strengens tidsskridt (i dens egne enheder, under h/c = 1/64, så regningen er stabil)
const A = STRENG.motor * LÆNGDE; // motorens udsving i scenen
const BÅND = 0.028; // strengens halve tykkelse
const GLØD = 0.16; // gløden om strengen (halv bredde)
const BLINK_TID = 0.9; // s, glimtet langs strengen, når turen finder en ny tone (wow-runden i T3)
const KNIPS = 0.1; // knipsets udsving (af længden)
const KNIPS_DÆMP = 0.06; // dæmpningen uden motor (et knips klinger i flere sekunder)
const HØJ_DÆMP = 0.009; // uden motor: de høje toner dør hurtigere ud (v'' fra krumningen af v, stabil under h²/(2·DT))
const STÅ = 0.05; // den stående bølges udsving (af længden)
const STÅ_SKIFT = 0.45; // s, den stående bølge skifter antal buer
export const SKINNE_Y = -0.95; // skinnen under strengen (gruppens enheder)
const SKINNE_Z = 0.3;
const KNÆK = -1.5; // apparaterne fra Blender: Alt på en stolpe under denne højde følger bordet, når strengen kommer højere op

export function lavStreng() {
  const gruppe = new THREE.Group();
  const y = new Float32Array(N + 1); // udsving i strengens enheder (længden 1)
  const v = new Float32Array(N + 1);
  let t = 1.5; // tonen i grundtoner
  let fase = 0; // motorens fase (radianer)
  let rest = 0;
  let top = 0; // det største udsving for nylig (falder langsomt), og formen, da det var størst (til testen)
  const form = new Float32Array(N + 1);
  let højde = HØJDE; // strengens højde over bordet (højere på et smalt billede, sætHøjde)
  let blinkT = 0; // 1 → 0: glimtet langs strengen (blink())
  let motorPå = true;
  let stå = null; // { n, fra, e, t }: den stående bølge (stående(n)), ellers regnes strengen

  // Stolpen til højre og motoren til venstre (en kasse på en søjle, et hjul, der drejer, og en arm, der går op og ned)
  const metal = new THREE.MeshStandardMaterial({ color: 0x5a6789, roughness: 0.55, metalness: 0.3 });
  const stolpe = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, HØJDE + 0.12, 16), metal);
  stolpe.position.set(LÆNGDE, -HØJDE / 2 + 0.06, 0);
  const knop = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), metal);
  knop.position.set(LÆNGDE, 0, 0);
  const søjle = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, HØJDE - 0.3, 16), metal);
  søjle.position.set(-0.42, -HØJDE / 2 - 0.15, 0);
  const motor = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.5, 0.5), new THREE.MeshStandardMaterial({ color: 0x31406e, roughness: 0.5, metalness: 0.3 }));
  motor.position.set(-0.42, -0.3, 0);
  const hjul = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 24), new THREE.MeshStandardMaterial({ color: 0x9fb2dd, roughness: 0.35, metalness: 0.5 }));
  hjul.rotation.x = Math.PI / 2;
  hjul.position.set(-0.42, -0.3, 0.27);
  const prik = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.06, 10), new THREE.MeshBasicMaterial({ color: 0xffd166 }));
  prik.rotation.x = Math.PI / 2;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.06), metal);
  gruppe.add(stolpe, knop, søjle, motor, hjul, prik, arm);
  // Uden motor: en stolpe i venstre ende også
  const stolpeV = stolpe.clone();
  stolpeV.position.x = 0;
  const knopV = knop.clone();
  knopV.position.x = 0;
  stolpeV.visible = knopV.visible = false;
  gruppe.add(stolpeV, knopV);
  const motorDele = [søjle, motor, hjul, prik, arm];
  let høje = null; // apparaterne fra Blender: [formen, punkternes y] for stolpen og søjlen (klædOm)

  // Skinnen under strengen: motorens fart fra "Langsomt" (venstre) til "Hurtigt" (højre, en pil), en knop og et mærke for
  // hver tone, man har fundet
  const skinne = new THREE.Group();
  const skinneMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.68, 1.0) });
  const bar = new THREE.Mesh(new THREE.BoxGeometry(LÆNGDE, 0.035, 0.035), skinneMat);
  bar.position.set(LÆNGDE / 2, 0, 0);
  const spids = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 16), skinneMat);
  spids.rotation.z = -Math.PI / 2;
  spids.position.set(LÆNGDE + 0.1, 0, 0);
  const knopMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.25, 1.1, 0.6) });
  const skinneKnop = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), knopMat);
  const knopGlød = new THREE.Sprite(new THREE.SpriteMaterial({ map: blødTekstur(), color: 0xffd98a, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending }));
  knopGlød.scale.setScalar(0.5);
  skinneKnop.add(knopGlød);
  const streger = [1, 2, 3].map(() => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.24, 0.035), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 1.1, 0.5) }));
    m.visible = false;
    skinne.add(m);
    return m;
  });
  skinne.add(bar, spids, skinneKnop);
  skinne.position.set(0, SKINNE_Y, SKINNE_Z);
  skinne.visible = false;
  gruppe.add(skinne);

  // Strengen: et lysende bånd og en blød glød, der følger punkterne (faste x, nye y hvert billede)
  const kerneMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.15, 1.05, 0.8), side: THREE.DoubleSide });
  const glødMat = new THREE.MeshBasicMaterial({ map: lavGlødTekstur(), color: new THREE.Color(1, 0.75, 0.35), transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const kerne = lavBånd(BÅND, kerneMat);
  const glød = lavBånd(GLØD, glødMat);
  glød.mesh.renderOrder = 2;
  gruppe.add(glød.mesh, kerne.mesh);
  // Et lille skær ved motorens arm (der, hvor strengen bliver rystet)
  const skær = new THREE.Sprite(new THREE.SpriteMaterial({ map: blødTekstur(), color: 0xffc070, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
  skær.scale.setScalar(0.5);
  gruppe.add(skær);

  function lavBånd(halv, mat) {
    const pos = new Float32Array((N + 1) * 2 * 3);
    const uv = new Float32Array((N + 1) * 2 * 2);
    const idx = [];
    for (let i = 0; i <= N; i++) {
      uv.set([i / N, 0, i / N, 1], i * 4);
      if (i < N) {
        const a = i * 2;
        idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setIndex(idx);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    return { mesh, pos, halv };
  }

  // Båndene følger strengen: hvert punkt får en top og en bund vinkelret på strengen (så en stejl bue ikke bliver tynd)
  function tegn() {
    const h = LÆNGDE / N;
    for (const bånd of [kerne, glød]) {
      const p = bånd.pos;
      for (let i = 0; i <= N; i++) {
        const yi = y[i] * LÆNGDE;
        const hæld = ((y[Math.min(N, i + 1)] - y[Math.max(0, i - 1)]) * LÆNGDE) / (h * (i === 0 || i === N ? 1 : 2));
        const l = Math.hypot(1, hæld);
        const nx = (-hæld / l) * bånd.halv;
        const ny = (1 / l) * bånd.halv;
        const x = i * h;
        p.set([x - nx, yi - ny, 0, x + nx, yi + ny, 0], i * 6);
      }
      bånd.mesh.geometry.attributes.position.needsUpdate = true;
    }
    hjul.rotation.y = fase;
    prik.position.set(-0.42 + 0.12 * Math.cos(fase), -0.3 + 0.12 * Math.sin(fase), 0.31);
    arm.position.set(0, y[0] * LÆNGDE - 0.17, 0);
    skær.position.set(0, y[0] * LÆNGDE, 0.02);
  }

  // Strengen regnes frem i små trin (strengens tid = rigtig tid · STRENG.tid). Motoren: y(0) = a · sin(ωt), ω = π · tonen.
  function opdater(dt) {
    if (stå) return opdaterStående(dt);
    rest += Math.min(dt, 0.1) * STRENG.tid;
    const h = 1 / N;
    const c2 = 1 / (h * h);
    const β2 = 2 * (motorPå ? STRENG.dæmpning : KNIPS_DÆMP); // (et knips klinger lidt længere)
    const ω = Math.PI * t;
    const a = motorPå ? STRENG.motor : 0;
    // Uden motor dør de høje toner hurtigere ud end grundtonen (som på en rigtig streng), så et knips bliver én blød bue
    const η = motorPå ? 0 : HØJ_DÆMP * c2;
    while (rest >= DT) {
      rest -= DT;
      fase = (fase + ω * DT) % (2 * Math.PI);
      y[0] = a * Math.sin(fase);
      for (let i = 1; i < N; i++) v[i] += DT * (c2 * (y[i + 1] - 2 * y[i] + y[i - 1]) - β2 * v[i] + η * (v[i + 1] - 2 * v[i] + v[i - 1]));
      for (let i = 1; i < N; i++) y[i] += DT * v[i];
      top *= 0.995; // (falder til det halve på ca. et halvt sekund)
      let m = 0;
      for (let i = 1; i < N; i++) m = Math.max(m, Math.abs(y[i]));
      if (m >= top) {
        top = m;
        form.set(y);
      }
    }
    // Gløden vokser og bliver stærkere, jo kraftigere strengen svinger (ved en resonans "vågner" den), og glimtet fra
    // blink() løber ud på knap et sekund (svagere med "reducer bevægelse")
    blinkT = Math.max(0, blinkT - Math.min(dt, 0.1) / BLINK_TID);
    const styrke = Math.min(1, top / STRENG.motor / 5.6);
    const b = blinkT * blinkT * (ROLIG ? 0.4 : 1);
    glød.halv = GLØD * (1 + 0.55 * styrke + 1.4 * b);
    glødMat.opacity = 0.42 + 0.3 * styrke + 0.3 * b;
    tegn();
  }

  // Den stående bølge med n buer: y = STÅ · sin(nπx) · sin(nπ · tid), og et blødt skift, når n ændres
  function opdaterStående(dt) {
    stå.t += Math.min(dt, 0.1) * STRENG.tid;
    stå.e = ROLIG ? 1 : Math.min(1, stå.e + dt / STÅ_SKIFT);
    const e = stå.e * stå.e * (3 - 2 * stå.e);
    for (let i = 0; i <= N; i++) {
      const x = i / N;
      const ny = Math.sin(stå.n * Math.PI * x) * Math.sin(stå.n * Math.PI * stå.t);
      const før = stå.fra ? Math.sin(stå.fra * Math.PI * x) * Math.sin(stå.fra * Math.PI * stå.t) : 0;
      y[i] = STÅ * (før * (1 - e) + ny * e);
    }
    glød.halv = GLØD * 1.3;
    glødMat.opacity = 0.6;
    tegn();
  }

  // Det største udsving for nylig, i forhold til motorens (til testen). En stående bølge går gennem hvilestillingen to
  // gange i hver svingning, så det er toppen over den seneste tid, ikke udsvinget i netop dette øjeblik.
  const udsving = () => top / STRENG.motor;
  // Antal steder (ud over enderne), hvor strengen står stille (knuder): fortegnsskift langs strengen i formen, da den
  // svingede mest. Til testen: Ved 3 buer er der 2 knuder.
  function knuder() {
    if (top < 1e-6) return 0;
    let skift = 0;
    let fortegn = 0;
    for (let i = 2; i < N - 1; i++) {
      if (Math.abs(form[i]) < top * 0.08) continue;
      const f = Math.sign(form[i]);
      if (fortegn && f !== fortegn) skift++;
      fortegn = f;
    }
    return skift;
  }

  tegn();
  return {
    gruppe,
    sætTone(ny) { t = ny; },
    tone: () => t,
    // Et glimt langs strengen (turen har fundet en ny tone)
    blink() { blinkT = 1; },
    opdater,
    udsving,
    knuder,
    // Motoren til venstre (laboratoriet og trinet med skinnen) eller en stolpe i begge ender (knipset)
    visMotor(på) {
      motorPå = på;
      for (const d of motorDele) d.visible = på;
      skær.visible = på;
      stolpeV.visible = knopV.visible = !på;
    },
    // Et knips ved x (0-1 langs strengen): en spids form, der slippes
    knips(x = 0.5) {
      stå = null;
      for (let i = 1; i < N; i++) {
        const u = i / N;
        y[i] += KNIPS * (u < x ? u / x : (1 - u) / (1 - x));
        v[i] = 0;
      }
      top = 0;
      tegn();
    },
    // Den stående bølge med n buer (null: strengen regnes igen, i ro)
    stående(n) {
      if (!n) {
        if (stå) { stå = null; this.nulstil(); }
        return;
      }
      if (stå?.n === n) return;
      stå = { n, fra: stå ? stå.n : 0, e: stå ? 0 : 1, t: stå ? stå.t : 0 };
      if (!stå.fra) stå.e = ROLIG ? 1 : 0;
    },
    buer: () => stå?.n ?? 0,
    motor: () => motorPå,
    // Stolperne og motorens søjle (væk, når strengen hænger lille over skyen i trinet "Elektronens trin")
    visStolper(på) {
      stolpe.visible = på;
      stolpeV.visible = på && !motorPå;
      søjle.visible = på && motorPå;
    },
    skinne: () => skinne.visible,
    // Skinnen: synlig, knoppens plads (0-100 som tonens skyder) og mærket for en fundet tone
    visSkinne(på) { skinne.visible = på; },
    sætKnop(s) { skinneKnop.position.x = (s / 100) * LÆNGDE; },
    markér(n, s) {
      const m = streger[n - 1];
      if (!m) return;
      m.visible = true;
      m.position.x = (s / 100) * LÆNGDE;
    },
    nulstilSkinne() { for (const m of streger) m.visible = false; },
    // Strengen i ro igen (Forfra)
    nulstil() {
      stå = null;
      y.fill(0);
      v.fill(0);
      form.fill(0);
      top = 0;
      fase = 0;
      rest = 0;
      blinkT = 0;
      tegn();
    },
    // Punkter til mærkerne (i gruppens koordinater): motoren og strengens midte
    punkt(hvad, ud) {
      if (hvad === 'motor') return ud.set(-0.42, -0.62, 0.25);
      if (hvad === 'knop') return ud.set(skinneKnop.position.x, SKINNE_Y, SKINNE_Z);
      if (hvad === 'skinneStart') return ud.set(0, SKINNE_Y - 0.1, SKINNE_Z);
      if (hvad === 'skinneSlut') return ud.set(LÆNGDE + 0.2, SKINNE_Y, SKINNE_Z);
      if (hvad.startsWith('bue')) { const m = streger[Number(hvad.slice(3)) - 1]; return ud.set(m.position.x, SKINNE_Y - 0.14, SKINNE_Z); }
      if (hvad === 'top') return ud.set(LÆNGDE / 2, STÅ * LÆNGDE + 0.15, 0);
      return ud.set(LÆNGDE / 2, 0, 0);
    },
    // Et punkt på skinnen (0-1) i gruppens enheder (til trækket langs skinnen)
    skinnePunkt: (u, ud) => ud.set(u * LÆNGDE, SKINNE_Y, SKINNE_Z),
    // Højden over bordet: stolpen og motorens søjle bliver længere, så de stadig står på bordet (gruppens y sættes udefra)
    sætHøjde(h) {
      højde = h;
      if (høje) {
        // Stangen bliver længere, og foden beholder sin form
        for (const [g, y0] of høje) {
          const p = g.attributes.position;
          for (let i = 0; i < y0.length; i++) p.array[i * 3 + 1] = y0[i] < KNÆK ? y0[i] - (h - HØJDE) : y0[i];
          p.needsUpdate = true;
          g.computeBoundingSphere();
        }
        return;
      }
      for (const st of [stolpe, stolpeV]) {
        st.scale.y = (h + 0.12) / (HØJDE + 0.12);
        st.position.y = -h / 2 + 0.06;
      }
      søjle.scale.y = (h - 0.3) / (HØJDE - 0.3);
      søjle.position.y = -h / 2 - 0.15;
    },
    // Apparaterne fra Blender (js/kvante/toner-blender.js): de samme net får nye former, så resten af koden ikke mærker det.
    // form(navn) giver formen, og m er { metal, lak }
    klædOm(form, m) {
      const nyt = (net, navn, mat, kaster = true) => {
        net.geometry = form(navn);
        net.material = mat;
        net.name = navn;
        net.castShadow = kaster;
        net.receiveShadow = true;
        return net;
      };
      for (const net of [stolpe, knop, søjle, motor, hjul, arm]) net.geometry.dispose();
      nyt(stolpe, 'stolpe', m.metal);
      nyt(knop, 'klemme', m.metal);
      nyt(søjle, 'soejle', m.metal);
      nyt(motor, 'motor_lak2', m.lak);
      motor.add(nyt(new THREE.Mesh(), 'motor_metal', m.metal));
      nyt(hjul, 'hjul', m.metal, false); // (drejer og flytter sig hele tiden, så de kaster ingen skygge)
      nyt(arm, 'arm', m.metal, false);
      for (const [v, h] of [[stolpeV, stolpe], [knopV, knop]]) Object.assign(v, { geometry: h.geometry, material: h.material, name: h.name, castShadow: true, receiveShadow: true });
      stolpe.position.set(LÆNGDE, 0, 0);
      stolpeV.position.set(0, 0, 0);
      søjle.position.set(-0.42, 0, 0);
      for (const st of [stolpe, stolpeV, søjle]) st.scale.y = 1;
      høje = [stolpe, søjle].map((st) => { const p = st.geometry.attributes.position; return [st.geometry, Float32Array.from({ length: p.count }, (_, i) => p.getY(i))]; });
      this.sætHøjde(højde);
      tegn();
    },
    // Står der stolper på bordet lige nu? (skyggen og mørket under dem)
    stolper: () => stolpe.visible || søjle.visible,
    kasse: () => new THREE.Box3(new THREE.Vector3(-0.75, -højde, -0.3), new THREE.Vector3(LÆNGDE + 0.1, 0.5, 0.3)),
  };
}

// En glød på tværs af båndet (lys i midten, gennemsigtig ude ved kanterne)
let glødTekstur = null;
function lavGlødTekstur() {
  if (glødTekstur) return glødTekstur;
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 64);
  grad.addColorStop(0, 'rgba(255,255,255,0)');
  grad.addColorStop(0.5, 'rgba(255,255,255,1)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 4, 64);
  glødTekstur = new THREE.CanvasTexture(c);
  return glødTekstur;
}
