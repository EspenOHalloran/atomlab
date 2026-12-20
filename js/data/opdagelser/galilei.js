// Teksterne i bogen om Galileo Galilei og Jupiters måner (docs/drejebog-galilei.md, jeres svar 20. december 2026: "alle
// anbefalinger"). Kilderne står i docs/fakta-videnskabsfolk/galilei.md (Fable 15. november 2026 og Opus' noter) og i
// drejebogens afsnit 14. Uden DOM, så testene i Node kan læse dem.
//
// G1 (20. december 2026): forsiden. Kun de opslag, der er bygget, står i OPSLAG (E20 fund 6, stilguiden A9).
// G2 (20. december 2026): turen "Tre små stjerner" (forløbet i js/data/forloeb/galilei.js, tegningerne i js/bog/galilei.js)
// og tallene bag den: månernes pladser fra JPL Horizons hver anden time fra 7. til 15. januar 1610, og de syv nætter, som
// Galilei tegnede dem. Gåden, bogen fra 1610 og "Om Galilei" kommer i G3.

// Den første nat, 7. januar 1610, som Galilei tegnede den på blad 17 forside: "Ori. * * O * Occ." (øst til venstre, vest
// til højre, sådan ser himlen ud, når man står og kigger mod syd). Prikkerne står, hvor månerne virkelig stod (JPL
// Horizons kl. 17 UT, faktafilen afsnit 4), i bueminutter fra Jupiters midte, + er øst: Callisto +9,1, Io og Europa +2,2
// og +2,3 (kun ca. 6 buesekunder fra hinanden, så han så dem som én stjerne) og Ganymedes −5,4. Navnene står ikke på
// forsiden: De fandtes ikke i 1610, og hvem der er hvem, er gåden i G3
export const FØRSTE_NAT = [
  { øst: 9.1, facit: ['Callisto'] },
  { øst: 2.25, facit: ['Io', 'Europa'] },
  { øst: -5.4, facit: ['Ganymedes'] },
];

export const FORSIDE = {
  // Bogens røde tråd (drejebogen afsnit 2): alle fem opslag svarer på dette spørgsmål
  spørgsmål: 'Hvad var de små stjerner ved Jupiter?',
  // Vignetten under introduktionen (drejebogen afsnit 3 og 4): den første nats tegning i bogens egen stil, brunsort blæk
  // på papiret, Jupiter som en lille ring, stjernerne som små stjernetegn og "Ori." og "Occ." ved enderne (js/bog.js
  // tegner den med natTegning). Ingen bevægelse: Prikkerne, der flytter sig, er turens wow (G2)
  nat: {
    prikker: FØRSTE_NAT,
    øst: 'Ori.',
    vest: 'Occ.',
    // Et hårdt mellemrum i "7. januar", så datoen ikke deles over to linjer
    tekst: 'Jupiter og de tre små stjerner den første nat, 7. januar 1610, tegnet som i hans bog.',
    alt: 'En tegning i blæk: en lille ring i midten for Jupiter, to små stjerner til venstre og én til højre, alle på en lige linje. Til venstre står Ori. og til højre Occ.',
  },
  navn: 'Galileo Galilei',
  liv: '1564-1642',
  // Sustermans' maleri i Uffizi er fra 1635 (ikke "1636", et andet maleri i Greenwich). Galilei havde fødselsdag 15.
  // februar 1564, og vi kender kun årstallet, så "omkring 70" (jeres valg 17. november 2026, faktafilen afsnit 7)
  portrætTekst: 'Malet af Justus Sustermans i 1635. Galilei var omkring 70.',
  portrætAlt: 'Galileo Galilei som gammel mand med gråt skæg og en hvid krave. Han kigger op, tegnet som et gammelt kobberstik.',
  begynd: 'Begynd',
  // Introduktionen (den røde tråd fra begyndelsen, drejebogen afsnit 4, fem sætninger). Faktatjekket (faktafilen afsnit
  // 1-4): Han var 45 i januar 1610 (født 15. februar 1564) og professor i matematik i Padova (1592-1610). Han opfandt ikke
  // kikkerten og skriver selv, at han hørte et rygte om, at "en nederlænder" ("Belga") havde lavet en (blad 6 forside).
  // Den 7. januar så han "tre små stjerner, ganske små, men meget klare" på en lige linje (blad 17 forside). Skriv ikke,
  // at han opdagede månerne den 7. januar (fælden: han forstod det den 11. og så fire den 13.)
  intro: {
    sted: 'Padova, januar 1610',
    tekst: 'Galileo Galilei er 45 år og professor i matematik. Han har hørt om et rør med to glas, som en nederlænder har lavet, og som får fjerne ting til at se nærmere ud. Nu har han selv bygget et, der er meget bedre, og han retter det mod himlen. En aften ser han tre små, klare stjerner ved planeten Jupiter, og de står på en helt lige linje. Hvad er de?',
  },
};

export const OPSLAG = [
  { id: 'forside', slags: 'forside' },
  // Turen (G2): forløbet "Tre små stjerner" kører i dette opslag med tegningerne fra js/bog/galilei.js. Bagefter er
  // opslaget et lille laboratorium med de fire kapitler og "Fortæl det igen" (som Rømer)
  { id: 'fortaelling', slags: 'scene', titel: 'Tre små stjerner' },
];

// Vejene fra "Det så du" (drejebogen afsnit 5, trin 5). En vej til et opslag står kun, når opslaget er bygget (stilguiden
// A9): I G2 er der kun "Tag turen igen", fra G3 også gåden og bogen. sætning er den røde tråd videre til gåden
export const VEJE = {
  sætning: 'Men hvilken prik var hvilken måne? Galilei kendte ikke deres navne.',
  veje: [
    { tekst: 'Hvem er hvem? Sæt navne på prikkerne', opslag: 'gaaden', primær: true },
    { tekst: 'Bladr i bogen fra 1610', opslag: 'bogen' },
    // Gør det selv (drejebogen afsnit 9): indtil G3 bygger gåden, er den den vigtige vej
    { tekst: 'Se Jupiters måner gå rundt', fænomen: ['solsystem', 'jupiter', 'maaner'] },
    { tekst: 'Tag turen igen', igen: true },
  ],
};

// Laboratoriet efter turen: de fire kapitler som valg (E20, stilguiden B7). "Nætterne" er standard, for det er dér, man
// ser månerne gå rundt
export const FRI = {
  igen: 'Fortæl det igen',
  kapitler: [
    { id: 'kikkert', tekst: '7. januar', linje: 'Træk kikkertens ring hen over Jupiter, og se de tre små stjerner.' },
    { id: 'flytter', tekst: '7. og 8. januar', linje: 'Skift mellem de to nætter. Jupiter står stille i midten, og stjernerne flytter sig.' },
    { id: 'skyer', tekst: 'Nat for nat', linje: 'Bladr gennem alle Galileis nætter fra 7. til 15. januar 1610.' },
    { id: 'fire', tekst: 'Nætterne', linje: 'Træk ringen ned gennem nætterne, og vip dem, så du ser månerne fra oven.' },
  ],
};

// ---------- Månerne nat for nat (turens trin 1-4) ----------
// Synsfeltet i kikkerten: radius i bueminutter. Galileis bevarede kikkerter ser kun 15′ (Museo Galileo), men den 7. januar
// tegnede han Callisto 9,1′ ude, så han så længere ud. Med 9,5′ er Callisto med den 7. og lige uden for den 8. (10,0′), og
// den 8. kom den ikke med på hans tegning (Opus' noter, punkt 1: Vi ved ikke hvorfor, så det siges ikke som en grund)
export const SYNSFELT = 9.5;
// Jupiter var 0,77′ bred i januar 1610 (faktafilen afsnit 4). En måne nærmere end 0,6′ fra midten forsvinder i lyset fra
// Jupiter (10. og 11. januar: Io og Europa 0,4-0,5′ fra midten), og to måner tættere end 0,45′ ses som én prik
export const JUPITER_RADIUS = 0.385;
export const SKJULT_INDEN = 0.6;
export const ÉN_PRIK = 0.45;
export const NAVNE = ['Io', 'Europa', 'Ganymedes', 'Callisto'];
// Sporenes farver i trin 4 (G3's gåde kan bruge de samme). Blæk på det gullige papir
export const FARVER = { Io: '#c0461d', Europa: '#2f6da3', Ganymedes: '#3d7d33', Callisto: '#7d3f8c' };
// Omløbet om Jupiter i døgn (NSSDC), kun til ringene fra oven, når tallene fra Horizons slipper op
export const OMLØB_DØGN = { Io: 1.769, Europa: 3.551, Ganymedes: 7.155, Callisto: 16.689 };

// Månernes pladser fra JPL Horizons (COMMAND 501-504 og 599, CENTER 500@399, hentet 20. december 2026): hver anden time
// fra 7. januar 1610 kl. 1 UT til 15. januar kl. 23 UT (108 pladser), i bueminutter fra Jupiters midte. x er
// "X_(sat-prim)" (+ er øst), z er afstanden bag Jupiter set fra Jorden (månens afstand minus Jupiters, regnet om til
// bueminutter ved Jupiters afstand, + er længere væk). Kl. 17 UT er "nattens første time" i Padova (faktafilen afsnit 4)
export const MÅNER_START = 1; // timer efter 7. januar 1610 kl. 0 UT
export const MÅNER_SKRIDT = 2; // timer
export const MÅNER = {
  Io: {
    x: [
      -1.4, -0.82, -0.18, 0.48, 1.1, 1.62, 2.01, 2.22, 2.23, 2.06, 1.7, 1.19, 0.58, -0.08, -0.74, -1.32, -1.8,
      -2.11, -2.24, -2.18, -1.92, -1.5, -0.95, -0.32, 0.34, 0.97, 1.51, 1.93, 2.18, 2.24, 2.1, 1.78, 1.31, 0.72,
      0.07, -0.59, -1.2, -1.7, -2.05, -2.22, -2.2, -1.99, -1.6, -1.08, -0.46, 0.19, 0.83, 1.39, 1.84, 2.13, 2.23,
      2.14, 1.86, 1.42, 0.85, 0.21, -0.45, -1.07, -1.59, -1.98, -2.19, -2.21, -2.04, -1.69, -1.2, -0.6, 0.04, 0.69,
      1.27, 1.75, 2.07, 2.21, 2.17, 1.93, 1.52, 0.98, 0.36, -0.3, -0.93, -1.48, -1.9, -2.15, -2.21, -2.09, -1.78,
      -1.32, -0.74, -0.1, 0.54, 1.14, 1.64, 2, 2.19, 2.18, 1.99, 1.62, 1.11, 0.5, -0.15, -0.79, -1.36, -1.81, -2.1,
      -2.21, -2.12, -1.85, -1.42, -0.87
    ],
    z: [
      1.8, 2.13, 2.27, 2.22, 1.98, 1.57, 1.02, 0.39, -0.28, -0.92, -1.48, -1.92, -2.18, -2.25, -2.12, -1.81, -1.34,
      -0.75, -0.09, 0.57, 1.19, 1.7, 2.06, 2.25, 2.24, 2.04, 1.67, 1.15, 0.53, -0.13, -0.78, -1.36, -1.83, -2.13,
      -2.24, -2.16, -1.89, -1.45, -0.88, -0.24, 0.43, 1.05, 1.59, 1.98, 2.21, 2.25, 2.09, 1.76, 1.27, 0.67, 0.02,
      -0.64, -1.24, -1.73, -2.07, -2.23, -2.19, -1.95, -1.55, -1.01, -0.38, 0.28, 0.91, 1.47, 1.9, 2.17, 2.25,
      2.13, 1.84, 1.38, 0.81, 0.17, -0.49, -1.11, -1.62, -2, -2.2, -2.2, -2.01, -1.65, -1.14, -0.53, 0.13, 0.77,
      1.35, 1.81, 2.11, 2.24, 2.17, 1.91, 1.49, 0.94, 0.31, -0.35, -0.97, -1.51, -1.92, -2.16, -2.21, -2.06, -1.73,
      -1.25, -0.67, -0.02, 0.63, 1.22, 1.71, 2.05
    ],
  },
  Europa: {
    x: [
      3.43, 3.54, 3.58, 3.54, 3.43, 3.23, 2.98, 2.65, 2.27, 1.84, 1.38, 0.88, 0.36, -0.16, -0.68, -1.18, -1.66,
      -2.11, -2.5, -2.85, -3.13, -3.35, -3.49, -3.56, -3.55, -3.47, -3.31, -3.07, -2.77, -2.41, -1.99, -1.53,
      -1.04, -0.52, 0, 0.53, 1.05, 1.54, 2, 2.41, 2.77, 3.07, 3.3, 3.46, 3.54, 3.55, 3.47, 3.33, 3.11, 2.83, 2.48,
      2.08, 1.64, 1.16, 0.66, 0.15, -0.37, -0.88, -1.37, -1.83, -2.25, -2.63, -2.95, -3.2, -3.39, -3.5, -3.54,
      -3.49, -3.38, -3.19, -2.93, -2.6, -2.22, -1.79, -1.32, -0.82, -0.3, 0.23, 0.74, 1.25, 1.72, 2.16, 2.55, 2.88,
      3.15, 3.35, 3.47, 3.52, 3.5, 3.39, 3.22, 2.97, 2.67, 2.3, 1.89, 1.43, 0.95, 0.45, -0.06, -0.58, -1.07, -1.55,
      -1.99, -2.39, -2.74, -3.03, -3.26, -3.41
    ],
    z: [
      1, 0.48, -0.05, -0.58, -1.1, -1.59, -2.05, -2.47, -2.83, -3.13, -3.37, -3.53, -3.62, -3.63, -3.57, -3.43,
      -3.21, -2.93, -2.59, -2.19, -1.75, -1.26, -0.76, -0.23, 0.3, 0.82, 1.33, 1.8, 2.24, 2.62, 2.95, 3.21, 3.4,
      3.52, 3.55, 3.51, 3.39, 3.19, 2.92, 2.59, 2.2, 1.76, 1.28, 0.78, 0.25, -0.27, -0.8, -1.3, -1.78, -2.21, -2.6,
      -2.94, -3.21, -3.41, -3.55, -3.6, -3.58, -3.49, -3.32, -3.08, -2.77, -2.41, -1.99, -1.54, -1.05, -0.53,
      -0.01, 0.51, 1.03, 1.52, 1.97, 2.39, 2.74, 3.04, 3.27, 3.43, 3.51, 3.51, 3.44, 3.28, 3.06, 2.77, 2.41, 2,
      1.55, 1.06, 0.55, 0.03, -0.49, -1, -1.49, -1.95, -2.36, -2.73, -3.03, -3.27, -3.45, -3.55, -3.57, -3.52,
      -3.4, -3.2, -2.93, -2.61, -2.22, -1.79, -1.33, -0.83
    ],
  },
  Ganymedes: {
    x: [
      -3.52, -3.84, -4.14, -4.42, -4.67, -4.9, -5.1, -5.27, -5.42, -5.53, -5.62, -5.67, -5.7, -5.69, -5.65, -5.59,
      -5.49, -5.36, -5.21, -5.02, -4.81, -4.58, -4.32, -4.03, -3.73, -3.4, -3.06, -2.7, -2.33, -1.94, -1.55, -1.14,
      -0.73, -0.32, 0.09, 0.51, 0.92, 1.33, 1.73, 2.12, 2.49, 2.86, 3.21, 3.54, 3.85, 4.15, 4.42, 4.67, 4.89, 5.08,
      5.25, 5.39, 5.5, 5.59, 5.64, 5.66, 5.65, 5.61, 5.54, 5.45, 5.32, 5.16, 4.98, 4.77, 4.53, 4.27, 3.99, 3.68,
      3.36, 3.02, 2.66, 2.28, 1.9, 1.5, 1.1, 0.69, 0.28, -0.13, -0.55, -0.96, -1.36, -1.76, -2.14, -2.52, -2.88,
      -3.23, -3.55, -3.86, -4.15, -4.42, -4.66, -4.87, -5.06, -5.22, -5.36, -5.46, -5.54, -5.58, -5.6, -5.59,
      -5.54, -5.47, -5.36, -5.23, -5.07, -4.88, -4.67, -4.43
    ],
    z: [
      -4.5, -4.23, -3.93, -3.61, -3.27, -2.91, -2.54, -2.16, -1.76, -1.36, -0.94, -0.52, -0.1, 0.32, 0.74, 1.15,
      1.56, 1.96, 2.35, 2.73, 3.09, 3.43, 3.76, 4.07, 4.35, 4.61, 4.85, 5.06, 5.24, 5.39, 5.52, 5.62, 5.68, 5.72,
      5.72, 5.7, 5.64, 5.56, 5.44, 5.3, 5.12, 4.92, 4.7, 4.45, 4.17, 3.87, 3.56, 3.22, 2.86, 2.5, 2.11, 1.72, 1.32,
      0.91, 0.49, 0.08, -0.34, -0.75, -1.16, -1.57, -1.96, -2.35, -2.72, -3.08, -3.42, -3.74, -4.04, -4.32, -4.58,
      -4.81, -5.02, -5.2, -5.35, -5.47, -5.56, -5.63, -5.66, -5.66, -5.63, -5.57, -5.48, -5.36, -5.22, -5.04,
      -4.84, -4.61, -4.35, -4.08, -3.78, -3.46, -3.12, -2.77, -2.4, -2.01, -1.62, -1.22, -0.81, -0.4, 0.01, 0.43,
      0.84, 1.24, 1.64, 2.03, 2.41, 2.78, 3.13, 3.46
    ],
  },
  Callisto: {
    x: [
      7.72, 7.92, 8.11, 8.29, 8.46, 8.63, 8.79, 8.93, 9.07, 9.2, 9.32, 9.43, 9.53, 9.62, 9.7, 9.77, 9.84, 9.89,
      9.93, 9.96, 9.98, 10, 10, 9.99, 9.97, 9.95, 9.91, 9.86, 9.8, 9.74, 9.66, 9.57, 9.48, 9.37, 9.26, 9.14, 9,
      8.86, 8.71, 8.56, 8.39, 8.21, 8.03, 7.84, 7.64, 7.43, 7.22, 7, 6.77, 6.54, 6.3, 6.05, 5.8, 5.54, 5.28, 5.01,
      4.74, 4.46, 4.18, 3.9, 3.61, 3.31, 3.02, 2.72, 2.42, 2.11, 1.81, 1.5, 1.19, 0.88, 0.57, 0.26, -0.05, -0.36,
      -0.67, -0.98, -1.29, -1.59, -1.9, -2.2, -2.5, -2.8, -3.09, -3.39, -3.68, -3.96, -4.24, -4.52, -4.79, -5.06,
      -5.32, -5.58, -5.83, -6.07, -6.31, -6.55, -6.77, -6.99, -7.21, -7.41, -7.61, -7.8, -7.99, -8.16, -8.33,
      -8.49, -8.64, -8.78
    ],
    z: [
      6.35, 6.1, 5.84, 5.58, 5.31, 5.03, 4.75, 4.47, 4.18, 3.89, 3.59, 3.29, 2.98, 2.68, 2.37, 2.06, 1.75, 1.43,
      1.11, 0.8, 0.48, 0.16, -0.16, -0.47, -0.79, -1.11, -1.42, -1.74, -2.05, -2.36, -2.67, -2.97, -3.27, -3.57,
      -3.87, -4.16, -4.44, -4.72, -5, -5.27, -5.54, -5.8, -6.06, -6.31, -6.55, -6.79, -7.02, -7.24, -7.45, -7.66,
      -7.86, -8.06, -8.24, -8.42, -8.59, -8.75, -8.9, -9.04, -9.17, -9.3, -9.41, -9.52, -9.62, -9.71, -9.78, -9.85,
      -9.91, -9.96, -10, -10.03, -10.05, -10.06, -10.06, -10.05, -10.03, -10, -9.97, -9.92, -9.86, -9.79, -9.71,
      -9.63, -9.53, -9.43, -9.31, -9.19, -9.06, -8.92, -8.77, -8.61, -8.45, -8.27, -8.09, -7.9, -7.7, -7.5, -7.29,
      -7.07, -6.84, -6.61, -6.37, -6.13, -5.88, -5.62, -5.36, -5.09, -4.82, -4.54
    ],
  },
};

// Månens plads { x, z } i bueminutter, timer efter 7. januar 1610 kl. 0 UT (lige linjer mellem tallene, som ligger 2 timer
// fra hinanden). Uden for tallene: den første eller sidste plads
export function måneSted(navn, timer) {
  const m = MÅNER[navn];
  const i = Math.max(0, Math.min(m.x.length - 1.000001, (timer - MÅNER_START) / MÅNER_SKRIDT));
  const a = Math.floor(i), f = i - a;
  return { x: m.x[a] + (m.x[a + 1] - m.x[a]) * f, z: m.z[a] + (m.z[a + 1] - m.z[a]) * f };
}
export const SIDSTE_TIME = MÅNER_START + (MÅNER.Io.x.length - 1) * MÅNER_SKRIDT;

// Galileis nætter (blad 17 og 18, faktafilen afsnit 4 og drejebogen afsnit 14). Prikkerne står, hvor månerne virkelig
// stod på hans time (kl. 17 UT, den 15. kl. 19: "hora noctis tertia"), øst er +, og facit er de måner, der står i prikken
// (to i én prik, når de er tættere end ÉN_PRIK). stor: den yderste den 11. var "næsten dobbelt så stor". lille: den lille
// ved Jupiter den 12., der dukkede op i tredje time (Io og/eller Callisto, faktafilen afsnit 9, punkt 3). skjult: tæt ved
// Jupiter. ude: uden for hans tegning. Navnene står ikke i turen (de fandtes ikke i 1610), kun her til testene og gåden
export const NÆTTER = [
  { dag: 7, time: 17, prikker: FØRSTE_NAT },
  { dag: 8, time: 17, prikker: [{ øst: -1.92, facit: ['Io'] }, { øst: -3.13, facit: ['Europa'] }, { øst: -4.81, facit: ['Ganymedes'] }], ude: ['Callisto'] },
  { dag: 9, skyer: true },
  { dag: 10, time: 17, prikker: [{ øst: 7.64, facit: ['Callisto'] }, { øst: 3.7, facit: ['Europa', 'Ganymedes'] }], skjult: ['Io'] },
  { dag: 11, time: 17, prikker: [{ øst: 5.65, facit: ['Ganymedes'], stor: true }, { øst: 4.74, facit: ['Callisto'] }], skjult: ['Io', 'Europa'] },
  { dag: 12, time: 17, prikker: [{ øst: 3.36, facit: ['Ganymedes'] }, { øst: 1.23, facit: ['Io', 'Callisto'], lille: true }, { øst: -3.38, facit: ['Europa'] }] },
  { dag: 13, time: 17, prikker: [{ øst: 1.72, facit: ['Europa'] }, { øst: -1.36, facit: ['Ganymedes'] }, { øst: -1.9, facit: ['Io'] }, { øst: -2.5, facit: ['Callisto'] }], fire: true },
  { dag: 14, skyer: true },
  { dag: 15, time: 19, prikker: [{ øst: -1.85, facit: ['Io'] }, { øst: -3.03, facit: ['Europa'] }, { øst: -4.88, facit: ['Ganymedes'] }, { øst: -8.49, facit: ['Callisto'] }] },
];
// Timer efter 7. januar kl. 0 UT for en nat (skyerne: kl. 17 som de andre)
export const nattensTimer = (nat) => (nat.dag - 7) * 24 + (nat.time ?? 17);
export const datoKort = (nat) => `${nat.dag}. jan.`;

