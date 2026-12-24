// Introturen (js/introtur.js) kører: Så holdes delenes egne ture, guider og beskeder væk, og intet bliver husket (ingen ✓,
// stjerner eller "set"), for turen er en film og ikke noget, man selv har gjort. Uden importer, så alle moduler kan bruge det.
let kører = false;
export const introKører = () => kører;
export const sætIntro = (til) => { kører = Boolean(til); };
