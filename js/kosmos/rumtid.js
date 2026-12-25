// Rumtid som en gummidug: tunge ting laver en fordybning, og andre ting følger krumningen.

import * as THREE from 'three';
import { handling, gå } from '../sideknap.js';
import { gitterDug, stjerne, glød, KVALITET } from './faelles.js';

export default {
  id: 'rumtid',
  navn: 'Rumtid',
  ikon: '🌐',
  undertitel: 'Tyngdekraft som en gummidug',
  citat: 'wheeler',
  kamera: { retning: [0, 0.62, 0.78], radius: 21 },
  tal: [
    ['Teorien', 'Einstein, 1915'],
    ['Bekræftet', 'Solformørkelsen 1919'],
    ['Lys bøjer ved Solen', 'ca. 0,0005°'],
    ['GPS uden rettelse', 'afstande ca. 10 km forkert efter en dag'],
  ],
  // Teksten i højre panel (siden i lag, U3 i docs/plan-ux.md)
  side: {
    kort: 'Einstein fandt i 1915 ud af, at tunge ting krummer rummet og tiden omkring sig, og andre ting følger krumningen. Læg stjerner og sorte huller på dugen, og skyd planeter ind.',
    emner: [
      {
        titel: 'Hvad er tyngdekraft så?',
        tekst: '<p>Ikke et usynligt reb, der trækker. Ting følger krumningen, ligesom kugler, der triller ned i en fordybning i en gummidug.</p>',
      },
      {
        titel: 'Hvornår går en planet i bane?',
        tekst: `<p>${handling('Skyd en planet', '🪐 Skyd en planet ind')} Har den omtrent den rigtige fart, går den i bane, ofte en aflang bane. Alt for langsomt, og den falder ind. Alt for hurtigt, og den flyver væk.</p>`,
      },
      {
        titel: 'Bøjer lys også?',
        tekst: `<p>Ja. Ved en solformørkelse i 1919 målte man, at stjernelys bøjer om Solen, omtrent som Einstein havde regnet ud og dobbelt så meget, som Newtons tyngdelov gav. Senere målinger har bekræftet det meget præcist. Det gjorde ham verdensberømt. I dag bruger astronomerne det til at veje det, man ikke kan se. ${handling('lysstråle', '💡 Send en lysstråle forbi')} ${gå('gaader:moerktstof', 'Gåden: Hvad er mørkt stof?')}</p>`,
      },
      {
        // E19 afsnit 9 og noterne afsnit 4.3. Newton: General Scholium i 2. udgave af Principia (1713)
        titel: 'Men hvorfor krummer stof rumtiden?',
        tekst: '<p>Det ved ingen. Einsteins teori siger, <i>at</i> stof krummer rumtiden, og præcis hvor meget, og det er målt mange gange. Men den siger ikke hvorfor. Newton havde det på samme måde med sin tyngdelov: I 1713 skrev han, at han ikke kendte grunden. Einstein kom et lag dybere, men det næste lag mangler stadig. ' + gå('opdagelser:newton', 'Læs Newtons bog') + ' ' + gå('gaader:tyngdekraft', 'Gåden: Hvordan virker tyngdekraften i det allermindste?') + '</p>',
      },
    ],
    // Linket til Einsteins side fra 1915 (Videnskabsfolkene E5, 22. november 2026, aftalt med orkestratoren): åbner bogen
    // ved opslaget "1915: Tyngden"
    videre: [gå('kosmos:sorthul', 'Sort hul'), gå('kosmos:tyngdebolger', 'Tyngdebølger'), gå('opdagelser:einstein:tyngden', 'Einsteins egen side fra 1915')],
    nørd: `
      <p><b>Tid går langsommere tæt på tunge ting.</b> Højt oppe, længere væk fra Jorden, går urene i GPS-satellitterne ca. 45 milliontedele sekund hurtigere pr. døgn. Men fordi satellitterne farer af sted, går de også ca. 7 milliontedele sekund langsommere (det forudsagde Einstein allerede i 1905). Samlet går de ca. 38 milliontedele sekund for hurtigt pr. døgn. Uden rettelse ville GPS måle afstanden til satellitterne ca. 10 km forkert efter en dag.</p>
      <p><b>Ting falder mod den langsomme tid.</b> For ting, der bevæger sig langsomt i forhold til lyset, som et æble eller Månen, kommer næsten hele tyngdekraften af, at tiden går en lille smule langsommere tæt på noget tungt. Ting falder den vej, tiden går langsomst. Men det fortæller, <i>hvordan</i> tyngdekraften virker, ikke <i>hvorfor</i>: Hvorfor stof får tiden til at gå langsommere, er det samme spørgsmål igen.</p>
      <p><b>Bud på et dybere svar.</b> Nogle forskere tror, at tyngdekraften kommer af noget endnu dybere, sådan som varme kommer af atomer, der bevæger sig. Det er bud, og ingen måling har vist, at et af dem er rigtigt.</p>
      <p><b>Merkur</b> drejer sin bane en lille smule mere, end Newtons tyngdelov kan forklare. Einsteins teori passer præcist.</p>`,
    ærligt: '<p>Gummidugen er kun en model. Den snyder lidt, for den bruger jo selv tyngdekraft til at trække kuglerne ned i fordybningen! I virkeligheden er det <i>rumtiden</i>, der krummer, og for ting, der bevæger sig langsomt, er det mest tidens krumning, der får dem til at falde. Dugen viser også kun to af rummets tre retninger.</p>',
  },

  lav(gruppe, { effekter }) {
    const dug = gitterDug(60, Math.round(31 + 10 * KVALITET), Math.round(80 + 40 * KVALITET));
    gruppe.add(dug.mesh);
    const masser = []; // { x, z, dybde, bredde, styrke, fangeRadius, mesh }
    const legemer = []; // { x, z, vx, vz, mesh, hale, punkter, lys }

    const højde = (x, z) => {
      let y = 0;
      for (const m of masser) {
        const d2 = (x - m.x) ** 2 + (z - m.z) ** 2;
        y -= m.dybde / Math.sqrt(1 + d2 / (m.bredde * m.bredde));
      }
      return y;
    };

    function tilføjMasse(type, x, z) {
      let mesh;
      let m;
      if (type === 'stjerne') {
        mesh = stjerne(1.3, '#fff0b0', '#ff8a2a', new THREE.Color(2.2, 1.6, 0.6), 3.4);
        m = { dybde: 5, bredde: 3, styrke: 40, fangeRadius: 1.3 };
      } else {
        mesh = new THREE.Group();
        mesh.add(new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.MeshBasicMaterial({ color: 0x000000 })));
        mesh.add(glød(new THREE.Color(1.6, 0.9, 2.4), 4.5, 0.7));
        m = { dybde: 13, bredde: 1.6, styrke: 120, fangeRadius: 1.6 };
      }
      Object.assign(m, { x, z, mesh, type });
      gruppe.add(mesh);
      masser.push(m);
    }

    function tilføjLegeme(x, z, vx, vz, lys = false) {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(lys ? 0.22 : 0.45, 16, 12),
        lys ? new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 3, 2) }) : new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(Math.random(), 0.6, 0.55), roughness: 0.5 }),
      );
      const n = lys ? 80 : 90;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
      const hale = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: lys ? 0xfff3b0 : 0x9fd3ff, transparent: true, opacity: 0.6, depthWrite: false }));
      hale.frustumCulled = false;
      gruppe.add(mesh, hale);
      const punkter = Array.from({ length: n }, () => new THREE.Vector3(x, højde(x, z), z));
      legemer.push({ x, z, vx, vz, mesh, hale, punkter, lys, liv: lys ? 6 : Infinity });
    }

    function fjernLegeme(l) {
      gruppe.remove(l.mesh, l.hale);
      l.mesh.geometry.dispose();
      l.mesh.material.dispose();
      l.hale.geometry.dispose();
      l.hale.material.dispose();
      l.væk = true;
    }

    // Start: en stjerne med to planeter i bane
    tilføjMasse('stjerne', 0, 0);
    for (const r of [8, 14]) tilføjLegeme(r, 0, 0, Math.sqrt(40 / r));

    const tilfældigSted = (min, max) => {
      const v = Math.random() * Math.PI * 2;
      const r = min + Math.random() * (max - min);
      return [Math.cos(v) * r, Math.sin(v) * r];
    };

    return {
      styring: [
        { tekst: '⭐ Læg en stjerne', handling: () => { if (masser.length < 5) tilføjMasse('stjerne', ...tilfældigSted(9, 16)); } },
        { tekst: '⚫ Læg et sort hul', handling: () => { if (masser.length < 5) tilføjMasse('sort hul', ...tilfældigSted(8, 15)); } },
        {
          tekst: '🪐 Skyd en planet ind', handling: () => {
            const [x, z] = tilfældigSted(18, 20);
            const ind = new THREE.Vector2(-x, -z).normalize();
            const tværs = new THREE.Vector2(-ind.y, ind.x);
            const fart = 1.3 + Math.random() * 1.2;
            tilføjLegeme(x, z, tværs.x * fart + ind.x * 0.4, tværs.y * fart + ind.y * 0.4);
          },
        },
        {
          tekst: '💡 Send en lysstråle forbi', handling: () => {
            const z = (Math.random() < 0.5 ? -1 : 1) * (2.5 + Math.random() * 3);
            tilføjLegeme(-26, z, 14, 0, true);
          },
        },
        {
          tekst: '↺ Ryd dugen', handling: () => {
            for (const l of legemer) fjernLegeme(l);
            legemer.length = 0;
            for (const m of masser) gruppe.remove(m.mesh);
            masser.length = 0;
            tilføjMasse('stjerne', 0, 0);
          },
        },
      ],

      opdater(dt) {
        const skridt = 4;
        const h = dt / skridt;
        for (let s = 0; s < skridt; s++) {
          for (const l of legemer) {
            if (l.væk) continue;
            let ax = 0, az = 0;
            for (const m of masser) {
              const dx = m.x - l.x, dz = m.z - l.z;
              const d2 = dx * dx + dz * dz + 0.6;
              const f = (m.styrke * (l.lys ? 0.25 : 1)) / (d2 * Math.sqrt(d2));
              ax += dx * f;
              az += dz * f;
              if (Math.sqrt(dx * dx + dz * dz) < m.fangeRadius) {
                effekter.glimt(new THREE.Vector3(l.x, højde(l.x, l.z), l.z), m.type === 'stjerne' ? 4 : 3, m.type === 'stjerne' ? new THREE.Color(3, 2, 0.8) : new THREE.Color(1.6, 0.8, 2.6), 0.6);
                fjernLegeme(l);
                break;
              }
            }
            if (l.væk) continue;
            l.vx += ax * h;
            l.vz += az * h;
            l.x += l.vx * h;
            l.z += l.vz * h;
          }
        }
        for (const l of legemer) {
          if (l.væk) continue;
          l.liv -= dt;
          if (Math.hypot(l.x, l.z) > 30 || l.liv <= 0) { fjernLegeme(l); continue; }
          const y = højde(l.x, l.z) + (l.lys ? 0.25 : 0.45);
          l.mesh.position.set(l.x, y, l.z);
          l.punkter.pop();
          l.punkter.unshift(l.mesh.position.clone());
          const a = l.hale.geometry.attributes.position.array;
          l.punkter.forEach((p, i) => { a[i * 3] = p.x; a[i * 3 + 1] = p.y; a[i * 3 + 2] = p.z; });
          l.hale.geometry.attributes.position.needsUpdate = true;
        }
        for (let i = legemer.length - 1; i >= 0; i--) if (legemer[i].væk) legemer.splice(i, 1);
        for (const m of masser) m.mesh.position.set(m.x, højde(m.x, m.z) + (m.type === 'stjerne' ? 1.2 : 0.4), m.z);
        dug.opdater(højde);
      },
    };
  },
};
