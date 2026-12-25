// Atomværkstedet: byg et atom af protoner, neutroner og elektroner, og se hvad det bliver.

import { verden, sætVindue, passerTil, kameraSving, flyInd, ROLIG } from './scene3d.js';
import { brugKrogskygge, KERNE_SKYGGE } from './krogskygge.js';
import { Atom, sætUdgave, hentUdgave, gemtVisning, gemVisning, kerneRadius } from './atom.js';
import { lavKontakt } from './kontakt.js';
import { Glimtlampe, FARVER } from './effekter.js';
import { GRUNDSTOFFER, grundstof, KATEGORIER, TILSTANDE, faktaOm, skallerForIon, placering, konfigurationTekst } from './data/grundstoffer.js';
import { bindingsenergi, kerneRadiusFm } from './data/kerne.js';
import { stabilitet, isotopNavn, typiskeNeutroner, henfaldsmåde, stabileNeutroner } from './data/isotoper.js';
import { Stabilitetskort } from './stabilitetskort.js';
import * as fremgang from './fremgang.js';
import { lyd, lydErTændt, skiftLyd } from './lyd.js';
import { visBesked } from './beskeder.js';
import { toTrinsKnap } from './forfra.js';
import { citatHTML } from './data/citater.js';
import { kategoriKnap } from './system.js';
import { OPGAVER } from './data/opgaver.js';
import { OPGAVER_BYTTE } from './data/molekyler.js'; // kun til "Prøv Molekyler" i pillen, når atom-opgaverne er klaret
import { OPGAVER_BYG } from './data/molekyler-byg.js';
import { FØRSTE_ATOM } from './data/forloeb/foerste-atom.js';
import { startForløb, stopForløb, starterSelv, kørerForløb, forløbTest, forløbVink, lavTurKnap } from './forloeb.js';
import { tagVentForløb } from './gaa.js';
import { øvelse } from './paneler.js';
import { hentetSkærm } from './skaerme.js';
import { flyvHjem, stopHjem, erILuften, antalILuften, hjemTest } from './vaerksted-hjem.js';

const MAX_P = 118;
const MAX_N = 180;
const EKSTRA_ELEKTRONER = 2; // så mange ekstra elektroner kan man give et atom (fx O²⁻, som kun findes i krystaller)


const HENFALD_TEKST = {
  'beta-': 'Betahenfald: En neutron blev til en proton. I samme øjeblik blev der skabt en helt ny elektron, som skød ud af kernen (sammen med en næsten usynlig antineutrino). Elektronen fandtes ikke i kernen før!',
  'beta+': 'Beta-plus-henfald: En proton blev til en neutron, og der blev skabt en positron (elektronens antistof-tvilling), som skød ud. Den møder hurtigt en elektron, og så forsvinder de begge i et glimt af gammastråling. Mange kerner gør det i stedet ved at fange en af atomets egne elektroner. Det hedder elektronindfangning.',
  alfa: 'Alfahenfald: Kernen skød en alfapartikel ud. En alfapartikel er en heliumkerne: 2 protoner og 2 neutroner, der sidder tæt sammen. De sad allerede i kernen og blev ikke skabt. Kernen mister altså 2 protoner og 2 neutroner og bliver til et andet grundstof, to pladser tidligere i det periodiske system. Alfapartiklen bliver bremset efter få centimeter i luft, fanger 2 elektroner og bliver til et almindeligt heliumatom.',
  'dobbeltbeta-': 'Dobbelt betahenfald: To neutroner blev til protoner på én gang og skød to elektroner ud.',
  'dobbeltbeta+': 'Dobbelt elektronindfangning: To protoner blev til neutroner på én gang. Kernen fangede to af atomets egne elektroner, og to neutrinoer fløj ud.',
  n: 'Kernen havde alt for mange neutroner og skød en neutron ud med det samme.',
  p: 'Kernen kunne ikke holde på alle protonerne og skød en proton ud med det samme.',
};

// Beryllium-8 er et særtilfælde: Den deler sig i to helt ens heliumkerner
const BERYLLIUM_8 = 'Beryllium-8 holder kun ca. en tiendedel af en milliontedel af en milliardtedel sekund. Så falder den fra hinanden i to lige store stykker: to heliumkerner (to alfapartikler). En alfapartikel er en heliumkerne: 2 protoner og 2 neutroner, der sidder tæt sammen. Den ene kalder vi alfapartiklen og den anden "det, der er tilbage", men de er helt ens. Hver af dem fanger 2 elektroner og bliver til et heliumatom. Ud af ét berylliumatom bliver der altså to heliumatomer. Derfor er det så svært for stjerner at lave carbon: Beryllium-8 skal fange en tredje heliumkerne, før den når at falde fra hinanden.';

// Korte udgaver til beskeden øverst (hele forklaringen står i Kerne-fanen)
const HENFALD_KORT = {
  'beta-': 'En neutron blev til en proton og skød en nyskabt elektron ud.',
  'beta+': 'En proton blev til en neutron og skød en positron (antistof) ud.',
  alfa: 'Kernen skød en alfapartikel ud: en heliumkerne (2 protoner + 2 neutroner).',
  'dobbeltbeta-': 'To neutroner blev til protoner på én gang.',
  'dobbeltbeta+': 'To protoner blev til neutroner ved at fange to af atomets elektroner.',
  n: 'Kernen skød en neutron ud.',
  p: 'Kernen skød en proton ud.',
};

const STRÅLING = {
  'beta-': 'Betastråling (elektroner). Bliver stoppet af nogle millimeter aluminium.',
  'dobbeltbeta-': 'Betastråling (elektroner). Bliver stoppet af nogle millimeter aluminium.',
  'beta+': 'Positroner. De møder hurtigt en elektron, og så forsvinder begge og bliver til gammastråling. Fanger kernen i stedet en elektron, kommer der kun lidt røntgenstråling.',
  'dobbeltbeta+': 'Næsten ingen: lidt røntgenstråling, når de andre elektroner falder på plads, og neutrinoer, der flyver lige igennem alt.',
  alfa: 'Alfastråling (heliumkerner). Bliver stoppet af et stykke papir, men er farlig, hvis stoffet kommer ind i kroppen.',
  n: 'Neutroner. De går let gennem mange ting og bliver bedst stoppet af vand eller beton.',
  p: 'Protoner.',
};

// Grundstoffer, som Carl Sagans citat om stjernestof handler om
const STJERNESTOF = [6, 7, 20, 26];

const HÆVET = '⁰¹²³⁴⁵⁶⁷⁸⁹';
function hævet(tal) {
  return String(tal).split('').map((c) => HÆVET[c] ?? c).join('');
}
function ladningstegn(q) {
  if (q === 0) return '';
  return (Math.abs(q) > 1 ? hævet(Math.abs(q)) : '') + (q > 0 ? '⁺' : '⁻');
}
function tal(x, decimaler) {
  return x.toLocaleString('da-DK', decimaler == null ? undefined : { maximumFractionDigits: decimaler });
}
// "1 neutron" eller "2 neutroner"
function stk(antal, ental, flertal) {
  return `${antal} ${antal === 1 ? ental : flertal}`;
}
function kerneNavn(p, n) {
  if (p === 0) return n === 1 ? 'En fri neutron' : `${n} neutroner`;
  return isotopNavn(p, n);
}

const FYLDTE = [2, 10, 18, 36, 54, 86, 118]; // elektrontal med fyldt yderste skal (som ædelgasserne)

const HAR_STREGKODE = new Set([1, 2, 3, 11, 19]); // H, He, Li, Na og K: rækken "Dets lys" i fanen Fakta

let atom = null;
let lampe = null; // lyser på atomet et øjeblik, når et nyt grundstof er opdaget (js/effekter.js)
let kort = null;
let tilstand = { p: 0, n: 0, e: 0 };
let aktivOpgave = null;
let visTip = false;
let elementer = {};
let aktiv = false;
let travl = false; // mens en kerne henfalder, kan man ikke bygge
let neutralTimer = null; // efter et henfald bliver atomet neutralt igen lidt efter
let neutralVenter = false; // man forlod værkstedet, mens atomet var en ion efter et henfald
const ION_TID = 3000; // så længe (ms) er atomet en ion efter et henfald, før det bliver neutralt igen
let kæde = null; // { alfa, beta } når man følger uran-238 ned til bly
let skyKontakt = null; // kontakten "Elektronsky" (tændt = elektronsky, slukket = ringe)
let tabelValgt = false; // forløbets sidste trin: har man trykket på H eller He i det lille periodiske system?
let tabelVarLukket = false; // var det lille periodiske system foldet sammen, før forløbet viste det?
let tabelRørt = false; // har man selv trykket på Vis eller Skjul? Så folder tabellen ikke af sig selv mere
const SMAL = matchMedia('(max-width: 820px), (max-height: 500px)'); // telefoner og tablet på højkant

function $(id) {
  return document.getElementById(id);
}

export function lavVærksted() {
  lavTurKnap($('vaerksted'), [FØRSTE_ATOM], () => startFørsteAtom()); // "▶ Tur" i toplinjen (E20)
  atom = new Atom();
  atom.gruppe.visible = false;
  verden.scene.add(atom.gruppe);
  lampe = new Glimtlampe(atom.gruppe);

  elementer = {
    antalP: $('antalP'), antalN: $('antalN'), antalE: $('antalE'),
    kort: $('grundstofkort'), nr: $('infoNr'), symbol: $('infoSymbol'), navn: $('infoNavn'), masse: $('infoMasse'),
    kategori: $('infoKategori'), tal: $('infoTal'), stabilitet: $('infoStabilitet'), fakta: $('infoFakta'), model: $('infoModel'),
    opgaveTekst: $('opgaveTekst'), opgaveKrav: $('opgaveKrav'), opgaveTæller: $('opgaveTæller'),
    opdagetTæller: $('opdagetTæller'), kortTekst: $('stabkortTekst'),
    statusLinje: $('statusLinje'), sidsteHenfald: $('sidsteHenfald'), om: $('infoOm'),
  };
  kort = new Stabilitetskort($('stabilitetskort'), document.querySelectorAll('.stabkort-valg .chip'));

  lavKnapper();
  lavFaner();
  lavMinitabel();
  lavOpgaveliste();
  vælgNæsteOpgave();
  opdaterAlt();
  $('hjælpForløb').addEventListener('click', () => {
    lyd.klik();
    $('hjælp').classList.add('skjult');
    startFørsteAtom();
  });
}

// Det atom, man har bygget (Molekyler → "Giv elektroner" nævner et neutralt natrium- eller chloratom)
export const værkstedTilstand = () => ({ ...tilstand });

export function startVærksted() {
  aktiv = true;
  brugKrogskygge(KERNE_SKYGGE); // skygge i krogene (G4) i kernen
  opdaterLydknap();
  // Forløbet "Dit første atom" starter af sig selv første gang, og når man kommer fra dets link eller "Din fremgang"
  const forløb = tagVentForløb([FØRSTE_ATOM.id]) ?? (!vistNr && starterSelv(FØRSTE_ATOM) ? FØRSTE_ATOM.id : null);
  startAtomDel();
  if (forløb) startFørsteAtom();
}

function startAtomDel() {
  atom.gruppe.visible = true;
  // Ringe eller sky, som man sidst valgte (måske i Det periodiske system)
  if (atom.visning !== gemtVisning()) atom.sætVisning(gemtVisning());
  skyKontakt.sæt(atom.visning === 'sky');
  pasTabel(true);
  verden.opdateringer.add(opdater3D);
  sætVindue($('vaerkstedVindue'));
  verden.styring.autoRotate = true;
  flyInd(atom.størrelse());
  opdaterLydknap();
  opdaterAlt();
  if (neutralVenter) {
    neutralVenter = false;
    if (tilstand.e !== tilstand.p) startNeutralTimer();
  }
}

export function stopVærksted() {
  aktiv = false;
  brugKrogskygge(null);
  stopForløb();
  stopAtomDel();
}

// ---------- Forløbet "Dit første atom" (js/forloeb.js, drejebogen i docs/drejebog-foerste-atom.md) ----------
// Teksterne står i js/data/forloeb/foerste-atom.js. Her står det, der rører scenen i hvert trin.
// Hvert trins start sætter atomet, som det var, da trinet begyndte (så "‹" virker). Knapperne stopper ved trinets mål,
// så man ikke kan bygge forbi det.
function plus(type, tekst, kugle, maks) {
  return { id: type, tekst: `+ ${tekst}`, kugle, gør: () => ændr(type, 1), aktiv: () => tilstand[type] < maks };
}
function trinStart(p, n, e) {
  return () => {
    visTabelMål(false);
    sæt({ p, n, e });
  };
}
function visTabelMål(til) {
  for (const nr of [1, 2]) document.querySelector(`#minitabel .felt[data-nr="${nr}"]`)?.classList.toggle('forløb-mål', til);
}
function sætTabelÅben(åben) {
  $('minitabelPanel').classList.toggle('lukket', !åben);
  $('knapMinitabel').textContent = åben ? 'Skjul' : 'Vis';
}
// Det lille periodiske system er én linje ("Opdaget: 0 af 118 · Vis"), til det første grundstof er opdaget, så atomet har
// pladsen (fund 2 i docs/eftersyn-ture-ux.md, 22. december 2026). På små skærme bliver det ved at være én linje. Har man
// selv trykket på Vis eller Skjul, gælder det.
function pasTabel(vedStart = false) {
  if (tabelRørt || kørerForløb()) return;
  const åben = !SMAL.matches && fremgang.antalOpdaget() > 0;
  if (åben !== $('minitabelPanel').classList.contains('lukket')) return;
  sætTabelÅben(åben);
  if (!vedStart) setTimeout(() => dispatchEvent(new Event('resize')), 50); // scenen har fået en ny højde (ved start måles den bagefter)
}
// Skiltene i scenen (stilguiden B20): over kernen (dens top) og over elektronen, der følges rundt i sin bane
const vedKernen = (v) => atom.gruppe.localToWorld(v.set(0, kerneRadius(tilstand.p + tilstand.n), 0));
const vedElektronen = (v) => {
  const e = atom.elektroner.find((x) => !x.ud);
  return atom.gruppe.localToWorld(e ? v.copy(e.pos) : v.set(0, 0, 0));
};
const FØRSTE_ATOM_DEL = {
  trin: {
    proton: {
      start: trinStart(0, 0, 0), knapper: [plus('p', 'Proton', 'proton', 1)], færdig: () => tilstand.p === 1, visMig: () => ændr('p', 1),
      skilte: [{ tekst: 'Kernen', punkt: vedKernen }],
    },
    elektron: {
      start: trinStart(1, 0, 0), knapper: [plus('e', 'Elektron', 'elektron', 1)], færdig: () => tilstand.e === 1, visMig: () => ændr('e', 1),
      skilte: [{ tekst: 'Elektron', punkt: vedElektronen }],
    },
    proton2: {
      start: trinStart(1, 0, 1), knapper: [plus('p', 'Proton', 'proton', 2)], færdig: () => tilstand.p === 2, visMig: () => ændr('p', 1),
      // Hvorfor kernen ryster (Så siger det også, men her står det, hvor det sker)
      // og svaret på gættet: hvilket grundstof det er nu
      skilte: [{ tekst: 'Protonerne skubber hinanden væk', punkt: vedKernen }, { tekst: 'To protoner: helium', punkt: vedKernen }],
    },
    neutroner: {
      start: trinStart(2, 0, 1),
      skilte: [{ tekst: 'Røde: protoner · grå: neutroner', punkt: vedKernen }],
      knapper: [
        {
          ...plus('n', 'Neutron', 'neutron', 2),
          tæller: () => `${tilstand.n}/2`,
          // Vinket siger, hvorfor elektronen skal med, hvis neutronerne er lagt i først (E14)
          gør: () => {
            ændr('n', 1);
            if (tilstand.n === 2 && tilstand.e < 2) forløbVink('Kernen har to plus. Giv atomet en elektron mere, så der er lige mange plus og minus.');
          },
        },
        { ...plus('e', 'Elektron', 'elektron', 2), tæller: () => `${tilstand.e}/2` },
      ],
      færdig: () => tilstand.n === 2 && tilstand.e === 2,
      visMig: () => {
        lyd.neutron();
        sæt({ p: 2, n: 2, e: 2 });
      },
    },
    tabel: {
      start: () => {
        sæt({ p: 2, n: 2, e: 2 });
        tabelValgt = false;
        sætTabelÅben(true);
        visTabelMål(true);
      },
      vis: ['#minitabelPanel'],
      færdig: () => tabelValgt,
      visMig: () => vælgFraTabel(2),
    },
  },
  layout: () => passerTil(atom.størrelse()),
  slutTekst: () => `Opdaget: ${fremgang.antalOpdaget()} af 118 grundstoffer.`,
  veje: [
    { tekst: 'Byg videre selv', primær: true },
    { tekst: 'Se Solen lave helium', gør: () => { location.hash = '#fusion'; } },
    { tekst: 'Hvorfor holder kernen?', hvorfor: 'kernen' },
  ],
  slut: () => {
    visTabelMål(false);
    // Efter turen er hydrogen og helium opdaget, så tabellen står fremme, hvor der er plads
    sætTabelÅben(tabelRørt ? !tabelVarLukket : !SMAL.matches && fremgang.antalOpdaget() > 0);
    vælgNæsteOpgave();
    opdaterAlt();
  },
};

function startFørsteAtom() {
  atom.afslutHenfald(); // et henfald, der er i gang, gøres færdigt, så forløbet kan sætte atomet
  tabelVarLukket = $('minitabelPanel').classList.contains('lukket');
  startForløb(FØRSTE_ATOM, FØRSTE_ATOM_DEL);
}

function stopAtomDel() {
  // Et henfald, der venter, bliver færdigt nu. Ellers er værkstedet låst, når man kommer tilbage (fx fra Det periodiske system).
  atom.afslutHenfald();
  stopHjem(); // et lys på vej til sit felt lander med det samme
  lampe.sluk();
  if (neutralTimer) {
    clearTimeout(neutralTimer);
    neutralTimer = null;
    neutralVenter = true;
  }
  atom.gruppe.visible = false;
  verden.opdateringer.delete(opdater3D);
}

// Efter et henfald bliver atomet neutralt igen lidt efter (det fanger eller mister elektroner)
function startNeutralTimer() {
  clearTimeout(neutralTimer);
  neutralTimer = setTimeout(() => {
    neutralTimer = null;
    lyd.elektron();
    sæt({ ...tilstand, e: tilstand.p }, true);
  }, ION_TID);
}

// Åbner et grundstof fra Det periodiske system. Er det ikke opdaget endnu, får man en opgave om at bygge det.
// vis (Curies bog, C8): Atomet stilles frem, også når det ikke er opdaget. Det tæller ikke som opdaget, før man selv har bygget det
let vistNr = null;
export function åbnGrundstof(nr, vis = false) {
  const g = grundstof(nr);
  const n = Math.min(MAX_N, typiskeNeutroner(nr));
  if (vis || fremgang.erOpdaget(nr)) {
    vistNr = vis ? nr : null;
    sæt({ p: nr, n, e: nr });
    return;
  }
  sæt({ p: 0, n: 0, e: 0 });
  aktivOpgave = {
    id: `byg-${nr}`, midlertidig: true, titel: `Byg ${g.navn}-${nr + n}`, mål: { p: nr, n, e: nr },
    tip: `${g.navn} har ${nr} protoner. Den mest almindelige (eller mest stabile) udgave har ${n} neutroner, og et neutralt atom har lige så mange elektroner som protoner.`,
    fakta: `Flot! Nu har du selv bygget ${g.navn.toLowerCase()}.`,
  };
  visTip = false;
  sætOpgaveFoldet(false);
  opdaterOpgave();
}

function opdater3D(dt) {
  atom.opdater(dt);
  lampe.opdater(dt);
}

// Kun til automatiske tests (bruges når adressen indeholder ?test)
// Udgaver af atomet, som man kan vælge mellem med ?udgaver i adressen (så I kan sammenligne dem på tabletten).
// Uden ?udgaver bruges B (orbitalernes former). Valget huskes (atomlabUdgave), men kun mens ?udgaver står i adressen.
const NØGLE_UDGAVE = 'atomlabUdgave';
function lavUdgaveVælger() {
  if (!new URLSearchParams(location.search).has('udgaver')) return;
  const vælger = $('udgaveVælger');
  vælger.hidden = false;
  const vælg = (u, klik) => {
    sætUdgave(u);
    for (const b of vælger.querySelectorAll('[data-udgave]')) b.classList.toggle('valgt', b.dataset.udgave === hentUdgave());
    try {
      localStorage.setItem(NØGLE_UDGAVE, hentUdgave());
    } catch {
      // ingen lagring
    }
    // De nye udgaver handler om elektronskyen, så den vises, når man vælger dem
    if (klik && hentUdgave() !== 'nu' && atom.visning !== 'sky') $('knapVisning').click();
    else opdaterInfo();
  };
  for (const b of vælger.querySelectorAll('[data-udgave]')) {
    b.addEventListener('click', () => {
      lyd.klik();
      vælg(b.dataset.udgave, true);
    });
  }
  let gemt = null;
  try {
    gemt = localStorage.getItem(NØGLE_UDGAVE);
  } catch {
    // ingen lagring
  }
  vælg(gemt ?? 'former', false);
}

export function testAdgang() {
  return {
    tilstand: () => ({ ...tilstand }),
    forløb: forløbTest(),
    startForløb: () => startFørsteAtom(),
    lampe: () => lampe.tilstand(), // { styrke, pos }
    hjem: hjemTest(), // "Grundstoffet flyver hjem": iLuften(), sidste(), mærke() og lys()
    udgave: () => hentUdgave(),
    orbitaler: () => atom.orbitalListe(),
    grafik: () => atom.grafik(), // G3: { blød, glimt, maks, orbitaler, yderst, rolig, styrke }
    // Spol atomet frem i små skridt, som på en skærm med 60 billeder i sekundet (testbrowseren tegner kun få)
    spol: (sek) => { for (let t = 0; t < sek; t += 1 / 60) atom.opdater(1 / 60); },
    // Hvor mange kugler der tegnes, og hvor mange der er plads til
    kugler: () => ({
      p: atom.pMesh.count, n: atom.nMesh.count, e: atom.eMesh.count,
      pladsP: atom.pMesh.instanceMatrix.count, pladsN: atom.nMesh.instanceMatrix.count, pladsE: atom.eMesh.instanceMatrix.count,
    }),
  };
}

// ---------- Ændringer ----------
function ændr(type, retning) {
  if (travl) return false;
  const ny = { ...tilstand };
  ny[type] += retning;
  if (ny[type] < 0) return false;
  if (type === 'p' && ny.p > MAX_P) {
    visBesked({ titel: 'Ikke flere protoner', tekst: '118 er det højeste grundstof, man kender (oganesson).', type: 'advarsel' });
    lyd.nej();
    return false;
  }
  if (type === 'n' && ny.n > MAX_N) {
    visBesked({ titel: 'Ikke flere neutroner', tekst: `Værkstedet kan højst have ${MAX_N} neutroner.`, type: 'advarsel' });
    lyd.nej();
    return false;
  }
  if (type === 'e' && retning > 0) {
    if (ny.p === 0) {
      visBesked({ titel: 'Elektronen har intet at kredse om', tekst: 'Læg først en proton i kernen. Den plusladede kerne holder på de minusladede elektroner.', type: 'advarsel' });
      lyd.nej();
      return false;
    }
    if (ny.e > ny.p + EKSTRA_ELEKTRONER) {
      visBesked({ titel: 'Den bliver skubbet væk', tekst: 'Atomet kan ikke holde på flere ekstra elektroner. De frastøder hinanden, fordi de alle er minusladede.', type: 'advarsel' });
      lyd.nej();
      return false;
    }
  }
  if (retning > 0) lyd[type === 'p' ? 'proton' : type === 'n' ? 'neutron' : 'elektron']();
  else lyd.fjern();
  sæt(ny);
  return true;
}

// Sætter et nyt atom. intern = ændringen kommer fra et henfald, ikke fra knapperne.
function sæt(ny, intern = false) {
  if (travl && !intern) return;
  if (!intern) {
    clearTimeout(neutralTimer);
    neutralTimer = null;
    neutralVenter = false;
    kæde = null; // man har selv ændret atomet, så kæden er brudt
    elementer.sidsteHenfald.classList.add('skjult');
  }
  // Atomet kan ikke holde på alle elektronerne, hvis der er for få protoner
  if (ny.e > ny.p + EKSTRA_ELEKTRONER) ny.e = ny.p + EKSTRA_ELEKTRONER;
  if (ny.p === 0) ny.e = 0;
  tilstand = ny;
  atom.sætMål(ny.p, ny.n, ny.e);
  passerTil(atom.størrelse()); // kameraet zoomer, så hele atomet kan ses
  opdaterAlt();
  tjekFremskridt();
}

// ---------- Henfald ----------
function startHenfald() {
  if (travl) return;
  // Venter atomet stadig på at blive neutralt efter sidste henfald, så gør det med det samme
  if (neutralTimer) {
    clearTimeout(neutralTimer);
    neutralTimer = null;
    sæt({ ...tilstand, e: tilstand.p }, true);
  }
  const måde = henfaldsmåde(tilstand.p, tilstand.n);
  if (!måde) return;
  const før = { ...tilstand };
  const førStabilitet = stabilitet(før.p, før.n);
  const varNeutral = før.e === før.p;
  if (før.p === 92 && før.n === 146) kæde = { alfa: 0, beta: 0 };
  travl = true;
  øvelse('vaerksted', true); // infopanelet tones ned, mens kernen henfalder (F4 i docs/plan-mindre-paa-skaermen.md)
  opdaterInfo();
  lyd.opbygning();

  atom.henfald(måde, (ny) => {
    travl = false;
    øvelse('vaerksted', false);
    if (aktiv) {
      lyd.henfald(måde);
      kameraSving(0.45, 1.2);
    }
    sæt({ p: ny.p, n: ny.n, e: ny.e ?? før.e }, true); // ved elektronindfangning har kernen fanget elektroner
    const efter = stabilitet(ny.p, ny.n);

    const be8 = måde === 'alfa' && før.p === 4 && før.n === 4;
    let tekst = be8 ? BERYLLIUM_8 : HENFALD_TEKST[måde];
    if (førStabilitet.halveringstid && !be8) tekst += ` Halveringstiden er ${førStabilitet.halveringstid}: Efter så lang tid er halvdelen af den slags kerner henfaldet. Hvornår netop denne kerne henfalder, er tilfældigt, så vi har spolet frem.`;
    if (efter.status === 'stabil') tekst += ' Den nye kerne er stabil.';
    else if (efter.status !== 'tom') tekst += ' Den nye kerne er også ustabil. Tryk igen!';
    const q = tilstand.p - tilstand.e;
    if (varNeutral && q !== 0 && tilstand.p > 0) {
      tekst += q > 0
        ? ' Atomet mangler nu elektroner (det er en ion), men det fanger snart nogle fra omgivelserne.'
        : ' Atomet har nu for mange elektroner (det er en ion), men de forsvinder snart igen.';
    }
    // Ved alfahenfald står alfapartiklen også i titlen, så man kan se, at der kommer to stykker ud
    const titel = `${kerneNavn(før.p, før.n)} → ${kerneNavn(ny.p, ny.n)}` + (måde === 'alfa' ? (be8 ? ' + Helium-4' : ' + alfapartikel') : '');
    const kort = be8 ? 'Beryllium-8 faldt fra hinanden i to heliumkerner.' : HENFALD_KORT[måde];
    visBesked({ titel, tekst: kort + ' Læs mere under Kerne.', type: 'henfald', varighed: 9000 });
    sætFane('kerne');
    // Teksten bliver også stående i Kerne-fanen, så man kan nå at læse den
    const bog = før.p === 84 || før.p === 88 ? '<button class="link-knap" data-gaa="opdagelser:curie">Læs Marie Curies bog ›</button> ' : ''; // polonium og radium (Curie C8)
    elementer.sidsteHenfald.innerHTML = `<strong>Seneste henfald: ${titel}</strong>${bog}${tekst}`;
    elementer.sidsteHenfald.classList.remove('skjult');

    løsHændelse('henfald');
    if (kæde) {
      if (måde === 'alfa') kæde.alfa++;
      else kæde.beta++;
      if (ny.p === 82 && ny.n === 124) {
        løsHændelse('uran-kaede', `Uran-238 blev til bly-206 efter ${kæde.alfa} alfahenfald og ${kæde.beta} betahenfald. I naturen tager hele rejsen milliarder af år.`);
        kæde = null;
      }
    }

    // Efter lidt tid bliver atomet neutralt igen
    if (varNeutral && tilstand.e !== tilstand.p) {
      if (aktiv) startNeutralTimer();
      else neutralVenter = true;
    }
  });
}

// ---------- Faner i infopanelet ----------
function hentGemt(nøgle, standard) {
  try {
    return localStorage.getItem(nøgle) ?? standard;
  } catch {
    return standard;
  }
}
function gem(nøgle, værdi) {
  try {
    localStorage.setItem(nøgle, værdi);
  } catch {
    // ingen lagring: valget huskes bare ikke
  }
}

function lavFaner() {
  for (const knap of document.querySelectorAll('.fane-knap')) {
    knap.addEventListener('click', () => {
      lyd.klik();
      sætFane(knap.dataset.fane);
    });
  }
  sætFane(hentGemt('atomlabFane', 'atom'));
}

function sætFane(navn) {
  if (!['atom', 'kerne', 'fakta', 'nørd'].includes(navn)) navn = 'atom';
  for (const knap of document.querySelectorAll('.fane-knap')) knap.classList.toggle('valgt', knap.dataset.fane === navn);
  for (const fane of document.querySelectorAll('.fane')) fane.classList.toggle('vist', fane.dataset.fane === navn);
  gem('atomlabFane', navn);
  if (navn === 'kerne') kort?.tegn(); // kortet kan først tegnes, når det kan ses
}

function sætOpgaveFoldet(foldet) {
  $('opgavePille').classList.toggle('foldet', foldet);
  const knap = $('knapOpgaveFold');
  knap.textContent = foldet ? '+' : '–';
  knap.title = foldet ? 'Vis opgaven' : 'Skjul opgaven';
  gem('atomlabOpgaveFoldet', foldet ? 'ja' : 'nej');
}

// ---------- Knapper ----------
function lavKnapper() {
  // Hold knappen inde for at gentage (hurtigere og hurtigere)
  for (const knap of document.querySelectorAll('#byggepanel .rund')) {
    const type = knap.dataset.type;
    const retning = Number(knap.dataset.retning);
    let timer = null;
    let pause = 300;
    const stop = () => {
      clearTimeout(timer);
      timer = null;
      knap.classList.remove('trykket');
    };
    const gentag = () => {
      if (!ændr(type, retning)) return stop();
      pause = Math.max(35, pause * 0.82);
      timer = setTimeout(gentag, pause);
    };
    knap.addEventListener('pointerdown', (h) => {
      h.preventDefault();
      knap.setPointerCapture?.(h.pointerId);
      knap.classList.add('trykket');
      pause = 300;
      if (ændr(type, retning)) timer = setTimeout(gentag, 380);
    });
    for (const navn of ['pointerup', 'pointercancel', 'lostpointercapture']) knap.addEventListener(navn, stop);
    knap.addEventListener('contextmenu', (h) => h.preventDefault());
  }

  $('knapNeutral').addEventListener('click', () => {
    if (travl) return;
    if (tilstand.p === 0) return visBesked({ titel: 'Ingen protoner endnu', tekst: 'Et neutralt atom har lige så mange elektroner som protoner.', type: 'advarsel' });
    lyd.elektron();
    sæt({ ...tilstand, e: tilstand.p });
  });
  $('knapStabil').addEventListener('click', () => {
    if (travl) return;
    if (tilstand.p === 0) return visBesked({ titel: 'Ingen protoner endnu', tekst: 'Vælg først et grundstof ved at lægge protoner i kernen.', type: 'advarsel' });
    lyd.neutron();
    sæt({ ...tilstand, n: Math.min(MAX_N, typiskeNeutroner(tilstand.p)) });
  });
  $('knapRyd').addEventListener('click', () => {
    if (travl) return;
    lyd.fjern();
    sæt({ p: 0, n: 0, e: 0 });
  });

  skyKontakt = lavKontakt($('knapVisning'), 'Elektronsky');
  $('knapVisning').addEventListener('click', () => {
    const visning = atom.visning !== 'sky' ? 'sky' : 'ringe';
    atom.sætVisning(visning);
    gemVisning(visning);
    skyKontakt.sæt(visning === 'sky');
    lyd.klik();
    opdaterInfo();
  });
  lavUdgaveVælger();
  $('knapLyd').addEventListener('click', () => {
    skiftLyd();
    opdaterLydknap();
    lyd.klik();
  });
  $('knapHjælp').addEventListener('click', () => åbn('hjælp'));
  $('knapOpgaver').addEventListener('click', () => åbn('opgaveliste'));
  $('knapOpgaveFold').addEventListener('click', () => {
    lyd.klik();
    sætOpgaveFoldet(!$('opgavePille').classList.contains('foldet'));
  });
  sætOpgaveFoldet(hentGemt('atomlabOpgaveFoldet', 'nej') === 'ja');
  $('knapMinitabel').addEventListener('click', () => {
    tabelRørt = true;
    sætTabelÅben($('minitabelPanel').classList.contains('lukket'));
    setTimeout(() => dispatchEvent(new Event('resize')), 50);
  });
  // Starter kun Værkstedets opgaver forfra (de andre dele har deres egen knap). De opdagede grundstoffer bliver.
  toTrinsKnap($('knapOpgaverForfra'), () => {
    fremgang.nulstilDel(OPGAVER.map((o) => o.id)); // Molekyler har sin egen knap (i dens hjælp)
    vælgNæsteOpgave();
    lavOpgaveliste();
    opdaterAlt();
    $('opgaveliste').classList.add('skjult');
    visBesked({ titel: 'Værkstedet starter forfra', tekst: 'Stjernerne her er nulstillet. De grundstoffer, du har opdaget, beholder du.' });
  });
  $('knapNulstil').addEventListener('click', () => {
    if (!confirm('Vil du slette alle løste opgaver og opdagede grundstoffer?')) return;
    stopHjem();
    fremgang.nulstilFremgang();
    tabelRørt = false;
    pasTabel();
    hentetSkærm('molekyler')?.opdaterFremgang();
    lavMinitabel();
    lavOpgaveliste();
    vælgNæsteOpgave();
    opdaterAlt();
  });

  // Knapper inde i infopanelet (de tegnes forfra hele tiden, så vi lytter på panelet)
  $('infopanel').addEventListener('click', (h) => {
    if (h.target.closest('.henfald-knap')) startHenfald();
    const link = h.target.closest('[data-hjælp]');
    if (link) åbnHjælp(link.dataset.hjælp);
    const fane = h.target.closest('[data-til-fane]');
    if (fane) {
      lyd.klik();
      sætFane(fane.dataset.tilFane);
    }
  });

  // (Dialogerne lukkes af lytteren i js/main.js, der virker på alle skærme)

  addEventListener('keydown', (h) => {
    if (!aktiv || h.ctrlKey || h.metaKey || h.altKey) return;
    if (document.querySelector('.overlag:not(.skjult)')) {
      if (h.key === 'Escape') document.querySelectorAll('.overlag').forEach((o) => o.classList.add('skjult'));
      return;
    }
    if (kørerForløb()) return; // tasterne bygger ikke under forløbet
    const tast = h.key.toLowerCase();
    const type = { p: 'p', n: 'n', e: 'e' }[tast];
    if (type) {
      h.preventDefault();
      ændr(type, h.shiftKey ? -1 : 1);
    } else if (tast === 'h') {
      h.preventDefault();
      startHenfald();
    }
  });
}

function åbn(id) {
  lyd.klik();
  if (id === 'opgaveliste') lavOpgaveliste();
  $(id).classList.remove('skjult');
}

// Åbner hjælpen ved et bestemt afsnit
function åbnHjælp(afsnit) {
  åbn('hjælp');
  requestAnimationFrame(() => $(afsnit)?.scrollIntoView({ block: 'start', behavior: ROLIG ? 'auto' : 'smooth' }));
}

function opdaterLydknap() {
  $('knapLyd').textContent = lydErTændt() ? '🔊' : '🔇';
}

// ---------- Det lille periodiske system ----------
function lavMinitabel() {
  const tabel = $('minitabel');
  tabel.innerHTML = '';
  for (const g of GRUNDSTOFFER) {
    const { række, kolonne } = placering(g.nr);
    const felt = document.createElement('button');
    felt.className = 'felt';
    felt.style.gridRow = række;
    felt.style.gridColumn = kolonne;
    felt.style.setProperty('--farve', KATEGORIER[g.kategori].farve);
    felt.dataset.nr = g.nr;
    felt.textContent = g.symbol;
    felt.addEventListener('click', () => vælgFraTabel(g.nr));
    tabel.append(felt);
  }
  // Pladsholdere, der viser hvor lanthaniderne og actiniderne hører til
  for (const [række, tekst] of [[6, '57–71'], [7, '89–103']]) {
    const mærke = document.createElement('span');
    mærke.className = 'felt pladsholder';
    mærke.style.gridRow = række;
    mærke.style.gridColumn = 3;
    mærke.textContent = '•';
    mærke.title = `Nr. ${tekst} står nederst`;
    tabel.append(mærke);
  }
  opdaterMinitabel();
}

function opdaterMinitabel() {
  for (const felt of document.querySelectorAll('#minitabel .felt[data-nr]')) {
    const nr = Number(felt.dataset.nr);
    const opdaget = fremgang.erOpdaget(nr) && !erILuften(nr); // feltet tændes først, når lyset er landet
    felt.classList.toggle('opdaget', opdaget);
    felt.classList.toggle('valgt', nr === tilstand.p);
    const g = grundstof(nr);
    felt.title = opdaget ? `${g.nr}. ${g.navn}` : `Nr. ${nr}: ikke opdaget endnu`;
  }
  elementer.opdagetTæller.textContent = `Opdaget: ${fremgang.antalOpdaget() - antalILuften()} af 118`;
}

function vælgFraTabel(nr) {
  if (travl) return;
  if (!fremgang.erOpdaget(nr)) {
    lyd.nej();
    visBesked({
      titel: `Grundstof nr. ${nr} er ikke opdaget endnu`,
      tekst: `Byg det selv først: læg ${nr} protoner i kernen og gør atomet neutralt. Så kan du hoppe direkte til det bagefter.`,
      type: 'advarsel', varighed: 6000,
    });
    return;
  }
  lyd.klik();
  kameraSving();
  sæt({ p: nr, n: Math.min(MAX_N, typiskeNeutroner(nr)), e: nr });
  if (kørerForløb() && nr <= 2) tabelValgt = true;
}

// ---------- Opgaver ----------
function vælgNæsteOpgave() {
  aktivOpgave = OPGAVER.find((o) => !fremgang.erLøst(o.id)) || null;
  visTip = false;
}

function passer(o, t) {
  if (!o.mål) return false;
  return ['p', 'n', 'e'].every((k) => o.mål[k] == null || o.mål[k] === t[k]);
}

function lavOpgaveliste() {
  const liste = $('opgaver');
  liste.innerHTML = '';
  // Forløbet øverst: et tryk tager det (igen)
  const fGruppe = document.createElement('li');
  fGruppe.className = 'opgave-gruppe';
  fGruppe.textContent = 'Tur';
  const fLi = document.createElement('li');
  const taget = fremgang.forløbTaget(FØRSTE_ATOM.id);
  fLi.className = 'forløb-punkt' + (taget ? ' løst' : '');
  fLi.innerHTML = `<span class="flueben">${taget ? '✓' : '▶'}</span><span class="opgave-titel"></span><small></small>`;
  fLi.querySelector('.opgave-titel').textContent = FØRSTE_ATOM.titel;
  fLi.querySelector('small').textContent = taget ? 'Taget. Tryk for at tage den igen.' : 'Fem korte trin: Hvad er et atom bygget af?';
  fLi.addEventListener('click', () => {
    lyd.klik();
    $('opgaveliste').classList.add('skjult');
    startFørsteAtom();
  });
  const oGruppe = document.createElement('li');
  oGruppe.className = 'opgave-gruppe';
  oGruppe.textContent = 'Byg et atom';
  liste.append(fGruppe, fLi, oGruppe);
  for (const o of OPGAVER) {
    const li = document.createElement('li');
    const løst = fremgang.erLøst(o.id);
    li.className = løst ? 'løst' : '';
    if (aktivOpgave && o.id === aktivOpgave.id) li.classList.add('aktiv');
    li.innerHTML = `<span class="flueben">${løst ? '★' : '☆'}</span><span class="opgave-titel"></span><small></small>`;
    li.querySelector('.opgave-titel').textContent = o.titel;
    li.querySelector('small').textContent = løst ? o.fakta : o.tip;
    li.addEventListener('click', () => {
      aktivOpgave = o;
      visTip = false;
      lyd.klik();
      $('opgaveliste').classList.add('skjult');
      opdaterOpgave();
    });
    liste.append(li);
  }
}

function opdaterOpgave() {
  const ider = OPGAVER.map((o) => o.id);
  elementer.opgaveTæller.textContent = `${fremgang.antalLøste(ider)}/${ider.length}`;
  const krav = elementer.opgaveKrav;
  krav.innerHTML = '';
  if (!aktivOpgave) {
    const mangler = [...OPGAVER_BYG, ...OPGAVER_BYTTE].filter((o) => !fremgang.erLøst(o.id)).length;
    elementer.opgaveTekst.textContent = mangler
      ? `Alle atom-opgaver er klaret! Prøv Molekyler i menuen: ${mangler} ${mangler === 1 ? 'opgave mangler' : 'opgaver mangler'}.`
      : 'Alle opgaver er klaret! Byg frit, og opdag flere grundstoffer.';
    return;
  }
  const o = aktivOpgave;
  elementer.opgaveTekst.textContent = (fremgang.erLøst(o.id) ? '★ ' : '') + o.titel;
  const navne = { p: 'Protoner', n: 'Neutroner', e: 'Elektroner' };
  if (o.mål) {
    for (const type of ['p', 'n', 'e']) {
      if (o.mål[type] == null) continue;
      const ok = tilstand[type] === o.mål[type];
      const chip = document.createElement('span');
      chip.className = 'chip ' + (ok ? 'ok' : '');
      chip.innerHTML = `<span class="navn-lang">${navne[type]}</span><span class="navn-kort">${type.toUpperCase()}</span> ${visTip ? o.mål[type] : ok ? '✓' : '?'}`;
      chip.title = navne[type];
      krav.append(chip);
    }
  }
  const tip = document.createElement('button');
  tip.className = 'chip tip';
  tip.textContent = 'Tip';
  tip.addEventListener('click', () => {
    visTip = true;
    lyd.klik();
    visBesked({ titel: `Tip: ${o.titel}`, tekst: o.tip, varighed: 9000 });
    opdaterOpgave();
  });
  krav.append(tip);
}

function fejrOpgave(o, fakta) {
  setTimeout(() => {
    if (!aktiv) return;
    lyd.klaret();
    atom.fejr(0xffd43b);
    visBesked({ titel: `Opgave klaret: ${o.titel} ★`, tekst: fakta || o.fakta, type: 'klaret', varighed: 8000 });
  }, 250);
  if (!aktivOpgave || aktivOpgave.id === o.id) vælgNæsteOpgave();
}

function løsHændelse(id, fakta) {
  const o = OPGAVER.find((x) => x.id === id);
  if (o && fremgang.løs(id)) fejrOpgave(o, fakta);
  opdaterOpgave();
}

function tjekFremskridt() {
  const { p, n, e } = tilstand;
  // Nyt grundstof? Det tæller, når atomet er neutralt og kernen kan hænge sammen. Ikke det, et link har stillet frem (vistNr)
  if (p !== vistNr) vistNr = null;
  if (p > 0 && p !== vistNr && e === p && stabilitet(p, n).status !== 'straks' && fremgang.opdag(p)) {
    const g = grundstof(p);
    lyd.opdaget();
    visBesked({ titel: `Nyt grundstof opdaget: ${g.navn} (${g.symbol})`, kort: `Nyt grundstof: ${g.navn}`, tekst: `Grundstof nr. ${p}. Nu kan du hoppe direkte til det i det periodiske system.`, type: 'opdaget' });
    atom.fejr(0x8ce99a);
    lampe.tænd(atom.gruppe.position, 6, FARVER.nytGrundstof, { varighed: 0.4, frem: kerneRadius(p + n) + 3 });
    pasTabel(); // det første grundstof folder tabellen ud, så lyset kan flyve til feltet
    // Et lys flyver fra atomet til feltet i det lille periodiske system (også under turen, js/vaerksted-hjem.js)
    flyvHjem({
      nr: p, symbol: g.symbol, navn: g.navn, farve: KATEGORIER[g.kategori].farve, atom: atom.gruppe, vindue: $('vaerkstedVindue'),
      opdater: opdaterMinitabel, antal: () => fremgang.antalOpdaget(),
    });
  }
  for (const o of OPGAVER) {
    if (passer(o, tilstand) && fremgang.løs(o.id)) fejrOpgave(o);
  }
  // En opgave fra Det periodiske system (gemmes ikke i listen)
  if (aktivOpgave?.midlertidig && passer(aktivOpgave, tilstand)) {
    const o = aktivOpgave;
    vælgNæsteOpgave();
    setTimeout(() => {
      if (!aktiv) return;
      lyd.klaret();
      atom.fejr(0xffd43b);
      visBesked({ titel: `${o.titel} ★`, tekst: o.fakta, type: 'klaret', varighed: 7000 });
    }, 250);
  }
  opdaterOpgave();
}

// ---------- Infopanelet ----------
function opdaterAlt() {
  elementer.antalP.textContent = tilstand.p;
  elementer.antalN.textContent = tilstand.n;
  elementer.antalE.textContent = tilstand.e;
  atom.sætStatus(stabilitet(tilstand.p, tilstand.n).status || 'tom');
  opdaterInfo();
  opdaterMinitabel();
  opdaterOpgave();
}

function opdaterInfo() {
  const { p, n, e } = tilstand;
  const el = elementer;
  const st = stabilitet(p, n);
  const måde = henfaldsmåde(p, n);
  // Uden en kerne er der kun navnet og to linjer i panelet. Fanerne kommer med den første partikel (fund 2). Klassen
  // sættes først, så stabilitetskortet kan ses, når det tegnes.
  $('infopanel').classList.toggle('uden-kerne', p + n === 0);
  opdaterKort(st);
  opdaterCitat(st);
  visStabilitet(st, måde);
  opdaterStatus(st, måde);
  opdaterNørd();

  // Prik på Kerne-fanen, når kernen er ustabil
  const kerneFane = document.querySelector('.fane-knap[data-fane="kerne"]');
  kerneFane.classList.toggle('advarsel', ['ustabil', 'meget'].includes(st.status));
  kerneFane.classList.toggle('fare', st.status === 'straks');

  if (p === 0) {
    el.kort.style.setProperty('--farve', '#5c6b8a');
    el.nr.textContent = '';
    el.symbol.textContent = '?';
    el.navn.textContent = 'Intet grundstof endnu';
    el.masse.textContent = '';
    el.kategori.innerHTML = n ? 'Kun neutroner' : '<span>Læg en proton i kernen for at begynde.</span><span>1 proton er hydrogen, 6 er carbon, 79 er guld.</span>';
    el.tal.innerHTML = '';
    el.model.textContent = 'Antallet af protoner bestemmer, hvilket grundstof atomet er. 1 proton er hydrogen, 6 er carbon, 79 er guld.';
    el.fakta.textContent = 'Læg en proton i kernen for at begynde. Antallet af protoner bestemmer, hvilket grundstof atomet er.';
    el.om.innerHTML = '';
    return;
  }

  const g = grundstof(p);
  const kat = KATEGORIER[g.kategori];
  const pl = placering(p);
  el.kort.style.setProperty('--farve', kat.farve);
  el.nr.textContent = g.nr;
  el.symbol.textContent = g.symbol;
  el.navn.innerHTML = g.navn + (g.kaldenavn ? ` <small>(${g.kaldenavn})</small>` : '');
  // Hele tal i [ ] er massetallet for den mest stabile isotop (grundstoffet har ingen stabile)
  el.masse.textContent = Number.isInteger(g.masse) ? `[${g.masse}]` : tal(g.masse);
  el.kategori.innerHTML = `${kategoriKnap(g.kategori)} · ${TILSTANDE[g.tilstand]}`;

  // Fanen "Atom"
  const q = p - e;
  let ladning;
  if (e === 0) {
    ladning = `+${p}: en nøgen kerne uden elektroner (${g.symbol}${ladningstegn(p)}). ${p <= 8 ? 'Det findes fx inde i Solen, hvor der er så varmt, at alle elektronerne bliver revet af.' : 'Så varmt er der ikke engang inde i Solen. Den slags laves i store forsøgsmaskiner.'}`;
    if (p === 1 && n === 0) ladning = '+1: bare en enkelt proton (H⁺)';
    if (p === 2 && n === 2) ladning = '+2: en alfapartikel (heliumkerne)';
  } else if (q === 0) ladning = '0: et neutralt atom';
  else if (q > 0) ladning = `+${q}: en positiv ion (${g.symbol}${ladningstegn(q)}), der mangler elektroner`;
  else ladning = `${q}: en negativ ion (${g.symbol}${ladningstegn(q)}) med ekstra elektroner`;
  if (q !== 0) ladning += ' <button class="link-knap" data-hjælp="hjælpIoner">Hvad er en ion?</button>';

  const skaller = skallerForIon(p, e);
  let skalTekst = skaller.length ? skaller.join(' · ') : 'ingen';
  if (FYLDTE.includes(e)) skalTekst += ' <small>(fyldt yderste skal)</small>';
  if (skaller.length) skalTekst += ' <button class="hvorfor" data-hvorfor="skaller">Hvorfor?</button>';

  const rækker = [
    ['Isotop', `${isotopNavn(p, n)} <span class="notation">${hævet(p + n)}${g.symbol}</span>`],
    ['Massetal', `${p + n} <small>= ${stk(p, 'proton', 'protoner')} + ${stk(n, 'neutron', 'neutroner')}</small>`],
    ['Ladning', ladning],
    ['Elektronskaller', skalTekst],
  ];
  el.tal.innerHTML = rækker.map(([dt, dd]) => `<div><dt>${dt}</dt><dd>${dd}</dd></div>`).join('');
  el.model.textContent = atom.visning !== 'sky'
    ? 'Ringene er en forenklet tegning, der gør det let at tælle elektronerne. Prøv "Elektronsky".'
    : hentUdgave() === 'nu'
      ? 'Elektronsky: I virkeligheden kredser elektroner ikke i baner som planeter. Man kan kun sige, hvor de sandsynligvis er, og det ligner en sky.'
      : hentUdgave() === 'former'
        ? 'Orbitaler: Formerne viser, hvor de yderste elektroner sandsynligvis er (s blå, p lyserød, d grøn, f orange). De har ingen skarp kant og er regnet som for hydrogen.'
        : 'Orbitaler: Her er elektronerne sandsynligvis (s blå, p lyserød, d grøn, f orange). Formerne er regnet som for hydrogen og passer kun omtrent for større atomer.';
  if (p + n > 1) el.model.textContent += ' De gyldne lyspunkter i kernen viser, hvor kernekraften "limer" partiklerne sammen. Kraften selv kan man ikke se.';
  // Med "Elektronsky" tændt: et link til Kvantefysiks "Atomets toner" (forløb 2, T3), hvor man ser, hvorfor skyen har trin
  if (atom.visning === 'sky') el.model.insertAdjacentHTML('beforeend', ' <button class="link-knap" data-gaa="kvante:toner">Hvorfor har atomet trin? ›</button>');

  // Fanen "Fakta"
  el.fakta.textContent = faktaOm(p);
  const om = [
    ['Gruppe', `${kat.navn}. <small>${kat.tekst}</small>`],
    // Grundstofferne på bordet i Lys og farver har et link dertil (tilstanden står også øverst på kortet). Ikke rubidium og cæsium:
    // De står ikke på bordet, og et link fra rubidium ville røbe svaret på udfordringen "Den lilla flamme"
    HAR_STREGKODE.has(p)
      ? ['Dets lys', '<button class="link-knap" data-gaa="lys">Find dets stregkode ›</button>']
      : ['Ved stuetemperatur', TILSTANDE[g.tilstand]],
    ['Placering', `Periode ${pl.periode}` + (pl.gruppe ? `, gruppe ${pl.gruppe}` : ', i de to rækker nederst')],
    ['Atommasse', Number.isInteger(g.masse)
      ? `[${g.masse}] <small>Massetallet for den mest stabile isotop.</small>`
      : `${tal(g.masse)} <small>Gennemsnittet af grundstoffets isotoper i naturen.</small>`],
  ];
  el.om.innerHTML = om.map(([dt, dd]) => `<div><dt>${dt}</dt><dd>${dd}</dd></div>`).join('');
}

// Fanen "Mere" (Vil du vide mere?): flere detaljer til de nysgerrige
function opdaterNørd() {
  const { p, n } = tilstand;
  const dl = document.getElementById('infoNørd');
  const note = document.getElementById('infoNørdNote');
  if (p === 0) {
    dl.innerHTML = '';
    note.textContent = 'Byg et atom for at se elektronkonfiguration, kernens størrelse og bindingsenergi.';
    return;
  }
  const g = grundstof(p);
  const a = p + n;
  const k = konfigurationTekst(p);
  const b = bindingsenergi(p, n);
  const tal2 = (x) => x.toLocaleString('da-DK', { maximumFractionDigits: 2 });
  const rækker = [
    ['Elektron&shy;konfiguration', `<span class="formel">${k.kort}</span><br><small>for et neutralt ${g.navn.toLowerCase()}-atom</small>`],
    ['Kernens radius', `ca. ${tal2(kerneRadiusFm(a))} fm <small>(1 femtometer = en milliontedel af en milliardtedel meter). Hele atomet er titusinder af gange større (ca. 20.000 til 100.000 gange).</small>`],
  ];
  if (b) {
    const andel = Math.min(1, b.prNukleon / 9);
    rækker.push(['Bindings&shy;energi', `${tal2(b.ialt)} MeV i alt, <b>${tal2(b.prNukleon)} MeV pr. nukleon</b> <small>(${b.målt ? 'målt' : 'beregnet med dråbemodellen'})</small>
      <div class="bindingsbjælke" title="Gul streg: jern og nikkel (ca. 8,8 MeV)"><div style="width:${andel * 100}%"></div><span style="left:${(8.8 / 9) * 100}%"></span></div>`]);
  } else {
    rækker.push(['Bindings&shy;energi', '<small>Kan ikke vises for denne kerne (den er for lille til dråbemodellen, eller den hænger ikke sammen).</small>']);
  }
  rækker.push(['Tæthed', '<small>Kernestof er så tæt, at en teskefuld ville veje omkring en milliard ton.</small>']);
  dl.innerHTML = rækker.map(([dt, dd]) => `<div><dt>${dt}</dt><dd>${dd}</dd></div>`).join('');
  note.textContent = 'Bindingsenergien er den energi, der skal til for at skille kernen helt ad. Jern og nikkel har den højeste pr. nukleon (ca. 8,8 MeV, den gule streg). Derfor giver fusion energi for lette kerner og fission energi for tunge kerner: Begge dele flytter kernerne tættere på jern.';
}

// Statuslinjen: det vigtigste i ét blik (isotop, ladning, stabilitet og henfaldsknap)
function opdaterStatus(st, måde) {
  const { p, n, e } = tilstand;
  const linje = elementer.statusLinje;
  if (p + n === 0) {
    // Ingen tip her: Under navnet står "Læg en proton i kernen for at begynde", og opgaven øverst siger, hvad man skal gøre
    // (F5 i docs/plan-mindre-paa-skaermen.md: ét sted at læse det, man skal gøre)
    linje.innerHTML = '';
    return;
  }
  const chips = [];
  if (p > 0) {
    const g = grundstof(p);
    chips.push(`<span class="status-chip isotop">${isotopNavn(p, n).replace(' (', ' <small>(').replace(')', ')</small>')}</span>`);
    const q = p - e;
    if (e === 0) chips.push(`<span class="status-chip ion">Nøgen kerne ${g.symbol}${ladningstegn(p)}</span>`);
    else if (q === 0) chips.push('<span class="status-chip">Neutralt</span>');
    else chips.push(`<span class="status-chip ion">Ion ${g.symbol}${ladningstegn(q)}</span>`);
  }
  const ord = { stabil: '✓ Stabil', næsten: '≈ Næsten stabil', ustabil: '☢ Ustabil', meget: '☢ Meget ustabil', straks: '✸ Falder fra hinanden' }[st.status];
  if (ord) chips.push(`<button class="status-chip knap ${st.status}" data-til-fane="kerne" title="Se mere om kernen">${ord}</button>`);
  if (måde) chips.push(`<button class="status-chip henfald-knap"${travl ? ' disabled' : ''} title="Se kernen henfalde (tast H)">${travl ? '…' : '▶ Henfald'}</button>`);
  linje.innerHTML = chips.join('');
}

// Et citat, der passer til det, man har bygget
function opdaterCitat(st) {
  const { p } = tilstand;
  let nøgle;
  if (p === 0) nøgle = 'feynman';
  else if (atom.visning === 'sky') nøgle = p % 2 ? 'bohr' : 'feynmanKvante';
  else if (['ustabil', 'meget', 'næsten'].includes(st.status)) nøgle = 'einsteinTerninger';
  else if (STJERNESTOF.includes(p)) nøgle = 'saganStjernestof';
  else nøgle = ['rutherford', 'einsteinNysgerrighed', 'saganÆbletærte', 'feynman'][p % 4];
  const boks = document.getElementById('infoCitat');
  if (boks.dataset.nøgle !== nøgle) {
    boks.dataset.nøgle = nøgle;
    boks.innerHTML = citatHTML(nøgle);
  }
}

function visStabilitet(st, måde = henfaldsmåde(tilstand.p, tilstand.n)) {
  const boks = elementer.stabilitet;
  boks.className = 'stabilitet ' + (st.status || 'tom');
  if (!st.status || st.status === 'tom') {
    boks.innerHTML = '';
    return;
  }
  const ikon = { stabil: '✓', næsten: '≈', ustabil: '☢', meget: '☢', straks: '✸' }[st.status];
  let knapper = '';
  if (måde) {
    const tekst = st.status === 'straks' ? '▶ Se den falde fra hinanden' : '▶ Se den henfalde';
    knapper += `<button class="knap lille henfald-knap"${travl ? ' disabled' : ''}>${travl ? 'Henfalder …' : tekst}</button>`;
  }
  knapper += `<button class="hvorfor" data-hvorfor="${måde ? 'ustabil' : 'kernen'}">Hvorfor?</button>`;
  if (måde && st.status !== 'straks') knapper += '<button class="hvorfor" data-hvorfor="farligt">Er det farligt?</button>';
  const stråling = måde && st.status !== 'straks' && tilstand.p > 0 ? `<span class="straaling">Stråling: ${STRÅLING[måde]}</span>` : '';
  boks.innerHTML = `<strong>${ikon} ${st.overskrift}</strong>`
    + (st.halveringstid ? `<span class="halv" title="Den tid, det tager, før halvdelen af kernerne er henfaldet">Halveringstid: ${st.halveringstid}</span>` : '')
    + `<span>${st.tekst}</span>`
    + stråling
    + `<span class="knapper">${knapper}</span>`;
}

// Stabilitetskortet og teksten under det
function opdaterKort(st) {
  const { p, n } = tilstand;
  kort.vis(p, n, st.status || 'tom');
  const t = elementer.kortTekst;
  if (p + n === 0) {
    t.textContent = 'Byg en kerne, så kan du se, hvor den ligger i forhold til de stabile kerner.';
    return;
  }
  if (p === 0) {
    t.textContent = 'Kun neutroner: prikken ligger helt nede ved bunden, langt fra de stabile kerner.';
    return;
  }
  let tekst = `Din kerne: ${stk(p, 'proton', 'protoner')} og ${stk(n, 'neutron', 'neutroner')} (${tal(n / p, 2)} neutroner pr. proton). `;
  const interval = stabileNeutroner(p);
  const g = grundstof(p);
  if (interval) {
    const [min, maks] = interval;
    tekst += min === maks
      ? `Den eneste stabile ${g.navn.toLowerCase()} har ${stk(min, 'neutron', 'neutroner')}.`
      : `Stabile ${g.navn.toLowerCase()}-kerner har ${min}–${maks} neutroner.`;
  } else if (p >= 84) {
    tekst += 'Fra grundstof nr. 83 (bismuth) og opefter er ingen kerner helt stabile, uanset hvor mange neutroner de har. Bismuth-209 henfalder dog så langsomt, at den næsten er stabil.';
  } else {
    tekst += `${g.navn} har slet ingen stabile kerner.`;
  }
  t.textContent = tekst;
}

// De fælles navne, som skærmlisten (js/skaerme.js) bruger
export { lavVærksted as lav, startVærksted as start, stopVærksted as stop };
