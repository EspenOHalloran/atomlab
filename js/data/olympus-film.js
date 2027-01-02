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
// (op ad siden), målt i banerne. Det, der er lagt til, står i planen under "Målt og tilføjet" ved hvert klip.
export const ÆRLIGT = 'Bjergets form er målt af rumsonder. Men småstenene, klippelagene, farverne og disen har vi lagt til. Solen står op ca. 250 gange for hurtigt, og vi flyver op til ca. 6.500 km/t. Det kan ingen fugl.';
export const KILDE = 'Filmen er lavet af AtomLab i Blender ud fra målinger og fotos fra NASA/JPL-Caltech/MSSS (CTX), NASA/JPL-Caltech/UArizona (HiRISE), NASA/GSFC (MOLA) og NASA/JPL/USGS (Viking). CTX-fotokortet i åbningen: Robbins, Kirchoff og Hoover 2023.';
