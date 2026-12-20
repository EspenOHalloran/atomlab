// Alle forløb (js/forloeb.js). Ren data, så menuen kan vise ✓ i "Din fremgang" uden at hente delene.
import { BATTERI_1 } from './batteri.js';
import { BEGYNDELSEN } from './begyndelsen.js';
import { LIGE_HURTIGT } from './einstein.js';
import { TRE_SMÅ_STJERNER } from './galilei.js';
import { FØRSTE_ATOM } from './foerste-atom.js';
import { ILD_1, ILD_2, ILD_3 } from './ild.js';
import { SATURNS_ØRER } from './huygens.js';
import { FEJLEN } from './fejlen.js';
import { KOPIEN } from './kopien.js';
import { STRIBER } from './kvante.js';
import { BAKKEN } from './kvante-bakken.js';
import { TONER } from './kvante-toner.js';
import { KNALDGAS_1 } from './knaldgas.js';
import { LAND_MED_HUYGENS } from './land-med-huygens.js';
import { MØDES } from './molekyler.js';
import { OPSKRIFTEN } from './opskriften.js';
import { ORDENE } from './ordene.js';
import { OVERBLIK } from './overblik.js';
import { HIMLENS_UR } from './roemer.js';
import { REJSEN_I_TID, HVORDAN_KAN_DET_SKE } from './tid.js';
import { DEN_NYE_STJERNE } from './tycho.js';
import { UNDER_ISEN } from './under-isen.js';
import { STÅ_PÅ_MÅNERNE } from './staa-paa-maanerne.js';

export const FORLØB = [FØRSTE_ATOM, STRIBER, TONER, BAKKEN, MØDES, ILD_1, ILD_2, ILD_3, KNALDGAS_1, BATTERI_1, OPSKRIFTEN, ORDENE, KOPIEN, FEJLEN, BEGYNDELSEN, REJSEN_I_TID, HVORDAN_KAN_DET_SKE, OVERBLIK, SATURNS_ØRER, DEN_NYE_STJERNE, HIMLENS_UR, LIGE_HURTIGT, TRE_SMÅ_STJERNER, UNDER_ISEN, LAND_MED_HUYGENS, STÅ_PÅ_MÅNERNE];

export const forløbMed = (id) => FORLØB.find((f) => f.id === id) ?? null;
export const forløbI = (del) => FORLØB.filter((f) => f.del === del);
