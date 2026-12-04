// Kilonova: to neutronstjerner spiraler ind mod hinanden og støder sammen.
// En sky af neutronrigt stof bliver slynget ud, og i den bliver der lavet guld, platin og uran.

import * as THREE from 'three';
import { gå } from '../sideknap.js';
import { glød, prikSky, hale, ringPulje, KVALITET } from './faelles.js';
import { ROLIG } from '../scene3d.js';

const A0 = 6; // afstanden mellem stjernerne i starten
const TAU = 7; // sekunder fra "start" til sammenstødet
const OMEGA0 = Math.PI; // en halv omgang i sekundet i starten
const GLIMT_STR = 1.3; // guldglimtenes størrelse
// Pladserne til navnene efter Guld (til siden for kameraet i bæltets bredde, og højden), så de ikke dækker hinanden
const NAVNEPLADS = [[1, 1.3], [-1, -1.3], [1, -1.3], [-1, 1.3], [0.15, -2.4]];
const GRUNDSTOFFER = [['Guld', '#ffd43b'], ['Platin', '#e6ecf5'], ['Uran', '#8ce99a'], ['Sølv', '#cfd8e6'], ['Jod', '#b197fc'], ['Europium', '#ff9be0']];

export default {
  id: 'kilonova',
  navn: 'Kilonova',
  ikon: '✨',
  undertitel: 'To neutronstjerner støder sammen og laver guld',
  citat: 'saganStjernestof',
  kamera: { retning: [0, 0.6, 1], radius: 8 },
  tal: [
    ['Set sammen med tyngdebølger', '17. august 2017'],
    ['Afstand', '130 mio. lysår'],
    ['Guld lavet', 'flere gange Jordens vægt'],
    ['Gammaglimtet kom', '1,7 s efter tyngdebølgen'],
  ],
  // Teksten i højre panel (siden i lag, U3 i docs/plan-ux.md)
  side: {
    kort: 'En kilonova sker, når to neutronstjerner støder sammen. Meget af guldet på Jorden er lavet sådan, længe før Jorden fandtes.',
    emner: [
      {
        titel: 'Hvordan ender de med at støde sammen?',
        tekst: '<p>De to neutronstjerner har kredset om hinanden i millioner eller milliarder af år og er kommet tættere og tættere på. Til sidst drejer de rundt hundredvis af gange i sekundet og smelter sammen med et kæmpe brag.</p>',
      },
      {
        titel: 'Hvordan bliver der lavet guld?',
        tekst: '<p>Ved sammenstødet bliver en sky af stof fyldt med neutroner slynget ud. Atomkernerne i skyen fanger neutronerne og henfalder bagefter til tunge grundstoffer: guld, platin, sølv, jod og uran. Måske også guldet i en ring, du har set.</p>',
      },
      {
        titel: 'Har nogen set det?',
        tekst: '<p>Ja. 17. august 2017 målte LIGO og Virgo tyngdebølger fra to neutronstjerner, der stødte sammen 130 millioner lysår væk. 1,7 sekund senere så en satellit et kort glimt af gammastråling fra samme sted. Bagefter kiggede omkring 70 teleskoper verden over på kilonovaen. Det var første gang, man både "hørte" tyngdebølger og så lys fra den samme begivenhed.</p>',
      },
    ],
    videre: [gå('kosmos:tyngdebolger', 'Tyngdebølger'), gå('kosmos:pulsar', 'Pulsar')],
    nørd: `
      <p><b>r-processen</b> ("r" for <i>rapid</i>, hurtig): Kernerne fanger neutroner hurtigere, end de når at henfalde. Når neutronerne slipper op, henfalder de neutronrige kerner med betahenfald igen og igen (en neutron bliver til en proton), indtil de er stabile. Det er det samme betahenfald, som du kan se i Atomværkstedet.</p>
      <p><b>Farven:</b> Først lyser skyen blåt. Efter nogle dage bliver den rød, fordi tunge grundstoffer som europium og neodym holder på det blå lys. Netop den farve afslørede, at der var lavet tunge grundstoffer.</p>
      <p><b>Navnet</b> kommer af, at den lyser ca. 1000 gange stærkere end en almindelig nova.</p>`,
    ærligt: '<p>Neutronstjernerne er kun 20 km brede, og de sidste omgange tager under et sekund. Her er det sat ned i fart. Man er ikke sikker på, om resten blev en tung neutronstjerne eller et sort hul.</p>'
      + '<p>Farverne er tegnet tydeligere, end man kan se dem. Blåt stof mod polerne og rødt stof i et bælte om ækvator er den mest udbredte forklaring på kilonovaen fra 2017, men forskerne diskuterer stadig, hvor stoffet præcis fløj hen. I virkeligheden kom det blå lys først og det røde efter nogle dage, ikke efter sekunder. Guldglimtene viser kun, at der bliver lavet guld i skyen, ikke hvor meget.</p>',
  },

  lav(gruppe, { effekter, lyd, fase, kamera, verden }) {
    const stjerner = [0, 1].map(() => {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 2.1, 2.8) })));
      g.add(glød(new THREE.Color(0.6, 0.9, 2.2), 3.2, 0.8));
      gruppe.add(g);
      return g;
    });
    const haler = [0, 1].map(() => {
      const h = hale(140, 0x8fc4ff, 0.55);
      gruppe.add(h.linje);
      return h;
    });
    const ringe = ringPulje(gruppe, 16);

    // Udkastet stof: blåt og hurtigt mod polerne, rødt og langsomt ved ækvator, med guldglimt
    const N = Math.round(2400 * KVALITET);
    const start = new Float32Array(N * 3);
    const fart = new Float32Array(N * 3);
    const slags = new Uint8Array(N); // 0 = blå, 1 = rød
    const sky = prikSky(N, 0.6, (i, c) => c.setRGB(1, 1, 1));
    sky.visible = false;
    gruppe.add(sky);
    const farver = sky.geometry.attributes.color.array;
    const pos = sky.geometry.attributes.position.array;
    // Mættede farver, så de ikke løber sammen i hvidt, når prikkerne lægges oven på hinanden
    const blå = new THREE.Color(0.22, 0.55, 2.0);
    const rød = new THREE.Color(1.9, 0.28, 0.1);
    const guld = new THREE.Color(2.6, 1.7, 0.25);
    const c = new THREE.Color();
    // Guldglimt: større prikker i den røde del, der funkler en ad gangen (antallet er ikke et mål for guldet)
    const NG = Math.round(70 * KVALITET);
    const gStart = new Float32Array(NG * 3);
    const gFart = new Float32Array(NG * 3);
    const gFase = new Float32Array(NG);
    const glimtSky = prikSky(NG, GLIMT_STR, (i, c) => c.setRGB(0, 0, 0));
    glimtSky.visible = false;
    gruppe.add(glimtSky);
    const gPos = glimtSky.geometry.attributes.position.array;
    const gFarver = glimtSky.geometry.attributes.color.array;

    // Gammaglimtet: to smalle stråler op og ned
    const jetMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 1.6, 2.6), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    for (const side of [1, -1]) {
      const jet = new THREE.Mesh(new THREE.CylinderGeometry(side > 0 ? 0.5 : 0.05, side > 0 ? 0.05 : 0.5, 18, 20, 1, true), jetMat);
      jet.position.y = side * 9;
      gruppe.add(jet);
    }
    const glorie = glød(new THREE.Color(2.2, 1.8, 2.2), 14, 0);
    gruppe.add(glorie);
    // Bløde skyer, der gør udkastet til en lysende tåge
    const skyer = [];
    for (let i = 0; i < 18; i++) {
      const polar = i < 6;
      // de blå skyer ligger langs aksen (tre op og tre ned), de røde i et fladt bælte om ækvator
      const r = polar
        ? new THREE.Vector3((Math.random() - 0.5) * 0.5, i % 2 ? 1 : -1, (Math.random() - 0.5) * 0.5)
        : new THREE.Vector3(Math.cos(i * 0.52), (Math.random() - 0.5) * 0.25, Math.sin(i * 0.52));
      r.normalize();
      const g = glød(new THREE.Color(1, 1, 1), 3, 0);
      g.userData = { retning: r, fart: polar ? 5 + (i % 3) * 1.2 : 3, polar };
      gruppe.add(g);
      skyer.push(g);
    }

    // Det, der bliver tilbage (sandsynligvis et sort hul)
    const rest = new THREE.Group();
    rest.add(new THREE.Mesh(new THREE.SphereGeometry(0.45, 32, 20), new THREE.MeshBasicMaterial({ color: 0x000000 })));
    rest.add(glød(new THREE.Color(1.2, 0.7, 2.0), 2.6, 0.6));
    rest.visible = false;
    gruppe.add(rest);

    let t = -1; // sekunder siden "start" (-1 = de kredser bare)
    let fase2 = 0;
    let vinkel = 0;
    let sidsteRing = 0;
    let chirpet = false;
    let navnTid = 0;
    let navnNr = 0;
    const p = new THREE.Vector3();
    const højre = new THREE.Vector3();

    function nulstil() {
      t = -1;
      fase2 = 0;
      chirpet = false;
      navnNr = 0;
      navnTid = 0;
      sky.visible = false;
      glimtSky.visible = false;
      for (const g of skyer) g.material.opacity = 0;
      rest.visible = false;
      jetMat.opacity = 0;
      glorie.material.opacity = 0;
      ringe.skjul();
      for (const s of stjerner) s.visible = true;
      for (const h of haler) h.linje.visible = true;
      fase(null);
      kamera({ radius: 8, flyv: false });
    }

    function sammenstød() {
      fase2 = 2;
      for (const s of stjerner) s.visible = false;
      for (const h of haler) h.linje.visible = false;
      rest.visible = true;
      effekter.glimt(new THREE.Vector3(), 9, new THREE.Color(2.4, 2.2, 2.6), 0.9);
      effekter.bølge(new THREE.Vector3(), 26, new THREE.Color(0.9, 1.0, 1.6), 1.4);
      lyd.eksplosion();
      // Fordel stoffet
      const r = new THREE.Vector3();
      for (let i = 0; i < N; i++) {
        let s;
        // vælg en retning: tæt på polerne bliver det blåt, ved ækvator rødt
        r.randomDirection();
        if (Math.abs(r.y) > 0.6) s = 0;
        else {
          s = 1;
          r.y *= 0.55; // det røde stof bliver slynget ud i et tykt bælte om ækvator
          r.normalize();
        }
        slags[i] = s;
        const v = s === 0 ? 2.5 + Math.random() * 5.5 : 2.2 + Math.random() * 2.2;
        start[i * 3] = r.x * 0.4; start[i * 3 + 1] = r.y * 0.4; start[i * 3 + 2] = r.z * 0.4;
        fart[i * 3] = r.x * v; fart[i * 3 + 1] = r.y * v; fart[i * 3 + 2] = r.z * v;
      }
      pos.set(start);
      sky.visible = true;
      for (let i = 0; i < NG; i++) {
        r.randomDirection();
        r.y *= 0.4;
        r.normalize();
        const v = 1.8 + Math.random() * 2.4;
        gStart[i * 3] = r.x * 0.3; gStart[i * 3 + 1] = r.y * 0.3; gStart[i * 3 + 2] = r.z * 0.3;
        gFart[i * 3] = r.x * v; gFart[i * 3 + 1] = r.y * v; gFart[i * 3 + 2] = r.z * v;
        gFase[i] = Math.random() * 40;
      }
      gPos.set(gStart);
      gFarver.fill(0);
      glimtSky.visible = true;
      // Kameraet glider ned, så man ser fra siden: blåt op og ned langs aksen, rødt ud til siderne
      kamera({ retning: [0, 0.15, 1], radius: 15, flyv: false });
      fase('Sammenstød!', 'På et splitsekund smelter de to stjerner sammen. Et kort glimt af gammastråling skyder ud i to smalle stråler, og en sky af neutronrigt stof bliver slynget ud.', [2, 4]);
    }

    const fænomen = {
      styring: [
        {
          tekst: '▶ Lad dem støde sammen', handling: () => {
            t = 0;
            fase2 = 1;
            fase('De spiraler indad', 'Stjernerne sender tyngdebølger ud (ringene) og mister energi. Så kommer de tættere på hinanden og drejer hurtigere og hurtigere.', [1, 4]);
          }, deaktiv: () => t >= 0,
        },
        { tekst: '↺ Forfra', handling: nulstil, skjul: () => t < 0 },
      ],
      opdater(dt) {
        if (t >= 0) t += dt;
        ringe.opdater(dt);
        if (fase2 < 2) {
          // Afstand og fart: jo tættere, jo hurtigere (Keplers lov)
          const f = t < 0 ? 1 : Math.max(0, 1 - t / TAU);
          const a = Math.max(0.9, A0 * Math.pow(f, 0.25));
          const ω = Math.min(45, OMEGA0 * Math.pow(A0 / a, 1.5));
          vinkel += ω * dt;
          stjerner.forEach((s, i) => {
            const v = vinkel + i * Math.PI;
            s.position.set(Math.cos(v) * a / 2, 0, Math.sin(v) * a / 2);
            haler[i].følg(s.position);
          });
          // En ring for hver halve omgang (tyngdebølger har dobbelt så høj frekvens som omløbet)
          sidsteRing += dt;
          if (sidsteRing > Math.max(0.1, Math.PI / ω)) {
            sidsteRing = 0;
            ringe.send(Math.min(1, 0.25 * Math.pow(A0 / a, 0.8)));
          }
          if (fase2 === 1 && !chirpet && t > TAU - 1.4) {
            chirpet = true;
            lyd.chirp(1.4);
          }
          if (fase2 === 1 && t >= TAU) sammenstød();
          return;
        }
        // Efter sammenstødet
        const mt = t - TAU;
        const k = 0.5;
        const s = (1 - Math.exp(-k * mt)) / k;
        for (let i = 0; i < N * 3; i++) pos[i] = start[i] + fart[i] * s;
        sky.geometry.attributes.position.needsUpdate = true;
        // Farverne: hvidglødende → blå → rød (og guldet glimter)
        const varm = Math.max(0, 1 - mt / 0.8);
        // Bæltet ved ækvator er rødt fra starten og bliver dybere rødt. Det blå ved polerne bliver langsomt rødt
        // (som kilonovaen i 2017, der gik fra blå til rød på nogle dage)
        const rødning = Math.min(1, Math.max(0, (mt - 4) / 8));
        for (let i = 0; i < N; i++) {
          if (slags[i] === 0) c.copy(blå).lerp(rød, rødning * 0.7);
          else c.copy(rød).multiplyScalar(0.8 + 0.2 * rødning);
          c.r += varm * 1.2; c.g += varm * 1.2; c.b += varm * 1.2;
          farver[i * 3] = c.r; farver[i * 3 + 1] = c.g; farver[i * 3 + 2] = c.b;
        }
        sky.geometry.attributes.color.needsUpdate = true;
        // Guldglimtene funkler en ad gangen (langsommere med "reducer bevægelse")
        const gs = s * 0.9;
        const tempo = ROLIG ? 0.8 : 2.2;
        const tænd = Math.min(1, Math.max(0, (mt - 1.5) / 1.5));
        for (let i = 0; i < NG; i++) {
          gPos[i * 3] = gStart[i * 3] + gFart[i * 3] * gs;
          gPos[i * 3 + 1] = gStart[i * 3 + 1] + gFart[i * 3 + 1] * gs;
          gPos[i * 3 + 2] = gStart[i * 3 + 2] + gFart[i * 3 + 2] * gs;
          const blink = Math.pow(Math.max(0, Math.sin(mt * tempo + gFase[i])), ROLIG ? 4 : 10);
          const l = tænd * (0.12 + 1.1 * blink);
          gFarver[i * 3] = guld.r * l; gFarver[i * 3 + 1] = guld.g * l; gFarver[i * 3 + 2] = guld.b * l;
        }
        glimtSky.geometry.attributes.position.needsUpdate = true;
        glimtSky.geometry.attributes.color.needsUpdate = true;
        jetMat.opacity = mt < 1.4 ? 0.5 * (1 - mt / 1.4) : 0;
        glorie.material.opacity = Math.max(0, 0.25 * (1 - mt / 2.5));
        for (const g of skyer) {
          const { retning, fart: v, polar } = g.userData;
          g.position.copy(retning).multiplyScalar(v * s * 0.8);
          g.scale.setScalar(3 + s * (polar ? 3 : 4));
          if (polar) g.material.color.copy(blå).lerp(rød, rødning * 0.7).multiplyScalar(0.45);
          else g.material.color.copy(rød).multiplyScalar(0.4);
          g.material.opacity = Math.min(0.28, mt * 0.15) * (1 - Math.max(0, (mt - 14) / 6));
        }
        if (fase2 === 2 && mt > 2.5) {
          fase2 = 3;
          fase('En kilonova', 'Atomkernerne i skyen fanger neutroner og henfalder til tunge grundstoffer. Skyen lyser i nogle dage, først blåt og så rødt.', [3, 4]);
        }
        // Navne på grundstoffer, der dukker op i skyen
        if (mt > 2.5 && navnNr < GRUNDSTOFFER.length) {
          navnTid += dt;
          if (navnTid > 1.1 || navnNr === 0) {
            navnTid = 0;
            const [navn, farve] = GRUNDSTOFFER[navnNr];
            if (navnNr === 0) {
              // "Guld" står ved det guldglimt, der lyser mest lige nu, helst midt i billedet over ækvator,
              // hvor de andre navne ikke kommer
              højre.setFromMatrixColumn(verden.kamera.matrixWorld, 0);
              let bedst = -1;
              let bedstMidt = -1;
              for (let i = 0; i < NG; i++) {
                if (bedst < 0 || gFarver[i * 3] > gFarver[bedst * 3]) bedst = i;
                p.set(gPos[i * 3], gPos[i * 3 + 1], gPos[i * 3 + 2]);
                if (p.y > 0 && Math.abs(p.dot(højre)) < 1.2 && (bedstMidt < 0 || gFarver[i * 3] > gFarver[bedstMidt * 3])) bedstMidt = i;
              }
              if (bedstMidt >= 0) bedst = bedstMidt;
              p.set(gPos[bedst * 3], gPos[bedst * 3 + 1] + 0.9, gPos[bedst * 3 + 2]);
            } else {
              // ved det røde bælte, hvor de tunge grundstoffer er: skiftevis til højre og venstre for kameraet, over og under
              const [x, y] = NAVNEPLADS[navnNr - 1];
              højre.setFromMatrixColumn(verden.kamera.matrixWorld, 0).setY(0).normalize();
              p.copy(højre).multiplyScalar(x * (1 + 1.4 * s)).setY(y);
            }
            navnNr++;
            effekter.tekst(p, navn, farve, 2.2, 2.6);
          }
        }
        if (fase2 === 3 && mt > 11) {
          fase2 = 4;
          fase('Guld fra rummet', 'Stoffet blandes med gas i galaksen og bliver en dag en del af nye stjerner og planeter. Sådan kom meget af guldet til Jorden.', [4, 4]);
        }
      },
      // Kun til tests og skærmbilleder (?test): spol frem i skridt på 1/60 sekund
      test: {
        spol: (sek) => {
          for (let i = 0; i < Math.round(sek * 60); i++) {
            fænomen.opdater(1 / 60);
            effekter.opdater(1 / 60); // navnene stiger og falmer som i spillet
          }
        },
        // fase 0-4, hvor mange navne der er vist, og for blåt og rødt stof: gennemsnittet af |y| (højden over ækvator) og farven
        tilstand: () => {
          const sum = [0, 1].map(() => ({ n: 0, y: 0, r: 0, g: 0, b: 0 }));
          for (let i = 0; i < N; i++) {
            const m = sum[slags[i]];
            m.n++; m.y += Math.abs(pos[i * 3 + 1]); m.r += farver[i * 3]; m.g += farver[i * 3 + 1]; m.b += farver[i * 3 + 2];
          }
          const [blåt, rødt] = sum.map((m) => ({ y: m.y / (m.n || 1), farve: [m.r, m.g, m.b].map((v) => v / (m.n || 1)) }));
          let guldMaks = 0;
          for (let i = 0; i < NG; i++) guldMaks = Math.max(guldMaks, gFarver[i * 3]);
          return { fase: fase2, t, navne: navnNr, sky: sky.visible, glimt: glimtSky.visible, blåt, rødt, guldMaks };
        },
      },
    };
    return fænomen;
  },
};
