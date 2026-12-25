// En stjerne bliver født: En sky af gas og støv falder sammen, drejer hurtigere (piruetteffekten) og bliver til en flad skive.
// Midten bliver varmere og varmere, og ved nok varme tænder fusionen. Er skyen for lille, bliver det kun en brun dværg.

import * as THREE from 'three';
import { gå } from '../sideknap.js';
import { stjerne, glød, prikSky, ryd, KVALITET, blødTekstur } from './faelles.js';

const SKY_R = 9; // skyens radius ved start
const VARIGHED = 15; // sekunder fra start, til stjernen er født (i animationen)
const TÆND_VARIG = 2.5; // fusionen tænder blødt over så mange sekunder (intet glimt: den tænder langsomt i virkeligheden)
const VIND_START = VARIGHED + 4.5; // vinden og lyset begynder at blæse skyen væk (W6)
const VIND_MAKS = 17; // boblens radius til sidst (skyen er ca. 9 bred, og skallen falmer over SKAL_FALM)
const SKAL_FALM = 6; // så langt bag boblens kant falmer gassen i skallen
const AFLANG = 1.7; // boblen vokser hurtigere langs aksen, hvor strålerne har banet vejen

// Massen, der samles i midten (i sole), og hvad der kommer ud af det. temp = omtrentlig temperatur i midten (mio. °C), når den er færdig.
// Kilder: stjernemodeller (fx Baraffe m.fl.). Under ca. 0,08 sol bliver midten aldrig varm nok til almindelig hydrogen-fusion.
const MASSER = [
  { m: 0.03, temp: 1, slags: 'brun' },
  { m: 0.05, temp: 2, slags: 'brun' },
  { m: 0.1, temp: 4, slags: 'rød' },
  { m: 0.3, temp: 7, slags: 'rød' },
  { m: 0.5, temp: 9, slags: 'rød' },
  { m: 1, temp: 15, slags: 'sol' },
  { m: 2, temp: 20, slags: 'stor' },
  { m: 5, temp: 27, slags: 'stor' },
  { m: 10, temp: 31, slags: 'kæmpe' },
  { m: 20, temp: 34, slags: 'kæmpe' },
  { m: 50, temp: 38, slags: 'kæmpe' },
];
// Hvordan resultatet ser ud, og hvad der står om det
const SLAGS = {
  brun: {
    navn: 'En brun dværg', r: 0.45, lys: '#a8442a', mørk: '#3a0d08', glød: new THREE.Color(0.9, 0.25, 0.12), styrke: 0.9,
    tekst: 'Skyen var for lille. Midten nåede højst en til to millioner grader, og det er for lidt til, at almindelig hydrogen kan smelte sammen. Det blev en brun dværg: en "mislykket stjerne", der gløder svagt og langsomt bliver koldere.',
  },
  rød: {
    navn: 'En rød dværg', r: 0.5, lys: '#ff8a4a', mørk: '#b02a0a', glød: new THREE.Color(1.8, 0.55, 0.2), styrke: 1.4,
    tekst: 'Fusionen tænder i en lille, kølig og rødlig stjerne. Røde dværge bruger deres hydrogen meget langsomt. De mindste kan lyse i billioner af år, langt længere end universet har eksisteret. De fleste stjerner i Mælkevejen er røde dværge.',
  },
  sol: {
    navn: 'En stjerne som Solen', r: 0.8, lys: '#fff1b8', mørk: '#ff8a20', glød: new THREE.Color(2.2, 1.6, 0.7), styrke: 1.6,
    tekst: 'Fusionen tænder: Hydrogen smelter sammen til helium i midten, og en gul stjerne som Solen er født. Den kan lyse i ca. 10 milliarder år. Rundt om den kan resten af skiven blive til planeter.',
  },
  stor: {
    navn: 'En stor, hvid stjerne', r: 1.05, lys: '#f2f6ff', mørk: '#9ab4ff', glød: new THREE.Color(1.6, 1.8, 2.4), styrke: 1.8,
    tekst: 'Fusionen tænder i en stor, hvid stjerne. Den er varmere og lyser mange gange stærkere end Solen, men den bruger også sin hydrogen meget hurtigere. Den lever kun fra omkring hundrede millioner til lidt over en milliard år.',
  },
  kæmpe: {
    navn: 'En blå kæmpestjerne', r: 1.45, lys: '#e8f0ff', mørk: '#6f8cff', glød: new THREE.Color(1.3, 1.7, 3.0), styrke: 2,
    tekst: 'Fusionen tænder i en kæmpestjerne. Den lyser tusinder til hundredtusinder af gange stærkere end Solen, men lever kun nogle få til nogle titals millioner år og ender som regel som en supernova.',
  },
};

export default {
  id: 'stjernefoedsel',
  navn: 'Ny stjerne',
  ikon: '⭐',
  undertitel: 'En stjerne bliver født i en sky af gas',
  citat: 'hawkingStjerner',
  kamera: { retning: [0.25, 0.55, 1], radius: 10 },
  tal: [
    ['Orion-tågen er', 'ca. 1.350 lysår væk'],
    ['Skyen falder sammen på', 'ca. 100.000 år'],
    ['Fusionen tænder ved', 'ca. 10 mio. °C (i en stjerne som Solen)'],
    ['Den mindste stjerne vejer', 'ca. 8 % af Solen'],
  ],
  // Teksten i højre panel (siden i lag, U3 i docs/plan-ux.md)
  side: {
    kort: 'Stjerner bliver født i kæmpe skyer af gas og støv, mest hydrogen og helium fra Big Bang. Skub på stjernens masse under Styr, og se, hvad der bliver født.',
    emner: [
      {
        titel: 'Hvor kan man se det?',
        tekst: '<p>Et kendt eksempel er Orion-tågen, som man kan se som en lille tåget plet i Orions sværd, og tydeligere med en kikkert.</p>',
      },
      {
        titel: 'Hvorfor bliver skyen til en flad skive?',
        tekst: '<p>Et sted i skyen er gassen lidt tættere. Tyngdekraften trækker den sammen, og jo mere den falder sammen, jo hurtigere drejer den, ligesom en skøjteløber, der trækker armene ind. Gassen bliver til en flad, roterende skive med en tæt klump i midten.</p>',
      },
      {
        titel: 'Hvornår er stjernen født?', hvorfor: ['stjerner'],
        tekst: '<p>Når gassen falder ind, bliver den varmere. For en stjerne som Solen begynder hydrogen at smelte sammen til helium, når midten når omkring 10 millioner grader. Fusionen tænder, og en stjerne er født. Rundt om den kan resten af skiven blive til planeter. Sådan blev Solen og Jorden til for ca. 4,6 milliarder år siden.</p>',
      },
      {
        titel: 'Hvad sker der, hvis der er for lidt gas?',
        tekst: '<p>Under ca. 8 % af Solens masse bliver midten aldrig varm nok til fusion. Så bliver det kun en brun dværg.</p>',
      },
    ],
    videre: [gå('kosmos:bigbang', 'Big Bang'), gå('kosmos:supernova', 'Supernova'), gå('solsystem:solensfremtid', 'Solens fremtid')],
    nørd: `
      <p><b>Piruetteffekten:</b> Skyen drejer en lille smule fra start. Når den trækker sig sammen, drejer den hurtigere, fordi drejningen (fysikere siger impulsmomentet) bliver bevaret. Derfor bliver den flad: Langs aksen kan gassen falde frit ind, men ude til siden holder drejningen den ude.</p>
      <p><b>Jetstråler:</b> Unge stjerner skyder ofte to smalle stråler af gas ud fra polerne med hundredvis af kilometer i sekundet. Strålerne fjerner noget af drejningen, så mere gas kan falde ind på stjernen.</p>
      <p><b>Hvor kommer varmen fra?</b> Når gassen falder ind, bliver farten til varme. Den unge stjerne lyser derfor allerede, før fusionen tænder. Det tager nogle titals millioner år, før en stjerne som Solen er helt færdig og brænder hydrogen stabilt (astronomer siger "brænder", men det er fusion, ikke ild).</p>
      <p><b>Vinden blæser skyen væk:</b> Når den unge stjerne lyser, skubber dens lys, en vind af gas fra overfladen og strålerne fra polerne resten af skyen væk. Store, varme stjerner gør det kraftigst. Deres ultraviolette lys får brinten omkring dem til at lyse rødt, som i Orion-tågen. Skiven bliver længere, og i den kan planeterne nå at blive til.</p>
      <p><b>Små og store stjerner:</b> Små stjerner er tættere i midten og klarer sig med lavere temperatur, ned til ca. 3-4 mio. °C. De største stjerner vejer over 100 gange så meget som Solen. De lyser op til millioner af gange stærkere og lever kun nogle få millioner år. Små røde dværge kan lyse i billioner af år.</p>
      <p><b>Vi er lavet af stjernestof:</b> Skyerne indeholder også lidt støv og tungere grundstoffer fra tidligere stjerner, der døde: Nogle eksploderede, andre blæste deres ydre lag ud. Det var dem, der blev til Jorden, og til dig.</p>`,
    ærligt: `<p>Sammenfaldet tager ca. 100.000 år og hele fødslen nogle titals millioner år, men her tager det et kvart minut. En rigtig sky er mange lysår bred, og stjernen i midten er en bitte prik. Temperaturerne i panelet er omtrentlige tal fra modeller af stjerner.</p>
      <p>Skyen er tegnet som glødende gas, så man kan se den. Rigtige kolde skyer er mørke og ses mest i infrarødt lys eller som mørke pletter foran stjerner bagved. De lyser først, når en ung stjerne lyser dem op. Fusionen tænder heller ikke med et glimt, den bliver langsomt stærkere.</p>
      <p>Vinden blæser ikke skyen væk på få sekunder. Om en stjerne som Solen tager det omkring en halv million år, og skiven forsvinder først efter nogle millioner år. Om den brune dværg bliver skyen liggende i animationen, fordi den lyser så svagt. I virkeligheden forsvinder skyen også om den med tiden.</p>`,
  },

  lav(gruppe, { lyd, fase, kamera, opdaterKnapper, forklaring }) {
    let masseNr = 5; // 1 sol
    let t = -1; // sekunder siden sammenfaldet startede (-1 = skyen venter)
    let tændt = false;
    let fasenr = 0;
    let sidstVist = '';

    // ---------- Skyen ----------
    const N = Math.round(2400 * KVALITET);
    const R0 = new Float32Array(N), Y0 = new Float32Array(N), F = new Float32Array(N); // cylinder-koordinater ved start
    const R1 = new Float32Array(N), Y1 = new Float32Array(N); // hvor partiklen ender
    const rolle = new Uint8Array(N); // 0 = falder ind i stjernen, 1 = ender i skiven, 2 = bliver ude
    const forsink = new Float32Array(N), varig = new Float32Array(N);
    const basis = new Float32Array(N * 3);
    const sky = prikSky(N, 0.32, (i, c) => {
      const valg = Math.random();
      if (valg < 0.45) c.setRGB(0.95, 0.38, 0.62); // lyserød gas (hydrogen lyser rødt)
      else if (valg < 0.8) c.setRGB(0.55, 0.42, 1.05); // violet
      else c.setRGB(1.0, 0.55, 0.3); // støv
      basis.set([c.r, c.g, c.b], i * 3);
    });
    const sPos = sky.geometry.attributes.position.array;
    const sFarve = sky.geometry.attributes.color.array;
    gruppe.add(sky);
    const skubTil = new Float32Array(N); // hvor tæt på boblens kant partiklen bliver skubbet (0,9-1,05)
    const synligP = new Float32Array(N).fill(1); // hvor meget af partiklen der er tilbage (bruges også af gassen)
    const skalP = new Float32Array(N); // 1 = partiklen sidder i den glødende skal, som vinden skubber ud

    // Gassen: bløde, mørkerøde skyer, der hver følger en af prikkerne og bliver lyst op indefra af den unge stjerne
    const M = Math.round(200 * KVALITET);
    const gasNr = new Uint32Array(M); // hvilken prik skyen følger
    const gasBasis = new Float32Array(M * 3);
    const gas = prikSky(M, 7.5);
    gas.material.map = blødTekstur();
    gas.material.vertexColors = true;
    const gPos = gas.geometry.attributes.position.array;
    const gFarve = gas.geometry.attributes.color.array;
    gruppe.add(gas);
    const ROTATION = 0.07; // skyens drejning fra start (radianer i sekundet)

    // Gassen følger sine prikker og bliver lyst op indefra: lys = hvor stærkt midten lyser, rand = hvor langt lyset når
    function farvGas(lys, rand) {
      for (let j = 0; j < M; j++) {
        const i = gasNr[j];
        const x = sPos[i * 3], y = sPos[i * 3 + 1], z = sPos[i * 3 + 2];
        gPos[j * 3] = x; gPos[j * 3 + 1] = y; gPos[j * 3 + 2] = z;
        const ind = lys / (1 + (x * x + y * y + z * z) / (rand * rand + 0.01));
        const sk = skalP[i];
        const v = rolle[i] === 1 ? synligP[i] * synligP[i] : synligP[i]; // gassen i skiven tynder hurtigere ud end prikkerne
        gFarve[j * 3] = (gasBasis[j * 3] + 0.15 * ind + 0.2 * sk) * v;
        gFarve[j * 3 + 1] = (gasBasis[j * 3 + 1] + 0.065 * ind + 0.03 * sk) * v;
        gFarve[j * 3 + 2] = (gasBasis[j * 3 + 2] + 0.02 * ind + 0.06 * sk) * v;
      }
      gas.geometry.attributes.position.needsUpdate = true;
      gas.geometry.attributes.color.needsUpdate = true;
    }

    function lavSky() {
      const v = new THREE.Vector3();
      for (let i = 0; i < N; i++) {
        do v.set(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1);
        while (v.lengthSq() > 1);
        v.multiplyScalar(SKY_R);
        R0[i] = Math.hypot(v.x, v.z);
        Y0[i] = v.y;
        F[i] = Math.atan2(v.z, v.x);
        const r = v.length() / SKY_R;
        const u = Math.random();
        rolle[i] = u < 0.3 ? 0 : u < 0.72 ? 1 : 2; // en fjerdedel bliver ude som en sky om skiven, til vinden blæser den væk
        if (rolle[i] === 0) { R1[i] = Math.random() * 0.25; Y1[i] = (Math.random() - 0.5) * 0.2; }
        else if (rolle[i] === 1) { R1[i] = 1.2 + Math.pow(R0[i] / SKY_R, 0.7) * 6.2; Y1[i] = Y0[i] * 0.035; }
        else { R1[i] = R0[i] * 1.05; Y1[i] = Y0[i]; }
        // Indefra og ud: midten falder først sammen
        forsink[i] = 0.2 + r * 4.2 + Math.random() * 0.8;
        varig[i] = 5.5 + Math.random() * 3.5;
        sPos[i * 3] = R0[i] * Math.cos(F[i]);
        sPos[i * 3 + 1] = Y0[i];
        sPos[i * 3 + 2] = R0[i] * Math.sin(F[i]);
        skubTil[i] = 0.9 + Math.random() * 0.15;
      }
      synligP.fill(1);
      skalP.fill(0);
      sFarve.set(basis);
      // Gasskyerne: hver følger en tilfældig prik, mørkerød eller lidt violet
      // (lidt over halvdelen i skyen om skiven, så skallen kan ses, når vinden blæser den væk)
      for (let j = 0; j < M; j++) {
        const ønsket = j % 10 < 1 ? 0 : j % 10 < 5 ? 1 : 2;
        let i = Math.floor(Math.random() * N);
        for (let forsøg = 0; forsøg < 20 && rolle[i] !== ønsket; forsøg++) i = Math.floor(Math.random() * N);
        gasNr[j] = i;
        const v = Math.random();
        gasBasis.set([0.045 + 0.02 * v, 0.007, 0.01 + 0.02 * (1 - v)], j * 3);
      }
      farvGas(0, 0);
      sky.geometry.attributes.position.needsUpdate = true;
      sky.geometry.attributes.color.needsUpdate = true;
    }

    // ---------- Protostjernen, strålerne, stjernen og planeterne ----------
    const proto = glød(new THREE.Color(1.6, 0.5, 0.2), 1, 0);
    gruppe.add(proto);
    const stråler = new THREE.Group();
    for (const side of [1, -1]) {
      const kegle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.38, 7, 16, 1, true),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(0.7, 1.1, 2.2), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }),
      );
      kegle.position.y = side * 3.8;
      kegle.rotation.x = side > 0 ? 0 : Math.PI;
      stråler.add(kegle);
    }
    gruppe.add(stråler);
    const holder = new THREE.Group(); // stjernen og planeterne (laves, når fusionen tænder)
    gruppe.add(holder);
    let planeter = [];
    let nyStjerne = null; // stjernen, der tænder blødt
    let boble = 0; // radius af boblen, som vinden blæser (0 = ingen vind endnu)
    let iFilm = false; // introturen kører: ingen tekster og ingen kamerature herfra
    let holdt = false; // … og skyen står stille, til scenen er begyndt
    let klar = false; // vinden er færdig, og kameraet er gledet ind til stjernen igen

    function masse() { return MASSER[masseNr]; }
    function slags() { return SLAGS[masse().slags]; }
    function masseTekst(m) { return m < 1 ? `${String(m).replace('.', ',')} sol (${Math.round(m * 100)} %)` : `${m} ${m === 1 ? 'sol' : 'sole'}`; }

    function temperatur() {
      if (t < 0) return 0.01;
      const f = Math.max(0, Math.min(1, (t - 2.5) / (VARIGHED - 3)));
      return masse().temp * (0.02 + 0.98 * f * f);
    }

    function nulstil() {
      t = -1;
      tændt = false;
      fasenr = 0;
      ryd(holder);
      planeter = [];
      nyStjerne = null;
      boble = 0;
      klar = false;
      proto.material.opacity = 0;
      for (const k of stråler.children) k.material.opacity = 0;
      lavSky();
      sky.visible = true;
      fase(null);
      opdaterPanel(true);
      kamera({ radius: 10, flyv: false });
    }

    function start() {
      if (t >= 0) nulstil();
      t = 0;
      lyd.sus(2.5);
      visFase(1);
    }

    // En brun dværg lyser for svagt til at blæse skyen væk, så den har kun fire trin. Stjernerne får et femte: vinden.
    function blæser() { return masse().slags !== 'brun'; }
    function visFase(nr) {
      fasenr = nr;
      if (iFilm) return;
      const ialt = blæser() ? 5 : 4;
      if (nr === 1) fase('Skyen falder sammen', 'Tyngdekraften trækker gassen ind mod midten. Skyen drejer en lille smule, og jo mere den falder sammen, jo hurtigere drejer den, ligesom en skøjteløber, der trækker armene ind.', [1, ialt]);
      if (nr === 2) fase('En flad skive', 'Drejningen gør skyen flad som en pizza. I midten samler gassen sig i en tæt, varm klump: en protostjerne, altså en stjerne, der er ved at blive født. Den skyder stråler af gas ud fra polerne.', [2, ialt]);
      if (nr === 3) fase('Midten bliver varmere og varmere', 'Når gassen falder ind, bliver farten til varme. Den varme klump lyser gassen omkring den op. Følg temperaturen i panelet. I en stjerne som Solen tænder fusionen ved omkring 10 millioner grader.', [3, ialt]);
      if (nr === 4) fase(slags().navn, slags().tekst, [4, ialt]);
      if (nr === 5) fase('Vinden blæser skyen væk', 'Den nye stjerne lyser og blæser gas ud i rummet. Lyset, vinden og strålerne fra polerne skubber resten af skyen væk. Nu kan man se stjernen og skiven, hvor planeterne bliver til.', [5, 5]);
      if (nr === 2) kamera({ radius: 8, retning: [0.2, 0.75, 1], flyv: false });
      if (nr === 5) kamera({ radius: 11, retning: [0.2, 0.6, 1], flyv: false });
    }

    function tænd() {
      tændt = true;
      if (!nyStjerne) lavStjerne();
      nyStjerne.visible = true;
      if (masse().slags === 'brun') lyd.nej();
      else if (!iFilm) lyd.fusion(2); // ingen eksplosion: stjernen lyser blødt op (se opdater). (Introturen har sin egen lyd, js/introlyd.js)
      visFase(4);
    }

    // Stjernen og planeterne (skjult, til fusionen tænder)
    function lavStjerne() {
      const s = slags();
      const st = stjerne(s.r, s.lys, s.mørk, s.glød, masse().slags === 'brun' ? 2 : 3.2, { styrke: s.styrke });
      st.userData.styrke = s.styrke;
      st.scale.setScalar(0.5);
      st.visible = false;
      holder.add(st);
      nyStjerne = st;
      if (masse().slags !== 'brun') {
        // Planeter, der samler sig i skiven
        planeter = [2.4, 3.4, 4.8, 6.3].map((r, i) => {
          const farve = [0xb9a48a, 0x4f8fd8, 0xd9733f, 0xe0c48a][i];
          const p = new THREE.Mesh(new THREE.SphereGeometry(0.12 + i * 0.04, 16, 12), new THREE.MeshStandardMaterial({ color: farve, roughness: 0.7, transparent: true, opacity: 0 }));
          p.userData = { r, vinkel: Math.random() * Math.PI * 2 };
          holder.add(p);
          return p;
        });
      }
    }

    // Panelet: masse, temperatur i midten og resultatet (skrives kun, når noget har ændret sig)
    function opdaterPanel(altid = false) {
      const T = temperatur();
      const tal = T < 1 ? 'under 1' : String(Math.round(T));
      const s = slags();
      const html = `<p><b>Masse, der samles i midten:</b> ${masseTekst(masse().m)}</p>
        <p><b>Temperatur i midten:</b> ${t < 0 ? 'kold (ca. −260 °C)' : `ca. ${tal} mio. °C`}</p>
        ${tændt ? `<p><b>Resultat:</b> ${s.navn}${masse().slags === 'brun' ? ' (ingen fusion)' : ''}</p>` : ''}`;
      if (altid || html !== sidstVist) {
        sidstVist = html;
        forklaring(html);
      }
    }

    const styring = [
      {
        skyder: true, navn: 'Stjernens masse', min: 0, max: MASSER.length - 1, trin: 1, værdi: masseNr,
        vis: (v) => masseTekst(MASSER[v].m),
        ændring: (v) => { masseNr = v; nulstil(); },
      },
      { tekst: '▶ Lad skyen falde sammen', handling: start, deaktiv: () => t >= 0 && !tændt },
      { tekst: '↺ Ny sky', handling: nulstil, skjul: () => t < 0 },
    ];

    nulstil();
    let panelTid = 0;

    // Introturens dør (js/introtur.js): Skyen er faldet sammen i fra sekunder, når scenen begynder, og stjernen tænder, mens man ser på.
    // Stjernen laves med det samme (skjult), så dens shader er klar, før den tænder
    function intro({ fra = 7.6 }) {
      iFilm = true;
      t = 0;
      fasenr = 1;
      lavStjerne();
      for (let i = 0; i < fra * 20; i++) opdater(0.05, i * 0.05);
      holdt = true;
      sky.material.size = 0.17; // (tæt på er prikkerne ellers store som konfetti)
      return { opdater(dt, tid) { holdt = tid === 0; } };
    }

    return {
      styring,
      intro,
      opdater,
      // Kun til tests (?test): fase 1-5, boblens radius, hvor meget af gassen uden for skiven der er tilbage (0-1),
      // antal gasskyer, og hvor langt stjernen er tændt (0-1)
      test: {
        tilstand: () => {
          let ude = 0, n = 0;
          for (let i = 0; i < N; i++) if (rolle[i] === 2) { ude += synligP[i]; n++; }
          return {
            fase: fasenr, t, boble,
            ude: ude / (n || 1), gas: M, tændt: nyStjerne ? (nyStjerne.scale.x - 0.5) * 2 : 0,
          };
        },
      },
    };

    function opdater(dt, tid) {
      if (holdt) return;
      if (t < 0) {
        // Skyen venter og drejer langsomt
        for (let i = 0; i < N; i++) {
          F[i] += ROTATION * dt;
          sPos[i * 3] = R0[i] * Math.cos(F[i]);
          sPos[i * 3 + 2] = R0[i] * Math.sin(F[i]);
        }
        sky.geometry.attributes.position.needsUpdate = true;
        farvGas(0, 0);
        return;
      }
      t += dt;
      if (fasenr === 1 && t > 4.5) visFase(2);
      if (fasenr === 2 && t > 9.5) visFase(3);
      if (fasenr === 4 && blæser() && t > VIND_START) visFase(5);
      const T = temperatur();
      const varme = Math.min(1, T / 15);
      // Vinden: en aflang boble, der vokser ud fra stjernen og skubber gassen foran sig (først fart på, så langsommere)
      const vindVarig = masse().slags === 'stor' || masse().slags === 'kæmpe' ? 7 : 10; // store stjerner blæser hurtigere
      const w = blæser() ? Math.max(0, Math.min(1, (t - VIND_START) / vindVarig)) : 0;
      boble = VIND_MAKS * (1 - (1 - w) * (1 - w));
      if (w >= 1 && !klar && !iFilm) { klar = true; kamera({ radius: 8.5, retning: [0.2, 0.7, 1], flyv: false }); } // nu står stjernen klar
      const skive = 1 - 0.65 * w; // skiven bliver tyndere, men bliver (planeterne skal dannes i den)
      // Partiklerne: falder ind, drejer hurtigere og hurtigere og bliver til en skive
      for (let i = 0; i < N; i++) {
        const p0 = Math.max(0, Math.min(1, (t - forsink[i]) / varig[i]));
        const p = p0 * p0 * (3 - 2 * p0);
        const R = R0[i] + (R1[i] - R0[i]) * p;
        const py = 1 - (1 - p) * (1 - p); // højden falder hurtigere end afstanden: skyen bliver flad
        const y = Y0[i] + (Y1[i] - Y0[i]) * py;
        const ω = Math.min(3.2, ROTATION * (R0[i] / Math.max(R, 0.05)) ** 2);
        F[i] += ω * dt;
        let k = 1, v = 1, skal = 0;
        if (boble > 0 && rolle[i] === 2) {
          // Gassen uden for skiven bliver skubbet ud af boblen: den sidder i den glødende skal og falmer, når boblen er forbi
          const d = Math.hypot(R, y / AFLANG);
          const kant = boble * skubTil[i];
          if (kant > d) {
            k = kant / Math.max(d, 0.05);
            v = Math.max(0, 1 - (kant - d) / SKAL_FALM);
            skal = v;
          }
        } else if (rolle[i] === 1) v = skive;
        synligP[i] = v;
        skalP[i] = skal;
        sPos[i * 3] = R * Math.cos(F[i]) * k;
        sPos[i * 3 + 1] = y * k;
        sPos[i * 3 + 2] = R * Math.sin(F[i]) * k;
        if (rolle[i] !== 0 && w > 0) {
          const lys = v * (1 + 2 * skal);
          sFarve[i * 3] = basis[i * 3] * lys * (1 + 0.3 * skal);
          sFarve[i * 3 + 1] = basis[i * 3 + 1] * lys;
          sFarve[i * 3 + 2] = basis[i * 3 + 2] * lys;
        }
        // Gassen, der falder ind i midten, bliver varm (og forsvinder ind i stjernen, når den tænder)
        if (rolle[i] === 0) {
          const h = p * varme;
          const synlig = tændt ? Math.max(0, 1 - (t - VARIGHED) * 1.5) : 1;
          synligP[i] = synlig;
          sFarve[i * 3] = (basis[i * 3] * (1 - h) + 2.2 * h) * synlig;
          sFarve[i * 3 + 1] = (basis[i * 3 + 1] * (1 - h) + 1.5 * h) * synlig;
          sFarve[i * 3 + 2] = (basis[i * 3 + 2] * (1 - h) + 0.8 * h) * synlig;
        }
      }
      sky.geometry.attributes.position.needsUpdate = true;
      sky.geometry.attributes.color.needsUpdate = true;

      // Protostjernen gløder mere og mere (rød → gul), og strålerne skydes ud
      const fProto = Math.max(0, Math.min(1, (t - 2) / 8));
      proto.scale.setScalar(0.6 + fProto * 3.2);
      proto.material.color.setRGB(1.2 + varme, 0.35 + varme * 1.3, 0.15 + varme * 0.6);
      proto.material.opacity = tændt ? Math.max(iFilm ? 0.5 : 0, proto.material.opacity - dt * (iFilm ? 0.15 : 1)) : fProto * 0.9;
      const jet = Math.max(0, Math.min(1, (t - 5) / 2)) * (tændt ? Math.max(0, 1 - (t - VARIGHED) / 3) : 1);
      for (const k of stråler.children) k.material.opacity = (iFilm ? 0.05 : 0.16) * jet * (0.85 + 0.15 * Math.sin(tid * 9));
      stråler.rotation.y += dt * 0.5;
      // Stjernen tænder blødt: den vokser lidt og lyser op, mens protostjernens glød falmer
      if (nyStjerne) {
        const f = Math.max(0, Math.min(1, (t - VARIGHED) / (iFilm ? 0.8 : TÆND_VARIG))); // (i filmen bliver gløden om den også)
        const e = f * f * (3 - 2 * f);
        nyStjerne.scale.setScalar(0.5 + 0.5 * e);
        nyStjerne.userData.materiale.uniforms.styrke.value = nyStjerne.userData.styrke * (0.35 + 0.65 * e);
        nyStjerne.userData.glorie.material.opacity = 0.85 * e;
      }
      // Gassen lyses op indefra: først af protostjernen, så af den nye stjerne (en brun dværg lyser kun svagt)
      const stjerneLys = tændt ? (blæser() ? 1.3 : 0.4) * Math.min(1, (t - VARIGHED) / TÆND_VARIG) : 0;
      const lysMidt = Math.max(fProto * (0.4 + varme) * (tændt ? Math.max(0, 1 - (t - VARIGHED)) : 1), stjerneLys);
      farvGas(lysMidt, 2.2 + 1.5 * varme);

      if (!tændt && t >= VARIGHED) tænd();
      // Planeterne samler sig i skiven og kredser om stjernen
      const fPlanet = Math.max(0, Math.min(1, (t - VARIGHED - 1.5) / 2.5));
      for (const pl of planeter) {
        pl.userData.vinkel += dt * 1.4 / pl.userData.r ** 1.5;
        pl.position.set(Math.cos(pl.userData.vinkel) * pl.userData.r, 0, Math.sin(pl.userData.vinkel) * pl.userData.r);
        pl.material.opacity = fPlanet;
      }
      panelTid += dt;
      if (panelTid > 0.25) { panelTid = 0; opdaterPanel(); }
    }
  },
};
