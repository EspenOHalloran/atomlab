// "Stå på månerne" (spor Måner L1, docs/drejebog-maaner-landing.md afsnit 6, 9 og 15): tallene, himlen set fra stedet
// og teksterne. Uden Three.js, så himlen kan testes i Node (tests/maaner-staa.mjs). Retningerne er [øst, nord, op]
// (enhedsvektorer i stedets vandrette plan og lodret op).
//
// Himlen regnes i månens egne retninger (månen vender altid samme side mod sin planet): x mod planeten (0° bredde, 0°
// længde), z mod nordpolen og y mod 90° Ø (månens bagside i banen). Planeten står altid samme sted. Solen går rundt i en
// fast højde over månens ækvator (deklination, se MÅNER) én gang pr. døgn på månen. Ved formørkelsen står Solen bag
// planeten.
// Kilderne: NSSDC og JPL (radius, afstand, omløb), IAU's navneliste (Conamara og Damascus Sulcus) og regnet (drejebogens
// afsnit 15).
// L3 (Enceladus, 7. december 2026): Enceladus kredser i Saturns ækvatorplan (ringenes plan, JPL: i = 0,0°). Solen
// krydsede ringenes plan i maj 2025 (Saturns jævndøgn), og i december 2026 står den ca. 8,8° syd for det (regnet: Saturn
// har flyttet sig ca. 20° i sin bane siden jævndøgnet, og aksen hælder 26,7°: asin(sin 26,7° · sin 20°) ≈ 8,8°). Derfor
// står Solen lidt højere ved sydpolen end ved nordpolen, og ringene kaster deres skygge på Saturns nordlige halvkugle.

import { gå, handling, kontakt } from '../../sideknap.js';
import { TITAN, STED_TITAN, KREDSLØB_TITAN, KNAP_TITAN, TEKST_TITAN, SIDE_TITAN, TAL_TITAN, REJSE_TITAN } from './titan.js';

const GRAD = Math.PI / 180;

// Planeterne på himlen: radius ved ækvator og polerne (km, 1 bar, NSSDC), et døgn (timer, System III), et år (jorddøgn)
// og afstanden til Solen (AU, middel)
export const PLANETER = {
  jupiter: { id: 'jupiter', navn: 'Jupiter', r: 71492, pol: 66854, døgn: 9.925, år: 4332.589, au: 5.2 },
  saturn: { id: 'saturn', navn: 'Saturn', r: 60268, pol: 54364, døgn: 10.656, år: 10759.22, au: 9.54 },
};
export const JUPITER = PLANETER.jupiter;
export const SATURN = PLANETER.saturn;
// Månerne: radius (km), afstand fra planetens midte (km, middel), omløb (jorddøgn), tyngden (m/s²), planeten og Solens
// deklination (grader over månens ækvator, se øverst). Europa: NSSDC, g af JPL's GM 3.202,7 km³/s². Enceladus: JPL
// (radius 252,1 km, a = 238.400 km), NSSDC (omløb), g af JPL's GM 7,21037 km³/s² (0,1135 m/s²), e = 0,0047 (JPL).
export const MÅNER = {
  europa: { id: 'europa', navn: 'Europa', r: 1560.8, afstand: 671100, omløb: 3.551181, g: 1.315, planet: 'jupiter', deklination: 0 },
  enceladus: { id: 'enceladus', navn: 'Enceladus', r: 252.1, afstand: 238400, omløb: 1.370218, g: 0.1135, planet: 'saturn', deklination: -8.8, e: 0.0047 },
  // Titan (L4): Solen som i 2017 (nordlig sommer, js/data/maaner/titan.js)
  titan: TITAN,
};
export const EUROPA = MÅNER.europa;
export const ENCELADUS = MÅNER.enceladus;
// Et døgn på månen (fra solopgang til solopgang): omløbet set fra Solen (Europa ca. 3,554 jorddøgn, Enceladus ca. 1,370)
export const døgnPå = (m) => 1 / (1 / m.omløb - 1 / PLANETER[m.planet].år);
export const DØGN = døgnPå(EUROPA);
// Solens bredde (grader): ca. 0,53° set fra Jorden, delt med planetens afstand til Solen (AU)
export const solBredde = (m) => 0.533 / PLANETER[m.planet].au;
export const SOL_BREDDE = solBredde(EUROPA);
export const SOL_DEKLINATION = EUROPA.deklination;

// Stederne. måne: id i MÅNER. bredde og længde: grader (planetocentrisk, Positive East) for midten af lagene. øst og
// nord: hvor man står (m fra midten). blik: kompas (grader fra nord mod øst), man kigger i fra start, vinkel: grader over
// vandret. klokke: månens klokke fra start. json: lagene (billeder/solsystem/lav_isverden.py og lav_enceladus.py).
// Europa: på toppen af en flage ca. 40 m øst for en klint på ca. 35 m mod vest, kl. 6,6: Solen ca. 9° oppe i øst, så
// klinten kaster en lang skygge mod Jupiter. (Jorden tæt på, 11. december 2026: Før stod man på selve kanten, hvor jorden
// hælder mod vest, og så lå de første 30 m i skygge. 42 m mod øst og 8 m mod nord står man i solen, og ca. 70 % af jorden
// 2-20 m foran er belyst, regnet i lagene med Solen 8,9° oppe. Laves lagene om, så tjek det igen.)
// Enceladus (L3): på den sydlige vold af Damascus Sulcus, lige ved kanten og ca. 5 km fra revnens ende mod Saturn
// (billeder/solsystem/lav_enceladus.py). Saturn står ca. 16° oppe mod nordnordvest (kompas 337°) lige over revnens anden
// kant. Kl. 10 står Solen ca. 23° oppe mod nordøst (kompas 32°), ca. 52° til højre for Saturn og på tværs af revnen
// (revnen løber mod 112° og 292°): Revnens fjerne væg ligger i dyb skygge, fontænerne foran den står i modlys, og Saturn
// er en segl (ca. 20 % oplyst). Kl. 16,25 (første forsøg) skinnede Solen langs revnen, så væggene ikke fik skygger.
export const STEDER = {
  europa: { id: 'europa', måne: 'europa', navn: 'Conamara Chaos', bredde: 8.9157, længde: 86.1342, øst: -404, nord: 148, blik: 262, vinkel: -3, klokke: 6.6, json: 'europa.json' },
  enceladus: { id: 'enceladus', måne: 'enceladus', navn: 'Damascus Sulcus', bredde: -73.1627, længde: 21.9212, øst: 0, nord: 0, blik: 350, vinkel: 2, klokke: 10, json: 'enceladus.json' },
  // Titan (L4): kanten af kløften Vid Flumina ved havet Ligeia Mare (js/data/maaner/titan.js)
  titan: STED_TITAN,
};
export const månenAf = (st) => MÅNER[st.måne];
export const planetenAf = (st) => PLANETER[MÅNER[st.måne].planet];

const enhed = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
// Fra månens retninger til stedets [øst, nord, op] (eksporteret til kloden i js/maaner/maaneklode.js)
export function lokalt(st, v) {
  const φ = st.bredde * GRAD, λ = st.længde * GRAD;
  const øst = [-Math.sin(λ), Math.cos(λ), 0];
  const nord = [-Math.sin(φ) * Math.cos(λ), -Math.sin(φ) * Math.sin(λ), Math.cos(φ)];
  const op = [Math.cos(φ) * Math.cos(λ), Math.cos(φ) * Math.sin(λ), Math.sin(φ)];
  const prik = (a) => a[0] * v[0] + a[1] * v[1] + a[2] * v[2];
  return [prik(øst), prik(nord), prik(op)];
}
// Stedet i månens retninger (km fra midten)
function stedPunkt(st) {
  const φ = st.bredde * GRAD, λ = st.længde * GRAD, r = månenAf(st).r;
  return [r * Math.cos(φ) * Math.cos(λ), r * Math.cos(φ) * Math.sin(λ), r * Math.sin(φ)];
}

// Solen ved klokken (månens klokke: 24 lige store dele af et døgn, kl. 12 står Solen højest). Giver [øst, nord, op].
export function solRetning(st, klokke) {
  const H = ((klokke - 12) / 24) * Math.PI * 2; // timevinklen
  const α = st.længde * GRAD - H; // den længde på månen, hvor Solen står lodret over (når deklinationen er 0)
  const δ = månenAf(st).deklination * GRAD;
  return lokalt(st, [Math.cos(δ) * Math.cos(α), Math.cos(δ) * Math.sin(α), Math.sin(δ)]);
}

// Planeten set fra stedet: retningen til midten [øst, nord, op], afstanden (km), den halve bredde (radianer, ved
// ækvator) og aksen (mod planetens nordpol, parallel med månens).
export function planetSet(st) {
  const p = stedPunkt(st);
  const J = [månenAf(st).afstand - p[0], -p[1], -p[2]];
  const d = Math.hypot(...J);
  return { retning: lokalt(st, enhed(J)), afstand: d, halv: Math.asin(planetenAf(st).r / d), akse: lokalt(st, [0, 0, 1]) };
}
export const jupiterSet = planetSet;

// Højde over horisonten og kompas (grader) for en retning [øst, nord, op]
export function højdeOgKompas([ø, n, o]) {
  return { højde: Math.asin(Math.max(-1, Math.min(1, o))) / GRAD, kompas: ((Math.atan2(ø, n) / GRAD) + 360) % 360 };
}

// Vinklen mellem to retninger (grader)
export const vinkel = (a, b) => Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) / GRAD;

// Hvor meget af Solen, planeten dækker (0 til 1, Solen som en skive med jævn lysstyrke)
export function dækket(st, klokke) {
  const j = planetSet(st);
  const d = vinkel(solRetning(st, klokke), j.retning) * GRAD;
  const s = (solBredde(månenAf(st)) / 2) * GRAD, J = j.halv;
  if (d >= J + s) return 0;
  if (d <= J - s) return 1;
  // Den del af Solens skive, der ligger inde i planetens (lige kant, Solen er meget mindre end planeten)
  const x = (J - d) / s; // -1 til 1
  return 0.5 + (x * Math.sqrt(1 - x * x) + Math.asin(x)) / Math.PI;
}

// Klokken, hvor Solen begynder at gå bag planeten (Europa: ved ca. kl. 17): søges i små skridt fra middag
export function formørkelsenStarter(st) {
  let t = 12 - 6;
  while (t < 30 && dækket(st, t) <= 0) t += 0.002;
  return t;
}

// Planetens fase: hvor stor en del af skiven, Solen lyser på (0 ny, 1 fuld)
export function planetFase(st, klokke) {
  const j = planetSet(st);
  const fra = j.retning.map((x) => -x); // fra planeten mod stedet
  const cosv = vinkel(solRetning(st, klokke), fra);
  return (1 + Math.cos(cosv * GRAD)) / 2;
}
export const jupiterFase = planetFase;

// Klokken som tekst (Europas klokke, kl. 12 er middag)
export const klokken = (t) => `${String(Math.floor(t)).padStart(2, '0')}:${String(Math.floor((t % 1) * 60)).padStart(2, '0')}`;


// ---------- Kredsløbet og landingen (L2) ----------
// Kameraet i kredsløb står over dette punkt på Europa (grader) og kigger ind mod midten. Det står nord for Conamara, og
// skærmens "op" peger mod stedet (mod syd), så øst er til venstre: Solen lyser fra venstre, og grænsen mellem dag og nat
// står på højkant lige til højre for ringen (kl. 6,6 står Solen lodret over ca. 167° Ø, så grænsen går ved ca. 77° Ø, 9°
// vest for stedet). Jupiter (ca. 0° Ø) står uden for billedet. Flyvningen ned kommer nordfra, drejer blikket mod vest
// under ca. 40 km og ender med Jupiter over horisonten.
export const KREDSLØB = { bredde: 30, længde: 94 };
// Enceladus (L3): kameraet står over Saturns side af månen (35° S, 15° Ø), så Saturn står bag det, og stedet ved
// sydpolen ses ca. 38° fra midten i lys fra siden. KREDSLØB_PÅ giver punktet for hver måne.
export const KREDSLØB_PÅ = { europa: KREDSLØB, enceladus: { bredde: -35, længde: 15 }, titan: KREDSLØB_TITAN };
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
// Jorden tæt på (11. december 2026, /faktatjek): Galileos skarpeste billede af Europa ca. 6 m pr. punkt (NASA PIA01180,
// 16. december 1997), salt på overfladen (Trumbo m.fl. 2019, Science Advances: NaCl i kaosterræn, og sulfater fra
// Galileo), Cassinis skarpeste af Enceladus ca. 4 m pr. punkt med isblokke på 10-100 m (NASA PIA06252, 14. juli 2005),
// og sneen fra fontænerne ligger på jorden om sydpolen (Schenk m.fl. 2011, EPSC-DPS: ca. 100 m tykke lag ét sted).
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
  kort: 'I Conamara på Europa, en af Jupiters store måner, er isen brækket i flager, der har flyttet sig og er frosset fast igen. Under isen er der nok et hav med måske dobbelt så meget vand som alle Jordens have tilsammen.',
  emner: [emne(HVORFOR.flagerne), emne(HVORFOR.stille), emne(HVORFOR.højkant), emne(HVORFOR.sort)],
  videre: [gå('solsystem:underisen', 'Under isen: havet under Europa'), gå('solsystem:jupiter:europa', 'Se Europa fra rummet')],
  nørd: `<p><b>Himlen:</b> Solen, Jupiter og stjernerne står, hvor de ville stå set fra Conamara (ca. 9° N og 86° Ø på Europa). Jupiters midte står ca. 4° over horisonten mod vest, og Jupiter er 12,2° bred (Jupiters radius 71.492 km og Europas afstand 671.100 km).</p><p><b>Solen bag Jupiter:</b> Klokken på Europa er delt i 24 lige store dele af et døgn, som varer 3,55 af vores døgn. Solen flytter sig ca. 4,2° i en af vores timer. Hver eftermiddag glider den ind bag Jupiter ca. 10° over horisonten, og Europa står i Jupiters skygge, til Solen er gået ned. ${handling(KNAP.formørkelse)}</p><p><b>Europas skygge:</b> Lige før solopgang står Solen bag Europa, og Jupiter er fuld. Så kan man se Europas egen skygge som en lille sort prik på Jupiter.</p><p><b>Flagerne:</b> Nogle af flagerne i Conamara er store som en by. Forskerne tror, at isen brækkede op og flyttede sig, fordi der var vand eller blød is lige under, måske kun ca. 3 km nede.</p>`,
  billeder: '<p>Isen er Galileos billeder af Conamara fra 1997 (12ESCHAOS_01 fra 16. december og E6ESBRTPLN01 fra 20. februar) i USGS\' mosaikker (Bland 2021), og længere væk og fra rummet Europas kort fra Voyager og Galileo. Puslespillet er E6ESBRTPLN01, som det blev taget. Credit: NASA/JPL/USGS, Galileo SSI-holdet. Jupiters kort er det samme som ved Jupiter (se Billederne der).</p>',
  ærligt: '<p>Billedet af isen er Galileos fra 1997. Højderne er gættet ud fra skyggerne i billedet og tegnet af os, også hvor høje flagerne er, og alt mindre end ca. 20 m er tegnet. Tæt på har vi tegnet isen med revner, kanter og rim og isblokkene ud fra det, forskerne tror: hård is med salte, revnet og brudt i stykker. Galileos skarpeste billede af Europa har ca. 6 m pr. punkt. Isens svage brune tone er lagt på efter Galileos billeder i naturlige farver. I puslespillet har vi selv flyttet tre stykker af en flage, så du kan lægge dem tilbage, og længere og mere drejet end i Conamara, hvor flagerne er flyttet 1-5 km og drejet ca. 11° i snit. Jupiter står det rigtige sted, er den rigtige størrelse og har den rigtige fase, men skyerne er fra et kort, ikke fra den dag. Solens højde over Europas ækvator ændrer sig lidt i løbet af Jupiters år, her står den lige over den. Skæret om Solen er tegnet, som et kamera ville se det. Skyggerne er ikke helt sorte, for den solbeskinnede is omkring lyser dem op. Men her snyder vi: De er tegnet cirka dobbelt så lyse, som vi har regnet os frem til, og med blødere kanter, så du kan se isen i dem. I virkeligheden er de mørkere, for Europa har næsten ingen luft, der kan sprede lyset, og kanterne er skarpere, for Solen er så lille på himlen. Isblokkenes skygger har også kun cirka den rigtige længde, hvor jorden er ujævn. Ingen har stået på Europa, og ingen rumsonde er landet der. Strålingen ville dræbe et menneske på kort tid, og der er ingen luft at trække vejret i.</p>',
};

// L5 (17. december 2026, Opus xhigh i stedet for Fable): alle teksterne holdt op mod drejebogens afsnit 15 og
// fakta-maaner-liv.md. Rettet: havet "måske dobbelt så meget vand som alle Jordens have" (NASA Europa Facts, et skøn, før
// "større end") og Solens fart "i en af vores timer" (før "i timen", der kunne læses som en time på Europas klokke). Tjekket
// igen: Galileos skarpeste billede har 6 m pr. punkt (NASA/JPL PIA01180, 16. december 1997), og Solen går bag Jupiter
// 9,8° oppe (regnet med formørkelsenStarter, "ca. 10°").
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

// ---------- Enceladus (L3) ----------
// Faktatjekket 7. december 2026 (L3, /faktatjek) mod drejebogens afsnit 15 og to nye opslag: Solen krydsede ringenes plan
// 6. maj 2025, og siden er ringenes sydside belyst (BAA "Saturn 2025 apparition notes" og NASA, søgeresultat), og polkortet
// med HPF er Bland m.fl. 2018 (USGS), ikke Schenk og McKinnon 2024 (det er deres ufiltrerede globale kort, ny fælde).
// Desuden: tigerstriberne (fire, i gennemsnit ca. 130 km lange, 2 km
// brede og 500 m dybe med volde på ca. 100 m, Porco m.fl. 2006 via Wikipedia, RS), over 100 fontæner (NASA/JPL 28. juli
// 2014), det meste falder ned som sne (NASA "Enceladus"), "several times greater" længst fra Saturn (Hedman m.fl. 2013,
// Nature 500:182, resuméet), mindst ca. −100 °C ved Damascus (NASA PIA12082: 170 K), den mest reflekterende klode (NASA),
// sprøjtet laver E-ringen (NASA), et par hundrede kg i sekundet (RS), Saturn 29,3° bred set fra stedet (regnet:
// 2 · asin(60.268 / 238.330 km), ca. 56 fuldmåner på 0,52°, ikke 2 · atan = 28,4°, ny fælde), Enceladus kredser i
// ringenes plan (JPL: i = 0,0°), tyngden 0,1135 m/s² (JPL's GM og radius), hoppet (regnet nedenfor) og ringenes tykkelse
// (mange steder ca. 10 m, som Saturns tal).
export const HOP = (() => {
  const fart = Math.sqrt(2 * 9.81 * 0.45); // m/s: et hop, der letter én ca. 45 cm på Jorden
  return { fart, højde: (fart * fart) / (2 * ENCELADUS.g), tid: (2 * fart) / ENCELADUS.g };
})();

// Fontænernes styrke efter banen (Hedman m.fl. 2013: "several times greater" længst fra Saturn end tættest på). Banen er
// næsten rund (e = 0,0047), så Saturns træk ændrer sig kun lidt, men nok til at åbne og lukke revnerne. Her er forskellen
// fire gange (fra 0,25 til 1), og den er gjort tydeligere i tegningen ("Ærligt talt"). middelAnomali: 0 tættest på Saturn,
// π længst væk (radianer).
export const fontæneStyrke = (middelAnomali) => 0.25 + 0.75 * ((1 - Math.cos(middelAnomali)) / 2) ** 1.5;
// Hvor i banen Enceladus er ved klokken: Et døgn på Enceladus er næsten præcis ét omløb, og ved ankomsten (stedets klokke)
// er den længst fra Saturn (valgt, så fontænerne er kraftigst, når man lander). Pericentret drejer langsomt (over flere
// år), og det er udeladt.
export const BANE_KLOKKE = STEDER.enceladus.klokke;
export const middelAnomali = (klokke) => Math.PI + ((klokke - BANE_KLOKKE) / 24) * Math.PI * 2;

export const KNAP_ENCELADUS = {
  formørkelse: '🌑 Solen bag Saturn',
  klokke: 'Klokken på Enceladus',
  land: '🧍 Land ved revnen',
  hop: '⤒ Hop',
  fontæner: 'Fontæner',
};
export const MÅNE_KNAP = { europa: 'Europa', enceladus: 'Enceladus', titan: 'Titan' };

export const HVORFOR_ENCELADUS = {
  skifter: {
    spørg: 'Hvordan ved vi, at fontænerne skifter med banen?',
    svar: 'Rumsonden Cassini målte, hvor meget fontænerne lyste, mange gange gennem flere år. Længst fra Saturn lyste de flere gange stærkere end tættest på. Forskerne tror, at Saturn trækker lidt forskelligt i månen hele vejen rundt, så revnerne åbner sig lidt mere længst ude.',
  },
  varm: {
    spørg: 'Hvor varm er revnen?',
    svar: 'Cassini målte varmen fra revnerne. Ved Damascus Sulcus var der mindst ca. −100 °C. Det er over 100 grader varmere end isen omkring, men stadig langt under frysepunktet. Varmen kommer indefra.',
  },
  ringe: {
    spørg: 'Hvorfor er ringene bare en streg?',
    svar: 'Enceladus kredser næsten præcis i ringenes plan, så du ser dem fra kanten. Ringene er meget brede, men mange steder kun ca. 10 m tykke. Det mørke bånd på Saturn er ringenes skygge.',
  },
  hop: {
    spørg: 'Hvorfor kan man hoppe så højt?',
    svar: 'Enceladus er lille, så tyngden er kun ca. 1/86 af Jordens. Et hop, der letter dig ca. 45 cm på Jorden, bærer dig ca. 40 m op her, og du er næsten et minut om at lande. Hop med dobbelttryk eller mellemrum.',
  },
};

export const TAL_ENCELADUS = [
  ['Saturn på himlen', 'ca. 29° bred'],
  ['Et døgn', '1,37 jorddøgn'],
  ['Revnen', 'ca. 500 m dyb'],
  ['Tyngde', '0,11 m/s²'],
];

export const SIDE_ENCELADUS = {
  kort: 'Ved Enceladus\' sydpol er isen revnet i fire lange revner, "tigerstriberne", og du står ved en af dem, Damascus Sulcus. Op af dem sprøjter fontæner af vanddamp og iskorn fra et hav under isen. Det meste falder ned igen som sne.',
  emner: [emne(HVORFOR_ENCELADUS.skifter), emne(HVORFOR_ENCELADUS.varm), emne(HVORFOR_ENCELADUS.ringe), emne(HVORFOR_ENCELADUS.hop)],
  videre: [gå('solsystem:underisen', 'Under isen: havet under Enceladus'), gå('solsystem:saturn:enceladus', 'Se Enceladus fra rummet')],
  nørd: `<p><b>Himlen:</b> Saturn står ca. 16° over horisonten mod nordnordvest og er 29° bred set herfra, ca. 56 gange så bred som fuldmånen. Den står altid samme sted, for Enceladus vender altid samme side mod Saturn. Solen står lidt syd for ringenes plan (i 2026), og derfor kaster ringene en skygge på Saturn.</p><p><b>Solen bag Saturn:</b> Et døgn på Enceladus varer 1,37 af vores døgn, og i 2026 går Solen bag Saturn i hvert omløb. ${handling(KNAP_ENCELADUS.formørkelse)}</p><p><b>Fontænerne:</b> Cassini fandt over 100 fontæner langs de fire revner. De sprøjter et par hundrede kg vand i sekundet ud i rummet. Det meste falder ned igen som sne, og resten bliver til Saturns tynde E-ring.</p><p><b>Hoppet:</b> Med samme fart som et hop på ca. 45 cm på Jorden kommer du ca. ${Math.round(HOP.højde)} m op og lander efter ca. ${Math.round(HOP.tid)} s (uden luft, med tyngden 0,1135 m/s²). ${handling(KNAP_ENCELADUS.hop)}</p>`,
  billeder: '<p>Isen er Cassinis kort over sydpolen (100 m pr. punkt, Bland m.fl. 2018) og Enceladus\' form (Bland m.fl. 2020) fra USGS, og fra rummet Cassinis kort over hele Enceladus. Credit: NASA/JPL/Space Science Institute. Saturns kort er det samme som ved Saturn (se Billederne der).</p>',
  ærligt: '<p>Kortet er Cassinis (100 m pr. punkt). Revnens form er tegnet efter målte gennemsnit (500 m dyb, 2 km bred), højderne omkring er gættet ud fra skyggerne i kortet, og isblokkene er tegnet efter Cassinis skarpeste billede (ca. 4 m pr. punkt). Sneen og de små blokke tæt på er tegnet af os, men forskerne mener, at fin sne fra fontænerne ligger på jorden omkring revnerne. Fontænerne er tegnet langs revnen efter billeder fra rummet, for ingen har set dem nedefra. De står tættere end i virkeligheden og ikke præcis dér, hvor Cassini fandt dem. Sneen er tegnet tættere, end den er. Banen er tegnet mere aflang, og forskellen på fontænerne er gjort tydeligere. Ringene er tegnet som en tynd, lys streg, og hvor meget ringene lyser Saturns natside op, er et skøn. I virkeligheden er skyggerne nok lysere her end på Europa, for sneen kaster mere af lyset tilbage. Det kan du ikke se på tegningen, for på Europa har vi tegnet skyggerne lysere, end de er. Hvor lyse de er her, er et skøn. Ingen har stået på Enceladus, og ingen rumsonde er landet der.</p>',
};

// Teksterne pr. måne (fortælleren og skiltene). TEKST ovenfor er Europas.
export const TEKST_ENCELADUS = {
  ...TEKST,
  sted: (navn) => `${navn} på Enceladus`,
  kredsløb: 'Enceladus fra kredsløb. Tryk på den gule ring for at lande ved revnen Damascus Sulcus.',
  stå: 'Træk for at se dig omkring. Dobbelttryk (eller mellemrum) for at hoppe. ▶ lader dagen gå.',
  formørkelse: 'Solen glider ind bag Saturn.',
  ring: 'Damascus Sulcus',
  jupiter: 'Saturn: ca. 56 × Månen',
  modJupiter: 'Saturn',
  fontæner: 'Fontæner fra havet',
  hopper: 'Du hopper. Tyngden er så svag, at du er næsten et minut om at lande.',
  landet: 'Du er landet igen.',
  // Højden under hoppet (fødderne over isen, med en pil ned mod isen i style.css, jeres fund 7. december 2026)
  hopHøjde: (m) => `${Math.round(m)} m over isen`,
};
// Banetegningen (trin 4 og laboratoriet)
export const BANE_TEKST = {
  titel: 'Enceladus\' bane om Saturn og fontænernes styrke',
  knap: 'Banen og fontænerne',
  nær: 'tættest på',
  fjern: 'længst væk',
  måler: 'Fontænerne',
  note: 'Banen er tegnet meget mere aflang, end den er.',
};
export const REJSE = {
  enceladus: 'Vi flyver til Saturns måne Enceladus …',
  europa: 'Vi flyver til Jupiters måne Europa …',
  titan: REJSE_TITAN,
};

// Én samling pr. måne (bruges af js/maaner/staamaaner.js)
export const PÅ_MÅNEN = {
  europa: { knap: KNAP, tekst: TEKST, side: SIDE, tal: TAL, undertitel: 'Land på isen på Europa med Jupiter på himlen' },
  enceladus: { knap: { ...KNAP, ...KNAP_ENCELADUS }, tekst: TEKST_ENCELADUS, side: SIDE_ENCELADUS, tal: TAL_ENCELADUS, undertitel: 'Stå ved fontænerne på Enceladus med Saturn på himlen' },
  titan: { knap: { ...KNAP, ...KNAP_TITAN }, tekst: { ...TEKST, ...TEKST_TITAN }, side: SIDE_TITAN, tal: TAL_TITAN, undertitel: 'Fald ned gennem disen til et hav af metan på Titan' },
};

export { kontakt };
