// Teksterne i bogen om Isaac Newton, stenen og Månen (docs/drejebog-newton.md, valgene i afsnit 16 er taget af orkestratoren
// 22. december 2026). Kilderne står i docs/fakta-videnskabsfolk/newton.md og i drejebogens afsnit 14. Uden DOM, så testene
// i Node kan læse dem.
//
// N1 (22. december 2026): forsiden. Kun de opslag, der er bygget, står i OPSLAG (E20 fund 6, stilguiden A9).

// Bjergets top på vignetten, målt i jordradier fra Jordens midte: alt for højt, også på kobberstikket fra
// 1728 (1,17), men vignetten er så lille, at buerne ellers forsvinder i Jordens kant
export const BJERG_TOP = 1.35;

// Stenens bane fra bjergets top til det sted på jorden, der er v grader rundt fra bjerget, som punkter (x, y) i jordradier
// fra Jordens midte (y er nedad som på skærmen). Banen er et stykke af en ellipse med Jordens midte i brændpunktet og
// toppen som det fjerneste punkt: r(θ) = top · (1 − e) / (1 − e · cos θ), hvor e er valgt, så r(v) = 1
export function kasteBue(v, top = BJERG_TOP, trin = 24) {
  const slut = v * Math.PI / 180, e = (top - 1) / (top - Math.cos(slut));
  return Array.from({ length: trin + 1 }, (_, i) => {
    const t = slut * i / trin, r = top * (1 - e) / (1 - e * Math.cos(t));
    return [r * Math.sin(t), -r * Math.cos(t)];
  });
}

export const FORSIDE = {
  // Bogens røde tråd (drejebogen afsnit 2): alle fem opslag svarer på dette spørgsmål
  spørgsmål: 'Hvorfor falder Månen ikke ned?',
  // Vignetten (drejebogen afsnit 3 og 4, bjergTegning i js/bog.js): Jorden med bjerget V, tre buer og Månen som en prik,
  // tegnet om efter figuren i "A Treatise of the System of the World" (London 1728). Månen er ikke med på Newtons figur,
  // og i det rigtige forhold ville den stå 60 jordradier væk. Teksten siger ikke, at den falder: Det er turens svar
  bjerg: {
    bjerg: 'V',
    måne: 'Månen',
    top: BJERG_TOP,
    buer: [38, 78, 135].map((v) => kasteBue(v)),
    tekst: 'Et højt bjerg på Jorden, tegnet efter en figur i en af Newtons bøger. Månen er i virkeligheden meget længere væk.',
    alt: 'En tegning i blæk: Jorden som en skraveret kugle med et højt bjerg på toppen, mærket V. Tre buer går fra bjerget ned til jorden, hver længere end den forrige. Til højre er Månen en lille prik.',
  },
  navn: 'Isaac Newton',
  // I vores kalender: født 4. januar 1643 (25. december 1642 efter den gamle engelske) og død 31. marts 1727
  liv: '1643-1727',
  portrætTekst: 'Malet af Godfrey Kneller i 1689. Newton var 46.',
  portrætAlt: 'Isaac Newton med langt, gråt hår og en åben, hvid krave. Han ser alvorligt til siden, tegnet som et gammelt kobberstik.',
  begynd: 'Begynd',
  // Introduktionen (drejebogen afsnit 4, fem sætninger). Rettet i N1: Drejebogen skrev, at Halley spurgte, "hvilken kraft der
  // styrer planeterne". Han spurgte om banen, når Solen trækker i planeten (De Moivres notat fra 1727, Newton Project
  // OTHE00034: "what he thought the Curve would be that would be described by the Planets supposing the force of
  // attraction towards the Sun ..."). Newton svarede en ellipse. Besøget var sandsynligvis i august, derfor kun "1684"
  intro: {
    sted: 'Cambridge, 1684',
    tekst: 'Isaac Newton er 41 år og professor i matematik. En dag får han besøg af astronomen Edmond Halley, der spørger, hvilken bane en planet får, når Solen trækker i den. Newton har svaret, og Halley får ham til at skrive en hel bog om det. Slipper du en sten, falder den lige ned. Men Månen bliver hængende deroppe, nat efter nat, så hvad er forskellen?',
  },
};

export const OPSLAG = [
  { id: 'forside', slags: 'forside' },
];
