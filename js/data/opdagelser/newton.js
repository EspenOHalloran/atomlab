// Teksterne i bogen om Isaac Newton, stenen og Månen (docs/drejebog-newton.md, valgene i afsnit 16 er taget af orkestratoren
// 22. december 2026). Kilderne står i docs/fakta-videnskabsfolk/newton.md og i drejebogens afsnit 14. Uden DOM, så testene
// i Node kan læse dem.
//
// N1 (22. december 2026): forsiden. Kun de opslag, der er bygget, står i OPSLAG (E20 fund 6, stilguiden A9).
// N2 (22. december 2026): turens trin 1-2 (forløbet i js/data/forloeb/newton.js, tegningen i js/bog/newton.js) og banerne
// bag den: kast(fart), kastR, stedEfter og omgangTekst.
// N3 (22. december 2026): turens trin 3 "Ud til Månen" (tegningen i js/bog/newton-ud.js) og cirkelbanerne bag den.
// N3b (23. december 2026): turens trin 4 "To ure" (tegningen i js/bog/newton-ure.js) og de to fald (stenFald og måneFald).
// N5a (23. december 2026): siderne fra 1687 og tegningen fra 1728 (BOGEN).
// N5b (23. december 2026): "Om Newton" (OM).
import { fastTal, vælgTrin } from '../levende-tal.js';

// Bjergets top på vignetten, målt i jordradier fra Jordens midte: alt for højt, også på kobberstikket fra
// 1728 (1,17), men vignetten er så lille, at buerne ellers forsvinder i Jordens kant
export const BJERG_TOP = 1.35;

// Stenens bane fra bjergets top til det sted på jorden, der er v grader rundt fra bjerget, som punkter (x, y) i jordradier
// fra Jordens midte (y er nedad som på skærmen). Banen er et stykke af en ellipse med Jordens midte i brændpunktet og
// toppen som det fjerneste punkt: r(θ) = top · (1 − e) / (1 − e · cos θ), hvor e er valgt, så r(v) = 1
export function kasteBue(v, top = BJERG_TOP, trin = 24) {
  const slut = v * Math.PI / 180, e = (top - 1) / (top - Math.cos(slut));
  return Array.from({ length: trin + 1 }, (_, i) => {
    const t = slut * i / trin, r = top * (1 - e) / (1 - e * Math.cos(t));
    return [r * Math.sin(t), -r * Math.cos(t)];
  });
}

export const FORSIDE = {
  // Bogens røde tråd (drejebogen afsnit 2): alle fem opslag svarer på dette spørgsmål
  spørgsmål: 'Hvorfor falder Månen ikke ned?',
  // Vignetten (drejebogen afsnit 3 og 4, bjergTegning i js/bog.js): Jorden med bjerget V, tre buer og Månen som en prik,
  // tegnet om efter figuren i "A Treatise of the System of the World" (London 1728). Månen er ikke med på Newtons figur,
  // og i det rigtige forhold ville den stå 60 jordradier væk. Teksten siger ikke, at den falder: Det er turens svar
  bjerg: {
    bjerg: 'V',
    måne: 'Månen',
    top: BJERG_TOP,
    buer: [38, 78, 135].map((v) => kasteBue(v)),
    tekst: 'Et højt bjerg på Jorden, tegnet efter en figur i en af Newtons bøger. Månen er i virkeligheden meget længere væk.',
    alt: 'En tegning i blæk: Jorden som en skraveret kugle med et højt bjerg på toppen, mærket V. Tre buer går fra bjerget ned til jorden, hver længere end den forrige. Til højre er Månen en lille prik.',
  },
  navn: 'Isaac Newton',
  // I vores kalender: født 4. januar 1643 (25. december 1642 efter den gamle engelske) og død 31. marts 1727
  liv: '1643-1727',
  portrætTekst: 'Malet af Godfrey Kneller i 1689. Newton var 46.',
  portrætAlt: 'Isaac Newton med langt, gråt hår og en åben, hvid krave. Han ser alvorligt til siden, tegnet som et gammelt kobberstik.',
  begynd: 'Begynd',
  // Introduktionen (drejebogen afsnit 4, fem sætninger). Rettet i N1: Drejebogen skrev, at Halley spurgte, "hvilken kraft der
  // styrer planeterne". Han spurgte om banen, når Solen trækker i planeten (De Moivres notat fra 1727, Newton Project
  // OTHE00034: "what he thought the Curve would be that would be described by the Planets supposing the force of
  // attraction towards the Sun ..."). Newton svarede en ellipse. Besøget var sandsynligvis i august, derfor kun "1684"
  intro: {
    sted: 'Cambridge, 1684',
    tekst: 'Isaac Newton er 41 år og professor i matematik. En dag får han besøg af astronomen Edmond Halley, der spørger, hvilken bane en planet får, når Solen trækker i den. Newton har svaret, og Halley får ham til at skrive en hel bog om det. Slipper du en sten, falder den lige ned. Men Månen bliver hængende deroppe, nat efter nat, så hvad er forskellen?',
  },
};

export const OPSLAG = [
  { id: 'forside', slags: 'forside' },
  // Turen (N2 trin 1-2, N3 trin 3 og N3b trin 4): forløbet kører i dette opslag med tegningen fra js/bog/newton.js. Bagefter er
  // opslaget et lille laboratorium
  { id: 'fortaelling', slags: 'scene', titel: 'Stenen og Månen' },
  // Gåden (N4): reglen for tyngden findes ved at prøve den mod Månens fald (js/bog/newton-gaade.js, lavGåde)
  { id: 'gaaden', slags: 'scene', titel: 'Månetesten' },
  // Bogen selv (N5a): fire sider med otte glødende steder
  { id: 'bogen', slags: 'sider', titel: 'Bogen fra 1687' },
  // Afslutningen (N5b): to tal, tre sætninger, fire spørgsmål og Gør det selv
  { id: 'om', slags: 'om', titel: 'Om Newton' },
];

// Vejene fra "Det så du". Månetesten er den vigtige vej. her: man bliver i opslaget, som er laboratoriet (js/opdagelser.js)
export const VEJE = {
  sætning: 'Men hvor meget svagere er tyngden ude ved Månen? Det kan du selv finde ud af.',
  veje: [
    { tekst: 'Regn efter som Newton', opslag: 'gaaden', primær: true },
    { tekst: 'Kast flere sten', her: true },
    { tekst: 'Tag turen igen', igen: true },
  ],
};

// Laboratoriet efter turen: kapitlerne som valg (stilguiden B7), "Kast" er standard. Linjen ved
// "Kast" siger ikke, hvad der sker ved 9, 10 og 11 km/s: Det er det, man selv finder (stilguiden C3). nået, uden og tændt er
// svarene, når man har gjort det
export const FRI = {
  igen: 'Fortæl det igen',
  kapitler: [
    { id: 'kast', tekst: 'Kast', linje: 'Træk ringen tilbage, og slip. Jo længere, jo mere fart.' },
    {
      id: 'ud', tekst: 'Ud til Månen', kontakt: 'Tyngde', linje: 'Træk ringen ud og ind, og se, hvad der sker med farten.',
      nået: 'Herude er stenen lige så længe om en omgang som Månen.',
      uden: { sten: 'Uden tyngde farer stenen lige ud og bliver væk.', måne: 'Uden tyngde farer Månen lige ud og bliver væk.' },
    },
    {
      // Skiltene i billedet står også her, for de er de samme i turen. De to faldstreger er i samme skala: Det er Månen
      // (3.474 km bred) og dens vej (61 km på et minut), der er tegnet for små, ikke faldet, der er tegnet for stort
      id: 'ure', tekst: 'To ure', knap: 'Slip begge', linje: 'Slip stenen og Månen på samme tid, og se de to ure.',
      nået: 'Begge faldt 4,9 meter: stenen på ét sekund og Månen på ét minut.',
      ure: { sten: { navn: 'Stenen', tid: 'ét sekund', vist: 'vist langsomt' }, måne: { navn: 'Månen', tid: 'ét minut', vist: 'vist hurtigt' } },
      skilte: { uden: 'uden tyngde', ned: 'mod Jorden', sten: 'på ét sekund', måne: 'på ét minut', snyd: ['Månen og dens vej er', 'tegnet meget for små'] },
      alt: 'To billeder ved siden af hinanden. Til venstre et lille tårn med en sten, der kan falde 4,9 meter, og et ur på ét sekund. Til højre Månen på vej frem ad en stiplet linje og et ur på ét minut.',
    },
  ],
  knapper: { ned: 'Langsommere', kast: 'Kast', op: 'Hurtigere' },
};

// ---------- Stenens baner (turens trin 1-2 og laboratoriet) ----------
// Regnet uden luft og uden Jordens drejning (Newton: "that there is no air about the Earth"), med Jordens masse samlet i
// midten. Bjerget er 510 km højt (0,08 jordradier). Længder i kilometer, tider i sekunder, vinkler i radianer med uret fra
// bjerget. Under 7,46 km/s lander stenen, op til 10,76 km/s er banen lukket, og derover kommer den aldrig tilbage
export const GM = 398600; // km³/s², Jordens tyngde
export const JORD_R = 6371;
export const BJERG_KM = 510;
const R0 = JORD_R + BJERG_KM;

// Et vandret kast fra bjergets top med farten fart (km/s). q er banens excentricitet med fortegn: negativ, når bjerget er det
// fjerneste punkt (farten er for lille til en cirkel), og positiv, når det er det nærmeste. slags: 'lander', 'bane' eller
// 'væk'. vinkel og km: landingsstedet (rundt langs jorden fra bjergets fod). tid: faldet eller en hel omgang. fjernest: hvor
// langt væk fra Jordens midte banen når
export function kast(fart) {
  const q = fart * fart * R0 / GM - 1, p = R0 * (1 + q);
  const k = { fart, q, p, slags: 'bane', vinkel: null, km: null, tid: Infinity, fjernest: q >= 1 ? Infinity : q > 0 ? p / (1 - q) : R0 };
  if (q >= 1) k.slags = 'væk';
  else if (q < 0 && p / (1 - q) < JORD_R) { // det nærmeste punkt ligger inde i Jorden
    k.slags = 'lander';
    k.vinkel = Math.acos((p / JORD_R - 1) / q);
    k.km = k.vinkel * JORD_R;
    k.tid = tidTil(k, k.vinkel);
  } else k.tid = omløb(k);
  return k;
}
const halvakse = (k) => k.p / (1 - k.q * k.q);
const omløb = (k) => 2 * Math.PI * Math.sqrt(halvakse(k) ** 3 / GM);

// Afstanden til Jordens midte, når stenen er v rundt fra bjerget
export const kastR = (k, v) => k.p / (1 + k.q * Math.cos(v));

// Tiden fra kastet til vinklen v (0 til 2π) i en lukket bane (Keplers ligning, regnet fra kastet: E er 0 ved bjerget)
function tidTil(k, v) {
  const E = 2 * Math.atan2(Math.sqrt(1 - k.q) * Math.sin(v / 2), Math.sqrt(1 + k.q) * Math.cos(v / 2));
  return (E - k.q * Math.sin(E)) * omløb(k) / (2 * Math.PI);
}

// Vinklen, stenen er nået til efter t sekunder. En sten, der lander, bliver liggende, og i en lukket bane tæller vinklen
// videre over 2π. q med fortegn giver den samme ligning i begge ender af ellipsen: M = E − q · sin E
export function vinkelEfter(k, t) {
  if (k.slags === 'lander' && t >= k.tid) return k.vinkel;
  if (k.slags === 'væk') {
    const M = t * Math.sqrt(GM / Math.abs(halvakse(k)) ** 3);
    let F = Math.asinh(M / k.q);
    for (let i = 0; i < 30; i++) F -= (k.q * Math.sinh(F) - F - M) / (k.q * Math.cosh(F) - 1);
    return 2 * Math.atan(Math.sqrt((k.q + 1) / (k.q - 1)) * Math.tanh(F / 2));
  }
  const alt = 2 * Math.PI * t / omløb(k), hele = Math.floor(alt / (2 * Math.PI)), M = alt - hele * 2 * Math.PI;
  let E = M + k.q * Math.sin(M);
  for (let i = 0; i < 30; i++) E -= (E - k.q * Math.sin(E) - M) / (1 - k.q * Math.cos(E));
  const v = 2 * Math.atan2(Math.sqrt(1 + k.q) * Math.sin(E / 2), Math.sqrt(1 - k.q) * Math.cos(E / 2));
  return hele * 2 * Math.PI + v;
}

// Tallene i ord: landingen rundes til hele hundrede kilometer ("2.200 km") og omgangen til hele minutter (hele timer over fem)
export const kmTekst = (km) => `${String(Math.round(km / 100) * 100).replace(/\B(?=(\d{3})+$)/g, '.')} km`;
export function omgangTekst(sek) {
  if (sek > 5 * 3600) return `ca. ${Math.round(sek / 3600)} timer`;
  const min = Math.round(sek / 60), t = Math.floor(min / 60), m = min % 60;
  return `${t} ${t === 1 ? 'time' : 'timer'}${m ? ` og ${m} ${m === 1 ? 'minut' : 'minutter'}` : ''}`;
}

// ---------- Ud til Månen (turens trin 3) ----------
// Cirkelbaner om Jorden i afstanden r (jordradier fra Jordens midte). Månen er i gennemsnit 384.400 km væk (60,3 jordradier).
// En lille sten er dér 27,4 døgn om en omgang, og Månen er 27,3, fordi den selv trækker lidt i Jorden
export const TOP_R = R0 / JORD_R; // bjergets top, hvor stenen starter
export const MÅNE_AFSTAND = 60.3;
export const MÅNE_RADIUS = 1737 / JORD_R; // Månens egen radius i jordradier
export const cirkelFart = (r) => Math.sqrt(GM / (r * JORD_R)); // km/s
export const cirkelTid = (r) => 2 * Math.PI * Math.sqrt((r * JORD_R) ** 3 / GM); // sekunder
// Ringen trækkes logaritmisk: u går fra 0 (bjerget) til 1 (Månen), og hver fordobling af afstanden er lige lang
export const udTil = (u) => TOP_R * (MÅNE_AFSTAND / TOP_R) ** u;
export const udFra = (r) => Math.log(r / TOP_R) / Math.log(MÅNE_AFSTAND / TOP_R);
// De to levende tal (stilguiden A10): farten med én decimal, og en omgang i timer med én decimal eller i hele døgn (op ved to
// døgn, ned først under 1,8). forrige: trinet sidst (0 timer, 1 døgn)
export const fartTal = (r) => fastTal(cirkelFart(r), 1);
export function omløbDele(sek, forrige = -1) {
  const trin = vælgTrin(sek, [48 * 3600], forrige);
  return trin ? { tal: String(Math.round(sek / 86400)), enhed: 'døgn', trin } : { tal: fastTal(sek / 3600, 1), enhed: 'timer', trin };
}

// ---------- To ure (turens trin 4) ----------
// Hvor langt noget er faldet, i meter efter t sekunder. Stenen: ½ · g · t² ved jorden. Månen er regnet ud fra banen alene
// (så langt er cirklen væk fra den lige linje efter t sekunder: v² t² / 2r med v = 2πr / T) og ikke ud fra tyngden: At de to
// passer, er netop Newtons test (Principia 1687, bog 3, sætning 4: 15 1/12 Paris-fod begge steder)
export const TYNGDE = 9.81; // m/s²
export const MÅNE_METER = 384400e3; // Månens afstand i gennemsnit
export const MÅNE_OMLØB = 27.32 * 86400; // sekunder
export const stenFald = (t) => TYNGDE * t * t / 2;
export const måneFald = (t) => 2 * Math.PI ** 2 * MÅNE_METER * t * t / MÅNE_OMLØB ** 2;
export const faldTekst = (m) => `${fastTal(m, 1)} m`;

// ---------- Månetesten (gåden, N4) ----------
// Med Newtons egne tal (Principia 1687, bog 3, sætning 4, s. 406-407): Jorden er 123.249.600 Paris-fod rundt, Månen er 39.343
// minutter om en omgang, og en sten falder 15 1/12 fod på ét sekund. En Paris-fod er 32,48 cm (ikke den engelske på 30,5).
// Længderne er i meter
export const PARIS_FOD = 0.32484;
export const JORD_FOD = 123249600; // hele vejen rundt om Jorden
export const OMLØB_MIN = 27 * 1440 + 7 * 60 + 43; // 39.343 minutter
const STEN_FOD = 15 + 1 / 12;
// Så langt trækker tyngden på ét minut, når den er n gange svagere end ved jorden (60 · 60 gange så langt som på et sekund)
export const svagtFald = (n) => STEN_FOD * PARIS_FOD * 3600 / n;
// Det samme i afstanden r (jordradier fra Jordens midte), når tyngden aftager med afstanden gange sig selv
export const tyngdeFald = (r) => svagtFald(r * r);
// Så langt falder Månen på ét minut, regnet ud fra banen alene: vejen gange sig selv, delt med to gange afstanden
export const baneFald = (r) => {
  const vej = r * JORD_FOD / OMLØB_MIN, afstand = r * JORD_FOD / (2 * Math.PI);
  return vej * vej / (2 * afstand) * PARIS_FOD;
};
// Del 1: de tre brikker. Kun 60 · 60 passer
export const BRIKKER = [60, 60 ** 2, 60 ** 3];
// Del 2 (N4b): Månens afstand i jordradier, som Newton opregner dem på s. 406. under og skub er navnets plads ved linealen
export const STEDER = [
  { navn: 'Tycho', tal: '56½', r: 56.5 },
  { navn: 'De fleste', tal: '59', r: 59, under: true, skub: -1 },
  { navn: 'Vendelin', tal: '60', r: 60 },
  { navn: 'Kopernikus', tal: '60⅓', r: 60 + 1 / 3, under: true, skub: 1 },
  { navn: 'Kircher', tal: '62½', r: 62.5 },
];
// Et fald i ord: "8 cm", "4,9 m" og "294 m"
export const langtTekst = (m) => (m < 1 ? `${Math.round(m * 100)} cm` : m < 100 ? faldTekst(m) : `${Math.round(m)} m`);

export const GÅDE = {
  forord: {
    sted: 'London, 1687',
    tekst: 'Newtons bog er trykt. På en halv side prøver han sin idé af: Er det den samme kraft, der trækker i stenen og i Månen? Han kender to tal. En sten falder 4,9 meter på ét sekund, det har Huygens målt. Og Månen er 27 døgn, 7 timer og 43 minutter om at komme rundt.',
    lille: 'Nu er det din tur.',
    knap: 'Prøv månetesten',
  },
  alt: 'To streger hænger ned fra den samme linje. Den venstre viser, hvor langt Månen falder på ét minut: 4,9 meter. Den højre viser, hvor langt tyngden ville trække den, når du har valgt en brik.',
  brikker: ['60 gange svagere', '60 · 60 gange svagere', '60 · 60 · 60 gange svagere'],
  // Skiltene på tegningen (to rækker). snyd siger, hvad der er tegnet for småt (N3b)
  skilte: { måne: ['Så langt falder', 'Månen på ét minut'], tyngde: ['Så langt ville', 'tyngden trække den'], snyd: 'Månen er tegnet meget for lille' },
  linjer: {
    start: 'Månen er 60 gange så langt fra Jordens midte som stenen. Hvor meget svagere er tyngden derude? Træk en brik op til den tomme streg.',
    // Svarene efter brikkerne: stregen viser det, og linjen siger det uden "forkert" (stilguiden B5)
    svar: ['294 meter! Så ville Månen falde langt mere, end den gør. Tyngden må være svagere.', '60 · 60 = 3.600 gange svagere. Dobbelt så langt væk er tyngden fire gange så svag, og tre gange så langt væk er den ni gange så svag.', 'Kun 8 centimeter. Så ville Månen næsten ikke falde. Så svag er tyngden ikke.'],
  },
  // Broen til del 2 (N4b). jordradier forklares her, for ordet står på linealen
  bro: { tekst: 'Vi regnede med, at Månen er 60 jordradier væk (60 gange så langt fra Jordens midte som os). Passer det? Astronomerne var ikke enige.', knap: 'Hvor langt væk er Månen?' },
  del2: {
    alt: 'Månen ligger på en lineal med fem afstande. Under den hænger to streger, og kun enderne kan ses: så langt falder Månen på ét minut, og så langt ville tyngden trække den.',
    greb: 'Månen på linealen',
    enhed: 'jordradier væk',
    skilte: { måne: ['Så langt falder', 'Månen på ét minut'], tyngde: ['Så langt ville', 'tyngden trække den'], snyd: 'Kun stregernes ender er vist, forstørret', jord: 'Jorden' },
    start: 'I Newtons bog står der fem afstande. Er de to streger også lige lange ved nogen af de andre? Træk Månen langs linealen.',
    // Linjen, når Månen ligger stille: ved et mærke (som STEDER), mellem dem (før og efter 60), og når stregerne mødes
    svar: {
      0: 'Tycho sagde 56½. Så ville tyngden trække Månen længere ned, end den falder.',
      1: 'De fleste sagde 59. Næsten, men tyngden trækker stadig lidt for langt.',
      3: 'Kopernikus sagde 60⅓. Meget tæt på, men nu trækker tyngden en lille smule for kort.',
      4: 'Kircher sagde 62½. Så ville tyngden slet ikke trække så langt, som Månen falder.',
      før: 'Her ville tyngden trække Månen længere ned, end den falder.',
      efter: 'Her ville tyngden ikke trække så langt, som Månen falder.',
      // Med tal fra i dag: Trækker kun Jorden, giver 27,32 døgn 60,1 jordradier. Med Månens masse 60,4. Målt 60,3.
      // Kort, for på en lille telefon er der kun plads til to linjer, før man skal rulle
      mødes: 'Kun ved 60 mødes de. I dag måler vi 60,3 jordradier, så Kopernikus var tættest på. Månen trækker nemlig også lidt i Jorden.',
    },
  },
  // "Se regnestykket" (N4b): Newtons tal fra s. 406-407 og tal fra i dag. linje er i opmærkningen til matte(), hvor \l{nøgle}{…}
  // er et tal, der glider med til det næste trin. Regnet efter i tests/opdagelser.mjs
  regn: {
    titel: 'Se regnestykket',
    næste: 'Næste trin',
    forrige: 'Et trin tilbage',
    forfra: 'Forfra',
    valg: [
      {
        navn: 'Newtons tal',
        trin: [
          { linje: '\\l{jord}{123.249.600} fod', tekst: 'Så langt er der rundt om Jorden, målt i franske fod (en fod var 32,5 cm).' },
          { linje: '\\l{g}{60} \\l{o}{·} \\l{jord}{123.249.600} \\l{lig}{=} \\l{vej}{7.394.976.000} fod', tekst: 'Månen er 60 gange så langt fra Jordens midte. Så er dens vej rundt også 60 gange så lang.' },
          { linje: '\\l{vej}{7.394.976.000} \\l{o}{÷} \\l{min}{39.343} \\l{lig}{≈} \\l{fart}{188.000} fod', tekst: '27 døgn, 7 timer og 43 minutter er 39.343 minutter. Så langt kommer Månen på ét minut: 61 km.' },
          { linje: '\\b{\\l{fart}{188.000} · 188.000}{2 · 1.177.000.000} \\l{lig}{≈} \\l{fald}{\\f{svar}{15 fod}}', tekst: 'Så langt falder Månen på det minut: vejen gange sig selv, delt med to gange afstanden til Jordens midte.' },
          { linje: '\\l{fald}{\\f{svar}{15 fod}} \\l{lig}{=} \\f{svar}{4,9 m}', tekst: 'En sten falder også 15 fod, men på ét sekund. På ét minut ville den nå 60 · 60 gange så langt. Ude ved Månen er tyngden 60 · 60 gange svagere, så det går lige op.' },
        ],
        note: 'Helt ærligt: Månens fald bliver 4,88 meter og stenens 4,90, så de er næsten ens. Newton regnede, som om Jorden står stille. Men Månen trækker også lidt i Jorden, og regner man det med, bliver afstanden 60½ jordradier. Det skrev han selv på s. 407.',
      },
      {
        navn: 'Tal fra i dag',
        trin: [
          { linje: '\\l{afst}{384.400} km', tekst: 'Så langt er Månen i gennemsnit fra Jordens midte. Det er 60,3 jordradier.' },
          { linje: '2 · π · \\l{afst}{384.400} \\l{lig}{≈} \\l{vej}{2.415.000} km', tekst: 'Så lang er Månens vej rundt om Jorden, når vi tegner den som en cirkel.' },
          { linje: '\\l{vej}{2.415.000} km \\l{o}{÷} 27,32 døgn \\l{lig}{≈} \\l{fart}{1.023} m/s', tekst: 'Månen farer af sted med godt en kilometer i sekundet.' },
          { linje: '\\b{\\l{fart}{1.023} · 1.023}{2 · 384.400.000} \\l{lig}{≈} \\l{fald}{\\f{svar}{0,00136 m}}', tekst: 'Så langt falder den på ét sekund: kun 1,4 millimeter.' },
          { linje: '\\l{fald}{\\f{svar}{0,00136 m}} · 60 · 60 \\l{lig}{≈} \\f{svar}{4,9 m}', tekst: 'Et minut er 60 sekunder, og så falder den 60 · 60 gange så langt. Det er lige så langt, som en sten falder på ét sekund.' },
        ],
        note: 'Helt ærligt: Månens bane er ikke en helt rund cirkel, så nogle gange er den tættere på og andre gange længere væk.',
      },
    ],
  },
  // Newtons eget argument på s. 407. Kommer til sidst, efter del 2
  efter: { titel: 'Hvad nu hvis det var to forskellige kræfter?', tekst: 'Så ville begge trække i stenen, og den ville falde dobbelt så hurtigt. Det gør den ikke, skrev Newton. Altså er det den samme kraft.' },
  videre: 'Se det i bogen fra 1687',
  løstFør: 'du har løst den før ✓',
  igen: 'Prøv igen',
};

// ---------- Bogen fra 1687 (N5a, drejebogen afsnit 7) ----------
// Principia (London 1687), Smithsonian Libraries' eksemplar (CC0), og tegningen fra A Treatise of the System of the World
// (London 1728), Wellcome Library (Public Domain Mark). Begge i KILDER.md, lavet med lav_bogsider.py newton. felter er stedets
// firkanter i % af billedet [venstre, top, bredde, højde], målt med blækket i rækker. Teksten er læst på siderne og ikke i
// OCR'en: det lange s er s, æ er ae, og accenterne er udeladt. Oversættelserne er vores egne
// (docs/fakta-videnskabsfolk/newton-tekster.md). gaa og knap: et link til en anden bog under forklaringen (js/bog.js)
export const BOGEN = {
  titel: 'Bogen fra 1687',
  intro: 'Philosophiae Naturalis Principia Mathematica (Naturens matematiske principper) blev trykt i London i 1687. Den er på latin, og den er svær. Newton skrev selv, at han først lavede en let udgave, så flere kunne læse den. Den sidste side her er fra den.',
  næste: 'Næste side',
  sidst: 'Men hvad betød det?',
  vælg: 'Tryk på et sted, der lyser. Så kommer Newtons tekst og vores oversættelse.',
  stedLatin: 'Latin',
  stedDansk: 'På dansk',
  sprog: 'la',
  sider: [
    {
      id: 's403', fane: 'Galileis måner', fil: 'billeder/biblioteket/newton-s403.webp', b: 1000, h: 1452,
      alt: 'Side 403: øverst en tabel med tider og afstande for Jupiters fire måner og under den latin om planeterne.',
      om: 'Først viser Newton, at Jupiters fire måner følger en regel. Det er dem, Galilei fandt 77 år før.',
      steder: [
        {
          id: 'tabellen', navn: 'De fire måner', felter: [[30.9, 7.9, 36.7, 2.9], [6.5, 12.4, 87, 3.3], [26.5, 17.1, 45.9, 3], [2.4, 21.4, 94.1, 20.5]],
          latin: 'Satellitum tempora periodica. … Distantiae Satellitum a centro Jovis.',
          dansk: 'Månernes omløbstider (så lang tid er de om en omgang) … Månernes afstand fra Jupiters midte. Den første tid er Io: 1 døgn, 18 timer og 28⅗ minut. I dag måler man næsten det samme.',
          gaa: 'opdagelser:galilei', knap: 'Læs Galileis bog',
        },
        {
          id: 'kepler', navn: 'Keplers regel', felter: [[7.3, 76.4, 81, 3.1]],
          latin: 'Haec a Keplero inventa ratio in confesso est apud omnes.',
          dansk: 'Dette forhold, som Kepler fandt, er alle enige om. (Jo længere ude en planet er, jo længere tid er den om en omgang, efter en fast regel. Jupiters måner følger den samme regel.)',
        },
      ],
    },
    {
      id: 's406', fane: 'Månen slippes', fil: 'billeder/biblioteket/newton-s406.webp', b: 1000, h: 1452,
      alt: 'Side 406: en side latin med overskriften Prop. IV. Theor. IV. i midten og Månens afstand, 59, 60, 60 og en tredjedel, 62 og en halv og 56 og en halv, under den.',
      om: 'Så tager han Månen, stopper den og slipper den i tankerne. Her står også de fem afstande fra Månetesten.',
      steder: [
        {
          id: 'saetning', navn: 'Månen holdes i banen', felter: [[2.4, 38.6, 94, 3.2], [6.5, 41.4, 42.4, 2.8]],
          latin: 'Lunam gravitare in terram, & vi gravitatis retrahi semper a motu rectilineo, & in orbe suo retineri.',
          dansk: 'Månen er tung mod Jorden, og tyngdens kraft trækker den hele tiden væk fra den lige bevægelse og holder den i dens bane.',
        },
        {
          id: 'slippes', navn: 'Hvis Månen blev sluppet', felter: [[89.5, 85.7, 6.7, 2.3], [2.1, 88.4, 94, 2.9], [1.9, 91.2, 94.3, 2.9], [1.8, 94, 76.3, 2.9]],
          latin: '& si Luna motu omni privari fingatur, ac dimitti ut, urgente vi illa omni qua in Orbe suo retinetur, descendat in terram; haec spatio minuti primi cadendo describet pedes Parisienses 15 1⁄12.',
          dansk: 'Forestil dig, at Månen mistede al sin fart og blev sluppet, så hele den kraft, der holder den i banen, trak den ned mod Jorden. Så ville den på ét minut falde 15 1⁄12 Paris-fod. (En Paris-fod var 32,5 cm, så det er 4,9 meter.)',
        },
      ],
    },
    {
      id: 's407', fane: 'Den samme kraft', fil: 'billeder/biblioteket/newton-s407.webp', b: 1000, h: 1452,
      alt: 'Side 407: latin med tallene 60 x 60 og 15 og en tolvtedel, navnet Hugenius i kursiv og længere nede overskriften Prop. V. Theor. V.',
      om: 'Stenens tal kom fra Huygens. Det var det samme.',
      steder: [
        {
          id: 'hugenius', navn: 'Huygens\' tal', felter: [[12, 24.4, 83.5, 2.8], [1.5, 27.2, 94.2, 3], [1.8, 30.1, 94, 2.9], [1.8, 32.9, 20.8, 2.4]],
          latin: 'Atqui corpora in regionibus nostris vi gravitatis cadendo describunt tempore minuti unius secundi pedes Parisienses 15 1⁄12, uti Hugenius, factis pendulorum experimentis & computo inde inito, demonstravit',
          dansk: 'Men her hos os falder ting på grund af tyngden 15 1⁄12 Paris-fod på ét sekund, som Huygens har vist med forsøg med penduler og beregninger ud fra dem.',
          gaa: 'opdagelser:huygens', knap: 'Læs Huygens\' bog',
        },
        {
          id: 'samme', navn: 'Det samme som tyngde', felter: [[23.2, 32.9, 72.6, 2.7], [1.9, 35.6, 63.8, 2.9]],
          latin: '& propterea vis qua Luna in orbe suo retinetur, illa ipsa est quam nos gravitatem dicere solemus.',
          dansk: 'Og derfor er den kraft, der holder Månen i dens bane, netop den, vi plejer at kalde tyngde.',
        },
      ],
    },
    {
      id: 'bjerget', fane: 'Stenen fra bjerget', fil: 'billeder/biblioteket/newton-bjerget.webp', b: 1000, h: 1112,
      alt: 'Et kobberstik fra 1728: Jorden som en skraveret kugle med et bjerg på toppen, mærket V. Buer går fra bjerget ned til D, E, F og G, én går hele vejen rundt, og udenom er to større ringe.',
      om: 'Tegningen er fra den lette udgave. Den kom først på tryk i 1728, året efter Newtons død. Her er den på engelsk.',
      // Tegningen har ingen tekst selv, så boksen siger, at teksten står på siderne ved siden af (fælden fra Rømer)
      linjer: {
        titel: 'Teksten til tegningen (s. 5-7)', linje: 'Den står på siderne før og efter tegningen.',
        note: 'Newton skrev den lette udgave på latin, og her er den engelske oversættelse, der blev trykt i London i 1728. Den danske er vores egen. Det lange s (ſ) er skrevet som s, og gamle stavemåder står som i bogen: encreased, area\'s og highths.',
      },
      steder: [
        {
          id: 'buerne', navn: 'Stenens baner', felter: [[51, 15.9, 26.5, 27.2]], sprog: 'en', mærke: 'Engelsk',
          latin: 'V D, V E, V F, the curve lines which a body would describe, if projected in an horizontal direction from the top of an high mountain, successively with more and more velocity.',
          dansk: 'VD, VE og VF er de buede linjer, en ting ville følge, hvis den blev kastet vandret fra toppen af et højt bjerg med mere og mere fart. (Det er dem, du selv kastede. V er bjergets top, og C er Jordens midte. De to yderste ringe er ting, der bliver kastet fra endnu større højder.)',
        },
        {
          id: 'rundt', navn: 'Hele vejen rundt', felter: [[17.6, 21.9, 17.2, 42.3], [34.8, 64.5, 31.4, 4.6]], sprog: 'en', mærke: 'Engelsk',
          latin: 'it would reach at last quite beyond the circumference of the Earth, and return to the mountain from which it was projected.',
          dansk: 'Til sidst ville den nå helt ud over Jordens rand og komme tilbage til det bjerg, den blev kastet fra.',
        },
      ],
    },
  ],
  // Rækkerne til tegningen er engelske (sprog: 'en'), og felterne hedder latin som i de andre bøger
  linjer: {
    titel: 'Linje for linje',
    linje: 'Hele teksten på latin og dansk, sætning for sætning.',
    note: 'Oversættelsen fra latin er vores egen. De engelske oversættelser, man kan købe, bygger på en senere udgave, hvor Newton havde ændret både tekst og tal. Det lange s (ſ) er skrevet som s, og accenterne er udeladt.',
    rækker: [
      { side: 's403', linjer: 'Øverst', latin: 'Satellitum tempora periodica. 1d. 18h. 28′⅗. 3d. 13h. 17′ 9⁄10. 7d. 3h. 59′⅗. 16d. 18h. 5′⅕.', dansk: 'Månernes omløbstider: 1 døgn, 18 timer og 28⅗ minut. 3 døgn, 13 timer og 17 9⁄10 minut. 7 døgn, 3 timer og 59⅗ minut. 16 døgn, 18 timer og 5⅕ minut. (Det er Io, Europa, Ganymedes og Callisto.)' },
      { side: 's403', linjer: 'Tabellen', latin: 'Distantiae Satellitum a centro Jovis. Ex Observationibus Cassini 5 · 8 · 13 · 23. Borelli 5⅔ · 8⅔ · 14 · 24⅔. Tounlei per Micromet. 5,51 · 8,78 · 13,47 · 24,72. Flamstedii per Microm. 5,31 · 8,85 · 13,98 · 24,23. Flamst. per Eclips. Satel. 5,578 · 8,876 · 14,159 · 24,903. Ex temporibus periodicis. 5,578 · 8,878 · 14,168 · 24,968. Semidiam. Jovis.', dansk: 'Månernes afstand fra Jupiters midte, målt i Jupiter-radier. Hver række er en astronoms målinger: Cassini, Borelli, Towneley og Flamsteed, der både målte dem i kikkerten og brugte månernes formørkelser. Den nederste række er regnet ud fra omløbstiderne, og den passer næsten præcis med den lige over.' },
      { side: 's403', linjer: 'Under tabellen, linje 1-2', latin: 'Hypoth. VI. Planetas quinque primarios Mercurium, Venerem, Martem, Jovem & Saturnum Orbibus suis Solem cingere.', dansk: 'Hypotese 6 (noget, Newton går ud fra). De fem hovedplaneter Merkur, Venus, Mars, Jupiter og Saturn går i deres baner rundt om Solen.' },
      { side: 's403', linjer: 'Linje 3-6', latin: 'Mercurium & Venerem circa Solem revolvi ex eorum phasibus lunaribus demonstratur. Plena facie lucentes ultra Solem siti sunt, dimidiata e regione Solis, falcata cis Solem; per discum ejus ad modum macularum nonnunquam transeuntes.', dansk: 'At Merkur og Venus går rundt om Solen, ses på deres faser, der er som Månens. Når de er fulde, står de bag Solen, når de er halve, står de ud for den, og når de er et segl, står de foran den. Nogle gange går de hen over dens skive som pletter.' },
      { side: 's403', linjer: 'Linje 6-9', latin: 'Ex Martis quoque plena facie prope Solis conjunctionem, & gibbosa in quadraturis, certum est quod is Solem ambit. De Jove etiam & Saturno idem ex eorum phasibus semper plenis demonstratur.', dansk: 'Mars er fuld, når den på himlen står tæt ved Solen, og lidt mindre end fuld, når den står en kvart omgang fra Solen, så det er sikkert, at den går rundt om Solen. For Jupiter og Saturn ses det samme på, at de altid er fulde.' },
      { side: 's403', linjer: 'Linje 10-12', latin: 'Hypoth. VII. Planetarum quinque primariorum, & (vel Solis circa Terram vel) Terrae circa Solem tempora periodica esse in ratione sesquialtera mediocrium distantiarum a Sole.', dansk: 'Hypotese 7. De fem hovedplaneters omløbstider, og (enten Solens om Jorden eller) Jordens om Solen, vokser som middelafstanden til Solen i halvanden potens. (Omløbstiden gange sig selv følger altså afstanden gange sig selv to gange.)' },
      { side: 's403', linjer: 'Linje 13-15', latin: 'Haec a Keplero inventa ratio in confesso est apud omnes. Eadem utique sunt tempora periodica, eaedemque orbium dimensiones, sive Planetae circa Terram, sive iidem circa Solem revolvantur.', dansk: 'Dette forhold, som Kepler fandt, er alle enige om. Omløbstiderne og banernes størrelser er jo de samme, hvad enten planeterne går rundt om Jorden eller om Solen.' },
      { side: 's403', linjer: 'Linje 15-19', latin: 'Ac de mensura quidem temporum periodicorum convenit inter Astronomos universos. Magnitudines autem Orbium Keplerus & Bullialdus omnium diligentissime ex Observationibus determinaverunt: & distantiae mediocres, quae temporibus periodicis respondent, non', dansk: 'Om omløbstidernes længde er alle astronomer enige. Banernes størrelser har Kepler og Bullialdus bestemt mest omhyggeligt af alle ud fra målinger, og de middelafstande, der svarer til omløbstiderne, … (sætningen fortsætter på næste side: er næsten de samme som dem, de fandt)' },
      { side: 's406', linjer: 'Linje 1-4', latin: '(-)tur D, vis a qua motus talis oriatur, sit reciproce ut D 2 4⁄243, id est reciproce ut ea ipsius D dignitas, cujus index est 2 4⁄243, hoc est in ratione distantiae paulo majore quam duplicata inverse, sed quae vicibus 60¾ propius ad duplicatam quam ad triplicatam accedit.', dansk: '(Siden begynder midt i en sætning. D er Månens afstand fra Jordens midte.) … så aftager den kraft, der giver sådan en bevægelse, som D opløftet til 2 4⁄243. Det er en lille smule mere end D · D, men det er 60¾ gange tættere på D · D end på D · D · D.' },
      { side: 's406', linjer: 'Linje 4-6', latin: 'Tantillus autem accessus merito contemnendus est. Oritur vero ab actione Solis (uti posthac dicetur) & propterea hic negligendus est.', dansk: 'Så lille en forskel kan man med god grund se bort fra. Den kommer af, at Solen også trækker (det fortælles senere), og derfor springes den over her.' },
      { side: 's406', linjer: 'Linje 7-9', latin: 'Restat igitur ut vis illa, quae ad Terram spectat, sit reciproce ut D²; id quod etiam plenius constabit, conferendo hanc vim cum vi gravitatis, ut fit in Propositione sequente.', dansk: 'Altså må den kraft, der peger mod Jorden, aftage med D gange sig selv. Det bliver endnu tydeligere, når man sammenligner den med tyngden, og det sker i den næste sætning.' },
      { side: 's406', linjer: 'Sætning 4', latin: 'Prop. IV. Theor. IV. Lunam gravitare in terram, & vi gravitatis retrahi semper a motu rectilineo, & in orbe suo retineri.', dansk: 'Sætning 4. Månen er tung mod Jorden, og tyngdens kraft trækker den hele tiden væk fra den lige bevægelse og holder den i dens bane.' },
      { side: 's406', linjer: 'Under sætning 4, linje 1-4', latin: 'Lunae distantia mediocris a centro Terrae est semidiametrorum terrestrium, secundum plerosque Astronomorum 59, secundum Vendelinum 60, secundum Copernicum 60⅓, secundum Kircherum 62½, & secundum Tychonem 56½.', dansk: 'Månens middelafstand fra Jordens midte er i jordradier: 59 efter de fleste astronomer, 60 efter Vendelin, 60⅓ efter Kopernikus, 62½ efter Kircher og 56½ efter Tycho.' },
      { side: 's406', linjer: 'Linje 4-9', latin: 'Ast Tycho, & quotquot ejus Tabulas refractionum sequuntur, constituendo refractiones Solis & Lunae (omnino contra naturam Lucis) majores quam fixarum, idque scrupulis quasi quatuor vel quinque, auxerunt Parallaxin Lunae scrupulis totidem, hoc est quasi duodecima vel decima quinta parte totius parallaxeos.', dansk: 'Men Tycho, og alle, der følger hans tabeller over lysets brydning, regnede med, at luften bøjer lyset fra Solen og Månen mere end lyset fra fiksstjernerne (helt imod lysets natur), ca. fire eller fem bueminutter (et bueminut er 1/60 af en grad). Så blev Månens parallakse lige så meget for stor, altså ca. en tolvtedel eller en femtendedel. (Fiksstjerner er de almindelige stjerner. Parallaksen er, hvor meget Månen ser ud til at flytte sig, når man ser den fra to steder. Den bruger man til at regne afstanden ud.)' },
      { side: 's406', linjer: 'Linje 9-11', latin: 'Corrigatur iste error, & distantia evadet quasi 61 semidiametrorum terrestrium, fere ut ab aliis assignatum est.', dansk: 'Ret den fejl, og afstanden bliver ca. 61 jordradier, næsten som de andre har fundet.' },
      { side: 's406', linjer: 'Linje 11-15', latin: 'Assumamus distantiam mediocrem sexaginta semidiametrorum; & Lunarem periodum respectu fixarum compleri diebus 27, horis 7, minutis primis 43, ut ab Astronomis statuitur; atque ambitum Terrae esse pedum Parisiensium 123249600, uti a Gallis mensurantibus nuper definitum est:', dansk: 'Lad os sige, at middelafstanden er 60 jordradier, at Månen er 27 døgn, 7 timer og 43 minutter om en omgang i forhold til fiksstjernerne, som astronomerne har fundet, og at der er 123.249.600 Paris-fod rundt om Jorden, som franskmændene for nylig har målt.' },
      { side: 's406', linjer: 'Linje 15-18', latin: '& si Luna motu omni privari fingatur, ac dimitti ut, urgente vi illa omni qua in Orbe suo retinetur, descendat in terram; haec spatio minuti primi cadendo describet pedes Parisienses 15 1⁄12.', dansk: 'Forestil dig så, at Månen mistede al sin fart og blev sluppet, så hele den kraft, der holder den i banen, trak den ned mod Jorden. Så ville den på ét minut falde 15 1⁄12 Paris-fod.' },
      { side: 's407', linjer: 'Linje 1-3', latin: '(Colligitur) hoc ex calculo, vel per Propositionem xxxvi Libri primi, vel (quod eodem recedit) per Scholium Propositionis quartae ejusdem Libri, confecto.', dansk: 'Det får man ved at regne, enten med sætning 36 i første bog eller (det giver det samme) med noten til sætning 4 i den samme bog.' },
      { side: 's407', linjer: 'Linje 3-8', latin: 'Unde cum vis illa accedendo ad terram augeatur in duplicata distantiae ratione inversa, adeoque ad superficiem Terrae major sit vicibus 60 x 60 quam ad Lunam, corpus vi illa in regionibus nostris cadendo describere deberet spatio minuti unius primi pedes Parisienses 60 x 60 x 15 1⁄12, & spatio minuti unius secundi pedes 15 1⁄12.', dansk: 'Den kraft vokser, når man nærmer sig Jorden, omvendt som afstanden gange sig selv. Derfor er den 60 x 60 gange større ved Jordens overflade end ved Månen. En ting, der falder med den kraft her hos os, skulle altså falde 60 x 60 x 15 1⁄12 Paris-fod på ét minut og 15 1⁄12 fod på ét sekund.' },
      { side: 's407', linjer: 'Linje 8-11', latin: 'Atqui corpora in regionibus nostris vi gravitatis cadendo describunt tempore minuti unius secundi pedes Parisienses 15 1⁄12, uti Hugenius, factis pendulorum experimentis & computo inde inito, demonstravit:', dansk: 'Men her hos os falder ting på grund af tyngden 15 1⁄12 Paris-fod på ét sekund, som Huygens har vist med forsøg med penduler og beregninger ud fra dem.' },
      { side: 's407', linjer: 'Linje 11-12', latin: '& propterea vis qua Luna in orbe suo retinetur, illa ipsa est quam nos gravitatem dicere solemus.', dansk: 'Og derfor er den kraft, der holder Månen i dens bane, netop den, vi plejer at kalde tyngde.' },
      { side: 's407', linjer: 'Linje 12-15', latin: 'Nam si gravitas ab ea diversa est, corpora viribus utrisque conjunctis Terram petendo duplo velocius descendent, & spatio minuti unius secundi cadendo describent pedes Parisienses 30 1⁄6: omnino contra experientiam.', dansk: 'For var tyngden en anden kraft, ville ting blive trukket mod Jorden af begge kræfter på én gang og falde dobbelt så hurtigt. På ét sekund ville de falde 30 1⁄6 Paris-fod, og det strider helt mod det, vi ser.' },
      { side: 's407', linjer: 'Linje 16-20', latin: 'Calculus hic fundatur in Hypothesi quod Terra quiescit. Nam si Terra & Luna circa Solem moveantur, & interea quoque circa commune gravitatis centrum revolvantur: distantia centrorum Lunae ac Terrae ab invicem erit 60½ semidiametrorum terrestrium; uti computationem (per Prop. LX. Lib. I.) ineunti patebit.', dansk: 'Regnestykket går ud fra, at Jorden står stille. Hvis Jorden og Månen bevæger sig om Solen og samtidig går rundt om deres fælles tyngdepunkt, bliver afstanden mellem Månens og Jordens midte 60½ jordradier. Det kan man se, hvis man regner det ud (med sætning 60 i første bog).' },
      { side: 's407', linjer: 'Sætning 5', latin: 'Prop. V. Theor. V. Planetas circumjoviales gravitare in Jovem, & circumsolares in Solem, & vi gravitatis suae retrahi semper a motibus rectilineis, & in orbibus curvilineis retineri.', dansk: 'Sætning 5. Planeterne om Jupiter (månerne) er tunge mod Jupiter, og planeterne om Solen er tunge mod Solen. Deres tyngde trækker dem hele tiden væk fra den lige bevægelse og holder dem i krumme baner.' },
      { side: 's407', linjer: 'Under sætning 5', latin: 'Nam revolutiones Planetarum circumjovialium circa Jovem, & Mercurii ac Veneris reliquorumque circumsolarium circa Solem sunt Phaenomena ejusdem generis cum revolutione Lunae circa Terram; & propterea per Hypoth. II. a causis ejusdem generis dependent: praesertim cum demonstratum sit quod vires, a quibus revolutiones illae dependent, respiciant centra Jovis ac Solis, & re-', dansk: 'For når Jupiters måner går rundt om Jupiter, og Merkur, Venus og de andre planeter går rundt om Solen, er det den samme slags fænomen, som når Månen går rundt om Jorden. Derfor har det (efter hypotese 2) den samme slags årsag, især når det er vist, at kræfterne bag banerne peger mod Jupiters og Solens midte, og … (sætningen fortsætter på næste side)' },
      { side: 'bjerget', sprog: 'en', linjer: 'Side 5', latin: 'That by means of centripetal forces, the Planets may be retained in certain orbits, we may easily understand, if we consider the motions of projectiles. For a stone projected is by the pressure of its own weight forced out of the rectilinear path, which by the projection alone it should have pursued, and made to describe a curve line in the air; and through that crooked way is at last brought down to the ground.', dansk: 'At kræfter, der peger mod en midte, kan holde planeterne i deres baner, er let at forstå, hvis vi tænker på ting, der bliver kastet. En sten, der bliver kastet, tvinges af sin egen vægt væk fra den lige vej, den ellers ville have fulgt. Den flyver i en bue gennem luften og ender til sidst på jorden.' },
      { side: 'bjerget', sprog: 'en', linjer: 'Side 5-6', latin: 'And the greater the velocity is with which it is projected, the farther it goes before it falls to the Earth. We may therefore suppose the velocity to be so encreased, that it would describe an arc of 1, 2, 5, 10, 100, 1000 miles before it arrived at the Earth, till at last exceeding the limits of the Earth, it should pass quite by without touching it.', dansk: 'Jo mere fart den bliver kastet med, jo længere når den, før den falder ned på Jorden. Vi kan altså forestille os, at farten bliver så stor, at buen er 1, 2, 5, 10, 100 eller 1.000 mil (engelske), før den når Jorden, til den til sidst kommer ud over Jordens rand og farer helt forbi uden at røre den.' },
      { side: 'bjerget', sprog: 'en', linjer: 'Side 6', latin: 'Let A F B represent the surface of the Earth, C its center, V D, V E, V F, the curve lines which a body would describe, if projected in an horizontal direction from the top of an high mountain, successively with more and more velocity.', dansk: 'Lad AFB være Jordens overflade og C dens midte. VD, VE og VF er de buede linjer, en ting ville følge, hvis den blev kastet vandret fra toppen af et højt bjerg med mere og mere fart.' },
      { side: 'bjerget', sprog: 'en', linjer: 'Side 6', latin: 'And, because the celestial motions are scarcely retarded by the little or no resistance of the spaces in which they are performed; to keep up the parity of cases, let us suppose either that there is no air about the Earth, or at least that it is endowed with little or no power of resisting.', dansk: 'Ude i rummet bliver bevægelserne næsten ikke bremset, for der er kun lidt eller ingen modstand. For at det skal passe sammen, siger vi, at der ingen luft er om Jorden, eller at den i hvert fald næsten ikke kan bremse noget.' },
      { side: 'bjerget', sprog: 'en', linjer: 'Side 6', latin: 'And for the same reason that the body projected with a less velocity, describes the lesser arc VD, and with a greater velocity, the greater arc VE, and augmenting the velocity, it goes farther and farther to F and G; if the velocity was still more and more augmented, it would reach at last quite beyond the circumference of the Earth, and return to the mountain from which it was projected.', dansk: 'Med lille fart følger tingen den korte bue VD og med større fart den længere bue VE, og når farten vokser, når den længere og længere, til F og G. Af samme grund ville den, hvis farten voksede endnu mere, til sidst nå helt ud over Jordens rand og komme tilbage til det bjerg, den blev kastet fra.' },
      { side: 'bjerget', sprog: 'en', linjer: 'Side 6-7', latin: 'And since the area\'s, which by this motion it describes by a radius drawn to the center of the Earth, from the principles of geometry are demonstrated to be proportional to the times in which they are described; its velocity, when it returns to the mountain, will be no less than it was at first; and retaining the same velocity it will describe the same curve over and over, by the same law.', dansk: 'En linje fra tingen til Jordens midte fejer lige store arealer på lige lang tid. Det kan vises med geometri. Derfor er farten ikke mindre, når den kommer tilbage til bjerget, end den var i starten, og med den samme fart følger den den samme bane igen og igen efter den samme lov.' },
      { side: 'bjerget', sprog: 'en', linjer: 'Side 7', latin: 'But if we now imagine bodies to be projected in the directions of lines parallel to the horizon from greater heights, as of 5, 10, 100, 1000 or more miles, or rather as many semi-diameters of the Earth; those bodies, according to their different velocity, and the different force of gravity in different highths, will describe arcs either concentric with the Earth, or variously excentric, and go on revolving through the heavens in those trajectories just as the Planets do in their orbs.', dansk: 'Forestil dig nu, at ting bliver kastet vandret fra større højder, 5, 10, 100, 1.000 eller flere mil (engelske), eller hellere lige så mange jordradier. Alt efter deres fart, og hvor stærk tyngden er i den højde, vil de gå i cirkler med Jorden i midten eller i mere aflange baner, og de vil blive ved med at gå rundt på himlen, præcis som planeterne gør i deres baner.' },
    ],
  },
};

// ---------- Om Newton (bogens sidste opslag, N5b, drejebogen afsnit 8 og 9) ----------
// Budgettet: titel, højst to tal, højst tre sætninger, højst fire spørgsmål. Derefter "Vil du vide mere?" og "Ærligt
// talt", lukkede. Kilderne står i docs/fakta-videnskabsfolk/newton-tekster.md (afsnit 4). Ærligt talt har også det, turen
// og gåden snyder med (listerne øverst i js/bog/newton*.js)
export const OM = {
  titel: 'Om Newton',
  navn: 'Isaac Newton (1643-1727)',
  tal: [
    { tal: '4,9 meter', tekst: 'så langt falder en sten på ét sekund og Månen på ét minut' },
    { tal: '3.600 gange', tekst: 'så meget svagere er Jordens tyngde ude ved Månen' },
  ],
  // Rumskibe: NASA/JPL "Balancing Forces" (banerne om Jorden og planeterne). "Skrev det selv": General Scholium i 2. udgave (1713)
  sætninger: 'Newton viste, at en sten, Månen, planeterne og Jupiters måner følger den samme regel. Den bruger man stadig, når man sender rumskibe af sted. Men hvad tyngden egentlig er, vidste han ikke, og det skrev han selv.',
  knap: {
    tekst: 'Se planeterne falde rundt om Solen', gaa: 'solsystem:overblik',
    // Merkur: 87,97 døgn, så 4,15 omgange på et år: 1,6 gange Jordens fart og en vej, der er 2,6 gange kortere. Skyderen nederst går et år frem
    linje: 'Træk i tidsskyderen nederst. Hver planet er som stenen: Den falder mod Solen hele tiden og rammer aldrig. Merkur er tættest på. Dér trækker tyngden hårdest, så den går hurtigst, og vejen rundt er kortest. Derfor når den fire omgange, mens Jorden går én.',
  },
  hvorfor: [
    {
      // Stukeleys håndskrift (1752), blad 15, om en samtale 15. april 1726. Newton satte selv tanken til 1660'erne. Hovedet:
      // Euler, Lettres à une princesse d'Allemagne, brev 52, 3. september 1760 ("une pomme tomba sur sa tête")
      spørgsmål: 'Fik han et æble i hovedet?',
      svar: 'Ikke så vidt vi ved. Over 30 år efter hans død skrev matematikeren Euler, at æblet ramte ham i hovedet. Men Newton fortalte som gammel kun, at tanken kom, da han så et æble falde: Hvorfor falder det altid lige ned mod Jorden? Det var omkring 60 år efter, så vi ved ikke, hvor godt han huskede det.',
    },
    {
      // Willughby, De Historia piscium (1686). "sold poorly", og Halleys løn på 50 pund blev til bøger (Kusukawa 2000 og Birch)
      spørgsmål: 'Hvad har fisk med Newton at gøre?',
      svar: 'De lærde i Royal Society i London havde brugt pengene på en flot bog om fisk, og den solgte dårligt. Så da Newtons bog skulle trykkes, var der ikke råd. Edmond Halley betalte selv. Bagefter fik han sin egen løn udbetalt i fiskebøger.',
    },
    {
      // Hooke til Newton 6. januar 1680: "in a duplicate proportion to the Distance" (Turnbull 1960, bind 2, s. 309)
      spørgsmål: 'Opdagede Newton tyngdekraften?',
      svar: 'Alle vidste, at ting falder. Det nye var, at den samme kraft når helt ud til Månen og planeterne, og at den bliver svagere på en bestemt måde. Det sidste havde Robert Hooke også gættet på i et brev til ham, men Newton viste, at det passer.',
    },
    {
      // Kortet får linket nederst (lavOm i js/bog.js)
      spørgsmål: 'Hvad er tyngden så?',
      svar: 'Det vidste Newton ikke. I 1915 kom Einstein med en ny forklaring: Stof krummer rummet og tiden omkring sig, og jo mere stof, jo mere krummer det.',
      gaa: 'opdagelser:einstein:tyngden', knap: 'Læs Einsteins bog',
    },
  ],
  nørd: {
    titel: 'Vil du vide mere?',
    linje: 'Jupiters måner, kalenderen og en svær bog.',
    punkter: [
      // Flamsteeds målte række (per Eclips. Satel.): 55,4 · 55,4 · 55,3 · 55,0. Ikke rækken under den ("Ex temporibus
      // periodicis"): Den er regnet ud fra tiderne med Keplers regel, så den må give det samme tal. Testes i Node
      'Jupiters fire måner: Gang afstanden med sig selv to gange, og del med tiden gange tiden. Med astronomen Flamsteeds målinger fra s. 403 (afstandene 5,578 · 8,876 · 14,159 · 24,903 og tiderne 1,77 · 3,55 · 7,17 · 16,75 døgn) giver det ca. 55 for alle fire. Det er Keplers regel, og derfra kommer 60 · 60.',
      'Newton blev født 1. juledag 1642 i England. I vores kalender var det den 4. januar 1643, for England brugte stadig en ældre kalender, der var 10 dage bagud.',
      'Bogen er svær med vilje: På s. 401 skriver Newton, at han først skrev den sidste del, så mange kunne læse den. Men han lavede den om til matematik for at undgå skænderier med folk, der ikke havde forstået begyndelsen.',
      'Samuel Pepys står på titelbladet, fordi han var formand for Royal Society. I dag kendes han mest for sin dagbog.',
      'Der er ingen formel med G i bogen. Newton skrev med ord og forhold. Tallet G kunne man først regne ud efter Henry Cavendishs forsøg i 1797-1798.',
      'Merkurs bane drejer en lille smule mere, end Newtons regel siger. Det passede først med Einsteins teori.',
    ],
  },
  ærligt: {
    titel: 'Ærligt talt',
    linje: 'Det, vi har gjort enklere eller selv har fundet på.',
    punkter: [
      'Newton skrev om en sten. Kanonen, som mange tegner i dag, har andre fundet på.',
      'Tegningen af bjerget står ikke i selve bogen fra 1687, men i en lettere udgave fra 1728.',
      'Så højt et bjerg findes ikke: I turen er det ca. 500 km, og på Newtons tegning er det endnu højere. Der er ingen luft, og Jorden drejer ikke. Farterne er regnet ud for bjerget på 500 km.',
      'Stenen er tegnet alt for stor, og alt går meget hurtigere end i virkeligheden. En omgang fra bjerget tager næsten to timer.',
      'I "Ud til Månen" følger man kun banerne. Newton skrev ikke noget om at trække en sten derud i ét træk. Månen er kun en prik derude, så den er vist i et forstørrelsesglas.',
      'I "To ure" er Månen og dens vej tegnet meget for små. De to fald er i samme skala, men Månen er 3.474 km bred, og den når 61 km frem på det minut. Urene går heller ikke lige hurtigt: Det ene viser ét sekund, det andet ét minut.',
      'I Månetesten er Månen også tegnet for lille. I del 2 er kun stregernes ender vist, så man kan se forskellen. Ved 60 er de to fald 4,88 og 4,90 meter med Newtons tal, og vi tegner dem ens.',
      'I gåden prøver du dig frem. Newton nævnte alle fem afstande, men regnede bare med 60. Reglen 60 · 60 fik han fra Keplers regel og Jupiters måner.',
      'Månens bane er ikke helt rund. Afstanden skifter mellem ca. 356.000 og 407.000 km. Vi bruger gennemsnittet.',
      'Newtons regel er ikke helt præcis tæt på meget tunge ting. Når rumskibe skal styres meget nøjagtigt, regner man også Einsteins teori med.',
      'Fortælleren er vores, og oversættelserne er vores egne. Ingen, der er uddannet i latin, har læst dem. De engelske udgaver bygger på en senere udgave af bogen med andre tal.',
      'Portrættet er malet to år efter bogen. Vi har lagt det samme filter over som de andre, så alle personerne i bogreolen ligner hinanden.',
    ],
  },
};
