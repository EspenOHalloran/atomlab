// Bordet fra Blender hentes, når Strøm og magneter åbnes første gang (0,6 MB på tablet, 1,4 MB på pc). Imens er bordet mørkt og tomt, og
// bjælken "Henter bordet …" ses efter et sekund. Når det er klar, rejser tingene sig, og lampen tænder. Så står der aldrig noget halvt.
// Tager det mere end VENT sekunder, kommer det gamle bord frem i stedet. Det bliver stående, til delen åbnes igen, så bordet aldrig
// skifter, mens man bruger det. ?bord=gammel viser altid det gamle (til at sammenligne, tests/vaerktoejer/bord-sammenlign.mjs).

import { TEST_HURTIG } from '../scene3d.js';
import { lavHentebjælke } from '../hentning.js';
import { lavShadereFørst } from '../solsystem/shadere.js';

const GAMMEL = new URLSearchParams(location.search).get('bord') === 'gammel';
const VENT = 6; // sekunder, før det gamle bord kommer frem i stedet
const SHADERE = 1.5; // sekunder: så længe må shaderne højst tage

// klæd(pynt) bytter formerne ud, vis() viser bordet, gruppe er det hele, og aktiv() siger, om delen er åben
export function lavHentBord({ klæd, vis, gruppe, aktiv }) {
  const bjælke = lavHentebjælke();
  let pynt = null; // hentet, men ikke på endnu
  let fejlet = GAMMEL;
  let klædt = false;
  let klar = false; // et bord (nyt eller gammelt) er fremme
  let ur = null;

  const byt = () => {
    klæd(pynt);
    klædt = true;
  };
  function frem() {
    if (klar) return;
    klar = true;
    clearTimeout(ur);
    bjælke.færdig();
    vis();
  }
  if (!GAMMEL) {
    import('./bord-blender.js').then((m) => m.hentPynt()).then((p) => {
      pynt = p;
      if (klar || !aktiv()) return; // (byttes, næste gang delen åbnes)
      byt();
      if (TEST_HURTIG) return frem();
      // Shaderne laves, før bordet ses (også til de andre borde), så det ikke hakker, når det kommer frem
      clearTimeout(ur);
      ur = setTimeout(frem, SHADERE * 1000);
      lavShadereFørst(gruppe, () => aktiv() && !klar, { hovedtråd: false, alle: true, færdig: frem });
    }).catch((fejl) => {
      console.warn('Bordet fra Blender kunne ikke hentes:', fejl);
      fejlet = true;
      if (aktiv()) frem();
    });
  }

  return {
    // Kaldes, når delen åbnes. Giver sand, hvis bordet er klar med det samme
    åbn() {
      if (pynt && !klædt) byt();
      klar = klædt || fejlet;
      if (klar) return true;
      bjælke.vent('Henter bordet …', aktiv);
      ur = setTimeout(frem, VENT * 1000);
      return false;
    },
    luk() {
      clearTimeout(ur);
      bjælke.færdig();
      klar = false;
    },
    klar: () => klar,
    klædt: () => klædt,
  };
}
