// Den dynamiske opløsning til lysbøjningen om det sorte hul (js/kosmos/linse.js). Uden Three.js, så den kan testes i Node (tests/sorthul.mjs).
// Den måler billeder i sekundet hvert sekund og skruer ned for opløsningen (×0,85) under 45 og op igen (×1,1, to sekunder i træk) over 56.
//
// På touch er reglerne som før. På pc er de rettet 24. december 2026 (målt med tests/vaerktoejer/sorthul-oploesning.mjs), for opløsningen
// faldt også, når grafikkortet fulgte med: Et hak ved introturens sceneskift gav 0,72 i flere sekunder, en skærm på 50 billeder/s kom aldrig
// op igen, og en på 30 (4K over et gammelt HDMI-kabel) endte på 0,4. Derfor gælder på pc:
// - De første RO ms, de første sekunder efter nye shadere (ro) og et ryk over RYK ms tæller ikke.
// - Den falder først efter to langsomme sekunder i træk.
// - Imens måles grafikkortets tid for linsen alene, hvis browseren kan det (vilHaveGpu, gpuMs). Bruger linsen under LINSE_ANDEL af tiden
//   mellem to billeder, er det ikke den, der er for tung, og så falder den ikke.
// - Hjælper det ikke (billederne kommer lige så langsomt efter to fald), er det skærmen, der er langsom: Opløsningen sættes op igen, og den
//   falder ikke mere ved den fart (skærmFart, til siden lukkes).
// - Op igen over 56 eller ved 92 % af skærmens egen takt.
export const FPS_NED = 45;
export const FPS_OP = 56;
export const RO = 3000;
const RYK = 1500;
const LINSE_ANDEL = 0.5;
let skærmFart = 0; // billeder/s, som skærmen selv sætter loftet ved (0 = ikke fundet)
export function glemSkærmFart() { skærmFart = 0; } // (til testene)

// start og mindst: den højeste og den laveste opløsning. touch: de gamle regler. meld(fra, til, hvorfor): kaldes ved hvert skift.
export function lavLinsefart({ start, mindst, touch, meld = () => {} }) {
  let skala = start;
  const m = { start: 0, sidst: -Infinity, billeder: 0, gode: 0, dårlige: 0, fra: 0, tider: [], fald: null };
  const sæt = (ny, hvorfor) => { meld(skala, ny, hvorfor); skala = ny; };
  return {
    skala: () => skala,
    vilHaveGpu: () => !touch && m.dårlige > 0,
    // Kaldes for hvert billede. nu: ms. ro: sand lige efter nye shadere. gpuMs: grafikkortets tid for linsen, eller null
    billede(nu, { ro = false, gpuMs = null } = {}) {
      const siden = nu - m.sidst;
      m.sidst = nu;
      const forfra = () => { m.start = nu; m.billeder = 0; m.tider.length = 0; };
      if (siden > 3000) { // første billede eller en pause (fx en skjult fane)
        m.fra = nu + (touch ? 0 : RO);
        m.dårlige = 0;
        return forfra();
      }
      if (!touch && (nu < m.fra || siden > RYK || ro)) return forfra();
      m.billeder++;
      m.tider.push(siden);
      if (nu - m.start < 1000) return undefined;
      const fps = (m.billeder * 1000) / (nu - m.start);
      const takt = 1000 / m.tider.sort((a, b) => a - b)[Math.floor(m.tider.length / 4)];
      const op = touch ? FPS_OP : Math.min(FPS_OP, 0.92 * takt);
      const tekst = `${fps.toFixed(0)} billeder/s`;
      forfra();
      if (fps < FPS_NED && !(skærmFart && fps > 0.9 * skærmFart)) {
        m.gode = 0;
        if (skala <= mindst || (!touch && ++m.dårlige < 2)) return undefined;
        if (!touch && gpuMs !== null && gpuMs < (LINSE_ANDEL * 1000) / fps) return undefined;
        const f = (m.fald ??= { fps, skala, antal: 0 });
        if (!touch && f.antal >= 2 && fps < 1.08 * f.fps) {
          skærmFart = fps;
          m.fald = null;
          return sæt(f.skala, `det hjalp ikke, skærmen kører ${tekst}`);
        }
        f.antal++;
        m.dårlige = 1; // (når den først falder, er ét langsomt sekund mere nok)
        return sæt(Math.max(mindst, skala * 0.85), tekst);
      }
      m.dårlige = 0;
      m.fald = null;
      if (fps > op && skala < start) {
        if (++m.gode >= 2) { m.gode = 0; sæt(Math.min(start, skala * 1.1), tekst); }
      } else m.gode = 0;
      return undefined;
    },
  };
}
