// Bogen (docs/plan-videnskabsfolk.md, afsnit 3 og 4): klodsen, som alle ti bøger i Opdagelserne bruger. Én ting ad
// gangen: ét opslag fremme, bladring med "‹" og "›" (mindst 44 px), et vandret stryg med fingeren og piletasterne.
// Bladringen vender siden om ryggen (et blad med det gamle opslag drejer væk, 0,45 s, kortere og uden skær med lav, slet
// ingen bevægelse med ROLIG). Ændret 18. november 2026 efter brugerens ønske: "Bogen må animeres mere". Før var det et skub.
//
// Den fælles ramme (størrelsen, knapperne, sidetallet og papirets kant) står i style.css under #opdagelser. Tidens
// udseende kommer fra bogens stil (js/data/opdagelser.js) som CSS-variabler: --bog-papir, --bog-papir-mork, --bog-blaek og
// --bog-skrift.
//
// lavBog(rod, bog, tekster, { rolig, lav, påBladr, påBegynd, lavScene }) bygger bogen i rod og giver { vis(nr), bladr(retning),
// nr(), antal(), opslag(), find(id), lås(ja), scene(), fjern() }. tekster er modulet fra bog.tekster() med FORSIDE og
// OPSLAG. Bogen har kun de opslag, der er bygget (E20 fund 6, stilguiden A9). Opslagets slags:
//   'forside'  portrættet, spørgsmålet, introduktionen (FORSIDE.intro: sted og en bogtekst med stort forbogstav, den røde
//              tråd 18. november 2026), Galileis lille tegning (eller bogens egen: FORSIDE.kort, stjerner som træsnit, eller
//              FORSIDE.vignet, Einsteins lommeur med lysglimtet, FORSIDE.kikkert, Rømers Jupiter med de fire måner,
//              FORSIDE.nat, Galileis første nat i blæk, FORSIDE.bjerg, Newtons skraverede Jord med bjerget og Månen,
//              FORSIDE.kompas, Ørsteds kompas under metaltråden, FORSIDE.atom, Bohrs kerne med én elektron, eller
//              FORSIDE.krystal, Curies krystal på en plade og måleren),
//              og navnet. "Begynd" står i rækken under bogen (22. december 2026, før var den skjult under kanten på
//              lave skærme), på forsiden i stedet for "›", kun når bogen har flere opslag
//   'scene'    et kapitel med en tegning, man gør noget i (fortællingen, H2): titlen og et felt (.bog-scene), som
//              lavScene(opslag, felt) fylder (bogens egen fil i js/bog/). lavScene giver et objekt med fjern(), som
//              kaldes, når man bladrer væk
//   'sider'    (en side med ark i stedet for fil sættes op af bogens lavArk(side, …), Bohr B7)
//              bogen selv (H4): de rigtige sider fra personens bog (tekster.BOGEN) med faner, glødende steder, der viser
//              latinen og vores oversættelse, og "Linje for linje". BOGEN.intro står øverst ved siden af siden, og
//              BOGEN.kilde er skanningens linje om kilden, der skal stå ved hver side (Curie C7).
//              BOGEN.næste/sidst er en sti: "Næste side ›", og på den sidste side bladrer den videre (18. november 2026). Siderne hentes med hentBillede (js/hentning.js),
//              første gang opslaget åbnes, og toner ind
//   'ligning'  en side med en ligning (Einstein, E3 22. november 2026, js/bog-ligning.js): forordet, siden som skanning
//              eller sat tekst (kontakten), de glødende steder, ligningen stor med "Led for led", "Regn selv" og de lukkede
//              lag. Teksterne står i tekster.LIGNINGER[opslag.ligning]. Spørgsmålet videre kun, når der er et opslag efter
//   'om'       bogens sidste opslag "Om …" (H4, tekster.OM): navnet, højst to tal, højst tre sætninger, sidens vigtige
//              knap (OM.knap med data-gaa, fx Saturn fra kanten, den røde tråd 18. november 2026), evt. et stille link
//              (OM.ekstra med data-gaa og linje, fx Betelgeuse hos Tycho), højst fire
//              "Hvorfor?"-kort (visHvorfor fra js/lag.js) og "Vil du vide mere?" og "Ærligt talt" som lukkede foldebokse
// påBegynd() kaldes ved "Begynd" (giver den true, bladrer bogen ikke selv). lås(true) slår bladringen fra (knapperne,
// stryget og bladr()), mens et forløb kører i bogen. påHylden() kaldes af "Tilbage til hylden" på det sidste opslag.
//
// Man skal kunne se, at bogen fortsætter (jeres fund 8. december 2026: efter turen troede man, at bogen var slut):
//   - Hvert opslag efter forsiden slutter med "Næste side" og næste opslags navn (.bog-næste, som at vende bladet), og
//     det sidste med "Tilbage til hylden". Opslaget kan selv sige, hvor knappen skal stå ([data-naeste-plads]). En gåde,
//     der selv viser sin vej videre, når den er løst, skjuler knappen imens (CSS :has), og i "Bogen fra 1659" står den
//     først på den sidste side (før går "Næste side ›" gennem bogens egne sider).
//   - Bladringen siger "Side 2 af 6" i ord, pilene er større, og prikkerne under er siderne med navn (tryk for at gå
//     dertil). På en lav skærm på langs står kun ordene og pilene.

import { hentBillede } from './hentning.js';
import { lavLagBokse, visHvorfor, lukHvorfor, vistHvorfor } from './lag.js';
import { ligningHTML, lavLigning, læsVisning } from './bog-ligning.js';
import { lavRulning } from './bog-rulning.js';
import { hentetSkærm } from './skaerme.js';

const STRYG = 50; // px vandret, før et stryg bladrer
const sideBilleder = new Map(); // fil → Promise med et hentet <img> (siderne hentes kun én gang)
const valgtSide = new Map(); // bog → { side, sted }, så opslaget husker siden, når man bladrer frem og tilbage

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// Galileis Saturn fra 1610 (en stor kugle med en lille på hver side) i samme stil som tavlen i Systema Saturnium:
// hvide figurer på en mørk, prikket baggrund
function galileiTegning() {
  const prikker = [[14, 12], [37, 30], [71, 9], [118, 26], [151, 13], [168, 41], [25, 50], [139, 53], [96, 55], [57, 52]]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0.9"/>`).join('');
  return '<svg viewBox="0 0 180 64" role="img" aria-label="Saturn som en stor kugle med en lille kugle på hver side">'
    + '<rect width="180" height="64" rx="3" class="bog-tavle"/>'
    + `<g class="bog-tavle-prik">${prikker}</g>`
    + '<g class="bog-tavle-figur"><circle cx="90" cy="32" r="15"/><circle cx="64" cy="32" r="7.5"/><circle cx="116" cy="32" r="7.5"/></g>'
    + '</svg>';
}

// Bogens egen tegning på forsiden (Tycho, T1): stjernerne som træsnit i en dobbelt ramme, som på Tychos kort fra 1573
// (s. B1b). kort.stjerner har x og y i grader (projicer i js/data/opdagelser/tycho.js) og lysstyrken mag. Den største er
// den nye stjerne.
export function træsnitStjerne(x, y, r, takker) {
  const p = [];
  for (let i = 0; i < takker * 2; i++) {
    const v = (i / (takker * 2)) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 ? r * 0.42 : r * (i % 4 ? 0.82 : 1);
    p.push(`${(x + Math.cos(v) * rr).toFixed(1)},${(y + Math.sin(v) * rr).toFixed(1)}`);
  }
  return `<polygon points="${p.join(' ')}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r * 0.22).toFixed(1)}" class="bog-træsnit-hul"/>`;
}

function kortTegning(k) {
  const B = 180, H = 100, KANT = 10;
  const xs = k.stjerner.map((s) => s.x), ys = k.stjerner.map((s) => s.y);
  const skala = Math.min((B - 2 * KANT - 20) / (Math.max(...xs) - Math.min(...xs)), (H - 2 * KANT - 22) / (Math.max(...ys) - Math.min(...ys)));
  const mx = (Math.max(...xs) + Math.min(...xs)) / 2, my = (Math.max(...ys) + Math.min(...ys)) / 2;
  const stjerner = k.stjerner.map((s) => {
    const ny = s.mag < 0;
    const r = ny ? 13 : Math.max(5, 11 - 1.8 * s.mag);
    return træsnitStjerne(B / 2 + (s.x - mx) * skala, H / 2 - (s.y - my) * skala, r, ny ? 12 : 8);
  }).join('');
  // W'et som en svag, prikket linje (ikke på Tychos kort, men så man kan se bogstavet)
  const w = k.stjerner.filter((s) => s.mag >= 0).sort((a, b) => a.x - b.x)
    .map((s) => `${(B / 2 + (s.x - mx) * skala).toFixed(1)},${(H / 2 - (s.y - my) * skala).toFixed(1)}`).join(' ');
  return `<svg viewBox="0 0 ${B} ${H}" role="img" aria-label="${esc(k.alt)}">`
    + `<rect x="2" y="2" width="${B - 4}" height="${H - 4}" class="bog-træsnit-ramme"/><rect x="6" y="6" width="${B - 12}" height="${H - 12}" class="bog-træsnit-ramme tynd"/>`
    + `<polyline points="${w}" class="bog-træsnit-w"/><g class="bog-træsnit">${stjerner}</g></svg>`;
}

// Bogens vignet på forsiden (Einstein, E1): et lommeur med visere og et lysglimt, der farer forbi, som en stregtegning i et
// tidsskrift fra 1905 (docs/drejebog-einstein.md afsnit 3 og 4). Kun viserne og glimtet er gule. v.klokken er timen, den
// lille viser peger på (minutviseren står på 12), v.tid og v.lys er de kursive bogstaver ved uret og ved lyset. Glimtet
// kommer fra lampen til venstre og farer med samme fart hele vejen (CSS-animationen er lineær), og sekundviseren i den lille
// skive tikker (animerVignet). Med reduceret bevægelse står glimtet stille under uret.
const UR = { x: 120, y: 56, r: 38 }; // midten og kassens radius (viewBox 240 × 114). Ændres de, så også transform-origin for .bog-vignet-sekund i style.css
const BANE = { y: 106, fra: 22, til: 224 };
function påUr(r, grader, c = UR) {
  const v = (grader * Math.PI) / 180;
  return [c.x + r * Math.sin(v), c.y - r * Math.cos(v)];
}
const tal = (n) => n.toFixed(2).replace(/\.?0+$/, '');
function viser(grader, længde, bredde, pomme, klasse) {
  // En Breguet-viser: en smal trekant og en lille ring ("pomme") et stykke ude, som på lommeure omkring 1900
  const [hx, hy] = påUr(-3.5, grader), [sx, sy] = påUr(længde, grader);
  const v = (grader * Math.PI) / 180, px = Math.cos(v) * bredde, py = Math.sin(v) * bredde;
  const [mx, my] = påUr(pomme[0], grader);
  return `<g class="bog-vignet-viser ${klasse}"><polygon points="${tal(hx - px)},${tal(hy - py)} ${tal(sx)},${tal(sy)} ${tal(hx + px)},${tal(hy + py)}"/>`
    + `<circle cx="${tal(mx)}" cy="${tal(my)}" r="${pomme[1]}"/><circle cx="${tal(mx)}" cy="${tal(my)}" r="${tal(pomme[1] * 0.48)}" class="bog-vignet-hul"/></g>`;
}
export function lommeurTegning(v) {
  const ROM = ['XII', 'I', 'II', 'III', 'IIII', 'V', '', 'VII', 'VIII', 'IX', 'X', 'XI']; // IIII som på lommeure, VI er skiven
  const streger = Array.from({ length: 60 }, (_, i) => {
    const [ax, ay] = påUr(32, i * 6), [bx, by] = påUr(i % 5 ? 30.4 : 28.6, i * 6);
    return `<line x1="${tal(ax)}" y1="${tal(ay)}" x2="${tal(bx)}" y2="${tal(by)}"${i % 5 ? '' : ' class="time"'}/>`;
  }).join('');
  const romertal = ROM.map((t, i) => {
    if (!t) return '';
    const [x, y] = påUr(22, i * 30);
    return `<text x="${tal(x)}" y="${tal(y)}">${t}</text>`;
  }).join('');
  const skive = { x: UR.x, y: UR.y + 15, r: 5.6 }; // den lille sekundskive ved 6 (fri af timeviseren, når den står på 7)
  const sekStreger = Array.from({ length: 12 }, (_, i) => {
    const [ax, ay] = påUr(skive.r, i * 30, skive), [bx, by] = påUr(skive.r - (i % 3 ? 0.9 : 1.6), i * 30, skive);
    return `<line x1="${tal(ax)}" y1="${tal(ay)}" x2="${tal(bx)}" y2="${tal(by)}"/>`;
  }).join('');
  const top = UR.y - UR.r; // kassens top, og bøjlen og kronen over den
  // Skraveringen på kassens skyggeside (nederst til højre), som i et kobberstik
  const skygge = Array.from({ length: 34 }, (_, i) => {
    const g = 62 + i * 4, [ax, ay] = påUr(35.8, g), [bx, by] = påUr(37.4, g);
    return `<line x1="${tal(ax)}" y1="${tal(ay)}" x2="${tal(bx)}" y2="${tal(by)}"/>`;
  }).join('');
  const riller = [-4.5, -3, -1.5, 0, 1.5, 3, 4.5].map((d) => `<line x1="${UR.x + d}" y1="${top - 9.4}" x2="${UR.x + d}" y2="${top - 4.6}"/>`).join('');
  return `<svg viewBox="0 0 240 114" role="img" aria-label="${esc(v.alt)}">`
    + '<defs><radialGradient id="bogUrGlod"><stop offset="0" stop-color="#ffe680" stop-opacity="0.95"/><stop offset="0.45" stop-color="#ffc21a" stop-opacity="0.45"/><stop offset="1" stop-color="#ffb000" stop-opacity="0"/></radialGradient>'
    + '<linearGradient id="bogUrHale" x1="0" x2="1"><stop offset="0" stop-color="#f2b400" stop-opacity="0"/><stop offset="1" stop-color="#f2b400"/></linearGradient></defs>'
    // Lampen, lyset kommer fra, og banen med en pil
    + `<g class="bog-vignet-streg"><path d="M8 ${BANE.y - 9}h10v13a1.5 1.5 0 0 1-1.5 1.5h-7a1.5 1.5 0 0 1-1.5-1.5z"/><path d="M6.5 ${BANE.y - 9}h13l-2.5-4h-8z"/><path d="M13 ${BANE.y - 13}v-3"/></g>`
    + `<rect x="10.5" y="${BANE.y - 6.5}" width="5" height="8" rx="1" class="bog-vignet-flamme"/>`
    + `<line x1="${BANE.fra}" y1="${BANE.y}" x2="${BANE.til - 2}" y2="${BANE.y}" class="bog-vignet-bane"/>`
    + `<path d="M${BANE.til - 4} ${BANE.y - 2.6}L${BANE.til + 3} ${BANE.y}L${BANE.til - 4} ${BANE.y + 2.6}z" class="bog-vignet-pil"/>`
    + `<text x="${BANE.til - 16}" y="${BANE.y - 6}" class="bog-vignet-bogstav">${esc(v.lys)}</text>`
    // Lommeuret: bøjlen, kronen med riller, kassen, skiven med minutstreger, romertallene og den lille sekundskive
    + `<g class="bog-vignet-streg"><path d="M${UR.x - 10} ${top - 6}a10 11 0 0 1 20 0"/><path d="M${UR.x - 7.5} ${top - 6}a7.5 8 0 0 1 15 0" class="tynd"/></g>`
    + `<rect x="${UR.x - 6}" y="${top - 10.5}" width="12" height="7" rx="1.5" class="bog-vignet-krone"/><g class="bog-vignet-streg tynd">${riller}</g>`
    + `<rect x="${UR.x - 3.5}" y="${top - 4}" width="7" height="5" class="bog-vignet-krone"/>`
    + `<circle cx="${UR.x}" cy="${UR.y}" r="${UR.r}" class="bog-vignet-kasse"/><g class="bog-vignet-streg tynd">${skygge}</g>`
    + `<g class="bog-vignet-streg tynd"><circle cx="${UR.x}" cy="${UR.y}" r="35.4"/><circle cx="${UR.x}" cy="${UR.y}" r="32"/><circle cx="${UR.x}" cy="${UR.y}" r="27.4"/>`
    + `<circle cx="${skive.x}" cy="${skive.y}" r="${skive.r}"/>${streger}${sekStreger}</g>`
    + `<g class="bog-vignet-tal">${romertal}</g>`
    + `<g class="bog-vignet-sekund"><line x1="${skive.x}" y1="${skive.y + 1.6}" x2="${skive.x}" y2="${skive.y - skive.r + 0.8}"/></g>`
    + `<circle cx="${skive.x}" cy="${skive.y}" r="0.8" class="bog-vignet-nav"/>`
    + viser((v.klokken % 12) * 30, 16, 1.7, [9, 2.2], 'time')
    + viser(0, 26, 1.25, [18.5, 1.9], 'minut')
    + `<circle cx="${UR.x}" cy="${UR.y}" r="1.9" class="bog-vignet-nav"/><circle cx="${UR.x}" cy="${UR.y}" r="0.6" class="bog-vignet-hul"/>`
    + `<text x="${UR.x + 44}" y="${UR.y - 26}" class="bog-vignet-bogstav">${esc(v.tid)}</text>`
    // Lysglimtet (står ved 150, hvis animationen ikke kører)
    + `<g class="bog-vignet-glimt" transform="translate(150 ${BANE.y})"><circle r="8" fill="url(#bogUrGlod)"/><polygon points="-30,0 0,-1.7 0,1.7" fill="url(#bogUrHale)"/><circle r="2.2" class="bog-vignet-hoved"/></g>`
    + '</svg>';
}

// Vignettens bevægelser (med element.animate, ikke @keyframes i style.css, som ikke kan føres til én skærm i --ændret):
// glimtet farer fra lampen til pilen på 3,6 s med samme fart hele vejen (lineært) og toner ud, lampen lyser op, når det
// farer ud, og sekundviseren tikker. Intet med ROLIG: Så står glimtet stille ved 150.
function animerVignet(rod) {
  const glimt = rod.querySelector('.bog-vignet-glimt');
  if (!glimt?.animate) return;
  const { y, fra, til } = BANE, slut = `translate(${til}px, ${y}px)`;
  const igen = { duration: 3600, iterations: Infinity, easing: 'linear' };
  glimt.animate([{ transform: `translate(${fra}px, ${y}px)`, opacity: 0 }, { opacity: 1, offset: 0.05 },
    { transform: slut, opacity: 1, offset: 0.64 }, { transform: slut, opacity: 0, offset: 0.7 }, { transform: slut, opacity: 0 }], igen);
  rod.querySelector('.bog-vignet-flamme')?.animate([{ opacity: 0.35 }, { opacity: 1, offset: 0.03 }, { opacity: 0.35, offset: 0.14 }, { opacity: 0.35 }], igen);
  rod.querySelector('.bog-vignet-sekund')?.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 60000, iterations: Infinity, easing: 'steps(60)' });
}

// Bogens vignet på forsiden (Rømer, R1): Jupiter og de fire store måner på en linje i kikkertens mørke synsfelt
// (docs/drejebog-roemer.md afsnit 4), en bred, mørk stribe med en tynd, lys ramme, som Galileis tegning hos Huygens.
// k.måner har x og y i Jupiter-radier (KIKKERT_MÅNER i js/data/opdagelser/roemer.js), og månen med k.navn får sit navn
// under sig. Jupiter er en lys skive med to svage striber, månerne er prikker (ikke i rigtig størrelse). Ingen bevægelse:
// Io i skyggen er turens første wow (R2)
const KIKKERT = { b: 200, h: 64, jupiter: 8.5 }; // viewBox 200 × 64, 1 Jupiter-radius = 8,5 px (Callisto ved -7,4 når 63 px ud)
export function kikkertTegning(k) {
  const { b, h, jupiter: s } = KIKKERT, cx = b / 2, cy = h / 2 - 2;
  // Faste, svage stjerner i baggrunden (få, så månerne er det, man ser)
  const stjerner = [[12, 10], [37, 52], [71, 8], [124, 55], [153, 11], [186, 44], [24, 34], [176, 22]]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0.6"/>`).join('');
  const måner = k.måner.map((m) => {
    const mx = tal(cx + m.x * s), my = tal(cy + m.y * s);
    const navn = m.navn === k.navn ? `<text x="${mx}" y="${tal(cy + m.y * s + 12)}" class="bog-kikkert-navn">${esc(m.navn)}</text>` : '';
    return `<circle cx="${mx}" cy="${my}" r="1.6" class="bog-kikkert-måne" data-måne="${esc(m.navn)}"/>${navn}`;
  }).join('');
  return `<svg viewBox="0 0 ${b} ${h}" role="img" aria-label="${esc(k.alt)}">`
    + `<defs><clipPath id="bogKikkertJupiter"><ellipse cx="${cx}" cy="${cy}" rx="${s}" ry="${tal(s * 0.94)}"/></clipPath></defs>`
    + `<rect width="${b}" height="${h}" rx="3" class="bog-tavle"/><rect x="3" y="3" width="${b - 6}" height="${h - 6}" rx="2" class="bog-kikkert-ramme"/>`
    + `<g class="bog-tavle-prik">${stjerner}</g>`
    // Jupiter: en lys skive, lidt fladtrykt (som den rigtige), med to striber
    + `<g class="bog-kikkert-jupiter"><ellipse cx="${cx}" cy="${cy}" rx="${s}" ry="${tal(s * 0.94)}"/>`
    + `<g clip-path="url(#bogKikkertJupiter)" class="bog-kikkert-stribe"><rect x="${cx - s}" y="${tal(cy - 3.2)}" width="${2 * s}" height="1.8"/><rect x="${cx - s}" y="${tal(cy + 1.4)}" width="${2 * s}" height="2"/></g></g>`
    + `<g class="bog-tavle-figur">${måner}</g>`
    + '</svg>';
}

// Bogens vignet på forsiden (Galilei, G1): den første nat, 7. januar 1610, i stilen fra hans bog (docs/drejebog-galilei.md
// afsnit 3 og 4): brunsort blæk på papiret, Jupiter som en lille ring, stjernerne som små stjernetegn med seks arme på en
// lige linje og "Ori." (øst) og "Occ." (vest) ved enderne. n.prikker har øst i bueminutter fra Jupiters midte (+ er øst,
// og øst er til venstre). Afstandene er de rigtige (NAT: 1 bueminut = 6,8 px), Jupiter og stjernerne er større end i
// virkeligheden. Ingen bevægelse: Prikkerne, der flytter sig fra nat til nat, er turens wow (G2)
const NAT = { b: 200, h: 40, bueminut: 6.8, jupiter: 5.4, stjerne: 4.4 }; // viewBox 200 × 40. Callisto (+9,1) står 62 px til venstre for Jupiter
const stjernetegn = (x, y, r) => [0, 60, 120].map((v) => {
  const dx = r * Math.sin(v * Math.PI / 180), dy = r * Math.cos(v * Math.PI / 180);
  return `<line x1="${tal(x - dx)}" y1="${tal(y - dy)}" x2="${tal(x + dx)}" y2="${tal(y + dy)}"/>`;
}).join('');
export function natTegning(n) {
  const { b, h, bueminut, jupiter, stjerne } = NAT, cx = b / 2, cy = h / 2;
  const prikker = n.prikker.map((p) => `<g class="bog-nat-stjerne" data-ost="${p.øst}">${stjernetegn(cx - p.øst * bueminut, cy, stjerne)}</g>`).join('');
  return `<svg viewBox="0 0 ${b} ${h}" role="img" aria-label="${esc(n.alt)}">`
    + `<text x="4" y="${cy}" class="bog-nat-retning">${esc(n.øst)}</text>`
    + `<text x="${b - 4}" y="${cy}" class="bog-nat-retning slut">${esc(n.vest)}</text>`
    + `<circle cx="${cx}" cy="${cy}" r="${jupiter}" class="bog-nat-jupiter"/>`
    + prikker
    + '</svg>';
}

// Bogens vignet på forsiden (Newton, N1): den lille Jord med bjerget, tegnet om efter kobberstikket i "A Treatise of the
// System of the World" (London 1728, "Page 6", docs/drejebog-newton.md afsnit 3 og 4). Jorden er vandrette streger med en lys
// plet øverst til venstre og skrå streger i skyggen, V er bjerget på toppen, og tre buer går fra V ned til jorden, hver
// længere end den forrige (n.buer, punkter i jordradier fra kasteBue i js/data/opdagelser/newton.js). Buerne er rigtige,
// men bjerget er alt for højt (0,35 jordradier, på stikket 0,17, så buerne kan skelnes i den lille størrelse), og Månen står
// alt for tæt på (der er 60 jordradier ud til den, det siger teksten under). Ingen bevægelse: Stenen, der flyver, er
// turens wow (N2)
const BJERG = { b: 200, h: 72, x: 46, y: 46, r: 24, måneX: 176, måneR: 2.6 }; // viewBox 200 × 72, r er Jordens radius
// Linjen gennem (px, py) med retningen (dx, dy) (længde 1): de to steder på linjen, hvor den skærer cirklen (eller null)
const snit = (px, py, dx, dy, cx, cy, r) => {
  const b = (px - cx) * dx + (py - cy) * dy, d = b * b - ((px - cx) ** 2 + (py - cy) ** 2 - r * r);
  return d > 0 ? [-b - Math.sqrt(d), -b + Math.sqrt(d)] : null;
};
// Parallelle streger inden for Jorden, men uden for en lys cirkel (lx, ly, lr), hvis den er givet
function skravering({ x, y, r }, vinkel, afstand, lx = 0, ly = 0, lr = 0) {
  const dx = Math.cos(vinkel), dy = Math.sin(vinkel);
  let d = '';
  for (let s = -r + afstand / 2; s < r; s += afstand) {
    const px = x - dy * s, py = y + dx * s;
    const jord = snit(px, py, dx, dy, x, y, r), lys = snit(px, py, dx, dy, lx, ly, lr);
    if (!jord) continue;
    const dele = lys ? [[jord[0], Math.min(jord[1], lys[0])], [Math.max(jord[0], lys[1]), jord[1]]] : [jord];
    for (const [fra, til] of dele) if (til - fra > 0.6) d += `M${tal(px + dx * fra)} ${tal(py + dy * fra)}L${tal(px + dx * til)} ${tal(py + dy * til)}`;
  }
  return d;
}
export function bjergTegning(n) {
  const { b, h, x, y, r, måneX, måneR } = BJERG;
  const bue = (punkter) => `<path class="bog-bjerg-bue" d="M${punkter.map(([px, py]) => `${tal(x + px * r)} ${tal(y + py * r)}`).join('L')}"/>`;
  const t = y - n.top * r, fod = y - r; // bjergets top og foden (jordens øverste punkt)
  const bjerg = `M${x - 10} ${tal(fod + 2.4)}L${x - 6.6} ${tal(t + 5.6)}L${x - 4.8} ${tal(t + 4.8)}L${x - 2} ${tal(t + 1.4)}L${x} ${tal(t)}L${x + 1.8} ${tal(t + 1.8)}L${x + 4} ${tal(t + 3.6)}L${x + 6.4} ${tal(t + 6.2)}L${x + 10} ${tal(fod + 2.4)}Z`;
  return `<svg viewBox="0 0 ${b} ${h}" role="img" aria-label="${esc(n.alt)}">`
    // Den lyse plet: stregerne toner ud mod den, som på stikket
    + `<defs><radialGradient id="bogBjergLys" gradientUnits="userSpaceOnUse" cx="${x - 6}" cy="${y - 9}" r="15"><stop offset="0.12" stop-opacity="0"/><stop offset="1"/></radialGradient></defs>`
    + `<circle cx="${x}" cy="${y}" r="${r}" class="bog-bjerg-jord"/>`
    + `<path class="bog-bjerg-skravering" d="${skravering(BJERG, 0, 1.7)}${skravering(BJERG, Math.PI / 4, 1.7, x - 7, y - 10, r * 1.08)}"/>`
    + `<path class="bog-bjerg-top" d="${bjerg}"/>`
    + n.buer.map(bue).join('')
    + `<text x="${x}" y="${tal(t - 2)}" class="bog-bjerg-bogstav">${esc(n.bjerg)}</text>`
    + `<circle cx="${måneX}" cy="${y}" r="${måneR}" class="bog-bjerg-måne"/>`
    + `<text x="${måneX}" y="${y + 14}" class="bog-bjerg-bogstav">${esc(n.måne)}</text>`
    + '</svg>';
}

// Bogens vignet på forsiden (Ørsted, Ø1): et kompas set skråt fra oven med en metaltråd spændt ud over det
// (docs/drejebog-oersted.md afsnit 3 og 4), tegnet i blæk som et kobberstik. Kun nålens nordende er rød. Ingen bevægelse:
// Nålen, der drejer, er turens (Ø2)
const KOMPAS = { b: 200, h: 66, x: 100, y: 44, rx: 46, ry: 14, kant: 6, tråd: 12 }; // skivens midte og radier, dåsens højde og trådens y
export function kompasTegning(k) {
  const { b, h, x, y, rx, ry, kant, tråd } = KOMPAS;
  const på = (v, f) => [x + rx * f * Math.cos(v), y + ry * f * Math.sin(v)];
  // Delestreger for hver 10. grad (længere for hver 30.) og skravering på dåsens side, tættest i skyggen til højre
  const streger = Array.from({ length: 36 }, (_, i) => {
    const v = i * Math.PI / 18, [ax, ay] = på(v, 0.93), [bx, by] = på(v, i % 3 ? 0.87 : 0.8);
    return `M${tal(ax)} ${tal(ay)}L${tal(bx)} ${tal(by)}`;
  }).join('');
  let side = '';
  for (let sx = -rx + 1; sx < rx; sx += sx < 0 ? 3 : 3 - 1.7 * sx / rx) {
    const sy = y + ry * Math.sqrt(1 - (sx / rx) ** 2);
    side += `M${tal(x + sx)} ${tal(sy)}v${kant}`;
  }
  // Stolpen, tråden er spændt ud mellem: en fod, en stang og en lille kugle
  const stolpe = (sx) => `<path d="M${sx - 1.4} ${tråd}V${y + 12}h2.8V${tråd}z"/><path d="M${sx - 8} ${y + 16}q0 -4 4 -4h8q4 0 4 4z"/><circle cx="${sx}" cy="${tråd}" r="3"/>`;
  const n = rx * 0.7;
  return `<svg viewBox="0 0 ${b} ${h}" role="img" aria-label="${esc(k.alt)}">`
    + `<path class="bog-kompas-flade" d="M${x - rx} ${y}v${kant}a${rx} ${ry} 0 0 0 ${2 * rx} 0v${-kant}"/><path class="bog-kompas-fin" d="${side}"/>`
    + `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" class="bog-kompas-flade"/><ellipse cx="${x}" cy="${y}" rx="${tal(rx * 0.93)}" ry="${tal(ry * 0.93)}" class="bog-kompas-fin"/>`
    + `<path class="bog-kompas-fin" d="${streger}"/>`
    + `<path class="bog-kompas-nord" d="M${tal(x - n)} ${y}L${x} ${y - 2.6}V${y + 2.6}z"/><path class="bog-kompas-syd" d="M${tal(x + n)} ${y}L${x} ${y - 2.6}V${y + 2.6}z"/>`
    + `<circle cx="${x}" cy="${y}" r="1.5" class="bog-kompas-flade"/>`
    + `<g class="bog-kompas-flade">${stolpe(24)}${stolpe(b - 24)}</g>`
    + `<path class="bog-kompas-tråd" d="M4 ${tråd + 9}Q12 ${tråd} 24 ${tråd}H${b - 24}Q${b - 12} ${tråd} ${b - 4} ${tråd + 9}"/>`
    + `<text x="${tal(x - n - 1)}" y="${tal(y - 14.5)}" class="bog-kompas-bogstav">${esc(k.nord)}</text>`
    + '</svg>';
}

// Bogens vignet på forsiden (Bohr, B1): en kerne og én elektron på én ring, set skråt fra oven og tegnet med tynde streger som
// en figur i et tidsskrift (docs/drejebog-bohr.md afsnit 3 og 4). Ingen bevægelse, ingen spiral og ikke flere ringe: Faldet og
// reglen er turens (B2 og B3). Kernen er alt for stor, og det står under tegningen
const ATOM = { b: 200, h: 66, x: 100, y: 32, rx: 74, ry: 21, kerne: 5.5, elektron: 2.8, plads: 42, pil: 112 }; // ringens midte og radier, og elektronens og pilens plads i grader (90 er forrest)
export function atomTegning(a) {
  const { b, h, x, y, rx, ry, kerne, elektron, plads, pil } = ATOM;
  const rad = (v) => v * Math.PI / 180;
  const på = (v) => [x + rx * Math.cos(rad(v)), y + ry * Math.sin(rad(v))];
  const [ex, ey] = på(plads), [px, py] = på(pil);
  const drej = Math.atan2(-ry * Math.cos(rad(pil)), rx * Math.sin(rad(pil))) * 180 / Math.PI; // langs ringen, mod højre forrest
  // Skrå streger i kernens skygge (nederst til højre), så den ligner en lille kugle
  const skygge = [1.2, 2.6, 4].map((d) => {
    const l = Math.sqrt(kerne ** 2 - d ** 2) * 0.86, m = d * Math.SQRT1_2, s = l * Math.SQRT1_2;
    return `M${tal(x + m - s)} ${tal(y + m + s)}L${tal(x + m + s)} ${tal(y + m - s)}`;
  }).join('');
  return `<svg viewBox="0 0 ${b} ${h}" role="img" aria-label="${esc(a.alt)}">`
    + `<path class="bog-atom-ring bag" d="M${x - rx} ${y}A${rx} ${ry} 0 0 1 ${x + rx} ${y}"/><path class="bog-atom-ring" d="M${x - rx} ${y}A${rx} ${ry} 0 0 0 ${x + rx} ${y}"/>`
    + `<path class="bog-atom-pil" d="M-3.4 -2.6L3 0L-3.4 2.6L-1.8 0z" transform="translate(${tal(px)} ${tal(py)}) rotate(${tal(drej)})"/>`
    + `<circle cx="${x}" cy="${y}" r="${kerne}" class="bog-atom-kerne"/><path class="bog-atom-skygge" d="${skygge}"/>`
    + `<circle cx="${tal(ex)}" cy="${tal(ey)}" r="${elektron}" class="bog-atom-elektron"/>`
    + `<text x="${x}" y="${tal(y - kerne - 4)}" class="bog-atom-ord midt">${esc(a.kerne)}</text>`
    + `<text x="${tal(ex + 3)}" y="${tal(ey + 13)}" class="bog-atom-ord">${esc(a.elektron)}</text>`
    + '</svg>';
}

// Bogens vignet på forsiden (Curie, C1): en krystal på en plade og en måler, der slår helt ud, tegnet med tynde streger som
// figurerne i hendes afhandling (docs/drejebog-curie.md afsnit 3 og 4). Ingen bevægelse, ingen glød og ingen stråler: Strålingen
// kan ikke ses, og kun det, der stråler, får farve, når turen viser det (C2). Måleren er forenklet, og det står under tegningen
const MÅLER = { b: 200, h: 66, x: 146, y: 55, r: 42, skala: [160, 20], viser: 9 }; // skivens midte og radius, skalaens ender og viserens plads i grader (0 er helt til højre)
export function krystalTegning(k) {
  const { b, h, x, y, r, skala: [fra, til], viser } = MÅLER;
  const på = (v, d) => `${tal(x + d * Math.cos(v * Math.PI / 180))} ${tal(y - d * Math.sin(v * Math.PI / 180))}`;
  const streger = Array.from({ length: 11 }, (_, i) => { const v = fra + (til - fra) * i / 10; return `M${på(v, r - 5)}L${på(v, r - (i % 5 ? 8.5 : 11))}`; }).join('');
  return `<svg viewBox="0 0 ${b} ${h}" role="img" aria-label="${esc(k.alt)}">`
    + '<path class="bog-krystal-streg" d="M84 54.5C94 56 94 61 104 61"/>'
    // Pladen og krystallen: én firkantet blok med skrå kanter (kun én, for den anden sten er turens svar)
    + '<path class="bog-krystal-flade" d="M10 51v3.5a37 6.5 0 0 0 74 0V51"/><ellipse class="bog-krystal-flade" cx="47" cy="51" rx="37" ry="6.5"/>'
    + '<g transform="translate(47.5 54) scale(1.12) translate(-47.5 -55)"><path class="bog-krystal-flade" d="M33 50V21l6-9 17-2 6 7v31l-9 5z"/><path class="bog-krystal-streg" d="M33 21l20 3v29M53 24l9-7M39 12l12 1.5 5-3.5M51 13.5L53 24"/>'
    + '<path class="bog-krystal-fin" d="M55 25.8v25M57 24.3v25.4M59 22.8v26M60.7 21.5v27M35.5 24v9M38 24.5v5"/></g>'
    // Måleren: skiven, skalaen, viseren og foden
    + `<path class="bog-krystal-flade" d="M${x - r} ${y}a${r} ${r} 0 0 1 ${2 * r} 0z"/><path class="bog-krystal-fin" d="M${på(fra, r - 5)}A${r - 5} ${r - 5} 0 0 1 ${på(til, r - 5)}"/><path class="bog-krystal-streg" d="${streger}"/>`
    + `<path class="bog-krystal-viser" d="M${x} ${y}L${på(viser, r - 4)}"/><circle class="bog-krystal-nav" cx="${x}" cy="${y}" r="3"/>`
    + `<rect class="bog-krystal-flade" x="${x - r - 2}" y="${y}" width="${2 * r + 4}" height="8" rx="1.5"/>`
    + '</svg>';
}

function forsideHTML(bog, f) {
  return `<div class="bog-opslag bog-forside">`
    + `<figure class="bog-portræt"><img src="${esc(bog.portræt)}" alt="${esc(f.portrætAlt)}" width="600" height="750" decoding="async"><figcaption>${esc(f.portrætTekst)}</figcaption></figure>`
    + `<div class="bog-forside-tekst">`
    + `<h3 class="bog-titel">${esc(f.spørgsmål)}</h3>`
    + (f.intro ? `<div class="bog-intro"><p class="bog-intro-sted">${esc(f.intro.sted)}</p><p class="bog-intro-tekst">${esc(f.intro.tekst)}</p></div>` : '')
    + (f.vignet ? `<figure class="bog-galilei bog-vignet">${lommeurTegning(f.vignet)}<figcaption>${esc(f.vignet.tekst)}</figcaption></figure>`
      : f.kort ? `<figure class="bog-galilei bog-kort">${kortTegning(f.kort)}<figcaption>${esc(f.kort.tekst)}</figcaption></figure>`
      : f.kikkert ? `<figure class="bog-galilei bog-kikkert">${kikkertTegning(f.kikkert)}<figcaption>${esc(f.kikkert.tekst)}</figcaption></figure>`
      : f.bjerg ? `<figure class="bog-galilei bog-bjerg">${bjergTegning(f.bjerg)}<figcaption>${esc(f.bjerg.tekst)}</figcaption></figure>`
      : f.kompas ? `<figure class="bog-galilei bog-kompas">${kompasTegning(f.kompas)}<figcaption>${esc(f.kompas.tekst)}</figcaption></figure>`
      : f.atom ? `<figure class="bog-galilei bog-atom">${atomTegning(f.atom)}<figcaption>${esc(f.atom.tekst)}</figcaption></figure>`
      : f.krystal ? `<figure class="bog-galilei bog-krystal">${krystalTegning(f.krystal)}<figcaption>${esc(f.krystal.tekst)}</figcaption></figure>`
      : f.nat ? `<figure class="bog-galilei bog-nat">${natTegning(f.nat)}<figcaption>${esc(f.nat.tekst)}</figcaption></figure>`
      : `<figure class="bog-galilei">${galileiTegning()}<figcaption>${esc(f.galilei)}</figcaption></figure>`)
    + `<p class="bog-navn">${esc(f.navn)} · ${esc(f.liv)}</p>`
    + `</div></div>`;
}

// "Næste side" nederst i opslaget (eller "Tilbage til hylden" på det sidste). Forsiden har "Begynd" i stedet
function næsteSideHTML(opslag, nr) {
  if (nr === 0) return '';
  const n = opslag[nr + 1];
  // data-nav-bund: en besked står over knappen, ikke oven i den (stilguiden B21)
  return `<div class="bog-næste" data-nav-bund>${n
    ? `<button class="knap bog-næste-knap" data-bladr="1"><span class="bn-lille">Næste side</span> <span class="bn-titel">${esc(n.titel)} ›</span></button>`
    : '<button class="knap bog-næste-knap" data-hylden><span class="bn-titel">Tilbage til hylden ›</span></button>'}</div>`;
}

function sceneHTML(o) {
  return `<div class="bog-opslag bog-scene-opslag"><h3 class="bog-kapitel">${esc(o.titel)}</h3>`
    + '<div class="bog-scene" data-ingen-stryg></div></div>';
}

// Bogen selv (H4): faner til siderne, siden med de glødende steder (knapper, så de kan bruges med tastatur) og ved
// siden af stederne som knapper på mindst 44 px, forklaringen og "Linje for linje".
function siderHTML(o, b) {
  return `<div class="bog-opslag bog-sider-opslag"><h3 class="bog-kapitel">${esc(o.titel)}</h3>`
    + `<div class="bs-faner" role="group" aria-label="Siderne">${b.sider.map((s, i) => `<button class="bs-fane" data-side="${i}" aria-pressed="false">${esc(s.fane)}</button>`).join('')}</div>`
    + '<div class="bs-krop"><div class="bs-billede"><p class="bs-henter">Henter siden …</p></div>'
    + `<div class="bs-tekst" data-naeste-plads>${b.intro ? `<p class="bs-intro">${esc(b.intro)}</p>` : ''}<p class="bs-om"></p>${b.kilde ? `<p class="bs-kilde">${esc(b.kilde)}</p>` : ''}<div class="bs-steder"></div><div class="bs-forklaring" aria-live="polite"></div>`
    + `${b.næste ? '<button class="knap bs-videre"></button>' : ''}${b.sidst ? `<p class="bs-sidst lg-videre" hidden>${esc(b.sidst)}</p>` : ''}</div></div></div>`;
}

function linjerHTML(b, side) {
  const l = { ...b.linjer, ...side.linjer }; // en side kan have sin egen titel og note (Newtons tegning)
  const rækker = l.rækker?.filter((r) => r.side === side.id) ?? [];
  if (!rækker.length) return '';
  return `<details class="lag-boks bs-linjer" data-lag="bog-linjer"><summary><strong>${esc(l.titel)}</strong> <span class="lag-kort">${esc(l.linje)}</span></summary>`
    + rækker.map((r) => `<div class="bs-række"><p class="bs-hvor">${esc(r.linjer)}</p><p class="bs-latin" lang="${r.sprog ?? b.sprog ?? 'la'}">${esc(r.latin)}</p><p class="bs-dansk">${esc(r.dansk)}</p></div>`).join('')
    + `<p class="bs-note">${esc(l.note)}</p></details>`;
}

// Styrer et opslag af slags 'sider' og giver { fjern(), test }
function lavSider(felt, bogId, b, rolig, bladrVidere, lav = false, lavArk = null) {
  const husk = valgtSide.get(bogId) ?? { side: 0, sted: null };
  let levende = true;
  let ark = null; // en side, vi selv har sat op (side.ark), i stedet for et billede (Bohr B7)
  const billede = felt.querySelector('.bs-billede');
  const steder = felt.querySelector('.bs-steder');
  const forklaring = felt.querySelector('.bs-forklaring');

  function forklar() {
    const s = b.sider[husk.side];
    const sted = s.steder.find((x) => x.id === husk.sted);
    for (const k of felt.querySelectorAll('[data-sted]')) k.setAttribute('aria-pressed', String(k.dataset.sted === husk.sted));
    forklaring.innerHTML = sted
      // Sproget er latin, medmindre bogen eller stedet siger andet (Rømer: engelsk fra 1677, men listen er latin)
      // På et ark, vi selv har sat op, står citatet allerede stort på arket, så her står kun oversættelsen (Bohr B7)
      ? `<p class="bs-navn">${esc(sted.navn)}</p>${s.ark ? '' : `<p class="bs-latin" lang="${sted.sprog ?? b.sprog ?? 'la'}"><span class="bs-mærke">${esc(sted.mærke ?? b.stedLatin)}</span> ${esc(sted.latin)}</p>`}`
        + `<p class="bs-dansk"><span class="bs-mærke">${esc(b.stedDansk)}</span> ${esc(sted.dansk)}</p>`
        + (sted.mere ? `<p>${esc(sted.mere)}</p>` : '')
        // Et sted kan føre til en anden bog på hylden (Newton: Galileis måner og Huygens' tal, N5a)
        + (sted.gaa ? `<p><button class="link-knap" data-gaa="${esc(sted.gaa)}">${esc(sted.knap)} ›</button></p>` : '')
      : `<p class="bs-vælg">${esc(b.vælg)}</p>`;
  }

  function visSide(nr) {
    husk.side = nr;
    husk.sted = null;
    const s = b.sider[nr];
    for (const k of felt.querySelectorAll('.bs-fane')) k.setAttribute('aria-pressed', String(Number(k.dataset.side) === nr));
    felt.querySelector('.bs-om').textContent = s.om;
    felt.querySelector('.bs-intro')?.toggleAttribute('hidden', nr > 0 && Boolean(s.ark)); // ringene skal have pladsen (Bohr B7)
    // Stien gennem siderne (den røde tråd, 18. november 2026): "Næste side ›" gennem bogens egne sider. På den sidste side
    // står spørgsmålet (b.sidst, fx "Havde han ret?") og bogens fælles "Næste side" med næste opslags navn (8. december 2026)
    const videre = felt.querySelector('.bs-videre');
    const sidste = nr === b.sider.length - 1;
    if (videre) { videre.textContent = `${b.næste} ›`; videre.hidden = sidste; }
    felt.querySelector('.bs-sidst')?.toggleAttribute('hidden', !sidste);
    felt.classList.toggle('bs-sidste-side', sidste);
    steder.innerHTML = s.steder.map((x) => `<button class="bs-sted-knap" data-sted="${x.id}" aria-pressed="false">${esc(x.navn)}</button>`).join('');
    felt.querySelector('.bs-linjer')?.remove();
    forklaring.insertAdjacentHTML('afterend', linjerHTML(b, s));
    lavLagBokse(felt);
    billede.style.setProperty('--forhold', `${s.b} / ${s.h}`);
    billede.style.setProperty('--r', String(s.b / s.h)); // til sidens højde i CSS (højst 58 % af bogens bredde)
    billede.dataset.side = s.id;
    billede.querySelectorAll('img, .bs-glød').forEach((e) => e.remove());
    ark?.fjern();
    ark = null;
    billede.querySelector('.bp-ark')?.remove();
    billede.classList.toggle('bs-ark', Boolean(s.ark));
    if (s.ark) {
      steder.replaceChildren(); // stederne er knapper på selve arket
      billede.classList.remove('henter');
      const flade = Object.assign(document.createElement('div'), { className: 'bp-ark' });
      billede.append(flade);
      ark = lavArk(s, { ark: flade, steder, forklaring, rolig, tekster: b });
      if (s.steder.length) forklar();
      for (const x of [felt.querySelector('.bs-tekst'), felt.closest('.bog-ramme')]) if (x) x.scrollTop = 0; // et nyt ark begynder øverst
      return;
    }
    billede.classList.add('henter');
    forklar();
    hentSide(s).then((img) => {
      if (!levende || b.sider[husk.side] !== s) return;
      // Det hentede <img> sættes selv ind (blob-adressen er lukket, så en kopi ville være tom). Et opslag ad gangen,
      // så det samme billede kan flyttes ind igen, når man kommer tilbage.
      img.alt = s.alt;
      img.className = 'bs-side';
      billede.prepend(img);
      billede.insertAdjacentHTML('beforeend', s.steder.flatMap((x) => x.felter.map(([v, o, br, h]) =>
        `<button class="bs-glød" data-sted="${x.id}" aria-pressed="${x.id === husk.sted}" aria-label="${esc(x.navn)}" style="left:${v}%;top:${o}%;width:${br}%;height:${h}%"></button>`)).join(''));
      billede.classList.remove('henter');
      // De andre sider hentes bagefter, så fanerne skifter med det samme. Med b.hentVedTryk venter de på en tablet eller
      // telefon, til man trykker på fanen (Ørsted Ø5)
      if (!(lav && b.hentVedTryk)) for (const a of b.sider) hentSide(a).catch(() => {});
    }).catch(() => {
      if (levende) billede.querySelector('.bs-henter').textContent = 'Siden kunne ikke hentes.';
    });
  }

  // Glødende linjer lige under hinanden (Curies tabel) har trykfelter, der overlapper, når siden er lille: Den linje, trykket er
  // tættest på, vinder. Uden en plads (tastaturet: detail 0) er det knappen selv
  const nærmest = (k, h) => {
    if (!k.matches('.bs-glød') || !h.detail) return k;
    const væk = (e) => { const f = e.getBoundingClientRect(); return Math.hypot(Math.max(f.left - h.clientX, 0, h.clientX - f.right), Math.max(f.top - h.clientY, 0, h.clientY - f.bottom)); };
    return [...billede.querySelectorAll('.bs-glød')].reduce((a, e) => (væk(e) < væk(a) ? e : a), k);
  };
  const klik = (h) => {
    let k = h.target.closest('button');
    if (!k) return;
    k = nærmest(k, h);
    if (k.dataset.side) visSide(Number(k.dataset.side));
    else if (k.classList.contains('bs-videre')) {
      if (husk.side < b.sider.length - 1) visSide(husk.side + 1);
      else bladrVidere?.();
    }
    else if (k.dataset.sted) {
      husk.sted = husk.sted === k.dataset.sted && k.matches('.bs-glød, .bp-citat') ? null : k.dataset.sted;
      forklar();
      // Et tryk på siden: forklaringen står over siden på højkant, så den rulles frem, hvis den ikke kan ses
      if (husk.sted && k.matches('.bs-glød, .bp-citat')) forklaring.scrollIntoView({ block: 'nearest', behavior: rolig ? 'auto' : 'smooth' });
    }
  };
  felt.addEventListener('click', klik);
  valgtSide.set(bogId, husk);
  const valgt = husk.sted; // visSide glemmer stedet, så det sættes igen
  visSide(husk.side);
  if (valgt) { husk.sted = valgt; forklar(); }
  return {
    fjern() { levende = false; ark?.fjern(); felt.removeEventListener('click', klik); },
    tast: (retning, mål) => ark?.tast?.(retning, mål) ?? false,
    test: {
      ark: () => ark?.test ?? null,
      side: () => b.sider[husk.side].id,
      sted: () => husk.sted,
      hentet: () => !billede.classList.contains('henter'),
      visSide,
      vælg(id) { husk.sted = id; forklar(); },
    },
  };
}

// "Om …" (H4): budgettet fra planen (titel, to tal, tre sætninger, fire spørgsmål, så de lukkede lag)
function omHTML(o, om, bogId) {
  // Et punkt er en tekst eller { tekst, gaa, knap } med et link til et andet sted (Galilei: Huygens' bog, G3)
  // "Vil du vide mere?" (nørd) er en lille, lys linje uden den korte tekst (18. november 2026)
  const boks = (lag, slags) => `<details class="lag-boks bo-lag${slags === 'ærligt' ? ' ærligt' : ' lag-mere'}" data-lag="bog-${slags}-${bogId}"><summary><strong>${esc(lag.titel)}</strong>${slags === 'ærligt' ? ` <span class="lag-kort">${esc(lag.linje)}</span>` : ''}</summary>`
    + `<ul>${lag.punkter.map((p) => `<li>${esc(p.tekst ?? p)}${p.gaa ? ` <button class="link-knap" data-gaa="${esc(p.gaa)}">${esc(p.knap)} ›</button>` : ''}</li>`).join('')}</ul></details>`;
  return `<div class="bog-opslag bog-om-opslag"><h3 class="bog-kapitel">${esc(o.titel)}</h3><div class="bo-krop">`
    + `<p class="bo-navn">${esc(om.navn)}</p>`
    + `<div class="bo-tal">${om.tal.slice(0, 2).map((x) => `<p><b>${esc(x.tal)}</b> <span>${esc(x.tekst)}</span></p>`).join('')}</div>`
    + `<p class="bo-tekst">${esc(om.sætninger)}</p>`
    + (om.knap ? `<button class="knap bo-knap" data-gaa="${esc(om.knap.gaa)}">${esc(om.knap.tekst)} ›</button>` : '')
    // En linje om, hvad man skal gøre, når knappen har åbnet et andet sted (Tycho: "Tryk på ›Lad den suge gas‹", T3)
    + (om.knap?.linje ? `<p class="bo-knap-linje">${esc(om.knap.linje)}</p>` : '')
    // Et ekstra, stille link (ikke endnu en vigtig knap, stilguiden A3) med sin egen linje (Tycho: Betelgeuse, 20. november 2026)
    + (om.ekstra ? `<button class="knap bo-ekstra" data-gaa="${esc(om.ekstra.gaa)}">${esc(om.ekstra.tekst)} ›</button>` : '')
    + (om.ekstra?.linje ? `<p class="bo-knap-linje">${esc(om.ekstra.linje)}</p>` : '')
    + `<div class="bo-hvorfor">${om.hvorfor.slice(0, 4).map((h, i) => `<button class="hvorfor" data-bo-hvorfor="${i}" aria-expanded="false">${esc(h.spørgsmål)}</button>`).join('')}</div>`
    + boks(om.nørd, 'nørd') + boks(om.ærligt, 'ærligt')
    + '</div></div>';
}

function lavOm(felt, om) {
  lavLagBokse(felt);
  const klik = (h) => {
    const k = h.target.closest('button[data-bo-hvorfor]');
    if (!k) return;
    if (k.getAttribute('aria-expanded') === 'true' && vistHvorfor()) lukHvorfor();
    else {
      // Et spørgsmål kan have et link til en anden bog: gaa ('opdagelser:einstein:tyngden') og knap (Newton N5b)
      const h1 = om.hvorfor[Number(k.dataset.boHvorfor)], [, bog, opslag] = (h1.gaa ?? '').split(':');
      visHvorfor(bog ? { ...h1, link: { tekst: `${h1.knap} ›`, handling: () => hentetSkærm('opdagelser')?.visBog(bog, opslag) } } : h1, k);
    }
  };
  felt.addEventListener('click', klik);
  return {
    fjern() { felt.removeEventListener('click', klik); lukHvorfor(); },
    test: {
      lag: () => [...felt.querySelectorAll('details.bo-lag')].map((d) => ({ titel: d.querySelector('strong').textContent, åben: d.open })),
    },
  };
}

function hentSide(s) {
  if (!sideBilleder.has(s.fil)) {
    const p = hentBillede(s.fil);
    p.catch(() => sideBilleder.delete(s.fil)); // prøv igen næste gang
    sideBilleder.set(s.fil, p);
  }
  return sideBilleder.get(s.fil);
}

// Bladet, der vendes (18. november 2026): en kopi af det gamle opslag ligger over det nye og drejer om ryggen (venstre
// kant frem, højre kant tilbage), mens skyggen på bladet bliver mørkere, og et lyst skær glider hen over det. Kun transform
// og opacity, så det kører glat på tabletten. Lærreder kopieres med drawImage, og de hentede sider (blob, lukket adresse)
// flyttes selv over i kopien. Giver bladet, så vis() kan lægge det over det nye opslag.
const VEND_TID = 450, VEND_TID_LAV = 300;
function lavBlad(ramme) {
  const blad = document.createElement('div');
  blad.className = 'bog-ramme bog-blad';
  blad.setAttribute('aria-hidden', 'true');
  blad.inert = true;
  // De hentede sider tages ud før kopien (en kopi ville prøve at hente den lukkede blob-adresse) og sættes ind i bladet
  const sider = [...ramme.querySelectorAll('img.bs-side')];
  sider.forEach((img) => img.replaceWith(document.createElement('i')));
  for (const barn of ramme.children) blad.append(barn.cloneNode(true));
  const gamle = ramme.querySelectorAll('canvas'), nye = blad.querySelectorAll('canvas');
  gamle.forEach((c, i) => { try { if (c.width && c.height) nye[i].getContext('2d')?.drawImage(c, 0, 0); } catch { /* et lærred i 3D kan ikke kopieres */ } });
  const pladser = blad.querySelectorAll('.bs-billede > i');
  sider.forEach((img, i) => pladser[i]?.replaceWith(img));
  return blad;
}

export function lavBog(rod, bog, tekster, { rolig = false, lav = false, påBladr = null, påBegynd = null, påHylden = null, lavScene = null, lavArk = null } = {}) {
  const opslag = tekster.OPSLAG;
  const kunForside = opslag.length === 1 && Boolean(tekster.FORSIDE.påVej);
  let nr = 0;
  let låst = false;
  let scene = null; // tegningen i et opslag af slags 'scene' (fra lavScene)
  const s = bog.stil ?? {};
  rod.style.setProperty('--bog-papir', s.papir ?? '#efe4cc');
  rod.style.setProperty('--bog-papir-mork', s.papirMørk ?? '#dccaa4');
  rod.style.setProperty('--bog-blaek', s.blæk ?? '#2b1f17');
  rod.style.setProperty('--bog-skrift', s.skrift ?? 'Georgia, serif');
  rod.style.setProperty('--bog-titel-skala', String(s.titelSkala ?? 1)); // Old Standard er bredere end Fell (Einstein, E1)
  rod.dataset.bog = bog.id;
  rod.setAttribute('aria-label', `${bog.navn}: ${bog.titel ?? ''}`);
  rod.innerHTML = '<div class="bog-ramme" aria-live="polite"></div>'
    + '<nav class="bog-bund" aria-label="Bladr i bogen" data-nav-bund>'
    + '<button class="bog-pil" data-bladr="-1" aria-label="Forrige side">‹</button>'
    + '<span class="bog-midt"><span class="bog-sidetal"></span><span class="bog-prikker">'
    + opslag.map((o, i) => `<button class="bog-prik" data-side="${i}" title="${esc(o.titel ?? 'Forsiden')}" aria-label="Side ${i + 1}: ${esc(o.titel ?? 'Forsiden')}"><i></i></button>`).join('')
    + '</span></span>'
    + '<button class="bog-pil" data-bladr="1" aria-label="Næste side">›</button>'
    // "Begynd" kun, når der er noget at begynde på (stilguiden A9: kun det, der findes)
    + (opslag.length > 1 ? `<button class="knap bog-begynd" data-begynd>${esc(tekster.FORSIDE.begynd)} ›</button>` : '')
    // En bog, der kun har forsiden: linjen siger det, i stedet for grå pile og "Side 1 af 1" (Ørsted, Ø1)
    + (kunForside ? `<p class="bog-paa-vej">${esc(tekster.FORSIDE.påVej)}</p>` : '')
    + '</nav>';
  const ramme = rod.querySelector('.bog-ramme');
  const sidetal = rod.querySelector('.bog-sidetal');
  const [forrige, næste] = rod.querySelectorAll('.bog-pil');
  const begynd = rod.querySelector('.bog-begynd');
  if (kunForside) for (const e of [forrige, næste, rod.querySelector('.bog-midt')]) e.hidden = true;
  const rulning = lavRulning(rod, { rolig }); // den smarte rullebjælke (js/bog-rulning.js)

  function vis(ny, retning = 0) {
    nr = Math.max(0, Math.min(ny, opslag.length - 1));
    const o = opslag[nr];
    // Det gamle opslag bliver et blad, der vendes væk (før scenen fjernes, så tegningen er med)
    rod.querySelector('.bog-blad')?.remove();
    const blad = retning && !rolig && ramme.animate && ramme.childElementCount ? lavBlad(ramme) : null;
    const gammelTop = ramme.scrollTop;
    scene?.fjern();
    scene = null;
    ramme.innerHTML = o.slags === 'forside' ? forsideHTML(bog, tekster.FORSIDE)
      : o.slags === 'sider' ? siderHTML(o, tekster.BOGEN)
        : o.slags === 'ligning' ? ligningHTML(o, tekster.LIGNINGER[o.ligning], { bogId: bog.id, harNæste: nr < opslag.length - 1, visning: læsVisning(bog.id), navne: tekster.SIDE_VISNING })
          : o.slags === 'om' ? omHTML(o, tekster.OM, bog.id) : sceneHTML(o);
    ramme.dataset.opslag = o.id;
    // "Næste side" nederst (efter forsiden): i opslagets egen plads, ellers sidst i opslaget
    const næsteSide = næsteSideHTML(opslag, nr);
    if (næsteSide) (ramme.querySelector('[data-naeste-plads]') ?? ramme.querySelector('.bog-opslag')).insertAdjacentHTML('beforeend', næsteSide);
    if (o.slags === 'forside' && !rolig) animerVignet(ramme);
    ramme.scrollTop = 0;
    if (o.slags === 'scene' && lavScene) scene = lavScene(o, ramme.querySelector('.bog-scene'));
    else if (o.slags === 'sider') scene = lavSider(ramme.querySelector('.bog-sider-opslag'), bog.id, tekster.BOGEN, rolig, () => bladr(1), lav, lavArk);
    else if (o.slags === 'ligning') scene = lavLigning(ramme.querySelector('.bog-ligning-opslag'), bog.id, tekster.LIGNINGER[o.ligning], { rolig });
    else if (o.slags === 'om') scene = lavOm(ramme.querySelector('.bog-om-opslag'), tekster.OM);
    // Portrættet toner ind, når det er hentet (ingen tom ramme, der blinker)
    const img = ramme.querySelector('.bog-portræt img');
    if (img && !img.complete) {
      img.classList.add('henter');
      img.addEventListener('load', () => img.classList.remove('henter'), { once: true });
      img.addEventListener('error', () => img.classList.remove('henter'), { once: true });
    }
    if (blad) vend(blad, retning, gammelTop);
    sidetal.textContent = `Side ${nr + 1} af ${opslag.length}`;
    pile();
  }

  function vend(blad, retning, top) {
    const tid = lav ? VEND_TID_LAV : VEND_TID;
    const frem = retning > 0;
    blad.insertAdjacentHTML('beforeend', `<div class="bog-blad-skygge"></div>${lav ? '' : '<div class="bog-blad-skær"></div>'}`);
    rod.append(blad);
    // Lige over rammen, uanset hvilket element bladet måles fra
    const r = ramme.getBoundingClientRect(), f = blad.offsetParent ?? document.body, p = f.getBoundingClientRect();
    Object.assign(blad.style, { top: `${r.top - p.top - f.clientTop + f.scrollTop}px`, left: `${r.left - p.left - f.clientLeft + f.scrollLeft}px`, width: `${r.width}px`, height: `${r.height}px`, transformOrigin: frem ? 'left center' : 'right center' });
    blad.scrollTop = top;
    const slut = frem ? -90 : 90;
    const a = blad.animate([{ transform: 'perspective(4200px) rotateY(0deg)' }, { transform: `perspective(4200px) rotateY(${slut}deg)` }], { duration: tid, easing: 'cubic-bezier(0.45, 0, 0.75, 0.6)' });
    blad.querySelector('.bog-blad-skygge').animate([{ opacity: 0 }, { opacity: 0.75 }], { duration: tid, easing: 'ease-in', fill: 'forwards' });
    blad.querySelector('.bog-blad-skær')?.animate([{ transform: `translateX(${frem ? 120 : -120}%)` }, { transform: `translateX(${frem ? -120 : 120}%)` }], { duration: tid, easing: 'ease-in-out', fill: 'forwards' });
    // Det nye opslag ligger i skygge ved ryggen og lyser op, mens bladet drejer væk
    if (!lav) ramme.animate([{ filter: 'brightness(0.82)' }, { filter: 'none' }], { duration: tid, easing: 'ease-out' });
    a.onfinish = a.oncancel = () => blad.remove();
  }

  function pile() {
    forrige.disabled = låst || nr === 0;
    næste.disabled = låst || nr === opslag.length - 1;
    // På forsiden står "Begynd ›" i stedet for "›" (én vej frem ad gangen, stilguiden A3)
    if (begynd) {
      begynd.hidden = nr !== 0;
      næste.hidden = nr === 0;
    }
    for (const p of rod.querySelectorAll('.bog-prik')) {
      const her = Number(p.dataset.side) === nr;
      p.disabled = låst;
      p.classList.toggle('her', her);
      if (her) p.setAttribute('aria-current', 'page'); else p.removeAttribute('aria-current');
    }
  }
  // Et tryk på en prik: direkte til den side (bladet vendes én gang, frem eller tilbage)
  function gåTilSide(ny) {
    if (låst || ny === nr || ny < 0 || ny >= opslag.length) return false;
    vis(ny, ny - nr);
    påBladr?.(nr);
    return true;
  }

  function bladr(retning) {
    if (låst) return false;
    const ny = nr + Math.sign(retning);
    if (ny < 0 || ny >= opslag.length) return false;
    vis(ny, retning);
    påBladr?.(nr);
    return true;
  }

  const klik = (h) => {
    const b = h.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.bladr) bladr(Number(b.dataset.bladr));
    else if (b.classList.contains('bog-prik')) gåTilSide(Number(b.dataset.side));
    else if (b.hasAttribute('data-hylden')) påHylden?.();
    else if (b.hasAttribute('data-begynd') && !påBegynd?.()) bladr(1);
  };
  rod.addEventListener('click', klik);

  // Et vandret stryg bladrer (lodret ruller siden som normalt: touch-action: pan-y i CSS)
  let start = null;
  const ned = (h) => { if (h.isPrimary && !låst && !h.target.closest('button, input, [data-ingen-stryg]')) start = { x: h.clientX, y: h.clientY, id: h.pointerId }; };
  const op = (h) => {
    if (!start || h.pointerId !== start.id) return;
    const dx = h.clientX - start.x, dy = h.clientY - start.y;
    start = null;
    if (Math.abs(dx) > STRYG && Math.abs(dx) > 1.5 * Math.abs(dy)) bladr(dx < 0 ? 1 : -1);
  };
  const væk = () => { start = null; };
  ramme.addEventListener('pointerdown', ned);
  ramme.addEventListener('pointerup', op);
  ramme.addEventListener('pointercancel', væk);

  vis(0);

  return {
    vis: (n) => vis(n, Math.sign(n - nr)),
    bladr,
    nr: () => nr,
    antal: () => opslag.length,
    opslag: () => opslag[nr].id,
    find: (id) => opslag.findIndex((o) => o.id === id),
    scene: () => scene,
    rulning: () => rulning.tilstand(),
    lås(ja) {
      låst = Boolean(ja);
      rod.classList.toggle('bog-låst', låst);
      pile();
    },
    fjern() {
      rod.querySelector('.bog-blad')?.remove();
      scene?.fjern();
      scene = null;
      rulning.fjern();
      rod.removeEventListener('click', klik);
      ramme.removeEventListener('pointerdown', ned);
      ramme.removeEventListener('pointerup', op);
      ramme.removeEventListener('pointercancel', væk);
      rod.replaceChildren();
      rod.removeAttribute('data-bog');
    },
  };
}
