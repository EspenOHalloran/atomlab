// "Stå på månerne" (spor Måner L1, docs/drejebog-maaner-landing.md afsnit 6, 9 og 15): tallene, himlen set fra stedet
// og teksterne. Uden Three.js, så himlen kan testes i Node (tests/maaner-staa.mjs). Retningerne er [øst, nord, op]
// (enhedsvektorer i stedets vandrette plan og lodret op).
//
// Himlen regnes i Europas egne retninger (Europa vender altid samme side mod Jupiter): x mod Jupiter (0° bredde, 0°
// længde), z mod nordpolen og y mod 90° Ø (Europas bagside i banen). Jupiter står altid samme sted. Solen går rundt i
// Europas ækvatorplan (deklination 0: den ændrer sig højst ca. 3,6° i løbet af Jupiters år, se SOL_DEKLINATION) én gang
// pr. døgn på Europa. Ved formørkelsen står Solen lige bag Jupiter.
// Kilderne: NSSDC og JPL (radius, afstand, omløb), IAU's navneliste (Conamara) og regnet (drejebogens afsnit 15).

import { gå, handling, kontakt } from '../../sideknap.js';

const GRAD = Math.PI / 180;

export const EUROPA = {
  r: 1560.8, // km (NSSDC)
  afstand: 671100, // km fra Jupiters midte (NSSDC, middel)
  omløb: 3.551181, // jorddøgn (NSSDC)
  g: 1.315, // m/s² (JPL's GM 3.202,7 km³/s² og radius)
};
export const JUPITER = { r: 71492, pol: 66854, døgn: 9.925 }; // km ved ækvator og polerne (1 bar), timer (System III)
// Et døgn på Europa (fra solopgang til solopgang): omløbet set fra Solen, ca. 3,554 jorddøgn
export const DØGN = 1 / (1 / EUROPA.omløb - 1 / 4332.589);
export const SOL_BREDDE = 0.533 / 5.2; // grader: Solen er ca. 0,53° bred set fra Jorden, og Jupiter er ca. 5,2 gange længere væk
export const SOL_DEKLINATION = 0; // grader over Europas ækvator (se øverst)

// Stederne (L1: kun Europa). bredde og længde: grader (planetocentrisk, Positive East, som lav_isverden.py) for midten
// af lagene. øst og nord: hvor man står (m fra midten, på kanten af en flage med en klint på ca. 35 m mod vest). blik:
// kompas (grader fra nord mod øst), man kigger i fra start, vinkel: grader over vandret. klokke: Europas klokke fra start
// (kl. 6,6: Solen ca. 9° oppe i øst, så klinten kaster en lang skygge mod Jupiter). json: lagene fra
// billeder/solsystem/lav_isverden.py.
export const STEDER = {
  europa: { id: 'europa', måne: 'Europa', navn: 'Conamara Chaos', bredde: 8.9157, længde: 86.1342, øst: -446, nord: 140, blik: 262, vinkel: -3, klokke: 6.6, json: 'europa.json' },
};

const enhed = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
// Fra Europas retninger til stedets [øst, nord, op]
function lokalt(st, v) {
  const φ = st.bredde * GRAD, λ = st.længde * GRAD;
  const øst = [-Math.sin(λ), Math.cos(λ), 0];
  const nord = [-Math.sin(φ) * Math.cos(λ), -Math.sin(φ) * Math.sin(λ), Math.cos(φ)];
  const op = [Math.cos(φ) * Math.cos(λ), Math.cos(φ) * Math.sin(λ), Math.sin(φ)];
  const prik = (a) => a[0] * v[0] + a[1] * v[1] + a[2] * v[2];
  return [prik(øst), prik(nord), prik(op)];
}
// Stedet i Europas retninger (km fra midten)
function stedPunkt(st) {
  const φ = st.bredde * GRAD, λ = st.længde * GRAD;
  return [EUROPA.r * Math.cos(φ) * Math.cos(λ), EUROPA.r * Math.cos(φ) * Math.sin(λ), EUROPA.r * Math.sin(φ)];
}

// Solen ved klokken (Europas klokke: 24 lige store dele af et døgn, kl. 12 står Solen højest). Giver [øst, nord, op].
export function solRetning(st, klokke) {
  const H = ((klokke - 12) / 24) * Math.PI * 2; // timevinklen
  const α = st.længde * GRAD - H; // det punkt på Europa, hvor Solen står lodret over (længde)
  const δ = SOL_DEKLINATION * GRAD;
  return lokalt(st, [Math.cos(δ) * Math.cos(α), Math.cos(δ) * Math.sin(α), Math.sin(δ)]);
}

// Jupiter set fra stedet: retningen til midten [øst, nord, op], afstanden (km), den halve bredde (radianer, ved
// ækvator) og aksen (mod Jupiters nordpol, parallel med Europas).
export function jupiterSet(st) {
  const p = stedPunkt(st);
  const J = [EUROPA.afstand - p[0], -p[1], -p[2]];
  const d = Math.hypot(...J);
  return { retning: lokalt(st, enhed(J)), afstand: d, halv: Math.asin(JUPITER.r / d), akse: lokalt(st, [0, 0, 1]) };
}

// Højde over horisonten og kompas (grader) for en retning [øst, nord, op]
export function højdeOgKompas([ø, n, o]) {
  return { højde: Math.asin(Math.max(-1, Math.min(1, o))) / GRAD, kompas: ((Math.atan2(ø, n) / GRAD) + 360) % 360 };
}

// Vinklen mellem to retninger (grader)
export const vinkel = (a, b) => Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) / GRAD;

// Hvor meget af Solen, Jupiter dækker (0 til 1, Solen som en skive med jævn lysstyrke)
export function dækket(st, klokke) {
  const j = jupiterSet(st);
  const d = vinkel(solRetning(st, klokke), j.retning) * GRAD;
  const s = (SOL_BREDDE / 2) * GRAD, J = j.halv;
  if (d >= J + s) return 0;
  if (d <= J - s) return 1;
  // Den del af Solens skive, der ligger inde i Jupiters (lige kant, Solen er meget mindre end Jupiter)
  const x = (J - d) / s; // -1 til 1
  return 0.5 + (x * Math.sqrt(1 - x * x) + Math.asin(x)) / Math.PI;
}

// Klokken, hvor Solen begynder at gå bag Jupiter (ved ca. kl. 17 på Europas klokke): søges i små skridt
export function formørkelsenStarter(st) {
  let t = 12;
  while (t < 24 && dækket(st, t) <= 0) t += 0.002;
  return t;
}

// Jupiters fase: hvor stor en del af skiven, Solen lyser på (0 ny, 1 fuld)
export function jupiterFase(st, klokke) {
  const j = jupiterSet(st);
  const fra = j.retning.map((x) => -x); // fra Jupiter mod stedet
  const cosv = vinkel(solRetning(st, klokke), fra);
  return (1 + Math.cos(cosv * GRAD)) / 2;
}

// Klokken som tekst (Europas klokke, kl. 12 er middag)
export const klokken = (t) => `${String(Math.floor(t)).padStart(2, '0')}:${String(Math.floor((t % 1) * 60)).padStart(2, '0')}`;

// ---------- Teksterne ----------
// Faktatjekket 6. december 2026 (L1) mod drejebogens afsnit 15 og fakta-maaner-liv.md: havet ("nok", målt indirekte med
// magnetfeltet), flagerne (NASA PIA00591: "nogle store som en by", "måske vand eller blød is"), bunden rotation, Jupiter
// 12,2° og ca. 23 fuldmåner (regnet), Solen 25 gange svagere (NASA), ca. 5,2 gange så langt fra Solen (NSSDC), næsten
// ingen luft (NASA: "a tenuous atmosphere of oxygen"), ca. −160 °C (RS), 1,31 m/s² (regnet), strålingen dødelig for et
// menneske (NASA, uden tal), et døgn 3,55 jorddøgn og formørkelsen en kort stund i hvert omløb (regnet, RS). "Måske kun
// ca. 3 km nede" (Schmidt m.fl. 2011, Nature 479: linser af vand "as shallow as 3 kilometres", drejebogens afsnit 15).
export const KNAP = {
  formørkelse: '🌑 Solen bag Jupiter',
  klokke: 'Klokken på Europa',
};

export const TAL = [
  ['Jupiter på himlen', 'ca. 12° bred'],
  ['Et døgn', '3,55 jorddøgn'],
  ['Temperatur', 'ca. −160 °C'],
  ['Tyngde', '1,31 m/s²'],
];

export const SIDE = {
  kort: 'Du står på isen på Europa, en af Jupiters store måner. Her i Conamara er isen brækket i flager, der har flyttet sig og er frosset fast igen. Under isen er der nok et hav, større end alle Jordens have tilsammen.',
  emner: [
    {
      titel: 'Hvorfor står Jupiter stille på himlen?',
      tekst: '<p>Europa vender altid den samme side mod Jupiter, ligesom Månen gør mod Jorden. Derfor står Jupiter altid det samme sted, set herfra lavt over horisonten mod vest. Jupiter er ca. 12° bred på himlen, ca. 23 gange så bred som fuldmånen set fra Jorden. Striberne står på højkant, for Jupiters akse peger mod nord, ligesom Europas.</p>',
    },
    {
      titel: 'Hvorfor går Solen bag Jupiter?',
      tekst: `<p>Et døgn på Europa varer 3,55 af vores døgn, for så lang tid tager én tur rundt om Jupiter. Klokken her er delt i 24 lige store dele, så kl. 12 er middag, men hver "time" varer ca. 3,5 af vores timer. Hver eftermiddag glider Solen ind bag Jupiter, og så står Europa i Jupiters skygge i et par timer. ${handling(KNAP.formørkelse)}</p>`,
    },
    {
      titel: 'Hvorfor er himlen sort om dagen?',
      tekst: '<p>Europa har næsten ingen luft. På Jorden spreder luften sollyset, så himlen bliver blå. Uden luft er himlen sort, også når Solen skinner, og skyggerne er skarpe. Solen er kun en lille, hvid prik, og lyset er ca. 25 gange svagere end hos os, for Jupiter og dens måner er ca. fem gange så langt fra Solen som Jorden.</p>',
    },
    {
      titel: 'Kunne man stå her?',
      tekst: '<p>Det er ca. −160 °C, og tyngden er 1,31 m/s², lidt mindre end på Månen. Men strålingen fra Jupiter er dødelig for et menneske på kort tid, og der er ingen luft at trække vejret i. Ingen har stået her, og ingen rumsonde er landet på Europa.</p>',
    },
  ],
  videre: [gå('solsystem:underisen', 'Under isen: havet under Europa'), gå('solsystem:jupiter:europa', 'Se Europa fra rummet')],
  nørd: '<p><b>Himlen:</b> Solen, Jupiter og stjernerne står, hvor de ville stå set fra Conamara (ca. 9° N og 86° Ø på Europa). Jupiters midte står ca. 4° over horisonten mod vest, og Jupiter er 12,2° bred (Jupiters radius 71.492 km og Europas afstand 671.100 km). Solen flytter sig ca. 4,2° i timen. Den glider ind bag Jupiter ca. 10° over horisonten og kommer først frem igen, når den er under horisonten.</p><p><b>Europas skygge:</b> Lige før solopgang står Solen bag Europa, og Jupiter er fuld. Så kan man se Europas egen skygge som en lille sort prik på Jupiter.</p><p><b>Flagerne:</b> Nogle af flagerne i Conamara er store som en by. Forskerne tror, at isen brækkede op og flyttede sig, fordi der var vand eller blød is lige under, måske kun ca. 3 km nede.</p>',
  billeder: '<p>Isen er Galileos billeder af Conamara fra 1997 (12ESCHAOS_01 fra 16. december og E6ESBRTPLN01 fra 20. februar) i USGS\' mosaikker (Bland 2021), og længere væk Europas kort fra Voyager og Galileo. Credit: NASA/JPL/USGS, Galileo SSI-holdet. Jupiters kort er det samme som ved Jupiter (se Billederne der).</p>',
  ærligt: '<p>Billedet af isen er Galileos fra 1997. Højderne er gættet ud fra skyggerne i billedet og tegnet af os, også hvor høje flagerne er, og alt mindre end ca. 20 m er tegnet. Isens svage brune tone er lagt på efter Galileos billeder i naturlige farver. Jupiter står det rigtige sted, er den rigtige størrelse og har den rigtige fase, men skyerne er fra et kort, ikke fra den dag. Solens højde over Europas ækvator ændrer sig lidt i løbet af Jupiters år, her står den lige over den. Skæret om Solen er tegnet, som et kamera ville se det. Ingen har stået på Europa. Strålingen ville dræbe et menneske på kort tid, og der er ingen luft.</p>',
};

// Kort forklaring under billedet, mens man står (klokken og formørkelsen)
export const TEKST = {
  sted: (navn) => `${navn} på Europa`,
  stå: 'Træk for at se dig omkring. Rul eller knib for at bruge kikkerten. ▶ lader dagen gå.',
  formørkelse: 'Solen glider ind bag Jupiter. Se kanten af Jupiter lyse op.',
};

export { kontakt };
