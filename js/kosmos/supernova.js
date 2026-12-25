// Supernova: en kæmpestjerne (som Betelgeuse) er bygget i lag som et løg.
// Når kernen er blevet til jern, falder den sammen, og stjernen eksploderer.

import * as THREE from 'three';
import { kontakt, gå } from '../sideknap.js';
import { glød, prikSky, skærTekstur, KVALITET } from './faelles.js';
import { lavKæmpestjerne } from './kaempestjerne.js';
import { lavSupernovaSky } from './supernovasky.js';
import { introKører } from '../introflag.js';

const R = 6; // stjernens radius
// Lagene udefra og ind: navn, ydre radius, farve
const LAG = [
  ['Hydrogen', R, '#ff9a4a'],
  ['Helium', 4.4, '#ff6f3c'],
  ['Carbon', 3.4, '#ffd43b'],
  ['Neon', 2.6, '#4dabf7'], // stjernen brænder carbon, så neon, så oxygen og til sidst silicium
  ['Oxygen', 1.95, '#8ce99a'],
  ['Silicium', 1.35, '#b197fc'],
  ['Jern', 0.75, '#e6ecf5'],
];
const SNIT = Math.PI * 1.5; // vi skærer en fjerdedel af stjernen væk, så man kan se ind
const SNIT_VINKEL = (135 * Math.PI) / 180; // hvor meget lagene skal drejes for at snittet vender mod kameraet

export default {
  id: 'supernova',
  navn: 'Supernova',
  ikon: '💥',
  undertitel: 'En kæmpestjerne eksploderer',
  citat: 'feynmanVæv', // Tychos citat står ved Hvid dværg, hvor hans stjerne hører til (Videnskabsfolkene T3, 19. november 2026)
  kamera: { retning: [0.35, 0.3, 1], radius: 8.5 },
  tal: [
    ['Betelgeuse er', 'ca. 550 lysår væk'],
    ['Betelgeuse er', 'ca. 750 × Solens bredde'],
    ['Kernen falder sammen på', 'under 1 sekund'],
    ['En supernova lyser som', 'op mod en milliard sole'],
  ],
  // Teksten i højre panel (siden i lag, U3 i docs/plan-ux.md)
  side: {
    kort: 'De fleste stjerner, der er mere end ca. 8 gange tungere end Solen, ender deres liv med et kæmpe brag: en supernova. Stjernen Betelgeuse i Orion er sådan en. Den eksploderer en dag, måske først om 100.000 år.',
    emner: [
      {
        titel: 'Hvorfor er stjernen bygget som et løg?', kontakt: '🧅 Vis lagene',
        tekst: `<p>Hele livet laver stjernen tungere og tungere grundstoffer i sit indre: helium, carbon, neon, oxygen, silicium og til sidst jern. Den bliver bygget op i lag ligesom et løg. ${kontakt('🧅 Vis lagene')}</p>`,
      },
      {
        titel: 'Hvorfor eksploderer den?',
        tekst: '<p>Jern kan ikke give energi ved fusion. Jernkernen i midten af stjernen vokser, og når den vejer ca. 1,4 gange så meget som hele vores Sol, kan den ikke længere holde sig selv oppe. Den falder sammen på under et sekund, og resten af stjernen bliver blæst ud i rummet.</p>',
      },
      {
        titel: 'Hvad bliver der tilbage?',
        tekst: '<p>En lille, ekstremt tung neutronstjerne eller et sort hul. Hvad det bliver, afhænger af, hvor tung resten i midten er: Vejer den mere end ca. 2-3 sole, kan intet holde den oppe, og den falder sammen til et sort hul. Det sker oftest for stjerner, der fra starten var mere end ca. 20-25 gange tungere end Solen. Betelgeuse bliver nok til en neutronstjerne.</p><p>Gassen, der bliver blæst ud, bliver en dag til nye stjerner og planeter. Oxygenet, du ånder, er lavet i sådan en stjerne.</p>',
      },
      {
        // Betelgeuse set fra Jorden var en kontakt her til 20. november 2026. Nu er det et fænomen for sig
        // (js/kosmos/betelgeuse.js), og teksterne om, hvordan det vil se ud, står dér
        titel: 'Hvad sker der, når Betelgeuse eksploderer?',
        tekst: `<p>Betelgeuse er den røde stjerne øverst til venstre i stjernebilledet Orion. Du kan selv finde den på vinterhimlen. Når den eksploderer, bliver den klarere end alle andre stjerner og planeter. ${gå('kosmos:betelgeuse', 'Se den eksplodere fra Jorden')}</p>`,
      },
    ],
    videre: [gå('kosmos:betelgeuse', 'Betelgeuse eksploderer'), gå('kosmos:pulsar', 'Pulsar'), gå('kosmos:hviddvaerg', 'Hvid dværg'), gå('kosmos:sorthul', 'Sort hul')],
    nørd: `
      <p><b>Hvorfor stopper det ved jern?</b> Jern og nikkel har den højeste bindingsenergi pr. nukleon. Fusion af lette kerner giver energi, men at lave noget tungere end jern <i>koster</i> energi. Se fanen "Mere" i Atomværkstedet, når du har bygget jern-56.</p>
      <p><b>Sammenfaldet:</b> Jernkernen i midten af stjernen vejer ca. 1,4 gange så meget som hele vores Sol, men den er kun på størrelse med Jorden. På under et sekund falder den sammen til en kugle på ca. 20 km. Elektronerne bliver presset ind i protonerne og bliver til neutroner og <b>neutrinoer</b>. En neutrino er en bittelille partikel uden ladning, der næsten ikke vejer noget. Den reagerer næsten aldrig med noget og flyver lige gennem stjerner, planeter og hele Jorden. Det er betahenfald baglæns (se Atomværkstedet). 99 % af energien forsvinder som neutrinoer.</p>
      <p><b>Supernova 1987A:</b> Da en stjerne eksploderede i en nabogalakse i 1987, fangede detektorer på Jorden ca. 25 neutrinoer, et par timer før man kunne se lyset. Det var første gang, man fangede neutrinoer fra en anden stjerne end Solen.</p>
      <p><b>Krabbetågen</b> er resterne af en supernova, som kinesiske astronomer så i år 1054. Den kunne ses om dagen i 23 dage. I midten snurrer en neutronstjerne 30 gange i sekundet. Trådene i tågen er gas fra den gamle stjerne, og det blå skær inde i den får sin energi fra neutronstjernen. Derfor har skyen her også tråde og et blåt skær i midten.</p>`,
    ærligt: '<p>I virkeligheden er kernen bittelille i forhold til stjernen. Betelgeuse er så stor, at den ville nå langt ud forbi Mars, hvis den stod, hvor Solen står. Lagene er tegnet tykkere, så man kan se dem. Og selve jernkernen bliver til neutronstjernen. Det jern, der bliver blæst ud, bliver lavet i selve eksplosionen.</p><p>Overfladen er tegnet af programmet. Røde kæmpestjerner har få, meget store bobler af varm gas. Beregninger viser, at de største er ca. en tredjedel så brede som stjernen. Målinger af Betelgeuse viser også, at den ikke er helt rund. Men hvor boblerne sidder, er fundet på, og farverne er gjort kraftigere. Her skifter boblerne på få sekunder. I virkeligheden tager det måneder eller år. Lige før braget lyser stjernen op, fordi chokbølgen når overfladen. Her når den ud på 2 sekunder. I virkeligheden går der fra mange timer til et par døgn.</p><p>Skyen snyder også. Her vokser den på få sekunder, men i virkeligheden tager det hundreder af år. Den bliver også meget større: Krabbetågen er mange tusind gange bredere, end stjernen var. Farverne er valgt, så du kan se, hvilket lag gassen kommer fra. En rigtig tåge har andre farver, og lagene er blandet mere sammen.</p>',
  },

  lav(gruppe, ctx) {
    const { effekter, lyd, fase, kamera, verden, opdaterKnapper, forklaring } = ctx;
    // Stjernen og eksplosionen
    const del = new THREE.Group();
    gruppe.add(del);
    // Overfladen (kaempestjerne.js) er den samme på den hele stjerne og på snittet, så de skifter uden at boblerne flytter sig
    const overflade = lavKæmpestjerne(R, { inde: LAG[0][2] });
    const hel = new THREE.Group();
    hel.add(overflade.kugle(), overflade.dis());
    del.add(hel);

    // Stjernen skåret op: lag uden på lag
    const snit = new THREE.Group();
    snit.visible = false;
    snit.add(overflade.kugle(SNIT), overflade.dis(0.55));
    for (let i = 1; i < LAG.length - 1; i++) {
      const farve = new THREE.Color(LAG[i][2]);
      snit.add(new THREE.Mesh(
        new THREE.SphereGeometry(LAG[i][1], 48, 32, 0, SNIT),
        new THREE.MeshStandardMaterial({ color: farve, emissive: farve, emissiveIntensity: 0.12, roughness: 0.8, side: THREE.DoubleSide }),
      ));
    }
    del.add(snit);

    // Jernkernen (en hel kugle i midten)
    const kerne = new THREE.Mesh(new THREE.SphereGeometry(LAG[6][1], 32, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9, 0.95, 1.05) }));
    kerne.visible = false;
    del.add(kerne);

    // Chokbølgen
    const chok = new THREE.Mesh(
      new THREE.SphereGeometry(1, 40, 24),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.0, 0.6), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide }),
    );
    del.add(chok);

    // Neutrinoer: et hurtigt, svagt glimt af prikker, der flyver lige igennem det hele
    const NN = Math.round(300 * KVALITET);
    const neutrinoer = prikSky(NN, 0.16, (i, c) => c.setRGB(0.8, 1.1, 1.6));
    neutrinoer.visible = false;
    const nRetning = Array.from({ length: NN }, () => new THREE.Vector3().randomDirection());
    del.add(neutrinoer);

    // Gassen, der bliver kastet ud: skaller af tynde tråde i lagenes farver (en shader, supernovasky.js)
    const sky = lavSupernovaSky(LAG);
    del.add(sky.gruppe);
    const lysglimt = glød(new THREE.Color(2.2, 1.9, 1.6), 40, 0);
    lysglimt.material.map = skærTekstur(); // (toner ud uden en kant, man kan se)
    del.add(lysglimt);

    // Neutronstjernen, der bliver tilbage
    const neutronstjerne = new THREE.Group();
    neutronstjerne.add(new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(2, 2.4, 3) })));
    neutronstjerne.add(glød(new THREE.Color(0.7, 1.1, 2.4), 3, 0.9));
    const stråler = new THREE.Group();
    for (const side of [1, -1]) {
      const kegle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.5, 9, 16, 1, true),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 1.0, 2.2), transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }),
      );
      kegle.position.y = side * 4.5;
      kegle.rotation.x = side > 0 ? 0 : Math.PI;
      stråler.add(kegle);
    }
    // Strålerne følger magnetfeltets akse, som hælder i forhold til den akse, stjernen drejer om
    stråler.rotation.z = 0.5;
    const snurre = new THREE.Group();
    snurre.add(stråler);
    neutronstjerne.add(snurre);
    neutronstjerne.visible = false;
    del.add(neutronstjerne);

    let t = -1; // sekunder siden sammenfaldet startede (-1 = stjernen lever)
    let trin = 0;
    let visLag = false;
    let puls = 1; // en kæmpestjerne pulserer langsomt (den bliver, hvor den er, når den falder sammen)

    // Farveforklaring til lagene (vises i panelet, når lagene er synlige)
    const lagListe = '<ul class="kerne-liste">' + LAG.map(([navn, , farve], i) =>
      `<li><span class="farveprik" style="background:${farve}"></span>${navn}${i === 0 ? ' (yderst)' : i === LAG.length - 1 ? ' (kernen)' : ''}</li>`).join('') + '</ul>';

    // Efter eksplosionen: farverne i skyen er de samme som lagene
    const skyListe = '<p>Farverne viser, hvilket lag gassen kommer fra:</p><ul class="kerne-liste">' + LAG.map(([navn, , farve]) =>
      `<li><span class="farveprik" style="background:${farve}"></span>${navn}</li>`).join('') + '</ul>';

    function opdaterVisning() {
      const lever = t < 3;
      hel.visible = lever && !visLag;
      snit.visible = lever && visLag;
      kerne.visible = lever && visLag;
      forklaring(!lever ? skyListe : visLag ? lagListe : '');
    }

    function nulstil() {
      t = -1;
      trin = 0;
      sky.gruppe.visible = false;
      neutrinoer.visible = false;
      neutronstjerne.visible = false;
      chok.material.opacity = 0;
      overflade.chok(0);
      lysglimt.material.opacity = 0;
      kerne.scale.setScalar(1);
      opdaterVisning();
      fase(null);
      kamera({ radius: 8.5, flyv: false });
    }

    function eksplodér() {
      t = 0;
      trin = 1;
      // Vis lagene, så man kan se kernen falde sammen
      visLag = true;
      lagKontakt.til = true;
      opdaterKnapper();
      opdaterVisning();
      lyd.opbygning();
      fase('Jernkernen falder sammen', 'Jernkernen kan ikke give mere energi, men den vokser. Da den vejer ca. 1,4 gange Solen, kan trykket ikke længere holde den oppe. På under et sekund falder den sammen fra Jordens størrelse til en kugle på ca. 20 km.', [1, 4]);
    }

    function sprængStjernen() {
      trin = 3;
      opdaterVisning();
      chok.material.opacity = 0;
      // Gassen starter, hvor lagene var
      sky.forbered(true); // (er kortet over trådene ikke færdigt endnu, tegnes resten nu)
      sky.gruppe.rotation.set(Math.random() * 6.28, Math.random() * 6.28, 0); // to eksplosioner er ikke ens
      sky.opdater(0);
      sky.gruppe.visible = true;
      neutronstjerne.visible = true;
      effekter.glimt(new THREE.Vector3(), 18, new THREE.Color(2.4, 2.1, 1.7), 1.4);
      if (!introKører()) lyd.eksplosion(); // (introturen har sin egen lyd, js/introlyd.js)
      kamera({ radius: 22, flyv: false });
      fase('Supernova!', 'Stjernen bliver blæst ud i rummet med 10.000 km i sekundet. I nogle uger lyser den som flere hundrede millioner sole.', [3, 4]);
    }

    const lagKontakt = {
      tekst: '🧅 Vis lagene', til: false, skift: (til) => {
        visLag = til;
        opdaterVisning();
      },
    };
    const stjerneStyring = [
      { tekst: '💥 Lad stjernen eksplodere', handling: eksplodér, deaktiv: () => t >= 0 },
      lagKontakt,
      { tekst: '↺ Ny stjerne', handling: nulstil, skjul: () => t < 0 },
    ];
    const styring = stjerneStyring;

    // Introturens dør (js/introtur.js): Stjernen står stille, synker lidt sammen og eksploderer bum sekunder inde i scenen. Ingen
    // snit og ingen lag, for her er det en film. Skyens kort tegnes færdigt (opdater herunder), før scenen vises.
    let lukket = false; // (går man videre, mens der ventes)
    const intro = ({ bum = 2.4 }) => ({
      klar: () => new Promise((klar) => { const se = () => (sky.klar() || lukket ? klar() : requestAnimationFrame(se)); se(); }),
      opdater(dt, tid) {
        if (trin === 0 && tid >= bum - 0.7) { t = 2.3; trin = 2; }
        if (trin === 2) hel.scale.setScalar(puls * (1 - 0.09 * Math.min(1, (t - 2.3) / 0.7) ** 2));
      },
    });

    return {
      styring,
      intro,
      opdater(dt, tid) {
        // Snittet vender altid mod kameraet
        const k = verden.kamera.position;
        snit.rotation.y = Math.atan2(k.x, k.z) + SNIT_VINKEL;
        if (!sky.klar()) sky.forbered();
        if (t < 3) overflade.sætTid(tid);
        if (t < 0) {
          puls = 1 + 0.015 * Math.sin(tid * 0.7);
          hel.scale.setScalar(puls);
          snit.scale.setScalar(puls);
          return;
        }
        t += dt;
        if (trin === 1) {
          // Kernen falder sammen (hurtigere og hurtigere), og lagene begynder at falde ind
          const f = Math.min(1, t / 0.8);
          kerne.scale.setScalar(1 - 0.82 * f * f);
          snit.scale.setScalar(puls * (1 - 0.05 * f));
          if (t >= 0.8) {
            trin = 2;
            effekter.glimt(new THREE.Vector3(), 6, new THREE.Color(2.4, 2.6, 3), 0.8);
            neutrinoer.visible = true;
            lyd.fusion(2);
            fase('Neutrinoer og en chokbølge', 'Kernen er presset så hårdt sammen, at den preller af. En chokbølge farer ud gennem lagene, og en storm af neutrinoer (bittesmå partikler uden ladning, der flyver gennem næsten alt) farer lige igennem det hele.', [2, 4]);
          }
        } else if (trin === 2) {
          const f = Math.min(1, (t - 0.8) / 2.2);
          // Bølgen ses kun inde i snittet. Når den når overfladen, lyser stjernen selv op (overfladen er ujævn, så en kugle ville
          // stikke ud gennem den)
          chok.scale.setScalar(0.8 + (R * 0.92 - 0.8) * Math.min(1, f / 0.88));
          chok.material.opacity = visLag ? 0.22 * (1 - f * 0.5) * (1 - THREE.MathUtils.smoothstep(f, 0.76, 0.9)) : 0;
          overflade.chok(THREE.MathUtils.smoothstep(f, 0.8, 1));
          snit.scale.setScalar(puls * (0.95 + 0.05 * f));
          if (t >= 3) sprængStjernen();
        }
        // Neutrinoerne flyver ud med næsten lysets fart
        if (neutrinoer.visible) {
          const nt = t - 0.8;
          const p = neutrinoer.geometry.attributes.position.array;
          for (let i = 0; i < NN; i++) {
            const r = 0.4 + nt * 22 * (0.9 + (i % 7) * 0.02);
            p[i * 3] = nRetning[i].x * r;
            p[i * 3 + 1] = nRetning[i].y * r;
            p[i * 3 + 2] = nRetning[i].z * r;
          }
          neutrinoer.geometry.attributes.position.needsUpdate = true;
          neutrinoer.material.opacity = Math.max(0, 1 - nt / 1.6);
          if (nt > 1.6) neutrinoer.visible = false;
        }
        if (trin >= 3) {
          const et = t - 3; // tid siden eksplosionen
          sky.opdater(et);
          // Stjernen blusser op og falmer (dæmpet, så det ikke blænder)
          lysglimt.material.opacity = Math.max(0, 0.5 * Math.min(1, et * 2) * (1 - et / 4));
          lysglimt.scale.setScalar(24 + et * 8);
          snurre.rotation.y += dt * 2.5;
          if (trin === 3 && et > 6) {
            trin = 4;
            fase('En supernova-rest', 'Gassen breder sig ud i tusinder af år og bliver til en lysende tåge ligesom Krabbetågen. I midten snurrer en neutronstjerne. Prøv Pulsar i listen!', [4, 4]);
          }
        }
      },
      stop() { lukket = true; sky.ryd(); },
      test: { sky: () => ({ klar: sky.klar(), synlig: sky.gruppe.visible, skaller: sky.skaller, strakt: sky.strakt() }), overflade: overflade.tilstand },
    };
  },
};
