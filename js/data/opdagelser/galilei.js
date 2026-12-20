// Teksterne i bogen om Galileo Galilei og Jupiters måner (docs/drejebog-galilei.md, jeres svar 20. december 2026: "alle
// anbefalinger"). Kilderne står i docs/fakta-videnskabsfolk/galilei.md (Fable 15. november 2026 og Opus' noter) og i
// drejebogens afsnit 14. Uden DOM, så testene i Node kan læse dem.
//
// G1 (20. december 2026): forsiden. Kun de opslag, der er bygget, står i OPSLAG (E20 fund 6, stilguiden A9). Turen "Tre
// små stjerner" kommer i G2, gåden, bogen fra 1610 og "Om Galilei" i G3.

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
];
