// Gåderne (#gaader, docs/plan-gaader.md): teksterne i Node (tre trin, korte spørgsmål, gæt med svar, dato, "Se det selv"
// og højst to fagord), og i browseren skinnen (G4b: første gang, flyvningen ind og ud, Esc, pile, tryk, træk, "Næste
// gåde ›" og ROLIG), et kort fra start til slut, ✓, "Se det selv", linket fra Sort hul og Ordbogen, og at telefonen
// ikke får en vandret rullebjælke.
import { chromium, ADRESSE, ARGS } from './hjaelp.mjs';
import { langsomOversættelse } from './vaerktoejer/langsom-oversaettelse.mjs';
import { GÅDER, bygget, STREG_FORKLARING, påSkinnen, skalaOrd, førsteLinje, FØRSTE_GÅDE, bangTider, læsetid, MÅDER_LINJE, svarUdenGæt } from '../js/data/gaader.js';
import { ORDBOG } from '../js/data/ordbog.js';
import { LINKS } from '../js/data/ordbogliste.js';
import { FÆNOMEN_IDER } from '../js/data/faenomener.js';
import { SKÆRME } from '../js/skaerme.js';
import { SIDER as MARS } from '../js/data/sider/mars.js';
import { lavSider as yderstSider } from '../js/data/yderst/tekster.js';
import { SIDER as SATURN } from '../js/data/sider/saturn.js';
import { TRIN_PROTEIN } from '../js/data/liv/protein.js';
import { HVORFOR } from '../js/data/hvorfor.js';
import { readFileSync } from 'node:fs';
import { PLANETER_PR_ÅR, EXOPLANETER_I_ALT, EXOPLANETER_DATO, afstandeFor, planeterFor } from '../js/data/exoplaneter.js';
import { SMÅKLODER, periheliumRetning } from '../js/data/planet9.js';
import { STOP, VÆG, SEKUNDET, KANT, tidVed, afstand, temperatur } from '../js/data/foerbigbang.js';
import { BORD, TRÆKKER, faldSammen, magnetTræk, kvartsCelle, kvartsPlads } from '../js/data/tyngdekraft.js';
import { I_DAG, målt, kunTyngde, svagere, fartAf } from '../js/data/moerkenergi.js';
import { SIDE as OVERBLIK } from '../js/data/sider/overblik.js';
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };

// ---------- Uden browser: teksterne ----------
const kort = GÅDER.filter(bygget);
tjek(`elleve gåder i oversigten, de to om liv skilt ad, og alle er bygget (${kort.map((g) => g.id).join()})`,
  GÅDER.map((g) => g.id).join() === 'sorthul,liv,antistof,begyndelsen,moerktstof,planet9,kvante,grundstof119,moerkenergi,foerbigbang,tyngdekraft' && kort.length === 11);
const ord = (t) => t.split(/\s+/).filter(Boolean).length;
// "ca." og datoer som "12. november" slutter ikke en sætning
const sætninger = (t) => t.replace(/\bca\./gi, 'ca').replace(/\b\d+\. (?=[a-zæøå])/g, '1 ').split(/[.!?](?:\s|$)/).filter((s) => s.trim()).length;
const fejlTekst = [];
for (const g of kort) {
  if (g.trin.length !== 3) fejlTekst.push(`${g.id}: ${g.trin.length} trin`);
  if (!/\b20\d\d\b/.test(g.dato ?? '')) fejlTekst.push(`${g.id}: ingen dato`);
  g.trin.forEach((t, i) => {
    // Færre gæt (22. december 2026): trin 1 fortæller, trin 2 er det eneste gæt, og trin 3 har måder, hvor ingen tager fejl
    const fejler = (hvad) => fejlTekst.push(`${g.id} trin ${i + 1}: ${hvad}`);
    if (i === 0 && (!t.fortæl || t.gæt || t.måder || t.spørg || ord(t.fortæl) > 25)) fejler('fortæller ikke');
    if (i > 0 && (!t.spørg || ord(t.spørg) > 15)) fejler('Spørg mangler eller har over 15 ord');
    if (i === 1 && (!t.spørg.startsWith('Målt eller gæt?') || t.gæt?.valg.map((x) => x.tekst).join() !== 'Målt,Gæt' || !t.gæt.valg.every((x) => x.efter)
      || !t.gæt.valg[t.gæt.rigtigt]?.efter.startsWith('Rigtigt. ') || /Rigtigt|undefined/.test(svarUdenGæt(t.gæt)))) fejler('gættet');
    if (i === 2 && (t.gæt || t.måder?.length !== 3 || !t.måder.every((x) => x.tekst && x.efter && !/^(Godt tænkt|Rigtigt|Nej|Forkert)/.test(x.efter)))) fejler('måderne');
    if (sætninger(t.så) > 2) fejlTekst.push(`${g.id} trin ${i + 1}: Så har ${sætninger(t.så)} sætninger`);
    if (/\bsnart\b|om få år/i.test(t.så)) fejlTekst.push(`${g.id} trin ${i + 1}: "snart" uden årstal`);
  });
  const [skærm, id] = g.seDet[0].split(':');
  const [, , sted] = g.seDet[0].split(':');
  if (sted && !(skærm === 'solsystem' && ((id === 'mars' && MARS[sted]) || (id === 'yderst' && (sted === 'yderst' || yderstSider()[sted]))))) fejlTekst.push(`${g.id}: stedet ${sted} findes ikke`);
  if (!(FÆNOMEN_IDER[skærm]?.includes(id) || g.seDet[0] === 'liv:protein' || g.seDet[0] === 'kvante:stor' || (skærm === 'system' && id >= 1 && id <= 118) || (!id && SKÆRME.some((s) => s.id === skærm)))) fejlTekst.push(`${g.id}: "Se det selv" peger på ${g.seDet[0]}`);
  if (g.ord.length > 2 || !g.ord.every((o) => ORDBOG.some((x) => x.id === o))) fejlTekst.push(`${g.id}: fagordene ${g.ord.join()}`);
  for (const t of g.trin) if (t.hvorfor && !HVORFOR[t.hvorfor]) fejlTekst.push(`${g.id}: "Hvorfor?" ${t.hvorfor} findes ikke`);
}
tjek('hvert kort: tre trin, dato, trin 1 fortæller, kun trin 2 er et gæt (Målt eller gæt?), trin 3 har tre måder uden rigtigt og forkert, Så højst to sætninger, "Se det selv" findes, højst to fagord fra Ordbogen', !fejlTekst.length, fejlTekst.join('; '));
const gåLiv = 'data-gaa="gaader:liv"';
tjek('"Se også": Jezero, Stå ved randen og Enceladus peger på gåden om liv, og Ribosomet i Liv på livets begyndelse',
  MARS.jezero.emner.some((e) => e.tekst.includes(gåLiv)) && MARS['stå-randen'].videre.some((v) => v.includes(gåLiv)) && MARS['stå-randen'].videre.length <= 3
  && SATURN.enceladus.emner.some((e) => e.tekst.includes(gåLiv)) && TRIN_PROTEIN.oversæt.gåde?.[0] === 'gaader:begyndelsen');
tjek('Ordbogen har "singularitet" med et link til gåden', ORDBOG.some((o) => o.id === 'singularitet') && LINKS.singularitet?.gaa?.[0] === 'gaader:sorthul');
// G3: "Se også" fra Big Bang (et af højst fire spørgsmål, "Gå videre" er fuld) og Rumtid, Ordbogen og "Hvornår er noget opdaget?"
// Fænomenerne bruger Three.js, så de læses som tekst i stedet for at blive importeret
const kilde = (fil) => readFileSync(new URL(`../js/kosmos/${fil}.js`, import.meta.url), 'utf8');
const bigbang = kilde('bigbang');
const rumtidLys = kilde('rumtid').split("titel: 'Bøjer lys også?'")[1]?.split('titel:')[0] ?? '';
tjek('"Se også": Big Bang (højst fire spørgsmål) peger på antistof og Rumtid (lysbøjningen) på mørkt stof',
  (bigbang.split('emner:')[1].split('videre:')[0].match(/titel: '/g) ?? []).length <= 4 && /titel: 'Hvor blev antistoffet af\?'[^}]*gaader:antistof/.test(bigbang)
  && rumtidLys.includes("gaader:moerktstof"));
tjek('Ordbogen: "mørkt stof" og "antistof" peger på gåderne, og "sigma" på "Hvornår er noget opdaget?"',
  ['moerktstof', 'sigma'].every((id) => ORDBOG.some((o) => o.id === id)) && LINKS.moerktstof?.gaa?.[0] === 'gaader:moerktstof'
  && LINKS.antistof?.gaa?.[0] === 'gaader:antistof' && LINKS.sigma?.hvorfor === 'opdaget');
tjek('"Hvornår er noget opdaget?" står på kortene om mørkt stof og liv',
  !!HVORFOR.opdaget && ['moerktstof', 'liv'].every((id) => GÅDER.find((g) => g.id === id).trin.some((t) => t.hvorfor === 'opdaget')));

// G4a: scenen til Antistof og de nye felter
{
  const a = GÅDER.find((g) => g.id === 'antistof');
  const sc = a.scene ?? {};
  const linjer = [sc.start, sc.par, sc.lys, sc.kunStof, ...(sc.bang ?? []), sc.målt, sc.forLidt, sc.dune, sc.hk, sc.skiftevis, sc.tommel];
  const lange = linjer.filter((l) => !l || ord(l) > 28);
  tjek('G4a: Antistofs scene har alle linjer (højst 28 ord), "Sig det til en ven" er én sætning, og stregerne forklares i "Ærligt talt"',
    !lange.length && sc.bang?.length === 4 && sætninger(a.ven ?? '') === 1 && sc.ærligt?.includes(STREG_FORKLARING), JSON.stringify(lange));
  tjek('G4a: alle byggede kort har en størrelsesorden til skinnen, og nyt og løst har den rigtige form',
    kort.every((g) => Number.isFinite(g.størrelse)) && kort.every((g) => (g.nyt == null || (g.nyt.tekst && g.nyt.dato)) && (g.løst == null || typeof g.løst === 'string')));
}

// G4c: Sort huls scene (linsen fra Kosmos, tonen, de to kanter og LISA)
{
  const g = GÅDER.find((x) => x.id === 'sorthul');
  const sc = g.scene ?? {};
  const linjer = [sc.start, sc.efter, sc.ind, sc.inde, sc.svar, sc.lisa];
  const lange = linjer.filter((l) => !l || ord(l) > 28);
  tjek('G4c: Sort huls scene har alle linjer (højst 28 ord), "Sig det til en ven" er én sætning, og stregerne forklares i "Ærligt talt"',
    !lange.length && sætninger(g.ven ?? '') === 1 && sc.ærligt?.includes(STREG_FORKLARING) && /to oktaver/.test(sc.ærligt) && /ikke lyd/.test(sc.ærligt), JSON.stringify(lange));
  // Før gættet i trin 2 må linjerne ikke give svaret (at ingen kan måle derinde), og der står ikke "alt er sort"
  tjek('G4c: linjerne før gættet giver ikke svaret, og LISA har årstallet 2035', ![sc.ind, sc.inde].some((x) => /måle|gæt|teori/i.test(x)) && /2035/.test(sc.navne?.lisa) && /67 sekunder/.test(sc.navne?.tid67) && !/sort derinde|alt er sort/i.test(Object.values(sc).join('|')));
}

// G4d: Mørkt stofs scene
{
  const m = GÅDER.find((g) => g.id === 'moerktstof');
  const sc = m.scene ?? {};
  const linjer = [sc.start, sc.kunSynligt, sc.igen, sc.bøj, sc.bøjet, sc.lz, sc.lzVent, sc.glimt, sc.sigma, sc.euclid, sc.kort];
  const lange = linjer.filter((l) => !l || ord(l) > 28);
  tjek('G4d: Mørkt stofs scene har alle linjer (højst 28 ord), "Sig det til en ven" er én sætning, og stregerne forklares i "Ærligt talt"',
    !lange.length && sætninger(m.ven ?? '') === 1 && sc.ærligt?.includes(STREG_FORKLARING) && sc.navne?.sigma === '2,6 sigma' && /2027/.test(sc.navne?.euclid ?? ''), JSON.stringify(lange));
  // Kontakten må ikke give svaret, før man har gættet (stilguiden A6): Den siger ikke "mørkt stof"
  tjek('G4d: kontakten hedder "Kun det synlige trækker" og nævner ikke mørkt stof', sc.kontakt === 'Kun det synlige trækker' && !/mørk/i.test(sc.kontakt + sc.start + sc.kunSynligt + sc.igen));
}

// G4d: Liv andre steders scene og planeterne
{
  const l = GÅDER.find((g) => g.id === 'liv');
  const sc = l.scene ?? {};
  // Fund fra telefonen (19. november 2026): Fundet introduceres før skalaen, planeterne blev opdaget (de "kom" ikke), og
  // galaksen med 2.000 stjerner er den i animationen
  const nørd = l.nørd ?? '';
  const md = GÅDER.find((g) => g.id === 'moerktstof')?.scene?.ærligt ?? '';
  tjek('Fund: "Vil du vide mere?" fortæller om fundet af Cheyava Falls før CoLD-skalaen, 1992 "opdaget", og galaksens 2.000 er prikker i animationen',
    nørd.indexOf('<b>Fundet:</b>') > -1 && nørd.indexOf('<b>Fundet:</b>') < nørd.indexOf('CoLD') && /Perseverance/.test(nørd.slice(0, nørd.indexOf('CoLD')))
    && /opdaget/.test(sc.første) && !/\bkom\b/.test(sc.første) && /i animationen er tegnet med ca\. 2\.000 prikker/.test(md) && !/Galaksen har ca\. 2\.000 stjerner/.test(md));
  const linjer = [sc.start, sc.første, sc.alle, sc.efter, sc.sten, sc.stenSvar, sc.sonder];
  const lange = linjer.filter((x) => !x || ord(x) > 28);
  tjek('G4d: Liv andre steders scene har alle linjer (højst 28 ord), "Sig det til en ven" er én sætning, og stregerne forklares i "Ærligt talt"',
    !lange.length && sætninger(l.ven ?? '') === 1 && sc.ærligt?.includes(STREG_FORKLARING) && !/liv\?/.test(Object.values(sc.navne ?? {}).join('|')), JSON.stringify(lange));
  // Før gættet må linjerne ikke give svaret (at liv kun er fundet på Jorden)
  tjek('G4d: linjerne før gættet siger ikke, at liv kun er fundet på Jorden', ![sc.start, sc.første, sc.alle].some((x) => /kun|eneste/.test(x)));
  const år = PLANETER_PR_ÅR.map((r) => r[0]);
  const antal = PLANETER_PR_ÅR.reduce((s, r) => s + afstandeFor(r).length, 0);
  const år1992 = afstandeFor(PLANETER_PR_ÅR[0]);
  tjek('G4d: planeterne: 6.470 i alt (arkivet hos NASA 19. november 2026), ét år ad gangen fra 1992 til 2026, de to første om pulsaren (ca. 2.000 lysår)',
    antal === EXOPLANETER_I_ALT && EXOPLANETER_I_ALT === 6470 && år[0] === 1992 && år.at(-1) === 2026 && år.every((a, i) => i === 0 || a === år[i - 1] + 1)
    && år1992.length === 2 && år1992.every((d) => d > 1500 && d < 3500) && PLANETER_PR_ÅR.every((r) => afstandeFor(r).every((d) => Number.isInteger(d) && d >= 0)),
    JSON.stringify({ antal, første: år[0], sidste: år.at(-1), år1992 }));
  // De rigtige pladser fra NASA's arkiv: ra og dec i grader, og Keplers felt (Svanen og Lyren) er en tæt klump
  const alle = PLANETER_PR_ÅR.flatMap((r) => planeterFor(r));
  const kepler = alle.filter(([ra, dec]) => ra > 280 && ra < 302 && dec > 36 && dec < 53).length;
  const uden = alle.filter((p) => p[2] === 0).length;
  tjek('G4d: pladserne fra arkivet hos NASA (ra 0-359°, dec ±90°), over 2.000 i Keplers felt, under 50 uden afstand, og "Ærligt talt" siger, at retningen er rigtig',
    alle.every(([ra, dec]) => ra >= 0 && ra < 360 && dec >= -90 && dec <= 90) && kepler > 2000 && uden < 50 && EXOPLANETER_DATO === '19. november 2026'
    && /6\.470/.test(l.scene.ærligt) && /Retningen på himlen er rigtig/.test(l.scene.ærligt) && !/tilfældig|Wikipedia/.test(l.scene.ærligt), JSON.stringify({ kepler, uden }));
}

// G4e: Livets begyndelse har ingen egen scene, men en linje pr. trin med knappen til Begyndelsen i Liv
{
  const g = GÅDER.find((x) => x.id === 'begyndelsen');
  const prøv = g.scene?.prøv ?? [];
  tjek('G4e: Livets begyndelse har én linje pr. trin (højst 28 ord, om delen Begyndelsen, ikke "kopierer sig selv"), og knappen går til delen',
    prøv.length === g.trin.length && prøv.every((x) => x.startsWith('I Begyndelsen') && ord(x) <= 28 && sætninger(x) === 1 && !/sig selv/.test(x))
    && g.seDet[0] === 'begyndelsen' && SKÆRME.some((d) => d.id === 'begyndelsen'), JSON.stringify(prøv));
}

// Kvantefysik PR 3: "Hvor stopper kvanteverdenen?" har ingen egen scene, men en linje pr. trin med knappen til bænken
// ("Større …"). Fortolkningerne står kun under "For nørder" (drejebog-kvantefysik.md, jeres svar 4), og rekorden er januar 2026.
{
  const g = GÅDER.find((x) => x.id === 'kvante');
  const prøv = g?.scene?.prøv ?? [];
  const lag1 = g ? [g.linje, g.slut, g.ven, ...g.trin.flatMap((t) => [t.fortæl, t.spørg, t.svar, t.så, ...(t.gæt?.valg ?? t.måder ?? []).flatMap((v) => [v.tekst, v.efter])])].join(' ') : '';
  tjek('Kvantefysik: kortet "Hvor stopper kvanteverdenen?" går til "Større …" på bænken, har én linje pr. trin, fortolkningerne kun i "For nørder" og rekorden fra januar 2026',
    g?.spørgsmål === 'Hvor stopper kvanteverdenen?' && g.seDet[0] === 'kvante:stor' && SKÆRME.some((d) => d.id === 'kvante')
    && prøv.length === g.trin.length && prøv.every((x) => ord(x) <= 28 && sætninger(x) === 1)
    && ['København', 'Mange verdener', 'Pilotbølgen'].every((f) => g.nørd.includes(f) && !lag1.includes(f))
    && /januar 2026/.test(g.trin[0].så) && /7\.000 atomer/.test(g.trin[0].så) && !/to steder på én gang|ved, at vi kigger/.test(lag1 + g.nørd), JSON.stringify(prøv));
}

// G4b: skinnen
{
  const bang = GÅDER.find((g) => g.id === 'antistof').scene.bang;
  const t = bangTider(bang);
  const ord = bang.map((l) => læsetid(l));
  tjek(`Antistof: linjerne i udslettelsen står længe nok til at blive læst (1 s + 3 ord/s), i alt højst 20 s (${t.færdig.toFixed(1)} s)`,
    t.mødes >= ord[0] - 0.8 && t.korn - t.mødes >= ord[1] && t.ud - t.korn >= ord[2] && t.færdig - t.ud >= ord[3] && t.færdig <= 20, JSON.stringify(t));
}
// Planet 9 (20. november 2026): teksterne, banerne fra JPL og spørgsmålet i Solsystemets overblik
{
  const g = GÅDER.find((x) => x.id === 'planet9');
  const sc = g?.scene ?? {};
  const linjer = [sc.start, sc.samme, sc.efter, sc.flere, sc.flereSvar, sc.rubin];
  const lange = linjer.filter((x) => !x || ord(x) > 28);
  tjek('Planet 9: scenens linjer (højst 28 ord), "Sig det til en ven" er én sætning, stregerne forklares, og planeten har intet "?" (et bud)',
    !lange.length && sætninger(g.ven ?? '') === 1 && sc.ærligt?.includes(STREG_FORKLARING) && !/\?/.test(Object.values(sc.navne ?? {}).join('|')) && /et bud/.test(sc.navne?.planet), JSON.stringify(lange));
  const alt = JSON.stringify(g);
  tjek('Planet 9: begge sider er med (Batygin og Brown 2016, skønnet fra 2025, hvor man har ledt, 2017 OF201, Rubin 2026), navnet forklares, og Pluto er en dværgplanet',
    ['Batygin', '2016', '290', '4-5', 'ledt', '2017 OF201', 'Rubin', '30. juni 2026', 'Planet X', 'OSSOS'].every((x) => alt.includes(x))
    && /dværgplanet/.test(g.trin[0].svar) && g.trin[1].gæt.rigtigt === 1);
  tjek('Planet 9: linjerne før gættet siger ikke, at ingen har set planeten', ![sc.start, sc.samme].some((x) => /ingen|set den/i.test(x)));
  const seks = SMÅKLODER.filter((x) => x[7]);
  const v = (x) => periheliumRetning(x) * Math.PI / 180;
  const mx = Math.atan2(seks.reduce((s, x) => s + Math.sin(v(x)), 0), seks.reduce((s, x) => s + Math.cos(v(x)), 0));
  const afvig = (x) => Math.abs(((v(x) - mx + 3 * Math.PI) % (2 * Math.PI)) - Math.PI) * 180 / Math.PI;
  const of = SMÅKLODER.find((x) => x[0] === '2017 OF201');
  tjek('Planet 9: banerne fra JPL (a > 250 AU, q > 30 AU), de seks fra 2016 er med og peger samme vej (inden for 70°), og 2017 OF201 peger en anden vej (over 90°)',
    SMÅKLODER.length >= 20 && SMÅKLODER.every((x) => x[1] > 250 && x[1] * (1 - x[2]) > 30) && seks.length === 6
    && ['Sedna', 'Alicanto', '2012 VP113', '2010 GB174', '2007 TG422', '2013 RF98'].every((n) => seks.some((x) => x[0] === n))
    && seks.every((x) => afvig(x) < 70) && of && afvig(of) > 90, JSON.stringify({ antal: SMÅKLODER.length, seks: seks.map(afvig).map(Math.round), of: of && Math.round(afvig(of)) }));
  const tomt = OVERBLIK.emner.find((e) => e.titel === 'Hvor tomt er her egentlig?')?.tekst ?? '';
  tjek('Planet 9: spørgsmålet "Er der en planet mere derude?" står i overblikket ("Hvor tomt er her egentlig?") med en knap til gåden',
    /Er der en planet mere derude\?/.test(tomt) && tomt.includes('gaader:planet9') && g.seDet[0] === 'solsystem:yderst:yderst');
}
tjek('G4b: skinnen har de byggede gåder fra det mindste til det største, hver med et kort navn',
  påSkinnen().map((g) => g.id).join() === 'antistof,grundstof119,kvante,begyndelsen,tyngdekraft,liv,planet9,sorthul,moerktstof,moerkenergi,foerbigbang' && påSkinnen().every((g) => g.navn && g.navn.length <= 20));

// Gåde 6 (22. december 2026): grundstof 119. Tallene, forbeholdene og stregerne (docs/fakta-gaader-grundstof119.md)
{
  const g = GÅDER.find((x) => x.id === 'grundstof119');
  const sc = g.scene;
  const alt = JSON.stringify(g);
  tjek('Grundstof 119: ingen tekst siger, at 119 eller 120 er fundet, og "ikke hørt om et atom endnu" har en dato (resultatet fra Dubna i oktober 2026 er ikke læst)',
    !/\b(119|120)\b[^.?!\"\d]{0,30}\b(er|blev) (fundet|lavet|opdaget)/.test(alt) && /ikke hørt om et atom endnu \(22\. december 2026\)/.test(g.trin[2].måder[0].efter) && /Sådan stod det i december 2026/.test(g.dato));
  tjek('Grundstof 119: linjen før svaret i trin 2 siger ikke, at øen ikke er nået (A6), og der står intet tal for, hvor det stopper',
    !/nået|(^|[^a-zæøå])ø(en)?([^a-zæøå]|$)/i.test(sc.kort) && !/stopper ved/.test(alt) && /ingen har nået den/.test(g.trin[1].gæt.valg[1].efter));
  const linjer = [sc.start, sc.forbi, sc.preller, sc.smelter, ...sc.kæde, sc.deler, sc.kort, sc.kortSvar, sc.maskine];
  tjek('Grundstof 119: scenens linjer er korte (højst 28 ord), "Sig det til en ven" er én sætning, og stregerne forklares',
    linjer.every((l) => l && ord(l) <= 28) && sætninger(g.ven) === 1 && sc.ærligt.includes(STREG_FORKLARING), linjer.filter((l) => ord(l) > 28).join(' | '));
}

// Mørk energi (23. december 2026): kurverne og forbeholdene (docs/fakta-gaader-moerk-energi.md)
{
  const g = GÅDER.find((x) => x.id === 'moerkenergi');
  const sc = g.scene;
  const alt = JSON.stringify(g);
  const nær = (a, b, d = 0.01) => Math.abs(a - b) <= d;
  tjek('Mørk energi: afstandene passer med tabellen (i dag 1 og 0,862, om 26 mia. år 4,76, 1,75 og 2,98)',
    nær(målt(I_DAG), 1, 0.002) && nær(kunTyngde(I_DAG), 0.862, 0.002) && nær(målt(40), 4.76) && nær(kunTyngde(40), 1.75) && nær(svagere(40), 2.98) && nær(målt(5), 0.447) && svagere(I_DAG) === målt(I_DAG),
    [målt(I_DAG), kunTyngde(I_DAG), målt(40), kunTyngde(40), svagere(40)].join());
  const f = (T) => fartAf(målt, T);
  tjek('Mørk energi: farten falder før ca. 7,7 mia. år og stiger bagefter, kun tyngdekraft bremser hele tiden, og "svagere" topper',
    f(3) > f(5) && f(5) > f(7.4) && f(8) < f(10) && f(10) < f(I_DAG) && nær(f(I_DAG), 1) && nær(fartAf(kunTyngde, I_DAG), 0.6) && fartAf(kunTyngde, 30) < fartAf(kunTyngde, 14)
    && fartAf(svagere, 25) > fartAf(svagere, 16) && fartAf(svagere, 25) > fartAf(svagere, 40));
  tjek('Mørk energi: sporet er et spor og ikke et fund, 4,2 sigma står kun med, at det faldt til 3,2, og "opdaget" står på trin 2',
    g.trin[1].gæt.valg.every((v) => /et spor/.test(v.efter) && /ikke sikkert nok til at være et fund/.test(v.efter)) && !/4,2/.test(JSON.stringify([g.trin, sc, g.ærligt, g.slut, g.ven]))
    && /faldt 4,2 til 3,2/.test(g.nørd) && g.trin[1].hvorfor === 'opdaget' && !HVORFOR.opdaget.nørd.includes('4,2') && !/har vist, at (den )?mørke? energi/.test(alt));
  const linjer = [sc.start, sc.hvide, sc.hvideSlut, sc.rigtige, sc.iDag, sc.fremtid, sc.tomt, sc.kant, sc.stærk, sc.svagere, sc.desi];
  tjek('Mørk energi: scenens linjer er korte (højst 28 ord), linjerne før svaret siger ikke, at farten stiger (A6), om er højst 240 tegn, og de ærlige forbehold står der',
    linjer.every((l) => l && ord(l) <= 28) && ![sc.start, sc.hvide, sc.hvideSlut, g.om, g.trin[0].fortæl].some((l) => /stiger|hurtigere og hurtigere|skubber/.test(l)) && g.om.length <= 240 && sætninger(g.ven) === 1
    && sc.ærligt.includes(STREG_FORKLARING) && /ikke Universets midte/.test(sc.ærligt) && /regnet ud, ikke målt/.test(sc.ærligt), `${g.om.length}`);
  tjek('Mørk energi: Ordbogen, Hvid dværg og kortet om mørkt stof peger på gåden', LINKS.moerkenergi?.gaa?.[0] === 'gaader:moerkenergi'
    && kilde('hviddvaerg').includes('gaader:moerkenergi') && GÅDER.find((x) => x.id === 'moerktstof').nørd.includes('gaader:moerkenergi'));
}

// Før Big Bang (23. december 2026): tabellen, forbeholdene og de tre bud (docs/fakta-gaader-foer-big-bang.md)
{
  const g = GÅDER.find((x) => x.id === 'foerbigbang');
  const sc = g.scene;
  const alt = JSON.stringify(g);
  const nær = (a, b, d = 0.01) => Math.abs(a / b - 1) <= d;
  tjek('Før Big Bang: tabellen passer (afstanden 1 i dag, 0,15 ved 1 mia. år og 0,00093 ved væggen, ca. 2.930 K ved 380.000 år), og stoppene går baglæns',
    afstand(tidVed(0)) === 1 && nær(afstand(1e9), 0.15) && nær(afstand(tidVed(VÆG)), 0.00093) && nær(temperatur(380e3), 2930) && nær(temperatur(13.8e9), 2.725) && nær(temperatur(3e6), 820)
    && nær(tidVed(SEKUNDET) * 31557600, 1) && STOP.length === KANT + 1 && STOP.every((x, i) => i === 0 || x.tid < STOP[i - 1].tid) && sc.stop.length === STOP.length && sc.navne.stop.length === STOP.length,
    [afstand(1e9), temperatur(380e3), tidVed(SEKUNDET)].join());
  const forbudt = [/fra et punkt/i, /ét punkt|et enkelt punkt/i, /2032/, /lyset fra Big Bang/i, /se tilbage til Big Bang/i];
  tjek('Før Big Bang: ingen tekst siger, at Universet begyndte i et punkt, at noget er bevist, eller at LiteBIRD kommer i 2032',
    !forbudt.some((r) => r.test(alt)) && /Var Universet et punkt\?<\/b> Det ved ingen/.test(g.nørd) && (alt.match(/bevist/g) ?? []).length === 1 && /ikke bevist/.test(alt) && /efter planen[^.]*2036/.test(g.trin[2].måder[1].efter),
    forbudt.filter((r) => r.test(alt)).join());
  tjek('Før Big Bang: linjerne før gættet i trin 2 siger ikke, om tiden begyndte (A6), og svaret siger, at det ikke er målt',
    ![...sc.stop.slice(0, 7), sc.videre, sc.gætFørst, sc.rundt, g.om, ...Object.values(g.trin[0])].some((l) => /tiden begynd|ingen ved, hvad|intet før|\bbud\b/i.test(l)) && g.trin[1].gæt.rigtigt === 1 && g.trin[1].gæt.valg.every((v) => /men ikke, om tiden begyndte dér/.test(v.efter)));
  const linjer = [...sc.stop, sc.rundt, sc.videre, sc.gætFørst, ...sc.bud, sc.ingen, sc.alle, sc.støv, sc.udenStøv];
  tjek('Før Big Bang: scenens linjer er korte (højst 28 ord), om er højst 240 tegn, buddene er lige lange (5 ord fra hinanden), og de ærlige forbehold står der',
    linjer.every((l) => l && ord(l) <= 28) && g.om.length <= 240 && sætninger(g.ven) === 1 && Math.max(...sc.bud.map(ord)) - Math.min(...sc.bud.map(ord)) <= 5
    && sc.ærligt.includes(STREG_FORKLARING) && /ikke en mur/.test(sc.ærligt) && /ikke de eneste/.test(g.ærligt) && g.trin[2].hvorfor === 'opdaget', sc.bud.map(ord).join());
  tjek('Før Big Bang: Kosmos og Sort hul peger på gåden, og Kosmos siger ikke, at rummet begyndte at udvide sig i det første trin',
    kilde('bigbang').includes('gaader:foerbigbang') && !kilde('bigbang').includes('Så begyndte rummet') && GÅDER.find((x) => x.id === 'sorthul').nørd.includes('gaader:foerbigbang'));
}

// Tyngdekraften i det allermindste (23. december 2026): tallene, faldet og forbeholdene (docs/fakta-gaader-tyngdekraft.md)
{
  const g = GÅDER.find((x) => x.id === 'tyngdekraft');
  const sc = g.scene;
  const fald = faldSammen();
  const letteste = Math.min(...TRÆKKER.filter((x) => x.målt).map((x) => x.mg));
  tjek('Tyngdekraften: tingene på bordet er én klump efter 6-7 timer (som linjen siger), intet mødes før 4 timer, og alle er tungere end det letteste, nogen har målt på',
    fald.færdig > 6 && fald.færdig < 7 && fald.møder.length === BORD.length - 1 && fald.møder[0].time > 4 && BORD.every((x) => x.gram * 1000 > letteste) && /seks-syv timer/.test(sc.klump),
    JSON.stringify([fald.færdig, fald.møder[0].time]));
  // Tyngdepunktet står stille: Ingen skubber udefra
  const midt = (n) => [0, 1, 2].map((c) => BORD.reduce((s, x, i) => s + x.gram * fald.plads[n][i * 3 + c], 0) / BORD.reduce((s, x) => s + x.gram, 0));
  tjek('Tyngdekraften: tyngdepunktet flytter sig ikke, mens tingene falder sammen',
    midt(0).every((x, c) => Math.abs(x - midt(fald.minutter)[c]) < 0.02), JSON.stringify([midt(0), midt(fald.minutter)]));
  const sand = TRÆKKER.find((x) => x.id === 'sand');
  tjek('Tyngdekraften: et fint sandkorn er 50-200 gange lettere end rekorden på 7,6 mg, og kun det målte har et årstal',
    letteste === 7.6 && letteste / sand.mg > 50 && letteste / sand.mg < 200 && !sand.målt && TRÆKKER.every((x) => x.målt === Number.isInteger(x.år)));
  tjek('Tyngdekraften: magneten vinder kun tæt på (over 1 cm trækker Jorden hårdest)', magnetTræk(0.8) > 1 && magnetTræk(1.2) < 1 && magnetTræk(4) < 0.05);
  // Atomerne i sandkornet: hvert silicium har præcis fire oxygen ca. 1,61 Å væk (kvarts)
  const celle = kvartsCelle();
  const naboer = celle.filter((a) => a[0]).map((a) => celle.filter((b) => !b[0]).flatMap((b) => [-1, 0, 1].flatMap((i) => [-1, 0, 1].flatMap((j) => [-1, 0, 1].map((k) => Math.hypot(...kvartsPlads(b, i, j, k).map((v, n) => v - a[n + 1]))))).filter((x) => x < 2)));
  tjek('Tyngdekraften: atomerne i sandkornet sidder som i kvarts (3 silicium og 6 oxygen i cellen, fire naboer på 1,61 Å)',
    celle.length === 9 && naboer.length === 3 && naboer.every((n) => n.length === 4 && n.every((x) => Math.abs(x - 1.61) < 0.02)), JSON.stringify(naboer));
  const linjer = Object.values(sc).filter((x) => typeof x === 'string' && x !== sc.ærligt);
  tjek('Tyngdekraften: linjen før gættet siger intet om, hvad der er målt, og diamanterne har intet årstal', !/mål|gæt|regn/i.test(sc.korn) && !/20\d\d/.test(sc.diamanter) && /ikke bygget/.test(sc.diamanter) && /350 timer/.test(sc.ærligt));
  const alt = JSON.stringify(g);
  tjek('Tyngdekraften: korte linjer, og ingen tekst kalder 2 mm det mindste, siger "to steder på én gang" eller "bevist", eller giver diamanterne et årstal',
    linjer.every((l) => ord(l) <= 28) && g.om.length <= 240 && sætninger(g.ven) === 1 && !/mindre end en guldkugle|to steder på én gang|bevist/i.test(alt)
    && !/20\d\d/.test(g.trin[2].måder[1].efter) && /ikke bygget/.test(g.trin[2].måder[1].efter) && /7,6 milligram/.test(g.trin[1].så) && sc.ærligt.includes(STREG_FORKLARING) && /kredse om hinanden/.test(sc.ærligt));
  tjek('Tyngdekraften: Rumtid, Kvanteverdenen og Sort hul peger på gåden',
    kilde('rumtid').includes('gaader:tyngdekraft') && ['kvante', 'sorthul'].every((id) => GÅDER.find((x) => x.id === id).nørd.includes('gaader:tyngdekraft')));
}

// E20: ord for skalaen, linjen første gang og den første gåde
{
  const ordene = påSkinnen().map((g) => skalaOrd(g.størrelse));
  tjek('E20: hver gåde på skinnen har et ord for skalaen (Antistof "mindre end et atom", Mørkt stof "galakser")',
    ordene.every(Boolean) && ordene[0] === 'mindre end et atom' && ordene[påSkinnen().findIndex((g) => g.id === 'moerktstof')] === 'galakser' && ordene.at(-1) === 'hele universet' && skalaOrd(-8) === 'molekyler' && skalaOrd(7) === 'planeter', JSON.stringify(ordene));
  tjek('E20: linjen første gang tæller gåderne på skinnen ("den første af elleve gåder"), og man starter ved Antistof',
    førsteLinje(påSkinnen().length) === 'Videnskaben er ikke færdig. Det her er den første af elleve gåder.' && FØRSTE_GÅDE === 'antistof' && påSkinnen().some((g) => g.id === FØRSTE_GÅDE));
}

// ---------- I browseren ----------
const b = await chromium.launch({ args: ARGS });
const fejl = [];
const nySide = async (opsætning, hash) => {
  const ctx = await b.newContext(opsætning);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') fejl.push('error: ' + m.text()); });
  await page.goto(`${ADRESSE}/?test${hash}`);
  await page.waitForFunction(() => window.atomlabTest, null, { timeout: 20000 });
  return { page, ctx };
};
// (polling: 100, for standarden tjekker kun, når siden tegner et billede, og under belastning kan der gå sekunder imellem)
const vent = (page, f, a, ms = 8000) => page.waitForFunction(f, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
const påSkinne = () => document.querySelector('#gaader:not(.skjult)') && window.atomlabTest?.gaader?.skinne()?.vist();

{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '#gaader');
  const T = (f, a) => page.evaluate(f, a);
  await vent(page, påSkinne, null, 15000);
  const K = () => T(() => {
    const s = atomlabTest.gaader.skinne();
    const l = document.getElementById('gaaderFørste');
    return { fokus: s.fokus(), første: s.første(), tændte: s.tændte().length, ringe: s.ringe(), flyver: s.flyver(), zoom: s.zoom(), linje: l.hidden ? '' : l.textContent,
      pile: !document.querySelector('[data-skinne="1"]').hidden, skala: document.getElementById('gaaderFokusSkala').textContent,
      pileTekst: [...document.querySelectorAll('[data-skinne]')].map((p) => `${p.textContent}|${p.getAttribute('aria-label')}`).join(), spm: document.getElementById('gaaderFokusSpm').textContent, kort: atomlabTest.gaader.vist()?.id ?? null };
  });
  const først = await K();
  tjek('G4b første gang: kun Antistof er tændt, tæt foran, med linjen "Videnskaben er ikke færdig" og uden pilene',
    først.første && først.tændte === 1 && først.fokus === 'antistof' && først.zoom === 1 && først.linje.endsWith('den første af elleve gåder.') && !først.pile && først.spm === 'Hvor blev antistoffet af?', JSON.stringify(først));
  tjek('E20: pilene er rene pile med et navn til skærmlæseren, og knappen viser skalaen ("mindre end et atom")',
    først.pileTekst === '‹|Mindre gåde,›|Større gåde' && først.skala === 'mindre end et atom', JSON.stringify(først));
  await page.click('#gaaderInd');
  const flyver = await K();
  const ind = await vent(page, () => atomlabTest.gaader.vist()?.id === 'antistof');
  tjek('G4b: "Flyv ind" flyver ind i lyset og åbner kortet bagefter', flyver.flyver && !flyver.kort && ind, JSON.stringify(flyver));
  await page.keyboard.press('Escape');
  const ud = await K();
  const tændt = await vent(page, (n) => atomlabTest.gaader.skinne().tændte().length === n && !atomlabTest.gaader.skinne().flyver(), påSkinnen().length);
  tjek('G4b: Esc går fra kortet til skinnen, kameraet trækker sig ud, og lysene tændes ("Der er flere.")',
    !ud.kort && ud.flyver && ud.tændte === 1 && ud.linje === 'Der er flere.' && tændt && await T(() => localStorage.getItem('atomlabGaaderSkinne') === '1'), JSON.stringify(ud));
  // Et tryk på "Flyv ind" (og Enter på knappen), mens kameraet flyver ud af et kort, går ikke tabt (23. december 2026)
  const husker = [];
  await page.click('#gaaderInd');
  for (const måde of ['tryk', 'Enter']) {
    await vent(page, () => atomlabTest.gaader.vist()?.id === 'antistof');
    await page.keyboard.press('Escape');
    husker.push(await page.evaluate((tryk) => {
      const flyver = atomlabTest.gaader.skinne().flyver() && !atomlabTest.gaader.vist(), knap = document.getElementById('gaaderInd');
      if (tryk) knap.click(); else knap.focus();
      return flyver;
    }, måde === 'tryk'));
    if (måde === 'Enter') await page.keyboard.press('Enter');
    husker.push(await vent(page, () => atomlabTest.gaader.vist()?.id === 'antistof'));
  }
  tjek('"Flyv ind" på vej ud af et kort bliver husket (tryk og Enter), og kameraet flyver ind bagefter', husker.length === 4 && husker.every(Boolean), JSON.stringify(husker));
  await page.keyboard.press('Escape');
  await vent(page, (n) => atomlabTest.gaader.skinne().tændte().length === n && !atomlabTest.gaader.skinne().flyver(), påSkinnen().length);
  // Piletasten og knappen "større ›" flytter fokus op ad stien
  await page.keyboard.press('ArrowRight');
  await page.click('[data-skinne="1"]');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight'); // fem skridt: Grundstof 119, Kvanteverdenen, Livets begyndelse og Tyngdekraften står før Liv andre steder
  const flyttet = await K();
  tjek('G4b: piletasten og "større ›" flytter til den næste større gåde, og linjen "Der er flere." går væk', flyttet.fokus === 'liv' && flyttet.spm === 'Er der liv andre steder?' && flyttet.linje === '', JSON.stringify(flyttet));
  // Et tryk på lyset ved siden af glider derhen, og et træk mod venstre går mod de større
  // (pladserne findes i listen, så en ny gåde ikke vælter tjekkene)
  const plads = (id) => påSkinnen().findIndex((g) => g.id === id);
  const fremme = (id) => vent(page, (n) => Math.abs(atomlabTest.gaader.skinne().pos() - n) < 0.02, plads(id));
  await fremme('liv');
  // Navnene er HTML-tekst (skarp), naboernes navne kan ses, og navnet på gåden i fokus bliver stående (20. november 2026),
  // og kun det er markeret som fokus. Fjerne navne (mere end ca. 2 pladser væk) er tonet ud.
  const nv = await page.evaluate(() => atomlabTest.gaader.skinne().navne());
  const navn = (t) => nv.find((n) => n.tekst.startsWith(t));
  tjek('skarpere: navnene på skinnen er HTML-tekst på mindst 14 px, naboernes navne ses, og gåden i fokus har sit navn stående',
    nv.length === påSkinnen().length && nv.every((n) => n.html && n.px >= 14) && [-1, 1].every((d) => navn(påSkinnen()[plads('liv') + d].navn)?.synlig)
    && navn('Liv andre steder')?.synlig && navn('Liv andre steder')?.fokus && nv.filter((n) => n.fokus).length === 1, JSON.stringify(nv));
  tjek('navnene: kun navne tæt på fokus ses (ingen fjerne navne oven i naboernes lys)', nv.filter((n) => n.synlig).length <= 5, JSON.stringify(nv.filter((n) => n.synlig).map((n) => n.tekst)));
  // I enderne står kun gåderne (ingen "Flere gåder er på vej", 23. december 2026), pilen ud ad stien er grå, og
  // piletasten stopper dér
  const ender = [];
  for (const [tast, id] of [['ArrowLeft', påSkinnen()[0].id], ['ArrowRight', påSkinnen().at(-1).id]]) {
    for (let i = 0; i < påSkinnen().length + 2; i++) await page.keyboard.press(tast);
    await fremme(id);
    ender.push(await page.evaluate(([tast, id]) => atomlabTest.gaader.skinne().fokus() === id && document.querySelector(`[data-skinne="${tast === 'ArrowLeft' ? -1 : 1}"]`).disabled
      && !/på vej/.test(document.querySelector('.gaader-navne').textContent), [tast, id]));
  }
  tjek('skinnens ender: den første og den sidste gåde er det yderste, pilen er grå, og intet lover flere gåder', ender.every(Boolean), JSON.stringify(ender));
  while ((await K()).fokus !== 'liv') await page.keyboard.press('ArrowLeft');
  await fremme('liv');
  // Et tryk på naboen (Planet 9) glider derhen. Så står Sort hul ved siden af, og dens lampe tegnes af linsen fra Kosmos
  // (lysbøjningen), i et lille lag efter lampens størrelse
  const nabo = await T(() => atomlabTest.gaader.skinne().skærm('planet9'));
  await page.mouse.click(nabo.x, nabo.y);
  const trykket = (await K()).fokus;
  await fremme('planet9');
  const hul = await vent(page, () => (atomlabTest.gaader.skinne().lampe('sorthul')?.tegnet ?? 0) > 0, null, 10000) && await page.evaluate(() => atomlabTest.gaader.skinne().lampe('sorthul'));
  tjek('skarpere: lampen for det sorte hul bruger linsen fra Kosmos og et lag på højst 512 px', hul?.linse && hul.tegnet > 0 && hul.størrelse >= 96 && hul.størrelse <= 512, JSON.stringify(hul));
  // Skarp på touch (22. november 2026): A56 med 120 billeder/s bliver skarp, en tablet på 70 af 90 ikke, og falder den
  // bagefter, går den tilbage og bliver dér. Under 40 billeder/s står billedet stille som før.
  const skift = await page.evaluate(async () => {
    const { linseSkift: f } = await import('/js/gaader/lys.js');
    const fri = { skarp: false, låst: false };
    return [f(fri, 115, 120), f(fri, 70, 90), f({ skarp: true, låst: false }, 80, 120), f({ skarp: false, låst: true }, 118, 120), f(fri, 30, 60), f({ skarp: true, låst: false }, 100, 120)].join();
  });
  tjek('pc: hullet bruger pc-shaderen og gemmer intet om skarp på touch', hul?.pc === true && hul.skarp === false && await page.evaluate(() => localStorage.getItem('atomlabLinseSkarp')) === null, JSON.stringify(hul));
  tjek('skarp på touch: op ved 90 % af loftet, tilbage under 75 % og låst bagefter, stillbillede under 40', skift === 'skarp,,tilbage,,frys,', skift);
  await page.mouse.move(700, 300);
  await page.mouse.down();
  for (let i = 1; i <= 8; i++) await page.mouse.move(700 - i * 50, 300);
  await page.mouse.up();
  const trukket = (await K()).fokus;
  tjek('G4b: et tryk på en nabo glider derhen, og et træk mod venstre går til en større gåde', trykket === 'planet9' && ['sorthul', 'moerktstof'].includes(trukket), JSON.stringify({ trykket, trukket }));

  // Et kort fra start til slut: gæt, svar, Næste
  await T(() => atomlabTest.gaader.visGåde('sorthul'));
  const før = await T(() => ({ spm: document.querySelector('.gaade-spørgsmål')?.textContent, gæt: document.querySelectorAll('#gaadeTrin .fl-gæt').length, næste: document.querySelector('#gaadeTrin .fl-næste')?.textContent, nørd: !!document.querySelector('.gaade-lag details[data-lag="gaade-nørd"]'), om: document.querySelector('#gaadeTrin .gaade-om')?.textContent ?? '' }));
  tjek('kortet åbner på trin 1, der fortæller (ingen gæt), med "Næste ›" fra start og "Vil du vide mere?"', før.spm === 'Hvad er der inde i et sort hul?' && før.gæt === 0 && før.næste === 'Næste ›' && før.nørd, JSON.stringify(før));
  // Indledningen (jeres pc-prøve 4. december 2026): Alle byggede kort siger først, hvad emnet er, og den står i trin 1, til man har gættet
  const udenOm = GÅDER.filter((g) => bygget(g) && !(g.om && g.om.length <= 240)).map((g) => g.id);
  tjek('alle byggede gådekort har en indledning (om, højst 240 tegn), og den står i trin 1, før svaret vises', !udenOm.length && før.om === GÅDER[0].om, JSON.stringify({ udenOm, om: før.om }));
  const trinNu = () => T(() => ({ ...atomlabTest.gaader.vist(), efter: document.querySelector('.gaade-efter')?.textContent ?? '', så: document.querySelector('#gaadeTrin .fl-så')?.textContent ?? '',
    spørg: document.querySelector('.gaade-spørg')?.textContent ?? '', næste: document.querySelector('#gaadeTrin .fl-næste')?.textContent, gæt: [...document.querySelectorAll('#gaadeTrin .fl-gæt')].map((k) => [k.disabled, k.classList.contains('valgt')].join()).join('|'),
    trykket: [...document.querySelectorAll('.gaade-måde')].map((k) => k.getAttribute('aria-pressed')).join() }));
  await page.click('#gaadeTrin .fl-næste');
  const [k1, k2, k3] = GÅDER[0].trin;
  const svar1 = await trinNu();
  tjek('trin 1: første tryk på "Næste ›" viser svaret og Så, og indledningen og "Tryk Næste ›" går væk', svar1.trin === 0 && svar1.valgt === -1 && svar1.efter === k1.svar && svar1.så === k1.så && svar1.spørg === k1.fortæl
    && !(await T(() => document.querySelector('#gaadeTrin .gaade-om'))), JSON.stringify(svar1));
  await page.click('#gaadeTrin .fl-næste');
  const gæt2 = await trinNu();
  await page.click('#gaadeTrin .fl-næste');
  const svar2 = await trinNu();
  tjek('trin 2 uden at gætte: "Næste ›" viser det rigtige svar ("Svaret er »Gæt«") uden at gå videre, og knapperne låses', gæt2.trin === 1 && gæt2.gæt === 'false,false|false,false' && !gæt2.så && svar2.trin === 1
    && svar2.efter === svarUdenGæt(k2.gæt) && svar2.efter.startsWith('Svaret er »Gæt«. ') && svar2.så === k2.så && svar2.gæt === 'true,false|true,true', JSON.stringify({ gæt2, svar2 }));
  await page.click('#gaadeTrin .fl-tilbage');
  await page.click('#gaadeTrin .fl-næste');
  await page.click('#gaadeTrin .fl-næste');
  await page.click('#gaadeTrin .fl-gæt[data-gaet="0"]');
  const gættet = await trinNu();
  tjek('trin 2: et gæt viser sit eget svar og Så, og knapperne låses', gættet.trin === 1 && gættet.efter === k2.gæt.valg[0].efter && gættet.så === k2.så && gættet.gæt === 'true,true|true,false', JSON.stringify(gættet));
  await page.click('#gaadeTrin .fl-næste');
  const måder = [await trinNu()];
  for (const i of [0, 1, 2, 0]) { await page.click(`#gaadeTrin [data-maade="${i}"]`); måder.push(await trinNu()); }
  tjek('trin 3: man kan trykke på måderne én efter én (også igen), hver viser sin tekst, og Så venter på "Næste ›"', måder[0].spørg === `${k3.spørg} ${MÅDER_LINJE}` && !måder[0].efter
    && [0, 1, 2, 0].every((i, n) => { const m = måder[n + 1]; return m.trin === 2 && m.efter === k3.måder[i].efter && !m.så && m.næste === 'Næste ›' && m.trykket === [0, 1, 2].map((j) => j === i).join(); }), JSON.stringify(måder));
  await page.click('#gaadeTrin .fl-næste');
  const svar3 = await trinNu();
  tjek('trin 3: "Næste ›" viser Så, og knappen hedder så "Færdig ›"', svar3.trin === 2 && svar3.så === k3.så && !svar3.efter && svar3.næste === 'Færdig ›', JSON.stringify(svar3));
  const ord2 = await T(() => [...document.querySelectorAll('#gaadeTrin .fagord')].map((k) => k.dataset.ord));
  await page.click('#gaadeTrin .fl-næste');
  const slut = await T(() => ({ tekst: document.querySelector('#gaadeTrin .fl-så')?.textContent, seDet: document.querySelector('#gaadeTrin [data-gaa]')?.dataset.gaa, færdige: atomlabTest.gaader.færdige() }));
  tjek('"Det så du" med kernen og "Se det selv", og kortet huskes som færdigt', slut.tekst === GÅDER[0].slut && slut.seDet === 'kosmos:sorthul' && slut.færdige.includes('sorthul'), JSON.stringify(slut));
  tjek(`trin 3 markerer ikke andre fagord end kortets (${ord2.join() || 'ingen'})`, ord2.every((o) => GÅDER[0].ord.includes(o)));
  await page.click('#gaadeTrin [data-alle]');
  await vent(page, () => !atomlabTest.gaader.skinne().flyver());
  const ring = await K();
  tjek('"Alle gåder" lander ved samme gåde på skinnen, og den har en ring (✓)', ring.fokus === 'sorthul' && ring.ringe.includes('sorthul') && ring.linje === '', JSON.stringify(ring));
  await page.reload();
  await vent(page, påSkinne, null, 15000);
  const igen = await K();
  tjek('✓ huskes, når siden genindlæses, og første gang er forbi', igen.ringe.includes('sorthul') && !igen.første && igen.tændte === påSkinnen().length, JSON.stringify(igen));

  // "Næste gåde ›" flyver ud, glider et skridt og ind i den næste større gåde
  await T(() => { const g = atomlabTest.gaader; g.visGåde('sorthul'); for (let i = 0; i < 6; i++) g.næste(); });
  await page.click('#gaadeTrin [data-naeste-gaade]');
  // (Turen ud, et skridt og ind tager ca. 3,9 s spiltid, mindst ca. 80 billeder, fordi dt højst er 0,05 s. Testbrowseren
  // tegner 2-4 billeder i sekundet, og under belastning kan et billede tage over et halvt sekund: grænsen er 60 s.)
  const næste = await vent(page, () => atomlabTest.gaader.vist()?.id === 'moerktstof', null, 60000);
  tjek('"Næste gåde ›" flyver ud og ind i den næste større gåde (mørkt stof)', næste,
    næste ? '' : JSON.stringify(await T(() => { const s = atomlabTest.gaader.skinne(); return { vist: atomlabTest.gaader.vist(), fokus: s?.fokus(), pos: s?.pos(), zoom: s?.zoom(), flyver: s?.flyver() }; })));

  // "Se det selv" åbner Sort hul i Kosmos, og knappen i teksten dér åbner kortet igen
  await T(() => atomlabTest.gaader.visGåde('sorthul'));
  for (let i = 0; i < 6; i++) await page.click('#gaadeTrin .fl-næste');
  await page.click('#gaadeTrin [data-gaa="kosmos:sorthul"]');
  tjek('"Se det selv" åbner Sort hul i Kosmos', await vent(page, () => location.hash === '#kosmos' && atomlabTest.kosmos?.valgt() === 'sorthul', null, 20000));
  await T(() => document.querySelector('#kosmos [data-gaa="gaader:sorthul"]')?.click());
  tjek('knappen ved astronauten i Sort hul åbner gåden', await vent(page, () => location.hash === '#gaader' && atomlabTest.gaader.vist()?.id === 'sorthul' && atomlabTest.gaader.vist()?.trin === 0));
  // Efter "Se det selv" og tilbage til Gåderne står man ved samme gåde på skinnen
  for (let i = 0; i < 6; i++) await page.click('#gaadeTrin .fl-næste');
  await page.click('#gaadeTrin [data-gaa="kosmos:sorthul"]');
  await vent(page, () => location.hash === '#kosmos', null, 20000);
  await page.evaluate(() => { location.hash = '#gaader'; });
  tjek('efter "Se det selv" lander man ved samme gåde på skinnen', await vent(page, () => window.atomlabTest.gaader.skinne()?.vist() && atomlabTest.gaader.skinne().fokus() === 'sorthul', null, 15000));
  await ctx.close();
}

// Livets begyndelse: "Prøv det selv" åbner Begyndelsen i Liv (L5), og knappen ved Ribosomet i Liv går tilbage til gåden
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '#gaader');
  const T = (f, a) => page.evaluate(f, a);
  await vent(page, påSkinne, null, 15000);
  await T(() => atomlabTest.gaader.visGåde('begyndelsen'));
  // G4e: linjen og knappen nederst i billedet kommer først efter gættet, og ikke i "Det så du" (der står "Prøv det selv" i panelet)
  const bund = () => T(() => ({ linje: document.getElementById('gaadeLinje').hidden ? '' : document.getElementById('gaadeLinje').textContent,
    knap: document.querySelector('#gaadeSceneKnapper [data-gaa]')?.dataset.gaa ?? null, prøv: atomlabTest.gaader.scene().scene()?.prøv ?? null }));
  await vent(page, () => atomlabTest.gaader.scene()?.klar(), null, 15000);
  const trinene = [];
  let fortæller = null;
  for (let i = 0; i < 3; i++) {
    const før = await bund();
    await page.click('#gaadeTrin .fl-næste');
    trinene.push([før, await bund()]);
    // Fortælleren (4. december 2026): linjen ser ud som underteksterne (16 px, blå kant) og lyser op, når den skifter
    if (i === 0) fortæller = await T(() => { const el = document.getElementById('gaadeLinje'); const st = getComputedStyle(el); const p = document.createElement('i'); p.style.color = 'var(--accent)'; document.body.append(p); const blå = getComputedStyle(p).color; p.remove(); return { str: st.fontSize, blå: st.borderLeftColor === blå, ny: el.classList.contains('ny') }; });
    await page.click('#gaadeTrin .fl-næste');
  }
  const slut = await bund();
  const prøv = GÅDER.find((x) => x.id === 'begyndelsen').scene.prøv;
  tjek('G4e: før svaret ingen linje og ingen knap i billedet, efter svaret (også uden at gætte) trinets linje og knappen til Begyndelsen',
    trinene.every(([før, efter], i) => !før.linje && !før.knap && efter.linje === prøv[i] && efter.prøv === prøv[i] && efter.knap === 'begyndelsen'), JSON.stringify(trinene));
  tjek('G4e: i "Det så du" står knappen kun i panelet ("Prøv det selv"), ikke også i billedet', !slut.linje && !slut.knap, JSON.stringify(slut));
  tjek('fortælleren i Gåderne: linjen har 16 px og blå kant og lyser op, når den skifter', fortæller?.str === '16px' && fortæller.blå && fortæller.ny, JSON.stringify(fortæller));
  await page.click('#gaadeTrin [data-gaa="begyndelsen"]');
  tjek('"Prøv det selv" åbner Begyndelsen', await vent(page, () => location.hash === '#begyndelsen' && atomlabTest.aktiv() === 'begyndelsen', null, 20000));
  // Liv med "Se genet blive læst" (som fra en knap data-gaa="liv:protein")
  await T(() => { const k = document.createElement('button'); k.dataset.gaa = 'liv:protein'; document.body.append(k); k.click(); k.remove(); });
  await vent(page, () => location.hash === '#liv' && atomlabTest.liv?.protein().tilstand === 'genet', null, 20000);
  let trin = '';
  for (let i = 0; i < 40 && trin !== 'oversæt'; i++) trin = await T(() => { atomlabTest.liv.proteinSpol(2); return atomlabTest.liv.protein().trin; });
  await vent(page, () => !document.getElementById('livGaade').hidden);
  await T(() => document.querySelector('#livGaade [data-gaa]').click());
  tjek(`knappen ved Ribosomet åbner gåden om livets begyndelse (trin ${trin})`, await vent(page, () => location.hash === '#gaader' && atomlabTest.gaader.vist()?.id === 'begyndelsen'));
  // G4e: knappen i billedet åbner også Begyndelsen
  await vent(page, () => atomlabTest.gaader.scene()?.klar(), null, 15000);
  await page.click('#gaadeTrin .fl-næste');
  await page.click('#gaadeSceneKnapper [data-gaa="begyndelsen"]');
  tjek('G4e: knappen i billedet åbner Begyndelsen i Liv', await vent(page, () => location.hash === '#begyndelsen' && atomlabTest.aktiv() === 'begyndelsen', null, 20000));
  await ctx.close();
}

// Mørkt stof: knappen "Hvornår er noget opdaget?" kommer under Så i trin 2 og åbner "Hvorfor?"-kortet, og "Se det selv" åbner Rumtid
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '#gaader');
  const T = (f, a) => page.evaluate(f, a);
  await vent(page, påSkinne, null, 15000);
  await T(() => atomlabTest.gaader.visGåde('moerktstof'));
  await page.click('#gaadeTrin .fl-næste');
  const trin1 = await T(() => [...document.querySelectorAll('#gaadeTrin button.hvorfor')].map((k) => k.dataset.hvorfor).join());
  await page.click('#gaadeTrin .fl-næste');
  const før = await T(() => !!document.querySelector('#gaadeTrin button.hvorfor'));
  await page.click('#gaadeTrin .fl-gæt[data-gaet="1"]');
  await page.click('#gaadeTrin button.hvorfor[data-hvorfor="opdaget"]');
  const kortet = await vent(page, () => !document.getElementById('hvorforKort')?.classList.contains('skjult') && document.querySelector('#hvorforKort .hk-titel').textContent === 'Hvornår er noget opdaget?');
  tjek('mørkt stof: trin 1 har kortet om mørkt stof, mørk energi og antistof, og "Hvornår er noget opdaget?" står først efter gættet i trin 2 og åbner "Hvorfor?"-kortet', trin1 === 'moerktAnti' && !før && kortet, JSON.stringify({ trin1, før, kortet }));
  await page.keyboard.press('Escape');
  for (let i = 0; i < 3; i++) await page.click('#gaadeTrin .fl-næste');
  await page.click('#gaadeTrin [data-gaa="kosmos:rumtid"]');
  tjek('"Se det selv" åbner Rumtid i Kosmos', await vent(page, () => location.hash === '#kosmos' && atomlabTest.kosmos?.valgt() === 'rumtid', null, 20000));
  await ctx.close();
}

// Ordbogen åbner gåden, før Gåderne er hentet (som den første skærm efter Ordbogen)
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '#ordbog');
  await vent(page, () => document.querySelector('#ordbog:not(.skjult) #ord-singularitet'));
  const hentetFør = await page.evaluate(() => atomlabTest.hentet('gaader'));
  await page.click('#ord-singularitet [data-gaa]');
  tjek('Ordbogens "singularitet" henter Gåderne og åbner kortet Sort hul', !hentetFør && await vent(page, () => atomlabTest.gaader?.vist()?.id === 'sorthul'));
  await ctx.close();
}

// G4a: Antistof i 3D på pc: panelet til højre, par, lys, "Lav kun stof", den store udslettelse, søjlerne og redskaberne
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '#gaader');
  const T = (f, a) => page.evaluate(f, a);
  await vent(page, påSkinne, null, 15000);
  await T(() => atomlabTest.gaader.visGåde('antistof'));
  const klar = await vent(page, () => atomlabTest.gaader.scene()?.klar(), null, 15000);
  const lay = await T(() => {
    const v = document.getElementById('gaaderVindue').getBoundingClientRect();
    const p = document.getElementById('gaaderPanel').getBoundingClientRect();
    return { påKort: document.getElementById('gaader').classList.contains('paa-kort'), vB: v.width, panelHøjre: p.left >= v.right - 1, pB: p.width };
  });
  tjek('G4a pc: kortet har en scene, og panelet (ca. 380 px) står til højre for den', klar && lay.påKort && lay.panelHøjre && Math.abs(lay.pB - 380) < 4 && lay.vB > 700, JSON.stringify(lay));
  const S = () => T(() => atomlabTest.gaader.scene().scene());
  await vent(page, () => atomlabTest.gaader.scene().stille()); // ellers kan partiklerne flytte sig på skærmen under trækket
  await T(() => { const s = atomlabTest.gaader.scene(); s.tryk(-3, 0); s.spol(1.5); });
  const par = await S();
  // Træk stoffet hen på antistoffet med musen
  const [a, c] = par.skærm;
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  for (let i = 1; i <= 8; i++) await page.mouse.move(a.x + (c.x - a.x) * i / 8, a.y + (c.y - a.y) * i / 8);
  await page.mouse.up();
  const lys = await S();
  await page.click('#gaadeSceneKnapper [data-id="kunStof"]');
  await T(() => atomlabTest.gaader.scene().spol(1));
  const kun = await S();
  tjek('G4a: et tryk giver et par (én stof, én antistof), trukket sammen bliver de til lys, og "Lav kun stof" giver også et par',
    par.levende === 2 && par.stof === 1 && lys.levende === 0 && lys.skridt === 2 && kun.levende === 2 && kun.stof === 1 && kun.skridt === 3,
    JSON.stringify({ par, lys, kun }));
  await page.click('#gaadeTrin .fl-næste');
  const bang = await S();
  // Et tryk under udslettelsen springer til næste linje (den kommer først efter ca. 4 s)
  await T(() => atomlabTest.gaader.scene().tryk(0, 0));
  await T(() => atomlabTest.gaader.scene().spol(0.1));
  const sprang = await S();
  tjek('Antistof: et tryk under udslettelsen springer frem til næste linje', sprang.tilstand === 'bang' && sprang.t > 3.5, JSON.stringify({ t: sprang.t }));
  await T(() => atomlabTest.gaader.scene().spol(18));
  const rest = await S();
  tjek('G4a: gættet starter den store udslettelse, og den ender i resten med "Se det igen"', bang.tilstand === 'bang' && rest.tilstand === 'rest'
    && await T(() => !!document.querySelector('#gaadeSceneKnapper [data-id="igen"]')), JSON.stringify({ bang: bang.tilstand, rest: rest.tilstand }));
  await page.click('#gaadeTrin .fl-næste');
  const førStempel = await S();
  await page.click('#gaadeTrin .fl-gæt[data-gaet="1"]'); // "Gæt" er forkert, men stemplet viser sandheden: MÅLT
  await T(() => atomlabTest.gaader.scene().spol(3));
  const søjler = (await S()).søjler;
  tjek('G4a trin 2: stemplet lander først efter gættet, og så vokser den stiplede søjle op', førStempel.søjler && !førStempel.søjler.stempel && !førStempel.søjler.stor && søjler.stempel && søjler.stor, JSON.stringify({ før: førStempel.søjler, søjler }));
  await page.click('#gaadeTrin .fl-næste');
  await page.click('#gaadeSceneKnapper [data-id="hk"]');
  const hk = (await S()).redskab;
  await page.click('#gaadeTrin .fl-næste');
  await page.click('#gaadeTrin .fl-næste');
  const ven = await T(() => document.getElementById('gaadeLinje').textContent);
  tjek('G4a trin 3: knapperne skifter mellem DUNE og Hyper-K, og det sidste billede siger "Sig det til en ven"', hk?.vis === 'hk' && ven.startsWith('Sig det til en ven:'), JSON.stringify({ hk, ven }));
  await page.click('#gaadeTrin [data-alle]');
  const ud = await T(() => ({ scene: atomlabTest.gaader.scene().id(), påKort: document.getElementById('gaader').classList.contains('paa-kort'), skinne: atomlabTest.gaader.skinne()?.vist(), panel: getComputedStyle(document.getElementById('gaaderPanel')).display }));
  // De andre kort viser deres lys som scene
  await T(() => atomlabTest.gaader.visGåde('begyndelsen'));
  const lysKort = await vent(page, () => atomlabTest.gaader.scene()?.id() === 'begyndelsen' && atomlabTest.gaader.scene().scene()?.lys);
  tjek('G4a: "Alle gåder" rydder scenen og viser skinnen uden panel, og de andre kort har deres lys som scene', ud.scene === null && !ud.påKort && ud.skinne && ud.panel === 'none' && lysKort, JSON.stringify(ud));
  await ctx.close();
}

// G4a: tablet på højkant: panelet forneden (højst ca. 45 % af højden), og mens man gætter, kun spørgsmålet og valgene
{
  const { page, ctx } = await nySide({ viewport: { width: 768, height: 1024 }, isMobile: true, hasTouch: true }, '#gaader');
  const T = (f, a) => page.evaluate(f, a);
  await vent(page, påSkinne, null, 15000);
  await T(() => atomlabTest.gaader.visGåde('antistof'));
  await vent(page, () => atomlabTest.gaader.scene()?.klar(), null, 15000);
  const mål = () => T(() => {
    const v = document.getElementById('gaaderVindue').getBoundingClientRect();
    const p = document.getElementById('gaaderPanel').getBoundingClientRect();
    const synlig = (sel) => { const e = document.querySelector(sel); return !!e && e.getClientRects().length > 0; };
    return { under: p.top >= v.bottom - 1, andel: p.height / innerHeight, titel: synlig('.gaade-spørgsmål'), næste: synlig('#gaadeTrin .fl-næste') };
  });
  const før = await mål();
  await page.click('#gaadeTrin .fl-næste');
  const efter = await mål();
  tjek('G4a højkant: panelet står under scenen og fylder højst ca. 45 %, og titlen er skjult, til svaret er vist',
    før.under && før.andel < 0.46 && efter.andel < 0.46 && !før.titel && før.næste && efter.titel, JSON.stringify({ før, efter }));
  await ctx.close();
}

// G4b: "Reducer bevægelse" (ROLIG): ingen flyvning, kun toningen, og lysene står tændt med det samme
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' }, '#gaader');
  await vent(page, påSkinne, null, 15000);
  await page.click('#gaaderInd');
  const z = await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok(atomlabTest.gaader.skinne().zoom())))));
  const kort = await vent(page, () => atomlabTest.gaader.vist()?.id === 'antistof');
  await page.keyboard.press('Escape');
  const tændt = await vent(page, (n) => atomlabTest.gaader.skinne().tændte().length === n, påSkinnen().length);
  tjek('G4b ROLIG: kameraet hopper (ingen flyvning), kortet åbner efter toningen, og lysene står tændt med det samme', z === 2 && kort && tændt, JSON.stringify({ z, kort, tændt }));
  await ctx.close();
}

// Telefon på højkant: ingen vandret rullebjælke, hverken på skinnen eller på kortet
{
  const { page, ctx } = await nySide({ viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }, '#gaader');
  await vent(page, påSkinne, null, 15000);
  const bred = () => page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.getElementById('gaaderPanel').scrollWidth) > window.innerWidth + 1);
  const o = await bred();
  const nvT = await page.evaluate(() => atomlabTest.gaader.skinne().navne());
  tjek('telefon: navnene på skinnen er mindst 13 px', nvT.length > 0 && nvT.every((n) => n.px >= 13), JSON.stringify(nvT.map((n) => n.px)));
  await page.evaluate(() => atomlabTest.gaader.visGåde('sorthul'));
  await page.click('#gaadeTrin .fl-næste');
  tjek('telefon: ingen vandret rullebjælke på skinnen og på kortet', !o && !(await bred()));
  await ctx.close();
}

// Telefon på langs (færre gæt, 22. december 2026): "Næste ›" kan ses uden at rulle på alle tre trin på alle kort, også når en måde er valgt
{
  const { page, ctx } = await nySide({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' }, '#gaader');
  await vent(page, påSkinne, null, 15000);
  const skjult = await page.evaluate(async (ider) => {
    const g = atomlabTest.gaader;
    const ud = [];
    const mål = async (navn) => {
      await new Promise((ok) => setTimeout(ok, 60));
      const p = document.getElementById('gaaderPanel').getBoundingClientRect();
      const k = document.querySelector('#gaadeTrin .fl-næste').getBoundingClientRect();
      if (k.top < p.top - 1 || k.bottom > Math.min(p.bottom, innerHeight) + 1) ud.push(`${navn}: ${Math.round(k.bottom - p.bottom)} px under`);
    };
    for (const id of ider) {
      g.visGåde(id);
      for (let n = 0; n < 6; n++) { await mål(`${id} ${n}`); if (n === 4) { g.måde(1); await mål(`${id} måde`); } g.næste(); }
    }
    return ud;
  }, kort.map((g) => g.id));
  tjek('telefon på langs: "Næste ›" ses uden at rulle på alle kort og trin', !skjult.length, skjult.join('; '));
  await ctx.close();
}

// G4d: Mørkt stof i 3D: galaksen med kontakten, lysbøjningen, LZ og kortet
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '#gaader');
  const T = (f, a) => page.evaluate(f, a);
  await vent(page, påSkinne, null, 15000);
  await T(() => atomlabTest.gaader.visGåde('moerktstof'));
  const klar = await vent(page, () => atomlabTest.gaader.scene()?.scene()?.tilstand === 'galakse', null, 15000);
  const S = () => T(() => atomlabTest.gaader.scene().scene());
  const før = await S();
  // Den flade rotationskurve: de yderste har samme fart som dem halvvejs ude, og den er over flugtfarten fra det synlige
  const g0 = før?.galakse ?? {};
  tjek('G4d: Mørkt stof har sin egen scene: galaksen drejer med samme fart inde og ude, og den fart er over flugtfarten fra det synlige stof',
    klar && Math.abs(g0.fartUde - g0.fartInde) < 0.08 && g0.flugtUde < g0.fartUde && g0.ude === 0 && !før.lys, JSON.stringify(før));
  await page.click('#gaadeSceneKnapper [data-id="kunSynligt"]');
  const til = await T(() => { const s = atomlabTest.gaader.scene(); s.spol(14); return { sc: s.scene(), tændt: document.querySelector('#gaadeSceneKnapper [data-id="kunSynligt"]').getAttribute('aria-checked'), linje: document.getElementById('gaadeLinje').textContent }; });
  await page.click('#gaadeSceneKnapper [data-id="kunSynligt"]');
  const fra = await T(() => { const s = atomlabTest.gaader.scene(); s.spol(3); return { sc: s.scene(), linje: document.getElementById('gaadeLinje').textContent }; });
  tjek('G4d: kontakten "Kun det synlige trækker" får de yderste stjerner til at flyve væk, og slået fra kommer de tilbage',
    til.tændt === 'true' && til.sc.galakse.ude > 30 && /flyver væk/.test(til.linje) && fra.sc.galakse.ude === 0 && fra.sc.galakse.tilstand === 'kreds' && /holder sammen/.test(fra.linje),
    JSON.stringify({ til: til.sc.galakse, fra: fra.sc.galakse }));
  await page.click('#gaadeTrin .fl-næste');
  await vent(page, () => atomlabTest.gaader.scene().scene()?.tilstand === 'buer');
  // En klump lige foran den galakse, der står bag midten, giver en ring: mange prikker forstærket over 1,5 gange
  const bøjet = await T(() => { const s = atomlabTest.gaader.scene(); s.tryk(0.25, 0.15); return { sc: s.scene(), linje: document.getElementById('gaadeLinje').textContent }; });
  const væk = await T(() => { const s = atomlabTest.gaader.scene(); s.tryk(-8.8, 5.8); return s.scene(); });
  tjek('G4d: efter gættet bøjer den usynlige klump lyset fra galakserne bagved til en ring, hvor man trykker',
    bøjet.sc.trukket && bøjet.sc.buer.buer > 40 && bøjet.sc.buer.største > 5 && bøjet.linje === 'Du kan ikke se det. Du kan se, hvad det gør.' && væk.linse[0] < -8,
    JSON.stringify({ buer: bøjet.sc.buer, linse: væk.linse }));
  await page.click('#gaadeSceneKnapper [data-id="galakse"]');
  const tilbage = await S();
  await page.click('#gaadeSceneKnapper [data-id="buer"]');
  tjek('G4d: efter gættet kan man skifte mellem galaksen og lysbøjningen', tilbage.tilstand === 'galakse' && (await S()).tilstand === 'buer');
  await page.click('#gaadeTrin .fl-næste');
  const lzFør = await T(() => { const s = atomlabTest.gaader.scene(); s.spol(2); return s.scene().lz; });
  await page.click('#gaadeTrin .fl-gæt[data-gaet="0"]'); // "Målt" er forkert, men stemplet viser sandheden: GÆT
  const lz = await T(() => { const s = atomlabTest.gaader.scene(); s.spol(8); return { lz: s.scene().lz, linje: document.getElementById('gaadeLinje').textContent }; });
  tjek('G4d trin 2: LZ venter uden glimt, og efter gættet lander GÆT, ét glimt kommer, og måleren står på 2,6 af 5 sigma',
    lzFør && !lzFør.gættet && !lzFør.glimt && !lzFør.måler && lz.lz.stempel && lz.lz.glimt && lz.lz.måler && Math.abs(lz.lz.fyld - 2.6) < 0.01 && /ikke nok/.test(lz.linje),
    JSON.stringify({ lzFør, lz }));
  await page.click('#gaadeTrin .fl-næste');
  const kort = await T(() => { const s = atomlabTest.gaader.scene(); s.spol(3); return s.scene().kort; });
  await page.click('#gaadeTrin .fl-næste');
  await page.click('#gaadeTrin .fl-næste');
  const ven = await T(() => document.getElementById('gaadeLinje').textContent);
  tjek('G4d trin 3: buerne og kortet over det mørke stof (stiplet) med Euclid, og til sidst "Sig det til en ven"',
    kort?.kort && kort.euclid && kort.buer > 40 && kort.ringe === 9 && ven.startsWith('Sig det til en ven: Der er ca. fem gange'), JSON.stringify({ kort, ven }));
  await page.click('#gaadeTrin [data-alle]');
  tjek('G4d: "Alle gåder" rydder scenen', await vent(page, () => atomlabTest.gaader.scene().id() === null && atomlabTest.gaader.skinne()?.vist()));
  await ctx.close();
}

// G4d: Liv andre steder i 3D: lysene år for år, Jorden, Mars og Enceladus i skala, Cheyava Falls og sonderne
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '#gaader');
  const T = (f, a) => page.evaluate(f, a);
  await vent(page, påSkinne, null, 15000);
  await T(() => atomlabTest.gaader.visGåde('liv'));
  const klar = await vent(page, () => atomlabTest.gaader.scene()?.scene()?.tilstand === 'lys', null, 15000);
  const S = () => T(() => atomlabTest.gaader.scene().scene());
  const undervejs = await T(() => { const s = atomlabTest.gaader.scene(); s.spol(5); return s.scene().lys; });
  const sprang = await T(() => { const s = atomlabTest.gaader.scene(); s.tryk(0, 0); s.spol(0.2); return { lys: s.scene().lys, linje: document.getElementById('gaadeLinje').textContent }; });
  tjek('G4d: lysene tændes år for år, og et tryk springer til 2026 med alle 6.470',
    klar && undervejs.tændt > 0 && undervejs.tændt < undervejs.i_alt && undervejs.år > 1992 && undervejs.år < 2026
    && sprang.lys.tændt === 6470 && sprang.lys.år === 2026 && /Er der liv på nogen af dem\?/.test(sprang.linje), JSON.stringify({ undervejs, sprang }));
  tjek('G4d: lysene står i deres rigtige retning: Keplers felt er en klump (over 30 % af lysene inden for 10°, tilfældigt ville give under 1 %)',
    sprang.lys.klump / sprang.lys.i_alt > 0.3, JSON.stringify({ klump: sprang.lys.klump, i_alt: sprang.lys.i_alt }));
  await page.click('#gaadeTrin .fl-næste');
  const skala = await T(() => { const s = atomlabTest.gaader.scene(); s.spol(1); return s.scene(); });
  tjek('G4d: efter gættet dæmpes lysene, og Jorden, Mars og Enceladus står i samme skala (6.779 og 504 af 12.742 km)',
    skala.tilstand === 'skala' && skala.lys.dæmpet && skala.skala.vist && Math.abs(skala.skala.forhold[0] - 6779 / 12742) < 1e-6 && Math.abs(skala.skala.forhold[1] - 504 / 12742) < 1e-6,
    JSON.stringify(skala));
  await page.click('#gaadeTrin .fl-næste');
  const stenFør = await T(() => { const s = atomlabTest.gaader.scene(); s.spol(1); return s.scene().sten; });
  await page.click('#gaadeTrin .fl-gæt[data-gaet="0"]'); // "Målt" er forkert, men stemplet viser sandheden: GÆT
  const sten = await T(() => { const s = atomlabTest.gaader.scene(); s.spol(2); return s.scene().sten; });
  tjek('G4d trin 2: Cheyava Falls uden forklaringer før gættet, og bagefter GÆT og de to stiplede forklaringer',
    stenFør && !stenFør.forklaringer && !stenFør.stempel && sten.stempel && sten.forklaringer && sten.kasser === 2, JSON.stringify({ stenFør, sten }));
  // Fund fra telefonen (19. november 2026): fotoet åbnes stort med knappen, hentes i fuld størrelse og kan zoomes. Esc
  // lukker kun fotoet, ikke kortet, og et tryk på fotoet i scenen åbner det igen
  await page.click('#gaadeSceneKnapper [data-id="storfoto"]');
  const stort = await vent(page, () => atomlabTest.gaader.scene().scene().storFoto?.stor, null, 10000) && await T(() => atomlabTest.gaader.scene().scene().storFoto);
  const boks = await page.locator('#gaader .gaade-storfoto-flade').boundingBox();
  await page.mouse.move(boks.x + boks.width / 2, boks.y + boks.height / 2);
  await page.mouse.wheel(0, -400);
  const zoomet = await T(() => atomlabTest.gaader.scene().scene().storFoto?.skala ?? 0);
  await page.keyboard.press('Escape');
  const lukket = await T(() => ({ foto: atomlabTest.gaader.scene().scene().storFoto, kort: atomlabTest.gaader.vist()?.id, boks: Boolean(document.querySelector('#gaader .gaade-storfoto')) }));
  const igen = await T(() => { const s = atomlabTest.gaader.scene(); s.tryk(-3.2, 0.6); return Boolean(s.scene().storFoto); });
  await T(() => document.querySelector('#gaader .gaade-storfoto-luk').click());
  tjek('Fund: fotoet af Cheyava Falls åbnes stort (1608 punkter bredt), kan zoomes med hjulet, Esc lukker kun fotoet, og et tryk på fotoet åbner det',
    stort && stort.bredde === 1608 && zoomet > 1.2 && !lukket.foto && !lukket.boks && lukket.kort === 'liv' && igen, JSON.stringify({ stort, zoomet, lukket, igen }));
  await page.click('#gaadeTrin .fl-næste');
  const sonder = await T(() => { const s = atomlabTest.gaader.scene(); s.spol(2); return s.scene().sonder; });
  await page.click('#gaadeTrin .fl-næste');
  await page.click('#gaadeTrin .fl-næste');
  const ven = await T(() => document.getElementById('gaadeLinje').textContent);
  tjek('G4d trin 3: sonderne med stiplede baner, og til sidst "Sig det til en ven"', sonder?.baner === 4 && ven.startsWith('Sig det til en ven: Forskerne kender'), JSON.stringify({ sonder, ven }));
  // Fotoet af stenen er hentet uden fejl (det står i KILDER.md)
  const foto = await T(async () => (await fetch('billeder/gaader/cheyava-falls.jpg')).ok);
  tjek('G4d: fotoet af Cheyava Falls findes og står i billeder/gaader/KILDER.md', foto && readFileSync(new URL('../billeder/gaader/KILDER.md', import.meta.url), 'utf8').includes('cheyava-falls.jpg') && readFileSync(new URL('../billeder/gaader/KILDER.md', import.meta.url), 'utf8').includes('PIA26368'));
  await ctx.close();
}

// Planet 9 i 3D: de seks baner tegnes, Planet 9 som stiplet bud, alle de godt målte baner og 2017 OF201, og Rubin
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '#gaader');
  const T = (f, a) => page.evaluate(f, a);
  await vent(page, påSkinne, null, 15000);
  await T(() => atomlabTest.gaader.visGåde('planet9'));
  const klar = await vent(page, () => atomlabTest.gaader.scene()?.scene()?.tilstand === 'seks', null, 15000);
  const S = (sek) => T((s) => { const sc = atomlabTest.gaader.scene(); sc.spol(s); return sc.scene(); }, sek);
  const undervejs = (await S(1)).kort;
  const sprang = await T(() => { const s = atomlabTest.gaader.scene(); s.tryk(0, 0); s.spol(0.5); return { kort: s.scene().kort, linje: document.getElementById('gaadeLinje').textContent }; });
  tjek('Planet 9: de seks baner tegnes én ad gangen, et tryk tegner dem færdige, og linjen siger "samme side"',
    klar && undervejs.seks < 6 && !undervejs.planet && sprang.kort.seks === 6 && sprang.kort.tegnet && /samme side/.test(sprang.linje), JSON.stringify({ undervejs, sprang }));
  tjek('Planet 9: småkloderne går mod uret set oppefra (som planeterne), og de seks kommer tættest på Solen til højre på kortet (inden for 70°)',
    sprang.kort.mod === 6 && sprang.kort.med === 0 && sprang.kort.år > 0 && sprang.kort.retning.every((r) => Math.abs(r) < 70), JSON.stringify(sprang.kort));
  await page.click('#gaadeTrin .fl-næste');
  const bud = await T(() => ({ kort: atomlabTest.gaader.scene().scene().kort, linje: document.getElementById('gaadeLinje').textContent, efter: document.querySelector('.gaade-efter')?.textContent }));
  tjek('Planet 9: efter svaret står Planet 9 som stiplet bud (ca. 374 AU ude på det fjerneste), og svaret siger, at Pluto er en dværgplanet',
    bud.kort.planet && bud.kort.fjernest[0] === 374 && bud.kort.fjernest[1] && /stiplede klode/.test(bud.linje) && /dværgplanet/.test(bud.efter), JSON.stringify(bud));
  await page.click('#gaadeTrin .fl-næste');
  const flere = (await S(1)).kort;
  await page.click('#gaadeTrin .fl-gæt[data-gaet="0"]'); // "Målt" er forkert, men stemplet viser sandheden: GÆT
  const svar = (await S(2)).kort;
  tjek('Planet 9 trin 2: alle de godt målte baner og 2017 OF201 før gættet, og bagefter GÆT og de to stiplede forklaringer',
    flere.andre >= 14 && flere.of201 && !flere.stempel && !flere.forklaringer && svar.stempel && svar.forklaringer && svar.kasser === 2 && svar.mod === svar.andre + 6, JSON.stringify({ flere, svar }));
  await page.click('#gaadeTrin .fl-næste');
  const r1 = (await S(0.2)).rubin;
  const r2 = (await S(3)).rubin;
  await page.click('#gaadeTrin .fl-næste');
  await page.click('#gaadeTrin .fl-næste');
  const ven = await T(() => document.getElementById('gaadeLinje').textContent);
  tjek('Planet 9 trin 3: Rubin fotograferer himlen felt for felt, og til sidst "Sig det til en ven"',
    r1?.felter > 30 && r2.fotograferet > r1.fotograferet && ven.startsWith('Sig det til en ven: Måske er der en planet mere'), JSON.stringify({ r1, r2, ven }));
  await ctx.close();
}

// Grundstof 119 i 3D (gåde 6): "Skyd" (forbi, preller af, smelter), kæden 118 → 116 → 114 → 112, kortet med øen, cyklotronen
// og vejen til Værkstedet
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '#gaader');
  const T = (f, a) => page.evaluate(f, a);
  // Første gang står man foran Antistof uden pile, så den er sat som set
  await T(() => localStorage.setItem('atomlabGaaderSkinne', '1'));
  await page.reload();
  await vent(page, påSkinne, null, 15000);
  tjek('Skinnen er en åben sti med ti gåder: enderne er grå, og de to yderste kan ikke gå videre', await T(() => {
    const s = atomlabTest.gaader.skinne();
    const pil = (r) => document.querySelector(`[data-skinne="${r}"]`);
    for (let i = 0; i < 12; i++) pil(-1).click();
    const mindst = s.fokus() === 'antistof' && pil(-1).disabled && !pil(1).disabled;
    for (let i = 0; i < 12; i++) pil(1).click();
    return !s.lukket() && mindst && s.fokus() === 'foerbigbang' && pil(1).disabled && !pil(-1).disabled;
  }));
  await T(() => atomlabTest.gaader.visGåde('grundstof119'));
  const klar = await vent(page, () => atomlabTest.gaader.scene()?.scene()?.skud?.fase === 'klar', null, 15000);
  const L = () => T(() => document.getElementById('gaadeLinje').textContent);
  // Skyder med knappen og spoler, til kernen er ude af billedet (eller smeltet sammen)
  const skyd = async () => {
    await page.click('#gaadeSceneKnapper [data-id="skyd"]');
    return T(() => { const sc = atomlabTest.gaader.scene(); let u = null; for (let i = 0; i < 200; i++) { sc.spol(1 / 30); const q = sc.scene().skud; u = q.udfald ?? u; if (q.fase !== 'flyver') return { ...q, udfald: u }; } return sc.scene().skud; });
  };
  const [et, to, tre] = [await skyd(), await skyd(), await skyd()];
  tjek('Grundstof 119: "Skyd" virker: det første skud går forbi, det andet preller af, og det tredje smelter sammen',
    klar && et.udfald === 'forbi' && et.fase === 'klar' && to.udfald === 'preller' && tre.fase === 'smelter' && tre.lykkedes && tre.skudt === 3 && /smeltede sammen/.test(await L()), JSON.stringify({ et, to, tre }));
  // Kæden: protoner og neutroner i kernen ved hvert led (det, der er talt i kuglerne, ikke i teksten)
  const led = await T(() => { const sc = atomlabTest.gaader.scene(); const ud = []; let slut = null; for (let i = 0; i < 1800 && !slut; i++) { sc.spol(1 / 30); const q = sc.scene().skud; if (q.fase === 'kæde' && ud.at(-1)?.z !== q.z) ud.push({ z: q.z, n: q.n, skilt: q.skilt, spredt: q.spredt }); if (q.fase === 'slut') { sc.spol(1); slut = sc.scene().skud; } } return { ud, slut }; });
  tjek('Grundstof 119: 20 + 98 = 118 protoner og 297 - 3 = 294 partikler, og kæden er 118 → 116 → 114 → 112 med det rigtige skilt',
    led.ud.map((q) => q.z).join() === '118,116,114,112' && led.ud.map((q) => q.z + q.n).join() === '294,290,286,282' && led.ud.every((q) => q.skilt === q.z && q.spredt < 1.2), JSON.stringify(led.ud));
  tjek('Grundstof 119: til sidst deler nummer 112 sig i to, og ingen protoner forsvinder',
    led.slut?.z + led.slut?.delt === 112 && Math.min(led.slut.z, led.slut.delt) > 30 && led.slut.knap === 'Skyd igen', JSON.stringify(led.slut));
  // Uden skud: "Næste ›" viser kæden af sig selv
  await T(() => atomlabTest.gaader.visGåde('planet9'));
  await T(() => atomlabTest.gaader.visGåde('grundstof119'));
  await vent(page, () => atomlabTest.gaader.scene()?.scene()?.skud?.fase === 'klar', null, 15000);
  await page.click('#gaadeTrin .fl-næste');
  const selv = await T(() => { const sc = atomlabTest.gaader.scene(); sc.spol(12); return sc.scene().skud; });
  tjek('Grundstof 119: "Næste ›" uden skud skyder selv, og kæden vises', selv.lykkedes && selv.skudt === 1 && ['kæde', 'deler', 'slut'].includes(selv.fase), JSON.stringify(selv));
  await page.click('#gaadeTrin .fl-næste');
  const kortFør = await T(() => { atomlabTest.gaader.scene().spol(3); return atomlabTest.gaader.scene().scene().kort; });
  await page.click('#gaadeTrin .fl-næste');
  const kortEfter = await T(() => { atomlabTest.gaader.scene().spol(3); return atomlabTest.gaader.scene().scene().kort; });
  tjek('Grundstof 119: øen (stiplet) og GÆT kommer først efter svaret, og den ligger 7 neutroner længere ude end det, man har lavet',
    !kortFør.ø && !kortFør.stempel && kortFør.zoom === 0 && kortFør.felter > 250 && kortEfter.ø && kortEfter.stempel && kortEfter.zoom === 1 && kortEfter.mangler === 7, JSON.stringify({ kortFør, kortEfter }));
  await page.click('#gaadeTrin .fl-næste');
  const mask = await T(() => { atomlabTest.gaader.scene().spol(4); return atomlabTest.gaader.scene().scene().maskine; });
  for (let i = 0; i < 2; i++) await page.click('#gaadeTrin .fl-næste');
  const ven = await L();
  tjek('Grundstof 119 trin 3: kernerne går i en spiral ud til pladen, og til sidst står "Sig det til en ven"',
    mask.vist && mask.mindst < 1 && mask.størst > 2.7 && mask.ramt > 0 && /^Sig det til en ven: Forskere prøver lige nu/.test(ven), JSON.stringify({ mask, ven }));
  await page.click('#gaadeSceneKnapper [data-gaa="vaerksted:118"]');
  tjek('data-gaa="vaerksted:118" åbner Værkstedet med opgaven "Byg Oganesson-294"',
    await vent(page, () => location.hash === '#vaerksted' && /Oganesson-294/.test(document.getElementById('vaerksted').textContent), null, 20000));
  await ctx.close();
}

// Mørk energi i 3D (23. december 2026): "Slip dem løs", de rigtige galakser foran de hvide, fremtiden, tragten og DESI
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '#gaader');
  const T = (f, a) => page.evaluate(f, a);
  await vent(page, påSkinne, null, 15000);
  await T(() => atomlabTest.gaader.visGåde('moerkenergi'));
  await vent(page, () => atomlabTest.gaader.scene()?.scene()?.rum?.fase === 'klar', null, 15000);
  const S = (sek = 0) => T((s) => { const sc = atomlabTest.gaader.scene(); if (s) sc.spol(s); return { ...sc.scene(), linje: document.getElementById('gaadeLinje').textContent }; }, sek);
  const næste = () => page.click('#gaadeTrin .fl-næste');
  await page.click('#gaadeSceneKnapper [data-id="slip"]');
  const tidlig = await S(1);
  const slut = await S(6);
  tjek('Mørk energi: "Slip dem løs" kører kun hvide prikker før svaret, og sporet bliver kortere (de bremser)',
    tidlig.rum.fase === 'hvid' && !tidlig.rum.synlige.rigtige && !tidlig.rum.synlige.fremtid && slut.rum.fase === 'hvidSlut' && slut.rum.hvide.spor < tidlig.rum.hvide.spor && /bremser/.test(slut.linje), JSON.stringify([tidlig.rum, slut.rum]));
  await næste();
  const start = await S(0.5);
  const iDag = await S(5.2);
  const frem = await S(8);
  const tomt = await S(8);
  tjek('Mørk energi: efter svaret er de hvide prikker bagud ved "i dag" (0,86 mod 1), og de rigtige har det længste spor',
    iDag.rum.fase === 'iDag' && Math.abs(iDag.rum.rigtige.a - 1) < 0.01 && Math.abs(iDag.rum.hvide.a - 0.862) < 0.01 && iDag.rum.rigtige.spor > 1.5 * iDag.rum.hvide.spor && /længere ude end ventet/.test(iDag.linje), JSON.stringify(iDag.rum));
  tjek('Mørk energi: i fremtiden bliver galakserne hvide (ikke målt), der bliver tomt, og deres størrelse er den samme hele tiden',
    iDag.rum.rigtige.hvid === 0 && frem.rum.fase === 'fremtid' && frem.rum.rigtige.hvid > 0.9 && tomt.rum.fase === 'tomt' && tomt.rum.rigtige.a > 4.7
    && new Set([start, iDag, frem, tomt].map((x) => x.rum.rigtige.størrelse)).size === 1, JSON.stringify([frem.rum, tomt.rum]));
  await næste();
  const kant = await S(2);
  await næste();
  const stærk = await S(5);
  await page.click('#gaadeSceneKnapper [data-id="svagere"]');
  const svag = await S(2);
  tjek('Mørk energi: de stiplede ringe og GÆT kommer først efter svaret, og de to knapper skifter fremtiden (4,76 og 2,98)',
    !kant.tragt.bud && !kant.tragt.stempel && stærk.tragt.bud && stærk.tragt.stempel && Math.abs(stærk.tragt.sidste - 4.76) < 0.02 && Math.abs(svag.tragt.sidste - 2.98) < 0.02 && /falde igen/.test(svag.linje)
    && await T(() => document.querySelector('[data-id="svagere"]').getAttribute('aria-pressed') === 'true'), JSON.stringify([kant.tragt, stærk.tragt, svag.tragt]));
  await næste();
  const desi = await S(1);
  await næste();
  await næste();
  const ven = await S(18);
  tjek('Mørk energi trin 3: kortet vokser, pladen har 5.000 robotter, og til sidst står "Sig det til en ven"',
    desi.desi.robotter === 5000 && desi.desi.ude < ven.desi.ude && ven.desi.helt && /^Sig det til en ven: Ca\. 68 %/.test(ven.linje), JSON.stringify([desi.desi, ven.desi]));
  await ctx.close();
}

// Før Big Bang i 3D (23. december 2026): håndtaget, væggen, stoppet, de tre bud og støvet
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '#gaader');
  const T = (f, a) => page.evaluate(f, a);
  await vent(page, påSkinne, null, 15000);
  await T(() => atomlabTest.gaader.visGåde('foerbigbang'));
  await vent(page, () => atomlabTest.gaader.scene()?.scene()?.ved === 'iDag', null, 15000);
  const S = (sek = 0) => T((s) => { const sc = atomlabTest.gaader.scene(); if (s) sc.spol(s); return { ...sc.scene(), linje: document.getElementById('gaadeLinje').textContent }; }, sek);
  const næste = () => page.click('#gaadeTrin .fl-næste');
  // Et rigtigt træk med musen midt i billedet (dx i andele af hullets bredde)
  const træk = async (andel) => {
    const r = await page.locator('#gaaderVindue').boundingBox();
    const x = r.x + r.width * (andel < 0 ? 0.62 : 0.2), y = r.y + r.height * 0.5;
    await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + r.width * andel * 0.5, y + 6); await page.mouse.move(x + r.width * andel, y + 9); await page.mouse.up();
  };
  const før = await S();
  await træk(-0.25);
  const trukket = await S(0.1);
  tjek('Før Big Bang: et træk til venstre midt i billedet spoler baglæns (galakserne er tættere på hinanden), og pilen forsvinder',
    før.s === 0 && før.tidslinje.pil && trukket.s > 0.7 && trukket.rejse.a < 0.5 && !trukket.tidslinje.pil, JSON.stringify([før.s, trukket.s, trukket.rejse]));
  await page.click('#gaadeSceneKnapper [data-id="spol"]');
  const væg = await S(14);
  await træk(-0.5);
  const vægIgen = await S(1);
  tjek('Før Big Bang: "Spol baglæns" ender ved væggen (2.930 K), hele himlen gløder, og før trin 2 kommer man ikke længere',
    væg.ved === 'vaeg' && væg.s === 4 && Math.abs(væg.rejse.kelvin - 2930) < 10 && væg.rejse.himmel && /Hele himlen gløder/.test(væg.linje) && vægIgen.s === 4 && vægIgen.rejse.tåge === 0, JSON.stringify(væg.rejse));
  await næste();
  await S(8);
  await træk(-0.3);
  const rundt = await S();
  tjek('Før Big Bang: efter svaret i trin 1 drejer et træk himlen, så man kan se væggen hele vejen rundt', Math.abs(rundt.drej.v) > 0.2 && rundt.s === 4 && /hele vejen rundt/.test(rundt.linje), JSON.stringify([rundt.drej, rundt.linje]));
  await næste();
  await page.click('#gaadeSceneKnapper [data-id="spol"]');
  await S(9);
  await træk(-0.55);
  const sekund = await S(9);
  tjek('Før Big Bang: før gættet går håndtaget ikke forbi "1 sekund", og hverken stiplede ringe, bud eller stempel er fremme',
    sekund.s === 6 && sekund.grænse === 6 && !sekund.tragt?.vist && !sekund.tidslinje.stiplet && sekund.rejse.neutrinoer && /Gæt først/.test(sekund.linje), JSON.stringify([sekund.s, sekund.linje]));
  await page.click('#gaadeTrin [data-gaet="1"]');
  const stop = await S(9);
  tjek('Før Big Bang: efter svaret stopper håndtaget dér, hvor teorierne slipper op, tragten er åben i enden (intet punkt), og hullet er tomt',
    stop.s === 7 && stop.ved === 'kant' && stop.tragt.vist && stop.tragt.stempel && stop.tidslinje.stiplet && stop.tragt.mindst > 1 && stop.tragt.budVist.every((x) => !x) && !stop.rejse.himmel && /Her stopper håndtaget/.test(stop.linje), JSON.stringify([stop.s, stop.tragt, stop.linje]));
  for (let i = 0; i < 3; i++) { await træk(-0.3); await S(0.3); }
  const alle = await S(0.2);
  tjek('Før Big Bang: man kan trække så meget, man vil, og tredje gang siger linjen det', alle.s === 7 && alle.mod === 3 && /alle forskere i verden/.test(alle.linje), JSON.stringify([alle.s, alle.mod, alle.linje]));
  const bud = [];
  for (let i = 0; i < 4; i++) { await page.click('#gaadeSceneKnapper [data-id="bud"]'); bud.push(await S(2.2)); }
  const [k1, k2, k3] = stop.tragt.kasse;
  tjek('Før Big Bang: buddene vises ét ad gangen, er lige brede (højst 12 % forskel) og lige længe om at blive tegnet, og til sidst er hullet tomt igen',
    bud.slice(0, 3).every((b, i) => b.tragt.budVist.filter(Boolean).length === 1 && b.tragt.budVist[i] && b.linje.startsWith(`Bud ${i + 1} af 3`)) && bud[3].tragt.budVist.every((x) => !x) && /Ingen af buddene er målt/.test(bud[3].linje)
    && Math.max(k1[0], k2[0], k3[0]) / Math.min(k1[0], k2[0], k3[0]) < 1.12 && Math.max(k1[1], k2[1], k3[1]) <= 4.95, JSON.stringify([stop.tragt.kasse, bud.map((b) => b.linje)]));
  await næste();
  await vent(page, () => atomlabTest.gaader.scene().scene().teleskop, null, 15000);
  const støv = await S(3);
  await page.click('#gaadeSceneKnapper [data-id="stoev"]');
  const uden = await S(3);
  await næste();
  await næste();
  const ven = await S(1);
  tjek('Før Big Bang trin 3: "Fjern støvet" tager støvet væk, der er intet snoet mønster endnu, og til sidst står "Sig det til en ven"',
    støv.teleskop.støv === 1 && uden.teleskop.støv === 0 && /intet snoet mønster/.test(uden.linje) && /^Sig det til en ven: Man kan se næsten 13,8/.test(ven.linje) && ven.teleskop.støv === 0, JSON.stringify([støv.teleskop, uden.teleskop, ven.linje]));
  await ctx.close();
}

// Tyngdekraften i 3D (23. december 2026): clipsen, flyvningen, magneten med musen, kæden af clips og "Tag Jorden væk"
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '#gaader');
  const T = (f, a) => page.evaluate(f, a);
  await vent(page, påSkinne, null, 15000);
  await T(() => atomlabTest.gaader.visGåde('tyngdekraft'));
  await vent(page, () => atomlabTest.gaader.scene()?.klar(), null, 15000);
  const S = (sek = 0) => T((s) => { const sc = atomlabTest.gaader.scene(); if (s) sc.spol(s); return { ...sc.scene(), linje: document.getElementById('gaadeLinje').textContent }; }, sek);
  const tilFase = (navn) => T((f) => { const sc = atomlabTest.gaader.scene(); for (let i = 0; i < 900 && sc.scene().fase !== f; i++) sc.spol(1 / 30); return sc.scene(); }, navn);
  const sc = GÅDER.find((x) => x.id === 'tyngdekraft').scene;
  const jorden = await tilFase('hold');
  const linjeJ = (await S()).linje;
  const ved = await tilFase('bord');
  const ro = await S(1);
  tjek('Tyngdekraften: kameraet flyver ud til hele Jorden og ned igen, og clipsen ligger stille, når magneten er langt væk (Jordens pil er længst)',
    jorden.z > 0.99 && linjeJ === sc.jorden && ved.z === 0 && ro.hænger === 0 && ro.træk < 0.1 && ro.clips[1] < 0.1 && ro.pile.jorden > ro.pile.magnet && ro.linje === sc.pile, JSON.stringify(ro));
  // Med musen: tag fat i billedet, og før magneten ned mod clipsen i små skridt, til den springer op
  const r = await page.locator('#gaaderVindue').boundingBox();
  let x = r.x + r.width * 0.6, y = r.y + r.height * 0.3;
  await page.mouse.move(x, y); await page.mouse.down();
  let nu = ro, næsten = 0;
  for (let i = 0; i < 60 && !nu.hænger; i++) { y += 7; x -= i < 12 ? 6 : 0; await page.mouse.move(x, y); næsten = nu.træk; nu = await S(0.15); }
  tjek('Tyngdekraften: magneten følger musen, dens pil vokser, og tæt på springer clipsen op', nu.hænger === 1 && næsten > 0.15 && nu.linje === sc.klik, JSON.stringify([næsten, nu]));
  for (let i = 0; i < 10; i++) { y -= 14; await page.mouse.move(x, y); await S(0.1); }
  await page.mouse.up();
  const løftet = await S(1);
  tjek('Tyngdekraften: clipsen sidder fast og hænger under magneten, når man løfter den', løftet.hænger === 1 && løftet.clips[1] > 0.5 && løftet.magnet[1] - løftet.clips[1] > 1 && løftet.træk > 1, JSON.stringify(løftet));
  // Noget, man selv finder: clipsen kan løfte den næste clips, og den kan løfte den tredje
  const kæde = await T(() => { const g = atomlabTest.gaader.scene(); const til = (x, y) => { g.greb(x, y); g.spol(1.6); }; til(-4.6, 5); til(-4.6, 3.4); til(-4.6, 3.1); til(0, 6.4); til(4.8, 6.4); til(4.8, 6); return g.scene().hænger; });
  tjek('Tyngdekraften: clipsen kan løfte de to andre clips', kæde === 3, String(kæde));
  // Tag Jorden væk: magneten og bordet er væk, tingene hænger stille, falder sammen, og Jorden kan sættes tilbage
  await page.click('#gaadeTrin .fl-næste');
  await S(1);
  await page.click('#gaadeSceneKnapper [data-id="vaek"]');
  const tom = await tilFase('tomt');
  const urStart = await S(0.1);
  const klump = await tilFase('klump');
  const efter = await S(0.5);
  tjek('Tyngdekraften: "Tag Jorden væk" toner bordet ud, slipper clipsene, og efter ca. 6,4 timer på uret er alt én klump',
    tom.hænger === 0 && tom.timer < 0.2 && tom.alfa < 0.05 && /^0,\d timer$/.test(urStart.ur) && klump.mødt === BORD.length - 1 && /^6,\d timer$/.test(efter.ur) && efter.linje === sc.klump, JSON.stringify([tom, urStart.ur, efter]));
  await page.click('#gaadeSceneKnapper [data-id="tilbage"]');
  const igen = await tilFase('bord');
  const ligger = await S(0.2);
  tjek('Tyngdekraften: "Sæt Jorden tilbage" lægger alt på bordet igen, og uret er væk', igen.fase === 'bord' && ligger.alfa === 1 && ligger.clips[1] < 0.1 && ligger.ur === null && (await page.locator('#gaadeSceneKnapper [data-id="vaek"]').count()) === 1, JSON.stringify(ligger));
  // Trin 2: før gættet er der hverken pile eller stempel. Bagefter GÆT, og kun sandkornenes pile er stiplede
  const næste = () => page.click('#gaadeTrin .fl-næste');
  await næste();
  const førG = await S(2);
  await næste();
  const efterG = await S(5);
  tjek('Tyngdekraften trin 2: før gættet kun to sandkorn, bagefter GÆT, mærket og fire par, hvor kun sandkornenes pile er stiplede',
    førG.linje === sc.korn && !førG.sandkorn.stempel && !førG.sandkorn.pile.length && !førG.sandkorn.mærke && efterG.sandkorn.stempel && efterG.sandkorn.mærke && efterG.linje === sc.par
    && efterG.sandkorn.pile.map((p) => `${p.id}${p.stiplet.join('')}`).join() === 'blyfalsefalse,guldfalsefalse,pladefalsefalse,sandtruetrue', JSON.stringify([førG.sandkorn, efterG.sandkorn]));
  await page.click('#gaadeSceneKnapper [data-id="dyk"]');
  const inde = await S(1.5);
  const vej = await S(5);
  const bud = await S(6);
  tjek('Tyngdekraften trin 2: dykket går gennem atomerne til bølgen, og så kommer de tre bud lige store og på én gang',
    inde.sandkorn.fase === 'dyk' && vej.sandkorn.fase === 'bølge' && vej.linje === sc.vej && vej.sandkorn.bud.alfa === 0 && bud.linje === sc.bud && bud.sandkorn.bud.alfa === 1 && bud.sandkorn.bud.antal === 3
    && bud.sandkorn.bud.vist.every(Boolean) && new Set(bud.sandkorn.bud.mål.map(String)).size === 1, JSON.stringify([inde.sandkorn.fase, vej.linje, bud.sandkorn]));
  // Trin 3: om dagen hopper pletten, om natten følger den guldkuglen (målt som sammenhængen mellem de to over to omgange)
  await næste();
  const følger = () => T(() => { const g = atomlabTest.gaader.scene(); const a = [], b = []; for (let i = 0; i < 260; i++) { g.spol(0.05); const w = g.scene().wien; a.push(w.plet); b.push(w.træk); } const m = (x) => x.reduce((s, v) => s + v, 0) / x.length; const ma = m(a), mb = m(b); let ab = 0, aa = 0, bb = 0; a.forEach((v, i) => { ab += (v - ma) * (b[i] - mb); aa += (v - ma) ** 2; bb += (b[i] - mb) ** 2; }); return ab / Math.sqrt(aa * bb); });
  const dag = await S(1);
  const iDag = await følger();
  await page.click('#gaadeSceneKnapper [data-id="nat"]');
  const nat = await S(3);
  const iNat = await følger();
  tjek('Tyngdekraften trin 3: om dagen ryster byen lyspletten, og efter "Vent til natten" følger den guldkuglen',
    dag.linje === sc.dag && dag.wien.nat === 0 && iDag < 0.9 && nat.linje === sc.nat && nat.wien.nat === 1 && iNat > 0.98, JSON.stringify([iDag, iNat]));
  await page.click('#gaadeSceneKnapper [data-id="diamant"]');
  const dia = await S(2);
  tjek('Tyngdekraften trin 3: diamanterne og deres veje er stiplede, og linjen siger, at forsøget ikke er bygget',
    dia.wien.diamanter.alfa === 1 && dia.wien.diamanter.stiplet && dia.linje === sc.diamanter, JSON.stringify(dia.wien));
  await næste();
  await næste();
  const ven = await S(1);
  tjek('Tyngdekraften: det sidste billede er natten med guldkuglerne og "Sig det til en ven"', /^Sig det til en ven: Hele Jorden/.test(ven.linje) && ven.wien.visning === 'guld' && ven.wien.nat === 1 && ven.wien.diamanter.alfa === 0, ven.linje);
  await ctx.close();
  // "Næste ›" under flyvningen: magneten gør det selv. Og "Reducer bevægelse" flyver ikke
  const { page: p2, ctx: c2 } = await nySide({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce' }, '#gaader');
  await vent(p2, påSkinne, null, 15000);
  await p2.evaluate(() => atomlabTest.gaader.visGåde('tyngdekraft'));
  await vent(p2, () => atomlabTest.gaader.scene()?.klar(), null, 15000);
  const rolig = await p2.evaluate(() => { const g = atomlabTest.gaader.scene(); const z = new Set(); for (let i = 0; i < 120; i++) { g.spol(1 / 30); z.add(g.scene().z); } atomlabTest.gaader.næste(); g.spol(4); return { z: [...z], hænger: g.scene().hænger }; });
  tjek('Tyngdekraften: med "Reducer bevægelse" er der ingen flyvning (kun bordet og hele Jorden), og "Næste ›" får magneten til at gøre det selv',
    rolig.z.every((v) => v === 0 || v === 1) && rolig.z.length === 2 && rolig.hænger === 1, JSON.stringify(rolig));
  tjek('Tyngdekraften: ingen vandret rullebjælke på telefonen', await p2.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await c2.close();
}

// Sort hul i 3D (G4c): linsen fra Kosmos, tonen og kurven efter gættet, flyvningen hen til horisonten, de to kanter og LISA
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '#gaader');
  const T = (f, a) => page.evaluate(f, a);
  await vent(page, påSkinne, null, 15000);
  await T(() => atomlabTest.gaader.visGåde('sorthul'));
  const klar = await vent(page, () => (atomlabTest.gaader.scene()?.scene()?.linse?.tegnet ?? 0) > 0, null, 15000);
  const S = (sek) => T((s) => { const sc = atomlabTest.gaader.scene(); sc.spol(s); return sc.scene(); }, sek);
  const før = await S(0.2);
  tjek('G4c trin 1: hullet er linsen fra Kosmos, man kan flyve rundt om det, og kurven er skjult før gættet',
    klar && før.tilstand === 'hul' && før.drejer && før.linse.tegnet > 0 && !før.bølge.ses, JSON.stringify(før));
  // 22. november 2026: linsen over hele billedet som i Kosmos (ikke længere lampen), i hullets rum (skiven ca. ±5 enheder)
  tjek('Sort hul som i Kosmos: linsen dækker hele billedet, regner i hullets rum, og skyggen holdes sort (midt i billedet)',
    før.linse.helt && Math.abs(før.linse.skala - 0.349) < 0.01 && før.linse.skygge.r > 10 && Math.abs(før.linse.skygge.x - 444) < 60, JSON.stringify(før.linse));
  await page.click('#gaadeTrin .fl-næste');
  const undervejs = (await S(0.3)).bølge;
  const tone = await S(1.2);
  const knap = await T(() => document.querySelector('#gaadeSceneKnapper button')?.textContent ?? '');
  tjek('G4c trin 1: efter gættet tegnes tyngdebølgen, mens tonen spiller (35 → 150 → 250 Hz), og der er en knap til at høre den igen',
    undervejs.ses && undervejs.tegnet < 1 && tone.bølge.tegnet === 1 && tone.bølge.fra === 35 && tone.bølge.top === 150 && tone.bølge.ring === 250
    && tone.bølge.svingninger >= 7 && tone.bølge.svingninger <= 12 && /Hør/.test(knap), JSON.stringify({ undervejs, tone: tone.bølge, knap }));
  await page.click('#gaadeTrin .fl-næste');
  const ind = await S(0.5);
  const tæt = await S(1.3); // midt i dykket: linsen regner, at kameraet er kommet tæt på
  const inde = await S(3);
  const linjeInde = await T(() => document.getElementById('gaadeLinje').textContent);
  tjek('G4c trin 2: man flyver hen mod horisonten (ingen drejning), skærmen tones sort, og ringen står uden teorien før gættet',
    ind.tilstand === 'ind' && !ind.drejer && ind.sort < 1 && inde.tilstand === 'inde' && inde.sort === 1 && !inde.hulSes && inde.kanter.horisont
    && !inde.kanter.teori && !inde.kanter.stempel && /horisonten/.test(linjeInde), JSON.stringify({ ind, inde }));
  tjek('Sort hul: i dykket kommer man (set fra linsen) tæt på, og skyggen vokser ud over billedet, før det tones sort',
    tæt.tilstand === 'ind' && tæt.linse.skala > 3 * før.linse.skala && tæt.linse.skygge.r > 250, JSON.stringify(tæt.linse));
  await page.click('#gaadeTrin .fl-gæt[data-gaet="0"]'); // "Målt" er forkert, men stemplet viser sandheden: GÆT
  const svar = (await S(2)).kanter;
  tjek('G4c trin 2: efter gættet GÆT og teorien som stiplet tekst (67 sekunder og "uendelig"), og stregen toner ud før midten (intet punkt)',
    svar.stempel && svar.teori && svar.tekster.length === 2 && svar.slut > 0.3 && svar.sidsteLys < 0.01, JSON.stringify(svar));
  await page.click('#gaadeTrin .fl-næste');
  const s1 = await S(0.3);
  const l1 = s1.lisa;
  await page.waitForTimeout(500); // (nogle billeder tegnes)
  const s2 = await S(1);
  const l2 = s2.lisa;
  tjek('Sort hul: i LISA ses hullet ikke, og linsen tegnes ikke', !s1.hulSes && !s2.hulSes && s2.linse.tegnet === s1.linse.tegnet, JSON.stringify([s1.linse, s2.linse]));
  await page.click('#gaadeTrin .fl-næste');
  await page.click('#gaadeTrin .fl-næste');
  const ven = await T(() => document.getElementById('gaadeLinje').textContent);
  tjek('G4c trin 3: LISA er tre satellitter ca. 20° bag Jorden, armene bliver længere og kortere, og til sidst "Sig det til en ven"',
    l1?.ses && l1.sonder === 3 && l1.bag === 20 && l2.bølget > 0.02 && ven.startsWith('Sig det til en ven: Sorte huller er målt'), JSON.stringify({ l1, l2, ven }));
  await ctx.close();
}

// Fuld grafik (med komponisten): kantudglatning kun i Gåderne, slået fra igen, når man går
{
  const fb = await chromium.launch({ args: ARGS, fuldGrafik: true });
  const page = await (await fb.newContext({ viewport: { width: 1024, height: 700 } })).newPage();
  page.on('pageerror', (e) => fejl.push('fuld grafik: ' + e.message));
  await page.goto(`${ADRESSE}/?test#gaader`);
  await page.waitForFunction(() => window.atomlabTest?.gaader?.skinne?.()?.vist?.(), null, { timeout: 60000 });
  const inde = await page.evaluate(() => atomlabTest.gaader.prøver());
  await page.evaluate(() => { location.hash = '#'; });
  await page.waitForFunction(() => document.querySelector('#gaader.skjult'), null, { timeout: 20000 });
  const ude = await page.evaluate(() => atomlabTest.gaader.prøver());
  tjek('skarpere: kantudglatning (4 prøver på pc) kun i Gåderne, væk igen i menuen', inde === 4 && ude === 0, JSON.stringify({ inde, ude }));
  // Sort hul som i Kosmos (22. november 2026): Skyggen er sort med gløden (før brunlig), og den bøjede himmel om hullet ses
  await page.evaluate(() => { location.hash = '#gaader'; });
  await page.waitForFunction(() => window.atomlabTest?.gaader?.skinne?.()?.vist?.(), null, { timeout: 60000 });
  await page.evaluate(() => atomlabTest.gaader.visGåde('sorthul'));
  await page.waitForFunction(() => (atomlabTest.gaader.scene()?.scene()?.linse?.tegnet ?? 0) > 3, null, { timeout: 60000 });
  const sk = await page.evaluate(() => atomlabTest.gaader.scene().scene().linse.skygge);
  // Den øverste del af skyggen (skivens forreste del går hen over midten, som i Kosmos)
  const r = Math.max(2, Math.round(sk.r * 0.15));
  const billede = await page.screenshot({ clip: { x: Math.round(sk.x - r), y: Math.round(sk.y - sk.r * 0.6 - r), width: 2 * r, height: 2 * r } });
  const lys = await page.evaluate(async (b64) => {
    const img = new Image();
    img.src = 'data:image/png;base64,' + b64;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.width; c.height = img.height;
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    let sum = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) { sum += Math.max(d[i], d[i + 1], d[i + 2]); n++; }
    return sum / n;
  }, billede.toString('base64'));
  tjek('Sort hul (fuld grafik): skyggen er sort over skiven (gennemsnit under 8 af 255)', lys < 8, JSON.stringify({ sk, lys }));
  await fb.close();
}

// Shaderne på forhånd (Småting · Ydelse, 29. november 2026): Kan browseren oversætte i baggrunden, er kortets scene skjult,
// til shaderne er klar (højst VENT_SHADERE s), og vises så. Testbrowseren kan ikke, så her lader vi, som om den kan: Dens
// programmer bliver aldrig "klar", så ventetiden løber ud. Scenens fil hentes, når flyvningen ind starter.
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '#gaader');
  await vent(page, påSkinne, null, 15000);
  await page.evaluate(async () => {
    const { verden } = await import('/js/scene3d.js');
    const e = verden.renderer.extensions;
    const har = e.has.bind(e);
    e.has = (n) => n === 'KHR_parallel_shader_compile' || har(n);
  });
  await page.click('#gaaderInd');
  const hentet = await vent(page, () => !atomlabTest.gaader.vist() && performance.getEntriesByType('resource').some((r) => r.name.endsWith('/js/gaader/antistof.js')), null, 1000);
  const skjult = await vent(page, () => atomlabTest.gaader.scene()?.klar() && !atomlabTest.gaader.scene().vist(), null, 15000);
  const vist = await vent(page, () => atomlabTest.gaader.scene()?.vist(), null, 4000);
  tjek('shaderne på forhånd: scenens fil hentes under flyvningen ind, og scenen er skjult, til shaderne er klar, og vises så', hentet && skjult && vist, JSON.stringify({ hentet, skjult, vist }));
  await ctx.close();
}

// Sort hul åbnet direkte (fra Kosmos eller Ordbogen) på en pc, hvor linsens shader er 6 s om at blive oversat: Kortet og linjen kan bruges imens, og
// siden venter aldrig på shaderen (26. december 2026, før frøs den 1-2 s). Linjen kommer først efter 1,5 s og kun, hvis shaderen ikke er klar. Derfor er
// shaderen her 6 s om det: Med 2,5 s stod linjen der kun i ca. 1 s, og det kunne testen nå at overse, når maskinen havde travlt (2. januar 2027)
{
  const ctx = await b.newContext({ viewport: { width: 640, height: 400 } });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  await page.addInitScript(langsomOversættelse, { linse: 6000, andre: 40 });
  await page.goto(`${ADRESSE}/?test#gaader`);
  await vent(page, påSkinne, null, 15000);
  await page.evaluate(() => atomlabTest.gaader.visGåde('sorthul'));
  const sagt = await vent(page, () => document.getElementById('gaadeLinje').textContent.startsWith('Et øjeblik') && atomlabTest.gaader.scene().scene().linse.tegnet === 0, null, 8000);
  const vist = await vent(page, () => atomlabTest.gaader.scene()?.scene()?.linse?.tegnet > 0 && !document.getElementById('gaadeLinje').textContent.startsWith('Et øjeblik'), null, 15000);
  const hak = await page.evaluate(() => window.langsomHak);
  tjek('Sort hul: linsen vises først, når dens shader er klar, og siden fryser ikke imens', sagt && vist && !hak.length, JSON.stringify({ sagt, vist, hak }));
  await ctx.close();
}

// Skinnens lampe med det sorte hul (Småting, 6. december 2026): Med oversættelse i baggrunden tegnes lampen først, når
// linsens shadere er klar (ellers ventede hovedtråden på dem, da Gåderne blev åbnet fra menuen). Som ovenfor lader vi,
// som om testbrowseren kan, så ventetiden (her 3 s) løber ud.
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '');
  await page.evaluate(async () => {
    const { verden } = await import('/js/scene3d.js');
    const e = verden.renderer.extensions;
    const har = e.has.bind(e);
    e.has = (n) => n === 'KHR_parallel_shader_compile' || har(n);
    (await import('/js/gaader/lys.js')).VENT_LAMPE.sek = 3;
    location.hash = '#gaader';
  });
  await vent(page, () => atomlabTest.gaader.skinne()?.lampe('sorthul'), null, 15000);
  const før = await page.evaluate(() => atomlabTest.gaader.skinne().lampe('sorthul'));
  const klar = await vent(page, () => atomlabTest.gaader.skinne().lampe('sorthul').klar, null, 10000);
  tjek('shaderne på forhånd: skinnens lampe med det sorte hul tegnes ikke, før linsens shadere er klar, og vises så',
    før?.klar === false && før.tegnet === 0 && klar, JSON.stringify({ før, klar }));
  await ctx.close();
}

tjek('ingen fejl i konsollen', fejl.length === 0, fejl.join('\n'));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
