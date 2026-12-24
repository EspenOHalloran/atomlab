// Bells spil (B6 i Bohrs bog, docs/drejebog-bohr.md afsnit 8, 24. december 2026): tre spørgsmål, to svar og en grænse, ingen
// aftale kan komme under, men som sammenfiltrede lyspartikler kommer under. Uden DOM, så Node og Kvantefysik kan bruge den.
// Kilder: docs/fakta-videnskabsfolk/bohr.md afsnit 3 og 8 (Bell 1964, spillet efter David Mermin 1981).
//
// Regel 1: Får de to det samme spørgsmål, skal de altid svare det samme. Derfor må de have den samme seddel.
// Regel 2: Får de to forskellige spørgsmål, skal de svare det samme så sjældent som muligt.

// Spørgsmålene er tre stillinger af et polarisationsfilter med 60° imellem (svaret ja: lyspartiklen slipper igennem)
export const SPØRGSMÅL = [
  { id: 'cirkel', tegn: '○', vinkel: 0 },
  { id: 'trekant', tegn: '△', vinkel: 60 },
  { id: 'firkant', tegn: '□', vinkel: 120 },
];
// De tre måder, de to kan få forskellige spørgsmål på (hvem der får hvilket, er lige meget, for sedlen er den samme)
export const PAR = [[0, 1], [0, 2], [1, 2]];

// ---------- Sedlerne ----------
// En seddel er tre svar (true er ja). Der er 2³ = 8, og nøglen er fx 'jnj'
export const SEDLER = Array.from({ length: 8 }, (_, i) => [!(i & 4), !(i & 2), !(i & 1)]);
export const nøgle = (seddel) => seddel.map((s) => (s ? 'j' : 'n')).join('');
// Hvor mange af de tre par af forskellige spørgsmål, der får det samme svar: 3 (alle ens) eller 1
export const ensPåSeddel = (seddel) => PAR.filter(([a, b]) => seddel[a] === seddel[b]).length;
// Det bedste, en seddel kan: Tre spørgsmål og to svar, så mindst to svar er ens. En blanding af sedler kan heller ikke mindre
export const GRÆNSE = 1 / 3;

// ---------- Lyspartiklerne ----------
// Kvantefysikkens regel for to lyspartikler, der er lavet sammen (tilstanden (|HH> + |VV>)/√2): De svarer det samme med
// chancen cos² af vinklen mellem filtrene. 0° giver altid og 60° giver 1 ud af 4
export function ensChance(a, b) {
  const v = Math.abs(SPØRGSMÅL[a].vinkel - SPØRGSMÅL[b].vinkel);
  return a === b ? 1 : Math.cos((v * Math.PI) / 180) ** 2;
}
export const KVANTE = ensChance(0, 1); // 1/4

// Ét par: a og b er spørgsmålene, og svaret er [venstre, højre]. Hvert svar for sig er helt tilfældigt (ja halvdelen af gangene).
// tilfældig er en funktion som Math.random, så testen kan styre den
export function spørgPar(a, b, tilfældig = Math.random) {
  const venstre = tilfældig() < 0.5;
  return [venstre, tilfældig() < ensChance(a, b) ? venstre : !venstre];
}

// ---------- Forsøget ----------
export const ANTAL = 400; // par med forskellige spørgsmål. Så ligger 1/4 næsten fire standardafvigelser fra 1/3
export const TAL_FRA = 50; // først fra så mange par siger måleren et tal
// Målerens bedste bud, og hvor meget tilfældet kan flytte det (to standardafvigelser). Efter Agresti og Coull (1998) lægges
// der 2 ens og 2 forskellige svar til, så få par ikke ser sikre ud. Derfor begynder måleren midt på (1/2) og falder derfra
export const bud = (n, ens) => (ens + 2) / (n + 4);
export function usikkerhed(n, ens) {
  const p = bud(n, ens);
  return 2 * Math.sqrt((p * (1 - p)) / (n + 4));
}
// Begge sider får et tilfældigt spørgsmål til hvert par, så en tredjedel af parrene får det samme og prøver regel 1.
// næste() spørger ét par og giver { a, b, svar, ens }. Forsøget slutter ikke, før der er 400 par med forskellige spørgsmål, og
// hele usikkerheden ligger under grænsen. Det sker næsten altid ved 400 og ellers kort efter, så tilfældet ikke kan snyde
export function lavForsøg(tilfældig = Math.random) {
  const t = { samme: 0, sammeEns: 0, forskellige: 0, ens: 0 };
  return {
    tal: t,
    bud: () => bud(t.forskellige, t.ens),
    usikkerhed: () => usikkerhed(t.forskellige, t.ens),
    slut: () => t.forskellige >= ANTAL && bud(t.forskellige, t.ens) + usikkerhed(t.forskellige, t.ens) < GRÆNSE,
    næste() {
      const a = Math.floor(tilfældig() * 3), b = Math.floor(tilfældig() * 3), svar = spørgPar(a, b, tilfældig);
      const ens = svar[0] === svar[1];
      if (a === b) { t.samme++; t.sammeEns += ens; } else { t.forskellige++; t.ens += ens; }
      return { a, b, svar, ens };
    },
  };
}
