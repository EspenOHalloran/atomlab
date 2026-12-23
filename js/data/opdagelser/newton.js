// Teksterne i bogen om Isaac Newton, stenen og Månen (docs/drejebog-newton.md, valgene i afsnit 16 er taget af orkestratoren
// 22. december 2026). Kilderne står i docs/fakta-videnskabsfolk/newton.md og i drejebogens afsnit 14. Uden DOM, så testene
// i Node kan læse dem.
//
// N1 (22. december 2026): forsiden. Kun de opslag, der er bygget, står i OPSLAG (E20 fund 6, stilguiden A9).
// N2 (22. december 2026): turens trin 1-2 (forløbet i js/data/forloeb/newton.js, tegningen i js/bog/newton.js) og banerne
// bag den: kast(fart), kastR, stedEfter og omgangTekst.
// N3 (22. december 2026): turens trin 3 "Ud til Månen" (tegningen i js/bog/newton-ud.js) og cirkelbanerne bag den.
// N3b (23. december 2026): turens trin 4 "To ure" (tegningen i js/bog/newton-ure.js) og de to fald (stenFald og måneFald).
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
  bro: { tekst: 'Men det passer kun, hvis Månen er 60 jordradier væk (60 gange så langt fra Jordens midte som os). Var den det? Astronomerne var ikke enige.', knap: 'Hvor langt væk er Månen?' },
  del2: {
    alt: 'Månen ligger på en lineal med fem afstande. Under den hænger to streger, og kun enderne kan ses: så langt falder Månen på ét minut, og så langt ville tyngden trække den.',
    greb: 'Månen på linealen',
    enhed: 'jordradier væk',
    skilte: { måne: ['Så langt falder', 'Månen på ét minut'], tyngde: ['Så langt ville', 'tyngden trække den'], snyd: 'Kun stregernes ender er vist, forstørret', jord: 'Jorden' },
    start: 'I Newtons bog står der fem afstande. Træk Månen langs linealen. Hvor er de to streger lige lange?',
    // Linjen, når Månen ligger stille: ved et mærke (som STEDER), mellem dem (før og efter 60), og når stregerne mødes
    svar: {
      0: 'Tycho sagde 56½. Så ville tyngden trække Månen længere ned, end den falder.',
      1: 'De fleste sagde 59. Næsten, men tyngden trækker stadig lidt for langt.',
      3: 'Kopernikus sagde 60⅓. Meget tæt på, men nu trækker tyngden en lille smule for kort.',
      4: 'Kircher sagde 62½. Så ville tyngden slet ikke trække så langt, som Månen falder.',
      før: 'Her ville tyngden trække Månen længere ned, end den falder.',
      efter: 'Her ville tyngden ikke trække så langt, som Månen falder.',
      mødes: 'Ved 60 mødes de. Og i dag ved vi, at Månen i gennemsnit er 60,3 jordradier væk.',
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
        note: 'Helt ærligt: Månens fald bliver 4,88 meter og stenens 4,90, så de er næsten ens. Newton regnede, som om Jorden står stille. Men Månen trækker også lidt i Jorden, og regner man det med, passer det bedst lidt længere ude end 60. Det skrev han selv.',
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
        note: 'Helt ærligt: Månens bane er ikke en helt rund cirkel. Afstanden skifter mellem ca. 356.000 og 407.000 km.',
      },
    ],
  },
  // Newtons eget argument på s. 407. Kommer til sidst, efter del 2
  efter: { titel: 'Hvad nu hvis det var to forskellige kræfter?', tekst: 'Så ville begge trække i stenen, og den ville falde dobbelt så hurtigt. Det gør den ikke, skrev Newton. Altså er det den samme kraft.' },
  løstFør: 'du har løst den før ✓',
  igen: 'Prøv igen',
};
