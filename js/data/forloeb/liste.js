// Alle forløb (js/forloeb.js). Ren data, så menuen kan vise turene (turlinjen og "Alle ture") uden at hente delene.
// Rækkefølgen og kravene står kun her: Turlinjen, "Alle ture", "Overrask mig" og "Næste tur" bruger dem. Testes i Node (tests/karrusel.mjs).
import { VERDENER } from '../../skaerme.js';
import { ÅRSTIDER } from './aarstider.js';
import { ASTEROIDEBÆLTET } from './asteroider.js';
import { BATTERI_1 } from './batteri.js';
import { BEGYNDELSEN } from './begyndelsen.js';
import { DET_UMULIGE_ATOM } from './bohr.js';
import { STENEN } from './curie.js';
import { LIGE_HURTIGT } from './einstein.js';
import { TRE_SMÅ_STJERNER } from './galilei.js';
import { FØRSTE_ATOM } from './foerste-atom.js';
import { ILD_1, ILD_2, ILD_3 } from './ild.js';
import { SATURNS_ØRER } from './huygens.js';
import { FEJLEN } from './fejlen.js';
import { KOPIEN } from './kopien.js';
import { STRIBER } from './kvante.js';
import { BAKKEN } from './kvante-bakken.js';
import { KUGLEN } from './kvante-kuglen.js';
import { LÅSEN } from './kvante-laasen.js';
import { TONER } from './kvante-toner.js';
import { KNALDGAS_1 } from './knaldgas.js';
import { LAND_MED_HUYGENS } from './land-med-huygens.js';
import { STREGKODE } from './lys.js';
import { NÅLEN } from './strom.js';
import { MØDES } from './molekyler.js';
import { STENEN_OG_MÅNEN } from './newton.js';
import { DEN_UROLIGE_NÅL } from './oersted.js';
import { OPSKRIFTEN } from './opskriften.js';
import { ORDENE } from './ordene.js';
import { OVERBLIK } from './overblik.js';
import { HIMLENS_UR } from './roemer.js';
import { REJSEN_I_TID, HVORDAN_KAN_DET_SKE } from './tid.js';
import { DEN_NYE_STJERNE } from './tycho.js';
import { UNDER_ISEN } from './under-isen.js';
import { SKUBBET } from './volt.js';
import { STÅ_PÅ_MÅNERNE } from './staa-paa-maanerne.js';

// Rækkefølgen, turene foreslås i: verden for verden (bøgerne til sidst, i samme rækkefølge som på hylden)
export const FORLØB = [
  FØRSTE_ATOM, STRIBER, TONER, BAKKEN, KUGLEN, LÅSEN, // Atomer
  MØDES, ILD_1, ILD_2, ILD_3, KNALDGAS_1, // Kemi
  OPSKRIFTEN, ORDENE, KOPIEN, FEJLEN, BEGYNDELSEN, // Liv
  SKUBBET, BATTERI_1, STREGKODE, NÅLEN, // Elektricitet
  OVERBLIK, STÅ_PÅ_MÅNERNE, ÅRSTIDER, ASTEROIDEBÆLTET, UNDER_ISEN, LAND_MED_HUYGENS, REJSEN_I_TID, HVORDAN_KAN_DET_SKE, // Rummet
  DEN_NYE_STJERNE, TRE_SMÅ_STJERNER, SATURNS_ØRER, HIMLENS_UR, STENEN_OG_MÅNEN, DEN_UROLIGE_NÅL, STENEN, LIGE_HURTIGT, DET_UMULIGE_ATOM, // Biblioteket
];

// Turen til venstre bygger på turen til højre, som bør tages først. Har turen selv et før-link i trin 1 (feltet før), er det
// den samme (tjekkes i testen). Et krav spærrer aldrig (stilguiden B): Det styrer kun, hvad der foreslås.
export const TUR_KRAV = {
  molekyler: 'foerste-atom',
  ild: 'molekyler',
  ild2: 'ild',
  ild3: 'ild',
  knaldgas: 'ild',
  ordene: 'opskriften',
  kopien: 'ordene',
  fejlen: 'kopien',
  'hvordan-kan-det-ske': 'rejsen-i-tid',
};

export const forløbMed = (id) => FORLØB.find((f) => f.id === id) ?? null;
export const forløbI = (del) => FORLØB.filter((f) => f.del === del);

// ---------- Hvilken tur foreslås? taget(id) siger, om en tur er taget (forløbTaget fra js/fremgang.js) ----------
export const verdenFor = (tur) => VERDENER.find((v) => v.dele.includes(tur.del));
export const tureIVerden = (id) => FORLØB.filter((f) => verdenFor(f).id === id);

// Er man klar til turen? (den, den bygger på, er taget)
export const turKlar = (tur, taget) => !TUR_KRAV[tur.id] || taget(TUR_KRAV[tur.id]);

// Turlinjen: den første tur i verdenen, man ikke har taget. Har verdenen ingen, så den næste i det hele taget. Er alle
// taget, er det verdenens første tur igen (igen: true).
export function turTilVerden(id, taget) {
  const ny = (f) => !taget(f.id);
  const tur = tureIVerden(id).find(ny) ?? FORLØB.find((f) => ny(f) && turKlar(f, taget));
  return tur ? { tur, igen: false } : { tur: tureIVerden(id)[0] ?? FORLØB[0], igen: true };
}

// "Overrask mig": de ture, der kan vælges imellem: ikke taget, og man er klar til dem. Er alle taget, er det dem alle.
export function overraskBlandt(taget) {
  const nye = FORLØB.filter((f) => !taget(f.id) && turKlar(f, taget));
  return nye.length ? nye : [...FORLØB];
}

// Turen efter turen id: først en, der bygger på den, så den næste i samme verden og så den næste i det hele taget. Kun ture,
// man ikke har taget og er klar til. Er alle taget, er det den næste i rækkefølgen.
export function næsteTur(id, taget) {
  const nr = FORLØB.findIndex((f) => f.id === id);
  // En tur, der ikke er på listen endnu (en tur, der er ved at blive bygget): den første, man ikke har taget
  if (nr < 0) return FORLØB.find((f) => !taget(f.id) && turKlar(f, taget)) ?? FORLØB[0];
  const efter = [...FORLØB.slice(nr + 1), ...FORLØB.slice(0, nr)]; // rundt fra turen, uden den selv
  const nye = efter.filter((f) => !taget(f.id) && turKlar(f, (x) => x === id || taget(x)));
  const verden = verdenFor(FORLØB[nr]);
  return nye.find((f) => TUR_KRAV[f.id] === id) ?? nye.find((f) => verdenFor(f) === verden) ?? nye[0] ?? efter[0];
}
