// Geometrien i "Find splinten" (Curies bog, docs/drejebog-curie.md afsnit 8, C6 25. december 2026). Uden DOM, så Node kan regne efter.
// Alt er i centimeter: x er langs pladen, h er højden over pladen, og røret (det sted, strålerne kommer fra) er i højden H. Røret flyttes
// D, og så flytter skyggen sig d = D · h / (H − h) (ligedannede trekanter, docs/fakta-videnskabsfolk/curie.md afsnit 7).
export const H = 60, D = 10; // Marie skriver "10 centimètres par exemple" (1921, s. 77). Højden 60 cm er vores
export const GANGE = 3; // rørets og skyggens flytning tegnes tre gange så stor. Så passer krydset stadig med dybden

export const flytning = (h, højde = H, d = D) => (d * h) / (højde - h);
// Den anden vej: dybden, når man har målt, hvor meget skyggen flyttede sig
export const dybde = (d, højde = H, rør = D) => (højde * d) / (rør + d);
// Hvor skyggen af splinten (x, h) rammer pladen, når røret står ved rørX
export const skygge = (rørX, { x, h }, højde = H) => x + ((x - rørX) * h) / (højde - h);
// Snoren fra røret til skyggen: hvor er den i højden y?
export const snorX = (rørX, skyggeX, y, højde = H) => rørX + ((skyggeX - rørX) * (højde - y)) / højde;
// Dér, hvor de to snore krydser (null, hvis de aldrig gør det over pladen)
export function kryds(rør1, skygge1, rør2, skygge2, højde = H) {
  const d = skygge1 - skygge2, rør = rør2 - rør1;
  if (rør * d <= 0) return null;
  const h = dybde(Math.abs(d), højde, Math.abs(rør));
  return { x: snorX(rør1, skygge1, h, højde), h };
}
