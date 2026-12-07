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
// Fra Europas retninger til stedets [øst, nord, op] (eksporteret til kloden i js/maaner/maaneklode.js)
export function lokalt(st, v) {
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


// ---------- Kredsløbet og landingen (L2) ----------
// Kameraet i kredsløb står over dette punkt på Europa (grader) og kigger ind mod midten. Det står nord for Conamara, og
// skærmens "op" peger mod stedet (mod syd), så øst er til venstre: Solen lyser fra venstre, og grænsen mellem dag og nat
// står på højkant lige til højre for ringen (kl. 6,6 står Solen lodret over ca. 167° Ø, så grænsen går ved ca. 77° Ø, 9°
// vest for stedet). Jupiter (ca. 0° Ø) står uden for billedet. Flyvningen ned kommer nordfra, drejer blikket mod vest
// under ca. 40 km og ender med Jupiter over horisonten.
export const KREDSLØB = { bredde: 30, længde: 94 };
// Landingen: hele flyvningen fra kredsløb til øjenhøjde (sekunder), og op igen
export const FLYV_TID = { ned: 10, op: 5, pusle: 2.2 };

// ---------- Puslespillet (trin 2) ----------
// Galileos billede (europa-pusle.jpg fra billeder/solsystem/lav_pusle.py): E6ESBRTPLN01 fra 20. februar 1997, 640 × 420
// punkter (53 m pr. punkt) lige nord for stedet. øst og nord: billedets kanter (m fra stedet, som lagene). Solen stod
// lavt i øst.
// Flagerne (punkter i billedet, x mod højre og y nedad) er tre stykker af den store, stribede flage til venstre i
// billedet, hvor en dobbeltryg på langs og to på skrå krydser hinanden. I puslespillet er de flyttet ud i det rodede felt
// mod øst og drejet (fra: midten og vinklen i grader), og hullerne efter dem er fyldt med det rodede felt længere mod øst
// (fyld: hvor langt væk det hentes). Det er tegnet af os, og det står i billedet og i "Ærligt talt". rygge: de gamle
// dobbeltrygge, der lyser op hen over flagerne, når puslespillet er lagt.
export const PUSLE = {
  fil: 'europa-pusle.jpg',
  px: [640, 420],
  øst: [-20503, 13007],
  nord: [-1352, 20908],
  km: 53 * Math.cos(STEDER.europa.bredde * GRAD) / 1000, // km pr. punkt mod øst (og ca. mod nord)
  flager: [
    { poly: [[70, 92], [130, 86], [168, 110], [170, 160], [120, 176], [76, 166], [60, 128]], fra: [498, 96, 38] },
    { poly: [[76, 166], [120, 176], [116, 226], [78, 244], [30, 228], [26, 184]], fra: [482, 292, -32] },
    { poly: [[120, 176], [170, 160], [182, 214], [166, 262], [118, 250], [116, 226]], fra: [584, 196, 52] },
  ],
  fyld: [420, 0],
  rygge: [
    [[118, 75], [117, 140], [115, 195], [117, 245], [125, 300]],
    [[0, 140], [33, 157], [110, 192], [160, 213], [207, 235]],
    [[50, 297], [100, 262], [147, 223]],
  ],
  fang: 26, // px på skærmen: så tæt på pladsen falder flagen selv på plads (stilguiden B5)
};

// ---------- Teksterne ----------
// Faktatjekket 6. december 2026 (L1) mod drejebogens afsnit 15 og fakta-maaner-liv.md: havet ("nok", målt indirekte med
// magnetfeltet), flagerne (NASA PIA00591: "nogle store som en by", "måske vand eller blød is"), bunden rotation, Jupiter
// 12,2° og ca. 23 fuldmåner (regnet), Solen 25 gange svagere (NASA), ca. 5,2 gange så langt fra Solen (NSSDC), næsten
// ingen luft (NASA: "a tenuous atmosphere of oxygen"), ca. −160 °C (RS), 1,31 m/s² (regnet), strålingen dødelig for et
// menneske (NASA, uden tal), et døgn 3,55 jorddøgn og formørkelsen en kort stund i hvert omløb (regnet, RS). "Måske kun
// ca. 3 km nede" (Schmidt m.fl. 2011, Nature 479: linser af vand "as shallow as 3 kilometres", drejebogens afsnit 15).
// L2 (6.-7. december 2026): flagerne er "flyttet og drejet" (NASA/JPL PIA01177: "broken into many separate plates that have
// moved laterally and rotated"), forskerne har lagt dem tilbage ud fra rygge, der går igennem (Spaun m.fl. 1998, GRL 25,
// 4277-4280: "through-trending linear features", flyttet 1-5 km, 81 % drejet, ca. 11° i snit, læst i resuméet), striberne
// på højkant (regnet: Jupiters akse er parallel med Europas og vandret mod nord set fra ækvator), og at tidevandet holder
// havet flydende (NASA, "Europa Tide Movie": "tidal heating is what keeps Europa's ocean liquid").
export const KNAP = {
  formørkelse: '🌑 Solen bag Jupiter',
  klokke: 'Klokken på Europa',
  land: '🧍 Land i Conamara',
  op: '↑ Op i kredsløb',
  ned: '↓ Ned på isen',
  pusle: '🧩 Puslespillet',
  navne: 'Navne',
};

// Svarene på spørgsmålene (bruges både i turens "Hvorfor …?" og i panelet, så de ikke kan sige noget forskelligt,
// drejebogens afsnit 8)
export const HVORFOR = {
  flagerne: {
    spørg: 'Hvordan ved vi, at flagerne har flyttet sig?',
    svar: 'Flagerne passer sammen som et puslespil: Lægger man dem tilbage, fortsætter de gamle rygge i isen fra flage til flage. Sådan har forskerne lagt flagerne i Conamara tilbage på Galileos billeder. Nogle er flyttet flere kilometer, og de fleste er drejet.',
  },
  stille: {
    spørg: 'Hvorfor står Jupiter stille på himlen?',
    svar: 'Europa vender altid den samme side mod Jupiter, ligesom Månen gør mod Jorden. Derfor står Jupiter altid det samme sted, set herfra lavt over horisonten mod vest. Jupiter er ca. 12° bred på himlen, ca. 23 gange så bred som fuldmånen set fra Jorden.',
  },
  højkant: {
    spørg: 'Hvorfor står Jupiters striber på højkant?',
    svar: 'Du står ved Europas ækvator og ser Jupiter ude ved horisonten. Jupiters akse peger mod nord ligesom Europas, og nord er til højre for dig, når du ser mod Jupiter. Derfor står striberne lodret.',
  },
  sort: {
    spørg: 'Hvorfor er himlen sort om dagen?',
    svar: 'Europa har næsten ingen luft. På Jorden spreder luften sollyset, så himlen bliver blå. Uden luft er himlen sort, også når Solen skinner, og skyggerne er skarpe. Solen er kun en lille, hvid prik, og lyset er ca. 25 gange svagere end hos os, for Jupiter og dens måner er ca. fem gange så langt fra Solen som Jorden.',
  },
};

export const TAL = [
  ['Jupiter på himlen', 'ca. 12° bred'],
  ['Et døgn', '3,55 jorddøgn'],
  ['Temperatur', 'ca. −160 °C'],
  ['Tyngde', '1,31 m/s²'],
];

const emne = (h) => ({ titel: h.spørg, tekst: `<p>${h.svar}</p>` });
export const SIDE = {
  kort: 'I Conamara på Europa, en af Jupiters store måner, er isen brækket i flager, der har flyttet sig og er frosset fast igen. Under isen er der nok et hav, større end alle Jordens have tilsammen.',
  emner: [emne(HVORFOR.flagerne), emne(HVORFOR.stille), emne(HVORFOR.højkant), emne(HVORFOR.sort)],
  videre: [gå('solsystem:underisen', 'Under isen: havet under Europa'), gå('solsystem:jupiter:europa', 'Se Europa fra rummet')],
  nørd: `<p><b>Himlen:</b> Solen, Jupiter og stjernerne står, hvor de ville stå set fra Conamara (ca. 9° N og 86° Ø på Europa). Jupiters midte står ca. 4° over horisonten mod vest, og Jupiter er 12,2° bred (Jupiters radius 71.492 km og Europas afstand 671.100 km).</p><p><b>Solen bag Jupiter:</b> Klokken på Europa er delt i 24 lige store dele af et døgn, som varer 3,55 af vores døgn. Solen flytter sig ca. 4,2° i timen. Hver eftermiddag glider den ind bag Jupiter ca. 10° over horisonten, og Europa står i Jupiters skygge, til Solen er gået ned. ${handling(KNAP.formørkelse)}</p><p><b>Europas skygge:</b> Lige før solopgang står Solen bag Europa, og Jupiter er fuld. Så kan man se Europas egen skygge som en lille sort prik på Jupiter.</p><p><b>Flagerne:</b> Nogle af flagerne i Conamara er store som en by. Forskerne tror, at isen brækkede op og flyttede sig, fordi der var vand eller blød is lige under, måske kun ca. 3 km nede.</p>`,
  billeder: '<p>Isen er Galileos billeder af Conamara fra 1997 (12ESCHAOS_01 fra 16. december og E6ESBRTPLN01 fra 20. februar) i USGS\' mosaikker (Bland 2021), og længere væk og fra rummet Europas kort fra Voyager og Galileo. Puslespillet er E6ESBRTPLN01, som det blev taget. Credit: NASA/JPL/USGS, Galileo SSI-holdet. Jupiters kort er det samme som ved Jupiter (se Billederne der).</p>',
  ærligt: '<p>Billedet af isen er Galileos fra 1997. Højderne er gættet ud fra skyggerne i billedet og tegnet af os, også hvor høje flagerne er, og alt mindre end ca. 20 m er tegnet. Isens svage brune tone er lagt på efter Galileos billeder i naturlige farver. I puslespillet har vi selv flyttet tre stykker af en flage, så du kan lægge dem tilbage, og længere og mere drejet end i Conamara, hvor flagerne er flyttet 1-5 km og drejet ca. 11° i snit. Jupiter står det rigtige sted, er den rigtige størrelse og har den rigtige fase, men skyerne er fra et kort, ikke fra den dag. Solens højde over Europas ækvator ændrer sig lidt i løbet af Jupiters år, her står den lige over den. Skæret om Solen er tegnet, som et kamera ville se det. Ingen har stået på Europa, og ingen rumsonde er landet der. Strålingen ville dræbe et menneske på kort tid, og der er ingen luft.</p>',
};

// Kort forklaring under billedet (fortælleren) og skiltene i scenen
export const TEKST = {
  sted: (navn) => `${navn} på Europa`,
  kredsløb: 'Europa fra kredsløb. Tryk på den gule ring for at lande i Conamara.',
  flyver: 'Vi flyver ned og lander …',
  op: 'Vi flyver op i kredsløb …',
  stå: 'Træk for at se dig omkring. Rul eller knib for at bruge kikkerten. ▶ lader dagen gå.',
  formørkelse: 'Solen glider ind bag Jupiter. Se kanten af Jupiter lyse op.',
  pusle: 'Galileos billede af Conamara set ovenfra. Træk de gule flager på plads.',
  lagt: 'Stregerne fortsætter fra flage til flage.',
  ring: 'Conamara Chaos',
  jupiter: 'Jupiter: ca. 23 × Månen',
  solen: 'Solen',
  modJupiter: 'Jupiter',
  billede: 'Galileos billede fra 1997',
  flyttet: 'Galileos billede fra 1997. De tre gule stykker har vi flyttet.',
  højde: (km) => (km >= 10 ? `${Math.round(km).toLocaleString('da-DK')} km` : km >= 1 ? `${km.toFixed(1).replace('.', ',')} km` : `${Math.max(2, Math.round(km * 1000))} m`),
};

export { kontakt };
