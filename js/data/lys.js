// Lys og farver (#lys, docs/plan-lys.md): lyskilderne, deres stregkoder og laboratoriets tekster. Uden Three.js, så det kan
// testes i Node. Farverne kommer alle fra lysFarve(nm) i js/data/lysfarve.js.
// Linjerne er fra NIST ASD (docs/fakta-strom-og-lys.md afsnit 7 og docs/drejebog-lys.md afsnit 8), i luft:
// - Natrium 588,995 og 589,592 nm (tegnes som én streg i midten, 589,3).
// - Lithium 670,78 (stærk) og 610,36 (svagere). Kalium 766,5 og 769,9 (tegnes som én, 768) og 404,4 og 404,7 (svag, 404,5).
// - Hydrogen 656,28, 486,14, 434,05 og 410,17.
// styrke er presset sammen (0-1), så de svage også kan ses. Helt svage linjer er udeladt ("Ærligt talt" siger det).
import { lysFarve } from './lysfarve.js';

export const SKALA = [380, 780]; // nm: væggens jævne skala, violet til venstre og rødt til højre
export const påSkala = (nm) => (nm - SKALA[0]) / (SKALA[1] - SKALA[0]); // 0-1

export const SALTE = ['natrium', 'lithium', 'kalium'];
export const STREGKODER = {
  natrium: { navn: 'Natrium', linjer: [[589.3, 1]] },
  lithium: { navn: 'Lithium', linjer: [[670.8, 1], [610.4, 0.45]] },
  kalium: { navn: 'Kalium', linjer: [[768, 0.5], [404.5, 0.4]] },
  hydrogen: { navn: 'Hydrogen', linjer: [[656.3, 1], [486.1, 0.75], [434.0, 0.5], [410.2, 0.35]] },
};
// Solens kant under formørkelsen 18. august 1868 (trin 4): hydrogens fire lyse linjer og heliums gule ved 587,56 nm (He I, NIST).
// Den er 1,43 nm fra den nærmeste af natriums to. LUP er det stykke af skalaen, luppen viser (nm).
export const HELIUM_GUL = 587.56;
export const SOLKANT = [...STREGKODER.hydrogen.linjer, [HELIUM_GUL, 0.9]];
export const NATRIUM_TO = [588.995, 589.592];
export const LUP = [585.6, 591.4];
export const SOLSVAR = {
  hydrogen: 'Hydrogen: Alle fire streger passer ✓',
  natrium: 'Natrium: Tæt på den gule, men ikke samme sted',
  lithium: 'Lithium: Ingen af stregerne passer',
};
// Det, øjet ser, når farverne er blandet: flammens og rørets farve og strålen før prismet
export const FARVE = {
  natrium: lysFarve(589.3),
  lithium: lysFarve(670.8),
  kalium: [0.74, 0.5, 1], // svagt lilla: violet og dybrødt blandet
  hydrogen: [1, 0.45, 0.72], // lyserødt (Wikipedia "Gas-discharge lamp": "pink to magenta")
  lampe: [1, 0.94, 0.84],
};

// Højre panel i laboratoriet: det, der står foran sprækken
export const PANEL = {
  lampe: { titel: 'Lampen', tekst: 'En glødende tråd sender alle farver ud på én gang. Tilsammen ser de hvide ud, men prismet deler dem til et helt spektrum.', tal: ['Stregkode', 'ingen, alle farver'] },
  tom: { titel: 'Flammen uden salt', tekst: 'Gasflammen er svagt blå. Hold et salt ind i den, og se, hvilke farver grundstoffet sender ud.', tal: ['Stregkode', 'mangler et salt'] },
  natrium: { titel: 'Natrium', tekst: 'Næsten alt lyset fra natrium har den samme gule farve. Du kender natrium fra køkkensalt, og farven fra de gamle, gule gadelamper.', tal: ['Stregkode', '1 gul streg'] },
  lithium: { titel: 'Lithium', tekst: 'Lithium gør flammen dybrød. I stregkoden er der en stærk rød streg og en svagere orange. Du kender lithium fra batteriet i en telefon.', tal: ['Stregkode', '2 streger'] },
  kalium: { titel: 'Kalium', tekst: 'Kalium giver en svagt lilla flamme: en violet streg og en mørkerød blandet sammen. Den røde ligger lige ved kanten af det, øjet kan se.', tal: ['Stregkode', '2 svage streger'] },
  hydrogen: { titel: 'Hydrogen', tekst: 'Hydrogen er en gas. Den lyser lyserødt i et glasrør, når der går strøm igennem, som i et neonrør.', tal: ['Stregkode', '4 streger'] },
};

// Kortene i laboratoriet (højre panel). Kilder: docs/fakta-strom-og-lys.md afsnit 7 (Comte 1835 er vores oversættelse)
export const KORT = [
  {
    id: 'lysHvordan',
    spørgsmål: 'Hvordan fandt man ud af det?',
    svar: 'I 1859 begyndte kemikeren Robert Bunsen og fysikeren Gustav Kirchhoff at se på flammer gennem et prisme, ligesom du gør. De viste, at hvert grundstof har sine egne streger, og fandt to grundstoffer, ingen kendte: cæsium og rubidium. Kirchhoff fandt også natrium i Solen. Kun 24 år før havde filosoffen Auguste Comte skrevet, at man aldrig ville finde ud af, hvad stjernerne er lavet af.',
  },
  {
    id: 'lysHvorfor',
    spørgsmål: 'Hvorfor har hvert grundstof sine egne streger?',
    svar: 'Elektronerne i et atom kan kun have bestemte energier, som trin på en trappe. Falder en elektron et trin ned, sender atomet lys ud, og farven passer præcis til faldet. Trinene er forskellige fra grundstof til grundstof, så farverne er det også.',
    gaa: ['kvante:toner', 'Se trappen: Atomets toner ›'],
  },
];
