// Introturens musik og lyde: hvad der spilles hvornår. Motoren er js/introlyd.js, kilderne står i lyd/introtur/KILDER.md, og filerne
// laves af lyd/introtur/lav_filer.py (tallene nul og dB skriver den selv ud).

export const MAPPE = 'lyd/introtur/';
export const GAB = 1.2; // sekunder: så lang ventetid mellem to scener er musikken klippet efter

// Musikken: { fil, ved: [scene, sekund i scenen], fra, ind }. Stykket begynder ved det sted i turen ('slut' er slutkortet), fra sekunder
// inde i filen, og toner ind over ind sekunder, mens det forrige toner ud.
// Chokket ligger 3,92 s inde i musik-chok og skal falde på supernovaens bum. musik-lys er den samme optagelse lige før, så de to går ud i ét.
export const MUSIK = {
  hel: [
    { fil: 'musik-lys', ved: ['flammen', 0], fra: 0, ind: 1.5 }, // Tjajkovskij, Symfoni nr. 6
    { fil: 'musik-chok', ved: ['supernova', 0.08], fra: 0, ind: 0.3 },
    { fil: 'musik-steppe', ved: ['supernova', 12.8], fra: 0, ind: 2.6 }, // Borodin, I Centralasiens stepper
    { fil: 'musik-morgen', ved: ['stregkoden', 6.5], fra: 0, ind: 1.6 }, // Grieg, Morgenstemning (toppen er 50 s inde, ved "Du er lavet af stjerner"). Steppens melodi slutter 66 s inde
    { fil: 'musik-slut', ved: ['slut', 9.8], fra: 0, ind: 1.4 },
  ],
  // Den korte tur: de samme steder i musikken falder på dens chok og dens solopgang. Steppens lange tone (17-26 s) ligger under det sorte hul
  kort: [
    { fil: 'musik-lys', ved: ['flammen', 0], fra: 22.1, ind: 1.5 },
    { fil: 'musik-chok', ved: ['supernova', 0.08], fra: 1.6, ind: 0.3 },
    { fil: 'musik-steppe', ved: ['supernova', 6.9], fra: 17.3, ind: 2.2 },
    { fil: 'musik-morgen', ved: ['sorthul', 6.3], fra: 36, ind: 1.2 },
    { fil: 'musik-slut', ved: ['slut', 13.8], fra: 0, ind: 1.4 },
  ],
};
// Så langt foran (sekunder) må musikken være, når en scene begynder, fordi ventetiden var lang. Ellers toner den over til det rigtige sted.
export const FORAN = { solopgang: 1.5, andre: 8 };

// Sammenstødet i Stjernen (brugerens valg 25. december 2026: Glasset): SKIFT DET HER. Filerne er stoed-<navn>-1.mp3 (de to første kerner) og stoed-<navn>-2.mp3 (carbon)
export const SAMMENSTØD = 'glasset';
const STØD = {
  glasset: [{ nul: 0.700, dB: -13.6 }, { nul: 1.600, dB: -6.2 }],
};

// Lydene i hver scene: { fil, t, nul, dB, ned?, tilbage? }. t er sekunder i scenen eller navnet på et af scenens egne tal ('bum'). Slaget ligger
// nul sekunder inde i filen og falder på t. dB er styrken af filen, som den er. Musikken går ned dB ned ved slaget og kommer igen over tilbage s.
export const LYDE = {
  flammen: [{ fil: 'lyd-flammen', t: 'tændes', nul: 0, dB: -6.6 }],
  stjernen: [
    { fil: `stoed-${SAMMENSTØD}-1`, t: 'møde', ...STØD[SAMMENSTØD][0] },
    { fil: `stoed-${SAMMENSTØD}-2`, t: 'carbon', ned: 1.5, ...STØD[SAMMENSTØD][1] },
  ],
  supernova: [{ fil: 'lyd-supernova', t: 'bum', nul: 3.2, dB: -0.1, ned: 5, tilbage: 2.2 }],
  sorthul: [{ fil: 'lyd-sorthul', t: 0, nul: 0, dB: -16.6 }],
  nystjerne: [{ fil: 'lyd-nystjerne', t: 7.4, nul: 1.2, dB: -8.6 }],
  enceladus: [{ fil: 'lyd-enceladus', t: 0, nul: 0, dB: -13.6 }],
  boegerne: [{ fil: 'lyd-boegerne', t: 6.6, nul: 0, dB: -10.6 }],
};
