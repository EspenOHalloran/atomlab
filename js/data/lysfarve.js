// Én fælles funktion fra lysets bølgelængde (nm) til en farve på skærmen (drejebog-lys.md afsnit 4: "Én funktion fra
// bølgelængde til skærmfarve bruges alle steder"). Bruges af bænken i Kvantefysik (lys gennem sprækkerne, 450-680 nm),
// trappen i hydrogen (js/kvante/trappe.js) og senere Lys og farver. Uden Three.js, så den kan testes i Node.
// Farverne er valgt, så de ligner regnbuen på en mørk baggrund, ikke regnet med farvekurverne (dem bruger sortlegeme()
// i js/data/sorthul.js til glødende ting). Ultraviolet (kortere end ca. 380 nm) kan ikke ses: Det tegnes lilla, og
// tegningen siger det (fx med streger).

export const SYNLIG = [380, 700]; // nm, ca. (øjet ser svagt lidt længere ud i begge ender)
export const UV_FARVE = [0.86, 0.46, 1.0]; // lilla: tegnet sådan, fordi ultraviolet ikke kan ses
export const synlig = (nm) => nm >= SYNLIG[0];

// Stoppene mellem 450 og 680 nm er de samme som bænkens fra 20. november 2026, så dens lys ser ud som før
const STOP = [
  [380, [0.42, 0.12, 0.75]], [405, [0.55, 0.2, 1]], [430, [0.42, 0.3, 1]],
  [450, [0.35, 0.45, 1]], [490, [0.2, 0.85, 1]], [530, [0.35, 1, 0.4]], [580, [1, 0.95, 0.25]], [620, [1, 0.55, 0.15]], [680, [1, 0.2, 0.15]],
  [700, [0.85, 0.12, 0.1]],
];

// Lysets farve for en bølgelængde i nm som [r, g, b] fra 0 til 1 (ultraviolet: lilla)
export function lysFarve(nm) {
  if (!synlig(nm)) return [...UV_FARVE];
  for (let i = 1; i < STOP.length; i++) {
    if (nm <= STOP[i][0]) {
      const [n0, c0] = STOP[i - 1];
      const [n1, c1] = STOP[i];
      const t = Math.max(0, (nm - n0) / (n1 - n0));
      return c0.map((c, j) => c + (c1[j] - c) * t);
    }
  }
  return [...STOP[STOP.length - 1][1]];
}

// Farvens navn (til tekster): 410 nm er violet, 434 blå, 486 blågrøn og 656 rød (hydrogens fire synlige farver)
const NAVNE = [[380, 'ultraviolet'], [425, 'violet'], [475, 'blå'], [500, 'blågrøn'], [565, 'grøn'], [590, 'gul'], [625, 'orange'], [Infinity, 'rød']];
export function farveNavn(nm) {
  return NAVNE.find(([grænse]) => nm < grænse)[1];
}
