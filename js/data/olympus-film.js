// Filmen over Olympus Mons (docs/plan-olympus-film.md): filerne, underteksterne og de korte tekster. Uden Three.js, så
// det kan testes i Node. Vises af js/solsystem/film.js, og knappen står ved stoppet Olympus Mons i js/kosmos/mars.js.

export const LÆNGDE = 45; // sekunder
// mb: filernes størrelse (1 MB = 1.000.000 byte), som den står på knappen. tests/olympus-film.mjs tjekker, at den passer.
export const FILER = {
  stor: { fil: 'film/olympus-film-1080p.mp4', mb: 34 }, // pc
  lille: { fil: 'film/olympus-film-720p.mp4', mb: 17 }, // touch (LAV_KVALITET)
};
export const TITEL = 'Morgen på Mars';
export const FILM_KNAP = (fil) => `▶ Se filmen (${LÆNGDE} sek., ${fil.mb} MB)`;

// Underteksterne: [fra, til, tekst] i sekunder. Klippene skifter ved 8, 17, 26 og 34 s (1 s overgang). Højst ca. 16 tegn
// pr. sekund, så en 13-årig kan nå at læse dem. Faktatjekket 26. december 2026 og 1.-2. januar 2027 (planen, "Udkast").
// Den sidste kommer først, når kameraet er ude over kanten, og hullet kan ses.
export const TEKSTER = [
  [2.2, 8.3, 'Solen er ved at stå op over Olympus Mons. Det blå øverst er en tynd dis af is, højt oppe i luften.'],
  [8.8, 17, 'Drøm, at du er en fugl. I virkeligheden kunne du ikke flyve her: Luften er ca. 100 gange tyndere end på Jorden.'],
  [17.6, 25.8, 'Olympus Mons ender i en skrænt. Her er den ca. 7 km høj.'],
  [26.3, 34.3, 'Skorpen på Mars flytter sig ikke som Jordens plader. Så lavaen kom op det samme sted igen og igen, og bjerget blev kæmpestort.'],
  [36.8, 44.2, 'Hullet er ikke lavet af et nedslag. Taget sank ned over et tømt kammer med smeltet sten, mindst seks gange.'],
];
export const tekstVed = (t) => TEKSTER.find(([fra, til]) => t >= fra && t < til)?.[2] ?? '';

// "Ærligt talt" ved filmen. Solen: 38 minutter vist på 9 s = ca. 250 gange. Farten: højst 1.794 m/s = ca. 6.500 km/t
// (op ad siden), målt i banerne. Lyden: js/solsystem/filmlyd.js. Det, der er lagt til, står i planen under "Målt og tilføjet" ved hvert klip.
export const ÆRLIGT = 'Bjergets form er målt af rumsonder. Men småstenene, klippelagene, farverne og disen har vi lagt til. Solen står op ca. 250 gange for hurtigt, og vi flyver op til ca. 6.500 km/t. Det kan ingen fugl. Lyden er lavet på en computer og er ikke optaget på Mars.';
export const KILDE = 'Filmen er lavet af AtomLab i Blender ud fra målinger og fotos fra NASA/JPL-Caltech/MSSS (CTX), NASA/JPL-Caltech/UArizona (HiRISE), NASA/GSFC (MOLA) og NASA/JPL/USGS (Viking). CTX-fotokortet i åbningen: Robbins, Kirchoff og Hoover 2023.';

// Lyden (js/solsystem/filmlyd.js): vindens styrke (0-1) ved et sekund i filmen. Mest, når kameraet går ud over kanten.
export const VIND = [[0, 0.25], [4, 0.35], [8, 0.4], [12, 0.5], [17, 0.5], [22, 0.75], [26, 0.6], [30, 0.8], [34, 0.45], [36.5, 0.4], [38.5, 1], [42, 0.75], [45, 0.5]];
// Tonerne: én rolig, dyb klang pr. klip, [fra, til, [Hz …]]. De lapper over hinanden, så skiftet er blødt som i billedet.
export const KLANGE = [
  [0, 9.5, [73.4, 110, 146.8]], // D, A, D
  [7.5, 18.5, [58.3, 116.5, 174.6]], // B, B, F
  [16.5, 27.5, [87.3, 130.8, 220]], // F, C, A
  [25.5, 35.5, [98, 146.8, 233.1]], // G, D, B
  [33.5, 45, [73.4, 110, 185]], // D, A, Fis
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
