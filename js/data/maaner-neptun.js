// Neptuns måne Triton (docs/fakta-solsystemet/del6-uranus-og-neptun.md, afsnit 7 og "Faktatjek Triton"). Uden Three.js.
// Bruges af js/solsystem/isgigant.js som maaner-uranus.js: afstand, r (km) og døgn (omløbstid) fra NSSDC, albedo: NSSDC's
// geometriske albedo, lys: kortets lysstyrke (0,53 gange albedoen delt med kortets gennemsnit, som lav_triton.py skriver
// ud), og start: vinklen i banen fra Solens retning ved månernes ur 0 (tegnet, ikke pladsen for i dag).
//
// Tritons bane er ikke i Neptuns ækvatorplan, og den går baglæns:
// - pol: IAU's nordpol for Triton (rektascension og deklination, IAU's arbejdsgruppe om kort 2015). Tritons ækvator og
//   bane ligger i samme plan, så polen giver også banens plan. Polen vandrer rundt på ca. 690 år (N7).
// - retning −1: Triton kredser med uret set fra sin nordpol. Neptun drejer mod uret, og de to poler hælder ca. 23° i
//   forhold til hinanden. Regnet med højrehåndsreglen er banens hældning derfor 180° − 23° = 157° (NSSDC: 157,3°).
// Med den pol står Solen 45,4° syd for Tritons ækvator i august 1989 og 28,7° syd i december 2026 (JPL Horizons, inden
// for 0,2°). Den halvdel, Voyager 2 fotograferede, har altså stadig sol.

const RAD = Math.PI / 180;

export const MÅNER = [
  {
    id: 'triton', navn: 'Triton', afstand: 354760, r: 1353.4, døgn: 5.876854, retning: -1, albedo: 0.72, lys: (0.53 * 0.72) / 0.504, start: 190, opdaget: 1846,
    kort: { stor: 'triton-4k.jpg', lille: 'triton-2k.jpg' }, tone: 'triton-tone.png',
    // Besøget: kameraet over længde 20° Ø og 40° S (Voyagers bedste billeder og gejserne), med Solen 42° (30-60°) længere mod øst
    besøg: { længde: 20, bredde: -40, sol: [30, 42, 60] },
    pol: (T) => {
      const N = (177.85 + 52.316 * T) * RAD;
      const ra = [32.35, 6.28, 2.08, 0.74, 0.28, 0.11, 0.07, 0.02, 0.01];
      const dec = [22.55, 2.1, 0.55, 0.16, 0.05, 0.02, 0.01];
      return {
        ra: 299.36 - ra.reduce((s, a, i) => s + a * Math.sin((i + 1) * N), 0),
        dec: 41.17 + dec.reduce((s, a, i) => s + a * Math.cos((i + 1) * N), 0),
      };
    },
  },
];
export const SMÅ = []; // de 15 andre kendte måner er ikke med
export const TONE_SKALA = 1.25; // farvekortet er delt med den (lav_triton.py)

// De to gejsere, som er bekræftet på Voyager 2's billeder fra august 1989 (Hofgartner m.fl. 2022, Icarus 375, efter Kirk
// m.fl. 1995): østlig længde og bredde i grader. Den mørke søjle steg ca. 8 km op, og skyen drev over 100 km væk.
// Mahilanis sky drev ca. 150 km mod vest (NASA, PIA14448). Hilis længde er den samme her (tegnet).
export const GEJSERE = [
  { navn: 'Mahilani', længde: 2, bredde: -49 },
  { navn: 'Hili', længde: 28, bredde: -57 },
];
export const GEJSER_HØJDE = 8; // km
export const GEJSER_SKY = 150; // km
