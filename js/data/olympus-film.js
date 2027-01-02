// Filmen over Olympus Mons (docs/plan-olympus-film.md): filen, ordene, det lille kort, lyden og kortet efter filmen. Uden Three.js, så
// det kan testes i Node. Vises af js/solsystem/film.js, og knappen står ved stoppet Olympus Mons i js/kosmos/mars.js.

export const LÆNGDE = 67; // sekunder
// Én fil til alle (jeres ønske 2. januar 2027). mb: størrelsen (1 MB = 1.000.000 byte), som den står på knappen. tests/olympus-film.mjs tjekker, at den passer.
export const FILM = { fil: 'film/olympus-film-1080p.mp4', mb: 48 };
export const TITEL = 'Morgen på Mars';
export const FILM_KNAP = `▶ Se filmen (${LÆNGDE} sek., ${FILM.mb} MB)`;

// De korte ord nede til venstre: ca. 3 sekunder efter hvert klipskift, så filmen selv får pladsen. Klippene skifter ved 8, 18, 27,
// 36, 44 og 54 s (1 s overgang). hvor: kameraets plads på det lille kort (bredde, længde, og kompas, som det ser mod), ca. 2 sekunder
// inde i klippet, regnet ud af banerne i billeder/solsystem/olympus_film_*.py. I profilen ser vi hele bjerget, så dér er intet kort.
export const ORD = [
  { fra: 2.3, til: 5.5, navn: 'Olympus Mons', tekst: 'ved solopgang', hvor: [28.1, -132.5, 186] },
  { fra: 9, til: 12.2, navn: 'Olympus Mons', tekst: 'ca. 600 km bred' },
  { fra: 15.4, til: 18.2, navn: 'Helt fra siden', tekst: 'ca. 22 km høj' },
  { fra: 18.8, til: 22, navn: 'Sletten', tekst: 'foran skrænten', hvor: [23.445, -136.192, 196] },
  { fra: 27.8, til: 31, navn: 'Skrænten', tekst: 'ca. 7 km høj', hvor: [23.095, -136.36, 101] },
  { fra: 36.8, til: 40, navn: 'Siden', tekst: 'størknet lava', hvor: [19.98, -133.508, 170] },
  { fra: 44.8, til: 48, navn: 'Toppen', tekst: 'ved calderaens kant', hvor: [17.73, -133.386, 4] },
  { fra: 54.8, til: 58, navn: 'Olympus Mons', tekst: 'på vej op til 320 km', hvor: [17.3, -132.2, 315] },
];
// Navne ved ting i profilen: venstre kant og midten af teksten i procent af billedet, målt i klippets billeder (steder.json fra klippet)
export const MÆRKER = [
  { fra: 9.2, til: 11.5, navn: 'Danmark', tekst: 'i samme mål', x: 59, y: 39 },
  { fra: 9.2, til: 11.5, navn: 'Mount Everest', tekst: 'i samme mål', x: 49.6, y: 88 },
  { fra: 15.8, til: 18.2, navn: 'Mount Everest', tekst: '8,85 km over havet', x: 20.5, y: 71 },
];
const ved = (liste, t) => liste.filter((o) => t >= o.fra && t < o.til);
export const ordVed = (t) => ved(ORD, t)[0] ?? null;
export const mærkerVed = (t) => ved(MÆRKER, t);

// Det lille kort: en rund skive om midten af bjerget, set lige ovenfra med nord opad. Giver pladsen i procent af skiven (holdt inde på
// kanten, når kameraet er længere væk, som ved solopgangen)
export const KORT = { fil: 'olympus-minikort.jpg', midt: [18.4, -133.6], radius: 330 }; // km
export function påKortet([b, l]) {
  const km = 59.274; // km pr. grad på Mars
  let x = ((l - KORT.midt[1]) * km * Math.cos((b * Math.PI) / 180)) / KORT.radius, y = ((b - KORT.midt[0]) * km) / KORT.radius;
  const r = Math.hypot(x, y);
  if (r > 1) { x /= r; y /= r; }
  return { x: 50 + 50 * x, y: 50 - 50 * y };
}

// Forklaringerne på kortet efter filmen. Faktatjekket 26. december 2026 og 1.-2. januar 2027 (planen, "Udkast").
export const FORKLARING = [
  ['Solopgangen', 'Det blå øverst er en tynd dis af is, højt oppe i luften.'],
  ['Sletten', 'En fugl kunne ikke flyve her. Luften er ca. 100 gange tyndere end på Jorden.'],
  ['Siden', 'Skorpen på Mars flytter sig ikke som Jordens plader. Så lavaen kom op det samme sted igen og igen, og bjerget blev kæmpestort.'],
  ['Calderaen', 'Hullet i toppen er ikke lavet af et nedslag. Taget sank ned over et tømt kammer med smeltet sten, mindst seks gange.'],
];

// "Ærligt talt" ved filmen. Solen: 38 minutter vist på 9 s = ca. 250 gange. Farten: i slutningen højst 161.800 km/t og 103.000 i snit, målt i banen (olympus_film_slut.py).
// Lyden: js/solsystem/filmlyd.js. Det, der er lagt til, står i planen under "Målt og tilføjet" ved hvert klip.
export const ÆRLIGT = [
  'Bjergets form er målt af rumsonder. Men småstenene, klippelagene, farverne og disen har vi lagt til. Solen står op ca. 250 gange for hurtigt, og til sidst stiger vi med op til ca. 160.000 km/t. Det kan ingen fugl.',
  'Når vi ser bjerget fra siden, er højderne ikke gjort større. Men klodens krumning er rettet ud, og Mount Everests fod har vi selv lavet: I virkeligheden står det på et højt land.',
  'Lyden er lavet på en computer og er ikke optaget på Mars.',
];
export const KILDE = 'Filmen er lavet af AtomLab i Blender ud fra målinger og fotos fra NASA/JPL-Caltech/MSSS (CTX), NASA/JPL-Caltech/UArizona (HiRISE), NASA/GSFC (MOLA) og NASA/JPL/USGS (Viking). CTX-fotokortet af hele bjerget: Robbins, Kirchoff og Hoover 2023. Danmarks omrids: Natural Earth. Mount Everest: produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.';

// Lyden (js/solsystem/filmlyd.js): vindens styrke (0-1) ved et sekund i filmen. Mest, når kameraet går ud over kanten, og svagest i
// profilen og til sidst, hvor vi er over luften.
export const VIND = [[0, 0.25], [4, 0.35], [8, 0.35], [11, 0.25], [15, 0.28], [18, 0.4], [22, 0.5], [27, 0.5], [32, 0.75], [36, 0.6], [40, 0.8], [44, 0.45], [46.5, 0.4], [48.5, 1], [52, 0.75], [55, 0.55], [60, 0.35], [67, 0.2]];
// Tonerne: én rolig, dyb klang pr. klip, [fra, til, [Hz …]]. De lapper over hinanden, så skiftet er blødt som i billedet.
export const KLANGE = [
  [0, 9.5, [73.4, 110, 146.8]], // D, A, D
  [7.5, 19.5, [65.4, 98, 164.8]], // C, G, E (profilen)
  [17.5, 28.5, [58.3, 116.5, 174.6]], // B, B, F
  [26.5, 37.5, [87.3, 130.8, 220]], // F, C, A
  [35.5, 45.5, [98, 146.8, 233.1]], // G, D, B
  [43.5, 55.5, [82.4, 138.6, 220]], // E, Cis, A (peger hjem mod slutningen)
  [53.5, 67, [73.4, 110, 185]], // D, A, Fis
];
const KLANG_TON = 2.5; // sekunder: så længe er en klang om at komme og gå
// Klangens styrke (0-1) ved et sekund i filmen. Buen (sinus) gør, at lyden ikke dykker, hvor to klange skifter
export const klangVed = ([fra, til], t) => Math.sin((Math.PI / 2) * Math.max(0, Math.min(1, (t - fra) / KLANG_TON, (til - t) / KLANG_TON)));
// Tallet ved et sekund i en liste [[t, værdi] …] med rette linjer imellem
function kurveVed(liste, t) {
  const i = liste.findIndex(([x]) => x > t);
  if (i < 0) return liste.at(-1)[1];
  const [a, x] = liste[i - 1], [b, y] = liste[i];
  return x + ((y - x) * (t - a)) / (b - a);
}
// Vindens styrke med små pust oven i
export const vindVed = (t) => kurveVed(VIND, t) * (0.78 + 0.14 * Math.sin(t * 0.9 + 1) + 0.08 * Math.sin(t * 2.3));
