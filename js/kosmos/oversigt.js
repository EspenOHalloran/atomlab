// Kosmos' forside (brugerens feedback 16. november 2026): Fra menuen starter Kosmos altid her og ikke midt i det
// fænomen, man så sidst. Fire kort, ét for hver gruppe i listen, med en knap for hvert fænomen. Grupperne kommer fra
// js/kosmos.js (lavOversigt(grupper)). Siden 22. december 2026 (eftersynets fund 4) er der ingen paneler her
// (forsideAlene i js/faenomenskaerm.js), og bag kortene drejer det sorte hul: samme linse og samme sorte skygge som i
// fænomenet Sort hul (js/kosmos/linse.js og skygge-sort.js), uden navne, astronaut og stjerne.
// Kortene er fremme med det samme. Linsens shadere oversættes imens, og så tændes gassen (TÆND sekunder).

import * as THREE from 'three';
import { verden, visRumstøv, passerTil, centrerVindue, ROLIG } from '../scene3d.js';
import { lavShadereFørst } from '../solsystem/shadere.js';
import { lavLinse, LINSE_KVALITET } from './linse.js';
import { holdSkyggenSort } from './skygge-sort.js';

// Det, der skal passe i pladsen: skyggen (3,9) og buen om den. Skiven (15) må gå ud over. På en telefon på højkant er pladsen
// lav (under LAV_PLADS px), og så går kameraet tættere på
const RADIUS = 6.5;
const RADIUS_LAV = 5.4;
const LAV_PLADS = 220;
const MINDSTE_AFSTAND = 15; // som i Sort hul
const TÆND = 2.5; // sekunder, gassen er om at lyse op
const VENT_SHADERE = 6; // sekunder, vi højst venter på shaderne, før linsen vises alligevel

export function lavOversigt(grupper) {
  return {
    id: 'oversigt',
    navn: 'Kosmos',
    ikon: '🧭',
    undertitel: 'Vælg, hvor i universet du vil hen',
    kamera: { retning: [0.25, 0.17, 1], radius: RADIUS, drej: !ROLIG },
    tal: [],
    side: {}, // (højre panel vises ikke på forsiden)

    lav(gruppe, { overlag, vælgFænomen, hul, erSet, setTekst }) {
      const boks = lavKort(grupper, { vælgFænomen, erSet, setTekst });
      overlag().append(boks.hul, boks.kort);

      // 3D-billedet står midt i den plads, kortene ikke bruger. Den skifter med skærmen (og når skrifttypen er hentet)
      hul(boks.hul);
      const plads = new ResizeObserver(() => {
        centrerVindue();
        passerTil(verden.hul.height < LAV_PLADS ? RADIUS_LAV : RADIUS);
      });
      plads.observe(boks.hul);

      const linse = lavLinse({ kvalitet: LINSE_KVALITET });
      gruppe.add(linse.flade);
      const sort = holdSkyggenSort(verden, gruppe);
      visRumstøv(false); // (som i Sort hul: støvet bliver ikke bøjet)
      const orbit = verden.styring;
      const gammelMin = orbit.minDistance;
      orbit.minDistance = MINDSTE_AFSTAND;

      // Linsens shader er stor. Den oversættes i baggrunden, mens kortene kan bruges, og først så vises billedet.
      // Shaderen tegnes i et lag for sig og ikke i scenen, så den skal laves for sig (som iLag i js/gaader/scene.js).
      let åben = true;
      let klar = false;
      let tændt = 0; // 0-1: hvor meget gassen lyser
      const lag = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
      const firkant = new THREE.PlaneGeometry(1, 1);
      const iLag = new THREE.Group().add(new THREE.Mesh(firkant, linse.materialer[0]));
      const vis = () => {
        if (!åben || klar) return;
        klar = true;
        linse.flade.visible = true;
      };
      lavShadereFørst(gruppe, () => åben, { færdig: () => lavShadereFørst(iLag, () => åben, { mål: lag, færdig: vis }) });
      const nød = setTimeout(vis, VENT_SHADERE * 1000);
      linse.flade.visible = false; // (efter renderer.compile, som kun tager det synlige med)
      linse.opdater(0, ROLIG ? 0 : -1);

      return {
        opdater(dt, tid) {
          if (!klar) return;
          tændt = ROLIG ? 1 : Math.min(1, tændt + dt / TÆND);
          linse.opdater(ROLIG ? 0 : tid, tændt * tændt * (3 - 2 * tændt) - 1); // -1 = mørk gas, 0 = som i Sort hul
        },
        stop() {
          åben = false;
          clearTimeout(nød);
          plads.disconnect();
          sort.fjern();
          linse.fjern();
          lag.dispose();
          firkant.dispose();
          orbit.minDistance = gammelMin;
          boks.hul.remove();
          boks.kort.remove();
        },
        test: {
          tilstand: () => ({ klar, tændt, skala: linse.skala(), skygge: sort.skærm() }),
        },
      };
    },
  };
}

// Kortene med knapperne og linjen over dem. hul er den tomme plads til billedet (style.css bestemmer, om den er over
// eller ved siden af kortene).
function lavKort(grupper, { vælgFænomen, erSet, setTekst }) {
  const hul = document.createElement('div');
  hul.className = 'kf-hul';
  hul.innerHTML = '<span class="kf-billede">Billedet: et sort hul</span>';
  const kort = document.createElement('div');
  kort.className = 'kosmos-forside';
  const top = document.createElement('div');
  top.className = 'kf-top';
  top.innerHTML = `<h3>Hvor vil du hen?</h3><small class="kf-set">${setTekst}</small>
    <button class="kosmos-videre" data-gaa="solsystem">☀️ <span>Solen og planeterne er i</span> <strong>Solsystemet ›</strong></button>`;
  kort.append(top);
  for (const g of grupper) {
    const k = document.createElement('div');
    k.className = 'kf-kort';
    k.innerHTML = `<strong class="kf-titel"><span aria-hidden="true">${g.ikon}</span> ${g.navn}</strong><span class="kf-tekst">${g.tekst}</span>`;
    const knapper = document.createElement('div');
    knapper.className = 'kf-knapper';
    for (const f of g.under.filter((x) => !x.hørerTil)) {
      const b = document.createElement('button');
      b.className = 'kf-knap';
      b.classList.toggle('ny', !erSet(f.id)); // prikken, som i listen
      b.dataset.id = f.id;
      b.title = f.undertitel;
      b.textContent = `${f.ikon} ${f.navn}`;
      b.addEventListener('click', () => vælgFænomen(f.id));
      knapper.append(b);
    }
    k.append(knapper);
    kort.append(k);
  }
  return { hul, kort };
}
