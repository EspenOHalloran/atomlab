// Forløb-klodsen (Serie 1, skabelonen i docs/fable/E3-forloeb.md): fører brugeren gennem én idé i 3-6 trin.
// Imens er kun scenen og forløbets linje fremme (klassen i-forløb på skærmen skjuler panelerne, opgaverne og kontakterne,
// se style.css). Linjen står under scenen: prikker, Spørg eller Så, gættet, trinets knapper, "‹", "Næste ›" og
// "Udforsk selv ›" (ud af turen).
//
// Forløbet er en sti, ikke en gang med låste døre (stilguiden B, E20 17. november 2026): Gættet er en invitation (trinets
// knapper står der også, og et tryk på en af dem lader gættet tone væk), "Næste ›" står der altid (før handlingen er gjort,
// viser den handlingen med delens visMig, og Så kommer, før man kan gå videre), knapperne bliver under Så, og er turen
// taget før, kan prikkerne trykkes. Scenen må delen lade virke i alle faser (forløbRørt() fra et tryk i scenen gør det
// samme som et tryk på en af trinets knapper).
//
// Teksterne står som data i js/data/forloeb/ ({ id, del, titel, kernesætning, trin: [{ id, spørg, gæt, gør, så, mere, ord }] }).
// mere (valgfri): en forklaring på, hvorfor det skete, der står under Så (fx Kvantefysik trin 2 og 4: "Tingene må gerne skæres
// ud i pap", prøven 28. november 2026). Så siger, hvad man så, og mere hvorfor. mereSpørg (valgfri, F2): På en lav skærm på
// langs står mere lukket bag det spørgsmål (en gul pille med pæren), så linjen ikke bliver for høj. Har delen
// mereBagKnap (Opdagelserne), gælder det på alle telefoner, også på højkant (bogens lærred blev ellers 120 px, B20).
// Et svar står altid under sit spørgsmål (stilguiden B20, jeres pc-prøve 4. december 2026: "Nej." stod alene i Batteriet):
// Når mere står fremme, står mereSpørg med pæren forrest i samme afsnit (.fl-mere-hoved), og gættets svar har gættet
// foran ("Dit gæt: Den tager ledningen. Ja, …").
// link (valgfri, 21. december 2026): { tekst: 'Se lysuret ›', gaa: 'kosmos:tidhvorfor:lysur' }: en knap i rækken, når mere står
// fremme, til et fænomen på en anden skærm (skærm:id:sted). Klodsen husker trinet, og fænomenet viser "‹ Tilbage til turen"
// (forløbRetur, tilbageTilTuren og glemRetur), som åbner turen igen ved trinets Så.
// fokus (valgfri, F3): et navn på det, trinet handler om (fx 'ske'). Delen giver navnet en plads og en størrelse i
// fokus ({ ske: { mål: [x, y, z], kasse: [b, h] }, hele: {...} } eller en funktion navn => {...} | null), og klodsen
// kalder fokusPå (js/scene3d.js), når trinet starter, når man går tilbage, og når skærmen får ny størrelse. Et trin uden
// fokus bruger delens fokus.hele, hvis den findes, og ellers layout() som før. "Det så du" viser hele scenen igen.
// Delen leverer det, der rører scenen, pr. trin-id:
//   start()       sætter scenen op til trinet (kaldes også, når man går tilbage, så den skal kunne gentages)
//   knapper       [{ id, tekst, kugle, gør(), aktiv(), tæller(), valgt() }]: trinets handling (de eneste knapper, der er
//                 fremme). Må være en getter, hvis knapperne skifter undervejs (linjen tegnes igen efter hvert tryk og
//                 efter tegnForløb()). valgt() giver knappen klassen valgt.
//   færdig()      er handlingen gjort?
//   mærke         en kort tekst før trinets "✓" (eller en funktion), false: intet "✓" (et roligt trin, gryden i Ild 3)
//   visMig()      gør handlingen for brugeren (når man trykker "Næste ›", før handlingen er gjort)
//   vis           CSS-vælgere for det, der skal være fremme i trinet ud over scenen (fx det lille periodiske system)
//   skilte        [{ tekst, punkt(v), når }] eller en funktion, der giver dem: små skilte i scenen, der forklarer det, man
//                 ser, dér hvor det sker (stilguiden B20 og B14). punkt(v) sætter v (en THREE.Vector3) til et sted i verden,
//                 og skiltet står over det med en lille streg ned og følger med, når det flytter sig. når: 'så' (standard:
//                 når handlingen er gjort), 'gør' (mens man gætter og prøver) eller 'altid'. Skiltene står inden for scenen
//                 og aldrig oven i hinanden (B18). Kun i dele med en 3D-scene (.vindue).
// og for hele forløbet: slutTekst() (en linje under kernesætningen), veje [{ tekst, primær, gør }] (højst tre veje videre,
// eller { tekst, hvorfor: id } for et "Hvorfor?"-kort, som en gul pille med pæren (stilguiden A5); en vej med gør får "›", undtagen med
// her: true, når man bliver i laboratoriet, fx "Leg frit"; "Næste tur: … ›" laver klodsen selv, se slutVeje), layout() (scenen har fået ny størrelse), slut() (kaldes, når
// forløbet slutter, springes over eller stoppes). En tur tages igen med "▶ Tur" i toplinjen (lavTurKnap).
// En tur har 1-2 gæt, og kun hvor svaret overrasker, præcis ét svar er rigtigt, og man ser det i scenen (stilguiden B4). De andre
// trin starter i fasen 'gør'. Et gæt kan have svar (et kort svar, der står under Så, når man har gættet det). Forløbet kan have før: { id, del, tekst } (et andet forløb, der bør tages først): Er det ikke taget, står et link til det
// i første trin. forløbVink(tekst) skriver en kort linje i linjen (fx hvorfor et træk ikke lykkedes), til trinet skifter.
// Klodsen husker i fremgang.js, om forløbet er taget (✓ i "Din fremgang") eller sprunget over. Uden noget af det starter
// delen forløbet af sig selv (starterSelv).
//
// Et tydeligt slut (F6 og afsnit 3 i docs/plan-mindre-paa-skaermen.md, M3 28. november 2026): Når et trins handling er
// gjort, kommer et kort "✓" midt i scenen, der glider ned til trinets prik (delens trin kan give mærke: en kort tekst før
// "✓", fx "4 vandmolekyler"). Har turen opsamling: { hvorfor, betydning }, står "Det så du" som et kort midt i scenen i
// to små sider (1: "Det så du" og "Hvorfor er det spændende?", 2: "Hvad betød det?", slutTekst og vejene), og linjen
// er skjult imens (skærmen har klassen fl-slut-kort), så scenen og kortet har hele pladsen. "‹" står i kortet. Ture uden opsamling (Kosmos, Solsystemet og Opdagelserne, til M8 giver dem en) har "Det så du" i linjen som før.
// visFærdig(skærm, {...}) er det samme slut for en øvelse uden for en tur (knaldgassen i laboratoriet).

import { lyd } from './lyd.js';
import { Vector3 } from 'three';
import { centrerVindue, fokusPå, ROLIG, verden } from './scene3d.js';
import { dæmpPiller, visBesked } from './beskeder.js';
import { lukHvorfor, visHvorfor } from './lag.js';
import * as fremgang from './fremgang.js';
import { åbnForløb, åbnFænomen } from './gaa.js';
import { næsteTur } from './data/forloeb/liste.js';
import { introKører } from './introflag.js';

const SÅ_EFTER = 700; // ms efter handlingen, før Så kommer (man skal nå at se det ske)
const VISER_I = 6000; // ms, "Næste ›" venter på delens visMig, før et nyt tryk går videre uden (hvis den ikke blev færdig)
const TONING = 1100; // ms med klassen fra-forløb (laboratoriet toner ind i to skridt, style.css)
const SØG = new URLSearchParams(location.search);
// I de automatiske tests starter et forløb kun af sig selv med ?forloebstart (ellers ville alle Værkstedets tests ramme det)
const SELV_I_TEST = !SØG.has('test') || SØG.has('forloebstart');
// Lav skærm på langs (telefonen): linjen står i en kolonne til højre (style.css), og mere står bag sit spørgsmål (F2)
const LAV_SKÆRM = matchMedia('(max-height: 500px) and (orientation: landscape)');
// Telefonen (begge veje): Her må linjen gerne blive lavere igen, når gættet er væk, så scenen får pladsen tilbage (på
// langs står linjen ved siden af scenen, og på højkant er gættet ofte meget højere end resten, fx i Opdagelserne)
const TELEFON = matchMedia('(max-width: 560px), (max-height: 500px)');

let k = null; // det forløb, der kører: { data, del, skærm, linje, nr, fase, gæt, viser, vist, vink, igen }
let token = 0; // så timere fra et gammelt trin ikke rører et nyt
let poll = null;
let viserTimer = null;
let såTimer = null;

// Skal forløbet starte af sig selv? Første gang i delen, til man har taget det eller sprunget det over.
export function starterSelv(data) {
  return SELV_I_TEST && !introKører() && !fremgang.forløbTaget(data.id) && !fremgang.forløbSprunget(data.id);
}

export function kørerForløb() {
  return k ? k.data.id : null;
}

// Tegner linjen igen (fx når et tryk i scenen har ændret trinets knapper)
export function tegnForløb() {
  if (k && k.fase === 'gør') tegn();
}

// En kort linje i forløbets linje (fx "Prøv at sætte det på oxygen"). Står, til trinet skifter, eller til næste vink.
export function forløbVink(tekst) {
  if (!k || k.vink === tekst) return;
  k.vink = tekst;
  tegn();
}

// Fasen i det forløb, der kører ('gæt', 'gør', 'så' eller 'slut'), fx så et tryk i scenen kun tæller, når trinet venter på det
export function forløbFase() {
  return k ? k.fase : null;
}

// Venter trinet på handlingen? (fasen 'gæt' eller 'gør': Man må gerne handle uden at gætte, stilguiden B4)
export function forløbVenter() {
  return Boolean(k && (k.fase === 'gæt' || k.fase === 'gør'));
}

// Brugeren er gået i gang i scenen uden at gætte ("jeg vil prøve selv"): Gættet toner væk, og instruksen står hvidt
export function forløbRørt() {
  if (!k || k.fase !== 'gæt') return;
  k.fase = 'gør';
  tegn();
}

// Et trins link til et fænomen (link): turen, man kom fra, til man går tilbage (tilbageTilTuren) eller forlader fænomenet
// (glemRetur i fænomenets stop). genoptag: det trin, startForløb skal åbne turen ved.
let retur = null; // { del, id, nr }
let genoptag = null; // { id, nr }
export const forløbRetur = () => retur;
export function glemRetur() {
  retur = null;
}
export function tilbageTilTuren() {
  if (!retur) return;
  const { del, id, nr } = retur;
  retur = null;
  genoptag = { id, nr };
  åbnForløb(del, id);
}

export function startForløb(data, del) {
  if (k) afslut({ stille: true });
  const skærm = document.getElementById(data.del);
  lukHvorfor();
  dæmpPiller(true);
  skærm.classList.add('i-forløb');
  const linje = document.createElement('div');
  linje.className = 'forløb-linje';
  linje.setAttribute('role', 'region');
  linje.setAttribute('aria-label', `Tur: ${data.titel}`);
  linje.addEventListener('click', klik);
  skærm.append(linje);
  // igen: turen er taget før, så prikkerne kan trykkes (stilguiden B7)
  k = { data, del, skærm, linje, nr: 0, fase: 'gør', gæt: null, viser: false, vist: [], vink: '', igen: fremgang.forløbTaget(data.id) };
  // Introduktionen tilpasses, når skærmen får sin størrelse (første gang er den måske ikke vist endnu, eller den drejes).
  // Skærmen og ikke linjen: Så ændrer tilpasningen ikke det, der holdes øje med, og den kan ske med det samme, før
  // billedet tegnes (ingen løkke i ResizeObserver).
  k.størrelse = new ResizeObserver(() => tilpasIntro());
  k.størrelse.observe(skærm);
  const fra = genoptag?.id === data.id ? genoptag.nr : null;
  genoptag = null;
  gåTil(fra ?? 0);
  if (fra != null) genoptagTrin();
}

// Tilbage fra trinets link: Så og mere står fremme, som da man gik, og delen viser handlingen igen, så scenen passer til Så
function genoptagTrin() {
  ryd();
  k.fase = 'så';
  k.mereÅben = true;
  tegn();
  delTrin().visMig?.();
}

// Skærmen har fået en ny størrelse (drejet, fuld skærm): Linjen må gerne blive lavere igen, og kameraet ser på trinets
// fokus igen (F3). Kun for dele med fokus, så de andre er som før.
let størrelseVenter = false;
addEventListener('resize', () => {
  if (!k || størrelseVenter) return;
  størrelseVenter = true;
  requestAnimationFrame(() => {
    størrelseVenter = false;
    if (!k) return;
    k.linje.style.minHeight = '';
    if (k.del.fokus) nytLayout(false);
  });
});

// Kaldes af delens stop (skærmskift): forløbet slutter uden at blive husket som taget eller sprunget over,
// så det starter igen næste gang
export function stopForløb() {
  if (k) afslut({ stille: true });
}

function ryd() {
  token++;
  clearInterval(poll);
  clearTimeout(viserTimer);
  clearTimeout(såTimer);
  poll = viserTimer = såTimer = null;
}

let toningTimer = null;

// stille: ved et skærmskift eller et skift i delen (ingen zoom og ingen toning). toning: laboratoriet toner ind i to
// skridt (scenen og det, man styrer med, først, og det, man læser, lidt efter, stilguiden B8)
function afslut({ sprunget = false, stille = false, toning = !stille } = {}) {
  ryd();
  const { data, del, skærm, linje } = k;
  for (const el of k.vist) el.classList.remove('fl-vis');
  const varKort = Boolean(k.slutLag);
  k.størrelse?.disconnect();
  skiltLag?.remove();
  skiltLag = null;
  lukSlutKort();
  lukFærdig();
  k = null;
  linje.remove();
  skærm.classList.remove('i-forløb');
  // Kortet "Det så du" gav scenen hele pladsen (linjen var skjult). Mål hullet med det samme, så en vej, der selv stiller
  // kameraet (fx "Leg frit: pladen" i Liv), regner med laboratoriets scene og ikke kortets (M7)
  if (varKort) centrerVindue();
  if (toning) {
    clearTimeout(toningTimer);
    for (const s of document.querySelectorAll('.fra-forløb')) s.classList.remove('fra-forløb');
    skærm.classList.add('fra-forløb');
    toningTimer = setTimeout(() => skærm.classList.remove('fra-forløb'), TONING);
  }
  dæmpPiller(false);
  lukHvorfor();
  if (sprunget) fremgang.markérForløb(data.id, 'sprunget');
  del.slut?.();
  // Scenen får panelerne igen. Ikke ved et skærmskift eller et skift i delen (stille): Så har den nye skærm sit eget kamera.
  if (!stille) {
    requestAnimationFrame(() => {
      centrerVindue();
      del.layout?.();
    });
  }
  // En del kan selv sige, hvad beskeden skal sige (Opdagelserne: at bogen fortsætter på næste side, 8. december 2026)
  if (sprunget && !stille) {
    visBesked({ varighed: 7000, ...(del.udforsk ?? { titel: 'Udforsk selv', tekst: `Du kan tage turen "${data.titel}" igen med ▶ Tur øverst.` }) });
  }
}

const trin = () => k.data.trin[k.nr];
const delTrin = () => k.del.trin[trin().id] ?? {};
const sidste = () => k.nr === k.data.trin.length - 1;

function gåTil(nr) {
  ryd();
  k.nr = Math.max(0, Math.min(nr, k.data.trin.length - 1));
  k.gæt = null;
  k.viser = false;
  k.vistHandling = false;
  k.vink = '';
  k.mereÅben = false;
  lukSlutKort();
  lukFærdig();
  k.linje.style.minHeight = ''; // (linjen må kun vokse inden for et trin, F2)
  for (const el of k.vist) el.classList.remove('fl-vis');
  const d = delTrin();
  d.start?.();
  k.vist = (d.vis ?? []).flatMap((v) => [...k.skærm.querySelectorAll(v)]);
  for (const el of k.vist) el.classList.add('fl-vis');
  k.fase = trin().gæt ? 'gæt' : 'gør';
  ventPåHandling();
  tegn();
  nytLayout(true);
}

// Scenen har fået en ny størrelse (panelerne er skjult, eller noget er kommet frem): centrér den, og lad kameraet se på
// trinets fokus (blødt), eller lad delen zoome igen (layout), når browseren har lagt siden om
function nytLayout(blødt) {
  requestAnimationFrame(() => {
    if (!k) return;
    centrerVindue();
    if (!fokusér(blødt)) k.del.layout?.();
  });
}

// Kameraet pr. trin (F3): trinets fokus, eller delens fokus.hele i et trin uden fokus og i "Det så du". Falsk, hvis delen
// ikke har noget at se på lige nu (så bruges layout som før).
function fokusOm(navn) {
  const f = k?.del.fokus;
  if (!f || !navn) return null;
  return (typeof f === 'function' ? f(navn) : f[navn]) ?? null;
}
function fokusér(blødt) {
  if (!k) return false;
  const navn = k.fase === 'slut' ? 'hele' : (trin().fokus ?? 'hele');
  const f = fokusOm(navn);
  if (!f) return false;
  fokusPå({ ...f, blødt });
  return true;
}

// Til delen: Se på trinets fokus igen (fx når delen selv har stillet kameraet, efter et skift mellem to scener).
// Falsk, hvis trinet ikke har noget fokus (så stiller delen selv kameraet).
export function forløbFokus(blødt = false) {
  return fokusér(blødt);
}

// Venter på, at handlingen er gjort (også mens man gætter: Man må gerne handle uden at gætte, stilguiden B4)
function ventPåHandling() {
  const mit = token;
  const d = delTrin();
  poll = setInterval(() => {
    if (mit !== token || !d.færdig?.()) return;
    clearInterval(poll);
    poll = null;
    såTimer = setTimeout(() => { if (mit === token) tilSå(); }, SÅ_EFTER);
  }, 150);
}

function tilSå() {
  clearInterval(poll);
  clearTimeout(viserTimer);
  poll = null;
  k.viser = false;
  // Det sidste trin går direkte til "Det så du", medmindre det har sin egen Så-tekst (så kommer den først)
  if (sidste() && !trin().så) return tilSlut();
  k.fase = 'så';
  k.vink = ''; // et vink fra gør (fx et forsøg, der ikke lykkedes) hører ikke til Så
  tegn();
  visTrinMærke();
}

// "✓" midt i scenen, der glider ned til trinets prik (F6, stilguiden B12): Man ser, at trinet er gjort, der hvor man kiggede
function visTrinMærke() {
  const d = delTrin();
  if (d.mærke === false) return; // (et roligt trin uden "✓", fx gryden i Ild 3)
  const titel = (typeof d.mærke === 'function' ? d.mærke() : d.mærke) ?? '';
  visFærdig(k.skærm, { titel, til: k.linje.querySelectorAll('.fl-prikker i')[k.nr] });
}

// "Næste ›", før handlingen er gjort: Delen viser handlingen (visMig), og Så kommer, når den er gjort, så ingen misser
// pointen (Opus' noter til E20, afsnit 3.1). Et nyt tryk, mens den viser, gør ingenting. Har delen ingen visMig, eller
// blev den ikke færdig, går et nyt tryk direkte til Så.
function næsteFørHandling() {
  const d = delTrin();
  if (k.fase === 'gæt') k.fase = 'gør';
  if (k.viser) return;
  if (d.visMig && !k.vistHandling) {
    k.vistHandling = true;
    k.viser = true;
    const mit = token;
    viserTimer = setTimeout(() => { if (mit === token && k) { k.viser = false; tegn(); } }, VISER_I);
    d.visMig();
    tegn();
    return;
  }
  tilSå();
}

// "Det så du": forløbet er taget
function tilSlut() {
  k.fase = 'slut';
  fremgang.markérForløb(k.data.id, 'taget');
  for (const opdater of turKnapper) opdater(); // prikken på "▶ Tur" (lavTurKnap)
  lyd.klaret();
  tegn();
  if (k.data.opsamling) {
    // Kortet midt i scenen (F6). Linjen er skjult, så scenen centreres igen og viser det hele (fokus.hele eller layout)
    lukFærdig();
    k.skærm.classList.add('fl-slut-kort');
    k.side = 1;
    tegnSlutKort();
    nytLayout(true);
    return;
  }
  // Uden opsamling ("Det så du" i linjen): trinets "✓", og kameraet viser hele scenen igen (delens fokus.hele, F3)
  visTrinMærke();
  if (k.del.fokus) fokusér(true);
}

// "Det så du" som et kort midt i scenen i to små sider (afsnit 3 i planen): Side 1 er det, man så, og hvorfor det er
// spændende, side 2 hvad det betød og vejene videre. Overskrifterne er små og ens i alle ture. Scenen tones lidt ned
// bagved (den er færdig). Knapperne går til klik() som linjens: "‹" på side 1 går et trin tilbage (som linjens), og "‹"
// på side 2 går til side 1.
function tegnSlutKort() {
  const { data, del } = k;
  const o = data.opsamling;
  if (!k.slutLag) {
    const lag = document.createElement('div');
    lag.className = 'færdig-lag tur-slut';
    const kort = document.createElement('div');
    kort.className = 'færdig-kort';
    kort.setAttribute('role', 'region');
    kort.setAttribute('aria-label', `Det så du: ${data.titel}`);
    kort.addEventListener('click', klik);
    lag.append(kort);
    // I scenen: 3D-vinduet, eller bogen i Opdagelserne (.opd-rum er dens scene, M8)
    (k.skærm.querySelector(':scope > :is(.vindue, .opd-rum)') ?? k.skærm).append(lag);
    k.slutLag = lag;
  }
  const kort = k.slutLag.firstChild;
  const afsnit = (overskrift, tekst) => `<div class="fk-afsnit"><p class="fk-overskrift">${esc(overskrift)}</p><p class="fk-tekst">${esc(tekst)}</p></div>`;
  if (k.side === 1) {
    kort.innerHTML = `<p class="fk-titel">Turen er færdig ✓</p>${afsnit('Det så du', data.kernesætning)}${afsnit('Hvorfor er det spændende?', o.hvorfor)}`
      + '<div class="fl-række fk-veje"><button class="fl-tilbage" data-nav="tilbage" title="Et trin tilbage" aria-label="Et trin tilbage">‹</button>'
      + '<span class="fk-side">1 af 2</span><button class="fk-næste" data-nav="side" data-side="2">Næste ›</button></div>';
  } else {
    kort.innerHTML = afsnit('Hvad betød det?', o.betydning) + (del.slutTekst ? `<p class="fk-lille">${esc(del.slutTekst())}</p>` : '')
      + `<div class="fl-række fk-veje"><button class="fl-tilbage" data-nav="side" data-side="1" title="Tilbage til side 1" aria-label="Tilbage til side 1">‹</button>${vejKnapper()}</div>`;
  }
  kort.dataset.side = String(k.side);
  kort.scrollTop = 0;
  kort.querySelector('.fk-næste, .fl-vej.primær, .fl-vej')?.focus({ preventScroll: true });
}

function lukSlutKort() {
  if (!k?.slutLag) return;
  k.slutLag.remove();
  k.slutLag = null;
  k.skærm.classList.remove('fl-slut-kort');
}

// Vejene på kortet: delens egne og "Næste tur: … ›" (22. december 2026), som klodsen selv sætter ind lige efter den vigtige
// vej (den fyldte, fx "Leg frit"). Hvilken tur det er, siger næsteTur (liste.js). Den er altid stille.
// En vej i delen kan have tur: '<id>', når den starter en tur. Er det den næste, bruger knappen vejens gør (så turen starter
// på stedet, fx kæderne i Liv og Ild), og vejen står ikke to gange. Er det en anden tur, vises vejen kun, hvis den har en tekst.
function slutVeje() {
  const næste = næsteTur(k.data.id, fremgang.forløbTaget);
  const alle = k.del.veje ?? [];
  const veje = alle.filter((v) => v.tur !== næste.id && v.tekst);
  const gør = alle.find((v) => v.tur === næste.id)?.gør ?? (() => åbnForløb(næste.del, næste.id));
  veje.splice(Math.max(0, veje.findIndex((v) => v.primær)) + 1, 0, { tekst: `Næste tur: ${næste.titel}`, næsteTur: næste.id, gør });
  return veje;
}

// Vejene videre. Et spørgsmål er en gul pille med en pære, der åbner et kort. En vej et andet sted hen har "›" (stilguiden
// A5 og A8)
function vejKnapper() {
  k.veje = slutVeje();
  return k.veje.map((v, i) => {
    if (v.næsteTur) return `<button class="fl-vej fl-næste-tur" data-vej="${i}" data-tur="${v.næsteTur}">${esc(v.tekst)} ›</button>`;
    if (v.hvorfor) return `<button class="fl-vej hvorfor" data-vej="${i}">${esc(v.tekst)}</button>`;
    const pil = v.gør && !v.her && !v.tekst.includes('›') ? ' ›' : '';
    return `<button class="fl-vej${v.primær ? ' primær' : ''}" data-vej="${i}">${esc(v.tekst)}${pil}</button>`;
  }).join('');
}

function klik(h) {
  const b = h.target.closest('button');
  if (!b || !k || b.disabled) return;
  if (b.classList.contains('fagord')) return; // ordforklaringen klarer sig selv
  const d = delTrin();
  if (b.dataset.gaet != null) {
    if (k.fase !== 'gæt') return;
    lyd.klik();
    k.gæt = Number(b.dataset.gaet);
    k.fase = 'gør';
    tegn();
  } else if (b.dataset.knap) {
    const knap = d.knapper?.find((x) => x.id === b.dataset.knap);
    if (!knap) return;
    if (k.fase === 'gæt') k.fase = 'gør'; // handlet uden at gætte
    knap.gør();
    tegn();
  } else if (b.dataset.nav === 'næste') {
    if (k.fase === 'gæt' || k.fase === 'gør') {
      lyd.klik();
      return næsteFørHandling();
    }
    if (sidste()) return tilSlut(); // (lyd.klaret i stedet for klik)
    lyd.klik();
    gåTil(k.nr + 1);
  } else if (b.dataset.nav === 'trin') {
    lyd.klik();
    gåTil(Number(b.dataset.nr));
  } else if (b.dataset.nav === 'tilbage') {
    lyd.klik();
    gåTil(k.fase === 'slut' ? k.nr : k.nr - 1);
  } else if (b.dataset.nav === 'før') {
    // Det andet forløb først: dette stoppes uden at blive husket, så det starter igen næste gang
    lyd.klik();
    const før = k.data.før;
    afslut({ stille: true });
    åbnForløb(før.del, før.id);
  } else if (b.dataset.nav === 'mere') {
    // mere bag sit spørgsmål på en lav skærm, eller på telefonen med delens mereBagKnap (F2)
    lyd.klik();
    k.mereÅben = true;
    tegn();
    k.linje.querySelector('.fl-mere')?.focus?.({ preventScroll: true });
  } else if (b.dataset.nav === 'link') {
    // Til et fænomen på en anden skærm (delens stop slutter turen uden at huske den som taget eller sprunget over)
    lyd.klik();
    retur = { del: k.data.del, id: k.data.id, nr: k.nr };
    åbnFænomen(...trin().link.gaa.split(':'));
  } else if (b.dataset.nav === 'side') {
    // Kortet "Det så du": side 1 eller 2
    lyd.klik();
    k.side = Number(b.dataset.side) === 2 ? 2 : 1;
    tegnSlutKort();
  } else if (b.dataset.nav === 'spring') {
    lyd.klik();
    afslut({ sprunget: true });
  } else if (b.dataset.vej != null) {
    const vej = k.veje?.[Number(b.dataset.vej)];
    if (!vej) return;
    lyd.klik();
    if (vej.hvorfor) return visHvorfor(vej.hvorfor, b);
    // En vej til en anden skærm skal ikke zoome Værkstedet bagefter. Laboratoriet toner ind under alle veje.
    afslut({ stille: Boolean(vej.gør), toning: true });
    vej.gør?.();
  }
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Bygger linjen ud fra fasen: 'gæt' (Spørg, gættets knapper og trinets knapper), 'gør' (instruksen og trinets knapper),
// 'så' (Så, svaret på gættet, knapperne og "Næste ›") og 'slut' ("Det så du": kernesætningen og vejene videre). Har det
// sidste trin en Så-tekst, kommer den før "Det så du". Det, man skal gøre nu, står hvidt, og spørgsmålet, der er
// besvaret, toner ned (stilguiden B6). "Næste ›" står der altid: svag, til handlingen er gjort (B2).
// "En tur i 5 trin om, hvorfor …. Bagefter leger du frit." Antallet tælles her, emnet er turens om (og bagefter, hvor
// der ikke er et laboratorium bagefter, fx bøgerne i Opdagelserne). Komma før en ledsætning med hv- (dansk startkomma).
// Tom, når turen er taget før (k.igen) eller ikke har et om (fx Gåderne).
// kort: uden emnet (på telefonen, når der ikke er plads, se tegn(): turens navn står lige over).
function introTekst(kort = false) {
  const { om, bagefter, trin } = k.data;
  if (!om || k.igen) return '';
  const komma = /^hv/i.test(om) ? ',' : '';
  return `En tur i ${trin.length} trin${kort ? '' : ` om${komma} ${om}`}. ${bagefter ?? 'Bagefter leger du frit.'}`;
}

// ---------- Skilte i scenen (stilguiden B20, B14 og B18, 29. november 2026) ----------
// Trinets skilte (delTrin().skilte) i et lag over scenen. Laget tegnes kun om, når teksterne skifter, og en løkke flytter
// skiltene hvert billede, så de følger det, de peger på (fx elektronen i sin bane). Under kortet "Det så du" er de væk.
let skiltLag = null;
const tSkilt = new Vector3();
function skilteNu() {
  const d = delTrin();
  const liste = (typeof d.skilte === 'function' ? d.skilte() : d.skilte) ?? [];
  const venter = k.fase === 'gæt' || k.fase === 'gør';
  return liste.filter((m) => {
    const når = m.når ?? 'så';
    return når === 'altid' ? k.fase !== 'slut' : når === 'gør' ? venter : k.fase === 'så';
  });
}
function tegnSkilte() {
  const liste = k ? skilteNu() : [];
  // Trinets nummer er med i nøglen, for et nyt trin kan have et skilt med samme tekst, der peger på noget andet
  const nøgle = liste.length ? `${k.nr}|${liste.map((m) => m.tekst).join('|')}` : '';
  if ((skiltLag?.dataset.nøgle ?? '') === nøgle && (!skiltLag || skiltLag.isConnected)) return;
  skiltLag?.remove();
  skiltLag = null;
  const vindue = liste.length ? k.skærm.querySelector(':scope > .vindue') : null;
  if (!vindue) return;
  const lag = document.createElement('div');
  lag.className = 'fl-skilte';
  lag.dataset.nøgle = nøgle;
  for (const m of liste) {
    const el = document.createElement('p');
    el.className = 'fl-skilt';
    el.textContent = m.tekst;
    el.punkt = m.punkt;
    lag.append(el);
  }
  vindue.append(lag);
  skiltLag = lag;
  const løkke = () => {
    if (skiltLag !== lag || !k) return;
    flytSkilte(lag);
    requestAnimationFrame(løkke);
  };
  flytSkilte(lag);
  requestAnimationFrame(løkke);
}
// Skiltet står over sit punkt (stregen ned peger på det), inden for scenen og ikke oven i et andet: Så rykker det op
function flytSkilte(lag) {
  const r = lag.getBoundingClientRect();
  const c = verden.renderer?.domElement.getBoundingClientRect();
  if (!c || !r.width) return;
  const sat = [];
  for (const el of lag.children) {
    el.punkt(tSkilt.set(0, 0, 0)).project(verden.kamera);
    const halv = el.offsetWidth / 2 + 6;
    const h = el.offsetHeight + 6;
    const x = Math.min(r.width - halv, Math.max(halv, c.left - r.left + ((tSkilt.x + 1) / 2) * c.width));
    let y = Math.min(r.height - 6, Math.max(h + 4, c.top - r.top + ((1 - tSkilt.y) / 2) * c.height));
    for (const [x2, y2, halv2] of sat) {
      if (Math.abs(x - x2) < halv + halv2 - 12 && Math.abs(y - y2) < h) y = y2 - h;
    }
    sat.push([x, y, halv]);
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
  }
}

// Introduktionen må ikke få linjen til at rulle i kolonnen på telefonen (så "Næste ›" ikke forsvinder forneden): Er der
// ikke plads, står den kort, og er der stadig ikke plads, står den ikke (målt 29. november 2026: Uden det rullede seks
// ture på 844×390). Kaldes, når linjen er tegnet, og når den får en ny størrelse (første gang er skærmen måske ikke vist
// endnu, og så er alt 0 høj).
function tilpasIntro() {
  const intro = k?.linje.querySelector('.fl-intro');
  if (!intro || !TELEFON.matches) return;
  const forHøj = () => k.linje.scrollHeight > k.linje.clientHeight + 1;
  if (!forHøj()) return;
  if (!intro.classList.contains('kort')) {
    intro.textContent = introTekst(true);
    intro.classList.add('kort');
  }
  if (forHøj()) intro.remove();
}

function tegn() {
  const { data, del, linje } = k;
  const t = trin();
  const d = delTrin();
  const antal = data.trin.length;
  const slut = k.fase === 'slut';
  const prikker = data.trin.map((_, i) => {
    const klasse = `${i < k.nr || (i === k.nr && (k.fase === 'så' || slut)) ? 'ja' : ''}${i === k.nr && !slut ? ' nu' : ''}`;
    // Er turen taget før, kan man vælge trinene enkeltvis (stilguiden B7)
    return k.igen
      ? `<button class="fl-prik" data-nav="trin" data-nr="${i}" aria-label="Trin ${i + 1}"${i === k.nr && !slut ? ' aria-current="step"' : ''}><i class="${klasse}"></i></button>`
      : `<i class="${klasse}"></i>`;
  }).join('');
  let html = `<div class="fl-hoved"><b class="fl-titel">${esc(data.titel)}</b><span class="fl-prikker"${k.igen ? '' : ' aria-hidden="true"'}>${prikker}</span>`
    + `<span class="fl-nr">${slut ? 'Det så du' : `Trin ${k.nr + 1} af ${antal}`}</span>`
    + (slut ? '' : '<button class="fl-spring" data-nav="spring" title="Ud af turen: Prøv det hele selv">Udforsk selv ›</button>') + '</div>';
  const ord = (t.ord ?? []).join(' ');
  // Under Så kun de knapper, der stadig kan bruges (ingen døde knapper, når legetøjet er brugt op)
  const knapper = () => (d.knapper ?? []).filter((b) => k.fase !== 'så' || !b.aktiv || b.aktiv()).map((b) => {
    const tæller = b.tæller ? ` <small>${esc(b.tæller())}</small>` : '';
    return `<button class="fl-handling ${b.kugle ?? ''}${b.valgt?.() ? ' valgt' : ''}" data-knap="${b.id}"${b.aktiv && !b.aktiv() ? ' disabled' : ''}>`
      + `${b.kugle ? `<span class="kugle ${b.kugle}"></span>` : ''}${esc(b.tekst)}${tæller}</button>`;
  }).join('');
  // En nøgle (fx basernes farver i Liv): mærker, der ikke kan trykkes på. [{ tekst, klasse }]
  const nøgle = () => (d.nøgle ? `<span class="fl-nøgle" aria-label="Nøgle">${d.nøgle.map((m) => `<span class="fl-mærke ${m.klasse ?? ''}">${esc(m.tekst)}</span>`).join('')}</span>` : '');
  let række = '';
  // Introduktionen (jeres ønske 29. november 2026, docs/plan-b20-ture.md afsnit 1): Første gang (turen er ikke taget) og
  // kun i trin 1 står én lille linje over spørgsmålet, så længe man gætter eller prøver. Intet nyt kort, intet ekstra tryk.
  if (introTekst() && k.nr === 0 && (k.fase === 'gæt' || k.fase === 'gør')) html += `<p class="fl-lille fl-intro">${esc(introTekst())}</p>`;
  if (k.fase === 'gæt') {
    // gæt.alene: Svarene står alene i rækken, og trinets knapper kommer først efter gættet, så svar og handlinger ikke
    // blandes (Tychos trin "Jorden og Månen", fund 20. november 2026). Scenen virker stadig (forløbRørt, B1)
    const alene = Boolean(t.gæt.alene);
    html += `<p class="fl-tekst" data-ord-kun="${ord}">${esc(t.spørg)}</p>`
      + `<p class="fl-lille">${alene ? 'Gæt, eller tryk Næste ›.' : `<span class="fl-eller">Gæt, eller prøv selv. </span>${esc(t.gør ?? '')}`}</p>`;
    række = `<span class="fl-gætter">${t.gæt.valg.map((v, i) => `<button class="fl-gæt" data-gaet="${i}">${esc(v.tekst)}</button>`).join('')}</span>` + (alene ? '' : nøgle() + knapper());
  } else if (k.fase === 'gør') {
    // Instruksen: gættets "efter" (fx "Prøv det!") og trinets gør, uden at sige det samme to gange
    const efter = k.gæt != null ? t.gæt.valg[k.gæt].efter : '';
    const gør = t.gør ?? '';
    const instruks = efter && gør && !efter.includes(gør) ? `${efter} ${gør}` : (efter || gør);
    html += instruks
      ? `<p class="fl-tekst fl-spurgt" data-ord-kun="${ord}">${esc(t.spørg)}</p><p class="fl-tekst fl-gør">${esc(instruks)}</p>`
      : `<p class="fl-tekst" data-ord-kun="${ord}">${esc(t.spørg)}</p>`;
    række = nøgle() + knapper();
  } else if (k.fase === 'så') {
    html += `<p class="fl-tekst fl-så" data-ord-kun="${ord}">${esc(t.så)}</p>`;
    // Svaret på gættet står lige under Så og før hvorfor (stilguiden B20: resultatet, så hvorfor, 29. november 2026), med
    // gættet foran, så et "Ja" eller "Nej" aldrig står uden det, det svarer på (jeres pc-prøve 4. december 2026)
    const valg = k.gæt != null ? t.gæt?.valg[k.gæt] : null;
    if (valg?.svar) {
      const gæt = /[.!?…]$/.test(valg.tekst) ? valg.tekst : `${valg.tekst}.`;
      html += `<p class="fl-lille fl-svar-linje"><span class="fl-dit-gæt">Dit gæt: ${esc(gæt)}</span> <span class="fl-svar">${esc(valg.svar)}</span></p>`;
    }
    // På en lav skærm (og på telefonen, hvis delen har mereBagKnap) står mere bag sit spørgsmål, til man trykker (F2).
    // Ellers, og når man har trykket, står spørgsmålet forrest i afsnittet, så svaret aldrig står uden det.
    const mereLukket = t.mere && t.mereSpørg && (LAV_SKÆRM.matches || (del.mereBagKnap && TELEFON.matches)) && !k.mereÅben;
    if (mereLukket) html += `<p class="fl-tekst"><button class="hvorfor fl-mere-spørg" data-nav="mere">${esc(t.mereSpørg)}</button></p>`;
    else if (t.mere) html += `<p class="fl-tekst fl-mere" tabindex="-1" data-ord-kun="${ord}">${t.mereSpørg ? `<b class="fl-mere-hoved">${esc(t.mereSpørg)}</b> ` : ''}${esc(t.mere)}</p>`;
    // Knapperne bliver: Det, man lige har forstået, må man lege videre med (stilguiden B1)
    række = nøgle() + knapper() + (t.link && !mereLukket ? `<button class="fl-vej fl-link" data-nav="link">${esc(t.link.tekst)}</button>` : '');
  } else if (!data.opsamling) {
    html += `<p class="fl-tekst fl-så" data-ord-kun="">${esc(data.kernesætning)}</p>`;
    if (del.slutTekst) html += `<p class="fl-lille">${esc(del.slutTekst())}</p>`;
    række = vejKnapper();
  } // (med opsamling står "Det så du" i kortet midt i scenen, tegnSlutKort, og linjen har kun hovedet og "‹")
  if (k.vink && k.fase !== 'slut') html += `<p class="fl-lille fl-vink">${esc(k.vink)}</p>`;
  const før = data.før;
  if (før && k.nr === 0 && !slut && !fremgang.forløbTaget(før.id)) {
    html += `<p class="fl-lille"><button class="link-knap fl-før" data-nav="før">${esc(før.tekst)} ›</button></p>`;
  }
  const venter = k.fase === 'gæt' || k.fase === 'gør';
  const nav = (k.nr > 0 || slut ? '<button class="fl-tilbage" data-nav="tilbage" title="Et trin tilbage" aria-label="Et trin tilbage">‹</button>' : '')
    + (slut ? '' : `<button class="fl-næste${venter ? ' stille' : ''}" data-nav="næste"${venter ? ` title="${d.visMig ? 'Vis mig det, og gå videre' : 'Gå videre'}"` : ''}${k.viser ? ' aria-busy="true"' : ''}>Næste ›</button>`);
  html += `<div class="fl-række">${række}<span class="fl-nav">${nav}</span></div>`;
  // En blød toning, når fasen skifter (ikke ved hvert tryk)
  const skift = linje.dataset.fase !== k.fase || linje.dataset.nr !== String(k.nr);
  // Linjen må kun vokse i løbet af et trin på tablet og pc, så scenen ikke hopper mellem gæt, Så og tilbage (F2): Før
  // den tegnes om, bliver dens højde (fasen, der har stået fremme) den mindste højde. Nulstilles, når trinet skifter, og
  // ved en ny størrelse. Ikke på telefonen (TELEFON).
  if (slut && data.opsamling) linje.style.minHeight = '';
  else if (linje.dataset.nr === String(k.nr) && !TELEFON.matches) {
    const højde = linje.offsetHeight;
    if (højde > (parseFloat(linje.style.minHeight) || 0)) linje.style.minHeight = `${højde}px`;
  }
  linje.innerHTML = html;
  // Introduktionen må ikke få linjen til at rulle i kolonnen på telefonen (så "Næste ›" ikke forsvinder forneden): Er der
  // ikke plads, står den kort, og er der stadig ikke plads, står den ikke (målt 29. november 2026: Uden det rullede seks
  // ture på 844×390).
  tilpasIntro();
  tegnSkilte();
  linje.dataset.fase = k.fase;
  linje.dataset.nr = String(k.nr);
  if (skift) {
    linje.classList.remove('fl-skift');
    void linje.offsetWidth;
    linje.classList.add('fl-skift');
  }
}

// "▶ Tur" i toplinjen (E20, jeres valg 17. november 2026): Turen tages igen inde fra delen, ét fast sted i alle dele.
// Tegnet er ▶ som ved turene i listerne (22. december 2026: ↻ betyder "igen"). \uFE0E holder det fra at blive en emoji.
// ture: delens forløbsdata (forløbI(del) fra js/data/forloeb/liste.js). start(data) starter turen i delen. Har delen flere
// ture, åbner knappen en lille liste med ✓ ved dem, der er taget. Knappen er skjult, mens en tur kører (style.css).
// Prikken (klassen ny, jeres valg 17. november 2026): Så længe en af delens ture ikke er taget, har knappen en lyseblå
// prik, og listen skriver "Ny" ved den. Knapperne opdateres, når en tur bliver taget (turKnapper, tilSlut).
const turKnapper = new Set();
export function lavTurKnap(skærm, ture, start) {
  const top = skærm?.querySelector('.topbjælke .topknapper');
  if (!top || !ture.length || top.querySelector('.tur-knap')) return null;
  const knap = document.createElement('button');
  knap.className = 'knap lille tur-knap';
  knap.innerHTML = '<span aria-hidden="true">▶\uFE0E</span><span class="tur-tekst"> Tur</span>';
  const opdater = () => {
    const nye = ture.filter((t) => !fremgang.forløbTaget(t.id)).length;
    knap.classList.toggle('ny', nye > 0);
    if (ture.length > 1) knap.title = nye ? `Tag en tur (${nye} ${nye > 1 ? 'nye' : 'ny'})` : 'Tag en tur igen';
    else knap.title = `Tag turen "${ture[0].titel}"${nye ? '' : ' igen'}`;
    knap.setAttribute('aria-label', knap.title);
  };
  opdater();
  turKnapper.add(opdater);
  top.insertBefore(knap, top.querySelector('[title="Hjælp"]') ?? top.querySelector('.knap-fuldskaerm'));
  let liste = null;
  const udenfor = (h) => { if (liste && !liste.contains(h.target) && !knap.contains(h.target)) luk(); };
  const påEsc = (h) => { if (h.key === 'Escape') { h.stopPropagation(); luk(); knap.focus(); } };
  function luk() {
    liste?.remove();
    liste = null;
    knap.setAttribute('aria-expanded', 'false');
    removeEventListener('pointerdown', udenfor, true);
    removeEventListener('keydown', påEsc, true);
  }
  knap.addEventListener('click', () => {
    lyd.klik();
    if (ture.length === 1) return start(ture[0]);
    if (liste) return luk();
    liste = document.createElement('div');
    liste.className = 'tur-liste';
    liste.setAttribute('role', 'menu');
    for (const t of ture) {
      const b = document.createElement('button');
      b.setAttribute('role', 'menuitem');
      const taget = fremgang.forløbTaget(t.id);
      b.innerHTML = `<span class="tur-mærke">${taget ? '✓' : ''}</span><span>${esc(t.titel)}</span>${taget ? '' : '<span class="tur-ny">Ny</span>'}`;
      b.title = taget ? 'Taget. Tryk for at tage den igen.' : 'Ikke taget endnu';
      b.addEventListener('click', () => { lyd.klik(); luk(); start(t); });
      liste.append(b);
    }
    top.append(liste);
    knap.setAttribute('aria-expanded', 'true');
    addEventListener('pointerdown', udenfor, true);
    addEventListener('keydown', påEsc, true);
    liste.querySelector('button')?.focus({ preventScroll: true });
  });
  return knap;
}

// Kun til automatiske tests (via delens testAdgang)
export function forløbTest() {
  return {
    kører: () => kørerForløb(),
    trin: () => (k ? k.data.trin[k.nr].id : null),
    nr: () => (k ? k.nr : null),
    fase: () => (k ? k.fase : null),
    // Introduktionen i trin 1 (teksten i linjen, eller null)
    intro: () => k?.linje.querySelector('.fl-intro')?.textContent ?? null,
    // Skiltene i scenen: teksten, og om de står inden for scenen og ikke oven i hinanden
    skilte: () => {
      if (!skiltLag) return [];
      const v = skiltLag.getBoundingClientRect();
      const liste = [...skiltLag.children].map((el) => ({ tekst: el.textContent, r: el.getBoundingClientRect() }));
      return liste.map(({ tekst, r }, i) => ({
        tekst,
        inden: r.left >= v.left - 1 && r.right <= v.right + 1 && r.top >= v.top - 1 && r.bottom <= v.bottom + 1,
        fri: liste.every((o, j) => j === i || r.right <= o.r.left || r.left >= o.r.right || r.bottom <= o.r.top || r.top >= o.r.bottom),
      }));
    },
    // "Næste ›", før handlingen er gjort (viser handlingen med delens visMig)
    visMigNu: () => { if (k && (k.fase === 'gæt' || k.fase === 'gør')) næsteFørHandling(); },
    viser: () => Boolean(k?.viser),
    // Spring direkte til "Det så du" (testen af kortet i alle ture, M7)
    tilSlutNu: () => { if (k && k.fase !== 'slut') { lukFærdig(); tilSlut(); } },
    fokus: () => (k ? (k.fase === 'slut' ? 'hele' : (trin().fokus ?? 'hele')) : null),
    // Kortet "Det så du" midt i scenen (M3): siden, teksten, vejene og om det står inden for scenen og ikke skal rulles
    slutKort: () => {
      const kort = k?.slutLag?.firstChild;
      if (!kort) return null;
      const r = kort.getBoundingClientRect();
      const v = k.slutLag.getBoundingClientRect();
      return {
        side: k.side, tekst: kort.textContent, veje: [...kort.querySelectorAll('.fl-vej:not(.fl-næste-tur)')].map((b) => b.textContent), // (delens egne)
        næste: kort.querySelector('.fl-næste-tur')?.textContent ?? null,
        midt: Math.abs((r.left + r.right) / 2 - (v.left + v.right) / 2) < 4 && Math.abs((r.top + r.bottom) / 2 - (v.top + v.bottom) / 2) < 4,
        inden: r.left >= v.left - 1 && r.right <= v.right + 1 && r.top >= v.top - 1 && r.bottom <= v.bottom + 1,
        rulles: kort.scrollHeight > kort.clientHeight + 1 || kort.scrollWidth > kort.clientWidth + 1,
      };
    },
    // Det seneste "✓" (mærket) eller kort fra visFærdig
    færdigKort: () => færdigInfo(),
  };
}

// ---------- Et tydeligt slut (F6 i docs/plan-mindre-paa-skaermen.md, flyttet hertil fra js/knaldgas.js i M3) ----------
// visFærdig(skærm, { titel, tekst, stjerne, veje, til }): et kort midt i scenen (skærmens .vindue). Uden veje er det et
// mærke ("✓" eller "4 vandmolekyler ✓"), der kommer stort frem (stilguiden B12) og glider op, eller ned til elementet
// til (trinets prik i linjen). Med veje står det, til man vælger en vej eller trykker ved siden af det, og scenen tones lidt
// ned bagved (den er færdig). Den første vej (eller den med primær) er den fyldte knap (A3). Bruges af klodsen (trinets
// "✓") og af knaldgassen i laboratoriet ("Forfra" og "Til bordet").
let færdig = null; // { lag, timer }

export function visFærdig(skærm, { titel = '', tekst = '', stjerne = '', veje = [], til = null } = {}) {
  lukFærdig();
  const lag = document.createElement('div');
  lag.className = `færdig-lag${veje.length ? '' : ' mærke'}${titel ? '' : ' kun'}`;
  const kort = document.createElement('div');
  kort.className = 'færdig-kort';
  kort.setAttribute('role', 'status');
  kort.innerHTML = `<p class="fk-titel"></p>${tekst ? '<p class="fk-tekst"></p>' : ''}${stjerne ? '<p class="fk-stjerne"></p>' : ''}${veje.length ? '<div class="fk-veje"></div>' : ''}`;
  kort.querySelector('.fk-titel').textContent = titel ? `${titel} ✓` : '✓';
  if (!titel) kort.setAttribute('aria-label', 'Trinet er gjort');
  if (tekst) kort.querySelector('.fk-tekst').textContent = tekst;
  if (stjerne) kort.querySelector('.fk-stjerne').textContent = stjerne;
  veje.forEach((v, i) => {
    const b = document.createElement('button');
    b.className = `knap${v.primær || (i === 0 && !veje.some((x) => x.primær)) ? ' primær' : ' svag'}`;
    b.textContent = v.tekst;
    b.addEventListener('click', () => { lyd.klik(); lukFærdig(); v.gør?.(); });
    kort.querySelector('.fk-veje').append(b);
  });
  lag.append(kort);
  (skærm.querySelector(':scope > .vindue') ?? skærm).append(lag);
  // Mærket glider ned til trinets prik (et element, der kan ses), ellers op som før
  const mål = !veje.length && til?.getBoundingClientRect();
  if (mål && mål.width > 0) {
    const r = kort.getBoundingClientRect();
    kort.style.setProperty('--til-x', `${Math.round(mål.left + mål.width / 2 - (r.left + r.width / 2))}px`);
    kort.style.setProperty('--til-y', `${Math.round(mål.top + mål.height / 2 - (r.top + r.height / 2))}px`);
    lag.classList.add('til');
  }
  const luk = () => { if (færdig?.lag === lag) lukFærdig(); };
  // Et tryk ved siden af kortet lukker det, så man kan se scenen igen
  if (veje.length) lag.addEventListener('pointerdown', (h) => { if (h.target === lag) luk(); });
  færdig = { lag, timer: veje.length ? null : setTimeout(luk, ROLIG ? 2000 : 2300) };
  if (veje.length) kort.querySelector('.knap.primær')?.focus({ preventScroll: true });
  return { luk };
}

export function lukFærdig() {
  if (!færdig) return;
  clearTimeout(færdig.timer);
  færdig.lag.remove();
  færdig = null;
}

// Til testene (via delens testAdgang): det kort eller mærke, der står nu
export function færdigInfo() {
  const l = færdig?.lag;
  if (!l) return null;
  return {
    mærke: l.classList.contains('mærke'), til: l.classList.contains('til'), titel: l.querySelector('.fk-titel').textContent,
    tekst: l.querySelector('.fk-tekst')?.textContent ?? '', stjerne: l.querySelector('.fk-stjerne')?.textContent ?? '',
    veje: [...l.querySelectorAll('.fk-veje button')].map((b) => b.textContent),
  };
}
