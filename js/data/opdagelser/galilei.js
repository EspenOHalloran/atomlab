// Teksterne i bogen om Galileo Galilei og Jupiters måner (docs/drejebog-galilei.md, jeres svar 20. december 2026: "alle
// anbefalinger"). Kilderne står i docs/fakta-videnskabsfolk/galilei.md (Fable 15. november 2026 og Opus' noter) og i
// drejebogens afsnit 14. Uden DOM, så testene i Node kan læse dem.
//
// G1 (20. december 2026): forsiden. Kun de opslag, der er bygget, står i OPSLAG (E20 fund 6, stilguiden A9).
// G2 (20. december 2026): turen "Tre små stjerner" (forløbet i js/data/forloeb/galilei.js, tegningerne i js/bog/galilei.js)
// og tallene bag den: månernes pladser fra JPL Horizons hver anden time fra 7. til 15. januar 1610, og de syv nætter, som
// Galilei tegnede dem.
// G3 (21. december 2026): gåden "Hvem er hvem?" (GÅDE, RÆKKEVIDDE og LUP, tegningen i js/bog/galilei-gaade.js), "Bogen fra
// 1610" (BOGEN, siderne fra lav_bogsider.py) og "Om Galilei" (OM), drejebogen afsnit 6-9. Latinen er læst på siderne og
// oversættelsen holdt op mod E.S. Carlos' engelske fra 1880 (docs/fakta-videnskabsfolk/galilei-tekster.md).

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
  // Gåden, de rigtige sider og "Om Galilei" (G3)
  { id: 'gaaden', slags: 'scene', titel: 'Hvem er hvem?' },
  { id: 'bogen', slags: 'sider', titel: 'Bogen fra 1610' },
  { id: 'om', slags: 'om', titel: 'Om Galilei' },
];

// Vejene fra "Det så du" (drejebogen afsnit 5, trin 5): gåden er den vigtige (js/opdagelser.js skriver "Bladr videre: Side
// 3, Hvem er hvem?"). Jupiters måner i Solsystemet står nu i "Om Galilei" (højst tre veje). sætning er den røde tråd
export const VEJE = {
  sætning: 'Men hvilken prik var hvilken måne? Galilei kendte ikke deres navne.',
  veje: [
    { tekst: 'Hvem er hvem? Sæt navne på prikkerne', opslag: 'gaaden', primær: true },
    { tekst: 'Bladr i bogen fra 1610', opslag: 'bogen' },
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

// Når tallene slipper op (efter 15. januar kl. 23 UT): cirkler med den største afstand i tallene og vinklen, der passer med
// den sidste plads. Bruges af ringene fra oven i turen og af slutningen på gåden
export const OMLØB = Object.fromEntries(NAVNE.map((navn) => {
  let r = 0;
  for (let h = 1; h <= SIDSTE_TIME; h += 2) { const p = måneSted(navn, h); r = Math.max(r, Math.hypot(p.x, p.z)); }
  const a = måneSted(navn, SIDSTE_TIME - 2), b = måneSted(navn, SIDSTE_TIME);
  const θa = Math.atan2(a.z, a.x), θb = Math.atan2(b.z, b.x);
  const retning = Math.sign(Math.atan2(Math.sin(θb - θa), Math.cos(θb - θa)));
  return [navn, { r, θ: θb, retning, timer: OMLØB_DØGN[navn] * 24 }];
}));
export function månePlads(navn, h) {
  if (h <= SIDSTE_TIME) return måneSted(navn, h);
  const o = OMLØB[navn], θ = o.θ + o.retning * 2 * Math.PI * (h - SIDSTE_TIME) / o.timer;
  return { x: o.r * Math.cos(θ), z: o.r * Math.sin(θ) };
}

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
// Datoen et antal timer efter kl. 0 en dag i januar 1610, når månerne slippes løs i gåden (fx "3. feb.", også efter februar)
const MÅNEDER = ['jan.', 'feb.', 'marts', 'april', 'maj', 'juni', 'juli', 'aug.', 'sep.', 'okt.', 'nov.', 'dec.'];
export const datoEfter = (dag, timer) => {
  const d = new Date(Date.UTC(1610, 0, dag) + timer * 3600000);
  return `${d.getUTCDate()}. ${MÅNEDER[d.getUTCMonth()]}`;
};


// ---------- Gåden "Hvem er hvem?" (G3, drejebogen afsnit 6) ----------
// Snorenes længde i bueminutter: banens størrelse (NSSDC) set fra Jorden den 8. januar 1610 (4,28 AE, Horizons). MARGEN: så
// meget må en prik ligge uden for snoren og stadig tælle som nået (stilguiden B5). Månerne når højst 2,24, 3,58, 5,70 og
// 10,00 i tallene ovenfor
export const RÆKKEVIDDE = { Io: 2.3, Europa: 3.6, Ganymedes: 5.8, Callisto: 10.1 };
export const MARGEN = 0.15;
export const kanNå = (navn, øst) => Math.abs(øst) <= RÆKKEVIDDE[navn] + MARGEN;

// De tre nætter fra let til svær. dag peger på NÆTTER (prikkerne og facit). lup: de to måner i den delte prik, som de stod
// målt fra Jupiters midte i buesekunder (Horizons quantity 6, x + er øst, y + er nord) og med den rigtige bredde (quantity
// 13), hentet 21. december 2026. Afstanden i luppen er i rigtigt forhold (måner under ca. 2 px tegnes større). 7. januar: 5,7″ fra hinanden, 10. januar: 23″
export const GÅDE_NÆTTER = [
  { dag: 15, billede: 'billeder/biblioteket/galilei-gaade-15.webp' },
  {
    dag: 7, billede: 'billeder/biblioteket/galilei-gaade-7.webp',
    lup: { vidde: 9, måner: [{ navn: 'Io', x: 134.0, y: 15.9, d: 1.18 }, { navn: 'Europa', x: 136.3, y: 10.7, d: 1.01 }] },
  },
  {
    dag: 10, billede: 'billeder/biblioteket/galilei-gaade-10.webp',
    lup: { vidde: 24, måner: [{ navn: 'Europa', x: 212.4, y: 27.7, d: 1.0 }, { navn: 'Ganymedes', x: 231.3, y: 41.1, d: 1.68 }] },
  },
];

// Tjekker et svar: valg er { navn: nummeret på prikken eller 'jupiter' } for alle fire måner. Giver { rigtigt }, eller hvad
// der mangler: { tom: true } (en prik uden måne) eller { vedJupiter: [navne] } (måner, der ikke var dér den nat). Snorene
// og reglen om, at hver prik skal have en måne, giver kun ét svar (testen prøver alle)
export function tjekNat(nat, valg) {
  if (nat.prikker.some((_, i) => !Object.values(valg).includes(i))) return { rigtigt: false, tom: true };
  const skjult = nat.skjult ?? [];
  const vedJupiter = NAVNE.filter((n) => valg[n] === 'jupiter' && !skjult.includes(n));
  const rigtigt = NAVNE.every((n) => (valg[n] === 'jupiter' ? skjult.includes(n) : nat.prikker[valg[n]]?.facit.includes(n)));
  return { rigtigt, vedJupiter };
}

export const GÅDE = {
  forord: {
    sted: 'Padova, marts 1610',
    // Navnene er Simon Marius' (Mundus Iovialis, 1614). I bogen fra 1610 kalder Galilei dem stjerner og planeter
    tekst: 'Galilei kaldte de fire bare stjerner. Navnene Io, Europa, Ganymedes og Callisto kom først fire år senere. Men vi kan finde ud af, hvem der var hvem, for hver måne har sin snor: Den kommer aldrig længere væk fra Jupiter end sin bane. Io har den korteste snor, Callisto den længste.',
    lille: 'Kan du sætte navn på prikkerne?',
    knap: 'Prøv gåden',
  },
  navne: { Io: 'Ios', Europa: 'Europas', Ganymedes: 'Ganymedes\'', Callisto: 'Callistos' }, // ejefald
  alt: 'Himlen ved Jupiter, som den så ud den nat: Jupiter i midten og månerne som små lyse prikker på en linje. Øst er til venstre.',
  tegning: (dag) => `Galileis egen tegning, ${dag}. januar 1610`,
  tegningAlt: (dag) => `Udsnit af siden i Galileis bog: tegningen fra ${dag}. januar 1610 med Jupiter som en ring, stjernerne som små stjernetegn og Ori. og Occ. ved enderne.`,
  målt: 'Samme nat, regnet ud i dag',
  øst: 'øst',
  vest: 'vest',
  nat: (nr) => `Nat ${nr} af 3`,
  linjer: {
    15: 'Træk hver måne hen på en prik. Hver prik skal have mindst én måne.',
    7: 'Den første nat så Galilei kun tre prikker. Hvem er hvem?',
    10: 'Den 10. januar var der kun to prikker. Hvor er de fire måner?',
  },
  kort: (ejer) => `${ejer} snor er for kort. Den kan ikke nå derud.`,
  // Kan Io ikke nå nogen af prikkerne (10. januar), siger linjen det anden gang, så man ikke går i stå
  jupiter: (navn) => `${navn} kan ikke nå nogen af prikkerne. Læg den på Jupiter selv.`,
  tom: 'Der er en prik uden måne. Hver prik skal have mindst én.',
  vedJupiter: (navn) => `${navn} var ikke ved Jupiter den nat. Er der plads til to i én prik?`,
  tryk: (navn) => `Tryk på den prik, ${navn} skal sidde på.`,
  løst: {
    15: 'Den yderste kan kun være Callisto. Så kan den næste kun være Ganymedes, og så videre.',
    7: 'To måner i én prik! Derfor så Galilei kun tre den første nat.',
    10: 'Io stod helt tæt ved Jupiter, og Europa og Ganymedes delte en prik.',
  },
  // Slutningen: månerne går videre på deres baner (Horizons til 15. januar, derefter cirkler)
  fri: 'Nu ser du banerne lidt fra oven. Hver snor når lige ud til sin månes bane.',
  næste: 'Næste nat',
  slip: 'Slip dem løs',
  prik: (nr, retning) => `Prik ${nr} mod ${retning}`,
  // "op til fire": NASA (science.nasa.gov, Night Sky Network, oktober 2024) skriver, at de ses i "modest binoculars"
  iDag: {
    titel: 'Kan man se det i dag?',
    tekst: 'Ja. Med en almindelig håndkikkert, holdt helt stille, kan du se op til fire små prikker ved Jupiter. Kig flere aftener i træk, og se dem skifte plads.',
  },
  videre: 'Se nætterne i bogen fra 1610',
  løstFør: 'du har løst den før ✓',
  igen: 'Prøv igen',
};

// ---------- Bogen fra 1610 (G3, drejebogen afsnit 7) ----------
// Sidereus Nuncius (Venedig 1610), Smithsonian Libraries' eksemplar (CC0, KILDER.md, lavet med lav_bogsider.py galilei).
// felter er stedets firkanter i % af billedet [venstre, top, bredde, højde], målt med blækket i rækker. Latinen er læst på
// siderne: det lange s er s, forkortelserne er skrevet ud, og bogens egne trykfejl er med. Oversættelsen er vores egen,
// holdt op mod E.S. Carlos' engelske (London 1880, archive.org) sætning for sætning 21. december 2026 og rettet 22. december
// efter et tjek af to andre AI'er (docs/fakta-videnskabsfolk/galilei-tekster.md afsnit 1). Timerne forklares ét sted: stedet
// "stjerner" på blad 17 forside. "Verdens midte" (blad 28) er Solen: tilegnelsen, blad 3 forside (n8).
export const BOGEN = {
  titel: 'Bogen fra 1610',
  intro: 'Sidereus Nuncius (Stjernebudbringeren) blev trykt i Venedig den 13. marts 1610, kun 11 dage efter den sidste nat i bogen. Den er skrevet på latin. Her er de nætter, du har set, og hans slutning.',
  næste: 'Næste side',
  sidst: 'Men hvad betød det?',
  vælg: 'Tryk på et sted, der lyser. Så kommer latinen fra 1610 og vores oversættelse.',
  stedLatin: 'Latin',
  stedDansk: 'På dansk',
  sprog: 'la',
  sider: [
    {
      id: 's17f', fane: '7. januar', fil: 'billeder/biblioteket/galilei-s17f.webp', b: 1000, h: 1648,
      alt: 'Blad 17 forside: en side latin i små, brunsorte bogstaver og nederst tegningen med Ori., to stjerner, Jupiter som en ring, én stjerne og Occ.',
      om: 'Den første nat. Galilei tegnede, hvad han så: Jupiter som en ring og stjernerne som små tegn.',
      steder: [
        {
          id: 'stjerner', navn: 'Tre små stjerner', felter: [[11.6, 49.5, 81, 2.2], [7.1, 52, 85.4, 2.2], [86.4, 62.2, 6, 2.2], [7.3, 64.8, 85, 2.2], [7.2, 67.3, 29, 2.2], [7.4, 87.2, 82.6, 6]],
          latin: 'Die itaque septima Ianuarii instantis anni millesimi sexcentesimi decimi, hora sequentis noctis prima, … tres illi adstare stellulas, exiguas quidem, veruntamen clarissimas, cognovi',
          dansk: 'Den 7. januar i dette år 1610, i nattens første time, … så jeg, at der stod tre små stjerner ved den, ganske små, men meget klare. (De talte timerne fra solnedgang, så første time var tidligt på aftenen.) Nederst har han tegnet dem: Ori. er øst, Occ. er vest, og ringen er Jupiter.',
        },
        {
          id: 'linjen', navn: 'En lige linje', felter: [[38, 67.3, 54.3, 2.2], [7.3, 69.9, 85, 2.2], [7.4, 72.4, 85, 2.2], [7.3, 75, 85, 2.2], [7.2, 77.5, 6, 2.2]],
          latin: 'quae licet e numero inerrantium a me crederentur, non nullam tamen intulerunt admirationem, eo quod secundum exactam lineam rectam, atque Eclypticae pararellam dispositae videbantur',
          dansk: 'Jeg troede, de hørte til fiksstjernerne, men de undrede mig alligevel, fordi de så ud til at stå på en helt lige linje, parallelt med ekliptika. (Fiksstjerner: de almindelige stjerner, der ikke flytter sig. Ekliptika: linjen på himlen, som Solen og planeterne følger.)',
        },
      ],
    },
    {
      id: 's17b', fane: '8.-10. januar', fil: 'billeder/biblioteket/galilei-s17b.webp', b: 1000, h: 1648,
      alt: 'Blad 17 bagside: latin med to tegninger: 8. januar med Jupiter og tre stjerner mod vest, og 10. januar med to stjerner mod øst og Jupiter.',
      om: 'Næste nat stod alle tre på den anden side, og Galilei troede, at Jupiter havde flyttet sig. Så kom skyerne, og den 10. var der kun to.',
      steder: [
        {
          id: 'opstilling', navn: 'På den anden side', felter: [[30, 24.4, 63.8, 2.2], [7.7, 27, 76.3, 2.2], [11.4, 42.4, 79, 4.4]],
          latin: 'longe aliam constitutionem reperi; erant enim tres Stellulae occidentales omnes a Iove',
          dansk: '… fandt jeg en helt anden opstilling: Alle tre små stjerner stod vest for Jupiter.',
        },
        {
          id: 'skyer', navn: 'Skyer', felter: [[50.4, 62.9, 43.6, 2.2], [7.9, 65.4, 86, 2.2], [7.9, 68, 81.3, 2.2]],
          latin: 'maximo cum desiderio sequentem expectavi noctem; verum a spe frustratus fui, nubibus enim undiquaque obductum fuit caelum',
          dansk: 'Jeg ventede på den næste nat med den største længsel. Men mit håb blev skuffet, for himlen var dækket af skyer overalt.',
        },
      ],
    },
    {
      id: 's18f', fane: '11. januar', fil: 'billeder/biblioteket/galilei-s18f.webp', b: 1000, h: 1648,
      alt: 'Blad 18 forside: latin og tegningen fra 11. januar med to stjerner mod øst, den yderste størst, og Jupiter.',
      om: 'Nu forstod han det: Det var stjernerne, der flyttede sig, ikke Jupiter. Endnu havde han kun set tre.',
      steder: [
        {
          id: 'stjernerne', navn: 'Det er stjernerne', felter: [[27, 21.5, 66.9, 2.2], [7.4, 24.1, 74.5, 2.2]],
          latin: 'apparentem commutationem non in Iove, sed in Stellis adnotatis repositam esse comperi',
          dansk: 'Jeg fandt ud af, at forandringen ikke lå i Jupiter, men i de stjerner, jeg havde lagt mærke til. Det er svaret på hans eget gæt fra den 8. januar.',
        },
        {
          id: 'venus', navn: 'Som Venus og Merkur', felter: [[82.9, 52, 10.3, 2.2], [6.8, 54.6, 85.8, 2.2], [7, 57.1, 85.9, 2.2], [7, 59.7, 68, 2.2], [10.8, 38, 79, 4.4]],
          latin: 'Statutum ideo, omnique procul dubio a me decretum fuit, tres in coelis adesse Stellas vagantes circa Iovem, instar Veneris, atque Mercurii circa Solem',
          dansk: 'Derfor slog jeg fast, uden nogen tvivl, at der på himlen er tre stjerner, der vandrer rundt om Jupiter, ligesom Venus og Merkur om Solen.',
        },
      ],
    },
    {
      id: 's18b', fane: '13. januar', fil: 'billeder/biblioteket/galilei-s18b.webp', b: 1000, h: 1648,
      alt: 'Blad 18 bagside: latin og tre tegninger: 12. januar, 13. januar med én stjerne mod øst og tre mod vest, og 15. januar med alle fire mod vest.',
      om: 'Den 13. så han fire for første gang. Bogen fortsætter nat for nat til den 2. marts.',
      steder: [{
        id: 'fire', navn: 'For første gang fire', felter: [[11.4, 36.6, 81.7, 2.2], [6.8, 39.1, 26, 2.2], [11, 47.4, 78.6, 4.4]],
        latin: 'Die decimatertia primum a me quatuor conspectae fuerunt Stellulae',
        dansk: 'Den 13. så jeg for første gang fire små stjerner.',
      }],
    },
    {
      id: 's28f', fane: 'Slutningen', fil: 'billeder/biblioteket/galilei-s28f.webp', b: 1000, h: 1648,
      alt: 'Blad 28 forside: en tæt side latin uden tegninger. Nogle linjer nævner det kopernikanske system.',
      om: 'På bogens sidste blad bruger han månerne som et argument for Kopernikus, der 67 år før havde skrevet, at Jorden går rundt om Solen. Kan Jupiter have fire måner med rundt om Solen, kan Jorden også have Månen med.',
      steder: [{
        id: 'kopernikus', navn: 'Ligesom Månen om Jorden', felter: [[87, 86.4, 7.6, 2.1], [6.4, 89, 88.6, 2.1], [6.5, 91.6, 88, 2.1], [6.6, 94.1, 88, 2.1]],
        latin: 'nunc enim nedum Planetam unum circa alium convertibilem habemus, dum ambo magnum circa Solem perlustrant orbem; verum quatuor circa Iovem instar Lunae circa Tellurem, sensus nobis vagantes offert Stellas, dum omnes simul cum Iove 12. annorum spacio magnum circa Solem permeant orbem',
        dansk: 'For nu har vi ikke bare én planet, der går rundt om en anden, mens begge går den store bane om Solen: Vores øjne viser os fire stjerner, der vandrer om Jupiter, ligesom Månen om Jorden, mens de alle sammen med Jupiter går den store bane om Solen på 12 år. (Sætningen slutter øverst på bogens næste side.)',
      }],
    },
  ],
  linjer: {
    titel: 'Linje for linje',
    linje: 'Hele teksten på latin og dansk, sætning for sætning.',
    note: 'Oversættelsen fra latin er vores egen. Vi har holdt den op mod en engelsk oversættelse fra 1880 (E.S. Carlos). Det lange s (ſ) er skrevet som s, og forkortelserne er skrevet ud. Trykfejl og gamle stavemåder står som i bogen: pararellam, apparabant, sollicicus, exitare, caepit, utra quae, proxim og auriuntur. Senere udgaver retter "exitare tamen caepit" til "haesitare tamen coepi" ("men jeg begyndte at tvivle").',
    rækker: [
      { side: 's17f', linjer: 'Linje 1-2', latin: 'De Luna, de inerrantibus Stellis, ac de Galaxya, quae hactenus observata sunt breviter enarravimus.', dansk: 'Vi har nu kort fortalt, hvad der indtil videre er set om Månen, fiksstjernerne og Mælkevejen.' },
      { side: 's17f', linjer: 'Linje 3-13', latin: 'Superest ut, quod maximum in praesenti negotio existimandum videtur, quatuor PLANETAS a primo mundi exordio ad nostra usque tempora nunquam conspectos, occasionem reperiendi, atque observandi, nec non ipsorum loca, atque per duos proxime menses observationes circa eorundem lationes, ac mutationes habitas, aperiamus, ac promulgemus: astronomos omnes convocantes, ut ad illorum periodos inquirendas, atque definiendas se conferant, quod nobis in hanc usque diem ob temporis angustiam assequi minime licuit.', dansk: 'Tilbage er det, der må regnes for det største i dette arbejde: at fortælle om fire planeter, som ingen har set fra verdens begyndelse til vores egen tid, hvordan de blev fundet og iagttaget, hvor de stod, og hvordan de har flyttet sig de seneste to måneder. Og vi kalder alle astronomer til at finde deres omløbstider, for det har vi ikke kunnet nå endnu.' },
      { side: 's17f', linjer: 'Linje 13-16', latin: 'Illos tamen iterum monitos facimus, ne ad talem inspectionem incassum accedant, Perspicillo exactissimo opus esse, & quale in principio sermonis huius, descripsimus.', dansk: 'Men vi advarer dem igen, så de ikke prøver forgæves: Der skal en meget nøjagtig kikkert til, som den, vi beskrev i begyndelsen.' },
      { side: 's17f', linjer: 'Linje 17-24', latin: 'Die itaque septima Ianuarii instantis anni millesimi sexcentesimi decimi, hora sequentis noctis prima, cum caelestia sydera per Perspicillum spectarem, Iuppiter se se obviam fecit, cumque admodum excellens mihi parassem instrumentum, (quod antea ob alterius Organi debilitatem minime contigerat) tres illi adstare stellulas, exiguas quidem, veruntamen clarissimas, cognovi;', dansk: 'Den 7. januar i dette år 1610, i nattens første time, mens jeg så på himlens stjerner gennem kikkerten, viste Jupiter sig. Og da jeg havde gjort et virkelig godt instrument klar, så jeg (hvad der ikke var sket før, fordi det andet instrument var for svagt), at der stod tre små stjerner ved den, ganske små, men meget klare.' },
      { side: 's17f', linjer: 'Linje 24-29', latin: 'quae licet e numero inerrantium a me crederentur, non nullam tamen intulerunt admirationem, eo quod secundum exactam lineam rectam, atque Eclypticae pararellam dispositae videbantur: ac caeteris magnitudine paribus splendidiores: eratque illarum inter se & ad Iovem talis constitutio.', dansk: 'Jeg troede, de hørte til fiksstjernerne, men de undrede mig alligevel, fordi de så ud til at stå på en helt lige linje, parallelt med ekliptika, og fordi de var klarere end andre stjerner af samme størrelse. Sådan stod de i forhold til hinanden og Jupiter:' },
      { side: 's17b', linjer: 'Linje 1-3', latin: 'ex parte scilicet Orientali duae aderant Stellae, una vero Occasum versus. Orientalior atque Occidentalis, reliqua paulo maiores apparabant,', dansk: 'To stjerner stod mod øst og én mod vest. Den østligste og den vestlige så lidt større ud end den tredje.' },
      { side: 's17b', linjer: 'Linje 3-5', latin: 'de distantia inter ipsas & Iovem minime sollicicus fui; fixae enim uti diximus primo creditae fuerunt;', dansk: 'Afstanden mellem dem og Jupiter tænkte jeg slet ikke på, for som sagt troede jeg først, at de var fiksstjerner.' },
      { side: 's17b', linjer: 'Linje 5-11', latin: 'cum autem die octava, nescio quo Fato ductus, ad inspectionem eandem reversus essem, longe aliam constitutionem reperi; erant enim tres Stellulae occidentales omnes a Iove, atque inter se quam superiori nocte viciniores, paribusque interstitiis mutuo disseparatae, veluti apposita praesefert delineatio.', dansk: 'Men da jeg den 8., ført af jeg ved ikke hvilken skæbne, så samme sted hen igen, fandt jeg en helt anden opstilling: Alle tre små stjerner stod vest for Jupiter, tættere på hinanden end natten før og med lige store mellemrum, som tegningen viser.' },
      { side: 's17b', linjer: 'Linje 11-16', latin: 'Hic licet ad mutuam Stellarum appropinquationem minime cogitationem appulissem, exitare tamen caepit, quonam pacto Iuppiter ab omnibus praedictis fixis posset orientalior reperiri, cum a binis ex illis pridie occidentalis fuisset:', dansk: 'Jeg tænkte slet ikke på, at stjernerne var kommet tættere på hinanden. Men jeg begyndte at undre mig over, hvordan Jupiter kunne stå øst for dem alle, når den dagen før havde stået vest for to af dem.' },
      { side: 's17b', linjer: 'Linje 16-19', latin: 'ac proinde veritus sum ne forte, secus a computo astronomico, directus foret, ac propterea motu proprio Stellas illas antevertisset:', dansk: 'Og derfor frygtede jeg, at Jupiter måske, modsat astronomernes beregninger, gik fremad (mod øst) og selv var kommet forbi stjernerne.' },
      { side: 's17b', linjer: 'Linje 19-21', latin: 'quapropter maximo cum desiderio sequentem expectavi noctem; verum a spe frustratus fui, nubibus enim undiquaque obductum fuit caelum.', dansk: 'Jeg ventede derfor på den næste nat med den største længsel. Men mit håb blev skuffet, for himlen var dækket af skyer overalt.' },
      { side: 's17b', linjer: 'Linje 22-24', latin: 'At die decima apparuerunt Stellae in eiusmodi ad Iovem positu: duae enim tantum, & orientales ambae aderant, tertia, ut opinatus fui, sub Iove latitante.', dansk: 'Men den 10. stod stjernerne sådan ved Jupiter: Der var kun to, begge mod øst. Den tredje gemte sig bag Jupiter, tænkte jeg.' },
      { side: 's17b', linjer: 'Linje 25-26', latin: 'Erant pariter veluti antea in eadem recta cum Iove, ac iuxta Zodiaci longitudinem adamussim locatae.', dansk: 'De stod som før på samme lige linje som Jupiter, helt præcist langs Dyrekredsen (stjernebillederne, som Solen og planeterne går igennem).' },
      { side: 's17b', linjer: 'Linje 26-27', latin: 'Haec cum vidissem, cumque mutationes consimiles in Iove', dansk: 'Da jeg havde set det, og da jeg forstod, at den slags forandringer … (sætningen fortsætter på næste side)' },
      { side: 's18f', linjer: 'Linje 1-9', latin: 'nulla ratione reponi posse intelligerem, atque insuper spectatas Stellas semper easdem fuisse cognoscerem, (nullae enim aliae, aut praecedentes, aut consequentes intra magnum intervallum iuxta longitudinem Zodiaci aderant) iam ambiguitatem in admirationem permutans, apparentem commutationem non in Iove, sed in Stellis adnotatis repositam esse comperi; ac proinde oculate, & scrupulose magis deinceps observandum fore sum ratus.', dansk: '… på ingen måde kunne komme fra Jupiter, og da jeg så, at det hele tiden var de samme stjerner (der var ingen andre stjerner i nærheden, hverken foran eller bagved langs Dyrekredsen), blev min tvivl til undren. Jeg fandt ud af, at forandringen ikke lå i Jupiter, men i de stjerner, jeg havde lagt mærke til. Derfor måtte jeg fra nu af se endnu nøjere efter.' },
      { side: 's18f', linjer: 'Linje 10-14', latin: 'Die itaque undecima eiuscemodi constitutionem vidi: Stellas scilicet tantum duas orientales; quarum media triplo distabat a Iove, quam ab orientaliori: eratque orientalior duplo fere maior reliqua, cum tamen antecedenti nocte aequales ferme apparuissent.', dansk: 'Den 11. så jeg denne opstilling: kun to stjerner mod øst. Den midterste stod tre gange så langt fra Jupiter som fra den østligste, og den østligste var næsten dobbelt så stor som den anden, selv om de natten før havde set næsten lige store ud.' },
      { side: 's18f', linjer: 'Linje 14-17', latin: 'Statutum ideo, omnique procul dubio a me decretum fuit, tres in coelis adesse Stellas vagantes circa Iovem, instar Veneris, atque Mercurii circa Solem:', dansk: 'Derfor slog jeg fast, uden nogen tvivl, at der på himlen er tre stjerner, der vandrer rundt om Jupiter, ligesom Venus og Merkur om Solen.' },
      { side: 's18f', linjer: 'Linje 17-20', latin: 'quod tandem luce meridiana clarius in aliis postmodum compluribus inspectionibus observatum est; ac non tantum tres, verum quatuor esse vaga Sydera circa Iovem suas circumvolutiones obeuntia;', dansk: 'Flere senere iagttagelser gjorde det til sidst klarere end dagslys. Og der er ikke kun tre, men fire vandrende stjerner, der går rundt om Jupiter.' },
      { side: 's18f', linjer: 'Linje 20-27', latin: 'quorum permutationes exactius consequenter observatas subsequens narratio ministrabit; interstitia quoque inter ipsa per Perspicillum, superius explicata ratione, dimetitus sum: horas insuper observationum, praesertim cum plures in eadem nocte habitae fuerunt apposui; adeo enim celeres horum Planetarum extant revolutiones, ut horarias quoque differentias plerunque liceat accipere.', dansk: 'Resten af beretningen viser, hvordan de skiftede plads, nu iagttaget mere nøjagtigt. Jeg har også målt afstandene mellem dem med kikkerten på den måde, jeg har forklaret. Og jeg har skrevet timerne ned, især når jeg så dem flere gange samme nat, for disse planeter går så hurtigt rundt, at man som regel kan se forskel fra time til time.' },
      { side: 's18f', linjer: 'Linje 28-29', latin: 'Die igitur duodecima, hora sequentis noctis prima hac ratione disposita Sydera vidi. Erat orientalior', dansk: 'Den 12., i nattens første time, så jeg stjernerne stå sådan: Den østligste stjerne var … (sætningen fortsætter på næste side)' },
      { side: 's18b', linjer: 'Linje 1-3', latin: 'Stella occidentaliori maior, ambae tamen valde conspicuae, ac splendidae: utra quae distabat a Iove scrupulis primis duobus;', dansk: '… større end den vestligste, men begge var meget tydelige og klare. De stod hver to bueminutter fra Jupiter. (Et bueminut er et lille mål på himlen. Fuldmånen er ca. 30 bueminutter bred.)' },
      { side: 's18b', linjer: 'Linje 3-7', latin: 'tertia quoque Stellula apparere caepit hora tertia prius minime conspecta, quae ex parte orientali Iovem fere tangebat, eratque admodum exigua. Omnes fuerunt in eadem recta, & secundum Eclypticae longitudinem coordinatae.', dansk: 'I nattens tredje time dukkede også en tredje lille stjerne op, som slet ikke havde været at se før. Den rørte næsten Jupiter på østsiden og var meget lille. Alle stod på samme lige linje, langs ekliptika.' },
      { side: 's18b', linjer: 'Linje 8-12', latin: 'Die decimatertia primum a me quatuor conspectae fuerunt Stellulae in hac ad Iovem constitutione. Erant tres occidentales, & una orientalis; lineam proxime rectam constituebant; media enim occidentalium paululum a recta Septentrionem versus deflectebat.', dansk: 'Den 13. så jeg for første gang fire små stjerner. De stod sådan ved Jupiter: tre mod vest og én mod øst. De stod næsten på en lige linje, men den midterste af de vestlige stod lidt nord for linjen.' },
      { side: 's18b', linjer: 'Linje 12-17', latin: 'Aberat orientalior a Iove minuta duo: reliquarum, & Iovis intercapedines erant singulae unius tantum minuti. Stellae omnes eandem prae se ferebant magnitudinem; ac licet exiguam, lucidissimae tamen erant, ac fixis eiusdem magnitudinis longe splendidiores.', dansk: 'Den østlige stod to bueminutter fra Jupiter. Mellem de andre, og ind til Jupiter, var der kun ét bueminut hver gang. Alle stjernerne så lige store ud. De var små, men meget klare, og langt klarere end fiksstjerner af samme størrelse.' },
      { side: 's18b', linjer: 'Linje 18', latin: 'Die decimaquarta nubilosa fuit tempestas.', dansk: 'Den 14. var vejret skyet.' },
      { side: 's18b', linjer: 'Linje 19-22', latin: 'Die decimaquinta, hora noctis tertia in proxime depicta fuerunt habitudine quatuor Stellae ad Iovem; occidentales omnes: ac in eadem proxim recta linea dispositae; quae enim tertia a Iove numerabatur pau-', dansk: 'Den 15., i nattens tredje time, stod de fire stjerner ved Jupiter som på tegningen: alle mod vest og næsten på samme lige linje, for den tredje fra Jupiter … (sætningen fortsætter på næste side: stod lidt nord for linjen)' },
      { side: 's28f', linjer: 'Linje 1-4', latin: 'lationes apponere placuit, ut ex illis eorundem Planetarum progressus, tum secundum longitudinem, tum etiam secundum latitudinem, cum motibus, qui ex tabulis auriuntur ad unguem congruere quilibet intelligere possit.', dansk: '(Fra siden før: Jeg har taget disse sammenligninger med en fiksstjerne med,) så enhver kan se, at disse planeter flytter sig præcis, som tabellerne siger, både langs ekliptika og nord eller syd for den.' },
      { side: 's28f', linjer: 'Linje 5-8', latin: 'Hae sunt observationes quatuor Mediceorum Planetarum recens, ac primo a me repertorum, ex quibus quamvis illorum periodos numeris colligere nondum detur; licet saltem quaedam animadversione digna pronunciare.', dansk: 'Det er iagttagelserne af de fire mediceiske planeter, som jeg for nylig var den første til at finde. Deres omløbstider kan jeg endnu ikke regne ud, men noget kan jeg dog sige, som er værd at lægge mærke til.' },
      { side: 's28f', linjer: 'Linje 8-15', latin: 'Ac primo cum Iovem consimilibus interstitiis modo consequantur, modo praeeant, ab eoque tum versus ortum, tum in occasum angustissimis tantum divaricationibus elongentur, eundemque retrogradum pariter, atque directum concomitentur, quin circa illum suas conficiant conversiones, interea dum circa mundi centrum omnes una duodecennales periodos absolvunt, nemini dubium esse potest.', dansk: 'For det første: De står snart bag Jupiter, snart foran, med samme slags mellemrum. De går kun ganske lidt væk fra den mod øst og mod vest, og de følger den, både når den går baglæns og fremad. Derfor kan ingen være i tvivl om, at de går rundt om den, mens de alle sammen går en omgang på 12 år om verdens midte. (Forrest i bogen skriver han, at det er Solen.)' },
      { side: 's28f', linjer: 'Linje 15-18', latin: 'Convertuntur insuper in circulis inaequalibus, quod manifeste colligitur ex eo, quia in maioribus a Iove digressionibus nunquam binos Planetas iunctos videre licuit; cum tamen prope Iovem duo, tres, & interdum omnes simul constipati reperti sint.', dansk: 'De går i cirkler, der ikke er lige store. Det kan man se af, at jeg aldrig så to planeter sammen langt fra Jupiter, mens der tæt ved Jupiter stod to, tre og nogle gange alle klumpet sammen.' },
      { side: 's28f', linjer: 'Linje 18-24', latin: 'Deprehenditur insuper velociores esse conversiones Planetarum angustiores circa Iovem circulos describentium; propinquiores enim Iovi Stellae saepius spectantur orientales, cum pridie ex occasu apparuerint, & e contra: at Planeta maximum permeans orbem, accurate praeadnotatas reversiones perpendenti, restitutiones semimenstruas habere videtur.', dansk: 'Man opdager også, at de planeter, der går i de mindste cirkler om Jupiter, går hurtigst rundt: Stjernerne nærmest Jupiter ses ofte mod øst, når de dagen før stod mod vest, og omvendt. Men den planet, der går i den største bane, ser ud til at komme tilbage efter en halv måned.' },
      { side: 's28f', linjer: 'Linje 24-31', latin: 'Eximium praeterea praeclarumque habemus argumentum pro scrupulo ab illis demendo, qui in Sistemate Copernicano conversionem Planetarum circa Solem aequo animo ferentes, adeo perturbantur ab unius Lunae circa terram latione, interea dum ambo annuum orbem circa Solem absolvunt, ut hanc universi constitutionem tanquam impossibilem evertendam esse arbitrentur;', dansk: 'Vi har også et udmærket og klart argument, der kan fjerne tvivlen hos dem, der godt kan gå med til, at planeterne går rundt om Solen i Kopernikus\' system, men som bliver så forstyrret af, at Månen går rundt om Jorden, mens begge går en omgang om Solen på et år, at de mener, at den opbygning af universet må forkastes som umulig.' },
      { side: 's28f', linjer: 'Linje 31-34', latin: 'nunc enim nedum Planetam unum circa alium convertibilem habemus, dum ambo magnum circa Solem perlustrant orbem; verum quatuor circa Iovem instar Lunae circa Tellurem, sensus nobis vagantes offert Stellas, dum omnes simul cum Iove 12. annorum spacio magnum circa Solem permeant orbem.', dansk: 'For nu har vi ikke bare én planet, der går rundt om en anden, mens begge går den store bane om Solen: Vores øjne viser os fire stjerner, der vandrer om Jupiter, ligesom Månen om Jorden, mens de alle sammen med Jupiter går den store bane om Solen på 12 år. (Fra "vagantes" står det øverst på næste side.)' },
    ],
  },
};

// ---------- Om Galilei (bogens sidste opslag, G3, drejebogen afsnit 8) ----------
// Budgettet: titel, højst to tal, højst tre sætninger, højst fire spørgsmål. Derefter "Vil du vide mere?" og "Ærligt
// talt", lukkede. Kilderne står i docs/fakta-videnskabsfolk/galilei.md og galilei-tekster.md. Ærligt talt har også det,
// turen og gåden snyder med (listen øverst i js/bog/galilei.js og js/bog/galilei-gaade.js).
export const OM = {
  titel: 'Om Galilei',
  navn: 'Galileo Galilei (1564-1642)',
  tal: [
    { tal: '4 måner', tekst: 'så han for første gang samme nat, den 13. januar 1610' },
    { tal: '20-30 gange', tekst: 'så meget nærmere så tingene ud i hans kikkert' },
  ],
  // Dommen 22. juni 1633 efter Dialog om de to største verdenssystemer (1632). Over 100 måner: 101 hos NASA i marts 2026
  sætninger: 'Galilei mente, ligesom Kopernikus, at Jorden går rundt om Solen, og Jupiters måner var et af hans argumenter. Det kom til at koste ham dyrt: I 1633 dømte kirkens domstol ham, efter at han havde skrevet en bog om det, og han levede resten af livet i husarrest. I dag kender vi over 100 måner om Jupiter, men de fire store kaldes stadig de galileiske måner.',
  knap: {
    tekst: 'Se Jupiters måner gå rundt', gaa: 'solsystem:jupiter:maaner',
    linje: 'Træk opad i billedet, til du ser banerne helt fra kanten. Så står månerne på en linje, som i Galileis tegninger. Tryk ⏩, og se dem skifte side.',
  },
  hvorfor: [
    {
      // Blad 6 forside. Harriot tegnede Månen i juli 1609, men udgav det ikke
      spørgsmål: 'Opfandt Galilei kikkerten?',
      svar: 'Nej, og det skriver han selv i bogen: Han hørte et rygte om, at en nederlænder havde lavet en. Så byggede han sin egen og gjorde den meget bedre. Han var heller ikke den første, der kiggede på himlen med en, men han var den første, der udgav en bog om, hvad man ser.',
    },
    {
      // Datoen er omstridt: kun Marius selv har den (Zik m.fl. 2020 og Vanin 2022 imod, Pasachoff for), og Galilei svarede i
      // Il Saggiatore (1623). Marius, Mundus Iovialis 1614, efter et forslag fra Kepler. Tilegnelsen (blad 3-4): han havde undervist Cosimo
      spørgsmål: 'Hvem gav månerne navne?',
      svar: 'Galilei kaldte dem de mediceiske stjerner efter fyrsten i Firenze, Cosimo de\' Medici, som han havde undervist i matematik. Samme år fik han arbejde ved fyrstens hof. Navnene Io, Europa, Ganymedes og Callisto kom fra den tyske astronom Simon Marius i 1614. Marius skrev selv, at han så dem den 8. januar 1610, én nat efter Galilei. Galilei beskyldte ham for at have stjålet opdagelsen, og forskerne er stadig uenige.',
    },
    {
      spørgsmål: 'Sagde han "Og dog bevæger den sig"?',
      svar: 'Det ved ingen. Han skal have sagt det om Jorden efter dommen, men de første, der skrev om hans liv, nævner det ikke. Historien kendes først på tryk fra 1757, over 100 år efter hans død.',
    },
    {
      // Blad 6 bagside: to papirstykker (cirkler eller firkanter), det ene 20 gange så bredt
      spørgsmål: 'Hvordan ved man, hvor meget en kikkert forstørrer?',
      svar: 'Galilei skriver, hvordan man kan prøve det: Sæt to papirstykker på en væg, det ene 20 gange så bredt som det andet. Se på det lille gennem kikkerten med det ene øje og på det store med det andet. Ser de lige store ud, forstørrer kikkerten 20 gange.',
    },
  ],
  nørd: {
    titel: 'Vil du vide mere?',
    linje: 'Kikkerten, papirstrimlen og omløbstiderne.',
    punkter: [
      'Galileis første kikkert fik ting til at se 3 gange nærmere ud, og den, han brugte til bogen, "mere end tredive gange". I dag siger mange kilder ca. 20. Han skriver også "næsten tusind gange større", men det er fladen: 30 × 30 = 900.',
      'To af hans kikkerter står i Museo Galileo i Firenze (14 og 21 gange). Museet har også linsen fra den kikkert, han fandt månerne med. Den er 38 mm bred, revnet og sidder i en ramme af elfenben.',
      'Først ville han kalde månerne "Cosmica" efter Cosimo. I netop det eksemplar, du ser i "Bogen fra 1610", er der klistret en lille papirstrimmel med "MEDICEA" hen over ordet i overskriften på blad 5.',
      'Den 7. januar stod Io og Europa kun ca. 6 buesekunder fra hinanden (en tiendedel bueminut). Fuldmånen er ca. 30 bueminutter bred.',
      'Galilei skrev, at den yderste måne kommer tilbage efter ca. en halv måned, og at de inderste går hurtigst. I dag: Io 1,8 døgn, Europa 3,6, Ganymedes 7,2 og Callisto 16,7.',
      'Den sidste nat i bogen er den 2. marts 1610, brevet til Cosimo er fra den 12. marts, og bogen udkom den 13. marts.',
      { tekst: 'Samme år så Galilei Saturn som tre kugler, der næsten rørte hinanden. Hvad det var, fandt Christiaan Huygens ud af næsten 50 år senere.', gaa: 'opdagelser:huygens', knap: 'Læs Huygens\' bog' },
    ],
  },
  ærligt: {
    titel: 'Ærligt talt',
    linje: 'Det, vi har gjort enklere eller selv har fundet på.',
    punkter: [
      'Galileis tegninger er ikke målfaste. Prikkernes pladser i turen og gåden er regnet ud i dag (NASA\'s JPL Horizons), ikke målt af ham.',
      'Kikkerten i turen viser et rundt stykke himmel, der er 19 bueminutter bredt (9,5 til hver side). De kikkerter, vi har fra ham, viser kun ca. 15. Vi valgte 19, fordi han tegnede Callisto 9 bueminutter ude den første nat.',
      'Prikkerne er tegnet meget større end i virkeligheden. Månerne var kun 1-2 buesekunder brede, og Jupiter under ét bueminut. Jupiter er også tegnet lidt for stor, især på en lille skærm. I gådens lup er afstanden mellem de to måner rigtig.',
      'Sporene og ringene er regnet ud i dag. Galilei så kun prikkerne, og han skriver selv, at han endnu ikke kunne regne omløbstiderne ud. Efter den 15. januar går månerne i turen og gåden i helt runde cirkler. De rigtige baner er næsten runde.',
      'Snorene findes ikke. De viser, hvor langt månens bane når ud. Det er Jupiters tyngdekraft, der holder på månerne.',
      'Den 7. januar stod der ingen måne ved Jupiter. Det kunne Galilei ikke vide, men det kan vi regne ud, så gåden siger det.',
      'Tiden går meget hurtigere end i virkeligheden, og kikkerten viser Jupiter, som den ses i en lille kikkert, ikke præcis som i hans.',
      // Dialogen (1632), Opere bind VII, tredje dag: "accompagnato da quattro Lune"
      'I bogen fra 1610 kalder han dem stjerner og planeter, ikke måner. I en bog fra 1632 skriver han, at Jupiter har fire måner. Fortælleren siger måner hele vejen, for det er det, de er.',
      // Regnet ud (astropy) for Padova: Jupiter 38° oppe i øst kl. 17 UT, linjen ca. 40° på skrå. Noterne: Longhin m.fl. 2025, tillæg D
      'Linjen med stjernerne stod på skrå på himlen, for Jupiter stod i øst. I sine egne noter tegnede Galilei den på skrå de første nætter. I den trykte bog er den vandret, og sådan har vi også tegnet den.',
      'Vi ved ikke, hvorfor Callisto ikke kom med på hans tegning den 8. januar. Den stod langt ude, lidt længere end natten før. De tre stjerner den 8. var altså ikke helt de samme tre som den 7., men det vidste Galilei ikke.',
      'Han tog også fejl: Månerne så nogle gange mere end dobbelt så store ud, og det forklarede han med en tæt luft om Jupiter. Den forklaring holder ikke.',
      'Månerne viste ikke, at Jorden går om Solen. De viste, at ikke alt går om Jorden. Galilei brugte det selv som et argument.',
      'Fortælleren er vores, og oversættelsen fra latin er vores egen. To andre AI\'er har tjekket den, men ingen, der er uddannet i latin, har læst den.',
      'Portrættet er malet 25 år efter opdagelsen. Vi har lagt det samme filter over som de andre, så alle personerne i bogreolen ligner hinanden.',
    ],
  },
};
