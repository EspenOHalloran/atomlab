// "Stå på månerne" ved Titan (spor Måner L4, docs/drejebog-maaner-landing.md afsnit 2, 5, 6, 8, 9 og 15): tallene,
// stedet og teksterne. Uden Three.js, så det kan testes i Node (tests/maaner-staa.mjs). Bruges af
// js/data/maaner/staamaaner.js (MÅNER, STEDER og PÅ_MÅNEN), js/maaner/titanverden.js og js/maaner/isklump.js.
//
// Stedet: på den nordlige kant af kløften Vid Flumina, ca. 1 km før floden løber ud i en bugt af havet Ligeia Mare, og
// nede ved bugtens bred (billeder/solsystem/lav_titan.py, fundet i Cassinis radarbilleder: floden løber mod vest-
// nordvest ud i en 1-3 km bred, oversvømmet floddal). Kløften er ca. 300 m dyb her (målt: 240-570 m).
// Solen står som i 2017, Cassinis sidste år ved Saturn (nordlig sommer på Titan, drejebogens afsnit 2): ca. 26,7° nord
// for Titans ækvator. Ved 74° N går Solen så ikke ned om sommeren, men står mellem ca. 11° (midnat) og 43° (middag).
//
// Jorden tæt på (11. december 2026, /faktatjek): Huygens' billede fra jorden (ESA "First colour view of Titan's surface",
// 14. januar 2005): de to sten midt i billedet er ca. 15 og 4 cm, ca. 85 cm fra sonden, og jorden er en blanding af is af
// vand og kulbrinter (ESA; NASA: "consistent with dirty water ice", så "sandsynligvis af is").
// Faktatjekket 8. december 2026 (L4, /faktatjek) mod drejebogens afsnit 15: radius og tyngde (JPL: GM 8.978,14 km³/s²,
// radius 2.574,73 km giver 1,354 m/s²), omløbet (NSSDC 15,945 døgn), ca. −180 °C og lufttrykket ca. 1,5 gange Jordens
// (Fulchignoni m.fl. 2005), lyset ca. 1.000 gange svagere end sollys hos os (ESA), Solen ses næsten ikke som en skive
// (beregninger, Wikipedia "Atmosphere of Titan"), Saturn under horisonten (regnet nedenfor), Ligeia op til ca. 160 m dyb
// (ESA om Mastrogiuseppe m.fl. 2014, målt i maj 2013), mest metan (ESA om Le Gall m.fl. 2016), næsten spejlblank (Zebker
// m.fl. 2014), kløfterne 240-570 m dybe, under 1 km brede, sider over 40° og væsken i havets højde (ESA og JPL om
// Poggiali m.fl. 2016), metan ca. 0,45 g/cm³ og vandis ca. 0,92 (NIST og Wikipedia "Ice"), regnen (dråber op til ca. 9,5
// mm, Loftus og Wordsworth 2021, farten regnet), regnen set indirekte i 2010 (Turtle m.fl. 2011, ESA) og at Huygens er
// den eneste landing (2005, ikke her).

import { gå, handling } from '../../sideknap.js';

const GRAD = Math.PI / 180;

// Titan (JPL og NSSDC): radius (km), afstand fra Saturns midte (km, middel), omløb (jorddøgn), tyngden (m/s²) og Solens
// deklination (grader over Titans ækvator, 2017)
export const TITAN = { id: 'titan', navn: 'Titan', r: 2574.73, afstand: 1221870, omløb: 15.945421, g: 1.3543, planet: 'saturn', deklination: 26.7 };

// Stedet: lagenes midte (bredde og længde fra titan.json) og kanten (øst og nord i m fra lagenes midte). blik og vinkel:
// ned ad kløften mod bugten (floden løber mod ca. 290°, kløften ligger til venstre). klokke 18: Solen står ca. 26° oppe
// mod vest (278°), næsten lige frem, så disen er lysest over bugten, og floden i bunden spejler den lyse himmel (modlys,
// drejebogens afsnit 6).
export const STED_TITAN = {
  id: 'titan', måne: 'titan', navn: 'Ligeia Mare', bredde: 74.0612, længde: 114.18252, øst: 509.1, nord: -439.6,
  blik: 282, vinkel: -11, klokke: 18, json: 'titan.json',
};
// Kredsløbet: over 40° N, 105° Ø. Kl. 18 står Solen lodret over ca. 27° N, 24° Ø, så Titan er oplyst fra venstre (ca.
// 66° fra fuld) med en blød grænse til natten, og ringen ved Ligeia ligger ca. 34° fra midten af skiven
export const KREDSLØB_TITAN = { bredde: 40, længde: 105 };

// Disen (tegnet, tallene afstemt med målingerne): Den bliver tyndere opad med skalahøjden DIS.H (km), og hele den lodrette
// tykkelse (optisk dybde) er DIS.tau. Så ses jorden svagt fra ca. 30 km (e^-1,9 ≈ 15 %, ESA: Huygens' kamera så jorden fra
// ca. 30 km) og slet ikke fra rummet (under 1 %), og ved jorden kan man se ca. 12 km (1/e). LYS: sollyset ved jorden er ca.
// 1.000 gange svagere end hos os (ESA), men øjet vænner sig (eksponeringen i js/maaner/titanverden.js).
export const DIS = { H: 60, tau: 4.8, jordenSes: 30 };
// Optisk dybde lodret fra højden h (km) og op (bruges i testen og i shaderen, som har samme formel)
export const disOver = (h) => DIS.tau * Math.exp(-Math.max(0, h) / DIS.H);
// Hvor meget af lyset fra jorden lige under, der når op til højden h (km)
export const jordenSesFra = (h) => Math.exp(-(DIS.tau - disOver(h)));

// Stoffer (NIST Chemistry WebBook og Wikipedia "Ice", ved ca. 91-95 K): kg/m³. Luften ved jorden: ca. 5,3 kg/m³ (ca. 4,4
// gange Jordens), regnet af trykket 1.467 hPa og 93,65 K (Fulchignoni m.fl. 2005).
export const TÆTHED = { metan: 450, ethan: 650, is: 917, luft: 5.3, vand: 1000 };
// Isklumpen (trin 6): en klump vandis med radius KLUMP.r (m). Den synker med en jævn fart, når opdriften og
// modstanden i væsken er lige store: v = √(8/3 · r · g · (ρis − ρmetan) / (ρmetan · Cd)), Cd ≈ 1 for en klump, der
// tumler (regnet: ca. 0,6 m/s).
export const KLUMP = (() => {
  const r = 0.1, Cd = 1;
  const synk = Math.sqrt((8 / 3) * r * TITAN.g * (TÆTHED.is - TÆTHED.metan) / (TÆTHED.metan * Cd));
  // Modstanden i luften pr. masse og fart² (til kastet): ½ · ρluft · Cd · A / m
  const m = TÆTHED.is * (4 / 3) * Math.PI * r ** 3;
  const luft = (0.5 * TÆTHED.luft * 0.5 * Math.PI * r * r) / m;
  return { r, synk, luft, m };
})();
// Regnen (laboratoriet): dråber op til ca. 9,5 mm (Loftus og Wordsworth 2021). Faldfarten går som √(g · ρdråbe · d /
// ρluft): med 1/7 af tyngden, metan i stedet for vand og 4,4 gange tættere luft er den ca. 1/6-1/8 af regn på Jorden
// (regnet, store dråber falder ca. 9 m/s på Jorden). Her: ca. 1,5 m/s.
export const REGN = { dråbe: 0.0095, fart: 1.5, jordensFart: 9 };

// Saturn set fra stedet: Titan vender altid samme side mod Saturn (0° bredde og 0° længde), så Saturns midte står
// (90° − vinklen mellem stedets lodret og retningen mod Saturn) over horisonten (regnet: ca. −6,5°, og Saturn er ca. 5,7°
// bred, så selv toppen står under horisonten).
export const saturnHøjde = (st = STED_TITAN) => 90 - Math.acos(Math.cos(st.bredde * GRAD) * Math.cos(st.længde * GRAD)) / GRAD;

// ---------- Teksterne ----------
export const KNAP_TITAN = {
  land: '🧍 Land ved Ligeia Mare',
  klokke: 'Klokken på Titan',
  tilSøen: '🌊 Ned til søen',
  tilKant: '↑ Op på kanten',
  kast: '🧊 Kast en isklump',
  regn: 'Regn (sjælden)',
  opKredsløb: '↑ Op i kredsløb',
};

// Jeres søns spørgsmål ved Titan (8. december 2026): "Hvordan kan der måske være liv, når der er metan?" Fakta: mikrober,
// der laver metan (metanogener) og lever af den (metanotrofer), lærebogsstof; stoffer med kulstof dannes i disen og
// falder ned (NASA, Huygens' målinger); vand under isen: Cassinis tyngdemålinger tydede på et hav (Iess m.fl. 2012), men
// Petricca m.fl. 2025 (Nature 648:556) mener, det er sjap med lommer af vand (NASA/JPL 17. december 2025: "may not have
// global ocean", ikke alle er enige); liv i flydende metan er en idé (McKay og Smith 2005), ingen har set noget, og
// hinderne fra 2015 holder nok ikke (fælden i fakta-faelder-liv.md); Dragonfly: NASA "NET July 2028", ankomst 2034, skal
// undersøge kemien (prebiotic chemistry og habitability), ikke lede efter liv (fælden). Ved mikrober: "levende væsner"
// er bredt nok (bakterier og arkæer).
export const HVORFOR_TITAN = {
  liv: {
    spørg: 'Kan der være liv, når søerne er metan?',
    svar: 'Metan er ikke gift for alt liv: På Jorden lever der mikrober (bittesmå levende væsner), som laver metan, og andre, som spiser den. Fra disen falder der stoffer med kulstof ned, den slags livet er bygget af, og under isen er der nok vand, måske et hav (forskerne er uenige). Om noget kan leve i selve metanen, er kun en idé, og NASA\'s drone Dragonfly skal efter planen undersøge kemien fra 2034.',
  },
  dyb: {
    spørg: 'Hvordan ved vi, hvor dyb søen er?',
    svar: 'I maj 2013 sendte Cassini radarsignaler ned i havet Ligeia Mare. Noget af ekkoet kom fra overfladen og noget fra bunden, for flydende metan er klart for radar. Tiden mellem de to ekkoer viste dybden: op til ca. 160 m.',
  },
  kløft: {
    spørg: 'Hvordan ved vi, at kløften er så dyb?',
    svar: 'Cassinis radar målte, hvor højt jorden lå, mens den fløj hen over floden Vid Flumina. Kløfterne er 240-570 m dybe, under 1 km brede og har stejle sider. Væsken i bunden står i samme højde som havet.',
  },
  saturn: {
    spørg: 'Hvor er Saturn?',
    svar: 'Lige under horisonten. Titan vender altid samme side mod Saturn, og stedet her ligger lige uden for den halvdel. Om dagen kunne du alligevel ikke se Saturn gennem disen.',
  },
  regn: {
    spørg: 'Regner det tit?',
    svar: 'Nej, det regner sjældent, og ingen har set regnen direkte. Men i 2010 så Cassini en stor storm, og bagefter var et stort område blevet mørkere. Forskerne tror, at metanregn gjorde jorden våd. Slå Regn til i Indstillinger.',
  },
};

export const TAL_TITAN = [
  ['Temperatur', 'ca. −180 °C'],
  ['Lufttryk', 'ca. 1,5 × Jordens'],
  ['Kløften', '240-570 m dyb'],
  ['Tyngde', '1,35 m/s²'],
];

const emne = (h) => ({ titel: h.spørg, tekst: `<p>${h.svar}</p>` });
export const SIDE_TITAN = {
  kort: 'Ved Titans nordpol ligger have og søer af flydende metan. Her løber floden Vid Flumina gennem en dyb kløft ud i havet Ligeia Mare. Der er ca. −180 °C, og luften er tyk og orange af dis.',
  emner: [emne(HVORFOR_TITAN.liv), emne(HVORFOR_TITAN.dyb), emne(HVORFOR_TITAN.kløft), emne(HVORFOR_TITAN.saturn), emne(HVORFOR_TITAN.regn)],
  videre: [gå('solsystem:landhuygens', 'Land med Huygens'), gå('solsystem:saturn:titan', 'Se Titan fra rummet')],
  nørd: `<p><b>Stedet:</b> Kanten af kløften Vid Flumina ca. 74° N og 114° Ø, lige før floden løber ud i en bugt af Ligeia Mare. Bugten er en floddal, der er løbet fuld af metan. Ligeia Mare er Titans næststørste hav, ca. 126.000 km², mest metan og op til ca. 160 m dybt.</p><p><b>Lyset:</b> Ved jorden er lyset ca. 1.000 gange svagere end sollys hos os, som i tusmørke. Disen spreder lyset, så skyggerne er bløde, og Solen ses næsten ikke som en skive, kun som en lysere del af himlen. Solen står her, som den gjorde i 2017 (sommer ved Titans nordpol), og så går den ikke ned. Et døgn på Titan varer ca. 16 af vores døgn.</p><p><b>Isen synker:</b> Flydende metan vejer ca. 0,45 g pr. cm³, og vandis ca. 0,92 g. Isen er altså ca. dobbelt så tung som søen og synker, ca. ${(KLUMP.synk).toFixed(1).replace('.', ',')} m i sekundet for en klump på 20 cm (regnet). ${handling(KNAP_TITAN.tilSøen)}</p><p><b>Regnen:</b> Dråberne kan blive op til ca. 9,5 mm, og de falder ca. 6 gange langsommere end regn hos os, for tyngden er svag (1/7 af Jordens), og luften er ca. 4 gange så tæt. ${handling(KNAP_TITAN.regn)}</p>`,
  billeder: '<p>Kysten, bugten og floden er Cassinis radarbilleder (USGS\' mosaik af radarbillederne fra januar 2015, 351 m pr. punkt). Credit: NASA/JPL-Caltech/ASI (Cassini RADAR), USGS.</p>',
  ærligt: '<p>Kysten, bugten og floden er fra Cassinis radar (351 m pr. punkt), og kløftens dybde er målt. Bakkerne, farverne og lyset er gættet, farverne ud fra Huygens\' målinger ved ækvator, langt fra søerne. Væggenes render og lag, stranden og hvor dyb bugten er, er tegnet af os, og hvor langt man kan se i disen, er et skøn. Småstenene tæt på er tegnet efter Huygens\' billede fra jorden: runde sten, sandsynligvis af is, de største ca. 15 cm. Solen står, som den gjorde i 2017. Kun Huygens er landet på Titan, i 2005 og ikke her. Regn er sjælden og kun set indirekte.</p>',
};

export const TEKST_TITAN = {
  sted: (navn) => `${navn} på Titan`,
  kredsløb: 'Titan fra kredsløb. Tryk på den gule ring for at lande ved havet Ligeia Mare.',
  flyver: 'Vi falder ned gennem disen …',
  op: 'Vi flyver op i kredsløb …',
  stå: 'Træk for at se dig omkring. Rul eller knib for at bruge kikkerten. ▶ lader dagen gå.',
  nedTil: 'Vi går ned til søen …',
  opTil: 'Vi går op på kanten …',
  strand: 'Tryk på søen for at kaste en isklump.',
  ring: 'Ligeia Mare',
  solen: 'Solen (bag disen)',
  søen: 'Ligeia Mare: flydende metan',
  floden: 'Floden Vid Flumina',
  kløften: 'Kløften: ca. 300 m dyb',
  synker: 'Isen synker',
  lupe: 'Snit ned i søen',
  dybde: (m) => `${m.toFixed(1).replace('.', ',')} m`,
  højde: (km) => (km >= 10 ? `${Math.round(km).toLocaleString('da-DK')} km` : km >= 1 ? `${km.toFixed(1).replace('.', ',')} km` : `${Math.max(2, Math.round(km * 1000))} m`),
};
export const REJSE_TITAN = 'Vi flyver til Saturns måne Titan …';
