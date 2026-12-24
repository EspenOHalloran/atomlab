// Hentningen af en model fra Blender: Den hentes, når delen åbnes første gang. Imens står der ingenting, og bjælken med tekst ses efter et
// sekund. Når modellen er klar, kommer det hele på én gang. Så står der aldrig noget halvt. Tager det mere end VENT sekunder, kommer de gamle
// former frem i stedet. De bliver stående, til delen åbnes igen, så intet skifter, mens man bruger det.

import { TEST_HURTIG } from '../scene3d.js';
import { lavHentebjælke } from '../hentning.js';
import { lavShadereFørst } from '../solsystem/shadere.js';

const VENT = 6; // sekunder, før de gamle former kommer frem i stedet
const SHADERE = 1.5; // sekunder: så længe må shaderne højst tage

// hent() giver et løfte med modellen (pynten). Den skal selv hente modellens modul: () => import('./x-blender.js').then((m) => m.hentPynt()).
// Uret starter, når delen åbnes, så ventetiden gælder modul og filer tilsammen. Hentes modulet før lavHentModel, starter uret aldrig på et
// langsomt net, og bordet bliver ved med at være tomt (Lys og farver og kvantebænken, 24. december 2026). klæd(pynt) bytter formerne ud, vis() viser det, gruppe er det hele, og aktiv() siger, om delen
// er åben. gammel: Hent ikke, men brug de gamle former. tekst står i bjælken, og navn ("Bordet") i advarslen, hvis hentningen fejler
export function lavHentModel({ hent, klæd, vis, gruppe, aktiv, tekst, navn, gammel = false }) {
  const bjælke = lavHentebjælke();
  let pynt = null; // hentet, men ikke på endnu
  let fejlet = gammel;
  let klædt = false;
  let klar = false; // noget (den nye eller den gamle) er fremme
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
  if (!gammel) {
    hent().then((p) => {
      pynt = p;
      if (klar || !aktiv()) return; // (byttes, næste gang delen åbnes)
      byt();
      if (TEST_HURTIG) return frem();
      // Shaderne laves, før modellen ses, så det ikke hakker, når den kommer frem
      clearTimeout(ur);
      ur = setTimeout(frem, SHADERE * 1000);
      lavShadereFørst(gruppe, () => aktiv() && !klar, { hovedtråd: false, alle: true, færdig: frem });
    }).catch((fejl) => {
      console.warn(`${navn} fra Blender kunne ikke hentes:`, fejl);
      fejlet = true;
      if (aktiv()) frem();
    });
  }

  return {
    // Kaldes, når delen åbnes. Giver sand, hvis modellen er klar med det samme
    åbn() {
      if (pynt && !klædt) byt();
      klar = klædt || fejlet;
      if (klar) return true;
      bjælke.vent(tekst, aktiv);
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
