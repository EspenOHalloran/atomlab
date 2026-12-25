// Opdagelserne (#opdagelser, docs/plan-videnskabsfolk.md, afsnit 7): listen over bøgerne i Node (test 1, også siderne og "Om" fra H4), og i browseren,
// at delen åbner fra menuen og som første skærm uden fejl (test 3), hylden med Huygens og to grå rygge (et tryk stiller bogens spørgsmål),
// forsiden og bladringen (knapper, piletaster, stryg og Esc), og at telefon og tablet på højkant ikke får noget, der
// ligger uden for skærmen (test 8). H1 16. november 2026. H2 (fortællingen som forløb, test 4 og 5) samme dag. Einsteins
// forside (E1, 21. november 2026) i test 1, 3 og 8. Rømers forside (R1, 27. november 2026) i test 1, 3 og 8. Galileis forside (G1, 20. december 2026) i test 1, 3 og 8. Newtons forside (N1, 22. december 2026) i test 1, 3 og 8. Ørsteds forside (Ø1, 23. december 2026) i test 1, 3 og 8. Bohrs forside (B1, 24. december 2026) i test 1, 3 og 8. Curies forside (C1, samme dag) i test 1, 3 og 8. Galileis tur (G2, samme dag) i test 4, 5 og 8. Galileis gåde, bogen og "Om Galilei" (G3, 21. december 2026) i test 6 og 8. Rømers tur (R2, 28. november 2026) i test 4, 5 og 8. Rømers gåde, tidsskriftet og "Om Rømer" (R3, 28. november 2026) i test 6 og 8. Einsteins ligning om tiden (E3, 22. november 2026) i test 1, 7 og 8.
// Energien og tyngden (E4, samme dag) i test 1, 7 og 8. "Om Einstein" og links begge veje (E5, samme dag) i test 1, 6 og 7.
import { chromium, ADRESSE, ARGS, læsSlutKort, åbnTekst } from './hjaelp.mjs';
// "Det så du" er kortet midt i bogen i to sider (opsamlingen, M8): kernesætningen og "Hvorfor er det spændende?" på
// side 1, "Hvad betød det?", slutTekst og vejene på side 2. Bagefter står side 2 fremme, så vejene kan trykkes
const læsSlutBog = async (page) => {
  await page.waitForTimeout(400);
  const k = await læsSlutKort(page, 'opdagelser');
  return { tekst: k.side1?.tekst, lille: k.lille, veje: k.veje, vej: k.veje.at(-1), ok: k.ok };
};
import { BØGER, bogMed, byggede, påHylden as hyldensBøger, rygLinje, KOMMENDE_PÅ_HYLDEN } from '../js/data/opdagelser.js';
import { SKÆRME } from '../js/skaerme.js';
import { existsSync, readFileSync } from 'node:fs';
import { forløbMed, forløbI } from '../js/data/forloeb/liste.js';
import { ORDBOG } from '../js/data/ordbog.js';
import { CITATER } from '../js/data/citater.js';
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const PROJEKT = new URL('../', import.meta.url).pathname;

// ---------- Uden browser: listen (test 1) ----------
const fejlListe = [];
const år = BØGER.map((b) => b.år);
if (BØGER.length !== 10) fejlListe.push(`${BØGER.length} bøger`);
if (år.some((a, i) => i && a < år[i - 1])) fejlListe.push('ikke i årets rækkefølge');
if (new Set(BØGER.map((b) => b.id)).size !== 10) fejlListe.push('to bøger med samme id');
for (const b of BØGER) {
  if (!b.navn || !b.kort || !b.ejefald || !b.om || !(b.år > 1500 && b.år < 2000)) fejlListe.push(`${b.id}: felterne`);
}
// Hylden (E20 fund 6): de byggede og højst to grå rygge, der hver stiller deres spørgsmål
const hylden = hyldensBøger();
if (hylden.filter((b) => !b.bygget).length > KOMMENDE_PÅ_HYLDEN || KOMMENDE_PÅ_HYLDEN > 2) fejlListe.push('for mange grå rygge');
for (const b of hylden.filter((x) => !x.bygget)) if (!b.spørgsmål?.endsWith('?') || /senere/i.test(rygLinje(b))) fejlListe.push(`${b.id}: spørgsmålet`);
for (const b of byggede()) {
  if (!b.titel || !b.stil?.papir || !b.stil?.blæk || !b.stil?.skrift || !b.stil?.ryg) fejlListe.push(`${b.id}: stilen`);
  if (!existsSync(PROJEKT + b.portræt)) fejlListe.push(`${b.id}: portrættet findes ikke`);
  const t = await b.tekster();
  if (t.OPSLAG[0]?.slags !== 'forside' || !t.FORSIDE?.spørgsmål || !t.FORSIDE?.portrætAlt) fejlListe.push(`${b.id}: forsiden`);
  if (!t.OPSLAG.every((o) => ['forside', 'scene', 'sider', 'ligning', 'om'].includes(o.slags) && o.id)) fejlListe.push(`${b.id}: et opslag af ukendt slags`);
  // Opslag med en ligning (E3): siden findes, højst to glødende steder inden for siden og med tysk og dansk, og lagene
  for (const o of t.OPSLAG.filter((x) => x.slags === 'ligning')) {
    const L = t.LIGNINGER?.[o.ligning];
    if (!L?.forord?.tekst || !existsSync(PROJEKT + L.side.fil) || !L.side.alt || !L.side.linjer?.length || !L.ligning?.led?.length || !L.regn?.valg?.some((v) => v.rigtig)
      || !L.linjer?.rækker?.length || !L.nørd?.punkter?.length || !L.ærligt?.punkter?.length || !L.seSelv?.gaa) fejlListe.push(`${b.id}: opslaget ${o.id}`);
    if (!L?.steder?.length || L.steder.length > 2 || L.steder.some((x) => !x.tysk || !x.dansk || !x.kort || !x.felter.length
      || !L.side.linjer.some((l) => l.sted === x.id)
      || x.felter.some(([v, oo, br, h]) => v < 0 || oo < 0 || br <= 0 || h <= 0 || v + br > 100 || oo + h > 100))) fejlListe.push(`${b.id}: de glødende steder i ${o.id}`);
  }
  // "Om …" (H4): budgettet fra planen (højst to tal og fire spørgsmål, "Vil du vide mere?" og "Ærligt talt")
  if (t.OPSLAG.some((o) => o.slags === 'om') && (!t.OM?.navn || !t.OM.tal?.length || t.OM.tal.length > 2 || !t.OM.hvorfor?.length || t.OM.hvorfor.length > 4
    || t.OM.hvorfor.some((h) => !h.spørgsmål || !h.svar) || !t.OM.nørd?.punkter?.length || !t.OM.ærligt?.punkter?.length
    || (t.OM.sætninger.match(/[.!?](\s|$)/g) ?? []).length > 3)) fejlListe.push(`${b.id}: "Om" holder ikke budgettet`);
  if (t.OPSLAG.some((o) => o.slags === 'om') && t.OPSLAG.at(-1)?.slags !== 'om') fejlListe.push(`${b.id}: "Om" er ikke det sidste opslag`);
  // Bogen selv (H4): højst fire sider, der findes, og højst seks glødende steder, der ligger inden for siden
  if (t.OPSLAG.some((o) => o.slags === 'sider')) {
    const sider = t.BOGEN?.sider ?? [];
    const steder = sider.flatMap((s) => s.steder);
    // Højst fire sider og seks steder. Galilei har fem sider (jeres svar 20. december 2026) og otte steder (tabellen i drejebogen
    // afsnit 7), Newton har fire sider og otte steder og Ørsted fire og ni (deres drejebøger afsnit 7). Curie har fire og elleve (drejebogen afsnit 9)
    const [højstSider, højstSteder] = { galilei: [5, 8], newton: [4, 8], oersted: [4, 9], curie: [4, 11] }[b.id] ?? [4, 6];
    if (!sider.length || sider.length > højstSider || sider.some((s) => (s.ark ? !t.BOGEN.mærke : !existsSync(PROJEKT + s.fil) || !s.alt || !s.b || !s.h))) fejlListe.push(`${b.id}: siderne`);
    if (!steder.length || steder.length > højstSteder || steder.some((x) => !x.latin || !x.dansk || (!x.felter.length && !sider.every((s) => s.ark)) // på Bohrs ark er stederne selv knapper (B7)
      || x.felter.some(([v, o, br, h]) => v < 0 || o < 0 || br <= 0 || h <= 0 || v + br > 100 || o + h > 100))) fejlListe.push(`${b.id}: de glødende steder`);
  }
}
tjek('listen: ti bøger i årets rækkefølge med navn og år, hylden har højst to grå rygge med et spørgsmål, og en bygget bog har titel, stil, portræt, forside og kun byggede opslag', !fejlListe.length, fejlListe.join('; '));
tjek('Tycho, Galilei, Huygens, Rømer, Newton, Ørsted, Curie, Einstein og Bohr er de byggede bøger, og delen står i Biblioteket efter Gåderne med status prøve',
  byggede().map((b) => b.id).join() === 'tycho,galilei,huygens,roemer,newton,oersted,curie,einstein,bohr' && bogMed('huygens').år === 1656 && bogMed('tycho').år === 1572
  && SKÆRME.findIndex((s) => s.id === 'opdagelser') === SKÆRME.findIndex((s) => s.id === 'gaader') + 1
  && SKÆRME.find((s) => s.id === 'opdagelser')?.status === 'prøve' && SKÆRME.find((s) => s.id === 'opdagelser')?.verden === 'biblioteket');
// Fortællingens forløb (H2, test 4 i planen): tre trin med kapitel, gæt og korte tekster, og fagordene findes i Ordbogen
{
  const fl = forløbMed(bogMed('huygens').forløb);
  const ord = (t) => (t ?? '').split(/\s+/).filter(Boolean).length;
  const fejlFl = [];
  if (!fl || fl.del !== 'opdagelser' || forløbI('opdagelser').length !== 9) fejlFl.push('forløbet findes ikke i listen'); // Huygens, Tycho, Rømer (R2), Einstein, Galilei (G2), Newton (N2), Ørsted (Ø2), Bohr (B2) og Curie (C2)
  else {
    if (fl.trin.map((t) => t.id).join() !== 'linse,naetter,kanten,annulo') fejlFl.push('trinene');
    for (const t of fl.trin) {
      if (!t.kapitel || ord(t.spørg) > 16 || ord(t.så) > 22 || Boolean(t.gæt) !== (t.id === 'kanten') || (t.mere && !t.mereSpørg)) fejlFl.push(`${t.id}: teksterne`);
      for (const o of t.ord ?? []) if (!ORDBOG.some((x) => x.id === o)) fejlFl.push(`${t.id}: ordet ${o} mangler i Ordbogen`);
    }
    if (!fl.kernesætning.includes('tynd, flad ring')) fejlFl.push('kernesætningen');
  }
  const t = await bogMed('huygens').tekster();
  if (t.OPSLAG.find((o) => o.id === 'fortaelling')?.slags !== 'scene' || !t.FRI?.igen) fejlFl.push('opslaget');
  // Introduktionen før gåden (fund 18. november 2026): højst fem sætninger, årstallet, de 62 bogstaver og ordet anagram,
  // og turens trin 4 siger, hvorfor han ikke bare fortalte det
  {
    const f = t.GÅDE.forord;
    const sætninger = (f?.tekst.match(/[.!?](\s|$)/g) ?? []).length;
    const trin4 = fl?.trin.find((x) => x.id === 'annulo');
    tjek('introduktionen til hemmeligheden: 1656, 62 bogstaver, anagram, højst fem sætninger og ingen alder på 25, og trin 4 siger, at ringen ikke ses lige nu',
      f && /1656/.test(f.sted) && /62/.test(f.tekst) && /anagram/.test(f.tekst) && sætninger <= 5 && !/\b25\b/.test(f.tekst) && /1659/.test(f.lille) && /ses ikke/.test(trin4?.spørg), JSON.stringify({ sætninger, spørg: trin4?.spørg }));
  }
  // Den røde tråd (jeres ønske 18. november 2026): forsiden introducerer ham og mysteriet (alderen står kun dér), og
  // hvert opslag peger videre: "Det så du" til hemmeligheden, gåden til bogen, siderne som en sti og "Om" til Saturn
  {
    const i = t.FORSIDE.intro;
    const sætninger = (i?.tekst.match(/[.!?](\s|$)/g) ?? []).length;
    tjek('den røde tråd: forsiden har introduktionen (Haag 1655, Galilei 1610, 45 år, Huygens på 25, højst fire sætninger), og alderen står kun dér',
      i && /1655/.test(i.sted) && /Galilei/.test(i.tekst) && /1610/.test(i.tekst) && /45 år/.test(i.tekst) && /Huygens/.test(i.tekst) && /\b25\b/.test(i.tekst) && sætninger <= 4
      && !/\b2[56]\b/.test(t.GÅDE.forord.tekst), JSON.stringify({ sætninger }));
    tjek('den røde tråd: hver side peger videre (hemmeligheden, bogen, "Næste side" og "Havde han ret?", og "Om" har Saturn fra kanten som sin knap)',
      /ANNULO/.test(t.VEJE.sætning) && !/1659/.test(t.VEJE.sætning) && t.GÅDE.videre && t.BOGEN.intro && t.BOGEN.næste && t.BOGEN.sidst?.endsWith('?')
      && t.BOGEN.sider.every((s) => s.om) && t.OM.knap?.gaa === 'solsystem:saturn:kanten' && /Huygens havde ret/.test(t.OM.sætninger));
  }
  tjek('fortællingen: forløbet "Saturns ører" har fire trin med kapitel, ét gæt (trin 3, B4) og korte tekster, og "linse" og "anagram" står i Ordbogen', !fejlFl.length, fejlFl.join('; '));
  // Test 2 (planen afsnit 7): Anagrammets 62 bogstaver passer præcist med sætningen, i 17 bunker, og ordene giver sætningen
  const A = t.ANAGRAM;
  const sorter = (x) => [...x].sort().join('');
  const iBunker = t.bunker(A.række);
  tjek('anagrammet: de 62 bogstaver i 17 bunker passer præcist med sætningen, og de otte ord giver sætningen (og den danske er den samme som citatet ved Saturn)',
    sorter(t.bogstaver(A.række)) === sorter(t.bogstaver(A.sætning)) && t.bogstaver(A.række).length === 62 && iBunker.length === 17
    && iBunker.reduce((n, [, k]) => n + k, 0) === 62 && A.ord.length === 8 && t.bogstaver(A.ord.map((o) => o.latin).join('')).join('') === t.bogstaver(A.sætning).join('')
    && A.ord.every((o) => o.dansk) && A.ord[0].latin === A.nøgle && A.dansk === CITATER.huygensSaturn.tekst, JSON.stringify(iBunker));
}
// Tychos forside (T1, docs/drejebog-tycho.md afsnit 4): introduktionen (Herrevad, november 1572, 25 år, højst fem
// sætninger og et spørgsmål til sidst) og W'et efter de rigtige pladser: Kaph og Segin lige højt, og den nye stjerne over
// hele W'et (ikke en tegning med øjet)
{
  const t = await bogMed('tycho').tekster();
  const i = t.FORSIDE.intro;
  const sætninger = (i?.tekst.match(/[.!?](\s|$)/g) ?? []).length;
  const st = Object.fromEntries(t.FORSIDE.kort.stjerner.map((x) => [x.id, x]));
  const w = ['segin', 'ruchbah', 'gamma', 'schedar', 'kaph'].map((id) => st[id]);
  const erW = w.every(Boolean) && w.every((x, k) => !k || x.x > w[k - 1].x) && w[1].y < w[0].y && w[1].y < w[2].y && w[3].y < w[2].y && w[3].y < w[4].y;
  tjek('Tychos forside: introduktionen (Herrevad 1572, 25 år, højst fem sætninger, slutter med et spørgsmål), og tegningen er et W efter de rigtige pladser med den nye stjerne øverst',
    /Herrevad/.test(i?.sted) && /1572/.test(i?.sted) && /\b25\b/.test(i?.tekst) && /Tycho Brahe/.test(i?.tekst) && sætninger <= 5 && i.tekst.endsWith('?')
    && t.FORSIDE.spørgsmål === bogMed('tycho').spørgsmål && t.OPSLAG[0].slags === 'forside' && erW && Math.abs(st.kaph.y - st.segin.y) < 0.3
    && w.every((x) => st.ny.y > x.y + 2) && t.FORSIDE.kort.stjerner.length === 6 && t.FORSIDE.kort.alt,
    JSON.stringify({ sætninger, w: w.map((x) => x && [x.x.toFixed(1), x.y.toFixed(1)]), ny: st.ny && [st.ny.x.toFixed(1), st.ny.y.toFixed(1)] }));
}
// Tychos tur (T2, drejebogen afsnit 5, test 4): fem trin (trin 2 delt i to 20. november 2026) med kapitel og ét gæt
// (højt og lavt, B4, docs/plan-faerre-gaet.md PR 7), højst to sætninger i hver
// Så, ordene i Ordbogen, og himlen over Herrevad: højst ca. 82° og lavest ca. 30°, og spøgelset (lige så tæt på som
// Månen) er næsten en grad anderledes fra højt til lavt (Tycho: 58½′ med 52 jordradier)
{
  const fl = forløbMed(bogMed('tycho').forløb);
  const t = await bogMed('tycho').tekster();
  const sætn = (x) => (x?.match(/[.!?](\s|$)/g) ?? []).length;
  const fejlT = [];
  if (!fl || fl.del !== 'opdagelser' || fl.trin.map((x) => x.id).join() !== 'stjernen,tommel,parallakse,hoejt,falmer') fejlT.push('trinene');
  for (const x of fl?.trin ?? []) {
    if (!x.kapitel || !x.gør || sætn(x.så) > 2 || sætn(x.spørg) > 3) fejlT.push(`${x.id}: teksterne`);
    if (Boolean(x.gæt) !== (x.id === 'hoejt') || (x.gæt && !(x.gæt.valg.length === 3 && x.gæt.valg.every((v) => v.svar) && x.gæt.valg.filter((v) => v.svar === 'Rigtigt gættet!').length === 1))) fejlT.push(`${x.id}: gættet`);
    for (const o of x.ord ?? []) if (!ORDBOG.some((y) => y.id === o && y.kunI)) fejlT.push(`${x.id}: ordet ${o}`);
  }
  const trinMed = (id) => fl?.trin.find((x) => x.id === id);
  // Tommelfingeren forklarer parallakse (forskydning) første gang, og Jorden og Månen siger, hvad man skal kigge efter
  if (!/parallakse \(forskydning\)/.test(trinMed('tommel')?.så) || !trinMed('tommel')?.ord.includes('parallakse')
    || !/Flyt Tycho/.test(trinMed('parallakse')?.gør) || !/Skift øje/.test(trinMed('tommel')?.gør)
    // B20 (30. november 2026): "Kig efter: …" står som mærke under tegningen, ikke i gør, og parallaksen har sit "Hvorfor …?"
    || fl.trin.some((x) => /Kig efter/.test(x.gør)) || !trinMed('parallakse')?.mereSpørg || !trinMed('parallakse')?.mere) fejlT.push('tommelfingeren og Månen');
  if (!/langt bag Månen/.test(fl?.kernesætning) || !/7° 55′/.test(trinMed('hoejt')?.så) || /samme nat/.test(JSON.stringify(fl))) fejlT.push('kernesætningen eller 7° 55′');
  if (t.OPSLAG.find((o) => o.id === 'fortaelling')?.slags !== 'scene' || t.FRI.kapitler.length !== 4 || !t.VEJE.veje.find((v) => v.igen)) fejlT.push('opslaget');
  const op = t.måling(t.højestVed(t.NY_STJERNE)), ned = t.måling(t.højestVed(t.NY_STJERNE) + 180);
  const forskel = (op.spøgelse - ned.spøgelse) * 60;
  if (Math.abs(op.højde - 82) > 1 || Math.abs(ned.højde - 30.2) > 1 || t.grader(op.afstand) !== '7° 55′' || forskel < 45 || forskel > 65) fejlT.push(`himlen ${op.højde} ${ned.højde} ${forskel}`);
  // Tycho selv (Progymnasmata): i februar 1574 som de svageste stjerner, og væk i marts (eftersynet, fund 3)
  const månedMed = (navn) => t.MÅNEDER.find((m) => m.navn === navn);
  if (t.MÅNEDER[0].navn !== 'november 1572' || !(månedMed('februar 1574')?.mag < 6) || t.MÅNEDER.at(-1).navn !== 'marts 1574' || !/^Væk/.test(t.MÅNEDER.at(-1).tekst) || !/1574/.test(t.MÅNEDER[t.MÅNED_MÅL].navn) || t.MÅNEDER.some((m, i) => i && m.mag < t.MÅNEDER[i - 1].mag)) fejlT.push('månederne');
  tjek('Tychos tur: fem trin (stjernen, tommelfingeren, Jorden og Månen, højt og lavt, stjernen falmer) med korte tekster og ordene i Ordbogen, og himlen over Herrevad giver 7° 55′ hele vejen og et spøgelse, der er næsten en grad anderledes',
    !fejlT.length, fejlT.join('; '));
}
// Tychos gåde, bogen og "Om Tycho" (T3, drejebogen afsnit 6-8, test 6): De tre cirkler med Tychos tal mødes inden for
// 10′ af resten af supernovaen, G og D mødes to steder på kortet, og kun det ene ligger på B's cirkel (det, man selv
// finder). Nutidens tal passer med udregningen, og vejene, siderne og "Om" hænger sammen (den røde tråd)
{
  const t = await bogMed('tycho').tekster();
  const st = (id) => t.CASSIOPEIA.find((x) => x.id === id);
  const c = Object.fromEntries(t.TYCHOS_TAL.map((x) => [x.tycho, [st(x.id), t.talGrader(x)]]));
  const møde = (a, b) => t.mødes(c[a][0], c[a][1], c[b][0], c[b][1]);
  const nær = (p) => t.afstand(p, t.NY_STJERNE) * 60;
  const ved = [['B', 'G'], ['B', 'D'], ['G', 'D']].map(([a, b]) => Math.min(...møde(a, b).map(nær)));
  const gd = møde('G', 'D');
  const påB = gd.map((p) => Math.abs(t.afstand(p, c.B[0]) - c.B[1]) * 60);
  const minutter = (txt) => { const [g, m] = txt.match(/\d+/g).map(Number); return g * 60 + m; };
  const iDag = t.TYCHOS_TAL.map((x) => Math.abs(t.afstand(st(x.id), t.NY_STJERNE) * 60 - minutter(x.iDag)));
  const rund = t.cirkel(st('gamma'), 5, 12).every((p) => Math.abs(t.afstand(p, st('gamma')) - 5) < 1e-6);
  const opslag = t.OPSLAG.map((o) => o.id).join();
  const ærligt = t.OM.ærligt.punkter.join(' ');
  tjek('Tychos gåde: de tre cirkler mødes inden for 10′ af supernovaens rest, G og D mødes to steder, og kun det ene ligger på Schedirs cirkel, og nutidens tal passer med udregningen',
    ved.every((m) => m < 10) && gd.length === 2 && påB.filter((m) => m < 10).length === 1 && påB.some((m) => m > 60) && iDag.every((m) => m <= 1) && rund
    && /Knudstrup/.test(t.GÅDE.forord.sted) && /komet/.test(t.GÅDE.forord.tekst),
    JSON.stringify({ ved, påB, iDag }));
  tjek('Tychos bog: forside, tur, gåde, bogen fra 1573 og "Om Tycho" i den rækkefølge, gåden er den vigtige vej, fire sider (aftenen, kortet, brevet og farven) og Gør det selv ved Hvid dværg, og Ærligt talt har turens snyd',
    opslag === 'forside,fortaelling,gaaden,bogen,om' && t.VEJE.veje.find((v) => v.primær)?.opslag === 'gaaden' && t.BOGEN.sider.map((x) => x.id).join() === 'a,b1b,brevet,d2'
    && t.BOGEN.linjer.rækker.every((x) => t.BOGEN.sider.some((y) => y.id === x.side)) && t.OM.knap.gaa === 'kosmos:hviddvaerg' && t.OM.knap.linje
    && t.OM.ekstra?.gaa === 'kosmos:betelgeuse' && /Betelgeuse ?$/.test(t.OM.ekstra.tekst) && /type Ia/.test(t.OM.ekstra.linje) && /kæmpestjerne/.test(t.OM.ekstra.linje) && /ingen ved/.test(t.OM.ekstra.linje) && (t.OM.ekstra.linje.match(/[.!?](\s|$)/g) ?? []).length === 1
    && /passer/.test(ærligt) && /Klostertaget/.test(ærligt) && /60 gange Jordens radius/.test(ærligt) && /21\. november/.test(ærligt) && /tredje tal/.test(ærligt)
    && CITATER.tycho?.bog?.id === 'tycho',
    opslag);
}
// "Om Einstein" og links begge veje (E5, drejebogen afsnit 10 og 12): bogens sidste opslag, Gør det selv i Rejsen i tid
// (dér er det "du", der flyver, og tvillingen bliver hjemme), Mileva Marić-linjen og turens snyd i Ærligt talt, og
// citatet og Stjerneovnen linker til opslaget om energien
{
  const t = await bogMed('einstein').tekster();
  const ærligt = t.OM.ærligt.punkter.join(' ');
  const html = readFileSync(PROJEKT + 'index.html', 'utf8');
  tjek('"Om Einstein": sidste opslag efter tyngden, 26 år og 38 milliontedele sekund, Rejsen i tid med dig og tvillingen, Mileva Marić og turens snyd i Ærligt talt, og citatet og Stjerneovnen linker til energien',
    t.OPSLAG.map((o) => o.id).join() === 'forside,fortaelling,tiden,energien,tyngden,om' && t.LIGNINGER.tyngden.videre === 'Havde han ret?'
    && t.OM.tal[0].tal === '26 år' && /^38 /.test(t.OM.tal[1].tal) && t.OM.knap.gaa === 'kosmos:tid' && /dig/.test(t.OM.knap.linje) && /tvilling/.test(t.OM.knap.linje) && /904/.test(t.OM.knap.linje)
    && /Mileva Marić/.test(ærligt) && /målte ikke selv/.test(ærligt) && /10 millioner/.test(ærligt) && /6 millioner km/.test(ærligt) && !/fysikeren Mileva/.test(ærligt)
    && CITATER.einsteinEnergi?.bog?.id === 'einstein:energien' && html.includes('data-gaa="opdagelser:einstein:energien"'));
}
tjek('skriften og licensen ligger i fonts/', existsSync(PROJEKT + 'fonts/atomlab-fell.woff2') && existsSync(PROJEKT + 'fonts/OFL.txt'));

// Einsteins forside (E1, docs/drejebog-einstein.md afsnit 3, 4 og 11): spørgsmålet er bogens røde tråd, introduktionen
// (Bern 1905, 26 år, de to regler, højst fem sætninger og et spørgsmål til sidst), vignetten (uret viser 7 som Einsteins
// tog på s. 893, bogstaverne t og V), portrættet og skriften med licensen og kilden
{
  const e = bogMed('einstein');
  const t = await e.tekster();
  const i = t.FORSIDE.intro;
  const sætninger = (i?.tekst.match(/[.!?](\s|$)/g) ?? []).length;
  const læs = (f) => (existsSync(PROJEKT + f) ? readFileSync(PROJEKT + f, 'utf8') : '');
  tjek('Einsteins forside: spørgsmålet "Hvad sker der, når lyset er lige hurtigt for alle?", introduktionen (Bern 1905, 26 år, de to regler, højst fem sætninger, slutter med et spørgsmål) og vignetten med uret på 7, t og V',
    e.spørgsmål === 'Hvad sker der, når lyset er lige hurtigt for alle?' && t.FORSIDE.spørgsmål === e.spørgsmål && /Bern/.test(i?.sted) && /1905/.test(i?.sted)
    && /\b26\b/.test(i?.tekst) && /Albert Einstein/.test(i?.tekst) && /tomme rum/.test(i?.tekst) && /jævnt/.test(i?.tekst) && sætninger <= 5 && i.tekst.endsWith('?')
    && t.FORSIDE.vignet?.klokken === 7 && t.FORSIDE.vignet.tid === 't' && t.FORSIDE.vignet.lys === 'V' && t.FORSIDE.vignet.alt && /omkring 42/.test(t.FORSIDE.portrætTekst)
    && t.OPSLAG[0].slags === 'forside',
    JSON.stringify({ sætninger }));
  tjek('Einsteins bog: ryggen er bordeaux med sølv, skriften er Old Standard (almindelig og kursiv, OFL), og portrættet og skriften står i KILDER.md',
    e.stil.ryg === '#4a1f2a' && e.stil.rygKant === '#b8b8b8' && /AtomLab Old Standard/.test(e.stil.skrift)
    && ['fonts/atomlab-oldstandard.woff2', 'fonts/atomlab-oldstandard-kursiv.woff2'].every((f) => existsSync(PROJEKT + f))
    && /Old Standard Project Authors/.test(læs('fonts/OFL.txt')) && /atomlab-oldstandard\.woff2/.test(læs('fonts/KILDER.md'))
    && /`einstein\.webp`.*Schmutzer/.test(læs('billeder/biblioteket/KILDER.md')));
}

// Einsteins tur (E2, drejebogen afsnit 5, test 4): fire trin med kapitel, to gæt (rundturen og batteriet, ét rigtigt hver), højst to
// sætninger i Så, ordene i Ordbogen (kun i forløbets linje), og regnestykkerne bag turen: 9,9 af 20 sekunder ved 87 %,
// 4 milliardtedele gram, over 4 millioner ton i sekundet for Solen, +45 − 7 = 38 ved GPS-højden (bagud ved rumstationen)
// og ca. 10 km fejl i afstanden til satellitterne efter en dag. "Det så du" har ligningerne som den vigtige vej (vises først, når E3 har bygget opslaget)
{
  const e = bogMed('einstein');
  const t = await e.tekster();
  const fl = forløbMed(e.forløb);
  const fejlE = [];
  if (!fl || fl.del !== 'opdagelser' || !forløbI('opdagelser').includes(fl)) fejlE.push('forløbet');
  if (fl?.trin.map((x) => x.id).join() !== 'toget,rundtur,vaegten,gps') fejlE.push('trinene');
  // Lysuret i rundturens forklaring er prikket (brugerens fund 8. december 2026)
  if (!fl?.trin[1]?.ord.includes('lysur') || !/lysur/.test(fl?.trin[1]?.mere ?? '')) fejlE.push('lysuret i trin 2');
  for (const x of fl?.trin ?? []) {
    if (!x.kapitel || !x.spørg || !x.gør || !x.så) fejlE.push(`${x.id}: teksterne`);
    if ((x.så.replace(/\bca\. /g, 'ca ').match(/[.!?](\s|$)/g) ?? []).length > 2) fejlE.push(`${x.id}: Så er over to sætninger`);
    if (x.gæt && (x.gæt.valg.length < 2 || x.gæt.valg.filter((v) => v.svar === 'Rigtigt gættet!').length !== 1 || x.gæt.valg.some((v) => v.tekst.length > 22))) fejlE.push(`${x.id}: gættet`);
    for (const o of x.ord) {
      const ord = ORDBOG.find((y) => y.id === o);
      if (!ord || (ord.kunI && !ord.kunI.split(',').map((y) => y.trim()).includes('.fl-tekst')) || ord.tekst.length > 260 || !ord.former.some((f) => `${x.spørg} ${x.så} ${x.mere ?? ''}`.toLowerCase().includes(f))) fejlE.push(`${x.id}: ordet ${o}`); // (mere: lysuret, 8. december 2026)
    }
  }
  if (fl?.trin.filter((x) => x.gæt).map((x) => x.id).join() !== 'rundtur,vaegten') fejlE.push('gæt i trin 2 og 3 (B4)');
  // B20 (30. november 2026): korte Spørg, et "Hvorfor …?" i trin 1-3 (højst tre sætninger) og hvorfor i Så i trin 4 (med
  // knappen blev lærredet for lille på telefonen), og E = mc² er delt i Så og "Hvad betyder E = mc²?" med energien i noget,
  // der ligger stille. Opsamlingen siger ikke, at massen "bliver til" energi
  const ordE = (y) => (y ?? '').split(/\s+/).filter(Boolean).length;
  for (const x of fl?.trin ?? []) {
    if (ordE(x.spørg) > 28 || (x.id !== 'gps' && (!x.mereSpørg || !x.mere)) || (x.mere?.replace(/\bca\. /g, 'ca ').match(/[.!?](\s|$)/g) ?? []).length > 3) fejlE.push(`${x.id}: B20`);
  }
  if (!/højden mere end farten/.test(fl?.trin[3].så)) fejlE.push('gps: hvorfor i Så');
  if (!/E = mc²/.test(fl?.trin[2].så) || !/E = mc²/.test(fl?.trin[2].mereSpørg) || !/ligger stille/.test(fl?.trin[2].mere) || /blevet til energi|bliver til energi/.test(JSON.stringify(fl?.opsamling))) fejlE.push('E = mc²');
  if (!/GPS/.test(fl?.kernesætning) || !/E = mc²/.test(fl?.kernesætning) || /intet kan/i.test(fl?.kernesætning)) fejlE.push('kernesætningen');
  if (/stikkontakt/.test(fl?.trin[2].spørg) || !/Lys og varme/.test(fl?.trin[2].spørg) || !/batteri/i.test(fl?.trin[2].spørg)) fejlE.push('batteriet (fælden med lampen i stikkontakten)');
  const tal = {
    lys: t.dansk(t.LYSETS_FART_KMT / 1e6), ur: t.dansk(t.egentid(t.HJEMME, 0.87), 1), gram: t.småGram(t.massetab() * 1000),
    sol: t.solensTabTon() / 1e6, gps: t.gpsTal(t.GPS_HØJDE), lav: t.gpsTal(t.RUMSTATIONEN).iAlt, km: t.gpsFejlKm(),
    lige: Math.abs(t.gpsUr(3200).iAlt) < 0.5,
  };
  if (tal.lys !== '1.079' || tal.ur !== '9,9' || tal.gram !== '0,000 000 004' || !(tal.sol > 4 && tal.sol < 4.4)) fejlE.push('turens tal');
  if (tal.gps.højde !== 45 || tal.gps.fart !== 7 || tal.gps.iAlt !== 38 || tal.lav >= 0 || !(tal.km > 10 && tal.km < 12) || !tal.lige) fejlE.push('GPS-tallene');
  if (t.OPSLAG.map((o) => o.id).join() !== 'forside,fortaelling,tiden,energien,tyngden,om' || t.OPSLAG[1].slags !== 'scene') fejlE.push('opslagene');
  if (t.VEJE.veje[0].opslag !== 'tiden' || !t.VEJE.veje[0].primær || t.VEJE.veje.length !== 3 || t.VEJE.veje[1].fænomen?.join() !== 'kosmos,tid') fejlE.push('vejene');
  if (t.FRI.kapitler.map((k) => k.id).join() !== 'toget,rundtur,vaegten,gps') fejlE.push('laboratoriet');
  tjek('Einsteins tur: fire trin (toget, rundturen, batteriet og GPS-uret) med kapitel og to gæt, ordene i Ordbogen, og tallene: 9,9 af 20 sekunder, 4 milliardtedele gram, +45 − 7 = 38 og ca. 10 km',
    !fejlE.length, `${fejlE.join('; ')} ${JSON.stringify(tal)}`);
}

// Einsteins ligning om tiden (E3, drejebogen afsnit 7): "Regn selv" giver 4,32 s pr. døgn ved 1 % (den lette udgave, og
// 4,3201 med den rigtige), 0,38 mod 0,51 ved 87 %, og 0,000 000 000 37 s ved 100 km/t. Svaret blandt valgene er det
// regnede. Siden er sat linje for linje (33 linjer og tre formler), stederne er linje 9-12 og 27-33, og "Det så du"
// spørger "Men hvordan skrev han det?"
{
  const t = await bogMed('einstein').tekster();
  const L = t.LIGNINGER.tiden;
  const læs = (f) => (existsSync(PROJEKT + f) ? readFileSync(PROJEKT + f, 'utf8') : '');
  const fejlL = [];
  const døgn = t.bagudPrDøgn(L.regn.β), rigtig = t.bagudPrDøgn(L.regn.β, false);
  if (Math.abs(døgn - 4.32) > 0.0005 || Math.abs(rigtig - 4.3201) > 0.0001) fejlL.push(`døgnet: ${døgn} og ${rigtig}`);
  if (t.dansk(t.bagudLet(0.87), 2) !== '0,38' || t.dansk(t.bagudRigtig(0.87), 2) !== '0,51') fejlL.push('87 %');
  if (t.småGram(t.bagudPrDøgn(100 / 3.6 / t.LYSETS_FART), 11) !== '0,000 000 000 37') fejlL.push('100 km/t');
  if (L.regn.valg.find((v) => v.rigtig)?.tekst !== `${t.dansk(døgn, 1)} sekunder` || !L.regn.nørd.tekst.includes('0,38') || !L.regn.nørd.tekst.includes('0,51')) fejlL.push('svaret og nørd-teksten');
  // Regnestykket i ligningen (8. december 2026): svaret passer med uret "Fløjet" i turen ved alle fire farter, og tallene
  // på skærmen regner rigtigt (t · den afrundede rod giver det samme svar med én decimal)
  for (const β of t.URETS_FARTER) {
    const r = t.tidRegnestykke(β), ur = t.dansk(t.egentid(t.HJEMME, β), 1);
    const rod = Number(r.tekster[4].match(/Ca\. ([\d,]+)/)[1].replace(',', '.'));
    if (r.linjer.length !== 6 || r.svar !== ur || t.dansk(t.HJEMME * rod, 1) !== ur || !r.linjer[5].includes(`${ur} s`)) fejlL.push(`regnestykket ved ${β}: ${r.svar}, ${ur}, ${rod}`);
  }
  const r99 = t.tidRegnestykke(0.99);
  if (!r99.tekster[2].endsWith('= 0,9801') || !r99.tekster[3].endsWith('= 0,0199') || !/0,141/.test(r99.tekster[4]) || r99.svar !== '2,8' || !/afrundet/.test(r99.tekster[4])) fejlL.push('regnestykket ved 99 %');
  if (!L.regn.formelStart || L.regn.trin.some((x) => !x.formel) || !/4,3 s/.test(L.regn.formelSvar) || !/0,0001/.test(L.regn.trin[1].formel)) fejlL.push('formlen i "Regn selv"');
  const tekst = L.side.linjer.filter((l) => !l.f);
  const linjeNr = (id) => tekst.map((l, i) => (l.sted === id ? i + 1 : 0)).filter(Boolean);
  if (tekst.length !== 33 || L.side.linjer.filter((l) => l.f).length !== 3) fejlL.push('linjerne på s. 904');
  if (linjeNr('formlen').join() !== '9,10,11,12' || linjeNr('rundturen').join() !== '27,28,29,30,31,32,33') fejlL.push('stedernes linjer');
  if (L.ligning.led.map((x) => x.id).join() !== 't,tau,v,V,brok,kvadrat,enminus,rod' || !L.ligning.led.find((x) => x.id === 'V').idag) fejlL.push('led for led');
  if (t.VEJE.sætning !== 'Men hvordan skrev han det?' || t.VEJE.veje[0].opslag !== 'tiden') fejlL.push('"Det så du"');
  if (!/`einstein-s904\.webp`/.test(læs('billeder/biblioteket/KILDER.md')) || !/`einstein-s641\.webp`/.test(læs('billeder/biblioteket/KILDER.md')) || !existsSync(PROJEKT + 'billeder/biblioteket/einstein-s641.webp')) fejlL.push('KILDER.md og s. 641');
  tjek('Einsteins ligning om tiden: 4,32 s om dagen ved 1 % af lysets fart, 0,38 mod 0,51 ved 87 %, s. 904 sat linje for linje med stederne i linje 9-12 og 27-33, led for led i drejebogens orden, og "Men hvordan skrev han det?"',
    !fejlL.length, fejlL.join('; '));
}
// Einsteins energi og tyngde (E4, drejebogen afsnit 8 og 9): "Regn selv" 2 giver 4,0 · 10⁻¹² kg for lampens time (og 4 · 10⁻⁹ g
// med Einsteins egne tal) og 4,3 · 10⁹ kg/s for Solen, "Regn selv" 3 giver 16, 6 og 10. Siderne er sat linje for linje (s. 641:
// 29 linjer og fire formler, stederne i linje 12-21 og 22-24, s. 845: 21 linjer og ti formler, stederne i linje 1-2 og 9-10),
// led for led i drejebogens orden, s. 845 står i KILDER.md, ordene masse og feltligning er i Ordbogen, og kernesætningen har
// fået sin sidste sætning
{
  const t = await bogMed('einstein').tekster();
  const E = t.LIGNINGER.energien, G = t.LIGNINGER.tyngden;
  const læs = (f) => (existsSync(PROJEKT + f) ? readFileSync(PROJEKT + f, 'utf8') : '');
  const fejl4 = [];
  if (Math.abs(t.massetab() - 4.0e-12) > 0.01e-12) fejl4.push(`lampen: ${t.massetab()}`);
  if (Math.abs(t.einsteinsGram(t.massetab() * t.LYSETS_FART ** 2 * t.ERG_PR_JOULE) - 4.0e-9) > 0.01e-9 || t.einsteinsGram(3.6e12) !== 4e-9) fejl4.push('Einsteins egne tal');
  const sol = t.SOLEN_W / t.LYSETS_FART ** 2;
  if (Math.abs(sol - 4.26e9) > 0.01e9 || !/4,3 milliarder kg/.test(E.regn.efter.res) || !/over 4 millioner ton/.test(E.regn.efter.res)) fejl4.push(`Solen: ${sol}`);
  if (E.regn.valg.find((v) => v.rigtig)?.tekst !== '4 milliardtedele gram' || !E.regn.trin[1].res.endsWith('0,000 000 000 004 kg')) fejl4.push('svaret i "Hvor meget lettere?"');
  if (!/28\.500 år/.test(t.energiEksempel(0.001)) || !/28,5 millioner år/.test(t.energiEksempel(1)) || !/28,5 år/.test(t.energiEksempel(1e-6)) || !/i en time/.test(t.energiEksempel(t.massetab()))) fejl4.push('E = mc² med de tre masser');
  // Regnestykket i E = mc² (8. december 2026): c afrundet til 300.000.000, så E = m · 9 · 10¹⁶ passer med tallene på skærmen,
  // og batteriets masse er ikke et af valgene (det er svaret i "Regn selv" regnet baglæns)
  const e1 = t.energiRegnestykke(0.001);
  if (e1.linjer.length !== 4 || e1.svar !== '90.000.000.000.000' || !/28\.500 år/.test(e1.tekster[3]) || !/afrundet/.test(e1.tekster[1])) fejl4.push('regnestykket i E = mc²');
  if (E.ligning.slut.valg.map((x) => x.v).join() !== '0.000001,0.001,1' || !E.regn.formelStart || E.regn.trin.some((x) => !x.formel) || !/0,000 000 004 g/.test(E.regn.formelSvar)) fejl4.push('valgene og formlen i energien');
  if (t.felterIAlt() !== 16 || t.dobbelte() !== 6 || t.forskellige() !== 10 || G.regn.valg.find((v) => v.rigtig)?.tekst !== '10' || !/zehn Gleichungen/.test(G.regn.svar) || G.regn.skema?.n !== 4) fejl4.push('16, 6 og 10');
  const nr = (L, id) => L.side.linjer.filter((l) => !l.f).map((l, i) => (l.sted === id ? i + 1 : 0)).filter(Boolean).join();
  if (E.side.linjer.filter((l) => !l.f).length !== 29 || E.side.linjer.filter((l) => l.f).length !== 4 || nr(E, 'massen') !== '12,13,14,15,16,17,18,19,20,21' || nr(E, 'radium') !== '22,23,24') fejl4.push('linjerne på s. 641');
  if (G.side.linjer.filter((l) => !l.f).length !== 21 || G.side.linjer.filter((l) => l.f).length !== 10 || nr(G, 'ti') !== '1,2' || nr(G, 'stof') !== '9,10'
    || G.side.linjer.filter((l) => l.f).map((l) => l.nr).join() !== '(2),(3),(3a),(4),(2a),(5),(6),(3a),(7),(7a)') fejl4.push('linjerne på s. 845');
  if (E.ligning.led.map((x) => x.id).join() !== 'L,V2,brok,masse,tal' || G.ligning.led.map((x) => x.id).join() !== 'g,G,im,kappa,T,halv,lig') fejl4.push('led for led');
  if (!/`einstein-s845\.webp`/.test(læs('billeder/biblioteket/KILDER.md')) || !/SitzungsberichtePreussAkad19152/.test(læs('billeder/biblioteket/KILDER.md'))) fejl4.push('KILDER.md');
  if (!ORDBOG.some((o) => o.id === 'masse' && /træg|sætte i gang/.test(o.tekst)) || !ORDBOG.some((o) => o.id === 'feltligning') || ORDBOG.some((o) => ['masse', 'feltligning'].includes(o.id) && o.tekst.length > 260)) fejl4.push('Ordbogen');
  if (!/På de næste sider kan du læse de tre ligninger, som han selv skrev dem\.$/.test(forløbMed('lige-hurtigt')?.kernesætning ?? '')) fejl4.push('kernesætningen');
  if (/stikkontakt/.test(E.regn.intro) || !/batteri/i.test(E.regn.intro) || !/lys og varme/.test(E.regn.intro)) fejl4.push('fælden med lampen');
  // Tempoet i regnestykkerne (jeres ønske 11. december 2026): bogstaverne 2 s, hvert trin 2,5 s, svaret står 4 s, og så er
  // afspilningen slut. forrige() og næste() går ét trin og stopper kørslen. Tjekket med falske timere (ingen ventetid)
  {
    const { lavAfspiller, TRIN_TID, BOGSTAV_TID, SVAR_TID } = await import('../js/bog-regnestykke.js');
    const ægte = globalThis.setTimeout, ventetider = [], kø = [];
    globalThis.setTimeout = (f, ms) => { ventetider.push(ms); kø.push(f); return kø.length; };
    const vist = [];
    let slut = 0;
    const a = lavAfspiller({ antal: 6, vis: (i) => vist.push(i), vedSkift: () => { slut++; } });
    a.start();
    while (kø.length) kø.shift()();
    const kørerEfter = a.kører();
    a.forrige(); a.forrige();
    const tilbage = [a.nr(), a.kører()];
    a.start({ fra: 2 });
    a.næste();
    const frem = [a.nr(), a.kører(), kø.length];
    kø.length = 0;
    globalThis.setTimeout = ægte;
    const tempo = TRIN_TID === 2500 && BOGSTAV_TID === 2000 && SVAR_TID === 4000 && ventetider.slice(0, 6).join() === '2000,2500,2500,2500,2500,4000';
    if (!tempo || vist.slice(0, 6).join() !== '0,1,2,3,4,5' || kørerEfter || slut !== 1 || tilbage.join() !== '3,false' || frem.join() !== '3,false,1') fejl4.push(`afspilleren: ${JSON.stringify({ ventetider, vist, kørerEfter, slut, tilbage, frem })}`);
  }
  tjek('Einsteins energi og tyngde: 4,0 · 10⁻¹² kg for lampens time (4 · 10⁻⁹ g med Einsteins tal), 4,3 milliarder kg i sekundet for Solen, 16, 6 og 10, s. 641 og s. 845 sat linje for linje med stederne, led for led, KILDER.md, Ordbogen og kernesætningen, og regnestykkernes tempo (bogstaverne 2 s, trinene 2,5 s, svaret 4 s, frem og tilbage stopper kørslen)',
    !fejl4.length, fejl4.join('; '));
}
// Rømers forside (R1, docs/drejebog-roemer.md afsnit 3, 4 og 11): spørgsmålet er bogens røde tråd, introduktionen (Paris
// 1676, Io, 10 minutter, højst fem sætninger og et spørgsmål til sidst, ikke 16. november), vignetten med de fire måner
// (hver tættere på end sin bane, Io er den inderste og har navn), den grønne ryg og portrættet i KILDER.md
{
  const r = bogMed('roemer');
  const t = await r.tekster();
  const i = t.FORSIDE.intro;
  const k = t.FORSIDE.kikkert;
  const sætninger = (i?.tekst.match(/[.!?](\s|$)/g) ?? []).length;
  const læs = (f) => (existsSync(PROJEKT + f) ? readFileSync(PROJEKT + f, 'utf8') : '');
  const inderst = Object.entries(t.BANE_RADIUS).sort((a, c) => a[1] - c[1])[0][0];
  tjek('Rømers forside: spørgsmålet "Hvorfor kom Io for sent?", introduktionen (Paris 1676, Io, 10 minutter, højst fem sætninger, slutter med et spørgsmål) og de fire måner, der kan stå sådan (Io inderst og med navn)',
    r.spørgsmål === 'Hvorfor kom Io for sent?' && t.FORSIDE.spørgsmål === r.spørgsmål && /Paris/.test(i?.sted) && /1676/.test(i?.sted)
    && /Ole Rømer/.test(i?.tekst) && /\bIo\b/.test(i?.tekst) && /10 minutter/.test(i?.tekst) && !/16\. november/.test(i?.tekst) && sætninger <= 5 && i.tekst.endsWith('?')
    && k?.måner?.length === 4 && k.måner.every((m) => Math.abs(m.x) < t.BANE_RADIUS[m.navn]) && inderst === 'Io' && k.navn === 'Io' && k.alt
    && /omkring 56/.test(t.FORSIDE.portrætTekst) && t.FORSIDE.liv === '1644-1710' && t.OPSLAG[0].slags === 'forside',
    JSON.stringify({ sætninger, inderst }));
  tjek('Rømers bog: ryggen er flaskegrøn med guld, skriften er Fell, og Conings portræt står i KILDER.md og lav_portraet.py',
    r.stil.ryg === '#23402f' && r.stil.rygKant === '#c9a24a' && /AtomLab Fell/.test(r.stil.skrift) && r.titel === 'Himlens ur'
    && /`roemer\.webp`.*Coning/.test(læs('billeder/biblioteket/KILDER.md')) && /'roemer':/.test(læs('billeder/biblioteket/lav_portraet.py')));
}
// Galileis forside (G1, docs/drejebog-galilei.md afsnit 3, 4 og 11): spørgsmålet er bogens røde tråd, introduktionen (Padova,
// januar 1610, 45 år, nederlænderen, tre små stjerner på en linje, fem sætninger og et spørgsmål til sidst, ikke "opdagede"),
// den første nats tegning (to stjerner mod øst og én mod vest som på blad 17, "* * O *", Io og Europa i én prik og afstandene
// fra JPL), portrættet "omkring 70", den violette ryg og Sustermans i KILDER.md
{
  const g = bogMed('galilei');
  const t = await g.tekster();
  const i = t.FORSIDE.intro;
  const n = t.FORSIDE.nat;
  const sætninger = (i?.tekst.match(/[.!?](\s|$)/g) ?? []).length;
  const læs = (f) => (existsSync(PROJEKT + f) ? readFileSync(PROJEKT + f, 'utf8') : '');
  const tegning = n?.prikker.map((p) => p.øst).sort((a, c) => c - a).map((x) => (x > 0 ? '*' : null)).filter(Boolean).join(' ') + ' O ' + n?.prikker.filter((p) => p.øst < 0).map(() => '*').join(' ');
  tjek('Galileis forside: spørgsmålet "Hvad var de små stjerner ved Jupiter?", introduktionen (Padova januar 1610, 45 år, nederlænderen, tre små stjerner på en linje, fem sætninger og et spørgsmål til sidst) og den første nat som "* * O *" med Io og Europa i én prik',
    g.spørgsmål === 'Hvad var de små stjerner ved Jupiter?' && t.FORSIDE.spørgsmål === g.spørgsmål && /Padova/.test(i?.sted) && /januar 1610/.test(i?.sted)
    && /\b45 år\b/.test(i?.tekst) && /nederlænder/.test(i?.tekst) && /tre små/.test(i?.tekst) && /lige linje/.test(i?.tekst) && !/opdag/i.test(i?.tekst) && sætninger === 5 && i.tekst.endsWith('?')
    && tegning === '* * O *' && n.prikker.find((p) => p.facit.includes('Io'))?.facit.includes('Europa') && n.prikker.find((p) => p.facit.includes('Callisto'))?.øst === 9.1
    && n.øst === 'Ori.' && n.vest === 'Occ.' && n.alt && !/Io|Europa|Ganymedes|Callisto|måne/i.test(n.tekst + n.alt)
    && /omkring 70/.test(t.FORSIDE.portrætTekst) && /1635/.test(t.FORSIDE.portrætTekst) && t.FORSIDE.liv === '1564-1642' && t.OPSLAG[0].slags === 'forside',
    JSON.stringify({ sætninger, tegning }));
  tjek('Galileis bog: ryggen er violet med guld, skriften er Fell, titlen er turens navn, og Sustermans\' portræt fra 1635 står i KILDER.md og lav_portraet.py',
    g.stil.ryg === '#3a2645' && g.stil.rygKant === '#c9a24a' && /AtomLab Fell/.test(g.stil.skrift) && g.titel === 'Tre små stjerner' && g.forløb === 'tre-smaa-stjerner' && typeof g.scene === 'function'
    && /`galilei\.webp`.*Sustermans.*1635/.test(læs('billeder/biblioteket/KILDER.md')) && /'galilei':/.test(læs('billeder/biblioteket/lav_portraet.py')));
}
// Newtons forside (N1, docs/drejebog-newton.md afsnit 3, 4 og 11): spørgsmålet er bogens røde tråd, introduktionen (Cambridge
// 1684, 41 år, Halley, der spørger om banen og ikke om kraften, stenen, fem sætninger og et spørgsmål til sidst), forsiden
// røber ikke svaret og siger ikke "kanon", de tre buer går fra bjerget ned til jorden, hver længere end den forrige, og er
// ellipser med Jordens midte i brændpunktet (r + afstanden til det andet brændpunkt er den samme hele vejen)
{
  const nb = bogMed('newton');
  const t = await nb.tekster();
  const F = t.FORSIDE, i = F.intro;
  const sætninger = (i?.tekst.match(/[.!?](\s|$)/g) ?? []).length;
  const læs = (f) => (existsSync(PROJEKT + f) ? readFileSync(PROJEKT + f, 'utf8') : '');
  const alt = [nb.titel, F.spørgsmål, i.sted, i.tekst, F.bjerg.tekst, F.bjerg.alt, F.portrætTekst].join(' ');
  tjek('Newtons forside: spørgsmålet "Hvorfor falder Månen ikke ned?", introduktionen (Cambridge 1684, 41 år, Halley spørger om banen, stenen, fem sætninger og et spørgsmål til sidst), årene 1643-1727, og hverken svaret eller en kanon står der',
    nb.spørgsmål === 'Hvorfor falder Månen ikke ned?' && F.spørgsmål === nb.spørgsmål && i.sted === 'Cambridge, 1684' && /\b41 år\b/.test(i.tekst) && /Halley, der spørger, hvilken bane/.test(i.tekst)
    && /sten/.test(i.tekst) && sætninger === 5 && i.tekst.endsWith('?') && F.liv === '1643-1727' && /1689.*\b46\b/.test(F.portrætTekst) && t.OPSLAG[0].slags === 'forside'
    && !/kanon|kugle(n|r) (falder|flyver)|månen falder/i.test(alt), JSON.stringify({ sætninger }));
  const buer = F.bjerg.buer.map((bue) => {
    const r = bue.map(([x, y]) => Math.hypot(x, y)), top = r[0];
    const e = (r[0] - 1) / (r[0] + bue.at(-1)[1]), a = top / (1 + e); // −y/r ved landingen er cos(v), og r er 1 dér
    const sum = bue.map(([x, y], k) => r[k] + Math.hypot(x, y + 2 * a * e));
    return { start: Math.abs(bue[0][0]) < 1e-9 && Math.abs(top - F.bjerg.top) < 1e-9, slut: Math.abs(r.at(-1) - 1) < 1e-9, over: r.slice(0, -1).every((x) => x > 1), ellipse: sum.every((x) => Math.abs(x - 2 * a) < 1e-9), v: Math.atan2(bue.at(-1)[0], -bue.at(-1)[1]) };
  });
  tjek('Newtons vignet: tre buer fra bjerget V til jorden, hver længere end den forrige, og alle er ellipser med Jordens midte i brændpunktet',
    buer.length === 3 && buer.every((x, k) => x.start && x.slut && x.over && x.ellipse && (!k || x.v > buer[k - 1].v)) && F.bjerg.bjerg === 'V', JSON.stringify(buer));
  tjek('Newtons bog: ryggen er gyldenbrun, skriften er Fell, titlen er turens navn, og Knellers portræt fra 1689 står i KILDER.md og lav_portraet.py',
    nb.stil.ryg === '#6a4a1c' && nb.stil.rygKant === '#e0c070' && /AtomLab Fell/.test(nb.stil.skrift) && nb.titel === 'Stenen og Månen'
    && /`newton\.webp`.*Kneller.*1689/.test(læs('billeder/biblioteket/KILDER.md')) && /'newton':/.test(læs('billeder/biblioteket/lav_portraet.py')));
}
// Ørsteds forside (Ø1, docs/drejebog-oersted.md afsnit 3, 4 og 11): spørgsmålet, introduktionen (1820 uden en dag, 42 år), og
// forsiden røber ikke svaret (ringen og magnetfeltet). En bog, der kun har forsiden, siger, at resten er på vej
{
  const b = bogMed('oersted');
  const t = await b.tekster();
  const F = t.FORSIDE, i = F.intro;
  const læs = (f) => (existsSync(PROJEKT + f) ? readFileSync(PROJEKT + f, 'utf8') : '');
  const alt = [b.titel, F.spørgsmål, i.sted, i.tekst, F.kompas.tekst, F.kompas.alt, F.portrætTekst].join(' ');
  tjek('Ørsteds forside: spørgsmålet "Hvorfor drejede kompasnålen?", introduktionen (København 1820 uden en dag, 42 år, højst fem sætninger), årene 1777-1851, og svaret (ringen og magnetfeltet) står der ikke',
    b.spørgsmål === 'Hvorfor drejede kompasnålen?' && F.spørgsmål === b.spørgsmål && i.sted === 'København, 1820' && /\b42 år/.test(i.tekst) && (i.tekst.match(/[.!?](\s|$)/g) ?? []).length <= 5
    && F.liv === '1777-1851' && /Eckersberg i 1822/.test(F.portrætTekst) && !/april|juli| ring|magnetfelt|tilfælde/i.test(alt), alt);
  tjek('Ørsteds bog: ryggen er blågrå med kobber, titlen røber ikke svaret, skriften er Bodoni (OFL, almindelig og kursiv), og Eckersbergs portræt og skriften står i KILDER.md',
    b.stil.ryg === '#2f3a44' && b.stil.rygKant === '#c98a5a' && b.titel === 'Den urolige nål' && /AtomLab Bodoni/.test(b.stil.skrift) && b.stil.skriftfiler.length === 2 && b.stil.skriftfiler.every(([, f]) => existsSync(PROJEKT + f))
    && /Bodoni Moda Project Authors/.test(læs('fonts/OFL.txt')) && /atomlab-bodoni\.woff2/.test(læs('fonts/KILDER.md')) && /`oersted\.webp`.*Eckersberg.*1822/.test(læs('billeder/biblioteket/KILDER.md')) && /'oersted':/.test(læs('billeder/biblioteket/lav_portraet.py')));
  const alene = [];
  for (const x of byggede()) { const y = await x.tekster(); if (y.OPSLAG.length === 1 && !/på vej/.test(y.FORSIDE.påVej ?? '')) alene.push(x.id); }
  tjek('en bog, der kun har forsiden, har linjen om, at resten er på vej', !alene.length, alene.join());
}
// Bohrs forside (B1, docs/drejebog-bohr.md afsnit 3, 4 og 15): introduktionen passer med faktafilen (27 år i 1913 og Rutherfords
// kerne to år før), og hverken titlen, teksten eller vignetten røber reglen (bestemte ringe og hop) eller faldet (spiralen)
{
  const b = bogMed('bohr');
  const t = await b.tekster();
  const F = t.FORSIDE, i = F.intro;
  const læs = (f) => (existsSync(PROJEKT + f) ? readFileSync(PROJEKT + f, 'utf8') : '');
  const alt = [b.titel, F.spørgsmål, i.sted, i.tekst, F.atom.tekst, F.atom.alt, F.portrætTekst].join(' ');
  tjek('Bohrs forside: spørgsmålet "Hvorfor falder elektronen ikke ind i kernen?", introduktionen (Danmark 1913, 27 år, Rutherford to år før, højst fem sætninger), årene 1885-1962, og reglen og spiralen står der ikke',
    b.spørgsmål === 'Hvorfor falder elektronen ikke ind i kernen?' && F.spørgsmål === b.spørgsmål && i.sted === 'Danmark, 1913' && /\b27 år/.test(i.tekst) && /To år før har Ernest Rutherford/.test(i.tekst) && (i.tekst.match(/[.!?](\s|$)/g) ?? []).length <= 5
    && F.liv === '1885-1962' && /omkring 1922/.test(F.portrætTekst) && /alt for stor/.test(F.atom.tekst) && !/ringe\b|bestemte|hop|spring|trin|spiral|bane|forklare/i.test(alt), alt);
  tjek('Bohrs bog: titlen er "Det umulige atom", ryggen er petroleum med messing, skriften er Old Standard, og portrættet står i KILDER.md med licensen',
    b.titel === 'Det umulige atom' && b.stil.ryg === '#12444a' && b.stil.rygKant === '#d2b36a' && /AtomLab Old Standard/.test(b.stil.skrift)
    && /`bohr\.webp`.*Lagrelius.*Public domain/.test(læs('billeder/biblioteket/KILDER.md')) && /'bohr':/.test(læs('billeder/biblioteket/lav_portraet.py')));
}
// Curies forside (C1, docs/drejebog-curie.md afsnit 3, 4 og 15): introduktionen passer med faktafilen (30 år i april 1898, og
// Becquerel opdagede strålingen), og hverken titlen, teksten eller vignetten røber svaret (et skjult stof og hendes egen sten)
{
  const b = bogMed('curie');
  const t = await b.tekster();
  const F = t.FORSIDE, i = F.intro;
  const læs = (f) => (existsSync(PROJEKT + f) ? readFileSync(PROJEKT + f, 'utf8') : '');
  const alt = [b.titel, F.spørgsmål, i.sted, i.tekst, F.krystal.tekst, F.krystal.alt, F.portrætTekst].join(' ');
  tjek('Curies forside: spørgsmålet "Hvorfor strålede stenen mere end rent uran?", introduktionen (Paris 1898, højst fem sætninger), 30 år i april 1898, årene 1867-1934, og hverken svaret, polonium og radium eller at hun opdagede strålingen står der',
    b.spørgsmål === 'Hvorfor strålede stenen mere end rent uran?' && F.spørgsmål === b.spørgsmål && i.sted === 'Paris, 1898' && (i.tekst.match(/[.!?](\s|$)/g) ?? []).length <= 5
    && F.liv === '1867-1934' && /april 1898 var hun 30 år/.test(F.portrætTekst) && /omkring 1920/.test(F.portrætTekst) && /så anderledes ud/.test(F.krystal.tekst)
    && !/polonium|radium|radioaktiv|opdage|gemme|skjult|ukendt|nyt stof|grundstof|selv lave|lyser|glød/i.test(alt), alt);
  tjek('Curies bog: ryggen er næsten sort med sølv, skriften er Bodoni og hentes med bogen, titlen står kun ét sted, og portrættet står i KILDER.md med fotografen og hans dødsår',
    b.stil.ryg === '#17191f' && b.stil.rygKant === '#b9c6c4' && /AtomLab Bodoni/.test(b.stil.skrift) && b.stil.skriftfiler.length === 2 && b.stil.skriftfiler.every(([, f]) => existsSync(PROJEKT + f))
    && !JSON.stringify([t.FORSIDE, t.OPSLAG[0]]).includes(b.titel) && /`curie\.webp`.*Henri Manuel.*1947.*Public domain/.test(læs('billeder/biblioteket/KILDER.md')) && /'curie':/.test(læs('billeder/biblioteket/lav_portraet.py')));
}
// Curies tur, trin 1-2 (C2, docs/drejebog-curie.md afsnit 5): tallene er dem fra hendes tabel (faktafilen afsnit 1), uranets del er
// regnet af formlen, alle hænder får det rigtige tal, og teksterne røber hverken stenens tal, hendes egen sten eller svaret
{
  const b = bogMed('curie'), t = await b.tekster(), fl = forløbMed(b.forløb), fejlC = [];
  if (t.TURENS.map((p) => p.tal).join() !== '7,18,24' || t.RENT_URAN !== 24) fejlC.push('tallene');
  // Laboratoriet (C3 del 2): de 12 tal fra tabellen
  const tabel = { uransalt: 7, uransyre: 6, uranoxid: 18, sortoxid: 27, uran: 24, 'thorium-tyndt': 22, 'thorium-tykt': 53, 'begblende-de': 83, 'begblende-cz': 67, 'begblende-en': 16, 'sten-bjerg': t.STEN_BJERG, 'sten-egen': t.STEN_EGEN };
  if (JSON.stringify(Object.fromEntries(t.PRØVER.map((p) => [p.id, p.tal]))) !== JSON.stringify(tabel)) fejlC.push('de 12 tal');
  const vægt = { U: 238.03, N: 14.007, O: 15.999, H: 1.008, Th: 232.04, Cu: 63.546, P: 30.974 };
  for (const p of t.PRØVER) {
    if (!p.formel) { if (p.uran !== null) fejlC.push(`${p.id}: en cirkel uden en formel`); continue; }
    const del = p.formel.U * vægt.U / Object.entries(p.formel).reduce((n, [s, a]) => n + a * vægt[s], 0);
    if (Math.abs(del - p.uran) > 0.002) fejlC.push(`${p.id}: ${del.toFixed(3)} uran`);
  }
  // En hånd ser på pletten (m) og giver loddets dybde. Ingen hånd: Der sker ingenting
  let frø = 7;
  const tilf = () => { frø = (frø * 16807) % 2147483647; return frø / 2147483647; };
  const hænder = {
    rolig: (m) => m.d + 0.02 * (t.pletFart(m.tal) + 2 * m.x), langsom: (m, s) => 1.6 * s, hurtig: (m, s) => 14 * s, 'ryk til bunden': () => 40,
    rystende: (m) => m.d + 0.02 * (t.pletFart(m.tal) + 2 * m.x) + 1.2 * (tilf() - 0.5), 'små hop': (m, s) => (s % 0.6 < 0.25 ? m.d + 0.25 : null), knappen: (m) => t.roligHånd(m, 0.02),
  };
  const tider = [];
  for (const p of t.PRØVER) {
    for (const [navn, hånd] of Object.entries(hænder)) {
      const v = t.lodVægt(p.tal), m = t.nyMåling(p.tal, v);
      let s = 0;
      for (; s < 20 && !m.låst; s += 0.02) t.målSkridt(m, 0.02, hånd(m, s));
      tider.push(s);
      if (!m.låst || m.d * v !== p.tal || m.d > 27 || s > 9) fejlC.push(`${navn}, ${p.id}: ${m.låst ? s.toFixed(1) : 'aldrig'}`);
    }
    const m = t.nyMåling(p.tal, t.lodVægt(p.tal));
    for (let s = 0; s < 20; s += 0.02) t.målSkridt(m, 0.02, null);
    if (m.låst || Math.abs(m.x - t.KANT) > 0.01) fejlC.push(`${p.id}: låser uden en hånd`);
  }
  tjek('Curies måler: turens tal (7, 18 og 24) og laboratoriets 12 er tabellens, uranets del er regnet af formlen, og syv slags hænder får alle det rigtige tal på højst 9 sekunder, også med det tunge lod, men uden en hånd bliver pletten ude ved kanten', !fejlC.length, fejlC.join('; ') || `${Math.min(...tider).toFixed(1)}-${Math.max(...tider).toFixed(1)} s`);
  // Trin 3 (C3): 52 og 9 fra den samme tabel. Trin 1 og 2 røber dem ikke, og ordene fra afsnit 12 siges ingen steder
  const før = JSON.stringify([fl.om, fl.trin.slice(0, 2), t.TURENS, t.OPSLAG, t.FORSIDE]), alt = JSON.stringify([fl, t.FRI, t.VEJE, t.OPSLAG, t.PRØVER.map((p) => [p.navn, p.linje])]), tre = fl.trin[2];
  tjek('Curies tur: tre trin med to gæt, turen hedder det samme som bogen, Becquerel fandt strålingen, "radioaktive" kommer først i opsamlingen, strålingen er tegnet, og trin 1 og 2 røber hverken 52, 9 eller svaret',
    fl.titel === b.titel && fl.trin.map((x) => x.id).join() === 'skuffe,maaler,sten' && fl.trin.map((x) => x.gæt?.valg.length ?? 0).join() === '2,0,2' && /Becquerel/.test(fl.trin[0].spørg) && /Becquerel, der opdagede|ham, der opdagede/.test(fl.trin[0].mere)
    && !/radioaktiv/i.test(JSON.stringify([fl.trin, fl.kernesætning, fl.vink])) && /radioaktive/.test(fl.opsamling.betydning) && !/på vej/.test(alt) && /tegnet/.test(t.FRI.skilte.tegnet)
    && !/\b52\b|\b9\b|radium\b|selv lave|gemme[rt]? sig (?!.{0,20}skuffe)/i.test(før), før.match(/\b52\b|\b9\b|radium\b|selv lave|gemme[rt]? sig/i)?.[0]);
  tjek('Curies sten: 52 og 9 er tabellens, teksten og skiltene siger, at de to sten er de samme stoffer (kobber, uran og fosfat), svaret står ikke i spørgsmålet, og ingen siger chalcolit, elektrometer, polonium eller piezo',
    t.STEN_BJERG === 52 && t.STEN_EGEN === 9 && /\b52\b/.test(tre.spørg) && !/\b9\b/.test(tre.spørg + tre.gør + JSON.stringify(tre.gæt)) && /\b9\b/.test(tre.så) && /de samme stoffer/.test(tre.så) && /kobber, uran og fosfat/.test(t.FRI.skilte.samme)
    && !/chalcolit|torbernit|elektrometer|piezo|polonium/i.test(alt), JSON.stringify(tre));
}
// Curies gåde (C4, docs/drejebog-curie.md afsnit 6): alle veje gennem jagten prøves, og tallene er faktafilens (afsnit 3)
{
  const { GÅDE: G, TAL, TRIN, BARIUM, RADIUM_NM, UDSNIT, nyJagt, muligt, gør } = await import('../js/data/opdagelser/curie-gaade.js');
  const kendt = new Map(), kø = [nyJagt()], nøgle = (j) => JSON.stringify(j);
  while (kø.length) { const j = kø.pop(); if (kendt.has(nøgle(j))) continue; const n = muligt(j).map(([a, i]) => gør(j, a, i)); kendt.set(nøgle(j), { j, n: n.map(nøgle) }); kø.push(...n); }
  // Baglæns fra radium: Kan man nå det derfra?
  const når = new Set([...kendt].filter(([, v]) => v.j.fase === 'radium').map(([k]) => k));
  for (let før = -1; før !== når.size;) { før = når.size; for (const [k, v] of kendt) if (v.n.some((x) => når.has(x))) når.add(k); }
  const faser = new Set([...kendt.values()].map((v) => v.j.fase)), svagt = [...kendt.values()].filter((v) => v.j.fase === 'blind');
  tjek('Curies gåde: fra alle steder i jagten er der en vej til radium og over polonium, hver deling har præcis ét stærkt glas, det svage har en vej tilbage, og man kan ikke vælge, før begge er målt',
    kendt.size > 40 && når.size === kendt.size && faser.has('navn') && svagt.length === 3 && svagt.every((v) => muligt(v.j).join() === 'tilbage') && TRIN.every((t) => t.del.filter((d) => d.stærk).length === 1)
    && new Set(TRIN.map((t) => t.del.findIndex((d) => d.stærk) ^ (t.byt ? 1 : 0))).size === 2 // det stærke står ikke i den samme side alle gange
    && nøgle(gør(gør(nyJagt(), 'del'), 'følg', 1)) === nøgle(gør(nyJagt(), 'del')), `${kendt.size} steder, ${når.size} når frem`);
  const fakta = readFileSync(new URL('../docs/fakta-videnskabsfolk/curie.md', import.meta.url), 'utf8'), alt = JSON.stringify(G), tal = [...new Set((alt.replace(/Del \d af \d|før60|nu900/g, '').match(/\d+(,\d+)?/g) ?? []))].sort().join();
  tjek('Curies gåde: tallene er kun 2,5, 400, 60 og 900 (og 1898), de står i faktafilen, og teksten siger, at det er Demarçays streg, at polonium ikke gav en ny streg, og aldrig "forkert"',
    Object.values(TAL).join() === '2.5,400,60,900' && tal === '1898,2,5,400,60,900' && /2,5 gange så stærk/.test(fakta) && /400 gange/.test(fakta) && /60 gange, så \*\*900 gange/.test(fakta)
    && /Demarçay/.test(G.foto) && /polonium.*ingen ny streg/.test(G.efter.tekst) && !/forkert|opdagede (stråling|radioaktiv)/i.test(alt), tal);
  tjek('Curies stregkode: radiums streg er 381,48 nm uden for det synlige, ingen af bariums streger er tæt på, og alle er inden for billedet. Begblende står i Ordbogen med laboratoriets ord',
    RADIUM_NM === 381.48 && /381,48 nm/.test(fakta) && BARIUM.every(([nm]) => Math.abs(nm - RADIUM_NM) > 5 && nm > UDSNIT[0] && nm < UDSNIT[1] && fakta.includes(String(nm).replace('.', ','))) && RADIUM_NM > UDSNIT[0]
    && /sort, tung malm med uran i/i.test(ORDBOG.find((o) => o.id === 'begblende')?.tekst ?? '') && /sort, tung malm med uran i/.test(G.forord.tekst));
}
// Curies skur (C5, docs/drejebog-curie.md afsnit 7): tallet, der klatrede, alle veje til slutningen, og teksterne om faren ord for ord
{
  const { SKUR: S, TAL, KRYSTALLER, SØJLE, GLAS, RADIUMLYS, GAMMELT_LYS, nytSkur, muligt, gør } = await import('../js/data/opdagelser/curie-skur.js');
  const læs = (f) => readFileSync(PROJEKT + f, 'utf8'), bog = læs('docs/drejebog-curie.md'), syv = bog.slice(bog.indexOf('## 7. Opslag 4'), bog.indexOf('## 8. Opslag 5')), fakta = læs('docs/fakta-videnskabsfolk/curie.md');
  // Alle veje fra start, og om slutningen kan nås derfra
  const kendt = new Map(), kø = [nytSkur()], nøgle = (s) => JSON.stringify(s);
  while (kø.length) { const s = kø.pop(); if (kendt.has(nøgle(s))) continue; const n = muligt(s).map(([a, i]) => gør(s, a, i)); kendt.set(nøgle(s), { s, n: n.map(nøgle) }); kø.push(...n); }
  const når = new Set([...kendt].filter(([, v]) => v.s.fase === 'slut').map(([k]) => k));
  for (let før = -1; før !== når.size;) { før = når.size; for (const [k, v] of kendt) if (v.n.some((x) => når.has(x))) når.add(k); }
  tjek('Curies skur: tallet klatrer 138, 146, 174, 225 og 226,45 (faktafilens), krystallerne bliver færre, brikken er nummer 88 under barium, og fra alle steder kan man nå slutningen, men ikke de to spalter, før lampen har været slukket',
    TAL.join() === '138,146,174,225,226.45' && /138 \(som barium\), så \*\*146, 174, 225 og 226,45/.test(fakta) && S.tal.length === TAL.length && KRYSTALLER.length === TAL.length && KRYSTALLER.every((x, i) => !i || x < KRYSTALLER[i - 1])
    && SØJLE.map(([nr, t]) => nr + t).join() === '20Ca,38Sr,56Ba,88Ra' && kendt.size === når.size && gør(nytSkur(), 'sluk').fase === 'læs' && gør({ ...nytSkur(), fase: 'lampe' }, 'se', 0).fase === 'lampe', `${kendt.size} steder, ${når.size} når frem`);
  const alt = JSON.stringify(S);
  tjek('Curies skur: de to spalter og linjen under dem er ord for ord drejebogens, Maries ord fra 1908 er dem fra faktafilen, og ingen tekst siger "dødelig" eller har radium ved sengen',
    S.fare.par.length === 3 && S.fare.par.every(([før, nu]) => syv.includes(`| ${før} | ${nu} |`)) && syv.includes(`"${S.fare.slut}"`) && syv.includes(S.forord.tekst) && syv.includes('"de svagt lysende omrids af det, vi havde arbejdet med"') && S.mørke.includes('"de svagt lysende omrids af det, vi havde arbejdet med"')
    && !/dødelig|sengen/i.test(alt), alt.slice(0, 300));
  tjek('Curies skur: radiums lys er blåligt og ikke grønt (faktafilen afsnit 4), de gamle salte er svagere og mere violette, og ét glas kommer først, så to, så resten, også på et smalt billede',
    RADIUMLYS[2] > RADIUMLYS[1] && RADIUMLYS[1] > RADIUMLYS[0] && GAMMELT_LYS[0] > GAMMELT_LYS[1] && /Farven på lyset: svagt blåligt/.test(fakta) && Math.max(...GLAS.filter((g) => g.gammel).map((g) => g.lys)) < 0.6
    && GLAS.filter((g) => g.nr === 1 && !g.bred).length === 1 && GLAS.filter((g) => g.nr === 2 && !g.bred).length === 2 && GLAS.filter((g) => !g.nr).length > 10 && /blåligt/.test(S.alt.mørke));
}
// Curies splint (C6, docs/drejebog-curie.md afsnit 8): formlen og krydset, alle veje gennem spillet, og teksterne og tallene fra kilderne
{
  const { SPLINT: S, SPLINTER, STEDER, nytSpil, muligt, gør } = await import('../js/data/opdagelser/curie-splint.js'), G = await import('../js/data/splint.js');
  const læs = (f) => readFileSync(PROJEKT + f, 'utf8'), bog = læs('docs/drejebog-curie.md'), otte = bog.slice(bog.indexOf('## 8. Opslag 5'), bog.indexOf('## 9. Opslag 6')), fakta = læs('docs/fakta-videnskabsfolk/curie.md');
  const x = SPLINTER.map((p) => { const [a, b] = STEDER.map((r) => G.skygge(r, p)); return { h: p.h, d: (a - b) / G.GANGE, k: G.kryds(STEDER[0], a, STEDER[1], b), x: p.x, i: p.h < p.tyk }; });
  tjek('Curies splint: 2, 5 og 10 cm flytter skyggen 0,34, 0,91 og 2 cm (faktafilen), de to snore krydser præcis dér, hvor splinten sidder, også når flytningen er tegnet 3 gange så stor, og dybden kan regnes tilbage',
    [2, 5, 10].map((h) => G.flytning(h).toFixed(2)).join() === '0.34,0.91,2.00' && /2 cm giver 0,34 cm, 5 cm giver 0,91 cm, og 10 cm giver 2 cm/.test(fakta) && G.GANGE === 3 && STEDER[1] - STEDER[0] === 30
    && x.every((p) => p.i && Math.abs(p.k.x - p.x) < 1e-9 && Math.abs(p.k.h - p.h) < 1e-9 && Math.abs(p.d - G.flytning(p.h)) < 1e-9 && Math.abs(G.dybde(p.d) - p.h) < 1e-9) && G.kryds(-15, 1, 15, 1) === null && new Set(x.map((p) => p.h)).size === 3, JSON.stringify(x));
  let s = nytSpil(), skridt = 0; // den sidste mulighed hver gang: snor 2 før snor 1
  while (s.fase !== 'slut' && skridt < 40) { s = gør(s, ...muligt(s).at(-1)); skridt++; }
  const alt = JSON.stringify(S);
  tjek('Curies splint: tre splinter fører til slutningen, og man kan ikke sætte krydset før begge snore. Forordet er drejebogens, og tallene (18 vogne, ca. 150 kvinder, 10.000 og over en million i hele hæren) står i faktafilen',
    s.fase === 'slut' && skridt === 16 && gør({ nr: 0, fase: 'snore', snore: [true, false] }, 'kryds').fase === 'snore' && S.forord.tekst.split('. ').every((l) => otte.includes(l.replace(/^Der er krig/, 'Der er krig'))) && /3 gange så stor/.test(S.note)
    && /18 vogne/.test(S.slut) && /ca\. 150 kvinder/.test(S.slut) && /Hele den franske hær lavede over en million/.test(S.bokse[0][1]) && /\*\*18\*\* de ces voitures/.test(fakta) && !/blod|dødelig/i.test(alt), `${skridt} skridt`);
  tjek('Curies røntgenvogn: fotoet er under 125 KB, og kilden og BnF\'s linje står ved billedet og i KILDER.md',
    readFileSync(PROJEKT + S.foto.fil).length < 125 * 1024 && /Source gallica\.bnf\.fr \/ Bibliothèque nationale de France/.test(S.foto.kilde) && /`curie-vogn\.webp`.*1921.*planche IV.*Source gallica\.bnf\.fr/.test(læs('billeder/biblioteket/KILDER.md')) && /'vogn':/.test(læs('billeder/biblioteket/lav_bogsider.py')));
}
// Curies sider (C7, docs/drejebog-curie.md afsnit 9): stederne står ordret i "Linje for linje", tallene er PRØVER fra turen, BnF's linje og
// billederne med kilde og størrelse, og vejen fra splinten
{
  const t = await bogMed('curie').tekster(), B = t.BOGEN, læs = (f) => readFileSync(PROJEKT + f, 'utf8'), kilder = læs('billeder/biblioteket/KILDER.md').split('\n');
  const steder = B.sider.flatMap((x) => x.steder.map((y) => ({ ...y, side: x.id }))), fransk = (side) => B.linjer.rækker.filter((q) => q.side === side).map((q) => q.latin).join(' '), sted = (id) => steder.find((x) => x.id === id), tal = (id) => t.PRØVER.find((p) => p.id === id).tal;
  const bog = læs('docs/drejebog-curie.md'), ni = bog.slice(bog.indexOf('## 9. Opslag 6'), bog.indexOf('## 10. Opslag 7')).replaceAll('*', '');
  tjek('Curies sider: fire sider med elleve steder, og hvert stykke fransk står ordret i "Linje for linje" på den samme side, alle linjer har fransk og dansk, og de tre citater, der står helt i drejebogen, er oversat som dér',
    B.sider.map((x) => `${x.id}:${x.steder.length}`).join() === 's1101:3,s1102:4,s177:2,s1217:2' && steder.every((x) => x.latin.split(' … ').every((d) => fransk(x.side).includes(d))) && B.sider.every((x) => fransk(x.id).length > 900) && B.sprog === 'fr'
    && B.linjer.rækker.every((q) => q.latin && q.dansk && q.linjer && B.sider.some((x) => x.id === q.side)) && [sted('fund'), sted('polonium')].every((x) => ni.includes(x.latin) && ni.includes(x.dansk)) && /at give navnet radium/.test(sted('radium').dansk), JSON.stringify(steder.map((x) => x.id)));
  tjek('Curies sider: tallene er dem fra turen (24, 27, 9, 83 og 52), "jeg har undersøgt" står ved side 1101 og "vi" ved side 177, og splinten fører til siderne',
    [['uran', 'uran'], ['oxid', 'sortoxid'], ['egen', 'sten-egen'], ['begblende', 'begblende-de'], ['bjerget', 'sten-bjerg']].every(([id, p]) => sted(id).navn.endsWith(`: ${tal(p)}`) && sted(id).dansk.endsWith(`: ${tal(p)}.`) && sted(id).latin.includes(`… ${tal(p)} `))
    && /"jeg har undersøgt"/.test(B.sider[0].om) && /Maries alene/.test(B.sider[0].om) && /"vi"/.test(B.sider[2].om) && t.SPLINT.videre === 'Læs siderne fra 1898' && t.OPSLAG[t.OPSLAG.findIndex((o) => o.id === 'splinten') + 1]?.id === 'bogen');
  const linje = 'Source gallica.bnf.fr / Bibliothèque nationale de France';
  tjek('Curies sider: BnF\'s linje står i bogen og ved hver side i KILDER.md, og siderne er under 150 KB hver',
    B.kilde === linje && B.sider.every((x) => kilder.find((l) => l.startsWith(`| \`curie-${x.id}.webp\``))?.includes(linje) && readFileSync(PROJEKT + x.fil).length < 150 * 1024));
}
// Bohrs tur (B2, docs/drejebog-bohr.md afsnit 5): lysets farve ved hver afstand regnet fra naturens konstanter, faldet, stregerne og
// teksterne, der hverken må røbe reglen (B3) eller sige, at Bohr forklarede noget
{
  const b = bogMed('bohr'), t = await b.tekster(), fl = forløbMed(b.forløb);
  const { synlig, SYNLIG, farveNavn } = await import('../js/data/lysfarve.js');
  // Omløbstiden i en cirkel om en proton (Coulombs lov) gange lysets fart
  const facit = (r) => { const e = 1.602177e-19, m = 9.109384e-31, k = 8.987552e9, R = r * 5.291772e-11; return 2 * Math.PI * Math.sqrt((m * R ** 3) / (k * e * e)) * 2.997925e8 * 1e9; };
  tjek('Bohrs fald: lysets bølgelængde ved 1-7 a₀ passer med omløbstiden (45,6 nm ved a₀), elektronen begynder usynligt (844 nm), rødt (700) er ved 6,2 a₀ og violet (400) ved 4,3 a₀',
    [1, 2, 3, 4.3, 5, 6.2, 7].every((r) => Math.abs(t.lysVed(r) / facit(r) - 1) < 0.003) && Math.round(t.lysVed(t.START)) === 845 && t.lysVed(t.START) > SYNLIG[1] && Math.abs(t.afstandVed(700) - 6.2) < 0.05 && Math.abs(t.afstandVed(400) - 4.3) < 0.06
    && [[6, 'rød'], [5, 'grøn'], [4.5, 'blå'], [4.25, 'violet']].every(([r, n]) => farveNavn(t.lysVed(r)) === n) && !synlig(t.lysVed(3)), JSON.stringify({ start: t.lysVed(7), facit: facit(7), rød: t.afstandVed(700), violet: t.afstandVed(400), navne: [6, 5, 4.5, 4.25].map((r) => farveNavn(t.lysVed(r))) }));
  const vej = Array.from({ length: 21 }, (_, i) => t.faldRadius(7, i / 20)), skridt = vej.slice(1).map((r, i) => vej[i] - r);
  tjek('Bohrs fald: afstanden aftager hele vejen og hurtigere og hurtigere (r³ jævnt), den ender i kernen, og faldet fra start tager 5 s og tættere på mindre',
    vej[0] === 7 && vej[20] === 0 && skridt.every((x, i) => x > 0 && (!i || x > skridt[i - 1])) && t.faldTid(7) === 5 && t.faldTid(3) < t.faldTid(5) && t.faldTid(5) < 5 && t.faldTid(1.2) > 1, JSON.stringify(vej));
  const rydberg = (n) => 1e7 / (109677.6 * (1 / 4 - 1 / n ** 2)) / 1.00028; // nm i luft
  tjek('Bohrs fire streger er hydrogens (656, 486, 434 og 410 nm), regnet med Rydbergs formel, og de hedder rød, blågrøn, blå og violet',
    t.STREGER.length === 4 && t.STREGER.every((nm, i) => Math.abs(nm - rydberg(i + 3)) < 0.6) && t.STREGER.map((nm) => farveNavn(nm)).join() === 'rød,blågrøn,blå,violet', JSON.stringify([3, 4, 5, 6].map(rydberg)));
  // Trin 1-2 og forsiden må ikke røbe reglen (trin 3)
  const alt = JSON.stringify([fl, t.VEJE, t.FRI, t.OPSLAG]), før = JSON.stringify([t.FORSIDE, fl.om, fl.trin.slice(0, 2)]);
  tjek('Bohrs tur: tre trin og to gæt (to og tre svar), intet i forsiden og trin 1-2 røber reglen, ingen tekst siger, at Bohr forklarede den, og intet er "på vej" længere',
    fl.id === 'det-umulige-atom' && fl.trin.map((x) => x.id).join() === 'fald,roer,regel' && fl.trin.map((x) => x.gæt?.valg.length ?? 0).join() === '2,0,3' && fl.trin.every((x) => x.mereSpørg && x.mere) && !/på vej\./.test(alt) && !t.FORSIDE.påVej
    && t.OPSLAG.map((o) => o.id).join() === 'forside,fortaelling,gaaden,vennen,sedlerne,papirerne,om' && !/bestemte|\bhop|\bspring|\bregel\b/i.test(før) && !/Bohr forklar/i.test(alt) && /hafnium/.test(fl.opsamling.betydning) && t.FRI.skilte.burde === 'Sådan burde det være' && t.FRI.skilte.er === 'Sådan er det', alt);
  // De tre regler (B3): lyset fra hver regnet i js/data, og kun én passer. Hoppene mod Rydbergs formel
  const lys = Object.fromEntries(t.REGLER.map((x) => [x, t.lysFor(x)]));
  tjek('Bohrs tre regler: "alle steder" giver en regnbue gennem alt synligt lys, "én ring" giver intet, og kun "bestemte ringe" giver de fire streger (hop til ring 2, n² Bohr-radier), og hop til ring 1 er ultraviolette',
    t.REGLER.filter((x) => t.passer(lys[x])).join() === 'bestemte' && lys.alle.bånd[0] > SYNLIG[1] && lys.alle.bånd[1] < SYNLIG[0] && !lys.en.bånd && !lys.en.streger.length && !lys.bestemte.bånd && lys.bestemte.streger.every((nm, i) => Math.abs(nm - rydberg(i + 3)) < 0.1)
    && t.RINGE.map(t.ringVed).join() === '1,4,9,16,25,36' && [2, 3, 4, 5, 6].every((n) => !synlig(t.hopLys(n, 1))) && t.FRI.regler.kort.map((k) => k.id).join() === t.REGLER.join() && t.FRI.kapitler.map((k) => k.id).join() === 'fald,regel', JSON.stringify(lys));
  // Noget, man selv finder (stilguiden C3): lyset begynder et andet sted, når man slipper tættere på
  // Gåden "Stjernens streger" (B4): stregerne mod Rydbergs formel med kernens masse, og de tre atomer mod stjernens fem
  const Ry = (masse) => 10973731.568 / (1 + 1 / (1822.888 * masse)), luft = (Z, m, fra, til) => 1e9 / (Ry(m) * Z * Z * (1 / til ** 2 - 1 / fra ** 2)) / 1.00028;
  const antal = Object.fromEntries(t.ATOMER.map((x) => [x.id, t.passerMed(x.id).join('')])), G = t.GÅDE, gåde = JSON.stringify(G);
  tjek('Bohrs gåde: stjernens fem streger er heliums med én elektron (hop til ring 4), hver anden passer med hydrogen (0,1-0,4 nm fra), helium med to elektroner passer med ingen, og kun ét atom giver alle fem',
    t.STJERNE.map((x) => x.toFixed(1)).join() === '656.0,541.2,485.9,454.2,433.9' && t.STJERNEHOP.every(([fra, til], i) => til === 4 && Math.abs(luft(2, 4.0015, fra, til) - t.STJERNE[i]) < 0.1)
    && antal.hydrogen === '024' && antal.helium === '' && antal.heliumEn === '01234' && t.atomMed('hydrogen').streger.every((nm, i) => { const d = nm - t.STJERNE[2 * i]; return d > 0.1 && d < 0.4 && Math.abs(nm - luft(1, 1.00728, i + 3, 2)) < 0.15; }), JSON.stringify([t.STJERNE, antal]));
  tjek('Bohrs gåde: teksterne passer med faktafilen (Fleming og Pickering 1896, Evans 1913 med "en streg"), røber ikke svaret før tid, siger ikke, at Bohr så stjernen, eller at stjernen er grøn, og siger ærligt, at stregerne er mørke i virkeligheden',
    /Fleming/.test(G.forord.tekst) && /Pickering/.test(G.forord.tekst) && G.forord.sted === 'USA, 1896' && !/helium/i.test(JSON.stringify([G.forord, G.linjer.start, G.linjer.første])) && /1913.*Evans.*en streg/.test(gåde) && !/Bohr (så|kiggede)|grøn stjerne|stjernen er grøn/i.test(gåde) && /mørke/.test(G.ærligt)
    && t.VEJE.veje[0].opslag === 'gaaden' && t.VEJE.veje.filter((x) => x.primær).length === 1, gåde);
  // "Vennen, der sagde nej" (B5): fælderne i faktafilen (ingen vandt, intet citat, Bohrs egen fortælling), ordet kvantefysik og fotoets kilde
  const V = t.VEN, ven = JSON.stringify(V);
  tjek('Bohr og Einstein: de fire årstal, kvantefysik er forklaret i introduktionen, brevet er omtalt og ikke citeret, historien om kassen er Bohrs egen, ingen af dem "vandt", valget har intet facit, og gåden fører hertil',
    V.år.map((a) => a.id).join() === '1920,1927,1930,1935' && /det allermindste.*kvantefysik/.test(V.intro) && !/[»«“”„]|vandt|tog fejl|havde ret|Læs brevet/i.test(ven) && /ikke i de trykte referater/.test(V.år[1].lille) && /Bohr fortalte senere/.test(V.år[2].efter)
    && /noget andet/.test(V.år[2].lille) && /vores ord/.test(V.år[3].efter) && V.valg.svar.map((x) => x.id).join() === 'einstein,bohr,vedikke' && V.valg.lille === 'Der er ikke noget rigtigt svar her.' && t.GÅDE.videre === 'Men én var ikke tilfreds', ven);
  tjek('Bohr og Einstein: fotoet findes, fylder under 160 KB, og KILDER.md har Ehrenfest og licensen',
    readFileSync(PROJEKT + V.foto.fil).length < 160000 && /`bohr-einstein\.webp`.*Ehrenfest.*Public domain/.test(readFileSync(PROJEKT + 'billeder/biblioteket/KILDER.md', 'utf8')));
  // "Svarsedlerne" (B6): Bells tal i js/data/bell.js og teksternes fælder (ingen "vandt", ingen beskeder, betingelsen om målingen)
  const B = await import('../js/data/bell.js'), { tilfældighed } = await import('../js/data/liv/plade.js');
  const ens8 = B.SEDLER.map(B.ensPåSeddel);
  tjek('Bells sedler: der er otte forskellige, to giver samme svar i 3 ud af 3 og seks i 1 ud af 3, så ingen er under grænsen, og lyspartiklerne svarer ens i 1 ud af 4 ved alle tre par af spørgsmål',
    new Set(B.SEDLER.map(B.nøgle)).size === 8 && ens8.filter((n) => n === 3).length === 2 && ens8.filter((n) => n === 1).length === 6 && Math.min(...ens8) / 3 === B.GRÆNSE && B.PAR.every(([a, b]) => Math.abs(B.ensChance(a, b) - 0.25) < 1e-9) && [0, 1, 2].every((i) => B.ensChance(i, i) === 1), JSON.stringify(ens8));
  const rnd = tilfældighed(1964), måling = [];
  for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { let ens = 0, ja = 0; for (let i = 0; i < 20000; i++) { const [x, y] = B.spørgPar(a, b, rnd); ens += x === y; ja += y; } måling.push({ a, b, ens: ens / 20000, ja: ja / 20000 }); }
  tjek('Bells lyspartikler: det samme spørgsmål giver altid det samme svar, to forskellige giver det i 25 % (20.000 par), og hver for sig er svarene tilfældige (så man ikke kan sende noget), også når testen styrer tilfældet',
    måling.every((m) => (m.a === m.b ? m.ens === 1 : Math.abs(m.ens - 0.25) < 0.015) && Math.abs(m.ja - 0.5) < 0.015) && B.spørgPar(0, 1, () => 0.2499).join() === 'true,true' && B.spørgPar(0, 1, () => 0.2501).join() === 'true,false', JSON.stringify(måling));
  const slut = [];
  for (let i = 0; i < 300; i++) { const f = B.lavForsøg(rnd), start = f.bud(); while (!f.slut()) f.næste(); slut.push({ start, n: f.tal.forskellige, top: f.bud() + f.usikkerhed(), regel1: f.tal.samme === f.tal.sammeEns && f.tal.samme > 100 }); }
  tjek('Bells forsøg: 300 forsøg begynder alle midt på måleren, tager mindst 400 par (ni ud af ti netop 400) og ender med hele usikkerheden under stregen, og regel 1 holder hver gang',
    slut.every((x) => x.start === 0.5 && x.n >= 400 && x.top < 1 / 3 && x.regel1) && slut.filter((x) => x.n === 400).length > 270, JSON.stringify(slut.filter((x) => x.n > 400).map((x) => x.n)));
  const P = t.SPIL, spil = JSON.stringify(P);
  tjek('Svarsedlernes tekster: 1964, 1972 og 2022, betingelsen om, at den ene måling ikke påvirker den anden, står der, ingen af dem "vandt" eller "tog fejl", ordet sammenfiltrede kommer først efter forsøget, og computeren nævnes ærligt',
    P.forord.sted === '1964' && /hvis den ene måling ikke påvirker den anden/.test(P.slut.betyder) && /siden 1972.*Nobelprisen i 2022/.test(P.slut.forsøg) && !/vandt|tog fejl|[»«]/i.test(spil) && !/sammenfilt/i.test(JSON.stringify([P.forord, P.del1, P.del2])) && /sammenfiltrede/.test(P.slut.navn)
    && /computeren/.test(P.slut.ærligt) && /ikke.*sende en besked/.test(P.slut.hvorfor.svar) && !/1 ud af 4/.test(JSON.stringify([P.forord, P.del1, P.del2])) && Object.keys(P.slut.holdt).join() === t.VEN.valg.svar.map((x) => x.id).join(), spil);
  // "Artiklen fra 1913" (B7): skemaet og citaterne er skrevet af efter siderne 4, 7, 10 og 497 (set som billeder 24. december 2026)
  const A13 = t.BOGEN, skema = '1(1) 2(2) 3(2,1) 4(2,2) 5(2,3) 6(2,4) 7(4,3) 8(4,2,2) 9(4,4,1) 10(8,2) 11(8,2,1)';
  tjek('Bohrs artikel: skemaet er det fra s. 497, hver række har lige så mange elektroner som nummeret, og kun de seks første passer med i dag (og neon er (8, 2))',
    t.RINGE_1913.map((r, i) => `${i + 1}(${r})`).join(' ') === skema && t.RINGE_1913.every((r, i) => r.reduce((a, x) => a + x, 0) === i + 1) && t.RINGE_1913.map((_, i) => t.passerIDag(i + 1)).join() === [1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0].map(Boolean).join());
  tjek('Bohrs artikel: de tre citater har ordlyden fra s. 4, 7 og 10, der er intet foto, arkene siger "Vores opsætning, ikke et foto", og brevene (som mangler originalen) er ikke med',
    A13.sider[0].steder.map((x) => `${x.hvor}: ${x.latin}`).join('|') === 's. 4: the electron will approach the nucleus describing orbits of smaller and smaller dimensions|s. 7: The second assumption is in obvious contrast to the ordinary ideas of electrodynamics, but appears to be necessary in order to account for experimental facts.|s. 10: Every second of the lines in this series is identical with a line in the Balmer series of the hydrogen spectrum'
    && A13.mærke === 'Vores opsætning, ikke et foto' && A13.sider.length === 2 && A13.sider.every((x) => x.ark && !x.fil) && !/brev|terning/i.test(JSON.stringify(A13)));
  // "Om Bohr" (B8): faktafilens fælder (afsnit 7), sporvognen er Bohrs egen fortælling, og linkene begge veje står i data
  {
    const O = t.OM, ærligt = O.ærligt.punkter.join(' '), alt8 = JSON.stringify(O);
    const { HVORFOR } = await import('../js/data/hvorfor.js'), { FAKTA } = await import('../js/data/fakta.js'), { mereOm } = await import('../js/data/lys.js');
    const einstein = await bogMed('einstein').tekster(), til = einstein.OM.nørd.punkter.find((x) => x.gaa)?.gaa ?? '';
    tjek('"Om Bohr": "Hvem fik så ret?" er det første spørgsmål, ingen af dem "vandt", Bohr forklarede ikke trinene, sporvognen er hans egen fortælling, bogens spørgsmål får sit svar, og intet står to gange (neon og hafniums navn)',
      A13.sidst === 'Hvem fik så ret?' && /^Hvem fik så ret/.test(O.hvorfor[0].spørgsmål) && /Ingen af dem fik ret i det hele/.test(O.hvorfor[0].svar) && /viser heller ikke/.test(O.hvorfor[0].svar) && O.hvorfor[1].spørgsmål === 'Hvorfor falder elektronen så ikke ind i kernen?' && /1925 og 1926/.test(O.hvorfor[1].svar)
      && /fortalte Bohr/.test(O.hvorfor[2].svar) && /Bohr vidste det ikke/.test(O.knap.linje) && !/vandt|tog fejl|Bohr forklar|neon|latin/i.test(alt8), alt8);
    tjek('"Om Bohr", "Ærligt talt": alt det, turen, gåden, årstallene, spillet og arkene snyder med, og 1,9 eV og 85 % er regnet rigtigt',
      ['længere ude', 'langsommere', 'alt for store', 'den samme elektron', 'svagt i andre farver', 'lige stærke', 'Kassens hop', 'regnet, ikke målt', 'drejer filtrene ikke', 'lige langt fra hinanden', 'Bohr selv og hans venner', 'vores egne'].every((x) => ærligt.includes(x))
      && (13.6 * (1 / 4 - 1 / 9)).toFixed(1) === '1.9' && Math.round(100 * Math.cos(Math.PI / 8) ** 2) === 85 && /1,9 eV/.test(alt8) && /75 %.*85 %/.test(alt8), ærligt);
    tjek('Bohrs links begge veje: ud til Atomets toner, Elektronens trin, hafnium, neon og Einsteins bog, og ind fra Kvantefysik, Lys og farver, bohrium, de to citater og Einsteins bog, og opslagene findes',
      [O.knap.gaa, O.ekstra.gaa, O.hvorfor[3].link.gaa, A13.sider[1].byg.gaa, t.VEN.valg.hvorfor.link.gaa].join() === 'kvante:toner,lys:trin,system:72,vaerksted:10,opdagelser:einstein'
      && HVORFOR.tonerHvordan.link.gaa === 'opdagelser:bohr' && mereOm('trin').join().includes('data-gaa="opdagelser:bohr"') && FAKTA.Bh.navn.includes('data-gaa="opdagelser:bohr"') && CITATER.bohr.bog.id === 'bohr'
      && [CITATER.einsteinTerninger.bog.id, til.replace('opdagelser:', '')].every((x) => x === 'bohr:vennen') && t.OPSLAG.some((o) => o.id === 'vennen'), JSON.stringify([O.knap, O.ekstra, til]));
  }
  tjek('Bohrs laboratorium: ingen tekst siger, at lyset begynder et andet sted, og de tre knapper slipper langt ude (844 nm), i grønt og usynligt', !/begynd|starter|farve/i.test(JSON.stringify([t.FRI.svar, t.FRI.kapitler, t.FRI.slip]))
    && t.FRI.slip.valg.map((v) => farveNavn(t.lysVed(v.r))).join() === 'rød,grøn,ultraviolet', JSON.stringify(t.FRI.slip));
}
// Ørsteds tur (Ø2, docs/drejebog-oersted.md afsnit 5): udslaget følger kasserne og er 45° mod vest med tyve, gløden begynder først efter
// et par kasser og er under platins smeltepunkt, og teksterne lover kun det, turen har vist (ikke ringen).
// Ø3: over nålen drejer den mod vest og under den lige så meget mod øst, og ingen af de fem ting er af jern
{
  const b = bogMed('oersted'), t = await b.tekster(), fl = forløbMed(b.forløb);
  const { udslag, feltVedNål, svingNål } = await import('../js/data/strom.js');
  const g = Array.from({ length: 21 }, (_, n) => udslag({ strøm: t.strømMed(n) }));
  const n = { v: 0, fart: 0 };
  let størst = 0;
  for (let i = 0; i < 400; i++) { svingNål(n, feltVedNål({ strøm: t.SVAG_STRØM }), 0.02); størst = Math.min(størst, n.v); }
  const T = g.map((_, i) => t.trådTemperatur(i));
  tjek('Ørsteds kasser: tyve giver 45° mod vest (minus mod nord), hver kasse giver mere end den forrige, og ingen giver 0. Det lille batteri ryster nålen ca. 5° mod vest, og så falder den til ro på under 4°',
    t.KASSER === 20 && Math.abs(g[20] + 45) < 0.6 && t.gradVest(20) === 45 && t.gradVest(10) === 27 && Math.abs(g[0]) < 1e-9 && g.every((x, i) => !i || x < g[i - 1])
    && Math.abs(størst * 180 / Math.PI + 5) < 0.3 && n.v < 0 && Math.abs(n.v * 180 / Math.PI) < 4, JSON.stringify({ g20: g[20], størst: størst * 180 / Math.PI, ro: n.v * 180 / Math.PI }));
  tjek('Ørsteds tråd: den lyser fra 4 kasser, bliver varmere for hver kasse og er under platins smeltepunkt (2.041 K) med tyve', T[3] < t.SYNLIG && T[4] > t.SYNLIG && T.every((x, i) => i < 2 || x > T[i - 1]) && T[20] === t.VARMEST && t.VARMEST < 2041, JSON.stringify(T));
  // Tråden til siden (i kompassets radier) og over (1) eller under (-1) nålen, med fuld strøm. h/(h² + x²) er facit
  const ved = (side, højde) => udslag({ strøm: t.strømMed(20), cm: t.trådCm(side, højde) });
  const facit = (x, h) => Math.atan2((-20 * 1.7 * h) / (h * h + x * x), 16.8) * 180 / Math.PI;
  tjek('Ørsteds tråd under nålen: 45° mod vest over nålen, 45° mod øst under den, svagere jo længere til siden, og lige ved siden af står nålen mod nord',
    Math.abs(ved(0, 1) + 45.3) < 0.1 && Math.abs(ved(0, -1) - 45.3) < 0.1 && Math.abs(ved(1.12, 0)) < 1e-9 && ved(0.5, 1) < ved(1, 1) && ved(1, 1) < 0
    && [[0.4, 1], [1, 1], [0.7, -1]].every(([s, h]) => Math.abs(ved(s, h) - facit(5 * s, 2 * h)) < 1e-6), JSON.stringify([ved(0, 1), ved(0, -1), ved(0.5, 1), ved(1, 1)]));
  const alt = JSON.stringify([fl, t.VEJE, t.FRI]), [t3, t4] = fl.trin.slice(2);
  // Laboratoriet (Ø3b): på tværs med minus mod øst peger trådens kraft som Jordens, så nålen står helt stille med alle antal kasser
  const { PLADSER: plads, NÅLE, LAB_TING, jernFelt, JERN_PEGER, FRI } = t;
  const tvaers = g.map((_, i) => feltVedNål({ strøm: t.strømMed(i), drejet: plads.tvaers.drejet })), stille = { v: 0, fart: 0 };
  for (let i = 0; i < 500; i++) svingNål(stille, tvaers[20], 0.02);
  const jernV = JERN_PEGER.map((_, i) => { const f = jernFelt(i); return Math.atan2(f.øst, f.nord) * 180 / Math.PI; });
  tjek('Ørsteds laboratorium: på tværs (minus mod øst) står nålen helt stille med 0-20 kasser, ingen tekst siger det, til siden drejer den 22° mod vest, og under nålen lige så meget mod øst som over den mod vest',
    tvaers.every((f, i) => Math.abs(f.øst) < 1e-9 && (!i || f.nord > tvaers[i - 1].nord)) && Math.abs(stille.v) < 1e-9 && FRI.svar.kasser(20, 'tvaers') === '20 af 20 kasser: Tråden ligger på tværs af nålen, med minus mod øst.' && !/stille|rører sig ikke/.test(JSON.stringify([FRI, FRI.svar.åben]))
    && /minus mod nord .*22° mod vest/.test(FRI.svar.kasser(20, 'siden')) && Math.abs(ved(plads.siden.side, 1) + 21.5) < 0.2 && /minus mod nord .*45° mod øst/.test(FRI.svar.kasser(20, 'under')) && FRI.pladser.valg.map((v) => v.id).join() === Object.keys(plads).join(), JSON.stringify({ stille, siden: ved(plads.siden.side, 1) }));
  tjek('Ørsteds laboratorium: kun magnetnålen er magnetisk, jernpladen er den eneste nye ting (metallet hedder kobber), nålen ender hverken mod nord eller på 45° med jern imellem, og teksten om jern har intet gradtal',
    NÅLE.filter((n) => n.magnetisk).map((n) => n.id).join() === 'magnet' && NÅLE.map((n) => n.id).join() === 'magnet,messing,glas' && FRI.kapitler.map((k) => k.tekst).join() === 'Tråden,Ting imellem,Andre nåle' && LAB_TING.map((x) => x.navn).join() === 'glas,træ,kobber,vand,sten,jern'
    && jernV.every((v) => Math.abs(v) > 20 && Math.abs(v + 45) > 20 && Math.abs(v - 45) > 5) && !/\d/.test(FRI.svar.jern) && /minus/.test(FRI.svar.nåle.magnet(true)), JSON.stringify(jernV));
  tjek('Ørsteds tur: fire trin og to gæt med tre svar hver (trin 3 og 4), minus står, når nålen drejer, de fem ting er dem, Ørsted prøvede, og det siges ærligt, at jern kan ændre kraften, og at pladen er af kobber',
    fl.id === 'den-urolige-naal' && fl.trin.map((x) => x.id).join() === 'kreds,kasser,imellem,under' && fl.trin.map((x) => x.gæt?.valg.length ?? 0).join() === '0,0,3,3' && fl.trin.every((x) => x.mereSpørg && x.mere) && [t3, t4].every((x) => x.gæt.valg.every((v) => v.svar))
    && /minus mod nord .*45° mod vest/.test(fl.trin[1].så) && /45° mod øst, og minus er stadig mod nord/.test(t4.så) && /minus mod nord .*27° mod vest/.test(t.FRI.svar.kasser(10))
    && t.TING.map((x) => x.navn).join() === 'glas,træ,metal,vand,sten' && t.TING.every((x) => t3.spørg.includes(x.navn)) && /jern kan ændre/.test(t3.mere) && /kobber/.test(t3.mere));
  tjek('Ørsteds tur: intet røber ringen (gådens svar) eller nævner magnetfeltet, spørgsmålene røber ikke svaret, og fra "Det så du" er gåden den vigtige vej',
    !/magnetfelt|i ring(?!e)|rundt om tråden/i.test(alt) && !/øst|begge|igennem/.test(t4.spørg + t3.spørg + t3.gør + t4.gør) && !/på vej/.test(JSON.stringify(t.VEJE)) && !t.FORSIDE.påVej && t.VEJE.veje.filter((v) => v.opslag).map((v) => `${v.tekst}:${v.opslag}:${v.primær}`).join() === 'Find formen:gaaden:true' && t.OPSLAG.map((o) => o.id).join() === 'forside,fortaelling,gaaden,bogen,om', alt);
  // Gåden "Fire svar" (Ø4, drejebogen afsnit 6): facit fra Ørsteds tekst holdt op mod fysikken på to måder (ringRetning og strøm × retning
  // med strømmen mod nord), og kun ringen passer til alle fire pile
  const { ringRetning } = await import('../js/data/strom.js');
  const { SVAR, FORMER, GÅDE, KERNESÆTNING, retningMed, passer } = t;
  const facitFejl = SVAR.filter((x) => { const p = retningMed(x.pil), f = ringRetning(x.y, x.z, t.strømMed(20)); return Math.hypot(p.y - f.y, p.z - f.z) > 1e-9 || Math.hypot(p.y + x.z, p.z - x.y) > 1e-9; }).map((x) => x.id);
  tjek('Ørsteds gåde: de fire pile fra hans egne linjer passer med feltet om tråden (minus mod nord): under mod vest, over mod øst, øst for den ned og vest for den op, og kun ringen passer til alle fire (lige ind til ingen, samme vej til én)',
    !facitFejl.length && SVAR.map((x) => `${x.id}:${x.pil}`).join() === 'under:venstre,over:højre,øst:ned,vest:op' && FORMER.map((f) => `${f.id}:${passer(f.id).join('+')}`).join() === 'ind:,samme:over,rundt:under+over+øst+vest', JSON.stringify({ facitFejl, passer: FORMER.map((f) => passer(f.id)) }));
  const kort = Object.fromEntries(SVAR.map((x) => [x.id, x.kort.join(' ')])), før = JSON.stringify([GÅDE.forord, GÅDE.alt, GÅDE.skilte, GÅDE.linjer.start, GÅDE.linjer.drejer, GÅDE.linjer.alle, SVAR]);
  tjek('Ørsteds gåde: "Tråden er på vestsiden" hører til nålen øst for den, teksterne før svaret røber ikke ringen, magnetfeltet nævnes ikke, minus står i billedet, og kernesætningen er den fra drejebogen ("passede med")',
    /vestsiden af nålen: .*trykket ned/.test(kort.øst) && /østsiden af nålen: .*løftet/.test(kort.vest) && /under tråden: .*mod vest/.test(kort.under) && /over tråden: .*mod øst/.test(kort.over) && !/\bring|rundt|cirkel/i.test(før) && !/magnetfelt/i.test(JSON.stringify(GÅDE) + KERNESÆTNING)
    && /minus/.test(GÅDE.skilte.minus) && readFileSync(PROJEKT + 'docs/drejebog-oersted.md', 'utf8').includes(`"${KERNESÆTNING}"`) && /i ring om tråden/.test(GÅDE.linjer.former.rundt) && GÅDE.videre === 'Se det i bogen fra 1820' && !GÅDE.påVej, før);
  // De fire sider (Ø5, drejebogen afsnit 7): ni steder, der står ordret i "Linje for linje", latin og dansk til hver side og ingen ord fra i dag
  const B = t.BOGEN, stederØ = B.sider.flatMap((x) => x.steder.map((y) => ({ ...y, side: x.id }))), rækker = B.linjer.rækker, latinØ = (side) => rækker.filter((q) => q.side === side).map((q) => q.latin).join(' ');
  tjek('Ørsteds bog: hele skriftet på fire sider med ni steder, hvert stykke latin står ordret i "Linje for linje" på den samme side, alle linjer har latin og dansk, ringen fører til Strøm og magneter, og magnetfeltet nævnes ikke',
    B.sider.map((x) => `${x.id}:${x.steder.length}`).join() === 's1:3,s2:3,s3:1,s4:2' && stederØ.every((x) => x.latin.split(' … ').every((d) => latinØ(x.side).includes(d.replace(/[.,]$/, '')))) && B.sider.every((x) => latinØ(x.id).length > 500)
    && rækker.every((q) => q.latin && q.dansk && q.linjer && B.sider.some((x) => x.id === q.side)) && stederØ.filter((x) => x.gaa).map((x) => `${x.id}:${x.gaa}`).join() === 'ringen:strom:felt' && /gyros peragere/.test(latinØ('s4')) && /21\. juli 1820/.test(stederØ.at(-1).dansk)
    && /men kun når kredsen er lukket/.test(stederØ.find((x) => x.id === 'kredsen').dansk) && /minus/.test(stederØ.find((x) => x.id === 'reglen').dansk) && !/magnetfelt/i.test(JSON.stringify(B)) && /Experimentacirc00Orst/.test(readFileSync(PROJEKT + 'billeder/biblioteket/KILDER.md', 'utf8')), JSON.stringify(stederØ.map((x) => x.id)));
  // "Om Ørsted" (Ø6): budgettet tjekkes for alle bøger ovenfor. Her vejene ud, linkene tilbage, fælderne og det, turen og gåden snyder med
  const omØ = t.OM, ærligØ = omØ.ærligt.punkter.join(' '), nørdØ = omØ.nørd.punkter.map((x) => x.tekst ?? x).join(' '), svarØ = omØ.hvorfor.map((x) => x.svar);
  const { KORT } = await import('../js/data/strom.js'), { opdagetTekst } = await import('../js/data/fakta.js');
  tjek('"Om Ørsted": den sidste side fører derhen, Gør det selv er de små nåle i Strøm og magneter, Newtons bog og aluminium er linket, og kortet i Strøm og aluminium fører tilbage',
    B.sidst === 'Men var det et tilfælde?' && omØ.hvorfor[0].spørgsmål === 'Var det et tilfælde?' && omØ.knap.gaa === 'strom:felt' && /batteriet/.test(omØ.knap.linje) && omØ.nørd.punkter.filter((x) => x.gaa).map((x) => x.gaa).join() === 'opdagelser:newton,system:13'
    && KORT.find((k) => k.id === 'orsted').link?.gaa === 'opdagelser:oersted' && /^1825 af danskeren H\.C\. Ørsted .*data-gaa="opdagelser:oersted"/.test(opdagetTekst('Al')), JSON.stringify([omØ.knap, opdagetTekst('Al')]));
  tjek('"Om Ørsted": tilfældet er "Ikke helt", Romagnosi havde ingen strøm rundt, de gamle ord er surstof og vandstof, lyset er elektromagnetiske bølger, tallene er turens, og der står ingen præcis dag for det første forsøg',
    /^Ikke helt\./.test(svarØ[0]) && /redaktør skrev i 1820/.test(svarØ[0]) && /nordmanden Christopher Hansteen .*Norge/.test(svarØ[0]) && /^Ja, så vidt vi ved/.test(svarØ[1]) && /ingen strøm rundt/.test(svarØ[1]) && /surstof og vandstof/.test(svarØ[3]) && /1814/.test(svarØ[3]) && /elektromagnetiske bølger/.test(nørdØ)
    && nørdØ.includes('1,7 ampere') && omØ.tal[1].tal === `${t.gradVest(20)}°` && omØ.tal[0].tal === `${B.sider.length} sider` && !/april/i.test(JSON.stringify(omØ)), JSON.stringify(svarØ));
  tjek('"Ærligt talt" hos Ørsted siger, at tegningerne er vores, pladen er kobber og jern er anderledes, nålens retning med jern er valgt, de fire nåle var én, 45° kun er skrevet for tråden over nålen, og at ingen latinkyndig har læst oversættelsen',
    /ingen tegninger i skriftet/.test(ærligØ) && /valgt kobber.*[Jj]ern/.test(ærligØ) && /selv valgt, hvor nålen ender med jern/.test(ærligØ) && /fire nåle .* på samme tid.*én nål/.test(ærligØ) && /45° i alle fire svar.*over nålen/.test(ærligØ)
    && /uddannet i latin/.test(ærligØ) && /præcise dag .*ikke sikkert/.test(ærligØ) && /blev hurtigt svagere/.test(ærligØ), ærligØ);
}
// Newtons tur (N2, docs/drejebog-newton.md afsnit 5 og 14): banerne regnet ud fra kastet (landingen ved 4-7 km/s, en lukket
// bane ved 8 på 112 minutter, væk ved 11, grænserne 7,46 og 10,76), stedet undervejs holdt op mod en beregning skridt for
// skridt, og teksterne: ét gæt med tre svar, ingen kanon og intet om, hvad der sker ved 9-11 km/s (stilguiden C3)
{
  const t = await bogMed('newton').tekster();
  const { kast, kastR, vinkelEfter, kmTekst, omgangTekst, GM, JORD_R, BJERG_KM } = t;
  const km = [4, 5, 6, 7].map((v) => Math.round(kast(v).km));
  const ventet = [1580, 2230, 3300, 6210];
  const otte = kast(8);
  tjek('Newtons baner: stenen lander 1.580, 2.230, 3.300 og 6.210 km væk ved 4-7 km/s, er rundt på 112 minutter ved 8 og kommer aldrig tilbage ved 11',
    km.every((x, i) => Math.abs(x - ventet[i]) <= 10) && [1, 2, 3, 4, 5, 6, 7].every((v) => kast(v).slags === 'lander' && (v === 1 || kast(v).km > kast(v - 1).km))
    && [8, 9, 10].every((v) => kast(v).slags === 'bane') && Math.round(otte.tid / 60) === 112 && kast(11).slags === 'væk'
    && kast(7.45).slags === 'lander' && kast(7.47).slags === 'bane' && kast(10.75).slags === 'bane' && kast(10.77).slags === 'væk'
    && kmTekst(6216) === '6.200 km' && kmTekst(695) === '700 km' && omgangTekst(otte.tid) === '1 time og 52 minutter', JSON.stringify({ km, tid: otte.tid / 60 }));
  // Newtons bevægelse i små skridt (uden formlerne): samme sted efter samme tid
  const afvig = [4, 7, 8, 10, 11].map((v) => {
    const k = kast(v), til = Math.min(k.tid * 0.9, 6000), dt = 0.5;
    let x = 0, y = JORD_R + BJERG_KM, vx = v, vy = 0, tid = 0;
    const træk = () => { const r = Math.hypot(x, y) ** 3; vx -= GM * x / r * dt / 2; vy -= GM * y / r * dt / 2; };
    while (tid < til) { træk(); x += vx * dt; y += vy * dt; træk(); tid += dt; }
    const u = vinkelEfter(k, tid), r = kastR(k, u);
    return Math.hypot(r * Math.sin(u) - x, r * Math.cos(u) - y);
  });
  tjek('Newtons baner: stedet undervejs passer med en beregning skridt for skridt (højst 2 km), og efter en omgang er stenen ved bjerget igen',
    afvig.every((x) => x < 2) && Math.abs(vinkelEfter(otte, otte.tid) - 2 * Math.PI) < 1e-6 && Math.abs(kastR(otte, 0) - JORD_R - BJERG_KM) < 1e-6 && vinkelEfter(kast(5), 1e5) === kast(5).vinkel, JSON.stringify(afvig));
  const fl = forløbMed(bogMed('newton').forløb);
  const alt = JSON.stringify([fl, t.VEJE, t.FRI, t.OPSLAG]);
  const [bjerg, rundt] = fl?.trin ?? [];
  // Ud til Månen (N3): farten og omgangen i en cirkel, og ringen trækkes logaritmisk (hver fordobling er lige lang)
  const { cirkelFart, cirkelTid, fartTal, omløbDele, udTil, udFra, MÅNE_AFSTAND, TOP_R } = t;
  const døgn = [60, MÅNE_AFSTAND].map((r) => cirkelTid(r) / 86400), dobbelt = [2, 4, 8, 16, 32].map((r) => udFra(r) - udFra(r / 2));
  tjek('Newtons ring ud til Månen: 27 døgn og 1,0 km i sekundet ved 60 jordradier (7,6 km i sekundet og 1,6 timer ved bjerget), hver fordobling er lige lang, og enheden vipper ikke ved to døgn',
    døgn.every((d) => Math.round(d) === 27) && fartTal(MÅNE_AFSTAND) === '1,0' && fartTal(TOP_R) === '7,6' && Math.abs(cirkelFart(TOP_R) ** 2 * (JORD_R + BJERG_KM) / GM - 1) < 1e-9
    && omløbDele(cirkelTid(TOP_R)).tal === '1,6' && omløbDele(cirkelTid(60)).tal === '27' && omløbDele(47 * 3600, 1).enhed === 'døgn' && omløbDele(47 * 3600, 0).enhed === 'timer'
    && dobbelt.every((x) => Math.abs(x - dobbelt[0]) < 1e-9) && Math.abs(udTil(0) - TOP_R) < 1e-9 && Math.abs(udTil(1) - 60.3) < 1e-9, JSON.stringify({ døgn, dobbelt }));
  // To ure (N3b): stenens fald på ét sekund og Månens på ét minut (regnet ud fra banen: så langt er cirklen væk fra den lige linje)
  const { stenFald, måneFald, faldTekst, MÅNE_METER, MÅNE_OMLØB } = t;
  const w = 2 * Math.PI * 60 / MÅNE_OMLØB, tangent = MÅNE_METER * (Math.hypot(1, w) - 1); // Pythagoras: tangentens ende minus radius
  const vej = 60 * t.JORD_FOD, fod = Math.round(vej / t.OMLØB_MIN / 1000) * 1000, omkreds = 2 * Math.PI * 384400;
  const led = t.GÅDE.regn.valg.flatMap((v) => v.trin.map((x) => x.linje)).join(' '), dk = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '.');
  tjek('Newtons regnestykke: tallene på skærmen er regnet rigtigt, med Newtons tal og med tal fra i dag',
    t.OMLØB_MIN === 39343 && [t.JORD_FOD, vej, t.OMLØB_MIN, fod, Math.round(vej / 2 / Math.PI / 1e6) * 1e6, Math.round(omkreds / 1000) * 1000, Math.round(omkreds * 1000 / (27.32 * 86400))].every((n) => led.includes(dk(n)))
    && Math.round(fod * fod / (vej / Math.PI)) === 15 && Math.abs(fod * t.PARIS_FOD / 1000 - 61) < 0.5 && Math.abs(1023 ** 2 / (2 * 384400000) - 0.00136) < 5e-6 && Math.abs(0.00136 * 3600 - 4.9) < 0.05 && t.STEDER.map((x) => x.tal).join() === '56½,59,60,60⅓,62½', JSON.stringify({ vej, fod, omkreds }));
  const ure = fl?.trin[3], snyd = t.FRI.kapitler.find((k) => k.id === 'ure')?.skilte.snyd.join(' ') ?? '';
  tjek('Newtons to ure: En sten falder 4,9 m på ét sekund, og Månen falder 4,9 m på ét minut (ud fra banen, 1,4 mm på ét sekund og 61 km frem), og de to er under en halv procent fra hinanden',
    faldTekst(stenFald(1)) === '4,9 m' && faldTekst(måneFald(60)) === '4,9 m' && Math.abs(måneFald(60) - tangent) < 0.001 && Math.abs(måneFald(60) / stenFald(1) - 1) < 0.005
    && (måneFald(1) * 1000).toFixed(1) === '1.4' && Math.round(w * MÅNE_METER / 1000) === 61 && Math.abs(måneFald(30) / måneFald(60) - 0.25) < 1e-9, JSON.stringify([stenFald(1), måneFald(60), tangent]));
  tjek('Newtons trin 4 "To ure": gættet har tre svar (kun ét er "Lige så langt"), og skiltet siger, at det er Månen og dens vej, der er tegnet for små, ikke faldet for stort. Trinet røber ikke, hvor meget svagere tyngden er (gådens del 1)',
    ure?.gæt.valg.length === 3 && ure.gæt.valg.every((x) => x.svar) && ure.gæt.valg.filter((x) => x.tekst === 'Lige så langt').length === 1 && /4,9 meter på ét sekund/.test(ure.spørg) && /samme kraft/.test(ure.så) && /Månetesten/.test(ure.mere) && !/60|3\.600/.test(JSON.stringify(ure))
    && /Månen og dens vej .*for små/.test(snyd), JSON.stringify({ ure, snyd }));
  // Månetesten (N4): Newtons egne tal mod tabellen i drejebogens afsnit 6. Kun 60 · 60 passer, og de to fald er kun ens ved 60
  const m1 = (x) => x.toFixed(1), afstande = [56.5, 59, 60, 60 + 1 / 3, 62.5];
  const passer = t.BRIKKER.filter((n) => Math.abs(t.svagtFald(n) / t.baneFald(60) - 1) < 0.02);
  tjek('Newtons gåde: brikkerne giver 294 m, 4,9 m og 8 cm, kun 60 · 60 passer med Månens fald, og i de fem afstande fra s. 406 mødes de to fald kun ved 60',
    t.BRIKKER.map((n) => t.langtTekst(t.svagtFald(n))).join('|') === '294 m|4,9 m|8 cm' && passer.join() === '3600' && t.OMLØB_MIN === 39343
    && afstande.map((r) => m1(t.baneFald(r))).join() === '4.6,4.8,4.9,4.9,5.1' && afstande.map((r) => m1(t.tyngdeFald(r))).join() === '5.5,5.1,4.9,4.8,4.5'
    && t.GÅDE.brikker.length === 3 && t.GÅDE.linjer.svar.length === 3 && !/3\.600|passer/.test(t.GÅDE.linjer.start + t.GÅDE.forord.tekst) && !/kanon|formel/i.test(JSON.stringify(t.GÅDE)), JSON.stringify(afstande.map((r) => [t.baneFald(r), t.tyngdeFald(r)])));
  // Bogen fra 1687 (N5a): fire sider, otte steder, linje for linje til hver side, tallene fra siderne og links til bøgerne
  const B = t.BOGEN, stederN = B.sider.flatMap((x) => x.steder), side403 = B.linjer.rækker.filter((q) => q.side === 's403').map((q) => q.latin).join(' ');
  const [tider, afst] = [[1 + (18 + 28.6 / 60) / 24, 3 + (13 + 17.9 / 60) / 24, 7 + (3 + 59.6 / 60) / 24, 16 + (18 + 5.2 / 60) / 24], [5.578, 8.876, 14.159, 24.903]]; // Flamsteeds målte række, ikke den, Newton regnede ud fra tiderne
  tjek('Newtons bog: s. 403, 406, 407 og tegningen fra 1728 med otte steder og linje for linje, tabellen følger Keplers regel, tegningens tekst er engelsk og står "s. 5-7", og Galileis og Huygens\' bøger er linket',
    B.sider.map((x) => x.id).join() === 's403,s406,s407,bjerget' && stederN.length === 8 && B.sider.every((x) => B.linjer.rækker.some((q) => q.side === x.id)) && B.linjer.rækker.every((q) => q.latin && q.dansk && q.linjer && B.sider.some((x) => x.id === q.side))
    && afst.every((r, i) => side403.includes(String(r).replace('.', ',')) && Math.abs(r ** 3 / tider[i] ** 2 / 55.2 - 1) < 0.005) && /s\. 5-7/.test(B.sider[3].linjer.titel) && B.sider[3].steder.every((x) => x.sprog === 'en') && B.linjer.rækker.filter((q) => q.side === 'bjerget').every((q) => q.sprog === 'en')
    && stederN.filter((x) => x.gaa).map((x) => x.gaa).join() === 'opdagelser:galilei,opdagelser:huygens' && !/kanon/i.test(JSON.stringify([B.intro, B.sider])) && !B.linjer.rækker.some((q) => /ſ/.test(q.latin)) && t.GÅDE.videre === 'Se det i bogen fra 1687', JSON.stringify(stederN.map((x) => x.id)));
  // "Om Newton" (N5b): budgettet tjekkes for alle bøger ovenfor. Her vejene ud, det ærlige og at teksterne passer til det byggede
  const omN = t.OM, ærligN = omN.ærligt.punkter.join(' '), nørdN = omN.nørd.punkter.map((x) => x.tekst ?? x).join(' ');
  tjek('"Om Newton": fem opslag, den sidste side fører derhen, Gør det selv er overblikket, spørgsmål 4 fører til Einsteins 1915, og "Ærligt talt" siger kanonen, de små Måner, stregernes ender og at ingen latinkyndig har læst oversættelsen',
    t.OPSLAG.map((o) => o.id).join() === 'forside,fortaelling,gaaden,bogen,om' && B.sidst === 'Men hvad betød det?' && omN.knap.gaa === 'solsystem:overblik' && /tidsskyderen/.test(omN.knap.linje) && Math.floor(365.25 / 87.97) === 4
    && omN.hvorfor.length === 4 && omN.hvorfor[3].gaa === 'opdagelser:einstein:tyngden' && /solgte dårligt/.test(omN.hvorfor[1].svar) && /Hooke/.test(omN.hvorfor[2].svar)
    && /Kanonen.*andre fundet på/.test(ærligN) && /Månen og dens vej tegnet meget for små/.test(ærligN) && /kun stregernes ender/.test(ærligN) && /uddannet i latin/.test(ærligN) && /356\.000 og 407\.000/.test(ærligN)
    && /8,876.*ca\. 55 for alle fire/.test(nørdN) && /4\. januar 1643/.test(nørdN) && !/kanon/i.test(JSON.stringify([omN.sætninger, omN.hvorfor, omN.nørd, omN.knap])), JSON.stringify([omN.knap, omN.hvorfor[3]]));
  tjek('Newtons tur: fire trin med kapitel, to gæt med tre svar, kernesætningen, "stenen" og ingen kanon, og ingen tekst siger, hvad der sker ved 9, 10 og 11 km i sekundet',
    fl?.id === 'stenen-og-maanen' && fl.trin[0].id === 'bjerg' && fl.trin.map((x) => x.id).join() === 'bjerg,rundt,ud,ure' && !fl.trin[2].gæt && /27 døgn/.test(fl.trin[2].så) && fl.trin.every((x) => x.kapitel && x.gør && x.så && x.mere && x.mereSpørg) && !bjerg.gæt && rundt.gæt.valg.length === 3
    && rundt.gæt.valg.every((x) => x.svar) && /samme, som holder Månen i dens bane/.test(fl.kernesætning) && !/kanon|kugle/i.test(alt) && !/\b(9|10|11) km i sekundet/.test(alt)
    && t.OPSLAG.find((o) => o.id === 'fortaelling')?.slags === 'scene' && t.VEJE.veje.every((x) => !x.opslag || t.OPSLAG.some((o) => o.id === x.opslag)), alt.slice(0, 300));
}
// Galileis tur (G2, docs/drejebog-galilei.md afsnit 5 og 14, test 4): fire trin med kapitel, ét gæt (8. januar, ét rigtigt
// svar, B4), højst to sætninger i Så, og ingen fælde ("opdagede" den 7. januar). Prikkerne nat for nat står, hvor JPL
// Horizons har månerne på Galileis time (højst 0,05′ fra tallene, to måner i én prik er tættere end ÉN_PRIK), skjulte måner
// er tæt ved Jupiter, og månerne uden for tegningen er uden for synsfeltet. Rækkerne ligner Galileis: "* * O *" den 7.,
// "O * * *" den 8. osv. Månerne går mod uret set fra nord: Foran Jupiter (z < 0) går de mod vest
{
  const g = bogMed('galilei');
  const fl = forløbMed(g.forløb);
  const t = await g.tekster();
  const sætn = (x) => ((x ?? '').replace(/\b(ca|fx)\. /g, '').replace(/\d\. /g, '').match(/[.!?](\s|$)/g) ?? []).length;
  const fejlG = [];
  if (!fl || fl.del !== 'opdagelser' || fl.trin.map((x) => x.id).join() !== 'kikkert,flytter,skyer,fire') fejlG.push('trinene');
  for (const x of fl?.trin ?? []) {
    if (!x.kapitel || !x.gør || !x.så || sætn(x.så) > 2 || !x.spørg?.endsWith('?')) fejlG.push(`${x.id}: teksterne`);
    if (Boolean(x.gæt) !== (x.id === 'flytter') || (x.gæt && !(x.gæt.valg.every((v) => v.tekst && v.svar) && x.gæt.valg.filter((v) => v.svar === 'Rigtigt gættet!').length === 1))) fejlG.push(`${x.id}: gættet`);
    for (const o of x.ord ?? []) if (!ORDBOG.some((y) => y.id === o)) fejlG.push(`${x.id}: ordet ${o}`);
  }
  const alt = JSON.stringify({ ...fl, del: '' }) + JSON.stringify(t.VEJE) + JSON.stringify(t.FRI);
  if (fl?.trin[0].kapitel !== 'Padova, 7. januar 1610' || /opdag/i.test(alt) || /\b(Io|Europa|Ganymedes|Callisto)\b/.test(JSON.stringify(fl?.trin.slice(0, 3)))
    || !/fire måner/.test(fl?.kernesætning) || !/Venus og Merkur/.test(fl?.trin[2].så) || !fl?.opsamling?.hvorfor || !fl?.opsamling?.betydning) fejlG.push('kernesætningen eller fælderne');
  if (t.OPSLAG.find((o) => o.id === 'fortaelling')?.slags !== 'scene' || t.FRI.kapitler.map((k) => k.id).join() !== 'kikkert,flytter,skyer,fire'
    || !t.VEJE.veje.find((v) => v.igen) || !t.VEJE.veje.find((v) => v.primær)?.opslag) fejlG.push('opslaget');
  // Prikkerne mod JPL-tallene
  const tegninger = [];
  for (const nat of t.NÆTTER) {
    if (nat.skyer) { tegninger.push('skyer'); continue; }
    const h = t.nattensTimer(nat);
    for (const p of nat.prikker) {
      const xs = p.facit.map((m) => t.måneSted(m, h).x);
      const midt = xs.reduce((a, b) => a + b, 0) / xs.length;
      if (Math.abs(midt - p.øst) > 0.05 || Math.max(...xs) - Math.min(...xs) >= t.ÉN_PRIK || Math.abs(p.øst) > t.SYNSFELT) fejlG.push(`${nat.dag}. jan.: prikken ${p.facit} ${midt.toFixed(2)}`);
    }
    for (const m of nat.skjult ?? []) if (Math.abs(t.måneSted(m, h).x) >= t.SKJULT_INDEN) fejlG.push(`${nat.dag}. jan.: ${m} er ikke skjult`);
    for (const m of nat.ude ?? []) if (Math.abs(t.måneSted(m, h).x) <= t.SYNSFELT) fejlG.push(`${nat.dag}. jan.: ${m} er ikke ude`);
    const alle = [...nat.prikker.flatMap((p) => p.facit), ...(nat.skjult ?? []), ...(nat.ude ?? [])].sort().join();
    if (alle !== [...t.NAVNE].sort().join()) fejlG.push(`${nat.dag}. jan.: ikke alle fire måner`);
    const øst = nat.prikker.filter((p) => p.øst > 0).length, vest = nat.prikker.length - øst;
    tegninger.push([...Array(øst).fill('*'), 'O', ...Array(vest).fill('*')].join(' '));
  }
  if (tegninger.join('|') !== '* * O *|O * * *|skyer|* * O|* * O|* * O *|* O * * *|skyer|O * * * *') fejlG.push(`tegningerne ${tegninger.join('|')}`);
  if (t.NÆTTER.find((n) => n.dag === 15)?.time !== 19 || !t.NÆTTER.find((n) => n.dag === 13)?.fire || !t.NÆTTER.find((n) => n.dag === 11)?.prikker[0].stor) fejlG.push('15., 13. eller 11. januar');
  // Retningen: foran Jupiter (z < 0) bliver x mindre (mod vest), bagved bliver den større
  for (const m of t.NAVNE) for (let h = 3; h < t.SIDSTE_TIME - 2; h += 6) {
    const a = t.måneSted(m, h), b = t.måneSted(m, h + 2);
    if (Math.abs(a.x) < 1 && Math.abs(a.z) > 1 && Math.sign(b.x - a.x) !== Math.sign(a.z)) { fejlG.push(`retningen for ${m}`); break; }
  }
  if (t.datoKort(t.NÆTTER[0]) !== '7. jan.' || Math.abs(t.måneSted('Callisto', 17).x - 9.07) > 0.02) fejlG.push('datoen eller Callisto den 7.');
  tjek('Galileis tur: fire trin (7. januar, 8. januar, skyer og fire) med korte tekster og ét gæt, ingen navne på månerne før trin 4, og prikkerne nat for nat står, hvor JPL har månerne ("* * O *", "O * * *" … "O * * * *")',
    !fejlG.length, fejlG.join('; '));
}
// Rømers tur (R2, drejebogen afsnit 5, test 4): fire trin med kapitel og to gæt (trin 2 og 3, B4, det rigtige ikke samme sted),
// højst to sætninger i hver Så og tre i hvert Spørg, ordet formørkelse i Ordbogen, kernesætning A, og ingen af fælderne
// (16. november, "Rømer så"). Tallene: Lyset er ca. 36 minutter om vejen 14. august og 46 den 9. november (Horizons), Io
// kommer ca. 10 minutter for sent i november og lidt for tidligt ved oppositionen, Jupiter kan ikke ses i januar, og Io går
// ind i skyggen ca. én Jupiter-radius fra kanten
{
  const fl = forløbMed(bogMed('roemer').forløb);
  const t = await bogMed('roemer').tekster();
  // "ca." og "9." (datoen) er ikke slutningen på en sætning
  const sætn = (x) => ((x ?? '').replace(/\b(ca|fx)\. /g, '').replace(/\d\. /g, '').match(/[.!?](\s|$)/g) ?? []).length;
  const fejlR = [];
  if (!fl || fl.del !== 'opdagelser' || fl.trin.map((x) => x.id).join() !== 'skyggen,sent,hvorfor,november') fejlR.push('trinene');
  const rigtige = [];
  for (const x of fl?.trin ?? []) {
    if (!x.kapitel || !x.gør || !x.så || sætn(x.så) > 2 || sætn(x.spørg) > 3) fejlR.push(`${x.id}: teksterne`);
    if (Boolean(x.gæt) !== (x.id === 'sent' || x.id === 'hvorfor')) fejlR.push(`${x.id}: gæt i trin 2 og 3`);
    if (x.gæt) {
      if (!(x.gæt?.valg.length === 3 && x.gæt.valg.every((v) => v.svar) && x.gæt.valg.filter((v) => v.svar === 'Rigtigt gættet!').length === 1)) fejlR.push(`${x.id}: gættet`);
      else rigtige.push(x.gæt.valg.findIndex((v) => v.svar === 'Rigtigt gættet!'));
    }
    for (const o of x.ord ?? []) if (!ORDBOG.some((y) => y.id === o && y.kunI)) fejlR.push(`${x.id}: ordet ${o}`);
  }
  if (new Set(rigtige).size < 2) fejlR.push('det rigtige gæt står samme sted');
  // B20 (30. november 2026): korte Spørg, gættet står alene i trin 3 (ellers rullede linjen på 844×390), og lyset har
  // sit "Hvorfor …?" (højst tre sætninger)
  const ordR = (y) => (y ?? '').split(/\s+/).filter(Boolean).length;
  const hv = fl?.trin.find((x) => x.id === 'hvorfor'), nov9 = fl?.trin.find((x) => x.id === 'november');
  if (fl?.trin.some((x) => ordR(x.spørg) > 25) || !hv?.gæt?.alene || !/Start uret/.test(nov9?.gør) || !hv?.mereSpørg || !hv?.mere || sætn(hv?.mere) > 3) fejlR.push('B20');
  const alt = JSON.stringify(fl);
  if (!/Lyset bruger altså tid/.test(fl?.kernesætning) || !/selv set Io/.test(fl?.kernesætning) || /16\. november/.test(alt) || /Rømer (så|kigger)/.test(alt)
    || !fl.trin[0].ord.includes('formoerkelse') || !/42½ time/.test(fl.trin[0].så) || !/lidt over halv seks/i.test(fl.trin[3].så)) fejlR.push('kernesætningen eller fælderne');
  if (t.OPSLAG.find((o) => o.id === 'fortaelling')?.slags !== 'scene' || t.FRI.kapitler.length !== 4 || !t.VEJE.veje.find((v) => v.igen) || !t.VEJE.veje.find((v) => v.primær)?.opslag) fejlR.push('opslaget');
  const aug = t.lysMinutter(t.AUGUST), nov = t.lysMinutter(t.NOVEMBER), sent = t.forsinkelse(t.NOVEMBER);
  if (Math.round(aug) !== 36 || Math.round(nov) !== 46 || Math.abs(sent - 10) > 0.4 || t.forsinkelse(t.OPPOSITION) >= 0 || !t.kanSes(t.NOVEMBER) || t.kanSes(236)
    || t.datoTekst(t.NOVEMBER) !== '9. november 1676' || t.datoTekst(t.AUGUST) !== '14. august 1676' || t.datoTekst(t.OPPOSITION) !== '9. juli 1676'
    || t.klokken(t.NOV_SET) !== '17.35.45' || t.NOV_SET - t.NOV_TABEL !== 10 || t.minutTekst(sent) !== '10 minutter') fejlR.push(`tallene ${aug} ${nov} ${sent}`);
  const ind = t.skyggeKant(t.SKYGGE_VINKEL, true), før = t.ioSted(ind - 0.01, t.SKYGGE_VINKEL), efter = t.ioSted(ind + 0.01, t.SKYGGE_VINKEL);
  if (!før.synlig || !efter.iSkygge || før.x < 1.5 || før.x > 2.5 || Math.abs(t.IO_OMLØB - 42.5) > 0.1) fejlR.push(`skyggen ${før.x}`);
  const ord = ORDBOG.find((y) => y.id === 'formoerkelse');
  if (!ord || ord.kunI !== '.fl-tekst' || ord.tekst.length > 260 || !ord.former.includes('formørkelse')) fejlR.push('Ordbogen');
  tjek('Rømers tur: fire trin (Io i skyggen, for tidligt og for sent, hvorfor, 9. november) med korte tekster, kernesætning A og ordet formørkelse, og Horizons giver 36 og 46 minutter og 10 minutter for sent',
    !fejlR.length, fejlR.join('; '));
}
// Rømers gåde, tidsskriftet og "Om Rømer" (R3, drejebogen afsnit 6-9, test 6): perlerne er 36 i august og 46 den 9.
// november (Horizons), de nye er 10, og hele Jordens bane fra H til E er 16,6 minutter. Tidsskriftet har fire sider med seks
// steder, og listen er på latin. "Om Rømer" sender til Jupiter → Månerne, og fælderne står ikke i teksterne (16. november,
// "Rømer så", "målte lysets fart", "den første, der tænkte"). Einsteins "1905: Tiden" og Jupiters måner har links til bogen
{
  const t = await bogMed('roemer').tekster();
  const e = await bogMed('einstein').tekster();
  const læs = (f) => (existsSync(PROJEKT + f) ? readFileSync(PROJEKT + f, 'utf8') : '');
  const fejlR = [];
  if (t.OPSLAG.map((o) => o.id).join() !== 'forside,fortaelling,gaaden,tidsskriftet,om') fejlR.push('opslagene');
  // Eftersynet (25. december 2026): "Hele teksten" har ingen huller, gættet i gåden har ét rigtigt svar, og ingen gadelygter
  if (t.BOGEN.linjer.rækker.some((r) => r.side !== 'liste' && /…/.test(r.latin + r.dansk)) || t.GÅDE.gæt.filter((v) => /^Rigtigt/.test(v.svar)).length !== 1 || /gadelygte/.test(JSON.stringify(t.OM))) fejlR.push('eftersynet');
  if (t.PERLER.august !== 36 || t.PERLER.november !== 46 || t.PERLER.nye !== 10 || Math.abs(t.HELE_BANEN - 16.6) > 0.05 || Math.round(t.FORSKEL_MIO_KM) !== 181
    || Math.abs(t.MINUT_KM / 1e6 - 18) > 0.05 || Math.abs(t.tegnetMinutter(180) - t.tegnetMinutter(0) - t.HELE_BANEN) > 0.01) fejlR.push(`perlerne ${t.PERLER.august} ${t.PERLER.november} ${t.HELE_BANEN}`);
  if (!t.GÅDE.linjer.aug.includes(`${t.PERLER.august} minutter`) || !/^10 minutter, som Rømer sagde/.test(t.GÅDE.linjer.løst1) || !/^16½ minut/.test(t.GÅDE.linjer.løst)
    || !t.GÅDE.linjer.løst1Under.includes('181 millioner km') || !/18 millioner km/.test(t.GÅDE.forord.tekst) || !/22 minutter/.test(t.GÅDE.forord.tekst)
    || t.BOGSTAVER.map((x) => x.navn).join('') !== 'HLKEFG') fejlR.push('gådens tekster');
  const sider = t.BOGEN.sider;
  if (sider.map((x) => x.id).join() !== 's893,fig11,s894,liste' || sider.flatMap((x) => x.steder).length !== 6 || t.BOGEN.sprog !== 'en' || t.BOGEN.sidst !== 'Men troede de ham?'
    || sider.at(-1).steder[0].sprog !== 'la' || !/5\.35\.45/.test(sider.at(-1).steder[0].dansk) || !t.BOGEN.linjer.rækker.every((r) => sider.some((x) => x.id === r.side))) fejlR.push('tidsskriftet');
  const kilder = læs('billeder/biblioteket/KILDER.md');
  if (!sider.every((x) => kilder.includes(x.fil.split('/').pop())) || !/'roemer':/.test(læs('billeder/biblioteket/lav_bogsider.py'))) fejlR.push('KILDER.md eller lav_bogsider.py');
  if (t.OM.knap.gaa !== 'solsystem:jupiter:maaner' || !/Rundetårn/.test(t.OM.hvorfor[3].svar) || !/Uranienborg/.test(t.OM.hvorfor[0].svar) || !/Huygens/.test(t.OM.hvorfor[1].svar)) fejlR.push('"Om Rømer"');
  const alt = JSON.stringify([t.GÅDE, t.BOGEN.intro, t.BOGEN.sider.map((x) => [x.om, x.steder.map((y) => y.dansk)]), t.OM]);
  if (/16\. november/.test(alt) || /Rømer (så|kiggede) selv/.test(alt) || /Rømer målte lysets fart/.test(alt) || /første, der tænkte/.test(alt)) fejlR.push('en fælde');
  const nørd = e.LIGNINGER.tiden.nørd.punkter.find((x) => typeof x === 'object');
  if (nørd?.gaa !== 'opdagelser:roemer' || !/Rømer/.test(nørd.tekst)) fejlR.push('Einsteins link');
  const { SIDER: JUPITER } = await import('../js/data/sider/jupiter.js');
  if (!JUPITER.maaner.emner.some((x) => /lyset bruger tid/.test(x.titel) && /data-gaa="opdagelser:roemer"/.test(x.tekst))) fejlR.push('kortet ved Jupiters måner');
  tjek('Rømers gåde, tidsskriftet og "Om Rømer": 36 og 46 perler (10 nye) og 16,6 minutter for hele banen, fire sider med seks steder, Gør det selv ved Jupiters måner og links fra Einstein og Jupiter',
    !fejlR.length, fejlR.join('; '));
}
// Galileis gåde, bogen fra 1610 og "Om Galilei" (G3, drejebogen afsnit 6-9, test 6): Alle måder at lægge månerne på er prøvet
// med snorene, og hver nat har præcis ét rigtigt svar (det samme som facit). Den 15. giver snorene svaret alene. Bogen har fem
// sider med otte steder inden for siden, og fælderne står ikke i teksterne (navnene er ikke Galileis, månerne er ikke et bevis,
// og han opfandt ikke kikkerten). Citatet og kortet ved Jupiters måner har links til bogen
{
  const t = await bogMed('galilei').tekster();
  const læs = (f) => (existsSync(PROJEKT + f) ? readFileSync(PROJEKT + f, 'utf8') : '');
  const fejlG = [];
  if (t.OPSLAG.map((o) => o.id).join() !== 'forside,fortaelling,gaaden,bogen,om') fejlG.push('opslagene');
  if (t.GÅDE_NÆTTER.map((n) => n.dag).join() !== '15,7,10') fejlG.push('nætterne');
  for (const q of t.GÅDE_NÆTTER) {
    const nat = t.NÆTTER.find((n) => n.dag === q.dag);
    const rigtige = [];
    let fyldte = 0;
    const prøv = (i, valg) => {
      if (i === t.NAVNE.length) {
        const svar = t.tjekNat(nat, valg);
        if (!svar.tom) fyldte++;
        if (svar.rigtigt) rigtige.push(valg);
        return;
      }
      for (const s of [...nat.prikker.keys(), 'jupiter']) if (s === 'jupiter' || t.kanNå(t.NAVNE[i], nat.prikker[s].øst)) prøv(i + 1, { ...valg, [t.NAVNE[i]]: s });
    };
    prøv(0, {});
    const facit = Object.fromEntries(t.NAVNE.map((n) => { const i = nat.prikker.findIndex((p) => p.facit.includes(n)); return [n, i < 0 ? 'jupiter' : i]; }));
    if (rigtige.length !== 1 || JSON.stringify(rigtige[0]) !== JSON.stringify(facit)) fejlG.push(`${q.dag}. jan.: ${rigtige.length} svar`);
    if (q.dag === 15 && fyldte !== 1) fejlG.push('den 15. har mere end ét svar med snorene alene');
    if (!t.GÅDE.linjer[q.dag] || !t.GÅDE.løst[q.dag] || !existsSync(PROJEKT + q.billede)) fejlG.push(`${q.dag}. jan.: teksten eller tegningen`);
    // Luppen passer med prikken: de to måner står dér, og de er tættere end ÉN_PRIK
    if (q.lup) {
      const p = nat.prikker.find((x) => x.facit.length > 1), [a, b] = q.lup.måner;
      if (p.facit.join() !== `${a.navn},${b.navn}` || Math.abs((a.x + b.x) / 120 - p.øst) > 0.05 || Math.hypot(a.x - b.x, a.y - b.y) / 60 >= t.ÉN_PRIK) fejlG.push(`${q.dag}. jan.: luppen`);
    }
  }
  if (t.kanNå('Io', t.NÆTTER.find((n) => n.dag === 10).prikker[1].øst)) fejlG.push('Io kan nå en prik den 10.');
  for (const n of t.NAVNE) if (Math.abs(t.RÆKKEVIDDE[n] - t.OMLØB[n].r) > 0.15) fejlG.push(`snoren for ${n}`);
  // Datoen, når månerne er sluppet løs: februar 1610 havde 28 dage (før stod der "42. feb.", eftersynet 24. december 2026)
  const datoer = [0, 21, 22, 49, 50, 365].map((d) => t.datoEfter(10, 17 + d * 24)).join();
  if (datoer !== '10. jan.,31. jan.,1. feb.,28. feb.,1. marts,10. jan.' || t.datoEfter(10, 24.5) !== '11. jan.') fejlG.push(`datoerne: ${datoer}`);
  const sider = t.BOGEN.sider;
  if (sider.map((x) => x.id).join() !== 's17f,s17b,s18f,s18b,s28f' || sider.flatMap((x) => x.steder).length !== 8 || t.BOGEN.sidst !== 'Men hvad betød det?'
    || !sider.flatMap((x) => x.steder.flatMap((y) => y.felter)).every(([v, o, b, h]) => v >= 0 && o >= 0 && v + b <= 100 && o + h <= 100)
    || !sider.every((x) => existsSync(PROJEKT + x.fil) && t.BOGEN.linjer.rækker.some((q) => q.side === x.id)) || !t.BOGEN.linjer.rækker.every((q) => q.latin && q.dansk && sider.some((x) => x.id === q.side))) fejlG.push('bogen');
  // Rettelserne efter tjekket af oversættelsen (22. december 2026): timerne forklares ét sted, og de rettede ord kommer ikke tilbage
  const bogTekst = JSON.stringify(t.BOGEN), dansk = t.BOGEN.linjer.rækker.map((q) => q.dansk).join(' ');
  if ((bogTekst.match(/solnedgang/g) ?? []).length !== 1 || !/caepit, utra quae/.test(t.BOGEN.linjer.note) || !/ind til Jupiter, var der kun ét bueminut/.test(dansk) || !/verdens midte\. \(.*Solen/.test(dansk)
    || !/fjerne tvivlen hos dem/.test(dansk) || /ét minut|himlens baner|lidt mod nord|argument mod dem/.test(dansk)) fejlG.push('oversættelsen');
  const kilder = læs('billeder/biblioteket/KILDER.md');
  if (!sider.every((x) => kilder.includes(x.fil.split('/').pop())) || !/`galilei-gaade-7\.webp`/.test(kilder) || !/'galilei':/.test(læs('billeder/biblioteket/lav_bogsider.py'))) fejlG.push('KILDER.md eller lav_bogsider.py');
  const sætn = (x) => (x.match(/[.!?](\s|$)/g) ?? []).length;
  if (t.OM.tal.length > 2 || sætn(t.OM.sætninger) > 3 || t.OM.hvorfor.length > 4 || t.OM.knap.gaa !== 'solsystem:jupiter:maaner' || !/^Nej/.test(t.OM.hvorfor[0].svar) || !/Marius/.test(t.OM.hvorfor[1].svar) || !/1757/.test(t.OM.hvorfor[2].svar)
    || !t.OM.nørd.punkter.some((x) => x.gaa === 'opdagelser:huygens')) fejlG.push('"Om Galilei"');
  // Det, turen og gåden snyder med, står i Ærligt talt: synsfeltet, prikkernes størrelse, cirklerne og oversættelsen
  const ærligt = t.OM.ærligt.punkter.join(' ');
  for (const [navn, m] of [['synsfeltet', /19 bueminutter/], ['prikkerne', /større end i virkeligheden/], ['cirklerne', /15\. januar.*runde cirkler/], ['snorene', /Snorene findes ikke/], ['oversættelsen', /oversættelsen fra latin er vores egen\. To andre AI'er/]]) if (!m.test(ærligt)) fejlG.push(`Ærligt talt mangler ${navn}`);
  const alt = JSON.stringify([t.GÅDE, t.BOGEN.intro, sider.map((x) => [x.om, x.steder.map((y) => y.dansk)]), t.OM]);
  if (/beviste/.test(alt) || /opdagede.{0,30}7\. januar/.test(alt) || /Galilei opfandt kikkerten/.test(alt) || /1636/.test(alt)) fejlG.push('en fælde');
  const { SIDER: JUPITER } = await import('../js/data/sider/jupiter.js');
  const { CITATER } = await import('../js/data/citater.js');
  if (!JUPITER.maaner.emner.some((x) => x.titel === 'Hvem fandt dem?' && /data-gaa="opdagelser:galilei"/.test(x.tekst)) || CITATER.galileiJupiter?.bog?.id !== 'galilei') fejlG.push('linkene fra Jupiter og citatet');
  tjek('Galileis gåde, bogen og "Om Galilei": hver nat har præcis ét svar (facit fra JPL), luppen passer, fem sider med otte steder, Ærligt talt siger, hvad turen og gåden snyder med, og links fra Jupiters måner og citatet',
    !fejlG.length, fejlG.join('; '));
}
// ---------- I browseren ----------
const b = await chromium.launch({ args: ARGS });
const fejl = [];
const nySide = async (opsætning, hash, ekstra = '') => {
  const ctx = await b.newContext(opsætning);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') fejl.push('error: ' + m.text()); });
  await page.goto(`${ADRESSE}/?test${ekstra}${hash}`);
  await page.waitForFunction(() => window.atomlabTest, null, { timeout: 20000 });
  return { page, ctx };
};
// To billeder er tegnet, så det, der først sættes i det næste billede, er på plads
const toBilleder = (page) => page.evaluate(() => new Promise((klar) => requestAnimationFrame(() => requestAnimationFrame(klar))));
const vent = (page, f, a, ms = 8000) => page.waitForFunction(f, a, { timeout: ms }).then(() => true, () => false);
// Bogen står stille: bladet er vendt, og alt, der toner eller glider ind, er færdigt. Bruges før pladser og størrelser måles, i
// stedet for en fast pause: Under toningen (320 ms, længere når andre tests kører) måles en knap på 44 px til 43,99998, og
// ligningens gamle linje ligger som en kopi ovenpå og gør kassen for bred. Så ét billede mere, for resten sættes i det næste
const ståStille = async (page) => {
  await page.waitForFunction(() => !document.querySelector('#opdBog :is(.bog-blad, .lg-morf-kopi)')
    && document.querySelector('#opdBog').getAnimations({ subtree: true }).every((x) => x.playState === 'finished' || x.playState === 'paused' || x.effect.getTiming().iterations === Infinity), null, { timeout: 20000, polling: 100 });
  await toBilleder(page);
};
const påHylden = () => window.atomlabTest?.opdagelser && !document.getElementById('opdHyldeSide').hidden && document.querySelector('#opdagelser:not(.skjult)');

// Fra menuen: delen hentes først, når den åbnes, og hylden har alle ti
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '');
  const førHentet = await page.evaluate(() => atomlabTest.hentet('opdagelser'));
  await page.evaluate(() => { location.hash = '#opdagelser'; });
  const hylde = await vent(page, påHylden, null, 15000);
  const ryg = await page.evaluate(() => atomlabTest.opdagelser.hylde());
  tjek('fra menuen: hentes først, når delen åbnes, og hylden har Tycho, Galilei, Huygens, Rømer, Newton, Ørsted, Curie, Einstein og Bohr med omslaget frem og kun én grå ryg (Lehmann)',
    !førHentet && hylde && ryg.map((r) => r.id).join() === 'tycho,galilei,huygens,roemer,newton,oersted,curie,einstein,bohr,lehmann' && ryg.filter((r) => r.bygget).map((r) => r.id).join() === 'tycho,galilei,huygens,roemer,newton,oersted,curie,einstein,bohr', JSON.stringify(ryg));
  // Omslagene: titlen og navnet står inden for omslaget (Tychos titel fylder to linjer, T1)
  const omslag = await page.evaluate(() => [...document.querySelectorAll('#opdHylde .opd-omslag')].every((o) => {
    const r = o.getBoundingClientRect();
    return [...o.querySelectorAll('.opd-omslag-titel, .opd-omslag-navn, img')].every((e) => { const x = e.getBoundingClientRect(); return x.top >= r.top - 0.5 && x.bottom <= r.bottom + 0.5 && x.height > 0; });
  }));
  tjek('omslagene: titel, navn og portræt står inden for omslaget', omslag);
  // De ti bøger på to rækker på pc og tablet på langs (fra 25. december 2026, mere i tests/hylden.mjs) og én på en lav skærm på
  // langs, og navnene står helt
  const rækker = [];
  for (const [width, height] of [[1920, 1080], [1024, 768], [844, 390], [740, 360], [667, 375], [568, 320], [1280, 800]]) {
    await page.setViewportSize({ width, height });
    await toBilleder(page);
    rækker.push(await page.evaluate(() => ({ bredde: innerWidth, rækker: new Set([...document.querySelectorAll('#opdHylde .opd-plads')].map((e) => Math.round(e.getBoundingClientRect().bottom))).size,
      // Selve skriftens bredde: scrollWidth er rundet til hele pixel, så et navn, der manglede 0,4 px på 568 px, så helt ud
      klippet: [...document.querySelectorAll('#opdHylde :is(.opd-omslag-navn, .opd-omslag-titel)')].filter((e) => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect().width > e.closest('.opd-omslag').clientWidth + 0.05 || (e.matches('.opd-omslag-navn') && g.getBoundingClientRect().width > e.getBoundingClientRect().width + 0.05); }).map((e) => e.textContent),
      små: [...document.querySelectorAll('#opdHylde .opd-omslag img')].filter((e) => e.getBoundingClientRect().height < 50).map((e) => e.getAttribute('src')) }))); // en lang titel (Curie, C1) må ikke tage portrættets plads
  }
  tjek('hylden: de ti bøger står på to rækker på pc og tablet på langs og én på en telefon på langs, navnene står helt, og alle portrætter har plads', rækker.every((r) => r.rækker === (r.bredde >= 1000 ? 2 : 1) && !r.klippet.length && !r.små.length), JSON.stringify(rækker));
  // Tychos omslag åbner forsiden med portrættet, spørgsmålet og W'et. Bogen har kun forsiden, så "Begynd" er der ikke (A9)
  await page.click('#opdHylde [data-bog="tycho"]');
  const tychoÅben = await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside' && document.getElementById('opdBog').dataset.bog === 'tycho');
  const tycho = await page.evaluate(() => ({
    titel: document.querySelector('#opdBog .bog-titel')?.textContent,
    portræt: document.querySelector('#opdBog .bog-portræt img')?.getAttribute('src'),
    stjerner: document.querySelectorAll('#opdBog .bog-kort .bog-træsnit polygon').length,
    begynd: !!document.querySelector('#opdBog .bog-begynd'),
    antal: atomlabTest.opdagelser.vist().antal,
    ryg: document.querySelector('#opdHylde [data-bog="tycho"]')?.style.getPropertyValue('--ryg'),
  }));
  tjek('Tychos omslag åbner forsiden med spørgsmålet, de Gheyns portræt og W\'et med seks stjerner, og uden "Begynd", når der kun er forsiden',
    tychoÅben && tycho.titel === 'Hvor kom den nye stjerne fra?' && tycho.portræt?.endsWith('tycho.webp') && tycho.stjerner === 6 && tycho.begynd === (tycho.antal > 1) && tycho.ryg === '#1c2a44', JSON.stringify(tycho));
  await page.keyboard.press('Escape');
  await vent(page, påHylden);
  // Einsteins omslag (E1) åbner forsiden med spørgsmålet, Schmutzers portræt, vignetten (to visere, sekundviseren og
  // lysglimtet) og skriften Old Standard. Bogen har kun forsiden, så "Begynd" er der ikke (A9)
  await page.click('#opdHylde [data-bog="einstein"]');
  const einsteinÅben = await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside' && document.getElementById('opdBog').dataset.bog === 'einstein');
  await page.evaluate(() => document.fonts.ready);
  const einstein = await page.evaluate(() => ({
    titel: document.querySelector('#opdBog .bog-titel')?.textContent,
    portræt: document.querySelector('#opdBog .bog-portræt img')?.getAttribute('src'),
    visere: document.querySelectorAll('#opdBog .bog-vignet .bog-vignet-viser').length,
    glimt: !!document.querySelector('#opdBog .bog-vignet .bog-vignet-glimt') && !!document.querySelector('#opdBog .bog-vignet .bog-vignet-sekund'),
    tal: document.querySelectorAll('#opdBog .bog-vignet .bog-vignet-tal text').length,
    begynd: !!document.querySelector('#opdBog .bog-begynd'),
    bevæger: ['glimt', 'sekund', 'flamme'].every((k) => document.querySelector(`#opdBog .bog-vignet-${k}`)?.getAnimations().length === 1),
    antal: atomlabTest.opdagelser.vist().antal,
    skrift: document.fonts.check('40px "AtomLab Old Standard"') && [...document.fonts].some((f) => f.family.includes('AtomLab Old Standard') && f.style === 'italic' && f.status === 'loaded'),
    ryg: document.querySelector('#opdHylde [data-bog="einstein"]')?.style.getPropertyValue('--ryg'),
    titelLinjer: Math.round(document.querySelector('#opdBog .bog-titel').getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector('#opdBog .bog-titel')).lineHeight)),
  }));
  tjek('Einsteins omslag åbner forsiden med spørgsmålet (to linjer på pc), Schmutzers portræt, lommeuret med to visere, sekundviseren, 11 romertal og lysglimtet (glimtet, lampen og sekundviseren bevæger sig), skriften Old Standard, og uden "Begynd", når der kun er forsiden',
    einsteinÅben && einstein.titel === 'Hvad sker der, når lyset er lige hurtigt for alle?' && einstein.portræt?.endsWith('einstein.webp') && einstein.visere === 2 && einstein.glimt
    && einstein.tal === 11 && einstein.bevæger && einstein.begynd === (einstein.antal > 1) && einstein.skrift && einstein.ryg === '#4a1f2a' && einstein.titelLinjer <= 2, JSON.stringify(einstein));
  await page.keyboard.press('Escape');
  await vent(page, påHylden);
  // Rømers omslag (R1) åbner forsiden med spørgsmålet, Conings portræt og kikkerten med Jupiter, fire måner og navnet Io.
  // Bogen har kun forsiden, så "Begynd" er der ikke (A9)
  await page.click('#opdHylde [data-bog="roemer"]');
  const roemerÅben = await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside' && document.getElementById('opdBog').dataset.bog === 'roemer');
  const roemer = await page.evaluate(() => ({
    titel: document.querySelector('#opdBog .bog-titel')?.textContent,
    portræt: document.querySelector('#opdBog .bog-portræt img')?.getAttribute('src'),
    jupiter: !!document.querySelector('#opdBog .bog-kikkert .bog-kikkert-jupiter'),
    måner: document.querySelectorAll('#opdBog .bog-kikkert .bog-kikkert-måne').length,
    navn: document.querySelector('#opdBog .bog-kikkert .bog-kikkert-navn')?.textContent,
    begynd: !!document.querySelector('#opdBog .bog-begynd'),
    antal: atomlabTest.opdagelser.vist().antal,
    ryg: document.querySelector('#opdHylde [data-bog="roemer"]')?.style.getPropertyValue('--ryg'),
  }));
  tjek('Rømers omslag åbner forsiden med spørgsmålet, Conings portræt og kikkerten med Jupiter, fire måner og navnet Io, og uden "Begynd", når der kun er forsiden',
    roemerÅben && roemer.titel === 'Hvorfor kom Io for sent?' && roemer.portræt?.endsWith('roemer.webp') && roemer.jupiter && roemer.måner === 4 && roemer.navn === 'Io'
    && roemer.begynd === (roemer.antal > 1) && roemer.ryg === '#23402f', JSON.stringify(roemer));
  await page.keyboard.press('Escape');
  await vent(page, påHylden);
  // Galileis omslag (G1) åbner forsiden med spørgsmålet, Sustermans' portræt og den første nat i blæk: Jupiter som en ring,
  // to stjerner til venstre (øst) og én til højre, "Ori." og "Occ.". Bogen har kun forsiden, så "Begynd" er der ikke (A9)
  await page.click('#opdHylde [data-bog="galilei"]');
  const galileiÅben = await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside' && document.getElementById('opdBog').dataset.bog === 'galilei');
  const galilei = await page.evaluate(() => {
    const j = document.querySelector('#opdBog .bog-nat .bog-nat-jupiter')?.getBoundingClientRect();
    const st = [...document.querySelectorAll('#opdBog .bog-nat .bog-nat-stjerne')].map((e) => e.getBoundingClientRect());
    return {
      titel: document.querySelector('#opdBog .bog-titel')?.textContent,
      portræt: document.querySelector('#opdBog .bog-portræt img')?.getAttribute('src'),
      venstre: st.filter((x) => j && x.right < j.left).length, højre: st.filter((x) => j && x.left > j.right).length,
      linje: st.every((x) => j && Math.abs((x.top + x.bottom) / 2 - (j.top + j.bottom) / 2) < 1),
      retning: [...document.querySelectorAll('#opdBog .bog-nat .bog-nat-retning')].map((e) => e.textContent).join(),
      begynd: !!document.querySelector('#opdBog .bog-begynd'),
      antal: atomlabTest.opdagelser.vist().antal,
      ryg: document.querySelector('#opdHylde [data-bog="galilei"]')?.style.getPropertyValue('--ryg'),
    };
  });
  tjek('Galileis omslag åbner forsiden med spørgsmålet, Sustermans\' portræt og den første nat (to stjerner mod øst, én mod vest, på en linje, "Ori." og "Occ."), og uden "Begynd", når der kun er forsiden',
    galileiÅben && galilei.titel === 'Hvad var de små stjerner ved Jupiter?' && galilei.portræt?.endsWith('galilei.webp') && galilei.venstre === 2 && galilei.højre === 1 && galilei.linje
    && galilei.retning === 'Ori.,Occ.' && galilei.begynd === (galilei.antal > 1) && galilei.ryg === '#3a2645', JSON.stringify(galilei));
  await page.keyboard.press('Escape');
  await vent(page, påHylden);
  // Newtons omslag (N1) åbner forsiden med spørgsmålet, Knellers portræt og vignetten: bjerget V øverst på Jorden, tre buer til
  // højre for det og Månen ude til højre. Bogen har kun forsiden, så "Begynd" er der ikke (A9)
  await page.click('#opdHylde [data-bog="newton"]');
  const newtonÅben = await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside' && document.getElementById('opdBog').dataset.bog === 'newton');
  const newton = await page.evaluate(() => {
    const f = (s) => document.querySelector(`#opdBog .bog-bjerg ${s}`)?.getBoundingClientRect();
    const jord = f('.bog-bjerg-jord'), top = f('.bog-bjerg-top'), måne = f('.bog-bjerg-måne');
    return {
      titel: document.querySelector('#opdBog .bog-titel')?.textContent,
      portræt: document.querySelector('#opdBog .bog-portræt img')?.getAttribute('src'),
      buer: [...document.querySelectorAll('#opdBog .bog-bjerg .bog-bjerg-bue')].filter((e) => e.getBoundingClientRect().right > top.right).length,
      bjerg: top.top < jord.top && Math.abs((top.left + top.right) - (jord.left + jord.right)) < 2, måne: måne.left > jord.right + jord.width,
      bogstaver: [...document.querySelectorAll('#opdBog .bog-bjerg-bogstav')].map((e) => e.textContent).join(),
      begynd: !!document.querySelector('#opdBog .bog-begynd'), antal: atomlabTest.opdagelser.vist().antal,
    };
  });
  tjek('Newtons omslag åbner forsiden med spørgsmålet, Knellers portræt og vignetten (bjerget V på toppen, tre buer mod højre og Månen langt ude), og uden "Begynd", når der kun er forsiden',
    newtonÅben && newton.titel === 'Hvorfor falder Månen ikke ned?' && newton.portræt?.endsWith('newton.webp') && newton.buer === 3 && newton.bjerg && newton.måne
    && newton.bogstaver === 'V,Månen' && newton.begynd === (newton.antal > 1), JSON.stringify(newton));
  await page.keyboard.press('Escape');
  await vent(page, påHylden);
  // Ørsteds omslag (Ø1) åbner forsiden med spørgsmålet, Eckersbergs portræt og kompasset under tråden (nålens røde ende til
  // venstre). Skriften Bodoni hentes først nu. Så længe bogen kun har forsiden, står der "på vej" i rækken under bogen i
  // stedet for "Begynd", pilene og sidetallet
  const bodoni = () => page.evaluate(() => [...document.fonts].filter((f) => f.family.includes('AtomLab Bodoni')).map((f) => `${f.style} ${f.status}`).sort().join());
  const bodoniFør = await bodoni();
  await page.click('#opdHylde [data-bog="oersted"]');
  const oerstedÅben = await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside' && document.getElementById('opdBog').dataset.bog === 'oersted');
  await page.evaluate(async () => { await document.fonts.ready; });
  const bodoniEfter = await bodoni();
  const oersted = await page.evaluate(() => {
    const f = (s) => document.querySelector(`#opdBog ${s}`)?.getBoundingClientRect();
    const tråd = f('.bog-kompas-tråd'), nord = f('.bog-kompas-nord'), syd = f('.bog-kompas-syd');
    return {
      titel: document.querySelector('#opdBog .bog-titel')?.textContent, portræt: document.querySelector('#opdBog .bog-portræt img')?.getAttribute('src'),
      kompas: tråd.bottom < nord.top && nord.right <= syd.left + 1 && Math.abs(nord.top + nord.bottom - syd.top - syd.bottom) < 1,
      påVej: document.querySelector('#opdBog .bog-paa-vej')?.textContent ?? '', begynd: !!document.querySelector('#opdBog .bog-begynd'), antal: atomlabTest.opdagelser.vist().antal,
      pile: [...document.querySelectorAll('#opdBog :is(.bog-pil, .bog-midt)')].filter((e) => e.offsetWidth).length,
    };
  });
  tjek('Ørsteds omslag åbner forsiden med spørgsmålet, Eckersbergs portræt og kompasset under tråden, skriften Bodoni hentes først med bogen, og "på vej" står i stedet for "Begynd" og pilene, når der kun er forsiden',
    oerstedÅben && oersted.titel === 'Hvorfor drejede kompasnålen?' && oersted.portræt?.endsWith('oersted.webp') && oersted.kompas && bodoniFør === '' && bodoniEfter === 'italic loaded,normal loaded'
    && oersted.begynd === (oersted.antal > 1) && /på vej/.test(oersted.påVej) === (oersted.antal === 1) && (oersted.antal > 1 || oersted.pile === 0), JSON.stringify({ bodoniFør, bodoniEfter, ...oersted }));
  await page.keyboard.press('Escape');
  await vent(page, påHylden);
  // Bohrs omslag (B1) åbner forsiden med spørgsmålet, portrættet og vignetten: kernen midt i den ene ring og elektronen på den
  await page.click('#opdHylde [data-bog="bohr"]');
  const bohrÅben = await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside' && document.getElementById('opdBog').dataset.bog === 'bohr');
  await ståStille(page);
  const bohr = await page.evaluate(() => {
    const midt = (s) => { const r = document.querySelector(`#opdBog ${s}`).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    const [f, g] = [...document.querySelectorAll('#opdBog .bog-atom-ring')].map((e) => e.getBoundingClientRect()); // ringens bageste og forreste halvdel
    const k = midt('.bog-atom-kerne'), e = midt('.bog-atom-elektron'), rx = f.width / 2, ry = (g.bottom - f.top) / 2, c = [f.left + rx, f.top + ry];
    return {
      titel: document.querySelector('#opdBog .bog-titel')?.textContent, portræt: document.querySelector('#opdBog .bog-portræt img')?.getAttribute('src'),
      kerneMidt: Math.hypot(k[0] - c[0], k[1] - c[1]) < 1.5, påRingen: Math.abs(((e[0] - c[0]) / rx) ** 2 + ((e[1] - c[1]) / ry) ** 2 - 1) < 0.08,
      ringe: document.querySelectorAll('#opdBog .bog-atom-ring').length, elektroner: document.querySelectorAll('#opdBog .bog-atom-elektron').length,
      påVej: document.querySelector('#opdBog .bog-paa-vej')?.textContent ?? '', begynd: !!document.querySelector('#opdBog .bog-begynd'), antal: atomlabTest.opdagelser.vist().antal,
    };
  });
  tjek('Bohrs omslag åbner forsiden med spørgsmålet, portrættet og vignetten (kernen midt i én ring, og elektronen på ringen), og "på vej" står i stedet for "Begynd", når der kun er forsiden',
    bohrÅben && bohr.titel === 'Hvorfor falder elektronen ikke ind i kernen?' && bohr.portræt?.endsWith('bohr.webp') && bohr.kerneMidt && bohr.påRingen && bohr.ringe === 2 && bohr.elektroner === 1
    && bohr.begynd === (bohr.antal > 1) && /på vej/.test(bohr.påVej) === (bohr.antal === 1), JSON.stringify(bohr));
  await page.keyboard.press('Escape');
  await vent(page, påHylden);
  // Curies omslag (C1) åbner forsiden med spørgsmålet, portrættet og vignetten: én krystal på pladen, viseren forbi skalaens sidste
  // streg, og intet i farver
  await page.click('#opdHylde [data-bog="curie"]');
  const curieÅben = await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside' && document.getElementById('opdBog').dataset.bog === 'curie');
  await ståStille(page);
  const curie = await page.evaluate(() => {
    const kasse = (s) => document.querySelector(`#opdBog .bog-krystal ${s}`).getBoundingClientRect();
    const skala = kasse('path.bog-krystal-fin[d*="A"]'), viser = kasse('.bog-krystal-viser');
    return {
      titel: document.querySelector('#opdBog .bog-titel')?.textContent, portræt: document.querySelector('#opdBog .bog-portræt img')?.getAttribute('src'),
      heltUde: viser.right > skala.right && viser.top > skala.bottom - 1, krystaller: document.querySelectorAll('#opdBog .bog-krystal g').length,
      farver: [...new Set([...document.querySelectorAll('#opdBog .bog-krystal svg :not(g)')].flatMap((e) => { const s = getComputedStyle(e); return [s.fill, s.stroke]; }))].filter((f) => f !== 'none').length,
      påVej: document.querySelector('#opdBog .bog-paa-vej')?.textContent ?? '', begynd: !!document.querySelector('#opdBog .bog-begynd'), antal: atomlabTest.opdagelser.vist().antal,
    };
  });
  tjek('Curies omslag åbner forsiden med spørgsmålet, portrættet og vignetten (én krystal, viseren helt ude, kun blæk og papir), og "på vej" står i stedet for "Begynd", når der kun er forsiden',
    curieÅben && curie.titel === 'Hvorfor strålede stenen mere end rent uran?' && curie.portræt?.endsWith('curie.webp') && curie.heltUde && curie.krystaller === 1 && curie.farver === 2
    && curie.begynd === (curie.antal > 1) && /på vej/.test(curie.påVej) === (curie.antal === 1), JSON.stringify(curie));
  await page.keyboard.press('Escape');
  await vent(page, påHylden);
  // En grå ryg åbner ingen bog, men stiller bogens spørgsmål
  await page.click('#opdHylde [data-bog="lehmann"]');
  const linje = await page.textContent('#opdLinje');
  tjek('en grå ryg stiller sit spørgsmål og åbner ingen bog', linje === rygLinje(bogMed('lehmann')) && linje.endsWith('?') && (await page.evaluate(() => atomlabTest.opdagelser.vist())) === null, linje);
  // Huygens' omslag åbner forsiden
  await page.click('#opdHylde [data-bog="huygens"]');
  const åben = await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  const forside = await page.evaluate(() => ({
    titel: document.querySelector('#opdBog .bog-titel')?.textContent,
    portræt: document.querySelector('#opdBog .bog-portræt img')?.getAttribute('src'),
    begynd: !!document.querySelector('#opdBog .bog-begynd'),
    hylde: !document.getElementById('opdHyldeSide').hidden,
  }));
  tjek('omslaget åbner forsiden med spørgsmålet, portrættet og "Begynd", og hylden er væk (én ting ad gangen)',
    åben && forside.titel === 'Hvorfor havde Saturn ører?' && forside.portræt?.endsWith('huygens.webp') && forside.begynd && !forside.hylde, JSON.stringify(forside));
  // Bladringen: "Begynd", "›", "‹", piletasterne, grænserne og Esc
  await page.click('#opdBog .bog-begynd');
  const n1 = await page.evaluate(() => atomlabTest.opdagelser.vist().nr);
  await page.keyboard.press('ArrowLeft');
  const n0 = await page.evaluate(() => atomlabTest.opdagelser.vist().nr);
  await page.keyboard.press('ArrowRight');
  await page.click('#opdBog .bog-pil[data-bladr="1"]'); // (på forsiden står "Begynd ›" i stedet for "›")
  const n2 = await page.evaluate(() => atomlabTest.opdagelser.vist().nr);
  const antal = await page.evaluate(() => atomlabTest.opdagelser.vist().antal);
  for (let i = 0; i < antal + 2; i++) await page.evaluate(() => atomlabTest.opdagelser.bladr(1));
  const sidst = await page.evaluate(() => ({ nr: atomlabTest.opdagelser.vist().nr, næste: document.querySelector('#opdBog .bog-pil[data-bladr="1"]').disabled, tal: document.querySelector('#opdBog .bog-sidetal').textContent }));
  // Bogen fortsætter (8. december 2026): hvert opslag efter forsiden slutter med "Næste side" og næste opslags navn, og det
  // sidste med "Tilbage til hylden". Prikkerne er siderne (et tryk går dertil)
  const næsteSider = [];
  for (let i = antal - 1; i >= 1; i--) {
    næsteSider.unshift(await page.evaluate(() => [...document.querySelectorAll('#opdBog > .bog-ramme:not(.bog-blad) .bog-næste-knap')].map((k) => k.textContent).join('|')));
    await page.evaluate(() => atomlabTest.opdagelser.bladr(-1));
  }
  const titler = await page.evaluate(async () => (await import('./js/data/opdagelser/huygens.js')).OPSLAG.map((o) => o.titel));
  await page.click('#opdBog .bog-prik[data-side="2"]');
  const prik = await page.evaluate(() => ({ nr: atomlabTest.opdagelser.vist().nr, prikker: document.querySelectorAll('#opdBog .bog-prik').length, her: document.querySelector('#opdBog .bog-prik.her')?.dataset.side }));
  for (let i = 0; i < antal; i++) await page.evaluate(() => atomlabTest.opdagelser.bladr(1));
  await page.click('#opdBog > .bog-ramme:not(.bog-blad) .bog-næste-knap[data-hylden]');
  const tilHylden = await vent(page, påHylden);
  await page.evaluate(() => atomlabTest.opdagelser.åbn('huygens'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await page.keyboard.press('Escape');
  const tilbage = await vent(page, påHylden);
  const forventet = titler.slice(2).map((t) => `Næste side ${t} ›`).concat('Tilbage til hylden ›');
  tjek('bladring: "Begynd", "›" og piletasterne går frem og tilbage, den sidste side stopper (› grå, "Side 5 af 5"), hvert opslag slutter med "Næste side" og navnet (det sidste med "Tilbage til hylden", der går til hylden), en prik går til sin side, og Esc går til hylden',
    n1 === 1 && n0 === 0 && n2 === Math.min(2, antal - 1) && sidst.nr === antal - 1 && sidst.næste && sidst.tal === `Side ${antal} af ${antal}`
    && næsteSider.every((x, i) => x === forventet[i] || (x === '' && i === 1)) && prik.nr === 2 && prik.prikker === antal && prik.her === '2' && tilHylden && tilbage,
    JSON.stringify({ n0, n1, n2, sidst, næsteSider, forventet, prik, tilHylden, tilbage }));
  await ctx.close();
}

// "Begynd ›" er helt synlig i alle bøger i et browservindue, der ikke er i fuld skærm (eftersynet, fund 1, 22. december
// 2026: den lå i siden og var skjult under kanten i tre af de fem bøger). Den står i rækken under bogen i stedet for "›"
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 700 } }, '#opdagelser');
  await vent(page, påHylden, null, 15000);
  const set = {};
  const medTur = byggede().filter((x) => x.forløb); // en bog med kun forsiden har ingen "Begynd"
  for (const [width, height] of [[1280, 700], [1536, 730]]) {
    await page.setViewportSize({ width, height });
    for (const b of medTur) {
      await page.evaluate((id) => atomlabTest.opdagelser.åbn(id), b.id);
      await vent(page, (id) => atomlabTest.opdagelser.vist()?.bog === id, b.id);
      set[`${b.id} ${width}×${height}`] = await page.evaluate(() => {
        const k = document.querySelector('#opdBog .bog-begynd'), r = k.getBoundingClientRect();
        const øverst = (x, y) => document.elementFromPoint(x, y) === k; // intet ligger oven på den, og intet klipper den
        return r.height >= 44 && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight
          && øverst(r.left + r.width / 2, r.top + 2) && øverst(r.left + r.width / 2, r.bottom - 2) && !document.querySelector('#opdBog .bog-pil[data-bladr="1"]').getClientRects().length;
      });
    }
  }
  tjek('"Begynd ›" er helt synlig i alle bøger med en tur på 1280×700 og 1536×730, i stedet for "›"', medTur.length >= 6 && Object.keys(set).length === 2 * medTur.length && Object.values(set).every(Boolean), JSON.stringify(set));
  await ctx.close();
}

// Fortællingen som forløb (H2): starter efter "Begynd" første gang, bladringen er låst imens, "Spring over" gør opslaget
// til et laboratorium, og næste gang starter det ikke af sig selv (test 4). Handlingerne i de tre trin gennem
// testadgangen: linsen, nætterne og ringen fra kanten med løftet (test 5).
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '&forloebstart#opdagelser');
  const O = (f, a) => page.evaluate(f, a);
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('huygens'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await page.click('#opdBog .bog-begynd');
  await vent(page, () => atomlabTest.opdagelser.forløb.kører() === 'saturns-oerer');
  await page.keyboard.press('ArrowRight');
  const første = await O(() => ({
    kører: atomlabTest.opdagelser.forløb.kører(), trin: atomlabTest.opdagelser.forløb.trin(), opslag: atomlabTest.opdagelser.vist().opslag,
    låst: atomlabTest.opdagelser.låst(), bund: [getComputedStyle(document.querySelector('#opdagelser .topbjælke .sti-op')).display, getComputedStyle(document.querySelector('#opdBog .bog-bund')).display].join(), hylden: !!document.getElementById('opdTilHylden'),
    kapitel: document.querySelector('#opdBog .bog-kapitel')?.textContent, scene: atomlabTest.opdagelser.scene()?.tilstand().trin,
  }));
  // "Spring over": opslaget bliver et laboratorium, og bladringen virker igen
  await page.click('.forløb-linje .fl-spring');
  await vent(page, () => !atomlabTest.opdagelser.forløb.kører());
  const sprunget = await O(() => ({ låst: atomlabTest.opdagelser.låst(), scene: atomlabTest.opdagelser.scene()?.tilstand().trin, igen: !!document.querySelector('#opdBog .hs-igen'), kapitel: document.querySelector('#opdBog .bog-kapitel')?.textContent }));
  // Beskeden dækker ikke bladringen, og den siger, at bogen fortsætter (8. december 2026). "Næste side" står i opslaget
  await vent(page, () => document.querySelector('#beskeder .undertekst.vist'), null, 3000);
  const besked = await O(() => {
    const u = document.getElementById('beskeder').getBoundingClientRect(), n = document.querySelector('#opdBog .bog-bund').getBoundingClientRect();
    const k = document.querySelector('#opdBog .bog-næste-knap');
    return { tekst: document.querySelector('#beskeder .undertekst .ut-tekst')?.textContent, over: u.bottom <= n.top + 1, knap: k?.textContent, synlig: !!k && getComputedStyle(k).display !== 'none' && k.getBoundingClientRect().height >= 44 };
  });
  tjek('"Udforsk selv" i en bog: beskeden siger, at bogen fortsætter på side 3, "Hemmeligheden", og står over bladringen, og opslaget har "Næste side: Hemmeligheden ›"',
    /fortsætter på side 3, "Hemmeligheden"/.test(besked.tekst) && besked.over && besked.knap === 'Næste side Hemmeligheden ›' && besked.synlig, JSON.stringify(besked));
  // Næste gang bladrer "Begynd" bare til fortællingen
  await O(() => atomlabTest.opdagelser.hylden());
  await O(() => atomlabTest.opdagelser.åbn('huygens'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await page.click('#opdBog .bog-begynd');
  await page.waitForTimeout(300);
  const anden = await O(() => ({ kører: atomlabTest.opdagelser.forløb.kører(), opslag: atomlabTest.opdagelser.vist().opslag, scene: atomlabTest.opdagelser.scene()?.tilstand().trin }));
  tjek('fortællingen starter efter "Begynd" første gang (låst bladring, stien "Opdagelserne" fremme og ingen "‹ Hylden", kapitlet "Haag, 1655"), "Udforsk selv" giver laboratoriet, og anden gang starter den ikke',
    første.kører === 'saturns-oerer' && første.trin === 'linse' && første.opslag === 'fortaelling' && første.låst && /^(?!none).*,none$/.test(første.bund) && !første.hylden && første.kapitel === 'Haag, 1655' && første.scene === 'linse'
    && !sprunget.låst && sprunget.scene === 'fri' && sprunget.igen && sprunget.kapitel === 'Saturns ører'
    && anden.kører === null && anden.opslag === 'fortaelling' && anden.scene === 'fri', JSON.stringify({ første, sprunget, anden }));

  // "Fortæl det igen" starter forløbet, og handlingerne kan gøres gennem testadgangen
  await page.click('#opdBog .hs-igen');
  await vent(page, () => atomlabTest.opdagelser.forløb.trin() === 'linse');
  const fase = (f) => vent(page, (f) => atomlabTest.opdagelser.forløb.fase() === f, f, 6000);
  const gæt = async () => { await page.click('.forløb-linje .fl-gæt >> nth=0'); return fase('gør'); };
  const S = (f, a) => O(f, a);
  // Trin 1, 2 og 4 har intet gæt (B4, docs/plan-faerre-gaet.md), så man går direkte i gang
  const start1 = await S(() => atomlabTest.opdagelser.forløb.fase());
  await S(() => atomlabTest.opdagelser.scene().slib(0.5));
  const halv = await S(() => ({ skarp: atomlabTest.opdagelser.scene().tilstand().skarp, fase: atomlabTest.opdagelser.forløb.fase() }));
  await S(() => atomlabTest.opdagelser.scene().slib(1));
  const linse = (await fase('så')) && halv.skarp === 0.5 && halv.fase === 'gør' && start1 === 'gør';
  await page.click('.forløb-linje .fl-næste');
  // Trin 2: Forbi målet giver et vink med det samme, og nat 15 falder selv på 16. "Hvorfor …?" står under Så
  await S(() => atomlabTest.opdagelser.scene().nat(19));
  const forbi = await O(() => document.querySelector('.forløb-linje .fl-vink')?.textContent ?? '');
  await S(() => atomlabTest.opdagelser.scene().nat(14));
  await page.waitForTimeout(600);
  const ikkeEndnu = await S(() => ({ fase: atomlabTest.opdagelser.forløb.fase(), vink: Boolean(document.querySelector('.forløb-linje .fl-vink')) }));
  await S(() => atomlabTest.opdagelser.scene().nat(15));
  const nætter = (await fase('så')) && ikkeEndnu.fase === 'gør' && !ikkeEndnu.vink && /16 nætter/.test(forbi)
    && (await S(() => atomlabTest.opdagelser.scene().tilstand().nat)) === 16 && (await vent(page, () => atomlabTest.opdagelser.scene().tilstand().navn))
    && (await O(() => document.querySelector('#opdBog .hs-nat-tekst')?.textContent.startsWith('10. april 1655')));
  const svar = await O(() => document.querySelector('.forløb-linje .fl-mere')?.textContent ?? '');
  // Under Så virker skyderen stadig (B1)
  await S(() => atomlabTest.opdagelser.scene().nat(5));
  const legVidere = (await S(() => atomlabTest.opdagelser.scene().tilstand().nat)) === 5;
  await page.click('.forløb-linje .fl-næste');
  // Trin 3: turens eneste gæt, og "Gæt først" er blevet til en invitation. Helt åben giver et vink, og tæt på kanten (2,5°) tæller. Bagefter kan den skarpe ring drejes under Så
  const invitation = await O(() => document.querySelector('.forløb-linje .fl-lille')?.textContent);
  await gæt();
  await S(() => atomlabTest.opdagelser.scene().drej(8));
  await page.waitForTimeout(400);
  const lyser = await S(() => atomlabTest.opdagelser.scene().tilstand().lyser);
  await S(() => atomlabTest.opdagelser.scene().drej(40));
  const helt = await O(() => document.querySelector('.forløb-linje .fl-vink')?.textContent ?? '');
  await S(() => atomlabTest.opdagelser.scene().drej(2.5));
  const kanten = (await fase('så')) && lyser === 'hevelius' && /Mere åben/.test(helt) && (await S(() => atomlabTest.opdagelser.scene().tilstand().løft)) === 1;
  const ringSvar = await O(() => document.querySelector('.forløb-linje .fl-svar')?.textContent ?? '');
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().løftet);
  await S(() => atomlabTest.opdagelser.scene().drej(-10));
  const drejet = (await S(() => atomlabTest.opdagelser.scene().tilstand().B)) === -10;
  tjek('stien i fortællingen: trin 1 og 2 starter uden gæt, scenen virker også under Så, forbi målet giver et vink, tæt på tæller, og gættet i trin 3 får sit eget svar',
    linse && halv.fase === 'gør' && /følge med Saturn/.test(svar) && invitation === 'Gæt, eller tryk Næste ›.' && /igen/.test(ringSvar) && legVidere && drejet, JSON.stringify({ start1, halv, svar, invitation, ringSvar, legVidere, drejet, forbi, helt }));
  // Striben (ringens forreste halvdel og dens skygge) ligger over midten set nedefra (1655) og under den set ovenfra (oktober 1656, s. 18),
  // og Divinis tegning lyser ved den vinkel, den er tegnet fra (ca. 23°)
  const stribe = await O(async () => {
    const { tegnSaturn } = await import('./js/bog/huygens.js');
    const y = (B) => { let ud = null; const g = new Proxy({}, { get: (_, n) => (n === 'fillRect' ? (x, sy, b, h) => { ud = sy + h / 2; } : () => {}), set: () => true }); tegnSaturn(g, 0, 0, 100, B); return Math.round(ud); };
    return [y(-5), y(0), y(5)];
  });
  tjek('Saturns stribe ligger på den forreste halvdel af ringen: over midten set nedefra (1655) og under den set ovenfra', stribe[0] < 0 && stribe[1] === 0 && stribe[2] > 0, JSON.stringify(stribe));
  await page.click('.forløb-linje .fl-næste');
  // Trin 4 (H3): intet gæt, så bunkerne står der med det samme. Et forkert bogstav tæller ikke, og trinet er
  // færdigt, når ANNULO ligger der med "med en ring" under. Resten af sætningen må ikke vises (den er gåden på næste opslag)
  await vent(page, () => atomlabTest.opdagelser.forløb.trin() === 'annulo');
  await vent(page, () => document.querySelectorAll('#opdBog .ag-bunke').length === 17);
  const forkert = await S(() => atomlabTest.opdagelser.scene().bogstav('c'));
  const efterForkert = await S(() => ({ fase: atomlabTest.opdagelser.forløb.fase(), ag: atomlabTest.opdagelser.scene().tilstand().anagram, kapitel: document.querySelector('#opdBog .bog-kapitel')?.textContent, bunker: document.querySelectorAll('#opdBog .ag-bunke').length, lærred: getComputedStyle(document.querySelector('#opdBog .hs-lærred')).display }));
  for (const b of 'annulo') await S((b) => atomlabTest.opdagelser.scene().bogstav(b), b);
  const annulo = await fase('så');
  const ag = await S(() => ({ ...atomlabTest.opdagelser.scene().tilstand().anagram, tekst: document.querySelector('#opdBog .ag-sætning')?.textContent, så: document.querySelector('.forløb-linje .fl-så')?.textContent }));
  tjek('trin 4: 17 bunker i stedet for lærredet fra starten, et forkert bogstav ryster bare, og trinet slutter ved ANNULO med 56 bogstaver tilbage, uden at vise resten af gådens svar',
    !forkert && efterForkert.fase === 'gør' && efterForkert.ag.tal === 62 && efterForkert.bunker === 17 && efterForkert.lærred === 'none' && efterForkert.kapitel === 'Hemmeligheden'
    && annulo && ag.tal === 56 && ag.fundet === 6 && ag.tekst === 'Annulomed en ring' && /anagram/i.test(ag.så), JSON.stringify({ forkert, efterForkert, ag }));
  await page.click('.forløb-linje .fl-næste');
  await fase('slut');
  const slut = await læsSlutBog(page);
  // Den tredje vej bladrer til "Bogen fra 1659" (H4), og tilbage i fortællingen står laboratoriet med ringen
  await page.click('#opdagelser .tur-slut .fl-vej >> text=Bladr i bogen fra 1659');
  await page.waitForTimeout(300);
  const tilBogen = await O(() => ({ opslag: atomlabTest.opdagelser.vist().opslag, låst: atomlabTest.opdagelser.låst(), kører: atomlabTest.opdagelser.forløb.kører() }));
  await O(() => { const v = atomlabTest.opdagelser; while (v.vist().opslag !== 'fortaelling' && v.bladr(-1)); });
  await page.waitForTimeout(200);
  const videre = { ...tilBogen, lab: await O(() => atomlabTest.opdagelser.scene()?.tilstand().lab) };
  // Laboratoriet har de tre kapitler: "Den lille prik" giver nætterne, og nat 16 viser navnet Titan
  const kapitler = await O(() => [...document.querySelectorAll('#opdBog .hs-kapitel')].map((k) => k.textContent));
  await page.click('#opdBog .hs-kapitel >> text=Den lille prik');
  await S(() => atomlabTest.opdagelser.scene().nat(16));
  const lab = await S(() => atomlabTest.opdagelser.scene().tilstand());
  tjek('laboratoriet: tre kapitler (Linsen, Den lille prik og Ringen), og "Den lille prik" giver nætterne med Titan',
    kapitler.join('|') === 'Linsen|Den lille prik|Ringen' && lab.trin === 'naetter' && lab.lab === 'naetter' && lab.navn, JSON.stringify({ kapitler, lab }));
  tjek('trinene: linsen bliver skarp, Titan er tilbage efter 16 nætter (10. april 1655), og ringen løfter sig ved kanten efter tavlens tegninger',
    linse && nætter && kanten, JSON.stringify({ linse, halv, nætter, ikkeEndnu, kanten, lyser }));
  tjek('"Det så du" viser kernesætningen, linjen om ANNULO og tre veje (hemmeligheden først), og "Bladr i bogen fra 1659" åbner bogen selv med bladringen låst op (tilbage i fortællingen står ringen)',
    slut.tekst?.includes('tynd, flad ring') && slut.lille?.startsWith('Men ANNULO') && slut.veje.length === 3 && slut.veje[0] === 'Bladr videre: Side 3, Hemmeligheden ›' && /Bogen har 3 sider mere\./.test(slut.lille) && slut.vej?.startsWith('Se ringen forsvinde ved Saturn') && videre.opslag === 'bogen' && videre.lab === 'ringen' && !videre.låst && videre.kører === null, JSON.stringify({ slut, videre }));
  // Esc midt i forløbet går til hylden og stopper det
  await page.click('#opdBog .hs-igen');
  await vent(page, () => atomlabTest.opdagelser.forløb.kører());
  await page.keyboard.press('Escape');
  tjek('Esc midt i fortællingen går til hylden og stopper forløbet', (await vent(page, påHylden)) && (await O(() => atomlabTest.opdagelser.forløb.kører())) === null);
  await ctx.close();
}

// Tychos tur (T2, test 5): starter efter "Begynd", og handlingerne i de fire trin gennem testadgangen. Et tryk ved siden af
// stjernen giver et vink, højt alene giver et vink om lavt, og "Det så du" har kun de veje, der er bygget
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '&forloebstart#opdagelser');
  const O = (f, a) => page.evaluate(f, a);
  const S = (f, a) => O(f, a);
  const fase = (f) => vent(page, (f) => atomlabTest.opdagelser.forløb.fase() === f, f, 12000);
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('tycho'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await page.click('#opdBog .bog-begynd');
  const startet = await vent(page, () => atomlabTest.opdagelser.forløb.kører() === 'den-nye-stjerne' && atomlabTest.opdagelser.scene()?.tilstand().trin === 'stjernen');
  const kapitel = await O(() => document.querySelector('#opdBog .bog-kapitel')?.textContent);
  // Trin 1: stjernen lyser op af sig selv, et tryk ved siden af giver et vink, et tryk på den tæller
  const lyser = await vent(page, () => atomlabTest.opdagelser.scene().tilstand().lys > 0.3, null, 8000);
  await S(() => atomlabTest.opdagelser.scene().tryk(false));
  const forkert = await O(() => ({ fundet: atomlabTest.opdagelser.scene().tilstand().fundet, vink: document.querySelector('.forløb-linje .fl-vink')?.textContent ?? '' }));
  await S(() => atomlabTest.opdagelser.scene().tryk(true));
  const trin1 = (await fase('så')) && !forkert.fundet && /tegning i hjørnet/.test(forkert.vink);
  await page.click('.forløb-linje .fl-næste');
  // Trin 2: kun tommelfingeren og én knap "Skift øje" (ingen gæt), og ét skift giver Så med ordet parallakse
  await vent(page, () => atomlabTest.opdagelser.forløb.trin() === 'tommel');
  const tommel = await O(() => ({ fase: atomlabTest.opdagelser.forløb.fase(), knapper: [...document.querySelectorAll('.forløb-linje .fl-handling')].map((b) => b.textContent), gæt: document.querySelectorAll('.forløb-linje .fl-gæt').length, sted: !!document.querySelector('#opdBog .ts-par-sted') }));
  await page.click('.forløb-linje .fl-handling >> text=Skift øje');
  const trin2 = (await fase('så')) && tommel.fase === 'gør' && tommel.knapper.join() === 'Skift øje' && !tommel.gæt && !tommel.sted
    && (await O(() => /parallakse/.test(document.querySelector('.forløb-linje .fl-så')?.textContent)
      && /hopper/.test(document.querySelector('#opdBog .ts-par-tommel')?.textContent))); // mærket under tegningen (B20)
  await page.click('.forløb-linje .fl-næste');
  // Trin 3: Jorden og Månen med knappen "Flyt Tycho" og intet gæt (B4)
  await vent(page, () => atomlabTest.opdagelser.forløb.trin() === 'parallakse');
  const måne = await O(() => ({ fase: atomlabTest.opdagelser.forløb.fase(), gæt: document.querySelectorAll('.forløb-linje .fl-gæt').length, knapper: [...document.querySelectorAll('.forløb-linje .fl-handling')].map((b) => b.textContent), øje: !!document.querySelector('#opdBog .ts-par-øje') }));
  await page.click('.forløb-linje .fl-handling >> text=Flyt Tycho');
  const trin3a = (await fase('så')) && måne.fase === 'gør' && !måne.gæt && !måne.øje && måne.knapper.join() === 'Flyt Tycho'
    && (await O(() => /1°/.test(document.querySelector('#opdBog .ts-par-måne')?.textContent) && /ikke/.test(document.querySelector('.forløb-linje .fl-så')?.textContent)));
  await page.click('.forløb-linje .fl-næste');
  // Trin 3: højt giver et vink om lavt, og lavt giver Så. Afstanden er 7° 55′ begge steder, spøgelset er ikke
  await vent(page, () => atomlabTest.opdagelser.forløb.trin() === 'hoejt');
  await page.click('.forløb-linje .fl-gæt >> nth=1');
  await S(() => atomlabTest.opdagelser.scene().drejTil(0));
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().højt);
  await page.waitForTimeout(300);
  const høj = await O(() => ({ ...atomlabTest.opdagelser.scene().tilstand(), vink: document.querySelector('.forløb-linje .fl-vink')?.textContent ?? '', fase: atomlabTest.opdagelser.forløb.fase() }));
  await S(() => atomlabTest.opdagelser.scene().drejTil(180));
  const trin3 = await fase('så');
  const lav = await O(() => ({ ...atomlabTest.opdagelser.scene().tilstand(), tal: document.querySelector('#opdBog .ts-spøgelse')?.textContent, svar: document.querySelector('.forløb-linje .fl-svar')?.textContent }));
  await page.click('.forløb-linje .fl-næste');
  // Trin 4: midt i 1573 er det ikke nok, begyndelsen af 1574 er, og prikkerne lyser ved det, Tycho sammenlignede med
  await vent(page, () => atomlabTest.opdagelser.forløb.trin() === 'falmer');
  await S(() => atomlabTest.opdagelser.scene().måned(6));
  await page.waitForTimeout(900);
  const maj = await O(() => ({ ...atomlabTest.opdagelser.scene().tilstand(), fase: atomlabTest.opdagelser.forløb.fase() }));
  await S(() => atomlabTest.opdagelser.scene().måned(14));
  const trin4 = (await fase('så')) && maj.fase !== 'så' && maj.månedNavn === 'maj 1573' && maj.lyser.join() === 'anden,saturn';
  await page.click('.forløb-linje .fl-næste');
  await fase('slut');
  const slut = await læsSlutBog(page);
  tjek('Tychos tur starter efter "Begynd" med kapitlet "Herrevad, 11. november 1572", og den nye stjerne lyser op af sig selv og tæller kun, når man rammer den (ellers et vink)',
    startet && kapitel === 'Herrevad, 11. november 1572' && lyser && trin1, JSON.stringify({ kapitel, forkert }));
  tjek('Tychos tur: tommelfingeren for sig med "Skift øje", så Jorden og Månen med "Flyt Tycho" uden gæt',
    trin2 && trin3a, JSON.stringify({ tommel, måne }));
  tjek('Tychos tur: højt alene giver et vink om lavt, og højt og lavt er begge 7° 55′, mens spøgelset bliver 7° 07′',
    trin3 && høj.højde > 80 && høj.fase !== 'så' && /ned, så den står lavt/.test(høj.vink) && høj.afstand === '7° 55′' && lav.højde < 31 && lav.afstand === '7° 55′' && lav.spøgelse === '7° 07′' && /7°\s07′/.test(lav.tal) && lav.svar === 'Rigtigt gættet!',
    JSON.stringify({ høj, lav }));
  tjek('Tychos tur: stjernen falmer til begyndelsen af 1574 (maj lyser ved anden størrelse og Saturn), og "Det så du" har kernesætningen, linjen om de tre stjerner og tre veje med gåden først (T3)',
    trin4 && /langt bag Månen/.test(slut.tekst) && /tre stjerner/.test(slut.lille) && slut.veje.join('|') === 'Bladr videre: Side 3, Tychos tal ›|Bladr i bogen fra 1573 ›|Tag turen igen ›', JSON.stringify({ maj, slut }));
  // "Tag turen igen" starter forfra, og "Udforsk selv" giver laboratoriet med de fire kapitler (standard "Højt og lavt")
  await page.click('#opdagelser .tur-slut .fl-vej >> text=Tag turen igen');
  const igen = await vent(page, () => atomlabTest.opdagelser.forløb.trin() === 'stjernen');
  await page.click('.forløb-linje .fl-spring');
  await vent(page, () => !atomlabTest.opdagelser.forløb.kører());
  const lab = await O(() => ({ kapitler: [...document.querySelectorAll('#opdBog .hs-kapitel')].map((k) => k.textContent), t: atomlabTest.opdagelser.scene().tilstand(), låst: atomlabTest.opdagelser.låst() }));
  await page.click('#opdBog .hs-kapitel >> text=Stjernen falmer');
  await S(() => atomlabTest.opdagelser.scene().måned(0));
  const labFalmer = await O(() => atomlabTest.opdagelser.scene().tilstand());
  tjek('Tychos tur: "Tag turen igen" starter forfra, og laboratoriet har fire kapitler med "Højt og lavt" som standard og "Stjernen falmer" med Venus og Jupiter i november 1572',
    igen && lab.kapitler.join('|') === 'Den nye stjerne|Tommelfingeren|Højt og lavt|Stjernen falmer' && lab.t.lab === 'hoejt' && !lab.låst && labFalmer.lab === 'falmer' && labFalmer.lyser.join() === 'venus,jupiter',
    JSON.stringify({ lab, labFalmer }));
  await ctx.close();
}

// Rømers tur (R2, test 5): starter efter "Begynd" med "Paris, 1676: Himlens ur". Io glider af sig selv ind i skyggen,
// juli giver et vink om november, og november giver 10 minutter for sent. Lysglimtet i august og november giver 36 og 46
// minutter. Uret den 9. november starter med "Start uret", et tryk før Io siger "Ikke endnu", og Io kommer 17.35.45.
// "Det så du" har kun de veje, der er bygget, og laboratoriet har fire kapitler med "For sent" som standard
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '&forloebstart#opdagelser');
  const O = (f, a) => page.evaluate(f, a);
  const T = () => O(() => atomlabTest.opdagelser.scene().tilstand());
  const fase = (f) => vent(page, (f) => atomlabTest.opdagelser.forløb.fase() === f, f, 15000);
  const linje = () => O(() => ({ vink: document.querySelector('.forløb-linje .fl-vink')?.textContent ?? '', så: document.querySelector('.forløb-linje .fl-så')?.textContent ?? '', svar: document.querySelector('.forløb-linje .fl-svar')?.textContent ?? '', fase: atomlabTest.opdagelser.forløb.fase() }));
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('roemer'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  const begynd = await O(() => !!document.querySelector('#opdBog .bog-begynd'));
  await page.click('#opdBog .bog-begynd');
  const startet = await vent(page, () => atomlabTest.opdagelser.forløb.kører() === 'himlens-ur' && atomlabTest.opdagelser.scene()?.tilstand().trin === 'skyggen');
  const kapitel = await O(() => document.querySelector('#opdBog .bog-kapitel')?.textContent);
  // Trin 1: Io er synlig først og glider af sig selv ind i skyggen
  const før1 = await T();
  const trin1 = (await fase('så')) && (await T()).formørket && !(await T()).io.synlig && /formørkelse/.test((await linje()).så);
  await page.click('.forløb-linje .fl-næste');
  // Trin 2: juli giver et vink, november giver Så
  await vent(page, () => atomlabTest.opdagelser.forløb.trin() === 'sent');
  const gæt2 = await O(() => [...document.querySelectorAll('.forløb-linje .fl-gæt')].map((b) => b.textContent));
  await page.click('.forløb-linje .fl-gæt >> nth=1');
  await O(() => atomlabTest.opdagelser.scene().dag(40));
  await page.waitForTimeout(300);
  const juli = { ...(await T()), ...(await linje()) };
  await O(() => atomlabTest.opdagelser.scene().dag(161));
  const trin2 = await fase('så');
  const nov = { ...(await T()), ...(await linje()) };
  await page.click('.forløb-linje .fl-næste');
  // Trin 3: august, så november
  await vent(page, () => atomlabTest.opdagelser.forløb.trin() === 'hvorfor');
  // Mens man gætter, siger mærkerne "?" (minutterne afslørede svaret, B20)
  const førMål = await O(() => [...document.querySelectorAll('#opdBog .rs-mærker .ts-mærke')].map((m) => m.textContent));
  await page.click('.forløb-linje .fl-gæt >> nth=2');
  const knapper3 = await O(() => [...document.querySelectorAll('.forløb-linje .fl-handling')].map((b) => b.textContent));
  await page.click('.forløb-linje .fl-handling >> text=Io kommer ud');
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().målt.aug, null, 10000);
  await page.waitForTimeout(200);
  const aug = { ...(await T()), ...(await linje()) };
  await page.click('.forløb-linje .fl-handling >> text=November');
  await page.click('.forløb-linje .fl-handling >> text=Io kommer ud');
  const trin3 = await fase('så');
  const lys = { ...(await T()), ...(await linje()), mærker: await O(() => [...document.querySelectorAll('#opdBog .rs-mærker .ja')].map((m) => m.textContent)) };
  await page.click('.forløb-linje .fl-næste');
  // Trin 4: uret venter på "Start uret" (intet gæt, B4), tabellens tid giver "Nu skulle den komme", et tryk for tidligt giver "Ikke endnu"
  await vent(page, () => atomlabTest.opdagelser.forløb.trin() === 'november');
  await page.waitForTimeout(900);
  const venter = { ...(await T()), gæt: await O(() => document.querySelectorAll('.forløb-linje .fl-gæt').length), slukket: await O(() => [...document.querySelectorAll('.forløb-linje .fl-handling:disabled')].map((b) => b.textContent)) };
  await page.click('.forløb-linje .fl-handling >> text=Start uret');
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().kører, null, 4000);
  await O(() => atomlabTest.opdagelser.scene().spol('tabel'));
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().nuVist, null, 4000);
  const nu = await linje();
  await O(() => atomlabTest.opdagelser.scene().tryk());
  const forTidligt = { ...(await T()), ...(await linje()) };
  await O(() => atomlabTest.opdagelser.scene().spol('io'));
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().ioLys > 0.3, null, 6000);
  await page.click('.forløb-linje .fl-handling >> text=Der er Io!');
  const trin4 = await fase('så');
  const io = { ...(await T()), ...(await linje()) };
  await page.click('.forløb-linje .fl-næste');
  await fase('slut');
  const slut = await læsSlutBog(page);
  tjek('Rømers tur starter efter "Begynd" med "Paris, 1676: Himlens ur", og Io glider af sig selv ind i Jupiters skygge (formørkelse)',
    begynd && startet && kapitel === 'Paris, 1676: Himlens ur' && før1.io.synlig && trin1, JSON.stringify({ kapitel, før1 }));
  tjek('Rømers tur: juli giver Io lidt før tabellen og et vink om november, og november giver 10 minutter for sent',
    trin2 && gæt2.length === 3 && juli.forsinkelse < 0 && juli.fase !== 'så' && /november/.test(juli.vink) && nov.dato === '9. november 1676' && nov.linje === 'Io kommer 10 minutter for sent.' && nov.svar === 'Rigtigt gættet!',
    JSON.stringify({ gæt2, juli, nov }));
  tjek('Rømers tur: lysglimtet er ca. 36 minutter om vejen i august (vink om november) og 46 i november, og begge mærker får ✓',
    trin3 && knapper3.join('|') === 'Io kommer ud|August|November' && aug.målt.aug && !aug.målt.nov && aug.fase !== 'så' && /november/.test(aug.vink)
    && Math.round(lys.stopur) === 46 && lys.mærker.length === 2 && /36/.test(lys.mærker[0]) && lys.svar === 'Rigtigt gættet!'
    && førMål.length === 2 && førMål.every((m) => /\?/.test(m) && !/\d/.test(m)), JSON.stringify({ førMål, knapper3, aug, lys }));
  tjek('Rømers tur: uret den 9. november venter på "Start uret" (intet gæt), står stille ved tabellens tid ("Nu skulle den komme"), et tryk før Io siger "Ikke endnu", og Io kommer 17.35.45',
    trin4 && !venter.kører && !venter.gæt && venter.slukket.join() === 'Der er Io!' && venter.ur === '17.20.00' && /Nu skulle den komme/.test(nu.vink) && forTidligt.forTidligt === 1 && !forTidligt.set && /Ikke endnu/.test(forTidligt.vink)
    && io.set && io.ur === '17.35.45' && /halv seks/.test(io.så), JSON.stringify({ venter, nu, forTidligt, io }));
  tjek('Rømers tur: "Det så du" har kernesætningen, linjen om Rømers tegning og vejene til gåden og tidsskriftet (R3)',
    /Lyset bruger altså tid/.test(slut.tekst) && /Rømer tegnede det/.test(slut.lille) && slut.veje.join('|') === 'Bladr videre: Side 3, Tæl lysets minutter ›|Bladr i tidsskriftet fra 1677 ›|Tag turen igen ›', JSON.stringify(slut));
  // "Tag turen igen" starter forfra, og "Udforsk selv" giver laboratoriet med de fire kapitler
  await page.click('#opdagelser .tur-slut .fl-vej >> text=Tag turen igen');
  const igen = await vent(page, () => atomlabTest.opdagelser.forløb.trin() === 'skyggen');
  await page.click('.forløb-linje .fl-spring');
  await vent(page, () => !atomlabTest.opdagelser.forløb.kører());
  const lab = await O(() => ({ kapitler: [...document.querySelectorAll('#opdBog .hs-kapitler .hs-kapitel')].map((k) => k.textContent), t: atomlabTest.opdagelser.scene().tilstand(), låst: atomlabTest.opdagelser.låst() }));
  await page.click('#opdBog .hs-kapitler .hs-kapitel >> text=Lysglimtet');
  const labLys = await O(() => ({ t: atomlabTest.opdagelser.scene().tilstand(), knapper: [...document.querySelectorAll('#opdBog .ts-knapper .hs-kapitel')].map((k) => k.textContent) }));
  await page.click('#opdBog .hs-kapitler .hs-kapitel >> text=9. november');
  const labUr = await vent(page, () => atomlabTest.opdagelser.scene().tilstand().kører, null, 4000);
  tjek('Rømers tur: "Tag turen igen" starter forfra, og laboratoriet har fire kapitler med "For sent" som standard, "Lysglimtet" med knapperne og "9. november", hvor uret starter af sig selv',
    igen && lab.kapitler.join('|') === 'Io i skyggen|For sent|Lysglimtet|9. november' && lab.t.lab === 'sent' && !lab.låst
    && labLys.t.lab === 'hvorfor' && labLys.knapper.join('|') === 'Io kommer ud|August|November' && labUr, JSON.stringify({ lab, labLys }));
  await ctx.close();
}

const udFraTest = (r) => Math.log(r / (6881 / 6371)) / Math.log(60.3 / (6881 / 6371)); // stedet på ringens vej (0-1) i afstanden r
// Newtons tur (N2): starter efter "Begynd". Stenen trækkes baglæns med musen i ringen og lander længere og længere væk, i trin 2
// når den hele vejen rundt forbi bjerget, "Det så du" har kun de veje, der findes, og laboratoriet kaster med 1-11 km/s
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '&forloebstart#opdagelser');
  const O = (f, a) => page.evaluate(f, a);
  const T = () => O(() => atomlabTest.opdagelser.scene().tilstand());
  const fase = (f) => vent(page, (f) => atomlabTest.opdagelser.forløb.fase() === f, f, 20000);
  const klar = () => vent(page, () => atomlabTest.opdagelser.scene().tilstand().klar, null, 15000);
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('newton'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await page.click('#opdBog .bog-begynd');
  const startet = await vent(page, () => atomlabTest.opdagelser.forløb.kører() === 'stenen-og-maanen' && atomlabTest.opdagelser.scene()?.tilstand().trin === 'bjerg');
  const kapitel = await O(() => document.querySelector('#opdBog .bog-kapitel')?.textContent);
  const kastMus = async (fart) => {
    await klar();
    const t = await T(), l = await O(() => atomlabTest.opdagelser.scene().lærred()), x = l.x + t.ring.x, y = l.y + t.ring.y;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - fart * t.hak * 0.5, y + 6, { steps: 3 });
    await page.mouse.move(x - fart * t.hak, y + 6, { steps: 3 });
    await page.mouse.up();
    await O(() => atomlabTest.opdagelser.scene().spol());
  };
  await page.waitForTimeout(500); // linjen under scenen er på plads, så ringen ikke flytter sig under musen
  await kastMus(0.2); // et for kort træk kaster ikke, men giver et vink
  const kort = { landet: (await T()).landet, linje: await O(() => document.querySelector('.forløb-linje')?.textContent) };
  await kastMus(7);
  await kastMus(4);
  const to = { ...(await T()), fase: await O(() => atomlabTest.opdagelser.forløb.fase()) };
  await kastMus(6);
  const trin1 = await fase('så');
  const så1 = await T();
  tjek('Newtons tur: "Begynd" starter "Et meget højt bjerg", et kort træk giver et vink, og tre kast med musen (7, 4 og 6 km/s) giver hvert sit tal ved landingen og Så',
    startet && kapitel === 'Et meget højt bjerg' && !kort.landet.length && /Træk ringen længere væk/.test(kort.linje) && to.landet.join() === '7,4' && to.fase === 'gør' && trin1 && så1.landet.join() === '7,4,6'
    && så1.tal.join() === '6.200 km,1.600 km,3.300 km', JSON.stringify({ kapitel, kort, to, så1 }));
  await page.click('.forløb-linje .fl-næste');
  await vent(page, () => atomlabTest.opdagelser.forløb.trin() === 'rundt');
  await klar();
  const før2 = { ...(await T()), gæt: await O(() => document.querySelectorAll('.forløb-linje .fl-gæt').length) };
  await page.click('.forløb-linje .fl-gæt >> nth=1');
  await page.click('.forløb-linje .fl-handling >> text=Kast');
  const under = await vent(page, () => { const t = atomlabTest.opdagelser.scene().tilstand(); return t.flyver && t.vinkel > Math.PI && !t.rundet; }, null, 20000); // om bag Jorden
  const trin2 = await fase('så');
  const så2 = { ...(await T()), så: await O(() => document.querySelector('.forløb-linje .fl-så')?.textContent) };
  tjek('Newtons tur: Med 8 km i sekundet står stenen stille under gættet, og så flyver den om bag Jorden, forbi bjerget og videre',
    før2.gæt === 3 && !før2.flyver && under && trin2 && så2.rundet >= 1 && så2.flyver && /tilbage til bjerget/.test(så2.så ?? ''), JSON.stringify({ før2, så2 }));
  await page.click('.forløb-linje .fl-næste');
  // Trin 3 (N3): ringen trækkes ud med musen. Halvvejs er stenen langsommere, og helt ude glider den selv ind i Månen
  await vent(page, () => { const t = atomlabTest.opdagelser.scene().tilstand(); return t.trin === 'ud' && t.ud.venter; }, null, 15000);
  await page.waitForTimeout(400);
  const U = async () => (await T()).ud;
  const talBoks = () => O(() => [...document.querySelectorAll('#opdBog .nw-tal p')].map((p) => { const r = p.getBoundingClientRect(); return `${Math.round(r.left)},${Math.round(r.width)}`; }).join(' '));
  const trækMus = async (fra, til) => { // del af vejen ud (0-1). Ringen følger fingeren, men ikke hurtigere end zoomet kan ses
    const t = await U(), l = await O(() => atomlabTest.opdagelser.scene().lærred());
    await page.mouse.move(l.x + t.ring.x, l.y + t.ring.y);
    await page.mouse.down();
    await page.mouse.move(l.x + t.ring.x + (til - fra) * (t.slut - t.start), l.y + t.ring.y + 8, { steps: 4 });
  };
  const ved = (u) => vent(page, (u) => Math.abs(atomlabTest.opdagelser.scene().tilstand().ud.u - u) < 0.03, u, 20000);
  const ud0 = { ...(await U()), boks: await talBoks() };
  await trækMus(0, 0.6);
  const halvt = await ved(0.6);
  await page.mouse.up();
  await page.waitForTimeout(300);
  const ud1 = { ...(await U()), boks: await talBoks(), vink: await O(() => document.querySelector('.forløb-linje .fl-vink')?.textContent) };
  await trækMus(0.6, 1);
  const trin3 = await fase('så');
  await page.mouse.up();
  const ud2 = { ...(await U()), boks: await talBoks(), ord: await O(() => [...document.querySelectorAll('.forløb-linje .fl-mere .fagord')].map((x) => x.textContent).join()) };
  tjek('Newtons tur: Ringen trækkes ud med musen, Jorden skrumper, stenen bliver langsommere, og ude ved Månen glider den ind i den: 27 døgn. Tallene står stille imens',
    halvt && trin3 && ud0.tal.join('|') === 'Fart 7,6 km i sekundet|En omgang 1,6 timer' && !ud1.nået && ud1.jord < ud0.jord / 5 && ud1.fart < ud0.fart / 2 && /Træk ringen videre/.test(ud1.vink ?? '')
    && ud2.nået && ud2.sammen && ud2.guld && ud2.tal.join('|') === 'Fart 1,0 km i sekundet|En omgang 27 døgn' && Math.abs(ud2.jord * 60.3 - ud2.bane) < 0.5 && ud0.boks === ud1.boks && ud1.boks === ud2.boks && /Tyngden/.test(ud2.ord), JSON.stringify({ ud0, ud1, ud2 }));
  await O(() => atomlabTest.opdagelser.scene().træk(3)); // ind igen, også mens Så står der (stilguiden B1)
  const indIgen = await vent(page, () => { const t = atomlabTest.opdagelser.scene().tilstand().ud; return t.r < 3.2 && !t.sammen && /timer/.test(t.tal[1]); }, null, 20000);
  tjek('Newtons tur: Ringen kan trækkes ind igen, stenen slipper Månen, og en omgang tager igen timer', indIgen, JSON.stringify(await U()));
  await page.click('.forløb-linje .fl-næste');
  // Trin 4 (N3b): alt står stille under gættet, og Månens tal er et "?". "Slip begge" får de to streger til at vokse ens og passe
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().ure?.ind === 1, null, 15000);
  const Y = async () => (await T()).ure;
  const y0 = { ...(await Y()), gæt: await O(() => document.querySelectorAll('.forløb-linje .fl-gæt').length), tal3: await O(() => document.querySelector('#opdBog .nw-tal').offsetWidth) };
  await page.waitForTimeout(500);
  const y1 = await Y();
  await page.click('.forløb-linje .fl-gæt >> nth=1');
  await page.click('.forløb-linje .fl-handling >> text=Slip begge');
  const midt = await vent(page, () => { const t = atomlabTest.opdagelser.scene().tilstand().ure; return t.ur > 0.2 && t.ur < 0.95; }, null, 20000);
  const y2 = await Y();
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().ure.ur === 1, null, 20000);
  const y3 = { ...(await Y()), fase: await O(() => atomlabTest.opdagelser.forløb.fase()) };
  const trin4 = await fase('så');
  const y4 = await Y();
  const lige = (y) => Math.abs(y.sten.l - y.måne.l) < 0.005 * y.L + 0.01;
  tjek('Newtons tur: De to ure står stille under gættet med "?" ved Månen, "Slip begge" får de to streger til at vokse lige hurtigt og stoppe på 4,9 m, og så mødes de midt i billedet',
    y0.gæt === 3 && y0.t === null && y1.t === null && y0.sten.l === 0 && y0.måne.l === 0 && y0.måne.tal === '?' && y0.tal3 === 0 && y0.inde && midt && y2.sten.l > 0 && y2.sten.l < y2.L * 0.95 && lige(y2) && !y2.klar
    && lige(y3) && Math.abs(y3.sten.l - y3.L) < 0.1 && y3.fase === 'gør' && !y3.nået && trin4 && y4.nået && y4.sammen === 1 && lige(y4) && y4.måne.tal === '4,9 m' && y4.sten.tal === '4,9 m'
    && Math.abs(y4.måne.x - y4.sten.x - y4.bred) < 0.1 && Math.abs((y4.måne.x + y4.sten.x) / 2 - y4.midt) < 0.1, JSON.stringify({ y0, y1, y2, y3, y4 }));
  await page.click('.forløb-linje .fl-næste');
  await fase('slut');
  const slut = await læsSlutBog(page);
  await page.click('#opdagelser .tur-slut .fl-vej >> text=Kast flere sten');
  await vent(page, () => !atomlabTest.opdagelser.forløb.kører());
  const lab = { ...(await T()), låst: await O(() => atomlabTest.opdagelser.låst()), knapper: await O(() => [...document.querySelectorAll('#opdBog .ts-knapper button')].map((b) => b.textContent)) };
  const kastLab = async (fart) => { await klar(); await O((v) => { const s = atomlabTest.opdagelser.scene(); s.kast(v); s.spol(); }, fart); return { ...(await T()), linje: await O(() => document.querySelector('#opdBog .hs-linje').textContent) }; };
  await page.click('#opdBog .ts-knapper [aria-label="Hurtigere"]');
  const seks = await O(() => document.querySelectorAll('#opdBog .ts-knapper button')[1].textContent);
  const lab8 = await kastLab(8), lab11 = await kastLab(11);
  tjek('Newtons tur: "Det så du" har kernesætningen og kun de veje, der findes, og laboratoriet kaster med 1-11 km/s: rundt på 1 time og 52 minutter ved 8 og væk ved 11',
    /samme, som holder Månen/.test(slut.tekst) && slut.veje.join('|') === 'Bladr videre: Side 3, Månetesten ›|Kast flere sten|Tag turen igen ›' && lab.lab === 'kast' && lab.maks === 11 && !lab.låst && lab.knapper.join('|') === '−|Kast med 5 km i sekundet|+'
    && seks === 'Kast med 6 km i sekundet' && /1 time og 52 minutter/.test(lab8.linje) && lab8.rundet === 1 && /aldrig tilbage/.test(lab11.linje) && lab11.borte, JSON.stringify({ slut, lab, seks, lab8, lab11 }));
  // "Ud til Månen" i laboratoriet (N3): uden tyngde farer stenen lige ud, og med tyngde igen er der en sten i ringen
  await page.click('#opdBog .hs-kapitler >> text=Ud til Månen');
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().ud?.venter, null, 15000);
  const linjeUd = () => O(() => document.querySelector('#opdBog .hs-linje').textContent);
  const kap = await O(() => [...document.querySelectorAll('#opdBog .hs-kapitler button')].map((b) => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')).join('|'));
  await O(() => atomlabTest.opdagelser.scene().træk(4));
  await ved(udFraTest(4));
  await page.click('#opdBog .nw-tyngde');
  const væk = await vent(page, () => atomlabTest.opdagelser.scene().tilstand().ud.fri > 5, null, 20000), udenT = await linjeUd();
  await page.click('#opdBog .nw-tyngde');
  const med = { ...(await U()), linje: await linjeUd() };
  await O(() => { const s = atomlabTest.opdagelser.scene(); s.træk(60); s.spol(); });
  const ude = { ...(await U()), linje: await linjeUd() };
  tjek('Newtons laboratorium: "Ud til Månen" med kontakten "Tyngde". Slukket farer stenen lige ud, tændt er den i ringen igen, og ude ved Månen er en omgang lige lang',
    kap === 'Kast|Ud til Månen*|To ure' && væk && /lige ud/.test(udenT) && med.tyngde && !med.fri && /Træk ringen/.test(med.linje) && ude.sammen && /lige så længe om en omgang som Månen/.test(ude.linje), JSON.stringify({ kap, væk, udenT, med, ude }));
  // "To ure" i laboratoriet (N3b): "Slip begge" kan trykkes igen og igen, og de andre kapitler virker bagefter
  await page.click('#opdBog .hs-kapitler >> text=To ure');
  const kap3 = { ...(await Y()), linje: await linjeUd() };
  const slip = async () => { await page.click('#opdBog .ts-knapper >> text=Slip begge'); const i = await Y(); await O(() => atomlabTest.opdagelser.scene().spol()); return { i: i.t, ...(await Y()), linje: await linjeUd() }; };
  const en = await slip(), toG = await slip();
  await page.click('#opdBog .hs-kapitler >> text=Kast');
  const kast5 = await kastLab(5);
  tjek('Newtons laboratorium: "To ure" venter på "Slip begge", stregerne passer, det kan gøres igen, og "Kast" virker bagefter',
    kap3.t === null && !kap3.nået && /Slip stenen og Månen/.test(kap3.linje) && [en, toG].every((x) => x.i < 3 && x.sammen === 1 && /stenen på ét sekund og Månen på ét minut/.test(x.linje)) && kast5.landet.join() === '5' && kast5.ure === null, JSON.stringify({ kap3, en, toG, kast5 }));
  await ctx.close();
}
// Newtons gåde "Månetesten" (N4): forordet, en brik trukket op på tegningen med musen (294 m: stregen ryger ud over kanten), et
// slip ved siden af (ingenting sker), et tryk (8 cm) og 60 · 60, der får stregerne til at mødes. Så ROLIG på 844×390
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '#opdagelser');
  const O = (f, a) => page.evaluate(f, a), G = () => O(() => atomlabTest.opdagelser.scene().tilstand());
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('newton'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await O(() => { while (atomlabTest.opdagelser.vist().opslag !== 'gaaden' && atomlabTest.opdagelser.bladr(1)); });
  await vent(page, () => atomlabTest.opdagelser.scene()?.visGåden);
  const forord = await O(() => document.querySelector('#opdBog .ag-forord')?.textContent ?? '');
  await page.click('#opdBog .ag-forord-knap');
  await page.waitForTimeout(450);
  const g0 = await G();
  const træk = async (nr, x, y) => {
    await vent(page, () => [...document.querySelectorAll('#opdBog .ng-brik')].every((e) => !e.getAnimations().length)); // brikken er gledet hjem
    const b = await page.locator('#opdBog .ng-brik').nth(nr).boundingBox(), k = await page.locator('#opdBog .ng-kort').boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await page.mouse.down();
    await page.mouse.move(k.x + k.width * x, k.y + k.height * y, { steps: 5 });
    await page.mouse.up();
  };
  await træk(0, 0.5, 1.7); // sluppet nede under brikkerne
  const g1 = await G();
  await træk(0, 0.62, 0.5);
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().længde > 293);
  const g2 = await G();
  await page.click('#opdBog .ng-brik >> nth=2');
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().længde < 0.09);
  const g3 = await G();
  await træk(1, 0.62, 0.5);
  const løst = await vent(page, () => atomlabTest.opdagelser.scene().tilstand().færdig, null, 15000);
  await vent(page, () => !document.querySelector('#opdBog .tg-efter').hidden, null, 15000);
  const g4 = { ...(await G()), gemt: await O(() => localStorage.getItem('atomlabOpdagelserGaader')), efter: await O(() => document.querySelector('#opdBog .tg-efter').textContent) };
  tjek('Newtons gåde: En brik trækkes op på tegningen (294 m ryger ud over kanten) eller trykkes (8 cm), et slip ved siden af gør ingenting, og 60 · 60 får stregerne til at mødes',
    /Huygens målt/.test(forord) && g0.valgt === -1 && !g0.forord && g1.valgt === -1 && g2.valgt === 0 && g2.ude && !g2.færdig && /294 meter/.test(g2.linje) && g3.valgt === 2 && g3.px < 0.03 * g3.L && /8 centimeter/.test(g3.linje) && !g3.løst
    && løst && g4.sammen === 1 && Math.abs(g4.px / g4.L - 1) < 0.01 && /3\.600 gange svagere/.test(g4.linje) && !/newton/.test(g4.gemt ?? '') && /Astronomerne var ikke enige.*Hvor langt væk er Månen/s.test(g4.efter) && !/dobbelt så hurtigt/.test(g4.efter), JSON.stringify({ forord, g0, g1, g2, g3, g4 }));
  // Del 2 (N4b): Månen trækkes langs linealen med musen, navnene kan trykkes, og piletasterne går til det næste mærke
  await page.click('#opdBog .ng-til-del2');
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().del2?.z === 1);
  const D = async () => { const t = await G(); return { ...t.del2, linje: t.linje }; };
  await vent(page, () => { const d = atomlabTest.opdagelser.scene().tilstand().del2; return d.r === d.mål; }); // Månen er landet hos Tycho
  const d0 = await D(), kasse = await page.locator('#opdBog .ng-kort').boundingBox();
  const flyt = async (jordradier) => {
    const d = await D(), x = kasse.x + d.månen.x, y = kasse.y + d.månen.y;
    await page.mouse.move(x + 4, y);
    await page.mouse.down();
    await page.mouse.move(x + 4 + (jordradier - d.r) * d.prR, y + 30, { steps: 6 });
    await page.mouse.up();
  };
  const linje = (del) => vent(page, (t) => atomlabTest.opdagelser.scene().tilstand().linje.includes(t), del);
  await flyt(57.7); // midt imellem to mærker: bliver liggende
  await linje('længere ned');
  const d1 = await D();
  await flyt(60.45); // tæt på Kopernikus: klikker på plads
  await linje('Kopernikus sagde'); // linjen ved 60 nævner også Kopernikus
  const d2 = await D();
  await page.click('#opdBog .ng-sted >> nth=4');
  await linje('Kircher');
  const d3 = await D(), førLøst = await O(() => localStorage.getItem('atomlabOpdagelserGaader'));
  await flyt(59.8);
  await linje('ved 60 mødes de');
  await vent(page, () => document.querySelector('#opdBog .ng-regn'), null, 15000);
  const d4 = { ...(await D()), gemt: await O(() => localStorage.getItem('atomlabOpdagelserGaader')), efter: await O(() => document.querySelector('#opdBog .tg-efter').textContent) };
  tjek('Newtons gåde, del 2: Månen starter hos Tycho, bliver liggende mellem to mærker, klikker på plads ved 60⅓, og kun ved 60 mødes stregerne, og gåden får sit ✓',
    d0.r === 56.5 && !d0.fundet && Math.abs(d1.r - 57.7) < 0.1 && !d1.fundet && Math.abs(d2.r - 60 - 1 / 3) < 1e-9 && d2.forskel >= 5 && d2.sammen === 0 && d3.r === 62.5 && !d3.fundet && !/newton/.test(førLøst ?? '')
    && d4.r === 60 && d4.sammen === 1 && d4.fundet && /60,3 jordradier/.test(d4.linje) && /newton/.test(d4.gemt ?? '') && /dobbelt så hurtigt/.test(d4.efter), JSON.stringify({ d0, d1, d2, d3, førLøst, d4 }));
  await page.locator('#opdBog .ng-greb').focus();
  await page.keyboard.press('ArrowRight');
  await linje('Kopernikus sagde'); // linjen ved 60 nævner også Kopernikus
  const d5 = await D(), opslag = await O(() => atomlabTest.opdagelser.vist().opslag);
  await page.keyboard.press('ArrowLeft');
  await linje('ved 60 mødes de');
  // Regnestykket: ét trin ad gangen, begge sæt tal ender med 4,9 m
  const ender = [];
  await page.click('#opdBog .ng-regn summary');
  for (const valg of [0, 1]) {
    await page.click(`#opdBog .ng-regn-tal >> nth=${valg}`);
    for (let i = 0; i < 4; i++) await page.click('#opdBog .ng-regn-næste');
    await vent(page, () => atomlabTest.opdagelser.scene().tilstand().regn.linje !== null);
    ender.push((await G()).regn);
  }
  tjek('Newtons gåde: Piletasterne flytter Månen til det næste mærke og bladrer ikke, og "Se regnestykket" går ét trin ad gangen til 4,9 m med Newtons tal og tal fra i dag',
    Math.abs(d5.r - 60 - 1 / 3) < 1e-9 && opslag === 'gaaden' && ender.every((x, i) => x.valg === i && x.trin === 4 && /4,9 m$/.test(x.linje)), JSON.stringify({ d5, opslag, ender }));
  await page.click('#opdBog .tg-igen');
  const igen = await G();
  await page.locator('#opdBog .ng-brik').nth(1).focus();
  await page.keyboard.press('Enter');
  tjek('Newtons gåde: "Prøv igen" begynder forfra uden forordet, og brikkerne virker med tastaturet', igen.valgt === -1 && !igen.forord && /løst den før/.test(igen.linje) && (await G()).valgt === 1, JSON.stringify(igen));
  // Fra gåden til bogen (N5a): de fire sider, et sted med link til Galileis bog og engelsk ved tegningen
  await page.click('#opdBog .ng-til-del2', { timeout: 20000 });
  await page.click('#opdBog .ng-sted >> nth=2', { timeout: 20000 });
  await page.click('#opdBog .tg-videre:has-text("Se det i bogen fra 1687")', { timeout: 20000 });
  const hentet = await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'bogen' && atomlabTest.opdagelser.scene()?.hentet(), null, 15000);
  const bs = (id) => O((x) => { atomlabTest.opdagelser.scene().vælg(x); const f = document.querySelector('#opdBog .bs-forklaring'); return { lang: f.querySelector('.bs-latin').lang, tekst: f.textContent, link: f.querySelector('[data-gaa]')?.dataset.gaa ?? null, boks: document.querySelector('#opdBog .bs-linjer strong').textContent }; }, id);
  const faner = await O(() => [...document.querySelectorAll('#opdBog .bs-fane')].map((f) => f.textContent).join('|'));
  const tabel = await bs('tabellen');
  await O(() => atomlabTest.opdagelser.scene().visSide(3));
  await vent(page, () => atomlabTest.opdagelser.scene().hentet(), null, 15000);
  const bjergSted = await bs('rundt');
  await O(() => atomlabTest.opdagelser.scene().visSide(0));
  await bs('tabellen');
  await page.click('#opdBog .bs-forklaring [data-gaa="opdagelser:galilei"]');
  const hosGalilei = await vent(page, () => atomlabTest.opdagelser.vist()?.bog === 'galilei', null, 15000);
  tjek('Newtons gåde fører til "Bogen fra 1687" med fire faner, tabellen over de fire måner fører til Galileis bog, og tegningen fra 1728 har engelsk tekst og sin egen boks',
    hentet && faner === 'Galileis måner|Månen slippes|Den samme kraft|Stenen fra bjerget' && tabel.lang === 'la' && tabel.link === 'opdagelser:galilei' && tabel.boks === 'Linje for linje'
    && bjergSted.lang === 'en' && /return to the mountain/.test(bjergSted.tekst) && !bjergSted.link && /s\. 5-7/.test(bjergSted.boks) && hosGalilei, JSON.stringify({ hentet, faner, tabel, bjergSted, hosGalilei }));
  await ctx.close();
}
// "Om Newton" (N5b): fra den sidste side, spørgsmål 4 til Einsteins bog, Gør det selv til overblikket (uden at turen
// starter, selvom delene ellers starter dem selv: ?forloebstart) og linkene tilbage fra overblikket og rumtiden
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '#opdagelser', '&forloebstart');
  const O = (f, a) => page.evaluate(f, a);
  const tilOm = async () => {
    await vent(page, () => window.atomlabTest?.opdagelser?.åbn, null, 15000);
    await O(() => atomlabTest.opdagelser.åbn('newton'));
    await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
    await O(() => { while (atomlabTest.opdagelser.vist().opslag !== 'bogen' && atomlabTest.opdagelser.bladr(1)); });
    await vent(page, () => atomlabTest.opdagelser.scene()?.visSide);
    await O(() => atomlabTest.opdagelser.scene().visSide(3));
    await vent(page, () => atomlabTest.opdagelser.scene().hentet(), null, 15000);
    const sidst = await O(() => document.querySelector('#opdBog > .bog-ramme:not(.bog-blad) .bs-sidst')?.textContent);
    await page.click('#opdBog > .bog-ramme:not(.bog-blad) .bs-sidste-side .bog-næste-knap');
    return await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'om' && !document.querySelector('#opdBog .bog-blad') && document.querySelector('#opdBog .bo-knap[data-gaa="solsystem:overblik"]')) && sidst;
  };
  const sidst = await tilOm();
  await page.click('#opdBog .bo-hvorfor .hvorfor >> nth=3');
  const linkTekst = await page.textContent('.hk-link');
  await page.click('.hk-link');
  const hosEinstein = await vent(page, () => atomlabTest.opdagelser.vist()?.bog === 'einstein' && atomlabTest.opdagelser.vist().opslag === 'tyngden', null, 15000);
  tjek('Newtons bog slutter med "Men hvad betød det?" og "Om Newton", og "Hvad er tyngden så?" fører til Einsteins 1915',
    sidst === 'Men hvad betød det?' && linkTekst === 'Læs Einsteins bog ›' && hosEinstein, JSON.stringify({ sidst, linkTekst, hosEinstein, vist: await O(() => atomlabTest.opdagelser.vist()) }));
  await tilOm();
  await page.click('#opdBog .bo-knap');
  const iOverblik = await vent(page, () => location.hash === '#solsystem' && atomlabTest.solsystem?.valgt?.() === 'overblik' && atomlabTest.solsystem.fænomen()?.forløb, null, 30000);
  await page.waitForTimeout(1200); // (turen ville starte i det næste billede)
  const ob = await O(() => { const s = document.querySelector('.ob-tid input[type="range"]')?.getBoundingClientRect(); return { tur: atomlabTest.solsystem.fænomen().forløb().kører ?? null, bjælke: Boolean([...document.querySelectorAll('.fl-tekst')].find((e) => e.offsetParent)), skyder: Boolean(s && s.width > 100 && s.bottom <= innerHeight && s.top >= 0) }; });
  await O(() => document.querySelector('#solsystem [data-gaa="opdagelser:newton"]').click());
  const fraKepler = await vent(page, () => location.hash === '#opdagelser' && atomlabTest.opdagelser?.vist()?.bog === 'newton', null, 15000);
  await O(() => { const b = document.createElement('button'); b.dataset.gaa = 'kosmos:rumtid'; document.body.append(b); b.click(); b.remove(); });
  await vent(page, () => location.hash === '#kosmos' && document.querySelector('#kosmos [data-gaa="opdagelser:newton"]'), null, 30000);
  await O(() => document.querySelector('#kosmos [data-gaa="opdagelser:newton"]').click());
  const fraRumtid = await vent(page, () => location.hash === '#opdagelser' && atomlabTest.opdagelser?.vist()?.bog === 'newton', null, 15000);
  tjek('"Se planeterne falde rundt om Solen" åbner overblikket med tidsskyderen fremme, uden at turen "Rundt om Solen" starter, og Keplers 3. lov og rumtiden fører tilbage til Newtons bog',
    iOverblik && !ob.bjælke && ob.skyder && fraKepler && fraRumtid, JSON.stringify({ iOverblik, ob, fraKepler, fraRumtid }));
  await ctx.close();
}
{
  const r = await nySide({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }, '#opdagelser');
  await vent(r.page, påHylden, null, 15000);
  await r.page.evaluate(() => atomlabTest.opdagelser.åbn('newton'));
  await vent(r.page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await r.page.evaluate(() => { while (atomlabTest.opdagelser.vist().opslag !== 'gaaden' && atomlabTest.opdagelser.bladr(1)); });
  await vent(r.page, () => atomlabTest.opdagelser.scene()?.visGåden);
  await r.page.evaluate(() => atomlabTest.opdagelser.scene().visGåden());
  await r.page.waitForTimeout(300);
  await r.page.tap('#opdBog .ng-brik >> nth=1');
  const ro = await r.page.evaluate(() => atomlabTest.opdagelser.scene().tilstand());
  tjek('Newtons gåde på 844×390 med "reducer bevægelse": Et tryk på 60 · 60 løser den med det samme', ro.færdig && ro.sammen === 1 && ro.H >= 150, JSON.stringify(ro));
  await r.page.tap('#opdBog .ng-til-del2');
  await vent(r.page, () => atomlabTest.opdagelser.scene().tilstand().del2);
  await r.page.tap('#opdBog .ng-sted >> nth=2');
  await vent(r.page, () => document.querySelector('#opdBog .ng-regn'));
  const ro2 = await r.page.evaluate(() => atomlabTest.opdagelser.scene().tilstand());
  tjek('Newtons gåde, del 2 på 844×390 med "reducer bevægelse": Et tryk på Vendelin får stregerne til at mødes med det samme', ro2.del2.z === 1 && ro2.del2.r === 60 && ro2.del2.sammen === 1 && /ved 60 mødes de/.test(ro2.linje), JSON.stringify(ro2));
  await r.ctx.close();
}
// Med "reducer bevægelse" når stenen frem med det samme (N2)
{
  const { page, ctx } = await nySide({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }, '&forloeb=stenen-og-maanen#opdagelser');
  await vent(page, () => atomlabTest.opdagelser?.scene?.()?.tilstand?.().trin === 'bjerg', null, 20000);
  const mål = [];
  for (const trin of ['bjerg', 'rundt', 'ud', 'ure']) {
    await vent(page, (t) => atomlabTest.opdagelser.forløb.trin() === t, trin);
    await page.evaluate(() => atomlabTest.opdagelser.forløb.visMigNu());
    await vent(page, () => atomlabTest.opdagelser.forløb.fase() === 'så', null, 15000);
    mål.push(await page.evaluate(() => { const t = atomlabTest.opdagelser.scene().tilstand(), l = document.querySelector('.forløb-linje'), c = document.querySelector('#opdBog canvas').getBoundingClientRect(); return { trin: t.trin, landet: t.landet.length, rundet: t.rundet, nået: t.ud?.nået ?? t.ure?.nået, sammen: t.ure?.sammen, rulles: l.scrollHeight > l.clientHeight + 1, lærred: Math.round(Math.min(c.width, c.height)), inde: c.bottom <= innerHeight + 0.5 }; }));
    if (trin !== 'ure') await page.click('.forløb-linje .fl-næste');
  }
  tjek('Newtons tur på 844×390 med "reducer bevægelse": "Næste ›" kaster selv, stenen når frem i alle fire trin (de to streger er mødt med det samme), og linjen ruller ikke',
    mål[0].landet === 3 && mål[1].rundet === 1 && mål[2].nået && mål[3].nået && mål[3].sammen === 1 && mål.every((m) => !m.rulles && m.lærred >= 140 && m.inde), JSON.stringify(mål));
  await ctx.close();
}

// Bohrs tur (B2): et tryk slipper elektronen, regnbuen bliver stående, røret giver fire streger, og i laboratoriet slipper man selv
{
  const { page, ctx } = await nySide({ viewport: { width: 1024, height: 768 } }, '&forloebstart#opdagelser');
  const O = (f, a) => page.evaluate(f, a);
  const T = () => O(() => ({ ...atomlabTest.opdagelser.scene().tilstand(), l: atomlabTest.opdagelser.scene().lærred(), fase: atomlabTest.opdagelser.forløb.fase() }));
  const spol = (s) => O((s) => { atomlabTest.opdagelser.scene().spol(s); return atomlabTest.opdagelser.scene().tilstand(); }, s);
  const lys = (nm, nr) => O(([nm, nr]) => { const [r, g, b] = atomlabTest.opdagelser.scene().pixel(nm, nr); return Math.max(r, g, b); }, [nm, nr]);
  const klik = async ([x, y]) => { const { l } = await T(); await page.mouse.click(l.x + x, l.y + y); };
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('bohr'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await page.click('#opdBog .bog-begynd');
  const startet = await vent(page, () => atomlabTest.opdagelser.forløb.kører() === 'det-umulige-atom' && atomlabTest.opdagelser.scene()?.tilstand().trin === 'fald');
  await ståStille(page);
  const a = await T();
  const gæt = await O(() => document.querySelectorAll('.forløb-linje .fl-gæt').length);
  await page.click('.forløb-linje .fl-gæt >> nth=0');
  await ståStille(page);
  await klik([(await T()).bånd.x + 20, (await T()).bånd.y + 5]); // ved siden af atomet: et vink, og elektronen løber videre
  const vedSiden = { ...(await T()), linje: await O(() => document.querySelector('.forløb-linje').textContent) };
  await klik((await T()).elektron);
  const midt = await spol(2.2);
  await toBilleder(page);
  const halv = { rød: await lys(640, 1), blå: await lys(450, 1) };
  const ude = await spol(4);
  const så1 = await vent(page, () => atomlabTest.opdagelser.forløb.fase() === 'så', null, 20000);
  await toBilleder(page);
  const hel = [await lys(660, 1), await lys(580, 1), await lys(530, 1), await lys(450, 1)];
  const svar = await O(() => document.querySelector('.forløb-linje').textContent);
  tjek('Bohrs tur: "Begynd" starter "Faldet" med to gæt, et tryk ved siden af giver et vink, og et tryk på elektronen giver spiralen: halvvejs er kun den røde del af båndet malet, og til sidst hele regnbuen',
    startet && gæt === 2 && !a.falder && a.lysFra === null && !vedSiden.falder && /lyseblå ring om sig/.test(vedSiden.linje) && midt.falder && midt.r < 7 && midt.lysTil < 640 && midt.lysTil > 450 && halv.rød > 120 && halv.blå < 40
    && ude.faldet && !ude.falder && ude.r === 0 && ude.omgange > 3 && så1 && hel.every((x) => x > 120) && /Dit gæt: Den bliver ved med at løbe rundt\..*Månen/.test(svar), JSON.stringify({ a, vedSiden: vedSiden.linje, midt, halv, ude, hel, svar }));
  await page.click('.forløb-linje [data-knap="igen"]');
  const igen = { straks: await T(), efter: await spol(6) };
  await page.click('.forløb-linje .fl-næste');
  await vent(page, () => atomlabTest.opdagelser.scene()?.tilstand().trin === 'roer');
  await spol(3);
  await ståStille(page);
  const r0 = { ...(await T()), burde: await lys(580, 1), er: await lys(656, 2) };
  await klik(r0.kerne);
  const to = await spol(1.7);
  await spol(4);
  const så2 = await vent(page, () => atomlabTest.opdagelser.forløb.fase() === 'så', null, 20000);
  await toBilleder(page);
  const streger = []; for (const nm of [656, 486, 434, 410, 580, 530]) streger.push(await lys(nm, 2));
  tjek('Bohrs tur: "Prøv igen" lader den falde igen, og i trin 2 bliver regnbuen stående, røret er slukket, til man trykker, og så kommer fire streger én for én med mørke imellem',
    igen.straks.falder && igen.efter.faldet && r0.burde > 120 && r0.er < 40 && !r0.tændt && r0.bånd.y2 > r0.bånd.y + r0.bånd.h && to.streger === 2 && så2 && streger.slice(0, 4).every((x) => x > 120) && streger.slice(4).every((x) => x < 40), JSON.stringify({ igen: igen.efter, r0, to: to.streger, streger }));
  // Trin 3 (B3): kortene trækkes og trykkes på. Kun den tredje regel giver de fire streger, og først da er trinet færdigt
  await page.click('.forløb-linje .fl-næste');
  await vent(page, () => atomlabTest.opdagelser.scene()?.tilstand().trin === 'regel');
  await spol(3);
  await ståStille(page);
  const kort = (id) => `#opdBog .bo-kort[data-regel="${id}"]`;
  const midten = (id) => O((v) => { const k = document.querySelector(v).getBoundingClientRect(); return [k.left + k.width / 2, k.top + k.height / 2]; }, kort(id));
  const bånd2 = async () => { await toBilleder(page); const ud = []; for (const nm of [656, 486, 434, 410, 580, 530]) ud.push(await lys(nm, 2)); return ud; };
  const tom = { ...(await T()), gæt: await O(() => document.querySelectorAll('.forløb-linje .fl-gæt').length), lys: await bånd2(), ægte: await lys(656, 1) };
  const trækTil = async (id, x, y) => { await ståStille(page); const [a, b] = await midten(id); await page.mouse.move(a, b); await page.mouse.down(); await page.mouse.move((a + x) / 2, (b + y) / 2, { steps: 3 }); await page.mouse.move(x, y, { steps: 3 }); await page.mouse.up(); };
  await trækTil('alle', 512, 60); // forbi tegningen: kortet kommer tilbage, og der kommer et vink
  const forbi = { ...(await T()), linje: await O(() => document.querySelector('.forløb-linje').textContent) };
  await trækTil('alle', tom.l.x + tom.kerne[0] + 20, tom.l.y + tom.kerne[1]);
  const alle = { ...(await spol(4)), lys: await bånd2() };
  await page.click(kort('en'));
  const en = { ...(await spol(2)), lys: await bånd2(), fase: (await T()).fase };
  await page.focus(kort('bestemte'));
  await page.keyboard.press('Enter');
  const halvt = await spol(2.7), tre = { ...(await spol(3)), lys: await bånd2() };
  const så3 = await vent(page, () => atomlabTest.opdagelser.forløb.fase() === 'så', null, 20000);
  tjek('Bohrs tur, trin 3: et kort trækkes hen på atomet (forbi giver et vink), "alle steder" giver en regnbue, "én ring" mørke, og først "bestemte ringe" (med tastaturet) giver de fire streger én for én og gør trinet færdigt',
    tom.gæt === 3 && tom.regel.regel === null && tom.lys.every((x) => x < 40) && tom.ægte > 120 && forbi.regel.regel === null && /tre kort/.test(forbi.linje) && alle.regel.regel === 'alle' && alle.faldet && alle.lys.every((x) => x > 100)
    && en.regel.klar && !en.falder && en.lys.every((x) => x < 40) && en.fase !== 'så' && halvt.regel.n === 2 && tre.regel.n === 4 && tre.lys.slice(0, 4).every((x) => x > 120) && tre.lys.slice(4).every((x) => x < 40) && tre.regel.prøvet.length === 3 && så3, JSON.stringify({ tom, forbi: forbi.linje, alle, en, halvt: halvt.regel, tre }));
  await page.click('.forløb-linje .fl-næste');
  await page.click('.færdig-lag [data-nav="side"]');
  const slut = await O(() => ({ lille: document.querySelector('.færdig-lag .fk-lille').textContent, veje: [...document.querySelectorAll('.færdig-lag .fk-veje button')].map((x) => x.textContent.trim()) }));
  await page.click('.færdig-lag button:has-text("Leg med reglerne")');
  await vent(page, () => atomlabTest.opdagelser.scene()?.tilstand().lab);
  await ståStille(page);
  const lab = { ...(await T()), hop: await O(() => document.querySelector('#opdBog .bo-hop').hidden) };
  await page.click(kort('bestemte'));
  await spol(6);
  await page.click('#opdBog .bo-hop button >> nth=2');
  const hop = { ...(await spol(2)), linje: await O(() => document.querySelector('#opdBog .hs-linje').textContent) };
  tjek('Bohrs laboratorium, "Reglerne": det åbner efter turen, de fire hop kommer med den tredje regel, og "5 → 2" viser hoppet fra ring 5 med blåt lys',
    lab.trin === 'regel' && lab.regel.regel === null && lab.hop && hop.regel.enkelt === 2 && hop.linje === 'Fra ring 5 til ring 2: blå lys.', JSON.stringify({ lab: lab.regel, hop }));
  await page.click('#opdBog .hs-kapitler button >> text="Faldet"');
  await vent(page, () => atomlabTest.opdagelser.scene()?.tilstand().trin === 'fald');
  await ståStille(page);
  // Slip selv: midt inde, og så tæt på (usynligt fra starten)
  const slipVed = async (r) => {
    const a = await T(), x = a.l.x + a.kerne[0], y = a.l.y + a.kerne[1];
    await page.mouse.move(x + a.R * 0.9, y);
    await page.mouse.down();
    await page.mouse.move(x + (a.R * r) / 7, y, { steps: 4 });
    const holdt = await T();
    await page.mouse.up();
    return { holdt, efter: await spol(6) };
  };
  const midte = await slipVed(5), tæt = await slipVed(3);
  await toBilleder(page);
  const mørkt = [await lys(640, 1), await lys(530, 1), await lys(450, 1)];
  await page.click('#opdBog .bog-scene button >> text="Slip langt ude"');
  const knap = await spol(6);
  tjek('Bohrs laboratorium: elektronen slippes, hvor man vil. Fra 5 a₀ begynder lyset ved grønt, fra 3 a₀ kan det ikke ses, båndet venter, til man slipper, knappen gør det samme, og de forrige fald står under',
    /vidste Bohr ikke/.test(slut.lille) && slut.veje.some((x) => /Tag turen igen/.test(x)) && midte.holdt.lysFra === null && !midte.holdt.falder && Math.abs(midte.holdt.r - 5) < 0.1 && Math.abs(midte.efter.lysFra - 510) < 15 && midte.efter.faldet
    && tæt.efter.lysFra < 380 && tæt.efter.faldet && mørkt.every((x) => x < 40) && knap.faldet && Math.round(knap.lysFra) === 845 && knap.før.length === 2 && knap.før[0][0] < 380, JSON.stringify({ slut, midte: midte.efter, tæt: tæt.efter, mørkt, knap }));
  await ctx.close();
}
// Bohrs gåde "Stjernens streger" (B4): forordet, et slip for tidligt giver et vink, båndet trækkes op med musen, to streger er tilbage, et kort trækkes
// hen på billedet, tastaturet vælger det rigtige atom, løsningen gemmes, og luppen skiller den røde streg i to
{
  const { page, ctx } = await nySide({ viewport: { width: 1024, height: 768 } }, '#opdagelser');
  const O = (f, a) => page.evaluate(f, a);
  const spol = (s) => O((s) => { const x = atomlabTest.opdagelser.scene(); x.spol(s); return x.tilstand(); }, s);
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('bohr'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await O(() => { while (atomlabTest.opdagelser.vist().opslag !== 'gaaden' && atomlabTest.opdagelser.bladr(1)); });
  await vent(page, () => atomlabTest.opdagelser.scene()?.visGåden && !document.querySelector('#opdBog .bog-blad'));
  await page.click('#opdBog .ag-forord-knap');
  await vent(page, () => { const s = atomlabTest.opdagelser.scene().tilstand(); return !s.forord && s.W > 100 && document.querySelector('#opdBog .bg-strimmel').offsetWidth > 100; });
  await ståStille(page);
  const start = await spol(0.1);
  const træk = async (vælger, dx, dy) => { const b = await page.locator(vælger).boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2; await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx / 2, y + dy / 2, { steps: 3 }); await page.mouse.move(x + dx, y + dy, { steps: 3 }); await page.mouse.up(); };
  const vej = start.bånd.mål - start.bånd.hjem;
  await træk('#opdBog .bg-strimmel', 0, vej * 0.35);
  const forKort = await spol(1.5);
  await træk('#opdBog .bg-strimmel', 12, vej * 0.8); // "tæt på" tæller (stilguiden B5)
  const lagt = await spol(3);
  const pix = await O(() => [656, 541, 600].map((nm) => Math.max(...atomlabTest.opdagelser.scene().pixel(nm).slice(0, 3))));
  tjek('Bohrs gåde: forordet fører til stjernens lys, et slip for tidligt giver et vink og går hjem, og et træk næsten derop lægger båndet på plads, så tre streger passer og to er tilbage',
    start.del === 1 && start.k === 0 && !start.lagt && forKort.k === 0 && !forKort.lagt && /helt op/.test(forKort.linje) && lagt.lagt && lagt.k === 1 && lagt.del === 2 && lagt.passer === 3 && lagt.vist === 5 && /Hver anden streg passer/.test(lagt.linje) && pix[0] > 150 && pix[1] > 150 && pix[2] < 40, JSON.stringify({ start, forKort, lagt, pix }));
  const vindue = await page.locator('#opdBog .oeg-kort').boundingBox(), kortet = await page.locator('#opdBog [data-atom="helium"]').boundingBox();
  await træk('#opdBog [data-atom="helium"]', 0, 90);
  const forbi = await spol(0.5);
  await træk('#opdBog [data-atom="helium"]', vindue.x + vindue.width / 2 - kortet.x - kortet.width / 2, vindue.y + vindue.height / 2 - kortet.y - kortet.height / 2);
  const helium = await spol(4);
  await page.locator('#opdBog [data-atom="heliumEn"]').focus();
  await page.keyboard.press('Enter');
  const undervejs = await spol(1.2), fundet = await spol(8);
  const gemt = await O(() => Boolean(JSON.parse(localStorage.getItem('atomlabOpdagelserGaader') ?? '{}').bohr));
  tjek('Bohrs gåde: et kort ved siden af giver et vink, helium trukket hen på billedet passer med ingen, og helium, der mangler en elektron (med Enter), giver alle fem og et hop for hver, og løsningen gemmes',
    forbi.atom === 'hydrogen' && /Slip kortet/.test(forbi.linje) && helium.atom === 'helium' && helium.passer === 0 && helium.del === 2 && undervejs.del === 2 && undervejs.vist > 0 && undervejs.vist < 5 && fundet.del === 3 && fundet.passer === 5 && fundet.hoppet === 5 && fundet.løst && /Alle fem passer/.test(fundet.linje) && gemt && !fundet.forord, JSON.stringify({ forbi, helium, undervejs, fundet, gemt }));
  await page.click('#opdBog .bg-lup-knap');
  await page.click('#opdBog .bg-spørg');
  const lup = await O(() => ({ ...atomlabTest.opdagelser.scene().tilstand(), svar: !document.querySelector('#opdBog .bg-svar').hidden, tekst: document.querySelector('#opdBog .tg-efter').textContent, hylde: Boolean(document.querySelector('#opdBog .bog-næste')?.offsetWidth), videre: Boolean(document.querySelector('#opdBog .tg-videre')) }));
  await page.click('#opdBog .tg-igen');
  await vent(page, () => document.querySelector('#opdBog .bg-strimmel')?.offsetWidth > 100);
  await page.locator('#opdBog .bg-strimmel').focus();
  await page.keyboard.press('ArrowUp');
  const igen = await spol(3);
  tjek('Bohrs gåde: luppen og "Hvorfor ikke helt samme sted?" åbner, der er ingen knap til en side, der ikke er bygget, og "Prøv igen" starter forfra, hvor pil op lægger båndet',
    lup.lup && lup.svar && /Evans/.test(lup.tekst) && /mørke/.test(lup.tekst) && (lup.videre !== lup.hylde) && igen.del === 2 && igen.passer === 3 && igen.løst && !igen.lup, JSON.stringify({ lup, igen }));
  await ctx.close();
}
// Bohrs gåde på telefonen med "reducer bevægelse": alt i del 1 og 2 kan ses uden at rulle, og båndet er på plads med det samme
for (const [width, height] of [[844, 390], [360, 640]]) {
  const { page, ctx } = await nySide({ viewport: { width, height }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }, '#opdagelser');
  await vent(page, påHylden, null, 15000);
  await page.evaluate(() => atomlabTest.opdagelser.åbn('bohr'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await page.evaluate(() => { while (atomlabTest.opdagelser.vist().opslag !== 'gaaden' && atomlabTest.opdagelser.bladr(1)); });
  await vent(page, () => atomlabTest.opdagelser.scene()?.visGåden && !document.querySelector('#opdBog .bog-blad'));
  await page.tap('#opdBog .ag-forord-knap');
  await vent(page, () => document.querySelector('#opdBog .bg-strimmel')?.offsetWidth > 100);
  await ståStille(page);
  const plads = () => page.evaluate(() => {
    const ramme = document.querySelector('#opdBog > .bog-ramme:not(.bog-blad)').getBoundingClientRect(), side = document.querySelector('#opdBog .tg-side'), felt = document.querySelector('#opdBog .bog-scene');
    const k = [...document.querySelectorAll('#opdBog .bog-bg :is(button, .tg-linje)')].filter((e) => e.offsetWidth);
    return { antal: k.length, ude: k.filter((e) => { const r = e.getBoundingClientRect(); return r.left < ramme.left || r.right > ramme.right + 0.5 || r.top < ramme.top || r.bottom > ramme.bottom + 0.5 || (e.tagName === 'BUTTON' && r.height < 43.5); }).map((e) => e.textContent || e.className), ruller: Math.max(side.scrollHeight - side.clientHeight, felt.scrollHeight - felt.clientHeight), bred: document.documentElement.scrollWidth > innerWidth + 1 };
  });
  const del1 = await plads();
  const stilleFør = await vent(page, () => !atomlabTest.opdagelser.scene().tilstand().kører, null, 8000);
  await page.tap('#opdBog .bg-strimmel');
  const lagt = await vent(page, () => atomlabTest.opdagelser.scene().tilstand().del === 2, null, 8000);
  const del2 = await plads();
  await page.tap('#opdBog [data-atom="heliumEn"]');
  const løst = await vent(page, () => { const s = atomlabTest.opdagelser.scene().tilstand(); return s.del === 3 && !s.kører; }, null, 8000);
  const slut = await page.evaluate(() => atomlabTest.opdagelser.scene().tilstand());
  tjek(`Bohrs gåde på ${width}×${height} med "reducer bevægelse": båndet, linjen og de tre atomer kan ses uden at rulle og er mindst 44 px høje, og båndene og hoppene er der med det samme og står stille`,
    stilleFør && lagt && løst && del1.antal === 2 && del2.antal === 4 && [del1, del2].every((x) => !x.ude.length && x.ruller <= 1 && !x.bred) && slut.passer === 5 && slut.plads >= 60 && slut.bånd.b >= 200, JSON.stringify({ stilleFør, lagt, løst, del1, del2, slut }));
  await ctx.close();
}
// "Vennen, der sagde nej" (B5): fotoet hentes først her, hvert årstal gør noget, valget gemmes ikke, og man kan gå videre uden at vælge
{
  const { page, ctx } = await nySide({ viewport: { width: 1024, height: 768 } }, '#opdagelser');
  const O = (f, a) => page.evaluate(f, a), T = () => O(() => atomlabTest.opdagelser.scene().tilstand());
  const hentet = [];
  page.on('request', (q) => { if (q.url().includes('bohr-einstein')) hentet.push(q.url()); });
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('bohr'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await O(() => { while (atomlabTest.opdagelser.vist().opslag !== 'gaaden' && atomlabTest.opdagelser.bladr(1)); });
  await vent(page, () => atomlabTest.opdagelser.scene()?.visGåden);
  const før = hentet.length;
  await O(() => atomlabTest.opdagelser.bladr(1));
  await vent(page, () => atomlabTest.opdagelser.scene()?.visArk && atomlabTest.opdagelser.scene().tilstand().foto && !document.querySelector('#opdBog .bog-blad'));
  const start = await O(() => ({ faner: [...document.querySelectorAll('#opdBog .bv-fane')].map((e) => e.textContent).join(), videre: Boolean(document.querySelector('#opdBog .bog-næste-knap')?.offsetWidth), gemt: JSON.stringify(localStorage) }));
  tjek('Bohr og Einstein: fotoet hentes først, når opslaget åbnes, de fire årstal og "Og du?" står der, og man kan gå videre med det samme',
    før === 0 && hentet.length === 1 && start.faner === '1920,1927,1930,1935,Og du?' && start.videre && (await T()).her === null, JSON.stringify({ før, hentet, start }));
  const ord = () => page.textContent('#opdBog .bv-ord');
  await page.click('#opdBog .bv-fane[data-aar="1920"]');
  await page.click('#opdBog .bv-tegning svg'); // et tryk på selve kuverten
  const brev = await ord();
  await page.click('#opdBog .bv-videre');
  await page.click('#opdBog .bv-boble[data-tanke="to"]');
  const morgen = await ord();
  await page.focus('#opdBog .bv-fane[data-aar="1927"]');
  await page.keyboard.press('ArrowRight');
  const pil = await T(), y0 = await O(() => document.querySelector('#opdBog .bv-kasse').getBoundingClientRect().top);
  await page.focus('#opdBog [data-gør]');
  await page.keyboard.press('Enter');
  const hop = await vent(page, (y) => document.querySelector('#opdBog .bv-kasse').getAnimations().every((a) => a.playState === 'finished') && document.querySelector('#opdBog .bv-kasse').getBoundingClientRect().top < y - 5, y0, 6000);
  const kasse = await ord();
  // Rettet 24. december 2026: Tanken fra 1927 blev hængende på tegningen og tog trykket på kassen
  await page.click('#opdBog .bv-fane[data-aar="1927"]');
  await page.click('#opdBog .bv-boble[data-tanke="et"]');
  await page.click('#opdBog .bv-fane[data-aar="1930"]');
  await page.click('#opdBog .bv-tegning svg');
  const trykket = { ...await T(), ord: await ord() };
  await page.click('#opdBog .bv-fane[data-aar="1927"]');
  const forfra = await O(() => document.querySelector('#opdBog .bv-tegning').dataset.tanke ?? null);
  tjek('Bohr og Einstein: efter en tanke i 1927 slipper et tryk på selve kassen stadig lyset ud, og 1927 begynder forfra med de to bobler',
    trykket.her === '1930' && trykket.gjort.includes('1930') && /blev lettere/.test(trykket.ord) && forfra === null, JSON.stringify({ trykket, forfra }));
  await page.click('#opdBog .bv-fane[data-aar="1935"]');
  for (const id of ['einstein', 'bohr']) await page.click(`#opdBog [data-ark="${id}"]`);
  const svar = await O(() => [...document.querySelectorAll('#opdBog .bv-svar:not([hidden]) b')].map((e) => e.textContent).join());
  tjek('Bohr og Einstein: et tryk på kuverten åbner brevet, en tankeboble giver Bohrs svar, pil til højre går til 1930, Enter slipper lyset ud, så kassen hopper op, og de to ark svarer "Nej" og "Ja"',
    /sjældent/.test(brev) && /striberne visket ud/.test(morgen) && pil.her === '1930' && hop && /blev lettere/.test(kasse) && svar === 'Nej,Ja', JSON.stringify({ brev, morgen, pil, hop, kasse, svar }));
  await page.click('#opdBog .bv-videre');
  await page.click('#opdBog [data-valg="bohr"]');
  const valgt = await T(), linje = await ord();
  await page.click('#opdBog .bv-spørg');
  const kort = await O(() => document.querySelector('.hvorfor-kort:not(.skjult)')?.textContent ?? '');
  await O(() => { atomlabTest.opdagelser.bladr(-1); atomlabTest.opdagelser.bladr(1); });
  const husket = await T(), gemt = await O(() => JSON.stringify(localStorage)), kortVæk = await O(() => !document.querySelector('.hvorfor-kort:not(.skjult)'));
  await page.reload();
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('bohr'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await O(() => { while (atomlabTest.opdagelser.vist().opslag !== 'vennen' && atomlabTest.opdagelser.bladr(1)); });
  const ny = await T();
  tjek('Bohr og Einstein: valget giver én linje og intet facit, huskes, når man bladrer, men gemmes ikke, og "Troede Einstein ikke på kvantefysikken?" åbner og lukker med siden',
    valgt.valg === 'bohr' && /Du holder med Bohr/.test(linje) && /ikke noget rigtigt svar/.test(linje) && /Nobelprisen/.test(kort) && kortVæk && husket.valg === 'bohr' && gemt === start.gemt && ny.valg === null, JSON.stringify({ valgt, linje, kort, kortVæk, husket, ny, gemt, før: start.gemt }));
  await ctx.close();
}
// Det samme på telefonen med "reducer bevægelse": Tegningen står på fotoets plads og er færdig med det samme
for (const [width, height] of [[844, 390], [360, 640]]) {
  const { page, ctx } = await nySide({ viewport: { width, height }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }, '#opdagelser');
  await vent(page, påHylden, null, 15000);
  await page.evaluate(() => atomlabTest.opdagelser.åbn('bohr'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await page.evaluate(() => { while (atomlabTest.opdagelser.vist().opslag !== 'vennen' && atomlabTest.opdagelser.bladr(1)); });
  await vent(page, () => atomlabTest.opdagelser.scene()?.tilstand().foto);
  const set = await page.evaluate(() => {
    const s = atomlabTest.opdagelser.scene(), felt = document.querySelector('#opdBog .bog-scene'), ud = [];
    for (const [id, gør] of [['1920', () => s.gør()], ['1927', () => s.visTanke('to')], ['1930', () => s.gør()], ['1935', () => { s.visArk('einstein'); s.visArk('bohr'); }], ['valg', () => s.vælg('vedikke')]]) {
      s.vis(id);
      gør();
      const f = felt.getBoundingClientRect(), t = document.querySelector('#opdBog .bv-tegning').getBoundingClientRect();
      ud.push({ id, bevæger: document.querySelector('#opdBog .bv').getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length, bred: felt.scrollWidth - felt.clientWidth, foto: document.querySelector('#opdBog .bv-foto').offsetWidth > 0,
        tegning: id === 'valg' || (t.height >= 100 && t.top >= f.top - 1 && t.bottom <= f.bottom + 1), små: [...felt.querySelectorAll('button')].filter((e) => { const r = e.getBoundingClientRect(); return r.height < 43.5 || r.width < 44 || r.right > f.right + 0.5; }).map((e) => e.textContent), ruller: felt.scrollHeight - felt.clientHeight });
    }
    return ud;
  });
  tjek(`Bohr og Einstein på ${width}×${height} med "reducer bevægelse": hver tegning står på fotoets plads og kan ses hel, intet bevæger sig, knapperne er mindst 44 px, og intet går ud til siden`,
    set.every((x) => !x.bevæger && x.bred <= 1 && x.tegning && !x.små.length && x.foto === (x.id === 'valg')) && (height > 500 || set.slice(0, 4).every((x) => x.ruller <= 1)), JSON.stringify(set));
  await ctx.close();
}

// "Svarsedlerne" (B6): fra "Og du?" uden et valg, sedlen med mus og tastatur, alle otte sedler, og lyspartiklerne falder gennem stregen
const FRØ = (n) => { let a = n >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
{
  const { page, ctx } = await nySide({ viewport: { width: 1024, height: 768 } }, '#opdagelser');
  const O = (f, a) => page.evaluate(f, a), T = () => O(() => atomlabTest.opdagelser.scene().tilstand()), spol = (s) => O((x) => atomlabTest.opdagelser.scene().spol(x), s);
  const ord = () => page.textContent('#opdBog .sl-ord');
  // Hvor sedlerne står i forhold til stregen, og hvor tågen er (px, positiv er over stregen)
  const mål = () => O(() => { const r = (v) => document.querySelector(`#opdBog ${v}`).getBoundingClientRect(), y = r('.sl-streg').top; return { sedler: [...document.querySelectorAll('#opdBog .sl-lille')].map((k) => y - k.getBoundingClientRect().bottom), tåge: r('.sl-taage').height ? y - r('.sl-taage').top : null }; });
  const roligt = () => vent(page, () => document.querySelector('#opdBog .sl').getAnimations({ subtree: true }).every((a) => a.playState === 'finished'), null, 8000);
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('bohr'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await O(() => { while (atomlabTest.opdagelser.vist().opslag !== 'vennen' && atomlabTest.opdagelser.bladr(1)); });
  await vent(page, () => atomlabTest.opdagelser.scene()?.visArk && !document.querySelector('#opdBog .bog-blad'));
  await page.click('#opdBog .bv-fane[data-aar="valg"]');
  await page.click('#opdBog [data-videre]');
  await vent(page, () => atomlabTest.opdagelser.scene()?.visAlle && !document.querySelector('#opdBog .bog-blad'));
  const forord = await page.textContent('#opdBog .ag-forord');
  await page.click('#opdBog .ag-forord-knap');
  const gemt = await O(() => JSON.stringify(localStorage));
  for (let i = 0; i < 3; i++) await page.click(`#opdBog [data-felt="${i}"]`);
  await spol(1);
  const regel1 = await O(() => ({ dom: document.querySelector('#opdBog .sl-dom').textContent, svar: [...document.querySelectorAll('#opdBog .sl-svar-ven')].map((e) => e.textContent).join() }));
  await spol(9);
  const tre = { ...await T(), ord: await ord() };
  await page.focus('#opdBog [data-felt="2"]');
  await page.keyboard.press('Enter');
  await spol(4);
  const en = { ...await T(), ord: await ord() };
  tjek('Svarsedlerne: "Kan man afgøre det?" fører hertil uden et valg, forordet er fra 1964, tre tryk udfylder sedlen, vennerne svarer det samme på det samme spørgsmål, "ja, ja, ja" giver 3 ud af 3, og Enter på firkanten giver 1 ud af 3',
    /^1964/.test(forord) && regel1.dom === 'samme svar' && regel1.svar === 'ja,ja' && tre.prøvet.join() === 'jjj' && /3 ud af 3/.test(tre.ord) && tre.hylder[3].join() === 'jjj' && en.prøvet.join() === 'jjj,jjn' && /1 ud af 3/.test(en.ord) && en.hylder[1].join() === 'jjn', JSON.stringify({ forord, regel1, tre, en }));
  await page.click('#opdBog [data-gør="alle"]');
  await roligt();
  const alle = await T(), pladser = await mål();
  await page.click('#opdBog [data-pille]');
  const kort = await O(() => document.querySelector('.hvorfor-kort:not(.skjult)')?.textContent ?? '');
  tjek('Svarsedlerne: alle otte sedler står på måleren uden dubletter, seks på stregen og ingen under den, og "Hvad hvis I skifter seddel hver gang?" åbner',
    pladser.sedler.length === 8 && pladser.sedler.every((y) => y >= -1) && alle.hylder[1].length === 6 && alle.hylder[3].length === 2 && new Set([...alle.hylder[1], ...alle.hylder[3]]).size === 8 && /en blanding af sedler/.test(kort), JSON.stringify({ alle, pladser, kort }));
  await page.keyboard.press('Escape');
  await page.click('#opdBog [data-gør="lys"]');
  await O((f) => atomlabTest.opdagelser.scene().sætTilfældig((0, eval)(`(${f})`)(1964)), FRØ.toString());
  await page.click('#opdBog [data-gør="send"]');
  await spol(3.4);
  const få = { ...await T(), tekst: await page.textContent('#opdBog .sl-tal-forskellige') };
  await roligt();
  const tågeFør = (await mål()).tåge;
  await spol(14);
  await roligt();
  const færdig = { ...await T(), ord: await ord(), tåge: (await mål()).tåge, stempel: await page.isVisible('#opdBog .sl-stempel'), tekst: await page.textContent('#opdBog .sl-tal-samme') };
  tjek('Svarsedlerne, lyset: parrene flyver ét ad gangen først, der står ingen tal før 50 par, tågen dækker stregen, og efter 400 par er hele tågen under den, stregen knækker, og stemplet siger "Ingen seddel kan det her"',
    få.tal.samme + få.tal.forskellige < 6 && !/samme svar/.test(få.tekst) && tågeFør > 0 && !få.knækket && færdig.færdig && færdig.knækket && færdig.stempel && færdig.tåge < 0 && færdig.tal.forskellige >= 400 && Math.abs(færdig.tal.ens / færdig.tal.forskellige - 0.25) < 0.05
    && færdig.tal.samme === færdig.tal.sammeEns && /altid samme svar ✓/.test(færdig.tekst) && færdig.ord.includes(`${færdig.tal.ens} af ${færdig.tal.forskellige} par`) && !færdig.iLuften, JSON.stringify({ få, tågeFør, færdig }));
  await page.click('#opdBog [data-gør="betyder"]');
  const uden = await ord();
  await page.click('#opdBog [data-pille]');
  const besked = await O(() => document.querySelector('.hvorfor-kort:not(.skjult)')?.textContent ?? '');
  await O(() => { atomlabTest.opdagelser.bladr(-1); const s = atomlabTest.opdagelser.scene(); s.vis('valg'); s.vælg('einstein'); atomlabTest.opdagelser.bladr(1); });
  const holdt = await O(() => { const s = atomlabTest.opdagelser.scene(); s.tilLyset(); s.send(); s.spol(25); s.betyder(); return { ord: document.querySelector('#opdBog .sl-ord').textContent, kort: document.querySelector('.hvorfor-kort:not(.skjult)') !== null, forord: s.tilstand().forord }; });
  await page.click('#opdBog [data-gør="forfra"]');
  const igen = await T();
  tjek('Svarsedlerne: uden et valg er der ingen linje om, hvem man holdt med, "Taler partiklerne sammen?" åbner og lukker med siden, med Einstein kommer hans linje, "Prøv sedlerne igen" starter forfra, og intet gemmes',
    /ikke være aftalt/.test(uden) && !/holdt med/.test(uden) && /sende en besked/.test(besked) && /Du holdt med Einstein.*hans spørgsmål/.test(holdt.ord) && !holdt.kort && !holdt.forord && igen.del === 1 && !igen.prøvet.length && !igen.udfyldt && (await O(() => JSON.stringify(localStorage))) === gemt, JSON.stringify({ uden, besked, holdt, igen }));
  // Rettet 24. december 2026: "Hvad betyder det?" lige efter det sidste par frøs strålen fast. Alt sker i ét kald, så intet tegnes imellem
  const lys = await O(() => {
    const s = atomlabTest.opdagelser.scene(), stråle = () => +document.querySelector('#opdBog .sl-straale').getAttribute('opacity');
    const hurtig = () => { s.send(); for (let i = 0; i < 400 && !s.tilstand().færdig; i++) s.spol(0.1); s.betyder(); return stråle(); };
    s.tilLyset();
    const før = hurtig();
    s.spol(3);
    const ud = { før, efter: stråle(), fotoner: document.querySelectorAll('#opdBog .sl-foton[visibility="visible"]').length, del: s.tilstand().del };
    hurtig();
    s.forfra();
    ud.forfra = stråle();
    return ud;
  });
  tjek('Svarsedlerne: går man videre, mens strålen lyser, toner den ud, og "Prøv sedlerne igen" slukker den',
    lys.før > 0.3 && lys.efter < 0.02 && !lys.fotoner && lys.del === 3 && lys.forfra === 0, JSON.stringify(lys));
  await ctx.close();
}
// Det samme på telefonen med "reducer bevægelse": måleren går ned i fire trin, intet bevæger sig, og rummene, sedlen og måleren kan ses på én gang
for (const [width, height] of [[844, 390], [360, 640]]) {
  const { page, ctx } = await nySide({ viewport: { width, height }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }, '#opdagelser');
  const O = (f, a) => page.evaluate(f, a);
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('bohr'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await O(() => { while (atomlabTest.opdagelser.vist().opslag !== 'sedlerne' && atomlabTest.opdagelser.bladr(1)); });
  await vent(page, () => atomlabTest.opdagelser.scene()?.visAlle);
  await page.tap('#opdBog .ag-forord-knap');
  const se = () => O(() => {
    const felt = document.querySelector('#opdBog .bog-scene'), f = felt.getBoundingClientRect(), inde = (v) => { const e = document.querySelector(`#opdBog ${v}`), r = e.getBoundingClientRect(); return !r.width || (r.top >= f.top - 1 && r.bottom <= f.bottom + 1 && r.left >= f.left - 1 && r.right <= f.right + 1); };
    return { inde: ['.sl-scene svg', '.sl-seddel', '.sl-tal', '.sl-maaler'].filter((v) => !inde(v)), bred: felt.scrollWidth - felt.clientWidth, bevæger: document.querySelector('#opdBog .sl').getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length,
      små: [...felt.querySelectorAll('button')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.height < 43.5 || r.width < 44); }).map((e) => e.textContent) };
  });
  const set = [await se()];
  for (let i = 0; i < 3; i++) await page.tap(`#opdBog [data-felt="${i}"]`);
  const spil = await O(() => {
    const s = atomlabTest.opdagelser.scene(), ud = [];
    s.spol(5);
    const prøvet = s.tilstand().prøvet.join();
    s.visAlle(); s.tilLyset(); s.send();
    for (let i = 0; i < 4; i++) { s.spol(0.8); const t = s.tilstand(); ud.push({ n: t.tal.forskellige, top: t.målt.p + t.målt.u, færdig: t.færdig, iLuften: t.iLuften }); }
    return { prøvet, trin: ud };
  });
  set.push(await se());
  tjek(`Svarsedlerne på ${width}×${height} med "reducer bevægelse": rummene, sedlen (tællerne) og måleren kan ses på én gang, knapperne er mindst 44 px, intet bevæger sig, og måleren går ned i fire trin (100, 200, 300 og mindst 400 par) til under stregen`,
    set.every((x) => !x.inde.length && x.bred <= 1 && !x.bevæger && !x.små.length) && spil.prøvet === 'jjj' && spil.trin.slice(0, 3).map((x) => x.n).join() === '100,200,300' && spil.trin[3].n >= 400 && spil.trin[3].top < 1 / 3 && spil.trin.map((x) => x.færdig).join() === 'false,false,false,true' && spil.trin.every((x) => !x.iLuften), JSON.stringify({ set, spil }));
  await ctx.close();
}
// "Artiklen fra 1913" (B7): vejen fra Svarsedlerne, et citat, fejlen i neon og de andre grundstoffer med mus og tastatur
{
  const { page, ctx } = await nySide({ viewport: { width: 1024, height: 768 } }, '#opdagelser');
  const O = (f, a) => page.evaluate(f, a), T = () => O(() => atomlabTest.opdagelser.scene().ark().tilstand());
  const tekst = (v) => O((x) => document.querySelector(`#opdBog ${x}`)?.textContent ?? '', v);
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('bohr'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await O(() => { while (atomlabTest.opdagelser.vist().opslag !== 'sedlerne' && atomlabTest.opdagelser.bladr(1)); const s = atomlabTest.opdagelser.scene(); s.begynd(); s.tilLyset(); s.send(); s.spol(25); s.betyder(); });
  await vent(page, () => !document.querySelector('#opdBog .bog-blad'));
  const vigtige = await O(() => [...document.querySelectorAll('#opdBog .sl-ord .vigtig')].map((k) => k.textContent).concat(getComputedStyle(document.querySelector('#opdBog .bog-næste')).display));
  await page.click('#opdBog [data-gør="videre"]');
  await vent(page, () => atomlabTest.opdagelser.vist().opslag === 'papirerne' && !document.querySelector('#opdBog .bog-blad'));
  const mærke1 = await tekst('.bp-maerke');
  await page.click('#opdBog .bp-citat[data-sted="stjernen"]');
  const forklaret = await tekst('.bs-forklaring');
  tjek('Bohrs artikel: "Se Bohrs egne ord" er den eneste vej videre på Svarsedlernes sidste side og bladrer hertil, arket siger "Vores opsætning", og et tryk på et citat giver oversættelsen',
    vigtige.join() === 'Se Bohrs egne ord ›,none' && mærke1 === 'Vores opsætning, ikke et foto' && /Hver anden af linjerne/.test(forklaret) && !/Every second/.test(forklaret) && (await O(() => document.querySelectorAll('#opdBog .bp-citat').length)) === 3, JSON.stringify({ vigtige, mærke1, forklaret }));
  await page.click('#opdBog .bs-videre');
  const start = await T(), opgave = await tekst('.bs-forklaring'), mærke2 = await tekst('.bp-maerke');
  // Et tryk på en ring: midt mellem kernen og ringens kant, målt på tegningen
  const ring = async (r) => { const [x, y] = await O((q) => { const s = document.querySelector('#opdBog [data-figur="bohr"] svg'), m = s.getScreenCTM(); return [m.a * 100 + m.e, m.d * (100 + q) + m.f]; }, r); await page.mouse.click(x, y); };
  await ring(61);
  const vink = await tekst('.bp-vink'), efterVink = await T();
  await ring(31);
  const løst = await T();
  await O(() => atomlabTest.opdagelser.scene().ark().spol(3));
  const fundet = await T(), svar = await tekst('.bs-forklaring');
  tjek('Bohrs ringe: neon står som (8, 2) med "I dag" skjult, den yderste ring giver et vink, og den inderste løser den: elektronerne begynder som hos Bohr og glider ud til 2 og 8',
    mærke2 === mærke1 && start.nr === 10 && start.bohr.join() === '8,2' && !start.idag.length && /Find fejlen/.test(opgave) && /plads til 8/.test(vink) && !efterVink.løst && løst.løst && løst.u < 1 && fundet.u === 1 && fundet.idag.join() === '2,8' && fundet.bohr.join() === '8,2' && /Bohr satte 8 inderst/.test(svar), JSON.stringify({ start, vink, løst, fundet, svar }));
  await page.click('#opdBog [data-nr="1"]');
  const set = [];
  for (let i = 1; i <= 11; i++) { await O(() => atomlabTest.opdagelser.scene().ark().spol(3)); const s = await T(); set.push(`${s.nr}(${s.bohr})(${s.idag})`); if (i < 11) await page.keyboard.press('ArrowRight'); }
  const alle = await tekst('.bs-forklaring'), mærker = await O(() => [...document.querySelectorAll('#opdBog .bp-stof i')].map((e) => e.textContent).join(''));
  await page.click('#opdBog [data-pille]');
  const kort = await O(() => document.querySelector('.hvorfor-kort:not(.skjult)')?.textContent ?? '');
  await O(() => atomlabTest.opdagelser.bladr(-1));
  const væk = await O(() => !document.querySelector('.hvorfor-kort:not(.skjult)'));
  tjek('Bohrs ringe: pil til højre går gennem alle 11 med de rigtige ringe fra 1913 og i dag, de seks første får ✓, slutningen siger det, og "Hvorfor satte han 8 inderst?" åbner og lukker med siden',
    set.join(' ') === '1(1)(1) 2(2)(2) 3(2,1)(2,1) 4(2,2)(2,2) 5(2,3)(2,3) 6(2,4)(2,4) 7(4,3)(2,5) 8(4,2,2)(2,6) 9(4,4,1)(2,7) 10(8,2)(2,8) 11(8,2,1)(2,8,1)' && mærker === '✓✓✓✓✓✓≠≠≠≠≠' && /de seks første/.test(alle) && /possible/.test(kort) && væk, JSON.stringify({ set, mærker, alle, kort, væk }));
  await ctx.close();
}
// Det samme med fingeren og "reducer bevægelse": arkene er ikke klippet af, og elektronerne står på plads med det samme.
// På 740×360 er der ikke plads til alle tre citater, så dér ruller arket for sig selv med "mere ↓"
await Promise.all([[844, 390], [360, 640], [740, 360]].map(async ([width, height]) => {
  const { page, ctx } = await nySide({ viewport: { width, height }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }, '#opdagelser');
  const O = (f, a) => page.evaluate(f, a);
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('bohr'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await O(() => { while (atomlabTest.opdagelser.vist().opslag !== 'papirerne' && atomlabTest.opdagelser.bladr(1)); });
  await vent(page, () => atomlabTest.opdagelser.scene()?.ark);
  const se = () => O(() => {
    const ramme = document.querySelector('#opdBog .bog-ramme'), a = document.querySelector('#opdBog .bs-ark'), r = a.getBoundingClientRect(), f = ramme.getBoundingClientRect();
    const t = document.querySelector('#opdBog .bs-tekst');
    return { mærke: a.querySelector('.bp-maerke').textContent, klippet: a.scrollHeight - a.clientHeight, ruller: atomlabTest.opdagelser.rulning().some((x) => x.hvor === 'bs-billede' && x.ned), bred: Math.max(...[ramme, a, t].map((e) => e.scrollWidth - e.clientWidth)), top: r.top >= f.top - 1, hel: r.bottom <= f.bottom + 1,
      små: [...document.querySelectorAll('#opdBog .bog-sider-opslag button')].filter((e) => { const q = e.getBoundingClientRect(); return q.width && (q.height < 43.5 || q.width < 43.5); }).map((e) => e.textContent) };
  });
  await toBilleder(page);
  const ordene = await se();
  await page.tap('#opdBog .bp-citat[data-sted="faldet"]');
  const dansk = await O(() => document.querySelector('#opdBog .bs-dansk').textContent);
  await page.tap('#opdBog .bs-videre');
  const ringene = await se();
  const [x, y] = await O(() => { const m = document.querySelector('#opdBog [data-figur="bohr"] svg').getScreenCTM(); return [m.a * 100 + m.e, m.d * 131 + m.f]; });
  await page.touchscreen.tap(x, y);
  const efter = await O(() => atomlabTest.opdagelser.scene().ark().tilstand());
  await page.tap('#opdBog [data-nr="8"]');
  const ilt = await O(() => atomlabTest.opdagelser.scene().ark().tilstand());
  tjek(`Bohrs artikel på ${width}×${height} med "reducer bevægelse": begge ark siger "Vores opsætning", er ikke klippet af eller for brede, begynder øverst, ringene ses hele, knapperne er mindst 44 px, og et tryk på den inderste ring giver 2 og 8 med det samme`,
    [ordene, ringene].every((s) => s.mærke === 'Vores opsætning, ikke et foto' && (s.klippet <= 1 || (width === 740 && s.ruller)) && s.bred <= 1 && s.top && !s.små.length) && ringene.hel && /mindre og mindre baner/.test(dansk) && efter.løst && efter.u === 1 && efter.idag.join() === '2,8' && ilt.idag.join() === '2,6' && ilt.bohr.join() === '4,2,2', JSON.stringify({ ordene, ringene, dansk, efter, ilt }));
  await ctx.close();
}));
// "Om Bohr" (B8): fra neon til den sidste side, og linkene ud og ind. Med ?forloebstart starter delene ellers deres tur selv, men "lys:trin"
// går lige til Elektronens trin
{
  const { page, ctx } = await nySide({ viewport: { width: 1024, height: 768 } }, '#opdagelser', '&forloebstart');
  const O = (f, a) => page.evaluate(f, a);
  const gå = (g) => O((x) => { const k = document.createElement('button'); k.dataset.gaa = x; document.body.append(k); k.click(); k.remove(); }, g);
  const vedOpslag = (bog, opslag) => vent(page, ([x, y]) => location.hash === '#opdagelser' && atomlabTest.opdagelser?.vist()?.bog === x && atomlabTest.opdagelser.vist().opslag === y && !document.querySelector('#opdBog .bog-blad'), [bog, opslag], 20000);
  await vent(page, () => window.atomlabTest?.opdagelser?.åbn, null, 15000);
  await gå('opdagelser:bohr:papirerne');
  await vedOpslag('bohr', 'papirerne');
  await O(() => atomlabTest.opdagelser.scene().visSide(1));
  const byg = () => O(() => document.querySelector('#opdBog [data-gaa="vaerksted:10"]')?.textContent ?? '');
  const før = await byg();
  await O(() => atomlabTest.opdagelser.scene().ark().trykRing(0));
  const efter = await byg(), sidst = await O(() => document.querySelector('#opdBog .bs-sidst').textContent);
  await page.click('#opdBog .bs-sidste-side .bog-næste-knap');
  const om = await vedOpslag('bohr', 'om');
  await page.click('#opdBog .bo-hvorfor .hvorfor >> nth=0');
  const svar = await vent(page, () => /Ingen af dem fik ret/.test(document.querySelector('.hvorfor-kort:not(.skjult)')?.textContent ?? ''));
  await page.keyboard.press('Escape');
  tjek('Bohrs bog: "Byg neon, som vi gør i dag" kommer først, når fejlen er fundet, og siden slutter med "Hvem fik så ret?" og "Om Bohr", hvor det første spørgsmål svarer',
    !før && efter === 'Byg neon, som vi gør i dag ›' && sidst === 'Hvem fik så ret?' && Boolean(om) && Boolean(svar), JSON.stringify({ før, efter, sidst, om: Boolean(om), svar: Boolean(svar) }));
  await page.click('#opdBog .bo-ekstra');
  const trin = await vent(page, () => location.hash === '#lys' && document.getElementById('lysTrin')?.hidden === false, null, 30000);
  await page.waitForTimeout(1000); // (turen ville starte i det næste billede)
  const tur = await O(() => [...document.querySelectorAll('.fl-tekst')].some((e) => e.offsetParent));
  await gå('opdagelser:bohr:om');
  await vedOpslag('bohr', 'om');
  await page.click('#opdBog .bo-knap');
  const toner = await vent(page, () => location.hash === '#kvante' && /Atomets toner/.test(document.querySelector('#kvante .topbar, #kvante header')?.textContent ?? document.getElementById('kvante').textContent), null, 30000);
  tjek('"Se hoppet i 3D" går lige til Elektronens trin uden at starte turen i Lys og farver, og "Hvorfor er der trin?" åbner Atomets toner', Boolean(trin) && !tur && Boolean(toner), JSON.stringify({ trin: Boolean(trin), tur, toner: Boolean(toner) }));
  await gå('opdagelser:einstein:tiden');
  await vedOpslag('einstein', 'tiden');
  await O(() => { while (atomlabTest.opdagelser.vist().opslag !== 'om' && atomlabTest.opdagelser.bladr(1)); });
  await vedOpslag('einstein', 'om');
  await O(() => document.querySelector('#opdBog [data-gaa="opdagelser:bohr:vennen"]').click());
  const ven = await vedOpslag('bohr', 'vennen');
  await page.click('#opdBog [data-aar="valg"]');
  await page.click('#opdBog .bv-spørg');
  await page.click('.hvorfor-kort .hk-link');
  const hosEinstein = await vedOpslag('einstein', 'forside');
  await gå('system:107');
  const bh = await vent(page, () => location.hash === '#system' && document.querySelector('#sysTal [data-gaa="opdagelser:bohr"]'), null, 30000);
  await O(() => document.querySelector('#sysTal [data-gaa="opdagelser:bohr"]').click());
  const fraBh = await vedOpslag('bohr', 'forside');
  tjek('Einsteins bog fører til "Vennen, der sagde nej" og tilbage igen, og bohrium fører til Bohrs bog', Boolean(ven) && Boolean(hosEinstein) && Boolean(bh) && Boolean(fraBh), JSON.stringify([ven, hosEinstein, bh, fraBh].map(Boolean)));
  await ctx.close();
}
// "Om Bohr" på telefonen: intet går ud til siden, knapperne er mindst 44 px, og siden kan rulles til "Tilbage til hylden"
await Promise.all([[844, 390], [360, 640]].map(async ([width, height]) => {
  const { page, ctx } = await nySide({ viewport: { width, height }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }, '#opdagelser');
  await vent(page, påHylden, null, 15000);
  await page.evaluate(() => atomlabTest.opdagelser.åbn('bohr'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await page.evaluate(() => { while (atomlabTest.opdagelser.vist().opslag !== 'om' && atomlabTest.opdagelser.bladr(1)); for (const d of document.querySelectorAll('#opdBog details.bo-lag')) d.open = true; });
  await toBilleder(page);
  const s = await page.evaluate(() => {
    const f = document.querySelector('#opdBog .bog-ramme'), r = f.getBoundingClientRect();
    const små = [...f.querySelectorAll('.bo-knap, .bo-ekstra, .hvorfor')].filter((k) => k.getBoundingClientRect().height < 43.5).map((k) => k.textContent);
    f.scrollTop = f.scrollHeight;
    const hyl = [...f.querySelectorAll('button')].at(-1), q = hyl.getBoundingClientRect();
    return { bred: f.scrollWidth - f.clientWidth, små, sidste: hyl.textContent, ses: q.bottom <= r.bottom + 1 && q.top >= r.top };
  });
  tjek(`"Om Bohr" på ${width}×${height}: intet går ud til siden, knapperne er mindst 44 px, og siden ruller helt ned til "Tilbage til hylden"`, s.bred <= 1 && !s.små.length && /Tilbage til hylden/.test(s.sidste) && s.ses, JSON.stringify(s));
  await ctx.close();
}));
// Bohrs tur med ROLIG på en telefon på langs: "Næste ›" viser alle tre trin uden bevægelse, og båndene og stregernes navne er i billedet
{
  const { page, ctx } = await nySide({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }, '&forloeb=det-umulige-atom#opdagelser');
  const T = () => page.evaluate(() => ({ ...atomlabTest.opdagelser.scene().tilstand(), l: atomlabTest.opdagelser.scene().lærred() }));
  await vent(page, () => atomlabTest.opdagelser?.scene?.()?.tilstand().trin === 'fald', null, 20000);
  await ståStille(page);
  const før = await T();
  await page.waitForTimeout(400);
  const stille = await T();
  await page.click('.forløb-linje .fl-næste');
  const så1 = await vent(page, () => atomlabTest.opdagelser.forløb.fase() === 'så', null, 20000);
  const faldet = await T();
  await page.click('.forløb-linje .fl-næste');
  await vent(page, () => atomlabTest.opdagelser.scene()?.tilstand().trin === 'roer');
  await page.click('.forløb-linje .fl-næste');
  const så2 = await vent(page, () => atomlabTest.opdagelser.forløb.fase() === 'så', null, 20000);
  await ståStille(page);
  const r = await T();
  // Trin 3: "Næste ›" lægger den rigtige regel, og linjen, kortene og båndene er helt fremme
  await page.click('.forløb-linje .fl-næste');
  await vent(page, () => atomlabTest.opdagelser.scene()?.tilstand().trin === 'regel');
  await ståStille(page);
  const plads = () => page.evaluate(() => { const l = document.querySelector('.forløb-linje'), b = document.querySelector('#opdBog .bog-ark, #opdBog'), k = [...document.querySelectorAll('#opdBog .bo-kort')].map((x) => x.getBoundingClientRect()); return { rul: l.scrollHeight - l.clientHeight, kort: k.every((x) => x.height >= 44 && x.bottom <= innerHeight && x.left >= 0), bog: b.scrollHeight - b.clientHeight }; });
  const gætPlads = await plads();
  await page.click('.forløb-linje .fl-næste');
  const så3 = await vent(page, () => atomlabTest.opdagelser.forløb.fase() === 'så', null, 20000);
  await ståStille(page);
  const q = { ...(await T()), plads: await plads() };
  tjek('Bohrs tur med ROLIG (844×390), trin 3: "Næste ›" viser den tredje regel uden bevægelse, de tre kort (mindst 44 px) og begge bånd er i billedet, og linjen ruller ikke',
    så3 && q.regel.n === 4 && !q.kører && q.bånd.y2 + q.bånd.h + 20 <= q.l.h && q.bånd.y - 20 >= 0 && q.bånd.b >= 150 && gætPlads.kort && q.plads.kort && gætPlads.rul <= 1 && q.plads.rul <= 1, JSON.stringify({ gætPlads, q }));
  const inde = (b, l) => b.x >= 0 && b.x + b.b <= l.w && b.y - 20 >= 0 && b.b >= 150;
  tjek('Bohrs tur med ROLIG (844×390): elektronen står stille, "Næste ›" viser faldet uden bølger og glimt og bagefter de fire streger, og båndene er inde i billedet og mindst 150 px brede',
    før.elektron.join() === stille.elektron.join() && !stille.kører && så1 && faldet.faldet && faldet.bølger === 0 && faldet.omgange > 3 && så2 && r.streger === 4 && inde(før.bånd, før.l) && inde(r.bånd, r.l) && r.bånd.y2 + r.bånd.h + 22 <= r.l.h, JSON.stringify({ før, stille: stille.kører, faldet, r }));
  await ctx.close();
}
// Ørsteds tur (Ø2): den løse ende trækkes med musen, kasserne stryges, og laboratoriet kan det samme
{
  const { page, ctx } = await nySide({ viewport: { width: 1024, height: 768 } }, '&forloebstart#opdagelser');
  const O = (f, a) => page.evaluate(f, a);
  const T = () => O(() => ({ ...atomlabTest.opdagelser.scene().tilstand(), l: atomlabTest.opdagelser.scene().lærred(), fase: atomlabTest.opdagelser.forløb.fase() }));
  const spol = (s) => O((s) => { atomlabTest.opdagelser.scene().spol(s); return atomlabTest.opdagelser.scene().tilstand(); }, s);
  const træk = async (fra, til) => { const { l } = await T(); await page.mouse.move(l.x + fra[0], l.y + fra[1]); await page.mouse.down(); await page.mouse.move(l.x + til[0], l.y + til[1], { steps: 5 }); await page.mouse.up(); };
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('oersted'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await page.click('#opdBog .bog-begynd');
  const startet = await vent(page, () => atomlabTest.opdagelser.forløb.kører() === 'den-urolige-naal' && atomlabTest.opdagelser.scene()?.tilstand().trin === 'kreds');
  await page.waitForTimeout(500); // linjen under scenen er på plads
  const a = await T();
  await træk(a.ende, [a.ende[0] + 15, a.ende[1] - 5]); // for kort: et vink, og ingen strøm
  const kort = { ...(await spol(2)), linje: await O(() => document.querySelector('.forløb-linje')?.textContent) };
  await træk(a.ende, a.plus);
  const lukket = await T();
  const så1 = await vent(page, () => atomlabTest.opdagelser.forløb.fase() === 'så', null, 20000);
  const ro1 = await spol(6);
  tjek('Ørsteds tur: "Begynd" starter "Midt i timen", et for kort træk giver et vink og ingen strøm, og når enden ligger på batteriet, drejer nålen en smule mod vest',
    startet && !a.lukket && a.grader === 0 && !kort.lukket && kort.grader === 0 && /lyseblå ring på batteriet/.test(kort.linje) && lukket.lukket && så1 && ro1.grader < -3 && ro1.grader > -4, JSON.stringify({ a, kort, ro1 }));
  await page.click('.forløb-linje .fl-næste');
  await vent(page, () => atomlabTest.opdagelser.scene()?.tilstand().trin === 'kasser');
  await page.waitForTimeout(400);
  const k = await T();
  await træk(k.kasser[0], k.kasser[18]); // ned ad den ene række
  const ti = { ...(await spol(8)), fase: await O(() => atomlabTest.opdagelser.forløb.fase()) };
  const k2 = await T();
  await træk(k2.kasser[1], k2.kasser[19]);
  const tyve = await spol(8);
  const så2 = await vent(page, () => atomlabTest.opdagelser.forløb.fase() === 'så', null, 20000);
  tjek('Ørsteds tur: et strøg ned ad den ene række fylder ti kasser (nålen 27° mod vest, tråden orange), og den anden række giver tyve, 45° mod vest og en hvidgul tråd',
    k.antal === 0 && k.lukket && k.T === 293 && ti.antal === 10 && ti.fase === 'gør' && Math.abs(ti.grader + 26.8) < 1 && Math.abs(ti.T - 1308) < 10 && tyve.antal === 20 && Math.abs(tyve.grader + 45.3) < 1 && Math.abs(tyve.T - 1850) < 10 && så2, JSON.stringify({ ti, tyve }));
  // Trin 3 (Ø3): et for kort træk lægger tingen tilbage, to ting oven på hinanden er nok, og nålen rører sig ikke
  await page.click('.forløb-linje .fl-næste');
  await vent(page, () => atomlabTest.opdagelser.scene()?.tilstand().trin === 'imellem');
  await spol(2);
  const i0 = { ...(await T()), gæt: await O(() => document.querySelectorAll('.forløb-linje .fl-gæt').length) };
  await page.click('.forløb-linje .fl-gæt >> nth=0');
  await page.waitForTimeout(400);
  // Tegningen kan vokse, når gættet er væk, så målet læses, efter fingeren har fat
  const flytTing = async (id, til) => {
    const a = await T(), t = a.ting.find((x) => x.id === id);
    await page.mouse.move(a.l.x + t.x, a.l.y + t.y);
    await page.mouse.down();
    await page.mouse.move(a.l.x + t.x - 12, a.l.y + t.y, { steps: 2 });
    const [x, y] = til(await T());
    await page.mouse.move(a.l.x + x, a.l.y + y, { steps: 6 });
    await page.mouse.up();
    return spol(2);
  };
  const forKort = { ...(await flytTing('glas', (t) => [t.kompas[0] + t.R * 1.4, t.kompas[1]])), linje: await O(() => document.querySelector('.forløb-linje').textContent) };
  const en = await flytTing('glas', (t) => t.kompas);
  const enFase = await O(() => atomlabTest.opdagelser.forløb.fase());
  const to = await flytTing('metal', (t) => t.kompas);
  const så3 = await vent(page, () => atomlabTest.opdagelser.forløb.fase() === 'så', null, 20000);
  const svar3 = await O(() => document.querySelector('.forløb-linje').textContent);
  tjek('Ørsteds tur: tingene ligger på hylden med gættet fremme, en ting ved siden af går tilbage med et vink, og med glas og metal oven på hinanden står nålen stadig på 45° mod vest',
    i0.gæt === 3 && i0.på.length === 0 && Math.abs(i0.grader + 45.3) < 0.1 && i0.ting.length === 5 && i0.ting.every((x) => x.felt.every((m) => m >= 44)) && forKort.på.length === 0 && /mellem tråden og nålen/.test(forKort.linje)
    && en.på.join() === 'glas' && enFase === 'gør' && to.på.join() === 'glas,metal' && [en, to].every((x) => Math.abs(x.grader + 45.3) < 0.1) && så3 && /Dit gæt: Ja, metallet\..*blev stående skævt/.test(svar3), JSON.stringify({ i0, forKort, en: en.på, to: to.på, enFase, svar3 }));
  // Trin 4 (Ø3): lige ned hjælper ikke, men ud forbi kanten falder tråden ned, og sluppet glider den ind under nålen
  await page.click('.forløb-linje .fl-næste');
  await vent(page, () => atomlabTest.opdagelser.scene()?.tilstand().trin === 'under');
  await spol(2);
  const u0 = await T();
  const flytTråd = async (til) => {
    const a = await T();
    await page.mouse.move(a.l.x + a.greb[0], a.l.y + a.greb[1]);
    await page.mouse.down();
    await page.mouse.move(a.l.x + a.greb[0] + 5, a.l.y + a.greb[1], { steps: 2 });
    await page.waitForTimeout(300);
    const [x, y] = til(await T());
    await page.mouse.move(a.l.x + x, a.l.y + y, { steps: 6 });
    const ude = await spol(3);
    await page.mouse.up();
    return { ude, inde: await spol(8) };
  };
  const nedad = { ...(await flytTråd((t) => [t.greb[0], t.greb[1] + 30])), linje: await O(() => document.querySelector('.forløb-linje').textContent) };
  const ud = await flytTråd((t) => [t.kompas[0] + t.R * 1.2, t.greb[1]]);
  const så4 = await vent(page, () => atomlabTest.opdagelser.forløb.fase() === 'så', null, 20000);
  tjek('Ørsteds tur: tråden trukket lige ned giver et vink og bliver over nålen, ud forbi kanten falder den ned (nålen næsten mod nord), og sluppet glider den ind under, og nålen svinger til 45° mod øst',
    !u0.under && Math.abs(u0.grader + 45.3) < 0.1 && !nedad.inde.under && Math.abs(nedad.inde.grader + 45.3) < 1 && /forbi kompassets kant/.test(nedad.linje) && ud.ude.under && Math.abs(ud.ude.grader) < 12 && ud.inde.under && ud.inde.side === 0 && Math.abs(ud.inde.grader - 45.3) < 1 && så4, JSON.stringify({ u0: u0.grader, nedad, ud }));
  await page.click('.forløb-linje .fl-næste');
  const slut = await læsSlutKort(page, 'opdagelser');
  tjek('Ørsteds tur: "Det så du" samler op uden ringen, siger, at bogen har tre sider mere, og kan læses uden at rulle', /Fem ting kunne ikke stoppe kraften/.test(JSON.stringify(slut)) && /telegrafer/.test(JSON.stringify(slut)) && /Bogen har 3 sider mere/.test(JSON.stringify(slut)) && !/på vej/.test(JSON.stringify(slut)) && !/"rulles":true/.test(JSON.stringify(slut)), JSON.stringify(slut));
  await page.click('.færdig-kort button >> text=Leg med tråden og nålen');
  const iLab = await vent(page, () => !atomlabTest.opdagelser.forløb.kører() && atomlabTest.opdagelser.scene()?.tilstand().lab, null, 15000);
  await page.waitForTimeout(300);
  await page.click('#opdBog .ts-knapper >> text=Fyld alle');
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().antal === 20, null, 15000);
  const L = await T();
  await page.mouse.click(L.l.x + L.kasser[7][0], L.l.y + L.kasser[7][1]); // et tryk på en fyldt kasse tømmer den
  const nitten = { ...(await T()), linje: await O(() => document.querySelector('#opdBog .hs-linje').textContent) };
  const L2 = await T();
  await træk(L2.plus, [L2.plus[0] - 90, L2.plus[1] - 40]);
  const løs = { ...(await spol(8)), linje: await O(() => document.querySelector('#opdBog .hs-linje').textContent), kontakt: await O(() => document.querySelector('#opdBog .nw-tyngde').getAttribute('aria-checked')) };
  tjek('Ørsteds laboratorium: "Fyld alle" giver tyve, et tryk på en kasse tømmer den (43-44° med nitten), og trækkes tråden af batteriet, slukker den, nålen går tilbage til nord, og kontakten følger med',
    iLab && L.antal === 20 && nitten.antal === 19 && /19 af 20 kasser: .* 44° mod vest/.test(nitten.linje) && !løs.lukket && Math.abs(løs.grader) < 1 && løs.T === 293 && /Tråden er løs/.test(løs.linje) && løs.kontakt === 'false', JSON.stringify({ nitten, løs }));
  // Ø3b: trådens fire pladser med knapperne (tråden er løs endnu, så den sættes på igen)
  const knap = (navn) => page.click(`#opdBog .bog-scene button >> text="${navn}"`);
  const lin = () => O(() => document.querySelector('#opdBog .hs-linje').textContent);
  await knap('Tråden på batteriet');
  await knap('Fyld alle');
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().antal === 20 && !atomlabTest.opdagelser.scene().tilstand().auto, null, 15000);
  const pl = {};
  for (const [id, navn] of [['tvaers', 'På tværs'], ['under', 'Under'], ['siden', 'Til siden'], ['over', 'Over']]) { await knap(navn); pl[id] = { ...(await spol(12)), linje: await lin() }; }
  tjek('Ørsteds laboratorium, "Tråden": på tværs peger nålen mod nord, selv om tråden gløder, under nålen 45° mod øst, til siden 22° mod vest, og over den 45° mod vest igen',
    Object.values(pl).every((x) => x.stille && x.antal === 20 && x.T > 1800) && pl.tvaers.drejet === 90 && Math.abs(pl.tvaers.grader) < 0.5 && /på tværs af nålen, med minus mod øst/.test(pl.tvaers.linje) && pl.under.under && Math.abs(pl.under.grader - 45.3) < 0.5 && !pl.siden.under && Math.abs(pl.siden.grader + 21.5) < 0.5 && Math.abs(pl.over.grader + 45.3) < 0.5 && pl.over.drejet === 0,
    JSON.stringify(Object.entries(pl).map(([k, x]) => [k, x.grader, x.drejet, x.under, x.side, x.stille, x.linje])));
  await knap('Ting imellem');
  await spol(3);
  const sten = { ...(await flytTing('sten', (t) => t.kompas)), linje: await lin() };
  const jern = { ...(await flytTing('jern', (t) => t.kompas)), linje: await lin(), til: await O(() => document.querySelector('#opdBog .nw-tyngde').getAttribute('aria-checked')) };
  const jernRo = await spol(16);
  await knap('Tag alt væk');
  const ryddet = { ...(await spol(12)), linje: await lin() };
  tjek('Ørsteds laboratorium, "Ting imellem": med sten står nålen på 45° mod vest, med jern bliver den urolig og ender et andet sted, og når alt er væk, er den tilbage på 45°',
    sten.på.join() === 'sten' && sten.ting.length === 6 && Math.abs(sten.grader + 45.3) < 0.1 && /stadig 45° mod vest/.test(sten.linje) && jern.på.join() === 'sten,jern' && !jern.iRo && jern.til === 'true' && /bliver urolig/.test(jern.linje) && jernRo.iRo && Math.abs(jernRo.grader + 45) > 20 && Math.abs(jernRo.grader) > 20 && !ryddet.på.length && Math.abs(ryddet.grader + 45.3) < 0.5 && /Prøv også jern/.test(ryddet.linje),
    JSON.stringify({ sten: [sten.grader, sten.linje], jern: [jern.grader, jern.iRo, jern.linje], jernRo: jernRo.grader, ryddet: ryddet.grader }));
  await knap('Andre nåle');
  const drej = async () => { const a = await T(); await træk([a.kompas[0], a.kompas[1] - a.R * 0.6], [a.kompas[0] + a.R * 0.6, a.kompas[1]]); }; // en kvart omgang med uret
  const nå = {};
  for (const [id, navn] of [['messing', 'Messing'], ['glas', 'Glas'], ['magnet', 'Magnet']]) {
    await knap(navn);
    const lagt = await spol(8);
    await drej();
    nå[id] = { lagt: lagt.grader, drejet: (await spol(10)).grader, linje: await lin() };
  }
  await knap('Strøm');
  const uden = await spol(12);
  tjek('Ørsteds laboratorium, "Andre nåle": nåle af messing og glas bliver liggende, også når man drejer dem, men magnetnålen svinger tilbage til 45° mod vest og til nord uden strøm',
    ['messing', 'glas'].every((id) => Math.abs(nå[id].lagt - 50) < 0.1 && Math.abs(nå[id].drejet - 140) < 2 && /ikke magnetisk/.test(nå[id].linje)) && Math.abs(nå.magnet.lagt + 45.3) < 0.5 && Math.abs(nå.magnet.drejet + 45.3) < 0.5 && !uden.lukket && Math.abs(uden.grader) < 0.5, JSON.stringify({ nå, uden: uden.grader }));
  await ctx.close();
}
// Ørsteds gåde "Fire svar" (Ø4): fra "Det så du" til forordet, billedet drejer i én bevægelse fra "set oppefra" til "set langs tråden",
// nålene drejes med tryk, træk og piletaster, to former passer ikke, og ringen lukker sig, løber og kan drejes med fingeren
{
  const { page, ctx } = await nySide({ viewport: { width: 1024, height: 768 } }, '&forloeb=den-urolige-naal#opdagelser');
  await vent(page, () => atomlabTest.opdagelser?.scene?.()?.tilstand?.().trin === 'kreds', null, 20000);
  await page.evaluate(() => atomlabTest.opdagelser.forløb.tilSlutNu());
  await læsSlutKort(page, 'opdagelser');
  await page.click('.færdig-kort button >> text=Bladr videre: Side 3, Fire svar'); // klodsen skriver selv vejen til næste side (stilguiden B21)
  const iGåden = await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'gaaden' && atomlabTest.opdagelser.scene()?.tilstand().forord, null, 15000);
  const g = () => page.evaluate(() => atomlabTest.opdagelser.scene().tilstand());
  const spol = (s) => page.evaluate((x) => { atomlabTest.opdagelser.scene().spol(x); return atomlabTest.opdagelser.scene().tilstand(); }, s);
  await page.click('#opdBog .ag-forord-knap');
  const drejning = await page.evaluate(() => { const s = atomlabTest.opdagelser.scene(), h = [s.tilstand().højde]; for (let i = 0; i < 56; i++) { s.spol(0.1); h.push(s.tilstand().højde); } return h; });
  const langs = await g();
  tjek('Ørsteds gåde: vejen fra "Det så du" åbner forordet, og billedet drejer i én bevægelse fra "set oppefra" (90°) til "set langs tråden" (0°) uden at hoppe, og så er de fire nåle klar',
    iGåden && drejning[0] === 90 && drejning.at(-1) === 0 && drejning.every((x, i) => !i || (x <= drejning[i - 1] && drejning[i - 1] - x < 6)) && langs.klar && langs.antal === 0 && await page.locator('#opdBog .oeg-sted:visible').count() === 4, JSON.stringify(drejning.map(Math.round)));
  // Under: ét tryk (op) er forkert og bliver stående, og tre tryk mere er mod vest. Over: et træk mod højre. Øst og vest: tastaturet
  const under = page.locator('#opdBog .oeg-sted[data-id="under"]');
  await under.click();
  const forkert = await spol(0.8), senere = await spol(1);
  for (let i = 0; i < 3; i++) await under.click();
  const rigtig = await spol(0.8);
  const o = langs.sted.over, c = await page.locator('#opdBog .oeg-kort canvas').boundingBox();
  await page.mouse.move(c.x + o.x, c.y + o.y);
  await page.mouse.down();
  await page.mouse.move(c.x + o.x + 30, c.y + o.y + 4, { steps: 3 });
  await page.mouse.up();
  const trukket = await spol(0.8);
  await page.focus('#opdBog .oeg-sted[data-id="øst"]');
  await page.keyboard.press('ArrowDown');
  await page.focus('#opdBog .oeg-sted[data-id="vest"]');
  await page.keyboard.press('ArrowRight'); // drejer nålen og bladrer ikke
  const piletast = await g();
  await page.keyboard.press('ArrowUp');
  const fire = await spol(0.8);
  tjek('Ørsteds gåde: et tryk drejer nålen, en forkert ryster, bliver stående og får et vink, tre tryk mere er rigtigt, og et træk og piletasterne drejer også nålen (og bladrer ikke)',
    forkert.nåle.under.vej === 'op' && !forkert.nåle.under.rigtig && forkert.nåle.under.ryster && /under tråden\. Den går mod vest/.test(forkert.linje) && senere.nåle.under.vej === 'op' && !senere.nåle.under.ryster && rigtig.nåle.under.vej === 'venstre' && rigtig.antal === 1 && /1\saf\s4/.test(rigtig.linje)
    && trukket.nåle.over.vej === 'højre' && trukket.antal === 2 && piletast.nåle.vest.vej === 'højre' && await page.evaluate(() => atomlabTest.opdagelser.vist().opslag) === 'gaaden' && fire.antal === 4 && fire.del === 1, JSON.stringify({ forkert, senere, rigtig, trukket, piletast, fire }));
  const former = await spol(1.5);
  const førRing = await page.evaluate(() => document.querySelector('#opdBog .bog-scene').textContent);
  await page.click('#opdBog .oeg-form[data-form="ind"]');
  const ind = await spol(1);
  await page.click('#opdBog .oeg-form[data-form="samme"]');
  const samme = await spol(1);
  await page.focus('#opdBog .oeg-form[data-form="rundt"]');
  await page.keyboard.press('Enter');
  const [halv, hel] = await page.evaluate(() => { const s = atomlabTest.opdagelser.scene(); s.spol(1); const a = s.tilstand(); s.spol(1.2); return [a, s.tilstand()]; });
  const slut = await page.evaluate(() => ({ gemt: localStorage.getItem('atomlabOpdagelserGaader') ?? '', ved: document.querySelector('#opdBog .oeg-ved')?.textContent ?? '', næste: document.querySelector('#opdBog > .bog-ramme:not(.bog-blad) .bog-næste-knap')?.offsetWidth > 0, videre: document.querySelector('#opdBog .tg-videre')?.textContent }));
  tjek('Ørsteds gåde: "Lige ind" passer til ingen og "Den samme vej" til én, "Rundt om tråden" lukker sig først, når linjen er hele vejen rundt, og så er gåden løst, og kernesætningen kommer frem (og ikke før)',
    former.del === 2 && /Ingen af dem passer/.test(ind.linje) && !ind.løst && /Kun nålen over tråden/.test(samme.linje) && !samme.løst && !halv.lukket && hel.lukket && hel.del === 3 && hel.løst && /Kraften går i ring om tråden/.test(hel.linje) && /oersted/.test(slut.gemt) && /kraften går i ring om tråden/.test(slut.ved) && !/i ring/.test(førRing) && !slut.næste && slut.videre === 'Se det i bogen fra 1820 ›', JSON.stringify({ former, ind, samme, halv, hel, slut }));
  const svunget = await spol(6);
  await page.mouse.move(c.x + c.width * 0.6, c.y + c.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(c.x + c.width * 0.6 - 80, c.y + c.height * 0.5 + 40, { steps: 4 });
  await page.mouse.up();
  const drejet = await spol(1);
  await page.click('#opdBog .oeg-oppefra');
  const oppe = await spol(4);
  await page.click('#opdBog .tg-igen');
  const igen = await g();
  tjek('Ørsteds gåde: bagefter drejer billedet, så ringene langs tråden kan ses, man kan selv dreje det med musen og se det oppefra, ringene løber, og "Prøv igen" begynder forfra uden forordet',
    svunget.drej > 40 && svunget.højde > 15 && svunget.kører && drejet.drej > svunget.drej + 10 && drejet.højde > svunget.højde + 8 && Math.round(oppe.højde) === 90 && Math.abs(oppe.drej) < 1 && igen.del === 1 && igen.antal === 0 && !igen.forord && igen.klar && /løst den før/.test(igen.linje), JSON.stringify({ svunget, drejet, oppe, igen }));
  // Fra gåden til de fire sider (Ø5): intet er hentet før, fanerne og et tryk på siden, og linket til ringen i 3D
  const sidefiler = () => page.evaluate(() => performance.getEntriesByType('resource').filter((x) => /oersted-s\d/.test(x.name)).length);
  const førBog = await sidefiler();
  await page.evaluate(() => { const s = atomlabTest.opdagelser.scene(); for (const [id, vej] of [['under', 'venstre'], ['over', 'højre'], ['øst', 'ned'], ['vest', 'op']]) s.drejNål(id, vej); s.spol(3); s.vælgForm('rundt'); s.spol(3); });
  await page.click('#opdBog .tg-videre');
  const sideKlar = await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'bogen' && atomlabTest.opdagelser.scene()?.hentet?.() && !document.querySelector('#opdBog .bog-blad'), null, 15000);
  const faner = await page.evaluate(() => [...document.querySelectorAll('#opdBog .bs-fane')].map((f) => f.textContent).join('|'));
  await page.click('#opdBog .bs-fane >> nth=3');
  await vent(page, () => atomlabTest.opdagelser.scene().side() === 's4' && atomlabTest.opdagelser.scene().hentet(), null, 15000);
  await page.click('#opdBog .bs-glød[data-sted="ringen"] >> nth=0');
  const ringSted = await page.evaluate(() => ({ latin: document.querySelector('#opdBog .bs-forklaring .bs-latin').textContent, dansk: document.querySelector('#opdBog .bs-forklaring .bs-dansk').textContent, rækker: document.querySelectorAll('#opdBog .bs-række').length }));
  await page.click('#opdBog .bs-forklaring [data-gaa="strom:felt"]');
  const hosStrøm = await vent(page, () => location.hash === '#strom', null, 15000);
  tjek('Ørsteds gåde fører til de fire sider, som først hentes dér, et tryk på siden viser "Rundt i ring" på latin og dansk, og "Se ringen i 3D" åbner Strøm og magneter',
    førBog === 0 && sideKlar && faner === 'Midt i timen|Glas, træ og sten|Reglen|Ringen' && /gyros peragere/.test(ringSted.latin) && /rundt i ring/.test(ringSted.dansk) && ringSted.rækker > 8 && hosStrøm, JSON.stringify({ førBog, sideKlar, faner, ringSted, hosStrøm }));
  await ctx.close();
}
// "Om Ørsted" (Ø6): fra den sidste side, Gør det selv til de små nåle (uden at turen "Nålen og spolen" starter, selvom delene
// ellers starter dem selv: ?forloebstart), og linkene tilbage fra kortet i Strøm og magneter og fra aluminium
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '#opdagelser', '&forloebstart');
  const O = (f, a) => page.evaluate(f, a);
  const iBogen = () => vent(page, () => location.hash === '#opdagelser' && atomlabTest.opdagelser?.vist()?.bog === 'oersted', null, 15000);
  await vent(page, () => window.atomlabTest?.opdagelser?.åbn, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('oersted'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await O(() => { while (atomlabTest.opdagelser.vist().opslag !== 'bogen' && atomlabTest.opdagelser.bladr(1)); });
  await vent(page, () => atomlabTest.opdagelser.scene()?.visSide);
  await O(() => atomlabTest.opdagelser.scene().visSide(3));
  await vent(page, () => atomlabTest.opdagelser.scene().hentet(), null, 15000);
  const sidst = await O(() => document.querySelector('#opdBog > .bog-ramme:not(.bog-blad) .bs-sidst')?.textContent);
  await page.click('#opdBog > .bog-ramme:not(.bog-blad) .bs-sidste-side .bog-næste-knap');
  const om = await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'om' && !document.querySelector('#opdBog .bog-blad') && document.querySelector('#opdBog .bo-knap[data-gaa="strom:felt"]'));
  await page.click('#opdBog .bo-hvorfor .hvorfor >> nth=0');
  const svar = await vent(page, () => /Hansteen/.test(document.querySelector('.hvorfor-kort')?.textContent ?? ''));
  await page.keyboard.press('Escape');
  tjek('Ørsteds bog slutter med "Men var det et tilfælde?" og "Om Ørsted", og det første spørgsmål svarer på det', sidst === 'Men var det et tilfælde?' && Boolean(om) && svar, JSON.stringify({ sidst, om: Boolean(om), svar }));
  await page.click('#opdBog .bo-knap');
  const iStrøm = await vent(page, () => location.hash === '#strom' && atomlabTest.strom?.tilstand?.().felt && atomlabTest.strom.tilstand().tændt, null, 30000);
  await page.waitForTimeout(1200); // (turen ville starte i det næste billede)
  const tur = await O(() => [...document.querySelectorAll('.fl-tekst')].some((e) => e.offsetParent));
  await O(() => document.querySelector('[data-strom-kort="orsted"]').click());
  await vent(page, () => document.querySelector('.hk-link'));
  await page.click('.hk-link');
  const fraKort = await iBogen();
  await O(() => { const b = document.createElement('button'); b.dataset.gaa = 'system:13'; document.body.append(b); b.click(); b.remove(); });
  const vedAl = await vent(page, () => location.hash === '#system' && document.querySelector('#sysTal [data-gaa="opdagelser:oersted"]'), null, 30000);
  await O(() => document.querySelector('#sysTal [data-gaa="opdagelser:oersted"]').click());
  const fraAl = await iBogen();
  tjek('"Se ringen, Ørsted aldrig så" tænder strømmen og de små nåle uden at starte turen, og kortet "Hvordan ved vi det?" og aluminium fører tilbage til Ørsteds bog',
    iStrøm && !tur && fraKort && Boolean(vedAl) && fraAl, JSON.stringify({ iStrøm, tur, fraKort, vedAl: Boolean(vedAl), fraAl }));
  await ctx.close();
}
// Gåden på telefonen med "reducer bevægelse": alt i del 1 og 2 kan ses uden at rulle, nålen og ringen er på plads med det samme
for (const [width, height] of [[844, 390], [360, 640]]) {
  const { page, ctx } = await nySide({ viewport: { width, height }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }, '#opdagelser');
  await vent(page, påHylden, null, 15000);
  await page.evaluate(() => atomlabTest.opdagelser.åbn('oersted'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await page.evaluate(() => { while (atomlabTest.opdagelser.vist().opslag !== 'gaaden' && atomlabTest.opdagelser.bladr(1)); });
  await vent(page, () => atomlabTest.opdagelser.scene()?.visGåden && !document.querySelector('#opdBog .bog-blad'));
  await page.tap('#opdBog .ag-forord-knap');
  const oppe = await page.evaluate(() => { const s = atomlabTest.opdagelser.scene(); s.spol(1); const h = s.tilstand().højde; s.spol(3); return [h, s.tilstand().højde]; });
  const plads = () => page.evaluate(() => {
    const ramme = document.querySelector('#opdBog > .bog-ramme:not(.bog-blad)').getBoundingClientRect(), side = document.querySelector('#opdBog .tg-side'), felt = document.querySelector('#opdBog .bog-scene');
    const k = [...document.querySelectorAll('#opdBog .oeg :is(button, .tg-linje)')].filter((e) => e.offsetWidth);
    return { antal: k.length, ude: k.filter((e) => { const r = e.getBoundingClientRect(); return r.left < ramme.left || r.right > ramme.right + 0.5 || r.top < ramme.top || r.bottom > ramme.bottom + 0.5 || (e.tagName === 'BUTTON' && r.height < 43.5); }).map((e) => e.textContent || e.dataset.id), ruller: Math.max(side.scrollHeight - side.clientHeight, felt.scrollHeight - felt.clientHeight), bred: document.documentElement.scrollWidth > innerWidth + 1 };
  });
  const del1 = await plads();
  await page.tap('#opdBog .oeg-sted[data-id="vest"]');
  const tryk = await page.evaluate(() => { const s = atomlabTest.opdagelser.scene(); s.spol(0.8); const a = s.tilstand(); for (const [id, vej] of [['under', 'venstre'], ['over', 'højre'], ['øst', 'ned']]) s.drejNål(id, vej); s.spol(2); return a; });
  const del2 = await plads();
  await page.tap('#opdBog .oeg-form[data-form="rundt"]');
  const ring = await page.evaluate(() => { const s = atomlabTest.opdagelser.scene(); s.spol(3); return s.tilstand(); });
  const stille = await vent(page, () => !atomlabTest.opdagelser.scene().tilstand().kører, null, 8000);
  tjek(`Ørsteds gåde på ${width}×${height} med "reducer bevægelse": de fire kort, de fire nåle og de tre former kan ses uden at rulle og er mindst 44 px høje, billedet skifter uden at dreje, og ringen er der med det samme og står stille`,
    oppe.join() === '90,0' && del1.antal === 10 && del2.antal === 5 && [del1, del2].every((x) => !x.ude.length && x.ruller <= 1 && !x.bred) && tryk.nåle.vest.rigtig && ring.lukket && ring.drej === 0 && ring.højde === 0 && stille, JSON.stringify({ oppe, del1, del2, tryk: tryk.nåle, ring, stille }));
  await ctx.close();
}
// Med "reducer bevægelse" på telefon på langs: "Næste ›" lukker kredsen og fylder kasserne i fire trin, og alt er på plads med det samme
{
  const { page, ctx } = await nySide({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }, '&forloeb=den-urolige-naal#opdagelser');
  await vent(page, () => atomlabTest.opdagelser?.scene?.()?.tilstand?.().trin === 'kreds', null, 20000);
  const mål = [];
  for (const trin of ['kreds', 'kasser', 'imellem', 'under']) {
    await vent(page, (t) => atomlabTest.opdagelser.forløb.trin() === t, trin);
    if (trin === 'kasser') await page.evaluate(() => { window.antal = []; window.holdØje = setInterval(() => { const n = atomlabTest.opdagelser.scene().tilstand().antal; if (window.antal.at(-1) !== n) window.antal.push(n); }, 20); });
    await page.evaluate(() => atomlabTest.opdagelser.forløb.visMigNu());
    await vent(page, () => atomlabTest.opdagelser.forløb.fase() === 'så', null, 15000);
    mål.push(await page.evaluate(() => { const t = atomlabTest.opdagelser.scene().tilstand(), l = document.querySelector('.forløb-linje'), c = document.querySelector('#opdBog canvas').getBoundingClientRect(); return { grader: t.grader, på: t.på.join(), under: t.under, R: t.R, kører: t.kører, rulles: l.scrollHeight > l.clientHeight + 1, lærred: Math.round(Math.min(c.width, c.height)), inde: c.bottom <= innerHeight + 0.5, inden: t.kasser.every(([x, y, b, h]) => x - b / 2 >= 0 && x + b / 2 <= c.width && y - h / 2 >= 0 && y + h / 2 <= c.height) }; }));
    if (trin !== 'under') await page.click('.forløb-linje .fl-næste');
  }
  const trin = await page.evaluate(() => { clearInterval(window.holdØje); return window.antal; });
  tjek('Ørsteds tur på 844×390 med "reducer bevægelse": "Næste ›" lukker kredsen, fylder i fire trin (5, 10, 15 og 20), nålen står med det samme på 45° mod vest, også med tre ting imellem, og på 45° mod øst med tråden under, og linjen ruller ikke',
    trin.slice(0, 5).join() === '0,5,10,15,20' && mål[2].på === 'glas,metal,sten' && Math.abs(mål[2].grader + 45.3) < 0.1 && mål[3].under && Math.abs(mål[3].grader - 45.3) < 0.1 && Math.abs(mål[0].grader + 3.5) < 0.2 && Math.abs(mål[1].grader + 45.3) < 0.1 && mål.every((m) => !m.rulles && !m.kører && m.lærred >= 200 && m.R >= 60 && m.inde) && mål[1].inden, JSON.stringify({ trin, mål }));
  // Laboratoriets kapitler (Ø3b): alle knapper og linjen kan ses og trykkes på, på telefonen på langs og på den lille på højkant
  await page.evaluate(() => atomlabTest.opdagelser.forløb.tilSlutNu());
  await læsSlutKort(page, 'opdagelser'); // vejene står på kortets side 2
  await page.click('.færdig-kort button >> text=Leg med tråden og nålen');
  await vent(page, () => !atomlabTest.opdagelser.forløb.kører() && atomlabTest.opdagelser.scene()?.tilstand().lab, null, 15000);
  for (const [width, height] of [[844, 390], [360, 640]]) {
    await page.setViewportSize({ width, height });
    const p = [];
    for (const kap of ['traad', 'imellem', 'naale']) {
      await page.evaluate((k) => atomlabTest.opdagelser.scene().lab(k), kap);
      await page.evaluate(() => new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f))));
      p.push(await page.evaluate(() => {
        const ramme = document.querySelector('#opdBog .bog-ramme').getBoundingClientRect(), under = document.querySelector('#opdBog .hs-under'), c = document.querySelector('#opdBog .bog-scene canvas').getBoundingClientRect();
        const inde = (r) => r.left >= 0 && r.right <= innerWidth + 0.5 && r.top >= ramme.top - 0.5 && r.bottom <= ramme.bottom + 0.5;
        const k = [...under.querySelectorAll('button')].filter((b) => b.offsetWidth), l = under.querySelector('.hs-linje').getBoundingClientRect();
        const dækket = (r) => r.left < c.right - 1 && r.right > c.left + 1 && r.top < c.bottom - 1 && r.bottom > c.top + 1;
        return { antal: k.length, ude: k.filter((b) => { const r = b.getBoundingClientRect(); return !inde(r) || dækket(r) || r.height < 43.5; }).map((b) => b.textContent), linje: inde(l) && !dækket(l), R: atomlabTest.opdagelser.scene().tilstand().R };
      }));
    }
    tjek(`Ørsteds laboratorium på ${width}×${height}: alle knapper og linjen i de tre kapitler er inden for bogen og ikke dækket af tegningen, og kompasset er mindst 90 px bredt`, p.map((x) => x.antal).join() === '9,5,7' && p.every((x) => !x.ude.length && x.linje && x.R >= 45), JSON.stringify(p));
  }
  await ctx.close();
}

// Curies tur (C2): pladen trækkes i væsken, og billedet har krystallernes form. Loddet trækkes med musen og styres med tasten på
// knappen, og "Næste ›" måler resten selv. Laboratoriet har måleren og skuffen
{
  const { page, ctx } = await nySide({ viewport: { width: 1024, height: 768 } }, '&forloeb=stenen-der-straalede#opdagelser');
  const T = () => page.evaluate(() => { const s = atomlabTest.opdagelser.scene(); return { ...s.tilstand(), l: s.lærred() }; });
  const fase = (f) => page.waitForFunction((x) => atomlabTest.opdagelser.forløb.fase() === x, f, { timeout: 20000, polling: 100 }).then(() => true, () => false);
  await vent(page, () => atomlabTest.opdagelser?.scene?.()?.tilstand?.().trin === 'skuffe', null, 20000);
  await page.evaluate(() => atomlabTest.opdagelser.scene().spol(6.5));
  await page.click('.fl-gæt >> nth=0');
  await ståStille(page);
  const q = await T();
  await page.mouse.move(q.l.x + q.plade[0], q.l.y + q.plade[1]);
  await page.mouse.down();
  await page.mouse.move(q.l.x + (q.plade[0] + q.bakke[0]) / 2, q.l.y + q.plade[1], { steps: 4 });
  await page.mouse.up();
  const midt = await page.evaluate(() => { const s = atomlabTest.opdagelser.scene(); s.spol(3); const t = s.tilstand(); return { fase: t.fase, frem: t.frem }; });
  await page.evaluate(() => atomlabTest.opdagelser.scene().spol(8));
  const så1 = await fase('så');
  await toBilleder(page);
  const klar = await page.evaluate(() => { const s = atomlabTest.opdagelser.scene(), t = s.tilstand(), lys = (p) => s.pixel(...p).slice(0, 3); return { krystal: lys(t.krystal), tom: lys(t.tom), salt: lys(t.saltFarve) }; });
  const sum = (c) => c.reduce((a, x) => a + x, 0);
  tjek('Curies skuffe: pladen trækkes halvvejs og glider selv i væsken, billedet vokser frem, og bagefter er pladen mørk under krystallerne og lys ved siden af, og saltet har fået farve',
    q.fase === 'mørke' && midt.fase === 'bad' && midt.frem > 0.2 && midt.frem < 0.9 && så1 && sum(klar.krystal) < 300 && sum(klar.tom) > 560 && klar.salt[0] - klar.salt[2] > 60, JSON.stringify({ midt, så1, klar }));
  await page.click('.forløb-linje .fl-næste');
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().trin === 'maaler');
  await ståStille(page);
  // Musen: rykket helt i bund med det samme. Loddet holder igen, der kommer et vink, og tallet er stadig 7
  await page.click('#opdBog [data-proeve="uransalt"]');
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().hæld === 1);
  const m = await T();
  await page.mouse.move(m.l.x + m.lod[0], m.l.y + m.lod[1]);
  await page.mouse.down();
  await page.mouse.move(m.l.x + m.lod[0] + 5, m.l.y + m.lod[1] + 24 * m.enhed, { steps: 5 });
  const vink = await page.waitForFunction(() => /holdt? loddet lidt igen/i.test(document.querySelector('.forløb-linje').textContent), null, { timeout: 6000, polling: 50 }).then(() => true, () => false);
  const låst = () => page.waitForFunction(() => atomlabTest.opdagelser.scene().tilstand().låst, null, { timeout: 15000, polling: 50 }).then(() => true, () => false);
  const mus = await låst();
  await page.mouse.up();
  // Tastaturet: Enter holdes nede på "Sænk loddet"
  await page.click('#opdBog [data-proeve="uranoxid"]');
  await page.focus('#opdBog .cu-saenk');
  await page.keyboard.down('Enter');
  const tast = await låst();
  await page.keyboard.up('Enter');
  const to = await T();
  // "Vis mig" måler det, der mangler
  await page.evaluate(() => atomlabTest.opdagelser.forløb.visMigNu());
  const så2 = await fase('så');
  const tre = await T();
  tjek('Curies måler: loddet rykket i bund med musen giver et vink og stadig 7, Enter på "Sænk loddet" giver 18, "Vis mig" måler det sidste (24), og intet bliver til 52 eller 9',
    vink && mus && tast && så2 && JSON.stringify(to.tal) === '{"uransalt":7,"uranoxid":18}' && JSON.stringify(tre.tal) === '{"uransalt":7,"uranoxid":18,"uran":24}', JSON.stringify({ vink, mus, tast, så2, tal: tre.tal }));
  // Trin 3 (C3): stenen bryder gennem stregen, og under gættet står kun 52. Lampen trykkes, og krystallerne trækkes halvvejs hen på
  // pladen med musen og glider selv resten. Til sidst står de to sten side om side, tegnet helt ens: Farverne i dem er de samme
  await page.click('.forløb-linje .fl-næste');
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().trin === 'sten');
  const brud = await page.evaluate(() => { const s = atomlabTest.opdagelser.scene(), t = []; for (let i = 0; i < 60; i++) { s.spol(0.1); t.push(s.tilstand().tal[0]); } return { stiger: t.every((x, i) => !i || x >= t[i - 1] - 0.001), presser: t.filter((x) => x > 23 && x <= 24).length }; });
  await ståStille(page);
  const g3 = await T();
  await page.mouse.click(g3.l.x + g3.lampe[0], g3.l.y + g3.lampe[1]);
  const vokser = await page.evaluate(() => { const s = atomlabTest.opdagelser.scene(), f = s.tilstand().fase; s.spol(4.2); return [f, s.tilstand().fase].join(); });
  await ståStille(page);
  const k3 = await T();
  await page.mouse.move(k3.l.x + k3.krystal[0], k3.l.y + k3.krystal[1]);
  await page.mouse.down();
  await page.mouse.move(k3.l.x + (k3.krystal[0] + k3.plade[0]) / 2, k3.l.y + k3.krystal[1] - 10, { steps: 4 });
  await page.mouse.up();
  await page.evaluate(() => atomlabTest.opdagelser.scene().spol(8));
  const så3 = await fase('så');
  await toBilleder(page);
  const par = await page.evaluate(() => {
    const s = atomlabTest.opdagelser.scene(), q = s.tilstand(), [a, b] = q.sten, dx = [-0.3, -0.1, 0.1, 0.3], dy = [-0.15, 0.05, 0.2];
    const grøn = (c) => c[1] > c[0] + 25, farver = dx.flatMap((x) => dy.map((y) => [a, b].map((p) => s.pixel(p[0] + x * q.stenB, p[1] + y * q.stenH))));
    return { fase: q.fase, tal: q.tal, side: q.side, ens: farver.filter(([m, n]) => grøn(m) && grøn(n) && Math.abs(m[1] - n[1]) < 30).length, antal: farver.length };
  });
  tjek('Curies sten: søjlen presser på stregen ved 24 og bryder igennem til 52, "Maries egen" har intet tal under gættet, lampen får krystallerne til at vokse, og trukket halvvejs glider de selv på pladen: 9. Til sidst står de to sten side om side og ligner hinanden',
    brud.stiger && brud.presser >= 3 && g3.fase === 'glas' && g3.tal[0] === 52 && g3.tal[1] === null && vokser === 'varm,krystal' && så3 && par.tal.join() === '52,9' && par.side === 1 && par.ens >= par.antal - 3, JSON.stringify({ brud, fase: g3.fase, tal: g3.tal, vokser, så3, par }));
  await page.click('.forløb-linje .fl-næste');
  const kort = await læsSlutKort(page, 'opdagelser');
  const ruller = await page.evaluate(() => { const k = document.querySelector('.færdig-lag .færdig-kort'); return k.scrollHeight > k.clientHeight + 1; });
  await page.click('.færdig-kort button >> text=Leg med måleren');
  await vent(page, () => !atomlabTest.opdagelser.forløb.kører() && atomlabTest.opdagelser.scene()?.tilstand().lab, null, 15000);
  const først = (await T()).trin;
  await page.click('#opdBog .hs-kapitler button >> text=Stenen');
  await page.evaluate(() => atomlabTest.opdagelser.scene().spol(8));
  await page.click('#opdBog .hs-under button >> text=Varm glasset');
  await page.evaluate(() => atomlabTest.opdagelser.scene().spol(4.5));
  await page.click('#opdBog .hs-under button >> text=Læg krystallerne');
  await page.evaluate(() => atomlabTest.opdagelser.scene().spol(6));
  const labSten = await T();
  await page.click('#opdBog .hs-kapitler button >> text=Skuffen');
  const skuffe = await T();
  tjek('Curies "Det så du" siger 52, 9 og hvorfor, uden "undefined" og uden at rulle, og laboratoriet begynder med måleren og har stenen (med knapper) og skuffen',
    /52.*9/.test(JSON.stringify(kort)) && !/undefined|på vej/.test(JSON.stringify(kort)) && !ruller && først === 'maaler' && labSten.lab && labSten.fase === 'par' && skuffe.trin === 'skuffe' && skuffe.fase === 'mørke', JSON.stringify({ kort, ruller, først, sten: labSten.fase, skuffe: skuffe.fase }).slice(0, 700));
  await ctx.close();
}
// Curies laboratorium (C3 del 2): de 12 prøver på begge telefoner. Den stærkeste (83) måles med fingeren på højkant og får et lod, der er
// fire gange så tungt, og resten måles med knappen. Det sorte oxid går over stregen, og ingen tekst siger det
{
  const { page, ctx } = await nySide({ viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true }, '#opdagelser');
  await vent(page, () => atomlabTest.opdagelser?.åbn, null, 20000);
  await page.evaluate(async () => { await atomlabTest.opdagelser.åbn('curie'); atomlabTest.opdagelser.bladr(1); });
  await vent(page, () => atomlabTest.opdagelser.scene?.()?.tilstand().lab, null, 15000);
  const T = () => page.evaluate(() => { const s = atomlabTest.opdagelser.scene(); return { ...s.tilstand(), l: s.lærred() }; });
  const mål = () => page.evaluate(() => {
    const r = document.querySelector('#opdBog .bog-ramme').getBoundingClientRect(), c = document.querySelector('#opdBog canvas').getBoundingClientRect(), linje = document.querySelector('#opdBog .hs-linje').getBoundingClientRect();
    const b = [...document.querySelectorAll('#opdBog .hs-under button')].map((e) => ({ n: e.textContent, x: e.getBoundingClientRect(), klip: e.scrollWidth > e.clientWidth + 1 })).filter((e) => e.x.width);
    return { prøver: document.querySelectorAll('#opdBog [data-proeve]').length, h: Math.round(c.height), linje: linje.bottom <= r.bottom + 0.5,
      ude: b.filter(({ x, klip }) => klip || x.left < 0 || x.right > r.right + 0.5 || x.bottom > r.bottom + 0.5 || x.height < 43.5 || (x.top < c.bottom - 1 && x.right > c.left && x.left < c.right)).map((e) => e.n) };
  });
  await ståStille(page);
  const plads = [await mål()];
  await page.tap('#opdBog [data-proeve="begblende-de"]');
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().hæld === 1);
  const q = await T(), cdp = await ctx.newCDPSession(page);
  const finger = (type, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: q.l.x + q.lod[0], y }] });
  let y = q.l.y + q.lod[1];
  await finger('touchStart', y);
  for (let i = 0; i < 60; i++) {
    y += 2;
    await finger('touchMove', y);
    await page.waitForTimeout(50);
    if (await page.evaluate(() => { const t = atomlabTest.opdagelser.scene().tilstand(); return t.låst || t.hjælper; })) break;
  }
  await finger('touchEnd');
  const låst = await page.waitForFunction(() => atomlabTest.opdagelser.scene().tilstand().låst, null, { timeout: 15000, polling: 50 }).then(() => true, () => false);
  const stærk = { ...(await T()), linje: await page.evaluate(() => document.querySelector('#opdBog .hs-linje').textContent) };
  await page.setViewportSize({ width: 844, height: 390 });
  await toBilleder(page);
  plads.push(await mål());
  const alle = await page.evaluate(() => {
    const s = atomlabTest.opdagelser.scene(), knap = document.querySelector('#opdBog .cu-saenk'), tast = (n) => knap.dispatchEvent(new KeyboardEvent(n, { key: 'Enter', bubbles: true })), linjer = [];
    for (const b of document.querySelectorAll('#opdBog [data-proeve]')) {
      b.click(); s.spol(0.6); tast('keydown'); s.spol(9); tast('keyup'); s.spol(0.5);
      linjer.push(document.querySelector('#opdBog .hs-linje').textContent);
    }
    const t = s.tilstand();
    return { tal: t.tal, linjer, top: t.bund - 83 * t.akse, knapper: [...document.querySelectorAll('#opdBog .cu-proeve b')].map((b) => b.textContent).join() };
  });
  await toBilleder(page);
  plads.push(await mål());
  tjek('Curies laboratorium: de 12 prøver, "Sænk loddet" og linjen kan ses på 375×667 og 844×390, en finger måler den stærkeste begblende til 83 med loddet ×4, hver prøve får tabellens tal og sin linje, og ingen linje siger, at det sorte oxid slår rent uran',
    plads.every((p) => p.prøver === 12 && !p.ude.length && p.linje && p.h >= 180) && q.vægt === 4 && låst && stærk.tal['begblende-de'] === 83 && Math.abs(stærk.d - 20.75) < 0.01 && /sort, tung malm med uran i/.test(stærk.linje)
    && alle.knapper === '7,6,18,27,24,22,53,83,67,16,52,9' && new Set(alle.linjer).size === 12 && alle.top > 0 && !/mere end|slår|højere|over stregen/i.test(alle.linjer.join()), JSON.stringify({ plads, vægt: q.vægt, låst, d: stærk.d, linje: stærk.linje, alle }));
  await ctx.close();
}
// Curies tur på telefonen: loddet trækkes med fingeren på den lille på højkant, og på langs med "reducer bevægelse" kan alt ses
{
  const { page, ctx } = await nySide({ viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }, '&forloeb=stenen-der-straalede#opdagelser');
  await vent(page, () => atomlabTest.opdagelser?.scene?.()?.tilstand?.().trin === 'skuffe', null, 20000);
  const mål = async (navn) => ({ navn, ...(await page.evaluate(() => {
    const r = document.querySelector('#opdBog .bog-ramme').getBoundingClientRect(), c = document.querySelector('#opdBog canvas').getBoundingClientRect(), l = document.querySelector('.forløb-linje');
    const ude = [...document.querySelectorAll('#opdBog .hs-under button')].filter((b) => { const x = b.getBoundingClientRect(); return x.left < 0 || x.right > r.right + 0.5 || x.bottom > r.bottom + 0.5 || x.height < 43.5 || (x.top < c.bottom - 1 && x.right > c.left && x.left < c.right); }).map((b) => b.textContent);
    return { b: Math.round(c.width), h: Math.round(c.height), inde: c.bottom <= r.bottom + 0.5 && c.right <= innerWidth, ude, rulles: l.scrollHeight > l.clientHeight + 1 };
  })) });
  const plads = [await mål('skuffe')];
  await page.evaluate(() => atomlabTest.opdagelser.forløb.visMigNu());
  const så1 = await page.waitForFunction(() => atomlabTest.opdagelser.forløb.fase() === 'så', null, { timeout: 15000, polling: 100 }).then(() => true, () => false);
  await page.click('.forløb-linje .fl-næste');
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().trin === 'maaler');
  await ståStille(page);
  plads.push(await mål('måler'));
  await page.click('#opdBog [data-proeve="uransalt"]');
  const q = await page.evaluate(() => { const s = atomlabTest.opdagelser.scene(); return { ...s.tilstand(), l: s.lærred() }; });
  const cdp = await ctx.newCDPSession(page), finger = (type, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: q.l.x + q.lod[0] + 12, y }] });
  let y = q.l.y + q.lod[1];
  await finger('touchStart', y);
  for (let i = 0; i < 60; i++) { // en finger, der bare trækker jævnt nedad
    y += 2;
    await finger('touchMove', y);
    await page.waitForTimeout(50);
    if (await page.evaluate(() => { const t = atomlabTest.opdagelser.scene().tilstand(); return t.låst || t.hjælper; })) break;
  }
  await finger('touchEnd');
  const låst = await page.waitForFunction(() => atomlabTest.opdagelser.scene().tilstand().låst, null, { timeout: 8000, polling: 50 }).then(() => true, () => false);
  const rullet = await page.evaluate(() => scrollY + document.querySelector('#opdBog .bog-ramme').scrollTop);
  await page.setViewportSize({ width: 844, height: 390 });
  await toBilleder(page);
  await page.evaluate(() => atomlabTest.opdagelser.forløb.visMigNu());
  const så2 = await page.waitForFunction(() => atomlabTest.opdagelser.forløb.fase() === 'så', null, { timeout: 15000, polling: 100 }).then(() => true, () => false);
  plads.push(await mål('måler på langs'));
  const stille = await page.waitForFunction(() => !atomlabTest.opdagelser.scene().tilstand().kører, null, { timeout: 4000, polling: 100 }).then(() => true, () => false);
  // Trin 3 på begge telefoner: stille billeder, "Næste ›" hele vejen på langs, og en finger på lampen og krystallerne på højkant
  await page.click('.forløb-linje .fl-næste');
  await page.waitForFunction(() => atomlabTest.opdagelser.scene().tilstand().fase === 'glas', null, { timeout: 8000 });
  plads.push(await mål('sten på langs'));
  await page.evaluate(() => atomlabTest.opdagelser.forløb.visMigNu());
  const så3 = await page.waitForFunction(() => atomlabTest.opdagelser.forløb.fase() === 'så', null, { timeout: 15000, polling: 100 }).then(() => true, () => false);
  plads.push(await mål('to sten på langs'));
  await page.setViewportSize({ width: 375, height: 667 });
  await page.click('.forløb-linje .fl-tilbage'); // trin 2 igen: "Vis mig" måler de tre, og så er man i trin 3 på højkant
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().trin === 'maaler');
  await page.evaluate(() => atomlabTest.opdagelser.forløb.visMigNu());
  await page.waitForFunction(() => atomlabTest.opdagelser.forløb.fase() === 'så', null, { timeout: 20000, polling: 100 }).catch(() => {});
  await page.click('.forløb-linje .fl-næste');
  const st3 = () => page.evaluate(() => { const s = atomlabTest.opdagelser.scene(); return { ...s.tilstand(), l: s.lærred() }; });
  let finger3 = false;
  if (await page.waitForFunction(() => atomlabTest.opdagelser.scene().tilstand().trin === 'sten' && atomlabTest.opdagelser.scene().tilstand().fase === 'glas', null, { timeout: 8000 }).then(() => true, () => false)) {
    plads.push(await mål('sten'));
    let z = await st3();
    await page.touchscreen.tap(z.l.x + z.lampe[0], z.l.y + z.lampe[1]);
    await page.waitForFunction(() => atomlabTest.opdagelser.scene().tilstand().fase === 'krystal', null, { timeout: 8000 });
    await ståStille(page);
    z = await st3();
    const f3 = (type, x) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: z.l.x + x, y: z.l.y + z.krystal[1] }] });
    await f3('touchStart', z.krystal[0]);
    for (let i = 1; i <= 5; i++) await f3('touchMove', z.krystal[0] + (z.plade[0] - z.krystal[0]) * i / 5);
    await f3('touchEnd');
    finger3 = await page.waitForFunction(() => atomlabTest.opdagelser.forløb.fase() === 'så' && atomlabTest.opdagelser.scene().tilstand().tal[1] === 9, null, { timeout: 8000, polling: 100 }).then(() => true, () => false);
    plads.push(await mål('to sten'));
  }
  tjek('Curies tredje trin med "reducer bevægelse": "Næste ›" gør det hele på 844×390, og på 375×667 tænder en finger lampen og trækker krystallerne over på pladen. Tegningen er stor nok, og linjen ruller ikke',
    så3 && finger3 && plads.length === 7 && plads.slice(3).every((p) => p.inde && !p.ude.length && !p.rulles && p.h >= 150), JSON.stringify({ så3, finger3, plads: plads.slice(3) }));
  tjek('Curies tur på telefonen med "reducer bevægelse": en finger trækker loddet jævnt ned, og siden ruller ikke, begge trin kan gøres færdige, tegningen står stille bagefter, og alle knapper og hele tegningen kan ses på 375×667 og 844×390',
    så1 && låst && rullet === 0 && så2 && stille && plads.slice(0, 3).every((p) => p.inde && !p.ude.length && !p.rulles) && plads[0].h >= 150 && plads[1].h >= 180 && plads[2].h >= 200, JSON.stringify({ så1, låst, rullet, så2, stille, plads }));
  await ctx.close();
}
// Curies gåde (C4): hele jagten med fingeren på tegningen på 375×667 (det svage glas giver et vink og en vej tilbage, og barium lagt skævt
// giver et vink), og med knapperne på 844×390 med "reducer bevægelse". Alle knapper kan ses undervejs
for (const [width, height, rolig] of [[375, 667, false], [844, 390, true]]) {
  const { page, ctx } = await nySide({ viewport: { width, height }, hasTouch: true, isMobile: true, reducedMotion: rolig ? 'reduce' : 'no-preference' }, '#opdagelser');
  await vent(page, () => atomlabTest.opdagelser?.åbn, null, 20000);
  await page.evaluate(async () => { await atomlabTest.opdagelser.åbn('curie'); atomlabTest.opdagelser.bladr(1); atomlabTest.opdagelser.bladr(1); });
  await vent(page, () => atomlabTest.opdagelser.scene?.()?.visGåden, null, 15000);
  await ståStille(page);
  await page.tap('#opdBog .ag-forord-knap');
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().W > 0);
  await ståStille(page);
  const S = (f, ...a) => page.evaluate(([f, a]) => atomlabTest.opdagelser.scene()[f](...a), [f, a]);
  const T = () => S('tilstand'), ude = [], fejlG = [];
  const spol = async () => { // spoler, til bevægelsen er slut, og ser efter, at knapperne kan ses og trykkes på
    for (let i = 0; i < 12; i++) { await S('spol', 1); if (!(await T()).an) break; }
    await ståStille(page); // med "reducer bevægelse" har alt en overgang på 0,01 ms, så målene passer først, når den er slut
    ude.push(...await page.evaluate(() => { const r = document.querySelector('#opdBog .bog-ramme').getBoundingClientRect(), c = document.querySelector('#opdBog canvas').getBoundingClientRect(); return [...document.querySelectorAll('#opdBog .cg-knap')].filter((b) => { const x = b.getBoundingClientRect(); return x.height < 43.5 || x.bottom > r.bottom + 0.5 || x.right > r.right + 0.5 || x.left < 0 || b.scrollWidth > b.clientWidth + 1 || (x.top < c.bottom - 1 && x.left < c.right - 1); }).map((b) => b.textContent); }));
  };
  // Et tryk: på glasset i tegningen, når det kan trykkes på, og ellers på knappen
  const gør = async (n, i = 0) => {
    const q = rolig ? null : (await S('steder')).find((x) => x.gør === n && x.i === i);
    if (q) { const l = await page.evaluate(() => { const r = document.querySelector('#opdBog canvas').getBoundingClientRect(); return [r.left, r.top]; }); await page.touchscreen.tap(l[0] + q.x, l[1] + q.y); }
    else await page.tap(`#opdBog .cg-knap[data-goer="${n}"][data-i="${i}"]`);
    await spol();
    return T();
  };
  const krav = (navn, ok, t) => { if (!ok) fejlG.push(`${navn}: ${JSON.stringify(t).slice(0, 260)}`); };
  let t = await gør('del');
  krav('deling', t.fase === 'gaffel' && !t.målt.some(Boolean), t);
  t = await gør('mål', 0); krav('svagere', t.plet < -0.5 && /Svagere/.test(t.linje), t);
  t = await gør('mål', 1); krav('stærkere', t.plet > 0.5 && /Hvilket/.test(t.linje), t);
  t = await gør('følg', 0); krav('det svage glas', t.fase === 'blind' && t.plet < -0.8 && /Gå tilbage/.test(t.linje), t);
  t = await gør('tilbage'); krav('tilbage', t.fase === 'gaffel' && t.målt.every(Boolean), t);
  t = await gør('følg', 1); krav('trin 2', t.trin === 1 && t.hylde.join() === 'uran' && /ikke uranet, der er stærkest/.test(t.linje), t);
  for (const nr of [2, 3]) { await gør('del'); if (nr === 2) { const k = await page.evaluate(() => [...document.querySelectorAll('#opdBog .cg-knap')].map((b) => b.dataset.i).join()), s = await S('steder'); krav('det stærke til venstre i trin 2', k === '1,0' && s.find((q) => q.i === 1).x < s.find((q) => q.i === 0).x, { k, s }); } await gør('mål', 1); await gør('mål', 0); t = await gør('følg', 1); if (nr === 2) krav('trin 3', t.trin === 2, t); }
  krav('polonium', t.fase === 'fund' && t.søjle === 400, t);
  await gør('navngiv'); t = await gør('hylden'); krav('intet glas lyser, før man har målt', t.vink === 0 && !t.harSkær, t);
  t = await gør('find', 1); await S('spol', 1.2); t = await T(); krav('det blå glas, og så lyser det gule', t.fase === 'hylde' && Math.abs(t.plet) < 0.15 && t.vink === 1, t);
  t = await gør('find', 0); krav('det gule glas', t.fase === 'fundet' && t.plet > 0.5, t);
  t = await gør('tag'); krav('60 og skiltet om, at strålingen er tegnet', t.søjle === 60 && t.harSkær, t);
  await gør('rens'); t = await gør('rens'); krav('ingen tal imellem', t.søjle === 60, t);
  t = await gør('rens'); krav('900', t.fase === 'rest' && t.søjle === 900, t);
  t = await gør('lys'); krav('fotografiet', t.fase === 'foto', t);
  const lær = await page.evaluate(() => { const r = document.querySelector('#opdBog canvas').getBoundingClientRect(); return [r.left, r.top]; });
  if (rolig) t = await gør('læg');
  else { // fingeren: først skævt, så næsten på plads
    const cdp = await ctx.newCDPSession(page), træk = async (dx) => {
      const f = await S('foto'), b = (await T()).b2, x = lær[0] + f.m + f.br * 0.5, y = lær[1] + f.nu + f.sh / 2, til = [x + dx * f.br - b.x * f.br, y - (f.nu - f.y2) + 6];
      const p = (type, u) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: x + (til[0] - x) * u, y: y + (til[1] - y) * u }] });
      await p('touchStart', 0);
      for (let i = 1; i <= 5; i++) await p('touchMove', i / 5);
      await p('touchEnd');
      await spol();
      return T();
    };
    t = await træk(0.12); krav('skævt', t.fase === 'foto' && t.b2.y === 0 && /mødes ikke/.test(t.linje), t);
    t = await træk(0.03);
  }
  krav('barium på plads', t.fase === 'lagt' && t.b2.x === 0, t);
  if (rolig) t = await gør('streg');
  else {
    const f = await S('foto'), tryk = async (x) => { await page.touchscreen.tap(lær[0] + x, lær[1] + f.y1 + f.sh * 0.6); await spol(); return T(); };
    t = await tryk(f.barium[5]); krav('en streg med en makker', t.fase === 'lagt' && /går igen i barium/.test(t.linje), t);
    t = await tryk(f.radium);
  }
  await toBilleder(page);
  const slut = await page.evaluate(() => ({ løst: JSON.parse(localStorage.getItem('atomlabOpdagelserGaader') ?? '{}').curie > 0, link: document.querySelector('#opdBog .cg-link')?.dataset.gaa, videre: /^Men kunne nogen se det\?/.test(document.querySelector('#opdBog .tg-videre')?.textContent ?? ''), hylden: Boolean(document.querySelector('#opdBog .bog-næste')?.offsetParent) }));
  krav('radium', t.fase === 'radium' && t.løst && slut.løst && slut.link === 'lys' && slut.videre && !slut.hylden, { ...t, ...slut });
  if (rolig) krav('tegningen står stille', await page.waitForFunction(() => !atomlabTest.opdagelser.scene().tilstand().kører, null, { timeout: 4000, polling: 100 }).then(() => true, () => false), t);
  // Vejen videre (C5) åbner skuret
  await page.tap('#opdBog .tg-videre');
  krav('vejen til skuret', await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'skuret' && atomlabTest.opdagelser.scene?.()?.visSkuret), slut);
  tjek(`Curies gåde ${rolig ? 'med knapperne og "reducer bevægelse"' : 'med fingeren på tegningen'} på ${width}×${height}: det svage glas giver et vink og en vej tilbage, 400, 60 og 900 kommer, det gule glas stråler for meget (og lyser først, når man har målt), og stregen uden makker er radium. Alle knapper kan ses hele vejen`,
    !fejlG.length && !ude.length, JSON.stringify({ fejlG, ude: [...new Set(ude)] }));
  await ctx.close();
}
// Curies skur (C5): på telefonen med fingeren (ét glas, så tre, så alle, og hånden dækker for et glas), på langs med "reducer bevægelse"
// (alle glas toner frem på samme tid) og på 1280×800 og 1280×700, hvor del 4 lå under kanten (fundet 24. december 2026)
for (const [width, height, rolig, touch] of [[375, 667, false, true], [844, 390, true, true], [1280, 800, true, false], [1280, 700, true, false]]) {
  const { page, ctx } = await nySide({ viewport: { width, height }, hasTouch: touch, isMobile: touch, reducedMotion: rolig ? 'reduce' : 'no-preference' }, '#opdagelser');
  await vent(page, () => atomlabTest.opdagelser?.åbn, null, 20000);
  await page.evaluate(async () => { await atomlabTest.opdagelser.åbn('curie'); for (let i = 0; i < 3; i++) atomlabTest.opdagelser.bladr(1); });
  await vent(page, () => atomlabTest.opdagelser.scene?.()?.visSkuret, null, 15000);
  await ståStille(page);
  await page.click('#opdBog .ag-forord-knap');
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().W > 0);
  const S = (f, ...a) => page.evaluate(([f, a]) => atomlabTest.opdagelser.scene()[f](...a), [f, a]), T = () => S('tilstand');
  const fejlS = [], ude = [], krav = (navn, ok, t) => { if (!ok) fejlS.push(`${navn}: ${JSON.stringify(t).slice(0, 300)}`); };
  const plads = async (hvor) => { // alt, man skal læse eller trykke på, kan ses uden at rulle
    await ståStille(page);
    ude.push(...await page.evaluate((hvor) => { const r = document.querySelector('#opdBog .bog-ramme').getBoundingClientRect(), f = [document.querySelector('#opdBog .bog-scene'), document.querySelector('#opdBog .tg-side')], s = f[0].getBoundingClientRect();
      return [...f.filter((e) => e.scrollHeight > e.clientHeight + 1).map((e) => `${hvor}: ${e.className} ruller`), ...[...document.querySelectorAll('#opdBog .cs :is(button, .tg-linje, .cs-nu, .cs-efter)')].filter((e) => { const x = e.getBoundingClientRect(); return x.width && (x.bottom > Math.min(r.bottom, s.bottom) + 0.5 || x.right > r.right + 0.5 || x.left < 0 || (e.tagName === 'BUTTON' && x.height < 43.5) || e.scrollWidth > e.clientWidth + 1); }).map((e) => `${hvor}: ${e.textContent.slice(0, 20)}`)]; }, hvor));
  };
  const gør = async (n, i = 0, sek = 6) => { await page.click(`#opdBog .cs [data-goer="${n}"][data-i="${i}"]`); await S('spol', sek); return T(); };
  await plads('start');
  let t = await gør('tip'); krav('læsset', t.fase === 'glas' && /nogle tiendedele gram/.test(t.linje), t); await plads('glas');
  await gør('begynd');
  for (let i = 0; i < 4; i++) t = await gør('krystal');
  krav('nummer 88', t.fase === 'plads' && t.omgang === 4 && /sin egen plads/.test(t.linje), t); await plads('plads');
  await gør('aften', 0, 2);
  const lyst = await S('farve', 0.5, 0.5);
  // Lampen slukkes. Trykket og spolingen sker i samme kald, så tiden er den samme på en langsom maskine
  const mørket = await page.evaluate((rolig) => { const s = atomlabTest.opdagelser.scene(), ud = []; document.querySelector('#opdBog .cs [data-goer="sluk"]').click(); for (const sek of rolig ? [1, 4] : [1.5, 3.4, 2, 8]) { s.spol(sek); const t = s.tilstand(); ud.push({ tændt: t.lys.filter((x) => x > 0.1).length, alle: t.lys.length, linje: t.linje, farve: s.farve(0.5, 0.5) }); } return ud; }, rolig);
  const alle = mørket.at(-1);
  krav('mørket', Math.min(...lyst) > 90 && Math.max(...mørket[0].farve) < Math.min(...lyst) / (rolig ? 2 : 4) && mørket[0].tændt === 0 && /Vent lidt/.test(mørket[0].linje), { lyst, mørket });
  if (!rolig) krav('ét glas, så tre', mørket[1].tændt === 1 && /første glas/.test(mørket[1].linje) && mørket[2].tændt === 3, mørket);
  krav('alle glas', alle.tændt === alle.alle && alle.alle >= 16 && /lyser af sig selv/.test(alle.linje), alle);
  await plads('mørke');
  krav('bogen er mørk, og knapperne kan læses', await page.evaluate(() => { const lys = (e) => e && Math.max(...getComputedStyle(e).color.match(/[\d.]+/g).slice(0, 3).map(Number)); return document.querySelector('#opdBog .cs-nat') && [...document.querySelectorAll('#opdBog .cs .tg-linje, #opdBog .cg-knap, #opdBog .bog-næste-knap')].every((e) => !e.offsetParent || lys(e) > 150); }), {});
  // Hånden dækker for det første glas, og lyset er blåligt
  const g = (await S('glas')).find((x, i) => i === 0), uden = await S('farve', g.x - 0.01, g.y);
  if (touch) { // en finger på tegningen. Skyggen står over fingeren, så den kan ses
    const l = await page.evaluate(() => { const r = document.querySelector('#opdBog canvas').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }), cdp = await ctx.newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: l[0] + l[2] * 0.4, y: l[1] + l[3] * 0.8 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: l[0] + l[2] * 0.5, y: l[1] + l[3] * 0.85 }] });
    krav('fingeren er en hånd', (await T()).hånd, await T());
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  const med = await page.evaluate(([x, y]) => { const s = atomlabTest.opdagelser.scene(); s.hånd(x, y - 0.1); return s.farve(x - 0.01, y); }, [g.x, g.y]);
  krav('hånden dækker', uden[2] > 120 && uden[2] >= uden[0] && med[2] < 40, { uden, med });
  t = await gør('tænd', 0, 2); krav('lampen er tændt', t.fase === 'fare' && !t.lys.length && /kan man ikke mærke/.test(t.linje), t); await plads('fare');
  const skjult = await page.evaluate(() => [...document.querySelectorAll('#opdBog .cs-nu')].map((e) => e.getAttribute('aria-hidden')).join());
  for (const i of [1, 0, 2]) { t = await gør('se', i, 0.1); krav(`par ${i}`, await page.evaluate((i) => document.getElementById(`csNu${i}`).getAttribute('aria-hidden') === 'false', i), t); }
  krav('slutningen og vejen videre (C6)', skjult === 'true,true,true' && t.fase === 'slut' && /^De var ikke dumme/.test(t.efter) && await page.evaluate(() => /^Så kom krigen/.test(document.querySelector('#opdBog .tg-videre')?.textContent)), { skjult, ...t }); await plads('slut');
  if (rolig) krav('tegningen står stille', await page.waitForFunction(() => !atomlabTest.opdagelser.scene().tilstand().kører, null, { timeout: 4000, polling: 100 }).then(() => true, () => false), t);
  t = await gør('sluk', 0, 13); krav('lampen kan slukkes igen', t.fase === 'mørke' && t.lys.every((x) => x > 0.1), t);
  t = await gør('tænd', 0, 2); krav('og tændes uden at begynde forfra', t.fase === 'slut' && t.set.every(Boolean), t);
  await page.click('#opdBog .tg-videre'); krav('vejen til "Find splinten"', await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'splinten' && atomlabTest.opdagelser.scene?.()?.visSpillet), t);
  tjek(`Curies skur på ${width}×${height}${rolig ? ' med "reducer bevægelse"' : ''}: læsset og tallet, bogen bliver mørk, ${rolig ? 'alle glas toner frem' : 'først ét glas, så tre og så alle lyser'} blåligt, hånden dækker for et glas, og de tre par og slutlinjen kommer. Alt kan ses uden at rulle`,
    !fejlS.length && !ude.length, JSON.stringify({ fejlS, ude: [...new Set(ude)] }));
  await ctx.close();
}
// Curies splint (C6): med fingeren på 375×667 (røret slippes for tidligt, snoren lægges på den forkerte skygge, og krydset sættes forkert,
// og hver gang kommer et vink) og med tastaturet på 844×390 med "reducer bevægelse". Fotoet hentes først på siden
await Promise.all([[375, 667, false], [844, 390, true]].map(async ([width, height, rolig]) => {
  const { page, ctx } = await nySide({ viewport: { width, height }, hasTouch: true, isMobile: true, reducedMotion: rolig ? 'reduce' : 'no-preference' }, '#opdagelser');
  const hentet = [];
  page.on('request', (r) => { if (r.url().includes('curie-vogn')) hentet.push(r.url()); });
  await vent(page, () => atomlabTest.opdagelser?.åbn, null, 20000);
  await page.evaluate(async () => { await atomlabTest.opdagelser.åbn('curie'); for (let i = 0; i < 3; i++) atomlabTest.opdagelser.bladr(1); });
  await vent(page, () => atomlabTest.opdagelser.scene?.()?.visSkuret, null, 15000);
  await ståStille(page);
  const før = hentet.length;
  await page.evaluate(() => atomlabTest.opdagelser.bladr(1));
  await vent(page, () => atomlabTest.opdagelser.scene?.()?.visSpillet && document.querySelector('#opdBog .ct-foto img')?.naturalWidth === 900, null, 15000);
  const S = (f, ...a) => page.evaluate(([f, a]) => atomlabTest.opdagelser.scene()[f](...a), [f, a]), T = () => S('tilstand');
  const fejlS = [], ude = [], krav = (navn, ok, t) => { if (!ok) fejlS.push(`${navn}: ${JSON.stringify(t).slice(0, 300)}`); };
  const plads = async (hvor) => { // alt, man skal læse eller trykke på, kan ses uden at rulle
    await ståStille(page);
    ude.push(...await page.evaluate((hvor) => { const r = document.querySelector('#opdBog .bog-ramme').getBoundingClientRect(), f = [document.querySelector('#opdBog .bog-scene'), document.querySelector('#opdBog .tg-side')].filter((e) => e?.offsetParent);
      return [...f.filter((e) => e.scrollHeight > e.clientHeight + 1).map((e) => `${hvor}: ${e.className} ruller`), ...[...document.querySelectorAll('#opdBog .bog-scene :is(button, summary, .tg-linje, .ct-note, .ct-boks p, figcaption)')].filter((e) => { const x = e.getBoundingClientRect(); return x.width && (x.bottom > r.bottom + 0.5 || x.right > r.right + 0.5 || x.left < 0 || (/BUTTON|SUMMARY/.test(e.tagName) && x.height < 43.5) || e.scrollWidth > e.clientWidth + 1); }).map((e) => `${hvor}: ${e.textContent.slice(0, 20)}`)]; }, hvor));
  };
  krav('fotoet hentes først her', før === 0 && hentet.length === 1, { før, hentet }); await plads('forord');
  await page.tap('#opdBog .ag-forord-knap');
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().W > 0);
  const cdp = await ctx.newCDPSession(page);
  const spol = async () => { for (let i = 0; i < 8; i++) { await S('spol', 1); if (!(await T()).an) break; } await S('spol', 2); return T(); };
  const træk = async (fra, til) => {
    await ståStille(page);
    const l = await page.evaluate(() => { const r = document.querySelector('#opdBog canvas').getBoundingClientRect(); return [r.left, r.top]; });
    const p = (type, u) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: l[0] + fra[0] + (til[0] - fra[0]) * u, y: l[1] + fra[1] + (til[1] - fra[1]) * u }] });
    await p('touchStart', 0);
    for (let i = 1; i <= 5; i++) await p('touchMove', i / 5);
    await p('touchEnd');
    return spol();
  };
  const tast = async (n, i = 0) => { await page.focus(`#opdBog .cg-knap[data-goer="${n}"][data-i="${i}"]`); await page.keyboard.press('Enter'); return spol(); };
  let t = await T(); krav('begyndelsen', t.fase === 'klar' && t.eks.join() === '0,0', t); await plads('klar');
  t = await tast('tag'); krav('ét billede siger ikke hvor dybt', t.fase === 'et' && t.eks.join() === '1,0' && /hvor dybt/.test(t.linje), t); await plads('et');
  for (let nr = 0; nr < 3; nr++) {
    if (rolig) t = await tast('flyt');
    else {
      let p = await S('steder');
      if (!nr) { t = await træk(p.rør, [(p.rør[0] + p.sted2[0]) / 2, p.rør[1]]); krav('røret halvvejs', t.fase === 'et' && /helt hen til 2/.test(t.linje), t); p = await S('steder'); }
      t = await træk(p.rør, [p.sted2[0] - 3, p.sted2[1] + 8]);
    }
    krav(`to billeder ${nr}`, t.fase === 'snore' && t.eks.join() === '1,1' && Math.abs(t.kam - 1) < 0.05, t); await plads(`snore ${nr}`);
    for (const i of [1, 0]) {
      if (rolig) { t = await tast('snor', i); continue; }
      let p = await S('steder');
      if (!nr && i) { t = await træk(p.ender[1], [p.skygger[0][0] + 14, p.skygger[0][1]]); krav('den forkerte skygge', t.fase === 'snore' && !t.snore[1] && /det andet sted/.test(t.linje), t); p = await S('steder'); }
      t = await træk(p.ender[i], [p.skygger[i][0] + (i ? -5 : 5), p.skygger[i][1] - 4]);
    }
    krav(`begge snore ${nr}`, t.fase === 'kryds', t); await plads(`kryds ${nr}`);
    if (rolig) t = await tast('kryds');
    else {
      await ståStille(page);
      const p = await S('steder'), l = await page.evaluate(() => { const r = document.querySelector('#opdBog canvas').getBoundingClientRect(); return [r.left, r.top]; });
      if (!nr) { await page.touchscreen.tap(l[0] + p.kryds[0] + 80, l[1] + p.kryds[1]); t = await T(); krav('et forkert kryds', t.fase === 'kryds' && /begge snore/.test(t.linje), t); }
      await page.touchscreen.tap(l[0] + p.kryds[0] + 6, l[1] + p.kryds[1] - 6); t = await spol();
    }
    krav(`fundet ${nr}`, t.fase === 'fundet' && t.åben === 1 && t.linje.includes(`${[5, 2, 10][nr]} cm`), t); await plads(`fundet ${nr}`);
    t = await tast('næste');
    if (nr < 2) krav(`næste ${nr}`, t.fase === 'et' && t.vistNr === nr + 1 && t.eks.join() === '1,0' && t.rør === 0 && t.åben === 0, t);
  }
  const slut = await page.evaluate(() => ({ link: document.querySelector('#opdBog .ct [data-gaa]')?.dataset.gaa, bokse: [...document.querySelectorAll('#opdBog .ct-boks summary')].filter((e) => e.offsetParent).length }));
  krav('slutningen', t.slut && /18 vogne/.test(t.linje) && slut.link === 'opdagelser:tycho' && slut.bokse === 2, { ...t, ...slut }); await plads('slut');
  await page.tap('#opdBog .ct-boks:nth-of-type(2) summary'); await plads('boks 2');
  if (rolig) krav('tegningen står stille', await page.waitForFunction(() => !atomlabTest.opdagelser.scene().tilstand().kører, null, { timeout: 4000, polling: 100 }).then(() => true, () => false), t);
  const sider = () => page.evaluate(() => performance.getEntriesByType('resource').filter((x) => /curie-s\d/.test(x.name)).length);
  krav('siderne er ikke hentet endnu', await sider() === 0, slut);
  await page.tap('#opdBog .ct [data-gaa]'); krav('Tychos bog', await vent(page, () => atomlabTest.opdagelser.vist()?.bog === 'tycho'), slut);
  // Vejen videre til siderne fra 1898 (C7): BnF's linje står ved hver side, og et tryk på siden viser fransken og oversættelsen
  await page.evaluate(async () => { await atomlabTest.opdagelser.åbn('curie'); while (atomlabTest.opdagelser.vist().opslag !== 'splinten' && atomlabTest.opdagelser.bladr(1)); });
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'splinten' && atomlabTest.opdagelser.scene?.()?.visSpillet && !document.querySelector('#opdBog .bog-blad'));
  await page.evaluate(() => { const s = atomlabTest.opdagelser.scene(), g = (n, i) => { s.selv(n, i); s.spol(5); }; s.visSpillet(); g('tag'); for (let k = 0; k < 3; k++) { g('flyt'); g('snor', 0); g('snor', 1); g('kryds'); g('næste'); } });
  krav('vejen videre', await vent(page, () => document.querySelector('#opdBog .ct .tg-videre')?.textContent.startsWith('Læs siderne fra 1898')), slut); await plads('slut med vejen videre');
  await page.tap('#opdBog .ct .tg-videre');
  krav('siderne er åbnet', await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'bogen' && atomlabTest.opdagelser.scene?.()?.hentet?.() && !document.querySelector('#opdBog .bog-blad'), null, 15000), slut);
  const lys = []; let kilde = 0;
  for (let k = 0; k < 4; k++) {
    await page.tap(`#opdBog .bs-fane >> nth=${k}`);
    await vent(page, () => atomlabTest.opdagelser.scene().hentet(), null, 15000);
    lys.push(await page.evaluate(() => document.querySelectorAll('#opdBog .bs-glød').length));
    kilde += await page.evaluate(() => { const e = document.querySelector('#opdBog .bs-kilde'); return Number(e?.offsetHeight > 0 && e.textContent === 'Source gallica.bnf.fr / Bibliothèque nationale de France'); });
  }
  // Et tryk midt på en linje vælger den, også når nabolinjens trykfelt ligger over (tabellen på side 1101)
  const trykSted = async (nr, id) => {
    await page.tap(`#opdBog .bs-fane >> nth=${nr}`); await vent(page, () => atomlabTest.opdagelser.scene().hentet(), null, 15000);
    const p = await page.evaluate((id) => { const e = document.querySelector(`#opdBog .bs-glød[data-sted="${id}"]`); e.scrollIntoView({ block: 'center' }); const f = e.getBoundingClientRect(); return [f.left + f.width / 2, f.top + f.height / 2]; }, id);
    await page.touchscreen.tap(...p);
    return vent(page, (id) => atomlabTest.opdagelser.scene().sted() === id, id, 4000);
  };
  krav('et tryk på uran i tabellen', await trykSted(0, 'uran'), await page.evaluate(() => atomlabTest.opdagelser.scene().sted()));
  krav('et tryk på radium', await trykSted(3, 'radium'), await page.evaluate(() => atomlabTest.opdagelser.scene().sted()));
  const radium = await page.evaluate(() => ({ f: document.querySelector('#opdBog .bs-forklaring .bs-latin')?.textContent, sprog: document.querySelector('#opdBog .bs-forklaring .bs-latin')?.lang, d: document.querySelector('#opdBog .bs-forklaring .bs-dansk')?.textContent }));
  krav('de fire sider', lys.join() === '3,8,5,6' && kilde === 4 && radium.sprog === 'fr' && /le nom de radium/.test(radium.f) && /navnet radium/.test(radium.d), { lys, kilde, radium });
  tjek(`Curies splint ${rolig ? 'med tastaturet og "reducer bevægelse"' : 'med fingeren'} på ${width}×${height}: fotoet hentes først her, ét billede siger ikke hvor dybt, og efter to billeder krydser snorene ved 5, 2 og 10 cm. Alt kan ses uden at rulle, linket går til Tychos bog, og vejen videre til de fire sider fra 1898, som først hentes dér, med BnF's linje ved hver`,
    !fejlS.length && !ude.length, JSON.stringify({ fejlS, ude: [...new Set(ude)] }));
  await ctx.close();
}));
// Galileis tur (G2, test 5): starter efter "Begynd" med "Padova, 7. januar 1610". Ringen trækkes med musen hen over Jupiter,
// og kikkerten zoomer ind på tre stjerner, og rækken på papiret kommer af sig selv. Trin 2 starter den 8. (med den 7.
// som spøgelse), og efter 7. og 8. januar kommer rækken "O * * *",
// skyerne den 9., kun to den 10., og "Næste nat" giver den 11. Trin 4 lægger nætterne under hinanden og vipper dem, så man ser
// ringene. "Det så du" har kun de veje, der er bygget (og Jupiters måner), og laboratoriet har fire kapitler med "Nætterne" som standard
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '&forloebstart#opdagelser');
  const O = (f, a) => page.evaluate(f, a);
  const T = () => O(() => atomlabTest.opdagelser.scene().tilstand());
  const fase = (f) => vent(page, (f) => atomlabTest.opdagelser.forløb.fase() === f, f, 15000);
  const linje = () => O(() => ({ så: document.querySelector('.forløb-linje .fl-så')?.textContent ?? '', fase: atomlabTest.opdagelser.forløb.fase(), gæt: document.querySelectorAll('.forløb-linje .fl-gæt').length }));
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('galilei'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await page.click('#opdBog .bog-begynd');
  const startet = await vent(page, () => atomlabTest.opdagelser.forløb.kører() === 'tre-smaa-stjerner' && atomlabTest.opdagelser.scene()?.tilstand().trin === 'kikkert');
  const kapitel = await O(() => document.querySelector('#opdBog .bog-kapitel')?.textContent);
  // Trin 1: træk ringen med musen hen over Jupiter
  const før1 = await T();
  const l = await O(() => atomlabTest.opdagelser.scene().lærred());
  await page.mouse.move(l.x + før1.ring.x, l.y + før1.ring.y);
  await page.mouse.down();
  await page.mouse.move(l.x + (før1.ring.x + før1.jupiter.x) / 2, l.y + (før1.ring.y + før1.jupiter.y) / 2, { steps: 5 });
  await page.mouse.move(l.x + før1.jupiter.x - 10, l.y + før1.jupiter.y, { steps: 5 });
  await page.mouse.up();
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().stjerner, null, 6000);
  const zoom = { ...(await T()), ...(await linje()) };
  const trin1 = await fase('så');
  const så1 = { ...(await T()), ...(await linje()) };
  await page.click('.forløb-linje .fl-næste');
  // Trin 2: 8. og 7. januar
  await vent(page, () => atomlabTest.opdagelser.forløb.trin() === 'flytter');
  await page.click('.forløb-linje .fl-gæt >> nth=1');
  const knapper2 = await O(() => [...document.querySelectorAll('.forløb-linje .fl-handling')].map((b) => b.textContent));
  const nat8 = await T();
  await page.click('.forløb-linje .fl-handling >> text=7. jan.');
  await page.waitForTimeout(700);
  const nat7 = await T();
  await page.click('.forløb-linje .fl-handling >> text=8. jan.');
  const trin2 = await fase('så');
  const så2 = { ...(await T()), ...(await linje()) };
  await page.click('.forløb-linje .fl-næste');
  // Trin 3: skyerne den 9., to stjerner den 10., og "Næste nat" giver den 11.
  await vent(page, () => atomlabTest.opdagelser.forløb.trin() === 'skyer');
  const sky9 = await vent(page, () => { const x = atomlabTest.opdagelser.scene().tilstand(); return x.nat === 9 && x.sky > 0.3; }, null, 5000);
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().nat === 10, null, 8000);
  const nat10 = await T();
  await page.click('.forløb-linje .fl-handling >> text=Næste nat');
  const trin3 = await fase('så');
  const så3 = { ...(await T()), ...(await linje()) };
  await page.click('.forløb-linje .fl-næste');
  // Trin 4: nætterne under hinanden (spolet frem), tiden halvvejs og til enden, og så vippes de af sig selv
  await vent(page, () => atomlabTest.opdagelser.forløb.trin() === 'fire');
  const knapper4 = await O(() => [...document.querySelectorAll('.forløb-linje .fl-handling')].map((b) => b.textContent));
  await O(() => atomlabTest.opdagelser.scene().spol());
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().strimmel === 1, null, 6000);
  await O(() => atomlabTest.opdagelser.scene().tid(0.5));
  await page.waitForTimeout(1500);
  const halv = await T();
  await O(() => atomlabTest.opdagelser.scene().tid(1));
  const trin4 = await fase('så');
  const så4 = { ...(await T()), ...(await linje()) };
  await page.click('.forløb-linje .fl-næste');
  await fase('slut');
  const slut = await læsSlutBog(page);
  tjek('Galileis tur starter efter "Begynd" med "Padova, 7. januar 1610", ringen trækkes med musen hen over Jupiter, og kikkerten zoomer ind på tre stjerner uden et gæt',
    startet && kapitel === 'Padova, 7. januar 1610' && før1.zoom === 0 && zoom.zoom === 1 && zoom.prikker === 3 && zoom.øst === 2 && zoom.fase !== 'så' && !zoom.gæt,
    JSON.stringify({ kapitel, før1, zoom }));
  tjek('Galileis tur: rækken den 7. kommer af sig selv på papiret, og 8. januar har tre stjerner vest for Jupiter (rækken "O * * *")',
    trin1 && så1.rækker.join() === '7' && /lige linje/.test(så1.så) && trin2 && knapper2.join('|') === '7. jan.|8. jan.' && nat8.nat === 8 && nat8.prikker === 3 && nat8.øst === 0
    && nat7.nat === 7 && nat7.øst === 2 && så2.nat === 8 && så2.rækker.join() === '7,8' && /forkerte vej/.test(så2.så), JSON.stringify({ så1, knapper2, nat8, nat7, så2 }));
  tjek('Galileis tur: skyer den 9., kun to stjerner den 10. (mod øst), og "Næste nat" giver den 11. med en række til (dagene uden række er tomme rækker)',
    sky9 && nat10.prikker === 2 && nat10.øst === 2 && trin3 && så3.nat === 11 && så3.rækker.join() === '7,8,9,10,11' && /Venus og Merkur/.test(så3.så), JSON.stringify({ nat10, så3 }));
  tjek('Galileis tur: trin 4 lægger nætterne 7.-15. under hinanden, tiden kan stå halvvejs, og ved enden vippes nætterne, så man ser ringene fra oven',
    trin4 && knapper4.join('|') === 'Læg nætterne under hinanden' && halv.rækker.length === 9 && halv.tid > 0.45 && halv.tid < 0.55 && !halv.nået && så4.nået && så4.vip >= 1 && /måner/.test(så4.så),
    JSON.stringify({ knapper4, halv, så4 }));
  tjek('Galileis tur: "Det så du" har kernesætningen, gåden som den første vej, bogen fra 1610 og "Tag turen igen" (G3)',
    /fire måner/.test(slut.tekst) && slut.veje.join('|') === 'Bladr videre: Side 3, Hvem er hvem? ›|Bladr i bogen fra 1610 ›|Tag turen igen ›' && /Bogen har 3 sider mere\./.test(slut.lille), JSON.stringify(slut));
  // "Tag turen igen" starter forfra, og "Spring over" giver laboratoriet med de fire kapitler
  await page.click('#opdagelser .tur-slut .fl-vej >> text=Tag turen igen');
  const igen = await vent(page, () => atomlabTest.opdagelser.forløb.trin() === 'kikkert');
  await page.click('.forløb-linje .fl-spring');
  await vent(page, () => !atomlabTest.opdagelser.forløb.kører());
  const lab = await O(() => ({ kapitler: [...document.querySelectorAll('#opdBog .hs-kapitler .hs-kapitel')].map((k) => k.textContent), knapper: [...document.querySelectorAll('#opdBog .ts-knapper .hs-kapitel')].map((k) => k.textContent), t: atomlabTest.opdagelser.scene().tilstand(), låst: atomlabTest.opdagelser.låst() }));
  await page.click('#opdBog .hs-kapitler .hs-kapitel >> text=Nat for nat');
  const labNat = await O(() => ({ t: atomlabTest.opdagelser.scene().tilstand(), knapper: [...document.querySelectorAll('#opdBog .ts-knapper .hs-kapitel')].map((k) => k.textContent) }));
  await page.click('#opdBog .ts-knapper .hs-kapitel >> text=Næste nat');
  await page.waitForTimeout(300);
  const labNæste = await T();
  tjek('Galileis tur: "Tag turen igen" starter forfra, og laboratoriet har fire kapitler med "Nætterne" som standard ("Lad tiden gå" og "Fra oven") og "Nat for nat" med knapperne',
    igen && lab.kapitler.join('|') === '7. januar|7. og 8. januar|Nat for nat|Nætterne' && lab.t.lab === 'fire' && !lab.låst && lab.knapper.join('|') === 'Lad tiden gå|Fra oven'
    && labNat.t.lab === 'skyer' && labNat.knapper.join('|') === '‹ Natten før|Næste nat ›' && labNæste.nat !== labNat.t.nat, JSON.stringify({ lab, labNat, labNæste }));
  await ctx.close();
}

// Einsteins tur (E2, test 5): starter efter "Begynd" med "Bern, 1905". Lygterne tænder, når de står ud for hinanden, og
// glimtene når målet samtidig. Fartknapperne kommer først bagefter. Rundturen ved 87 % giver 9,9 af 20 sekunder, timen
// giver 0,000 000 004 g, og GPS-uret er bagud ved rumstationen og 38 foran ved GPS-højden. "Det så du" har kun de veje, der
// findes, og laboratoriet har fire kapitler med "Uret flyver en tur" som standard
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '&forloebstart#opdagelser');
  const O = (f, a) => page.evaluate(f, a);
  const fase = (f) => vent(page, (f) => atomlabTest.opdagelser.forløb.fase() === f, f, 15000);
  const T = () => O(() => atomlabTest.opdagelser.scene().tilstand());
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('einstein'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  const begynd = await O(() => !!document.querySelector('#opdBog .bog-begynd'));
  await page.click('#opdBog .bog-begynd');
  const startet = await vent(page, () => atomlabTest.opdagelser.forløb.kører() === 'lige-hurtigt' && atomlabTest.opdagelser.scene()?.tilstand().trin === 'toget');
  const kapitel = await O(() => document.querySelector('#opdBog .bog-kapitel')?.textContent);
  // Trin 1: ingen gæt, "Tænd begge", og farterne først bagefter
  const før = { ...(await T()), knapper: await O(() => [...document.querySelectorAll('.forløb-linje .fl-handling')].map((x) => x.textContent)), gæt: await O(() => document.querySelectorAll('.forløb-linje .fl-gæt').length) };
  await page.click('.forløb-linje .fl-handling >> text=Tænd begge');
  const trin1 = (await fase('så')) && (await T()).mål;
  const efter = await T();
  await page.click('.forløb-linje .fl-næste');
  // Trin 2: tre gæt, "Mindre tid" er rigtigt, 87 % giver 9,9 af 20 sekunder
  await vent(page, () => atomlabTest.opdagelser.forløb.trin() === 'rundtur');
  const gæt2 = await O(() => [...document.querySelectorAll('.forløb-linje .fl-gæt')].map((x) => x.textContent));
  await page.click('.forløb-linje .fl-gæt >> text=Mindre tid');
  await O(() => atomlabTest.opdagelser.scene().urFart(0.87));
  await page.click('.forløb-linje .fl-handling >> text=Send af sted');
  const rejser = (await T()).rejser;
  const trin2 = (await fase('så')) && rejser;
  const rund = { ...(await T()), svar: await O(() => document.querySelector('.forløb-linje .fl-svar')?.textContent), så: await O(() => document.querySelector('.forløb-linje .fl-så')?.textContent) };
  await page.click('.forløb-linje .fl-næste');
  // Trin 3: en time giver 4 milliardtedele gram
  await vent(page, () => atomlabTest.opdagelser.forløb.trin() === 'vaegten');
  await page.click('.forløb-linje .fl-gæt >> nth=1');
  await page.click('.forløb-linje .fl-handling >> text=Spol en time');
  const trin3 = await fase('så');
  const vægt = await T();
  await page.click('.forløb-linje .fl-næste');
  // Trin 4: bagud ved rumstationen, et vink halvvejs, og 38 foran ved GPS-højden. "Uden rettelse" kommer først øverst
  await vent(page, () => atomlabTest.opdagelser.forløb.trin() === 'gps');
  const lav = await T();
  await O(() => atomlabTest.opdagelser.scene().højde(5000));
  await O(() => document.querySelector('#opdBog .es-hoejde input').dispatchEvent(new Event('change')));
  await page.waitForTimeout(700);
  const midt = { ...(await T()), fase: await O(() => atomlabTest.opdagelser.forløb.fase()), vink: await O(() => document.querySelector('.forløb-linje .fl-vink')?.textContent ?? ''), uden: await O(() => !document.querySelector('#opdBog .es-uden')?.hidden) };
  await O(() => atomlabTest.opdagelser.scene().højde(20200));
  const trin4 = await fase('så');
  const høj = await T();
  await page.click('#opdBog .es-uden');
  const uden = (await T()).uden;
  await page.click('.forløb-linje .fl-næste');
  await fase('slut');
  const slut = await læsSlutBog(page);
  tjek('Einsteins tur starter efter "Begynd" med "Bern, 1905: Toget og lyset", "Tænd begge" uden gæt, og glimtene når målet samtidig, før farterne kommer frem',
    begynd && startet && kapitel === 'Bern, 1905: Toget og lyset' && før.knapper.join() === 'Tænd begge' && !før.gæt && !før.valg.length && trin1 && efter.valg.join('|') === '100 km/t|Halvdelen af lysets fart',
    JSON.stringify({ kapitel, før, efter }));
  tjek('Einsteins tur: uret, der fløj med 87 %, viser 9,9 af 20 sekunder, "Mindre tid" er rigtigt, og Så nævner relativitetsteorien',
    trin2 && gæt2.join('|') === 'Det samme|Mere tid|Mindre tid' && Math.abs(rund.hjemme - 20) < 0.01 && Math.abs(rund.fløjet - 9.86) < 0.02 && rund.svar === 'Rigtigt gættet!' && /relativitetsteori/.test(rund.så),
    JSON.stringify(rund));
  tjek('Einsteins tur: en time med lampen gør batteriet og lampen 0,000 000 004 g lettere, og GPS-uret er bagud ved rumstationen, et vink halvvejs, og 38 foran ved GPS-højden (+45 − 7)',
    trin3 && Math.abs(vægt.lettere - 4.0e-9) < 1e-10 && /0,000 000 004 g/.test(vægt.tekst) && lav.gps.iAlt < 0 && /bagud/.test(lav.tekst)
    && midt.fase !== 'så' && /helt op/.test(midt.vink) && !midt.uden && trin4 && høj.gps.iAlt === 38 && /38 milliontedele sekund foran/.test(høj.tekst) && uden,
    JSON.stringify({ vægt: vægt.lettere, lav: lav.gps, midt: { fase: midt.fase, vink: midt.vink, uden: midt.uden }, høj: høj.gps, uden }));
  tjek('Einsteins tur: "Det så du" har kernesætningen med GPS, "Men hvordan skrev han det?" og ligningerne som den første vej (E3), Rejsen i tid og turen igen',
    /GPS/.test(slut.tekst) && /hvordan skrev han det/.test(slut.lille) && slut.veje.join('|') === 'Bladr videre: Side 3, 1905: Tiden ›|Send et ur på rejse ›|Tag turen igen ›' && /Bogen har 4 sider mere\./.test(slut.lille), JSON.stringify(slut));
  // "Tag turen igen" starter forfra, og "Udforsk selv" giver laboratoriet med de fire kapitler
  await page.click('#opdagelser .tur-slut .fl-vej >> text=Tag turen igen');
  const igen = await vent(page, () => atomlabTest.opdagelser.forløb.trin() === 'toget');
  await page.click('.forløb-linje .fl-spring');
  await vent(page, () => !atomlabTest.opdagelser.forløb.kører());
  const lab = await O(() => ({ kapitler: [...document.querySelectorAll('#opdBog .hs-kapitler .hs-kapitel')].map((k) => k.textContent), t: atomlabTest.opdagelser.scene().tilstand(), låst: atomlabTest.opdagelser.låst(), send: !!document.querySelector('#opdBog .es-send') }));
  await page.click('#opdBog .hs-kapitler .hs-kapitel >> text=Toget og lyset');
  const labTog = await O(() => ({ t: atomlabTest.opdagelser.scene().tilstand(), tænd: !!document.querySelector('#opdBog .es-taend') }));
  tjek('Einsteins tur: "Tag turen igen" starter forfra, og laboratoriet har fire kapitler med "Uret flyver en tur" som standard (med "Send af sted") og "Toget og lyset" med farterne og "Tænd begge"',
    igen && lab.kapitler.join('|') === 'Toget og lyset|Uret flyver en tur|Batteriet på vægten|Uret højt oppe' && lab.t.lab === 'rundtur' && lab.send && !lab.låst
    && labTog.t.lab === 'toget' && labTog.tænd && labTog.t.valg.length === 2, JSON.stringify({ lab, labTog }));
  await ctx.close();
}

// Telefon på højkant og på langs i fortællingen: lærredet har plads, skyderen og tavlens tegninger er inden for skærmen,
// og siden bliver ikke bredere end skærmen
for (const [navn, opsætning] of [
  ['telefon', { viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }],
  ['telefon på langs', { viewport: { width: 812, height: 375 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }],
]) {
  const { page, ctx } = await nySide(opsætning, '&forloebstart#opdagelser');
  const O = (f, a) => page.evaluate(f, a);
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('huygens'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await page.click('#opdBog .bog-begynd');
  const mål = [];
  for (const trin of ['linse', 'naetter', 'kanten']) {
    await vent(page, (t) => atomlabTest.opdagelser.forløb.trin() === t, trin);
    if (trin === 'kanten') await page.click('.forløb-linje .fl-gæt >> nth=0');
    await page.waitForTimeout(250);
    mål.push(await O(() => {
      const inde = (x) => x.left >= -0.5 && x.right <= innerWidth + 0.5 && x.top >= -0.5 && x.bottom <= innerHeight + 0.5;
      const c = document.querySelector('#opdBog canvas').getBoundingClientRect();
      const ting = [...document.querySelectorAll('#opdBog .hs-nat input, #opdBog .hs-tavle figure, .forløb-linje button')].map((e) => e.getBoundingClientRect());
      return { lærred: Math.round(Math.min(c.width, c.height)), inde: inde(c) && ting.every(inde), bred: document.documentElement.scrollWidth > innerWidth + 1 };
    }));
    if (trin !== 'kanten') { await O(() => atomlabTest.opdagelser.forløb.visMigNu()); await vent(page, () => atomlabTest.opdagelser.forløb.fase() === 'så', null, 8000); await page.click('.forløb-linje .fl-næste'); }
  }
  tjek(`${navn}: i fortællingen har lærredet plads (mindst 140 px), og lærredet, skyderen, tavlens tegninger og knapperne er inden for skærmen`,
    mål.length === 3 && mål.every((m) => m.lærred >= 140 && m.inde && !m.bred), JSON.stringify(mål));
  // Tychos tur (T2): i alle fem trin har lærredet plads, alt er inden for skærmen, og vejen op ("Opdagelserne" i stien) er fremme og dækker ikke kapitlets titel
  await O(() => atomlabTest.opdagelser.hylden());
  await O(() => atomlabTest.opdagelser.åbn('tycho'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await page.click('#opdBog .bog-begynd');
  const målT = [];
  for (const trin of ['stjernen', 'tommel', 'parallakse', 'hoejt', 'falmer']) {
    await vent(page, (t) => atomlabTest.opdagelser.forløb.trin() === t, trin);
    if (trin === 'hoejt') await page.click('.forløb-linje .fl-gæt >> nth=0');
    await page.waitForTimeout(250);
    målT.push(await O(() => {
      const inde = (x) => x.left >= -0.5 && x.right <= innerWidth + 0.5 && x.top >= -0.5 && x.bottom <= innerHeight + 0.5;
      const c = document.querySelector('#opdBog canvas').getBoundingClientRect();
      const ting = [...document.querySelectorAll('#opdBog .hs-nat input, #opdBog .ts-sammen, #opdBog .ts-maal, .forløb-linje button')].map((e) => e.getBoundingClientRect());
      const kap = document.querySelector('#opdBog .bog-kapitel'), hylde = document.querySelector('#opdagelser .topbjælke .sti-op').getBoundingClientRect();
      const r = document.createRange();
      r.selectNodeContents(kap);
      const tk = r.getBoundingClientRect();
      const dækker = tk.left < hylde.right && tk.right > hylde.left && tk.top < hylde.bottom && tk.bottom > hylde.top;
      return { trin: atomlabTest.opdagelser.forløb.trin(), lærred: Math.round(Math.min(c.width, c.height)), inde: inde(c) && ting.every(inde), bred: document.documentElement.scrollWidth > innerWidth + 1, dækker };
    }));
    if (trin !== 'falmer') { await O(() => atomlabTest.opdagelser.forløb.visMigNu()); await vent(page, () => atomlabTest.opdagelser.forløb.fase() === 'så', null, 12000); await page.click('.forløb-linje .fl-næste'); }
  }
  tjek(`${navn}: i Tychos tur har lærredet plads (mindst 140 px) i alle fem trin, alt er inden for skærmen, og vejen op ("Opdagelserne" i stien) er fremme og dækker ikke kapitlets titel`,
    målT.length === 5 && målT.every((m) => m.lærred >= 140 && m.inde && !m.bred && !m.dækker), JSON.stringify(målT));
  // Rømers tur (R2): i alle fire trin har lærredet plads, alt er inden for skærmen, og vejen op ("Opdagelserne" i stien) er fremme og dækker ikke kapitlets titel
  await O(() => atomlabTest.opdagelser.hylden());
  await O(() => atomlabTest.opdagelser.åbn('roemer'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await page.click('#opdBog .bog-begynd');
  const målR = [];
  for (const trin of ['skyggen', 'sent', 'hvorfor', 'november']) {
    await vent(page, (t) => atomlabTest.opdagelser.forløb.trin() === t, trin);
    if (trin === 'sent' || trin === 'hvorfor') await page.click('.forløb-linje .fl-gæt >> nth=0');
    await O(() => atomlabTest.opdagelser.forløb.visMigNu());
    await vent(page, () => atomlabTest.opdagelser.forløb.fase() === 'så', null, 20000);
    await page.waitForTimeout(250);
    målR.push(await O(() => {
      const inde = (x) => x.left >= -0.5 && x.right <= innerWidth + 0.5 && x.top >= -0.5 && x.bottom <= innerHeight + 0.5;
      const c = document.querySelector('#opdBog canvas').getBoundingClientRect();
      const ting = [...document.querySelectorAll('#opdBog .hs-under input, #opdBog .hs-under .ts-maal, .forløb-linje button')].filter((e) => e.offsetWidth).map((e) => e.getBoundingClientRect());
      const kap = document.querySelector('#opdBog .bog-kapitel'), hylde = document.querySelector('#opdagelser .topbjælke .sti-op').getBoundingClientRect();
      const r = document.createRange();
      r.selectNodeContents(kap);
      const tk = r.getBoundingClientRect();
      const dækker = tk.left < hylde.right && tk.right > hylde.left && tk.top < hylde.bottom && tk.bottom > hylde.top;
      return { trin: atomlabTest.opdagelser.forløb.trin(), lærred: Math.round(Math.min(c.width, c.height)), inde: inde(c) && ting.every(inde), bred: document.documentElement.scrollWidth > innerWidth + 1, dækker };
    }));
    if (trin !== 'november') await page.click('.forløb-linje .fl-næste');
  }
  tjek(`${navn}: i Rømers tur har lærredet plads (mindst 140 px) i alle fire trin, alt er inden for skærmen, og vejen op ("Opdagelserne" i stien) er fremme og dækker ikke kapitlets titel`,
    målR.length === 4 && målR.every((m) => m.lærred >= 140 && m.inde && !m.bred && !m.dækker), JSON.stringify(målR));
  // Newtons tur (N2, N3 og N3b): i alle trin har lærredet plads (også mens gættet står), og alt er inden for skærmen
  await O(() => atomlabTest.opdagelser.hylden());
  await O(() => atomlabTest.opdagelser.åbn('newton'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await page.click('#opdBog .bog-begynd');
  const målN = [];
  const målNewton = () => O(() => {
    const inde = (x) => x.left >= -0.5 && x.right <= innerWidth + 0.5 && x.top >= -0.5 && x.bottom <= innerHeight + 0.5;
    const c = document.querySelector('#opdBog canvas').getBoundingClientRect(), t = atomlabTest.opdagelser.scene().tilstand();
    return { trin: t.trin, lærred: Math.round(Math.min(c.width, c.height)), inde: inde(c) && [...document.querySelectorAll('.forløb-linje button')].filter((e) => e.offsetWidth).every((e) => inde(e.getBoundingClientRect())), bred: document.documentElement.scrollWidth > innerWidth + 1, to: t.ure?.inde }; // to: de to billeder i "To ure" er på hver sin side og inden for lærredet
  });
  for (const trin of ['bjerg', 'rundt', 'ud', 'ure']) {
    await vent(page, (t) => atomlabTest.opdagelser.forløb.trin() === t, trin);
    await page.waitForTimeout(250);
    målN.push(await målNewton());
    await O(() => atomlabTest.opdagelser.forløb.visMigNu());
    if (trin !== 'bjerg') await O(() => atomlabTest.opdagelser.scene().spol());
    await vent(page, () => atomlabTest.opdagelser.forløb.fase() === 'så', null, 25000);
    await page.waitForTimeout(250);
    målN.push(await målNewton());
    if (trin !== 'ure') await page.click('.forløb-linje .fl-næste');
  }
  tjek(`${navn}: i Newtons tur har lærredet plads (mindst 140 px) i alle fire trin, også under gættet, og alt er inden for skærmen`,
    målN.length === 8 && målN.every((m) => m.lærred >= 140 && m.inde && !m.bred && m.to !== false), JSON.stringify(målN));
  // Galileis tur (G2): i alle fire trin har lærredet plads, alt er inden for skærmen, og vejen op dækker ikke kapitlets titel
  await O(() => atomlabTest.opdagelser.hylden());
  await O(() => atomlabTest.opdagelser.åbn('galilei'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await page.click('#opdBog .bog-begynd');
  const målG = [];
  for (const trin of ['kikkert', 'flytter', 'skyer', 'fire']) {
    await vent(page, (t) => atomlabTest.opdagelser.forløb.trin() === t, trin);
    if (trin === 'flytter') await page.click('.forløb-linje .fl-gæt >> nth=0');
    await O(() => atomlabTest.opdagelser.forløb.visMigNu());
    if (trin === 'fire') await O(() => atomlabTest.opdagelser.scene().vip(1));
    await vent(page, () => atomlabTest.opdagelser.forløb.fase() === 'så', null, 20000);
    await page.waitForTimeout(250);
    målG.push(await O(() => {
      const inde = (x) => x.left >= -0.5 && x.right <= innerWidth + 0.5 && x.top >= -0.5 && x.bottom <= innerHeight + 0.5;
      const c = document.querySelector('#opdBog canvas').getBoundingClientRect();
      const ting = [...document.querySelectorAll('.forløb-linje button')].filter((e) => e.offsetWidth).map((e) => e.getBoundingClientRect());
      const kap = document.querySelector('#opdBog .bog-kapitel'), hylde = document.querySelector('#opdagelser .topbjælke .sti-op').getBoundingClientRect();
      const r = document.createRange();
      r.selectNodeContents(kap);
      const tk = r.getBoundingClientRect();
      const dækker = tk.left < hylde.right && tk.right > hylde.left && tk.top < hylde.bottom && tk.bottom > hylde.top;
      return { trin: atomlabTest.opdagelser.forløb.trin(), lærred: Math.round(Math.min(c.width, c.height)), inde: inde(c) && ting.every(inde), bred: document.documentElement.scrollWidth > innerWidth + 1, dækker };
    }));
    if (trin !== 'fire') await page.click('.forløb-linje .fl-næste');
  }
  tjek(`${navn}: i Galileis tur har lærredet plads (mindst 140 px) i alle fire trin, alt er inden for skærmen, og vejen op ("Opdagelserne" i stien) er fremme og dækker ikke kapitlets titel`,
    målG.length === 4 && målG.every((m) => m.lærred >= 140 && m.inde && !m.bred && !m.dækker), JSON.stringify(målG));
  // Galileis gåde (G3): himlen har plads, brikkerne (mindst 44 px) og linjen er inden for skærmen, og himlen skifter ikke højde,
  // når natten er løst
  await O(() => atomlabTest.opdagelser.hylden());
  await O(() => atomlabTest.opdagelser.åbn('galilei'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await O(() => { while (atomlabTest.opdagelser.vist().opslag !== 'gaaden' && atomlabTest.opdagelser.bladr(1)); });
  await vent(page, () => atomlabTest.opdagelser.scene()?.visGåden);
  await O(() => atomlabTest.opdagelser.scene().visGåden());
  const ggMål = () => O(() => {
    const inde = (x) => x.left >= -0.5 && x.right <= innerWidth + 0.5 && x.top >= -0.5 && x.bottom <= innerHeight + 0.5;
    const r = (e) => e.getBoundingClientRect();
    const ting = [...document.querySelectorAll('#opdBog .gg-brik, #opdBog .gg-næste')].filter((e) => e.offsetWidth).map(r);
    return { højde: Math.round(r(document.querySelector('#opdBog .gg-himmel')).height), knapper: ting.length, inde: ting.every((x) => inde(x) && x.height >= 44) && inde(r(document.querySelector('#opdBog .gg .tg-linje'))), bred: document.documentElement.scrollWidth > innerWidth + 1 };
  });
  await ståStille(page);
  const gg1 = await ggMål();
  await O(() => { const s = atomlabTest.opdagelser.scene(); ['Io', 'Europa', 'Ganymedes', 'Callisto'].forEach((n, i) => s.læg(n, i)); });
  await ståStille(page);
  const gg2 = await ggMål();
  tjek(`${navn}: i Galileis gåde har himlen plads (mindst 110 px), brikkerne er mindst 44 px, linjen og "Næste nat" er inden for skærmen, og himlen skifter ikke højde, når natten er løst`,
    gg1.højde >= 110 && gg1.knapper === 4 && gg1.inde && !gg1.bred && gg2.knapper === 1 && gg2.inde && gg2.højde === gg1.højde, JSON.stringify({ gg1, gg2 }));
  // Newtons gåde (N4): tegningen har plads, og brikkerne (mindst 44 px) og linjen er inden for skærmen
  await O(() => atomlabTest.opdagelser.hylden());
  await O(() => atomlabTest.opdagelser.åbn('newton'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await O(() => { while (atomlabTest.opdagelser.vist().opslag !== 'gaaden' && atomlabTest.opdagelser.bladr(1)); });
  await vent(page, () => atomlabTest.opdagelser.scene()?.visGåden);
  await O(() => atomlabTest.opdagelser.scene().visGåden());
  await ståStille(page);
  const ng = await O(() => {
    const r = (e) => e.getBoundingClientRect(), inde = (x) => x.left >= -0.5 && x.right <= innerWidth + 0.5 && x.top >= -0.5 && x.bottom <= innerHeight + 0.5;
    const b = [...document.querySelectorAll('#opdBog .ng-brik')].map(r), t = atomlabTest.opdagelser.scene().tilstand();
    return { H: Math.round(t.H), L: Math.round(t.L), brikker: b.length, inde: b.every((x) => inde(x) && x.height >= 44) && inde(r(document.querySelector('#opdBog .ng .tg-linje'))), bred: document.documentElement.scrollWidth > innerWidth + 1 };
  });
  tjek(`${navn}: i Newtons gåde har tegningen plads (faldet er mindst 60 px), og de tre brikker (mindst 44 px) og linjen er inden for skærmen`, ng.brikker === 3 && ng.L >= 60 && ng.inde && !ng.bred, JSON.stringify(ng));
  // Del 2 (N4b): knappen til den, de fem navne (44 px, ingen oven i hinanden) og linjen er inden for skærmen, og 60 og 60⅓ kan skilles ad
  await O(() => atomlabTest.opdagelser.scene().vælg(1));
  await vent(page, () => document.querySelector('#opdBog .ng-til-del2'), null, 15000);
  await ståStille(page);
  const nb = await O(() => { const r = document.querySelector('#opdBog .ng-til-del2').getBoundingClientRect(); return { inde: r.bottom <= document.querySelector('#opdBog .bog-scene').getBoundingClientRect().bottom + 0.5, h: r.height }; });
  await O(() => atomlabTest.opdagelser.scene().startDel2());
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().del2?.z === 1, null, 15000);
  await ståStille(page);
  const n2 = await O(() => {
    const r = (e) => e.getBoundingClientRect(), k = r(document.querySelector('#opdBog .ng-kort')), d = atomlabTest.opdagelser.scene().tilstand().del2;
    const b = [...document.querySelectorAll('#opdBog .ng-sted')].map(r), over = b.some((x, i) => b.some((y, j) => j > i && x.left < y.right && y.left < x.right && x.top < y.bottom && y.top < x.bottom));
    return { navne: b.length, over, inde: b.every((x) => x.left >= k.left - 0.5 && x.right <= k.right + 0.5 && x.height >= 43.5) && k.bottom <= innerHeight && r(document.querySelector('#opdBog .ng .tg-linje')).bottom <= innerHeight, S: Math.round(d.S), tredjedel: Math.round(d.prR / 3), bred: document.documentElement.scrollWidth > innerWidth + 1 };
  });
  tjek(`${navn}: i Newtons gåde, del 2, kan knappen nås uden at rulle, de fem navne ligger ikke oven i hinanden, og forskellen ved 60⅓ (6 cm) er mindst 3 px`, nb.inde && nb.h >= 44 && n2.navne === 5 && !n2.over && n2.inde && n2.S * 0.057 / 1.35 >= 3 && n2.tredjedel >= 11 && !n2.bred, JSON.stringify({ nb, n2 }));
  // Rømers gåde (R3): tegningen har plads, Jorden (mindst 44 px) er inden for skærmen, og efter november kan "Svar" nås
  await O(() => atomlabTest.opdagelser.hylden());
  await O(() => atomlabTest.opdagelser.åbn('roemer'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await O(() => { while (atomlabTest.opdagelser.vist().opslag !== 'gaaden' && atomlabTest.opdagelser.bladr(1)); });
  await vent(page, () => atomlabTest.opdagelser.scene()?.visGåden);
  await O(() => atomlabTest.opdagelser.scene().visGåden());
  await ståStille(page);
  const gådeMål = await O(() => {
    const inde = (x) => x.left >= -0.5 && x.right <= innerWidth + 0.5 && x.top >= -0.5 && x.bottom <= innerHeight + 0.5;
    const k = document.querySelector('#opdBog .rg-kort').getBoundingClientRect(), j = document.querySelector('#opdBog .rg-jord').getBoundingClientRect();
    return { kort: Math.round(Math.min(k.width, k.height)), jord: Math.round(Math.min(j.width, j.height)), inde: inde(j), bred: document.documentElement.scrollWidth > innerWidth + 1, vB: innerWidth, vH: innerHeight };
  });
  await O(() => atomlabTest.opdagelser.scene().flyt());
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().fase === 'tæl', null, 4000);
  await O(() => document.querySelector('#opdBog .rg-svar').scrollIntoView({ block: 'nearest' }));
  await ståStille(page);
  gådeMål.svarRet = await O(() => { const x = document.querySelector('#opdBog .rg-svar').getBoundingClientRect(); return [x.left, x.top, x.right, x.bottom, x.height].map(Math.round); });
  const [sv, so, sh, sn, sH] = gådeMål.svarRet;
  gådeMål.svar = sH >= 44 && sv >= 0 && sh <= gådeMål.vB && so >= 0 && sn <= gådeMål.vH;
  // En lav telefon på langs er ca. 390 px høj, så tegningen får ca. 190 px ved siden af linjen
  tjek(`${navn}: i Rømers gåde har tegningen plads (mindst 180 px), Jorden er en knap på mindst 44 px inden for skærmen, og "Svar" kan nås`,
    gådeMål.kort >= 180 && gådeMål.jord >= 44 && gådeMål.inde && !gådeMål.bred && gådeMål.svar, JSON.stringify(gådeMål));
  // Einsteins tur (E2): i alle fire trin har lærredet plads, og knapperne, skyderen og tallene er inden for skærmen
  await O(() => atomlabTest.opdagelser.hylden());
  await O(() => atomlabTest.opdagelser.åbn('einstein'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await page.click('#opdBog .bog-begynd');
  const målE = [];
  for (const trin of ['toget', 'rundtur', 'vaegten', 'gps']) {
    await vent(page, (t) => atomlabTest.opdagelser.forløb.trin() === t, trin);
    if (trin === 'rundtur' || trin === 'vaegten') await page.click('.forløb-linje .fl-gæt >> nth=0');
    await O(() => atomlabTest.opdagelser.forløb.visMigNu());
    await vent(page, () => atomlabTest.opdagelser.forløb.fase() === 'så', null, 15000);
    await page.waitForTimeout(300);
    målE.push(await O(() => {
      const inde = (x) => x.left >= -0.5 && x.right <= innerWidth + 0.5 && x.top >= -0.5 && x.bottom <= innerHeight + 0.5;
      const c = document.querySelector('#opdBog canvas').getBoundingClientRect();
      const ting = [...document.querySelectorAll('#opdBog .hs-under button, #opdBog .hs-under input, #opdBog .es-maal, .forløb-linje button')].filter((e) => e.offsetWidth).map((e) => e.getBoundingClientRect());
      const kap = document.querySelector('#opdBog .bog-kapitel'), hylde = document.querySelector('#opdagelser .topbjælke .sti-op').getBoundingClientRect();
      const r = document.createRange();
      r.selectNodeContents(kap);
      const tk = r.getBoundingClientRect();
      const dækker = tk.left < hylde.right && tk.right > hylde.left && tk.top < hylde.bottom && tk.bottom > hylde.top;
      return { trin: atomlabTest.opdagelser.forløb.trin(), lærred: Math.round(Math.min(c.width, c.height)), inde: inde(c) && ting.every(inde), bred: document.documentElement.scrollWidth > innerWidth + 1, dækker };
    }));
    if (trin !== 'gps') await page.click('.forløb-linje .fl-næste');
  }
  tjek(`${navn}: i Einsteins tur har lærredet plads (mindst 140 px) i alle fire trin, knapperne, skyderen og tallene er inden for skærmen, og vejen op ("Opdagelserne" i stien) er fremme og dækker ikke kapitlets titel`,
    målE.length === 4 && målE.every((m) => m.lærred >= 140 && m.inde && !m.bred && !m.dækker), JSON.stringify(målE));
  // En lille telefon på langs: skyderen står under tegningen i trin 4 (ved siden af blev lærredet 22 px bredt, 25. december 2026)
  const størrelse = page.viewportSize();
  if (størrelse.width > størrelse.height && størrelse.height < 500) {
    await page.setViewportSize({ width: 667, height: 375 });
    const bredt = await vent(page, () => document.querySelector('#opdBog canvas').getBoundingClientRect().width >= 200, null, 5000);
    tjek(`${navn}: tegningen med GPS-uret er mindst 200 px bred på en lille telefon på langs (667×375)`, bredt, String(await O(() => document.querySelector('#opdBog canvas').getBoundingClientRect().width)));
    await page.setViewportSize(størrelse);
  }
  await ctx.close();
}

// "Hemmeligheden" (H3 trin C): Hele anagrammet som otte brikker. En forkert brik tæller ikke, de rigtige tæller bunkerne
// ned til 0, løsningen huskes (✓), og "Lav dit eget anagram" sorterer bogstaverne som Huygens
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '#opdagelser');
  const O = (f, a) => page.evaluate(f, a);
  await vent(page, påHylden, null, 15000);
  const åbnGåden = async () => {
    await O(() => atomlabTest.opdagelser.åbn('huygens'));
    await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
    await O(() => { atomlabTest.opdagelser.bladr(1); atomlabTest.opdagelser.bladr(1); });
    return vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'gaaden' && atomlabTest.opdagelser.scene()?.tilstand);
  };
  await åbnGåden();
  const t = await bogMed('huygens').tekster();
  // Introduktionen før gåden (fund 18. november 2026): først bogteksten med "Prøv gåden ›", så gåden
  const forord = await O(() => ({ forord: atomlabTest.opdagelser.scene().tilstand().forord, skjult: document.querySelector('#opdBog .ag-udfordring').hidden, tekst: document.querySelector('#opdBog .ag-forord-tekst')?.textContent ?? '' }));
  await page.click('#opdBog .ag-forord-knap');
  const efterForord = await O(() => ({ forord: atomlabTest.opdagelser.scene().tilstand().forord, ses: getComputedStyle(document.querySelector('#opdBog .ag-udfordring')).display !== 'none' }));
  const start = await O(() => ({ ...atomlabTest.opdagelser.scene().tilstand(), brikker: document.querySelectorAll('#opdBog .ag-brik').length, bunker: document.querySelectorAll('#opdBog .ag-bunke').length, knapper: document.querySelectorAll('#opdBog button.ag-bunke').length }));
  await O(() => atomlabTest.opdagelser.scene().læg('tenui', 0));
  const forkert = await O(() => atomlabTest.opdagelser.scene().tilstand());
  for (const [i, o] of t.ANAGRAM.ord.entries()) await O(([l, n]) => atomlabTest.opdagelser.scene().læg(l, n), [o.latin, i]);
  const slut = await O(() => ({ ...atomlabTest.opdagelser.scene().tilstand(), status: document.querySelector('#opdBog .ag-status')?.textContent, gemt: localStorage.getItem('atomlabOpdagelserGaader'), eget: !!document.querySelector('#opdBog .ag-eget-knap') }));
  const eget = await O(() => atomlabTest.opdagelser.scene().eget('Saturn har en ring!'));
  await O(() => atomlabTest.opdagelser.hylden());
  await åbnGåden();
  const igen = await O(() => ({ ...atomlabTest.opdagelser.scene().tilstand(), status: document.querySelector('#opdBog .ag-status')?.textContent, eget: !!document.querySelector('#opdBog .ag-eget-knap') }));
  // Den røde tråd: "Se den i bogen fra 1659 ›" bladrer videre til bogen
  if (await O(() => !!document.querySelector('#opdBog .ag-forord-knap'))) await page.click('#opdBog .ag-forord-knap');
  const tilBogen = await O(() => !!document.querySelector('#opdBog .ag-videre'));
  await page.click('#opdBog .ag-videre');
  const iBogen = await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'bogen');
  tjek('en løst gåde har også næste gang "Se den i bogen fra 1659 ›", som bladrer til bogen', tilBogen && iBogen);
  tjek('"Hemmeligheden": otte brikker og 17 bunker, der ikke er knapper, en forkert brik tæller ikke, og alle otte giver "Alle 62 er brugt"',
    start.brikker === 8 && start.bunker === 17 && start.knapper === 0 && start.tal === 62 && forkert.lagt === 0 && forkert.tal === 62
    && slut.lagt === 8 && slut.tal === 0 && slut.hel && slut.status === 'Alle 62 er brugt. Det passer.', JSON.stringify({ start, forkert, slut }));
  tjek('"Hemmeligheden" starter med introduktionen (Haag 1656, anagrammet og grunden), og "Prøv gåden" viser gåden',
    forord.forord && forord.skjult && /anagram/.test(forord.tekst) && /først/.test(forord.tekst) && !efterForord.forord && efterForord.ses, JSON.stringify({ forord, efterForord }));
  tjek('løsningen huskes (✓ næste gang), og "Lav dit eget anagram" sorterer bogstaverne som Huygens uden at gemme noget',
    /huygens/.test(slut.gemt ?? '') && slut.eget && eget === 'aa e g h i nnn rrr s t u (15)' && /✓/.test(igen.status) && igen.eget && igen.lagt === 0, JSON.stringify({ gemt: slut.gemt, eget, igen }));
  await ctx.close();
}

// Gør det selv (test 6, H3 trin D): "Se ringen forsvinde ved Saturn" fra "Det så du" åbner Solsystemet ved Saturn fra
// kanten med linjen og ringenes side (med "Hvordan ved vi det?"), og citatets knap "Læs Huygens' bog" fører tilbage
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '&forloebstart#opdagelser');
  const O = (f, a) => page.evaluate(f, a);
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('huygens'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await page.click('#opdBog .bog-begynd');
  await vent(page, () => atomlabTest.opdagelser.forløb.kører() === 'saturns-oerer');
  for (let i = 0; i < 4; i++) {
    await O(() => atomlabTest.opdagelser.forløb.visMigNu());
    await vent(page, () => atomlabTest.opdagelser.forløb.fase() === 'så', null, 10000);
    await page.click('.forløb-linje .fl-næste');
  }
  await vent(page, () => atomlabTest.opdagelser.forløb.fase() === 'slut');
  await læsSlutBog(page); // (vejene står på kortets side 2)
  await page.click('#opdagelser .tur-slut .fl-vej >> text=Se ringen forsvinde ved Saturn');
  const fremme = await vent(page, () => location.hash === '#solsystem' && atomlabTest.solsystem?.sted?.() === 'kanten' && atomlabTest.solsystem.fase()?.titel, null, 40000);
  const ved = await O(() => ({ sted: atomlabTest.solsystem.sted(), fase: atomlabTest.solsystem.fase(), emner: atomlabTest.solsystem.side()?.emner.map((e) => e.titel), hvorfor: [...document.querySelectorAll('#solsystem button.hvorfor')].map((b) => b.dataset.hvorfor), bog: !!document.querySelector('#solsystem [data-gaa="opdagelser:huygens"]') }));
  tjek('Gør det selv: "Se ringen forsvinde ved Saturn" åbner Saturn fra kanten med linjen, ringenes side og "Hvordan ved vi, at det er en ring?"',
    fremme && ved.sted === 'kanten' && /kanten/.test(ved.fase?.tekst ?? '') && ved.emner?.includes('Hvor tynde er ringene?') && ved.hvorfor.includes('saturnRing') && ved.bog, JSON.stringify(ved));
  await åbnTekst(page);
  await page.click('#solsystem [data-gaa="opdagelser:huygens"]');
  const tilbage = await vent(page, () => location.hash === '#opdagelser' && atomlabTest.opdagelser?.vist()?.bog === 'huygens', null, 15000);
  tjek('citatets knap "Læs Huygens\' bog" åbner bogen i Opdagelserne', tilbage);
  await ctx.close();
}

// Bogen selv (test 7, H4): siderne hentes først, når opslaget "Bogen fra 1659" åbnes, et glødende sted på s. 47 viser
// latin og dansk, og "Om Huygens" er det sidste opslag med fire "Hvorfor?" og "Vil du vide mere?" og "Ærligt talt" lukkede
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '#opdagelser');
  const O = (f, a) => page.evaluate(f, a);
  const sider = [];
  page.on('request', (r) => { const m = r.url().match(/huygens-(tavle|s\d+)\.webp/); if (m) sider.push(m[1]); });
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('huygens'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await page.click('#opdBog .bog-begynd');
  await page.click('#opdBog .bog-pil[data-bladr="1"]');
  const førBogen = { opslag: await O(() => atomlabTest.opdagelser.vist().opslag), sider: sider.length };
  await page.click('#opdBog .bog-pil[data-bladr="1"]');
  const hentet = await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'bogen' && atomlabTest.opdagelser.scene()?.hentet(), null, 15000);
  const faner = await O(() => [...document.querySelectorAll('#opdBog .bs-fane')].map((f) => f.textContent));
  await page.click('#opdBog .bs-fane >> text=s. 47');
  await vent(page, () => atomlabTest.opdagelser.scene()?.side() === 's47' && atomlabTest.opdagelser.scene().hentet(), null, 15000);
  const glød = await O(() => [...document.querySelectorAll('#opdBog .bs-glød')].map((g) => g.dataset.sted));
  await page.click('#opdBog .bs-glød[data-sted="saetningen"] >> nth=1');
  const forklaring = await O(() => ({
    sted: atomlabTest.opdagelser.scene().sted(),
    latin: document.querySelector('#opdBog .bs-forklaring .bs-latin')?.textContent,
    dansk: document.querySelector('#opdBog .bs-forklaring .bs-dansk')?.textContent,
    lyser: [...document.querySelectorAll('#opdBog [data-sted="saetningen"]')].every((k) => k.getAttribute('aria-pressed') === 'true'),
    linjer: document.querySelectorAll('#opdBog .bs-linjer .bs-række').length,
    linjerÅben: document.querySelector('#opdBog .bs-linjer')?.open,
    knapper: [...document.querySelectorAll('#opdBog .bs-sted-knap')].every((k) => k.getBoundingClientRect().height >= 44),
  }));
  tjek('bogen selv: siderne hentes først ved opslaget "Bogen fra 1659" (fire faner), og et glødende sted på s. 47 viser latin og dansk med "Linje for linje" lukket',
    førBogen.opslag === 'gaaden' && førBogen.sider === 0 && hentet && faner.join('|') === 'Tavlen|s. 16|s. 47|s. 48' && glød.filter((g, i, a) => a.indexOf(g) === i).join() === 'dato,raekken,saetningen'
    && forklaring.sted === 'saetningen' && forklaring.latin?.includes('Annulo cingitur') && forklaring.dansk?.includes('tynd, flad ring') && forklaring.lyser
    && forklaring.linjer === 8 && forklaring.linjerÅben === false && forklaring.knapper, JSON.stringify({ førBogen, sider, faner, glød, forklaring }));
  // Bladrer man væk og tilbage, står s. 47 og stedet der stadig, og siden hentes ikke igen
  const antal = sider.length;
  await page.click('#opdBog .bog-pil[data-bladr="1"]');
  const om = await O(() => ({
    opslag: atomlabTest.opdagelser.vist().opslag, nr: atomlabTest.opdagelser.vist().nr, ialt: atomlabTest.opdagelser.vist().antal,
    næste: document.querySelector('#opdBog .bog-pil[data-bladr="1"]').disabled,
    tal: document.querySelectorAll('#opdBog .bo-tal b').length, hvorfor: document.querySelectorAll('#opdBog [data-bo-hvorfor]').length,
    lag: atomlabTest.opdagelser.scene().lag(),
  }));
  await page.click('#opdBog [data-bo-hvorfor="1"]');
  const kort = await O(() => document.querySelector('.hvorfor-kort:not(.skjult) .hk-titel')?.textContent);
  await page.click('#opdBog .bog-pil[data-bladr="-1"]');
  const tilbage = await O(() => ({ side: atomlabTest.opdagelser.scene()?.side(), sted: atomlabTest.opdagelser.scene()?.sted(), kort: !!document.querySelector('.hvorfor-kort:not(.skjult)') }));
  await page.waitForTimeout(300);
  tjek('"Om Huygens" er det sidste opslag: to tal, fire "Hvorfor?" (et kort åbner og lukker ved bladring), "Vil du vide mere?" og "Ærligt talt" lukkede, og bogen husker s. 47',
    om.opslag === 'om' && om.nr === om.ialt - 1 && om.næste && om.tal === 2 && om.hvorfor === 4 && om.lag.map((l) => l.titel).join() === 'Vil du vide mere?,Ærligt talt' && om.lag.every((l) => !l.åben)
    && kort === 'Hvorfor et anagram?' && tilbage.side === 's47' && tilbage.sted === 'saetningen' && !tilbage.kort && sider.length === antal, JSON.stringify({ om, kort, tilbage, antal, sider: sider.length }));
  // Den røde tråd: "Næste side ›" går fra tavlen til s. 48, og "Havde han ret? ›" bladrer til "Om Huygens" med Saturn som knap
  await page.click('#opdBog .bs-fane >> text=Tavlen');
  const sti = [];
  for (let i = 0; i < 4; i++) {
    sti.push(await O(() => `${atomlabTest.opdagelser.scene()?.side?.()}:${(() => { const r = document.querySelector('#opdBog > .bog-ramme:not(.bog-blad)'); const v = r.querySelector('.bs-videre'); return v && !v.hidden ? v.textContent : `${r.querySelector('.bs-sidst')?.textContent} ${r.querySelector('.bog-næste-knap')?.textContent}`; })()}`));
    await page.click('#opdBog > .bog-ramme:not(.bog-blad) .bs-videre:not([hidden]), #opdBog > .bog-ramme:not(.bog-blad) .bs-sidste-side .bog-næste-knap');
  }
  const slutOm = await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'om' && document.querySelector('#opdBog .bo-knap[data-gaa="solsystem:saturn:kanten"]'));
  tjek('"Næste side ›" går gennem de fire sider, og "Havde han ret? ›" bladrer til "Om Huygens" med "Se ringen forsvinde ved Saturn ›"',
    sti.join() === 'tavle:Næste side ›,s16:Næste side ›,s47:Næste side ›,s48:Havde han ret? Næste side Om Huygens ›' && slutOm, JSON.stringify(sti));
  await ctx.close();
}

// Tychos gåde, bogen fra 1573 og "Om Tycho" (T3, test 7): forordet, cirklerne (to mødes to steder, et tryk dér siger
// "begge", det tredje tal giver ét rigtigt sted, et forkert sted ryster), løsningen gemmes, "Og i dag?" og videre til
// bogen, et glødende sted i brevet, stien til "Om Tycho", og Gør det selv åbner Hvid dværg, hvor citatet og "Hvem har
// set en?" fører tilbage til bogen
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '#opdagelser');
  const O = (f, a) => page.evaluate(f, a);
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('tycho'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await O(() => { while (atomlabTest.opdagelser.vist().opslag !== 'gaaden' && atomlabTest.opdagelser.bladr(1)); });
  await vent(page, () => atomlabTest.opdagelser.scene()?.tilstand);
  const g = () => O(() => atomlabTest.opdagelser.scene().tilstand());
  const forord = { ...(await g()), tekst: await O(() => document.querySelector('#opdBog .ag-forord-tekst')?.textContent ?? '') };
  await page.click('#opdBog .ag-forord-knap');
  const start = await g();
  await page.click('#opdBog .tg-tal-knap[data-tycho="G"]');
  const én = await g();
  await page.click('#opdBog .tg-stjerne-knap[data-tycho="D"]');
  const to = await g();
  await page.click('#opdBog .tg-møde-knap >> nth=0');
  const begge = await g();
  // Schedir på kortet kan trykkes, selv om det andet mødested for G og D ligger lige ved den
  await page.click('#opdBog .tg-stjerne-knap[data-tycho="B"]', { timeout: 3000 });
  const tre = await g();
  await page.click('#opdBog .tg-møde-knap[data-rigtig="nej"] >> nth=0');
  const forkert = await g();
  await page.click('#opdBog .tg-møde-knap[data-rigtig="ja"]');
  const løst = { ...(await g()), gemt: await O(() => localStorage.getItem('atomlabOpdagelserGaader')), idag: await O(() => document.querySelector('#opdBog .tg-idag')?.textContent ?? ''), ny: await O(() => document.querySelectorAll('#opdBog .tg-ny polygon').length) };
  tjek('Tychos gåde: forordet (Knudstrup 1573, kometen) og så tre tal, to cirkler mødes to steder ("begge"), det tredje giver ét rigtigt sted, et forkert sted ryster bare, og "Alle tre passer" med "Og i dag?" og et ✓',
    forord.forord && /komet/.test(forord.tekst) && !start.forord && start.tegnet.length === 0 && én.tegnet.join() === 'G' && /Tag et tal mere/.test(én.linje)
    && to.møder.length === 2 && to.møder.every((x) => !x) && /To steder passer/.test(to.linje) && /begge steder/.test(begge.linje) && !begge.fundet
    && tre.møder.filter(Boolean).length === 1 && /alle tre cirkler/.test(tre.linje) && !forkert.fundet && /kun to/.test(forkert.linje)
    && løst.fundet && løst.linje === 'Alle tre passer.' && /tycho/.test(løst.gemt ?? '') && /7°\s50′/.test(løst.idag) && løst.ny === 1,
    JSON.stringify({ forord, start, én, to, begge, tre, forkert, løst }));
  // De to første tal i alle seks rækkefølger: Linjen siger kun "To steder passer", når begge er på kortet (G og D). Ellers
  // ligger det andet uden for kortet, og det siger linjen, også ved et tryk (eftersynet, fund 2)
  const rækkefølger = [];
  for (const [a, b] of ['BG', 'BD', 'GB', 'GD', 'DB', 'DG']) {
    await page.click('#opdBog .tg-igen');
    for (const x of [a, b]) await page.click(`#opdBog .tg-tal-knap[data-tycho="${x}"]`);
    const efterTo = await g();
    // Uden musen: Med D og G er det første mødested det lige ved Schedir, og dér ligger Schedirs knap øverst
    await O(() => document.querySelector('#opdBog .tg-møde-knap').click());
    const tryk = (await g()).linje;
    const tredje = ['B', 'G', 'D'].find((x) => x !== a && x !== b);
    await page.click(`#opdBog .tg-tal-knap[data-tycho="${tredje}"]`);
    await page.click('#opdBog .tg-møde-knap[data-rigtig="ja"]');
    const forventet = a !== 'B' && b !== 'B';
    const ok = efterTo.møder.length === (forventet ? 2 : 1) && /To steder passer/.test(efterTo.linje) === forventet && /uden for kortet/.test(efterTo.linje) !== forventet
      && /begge steder/.test(tryk) === forventet && /uden for kortet/.test(tryk) !== forventet && (await g()).fundet;
    if (!ok) rækkefølger.push({ rækkefølge: a + b, efterTo, tryk });
  }
  tjek('Tychos gåde: i alle seks rækkefølger passer linjen med kortet (to steder ved G og D, ellers ét og et uden for kortet), og det tredje tal giver altid løsningen',
    !rækkefølger.length, JSON.stringify(rækkefølger));
  // "Se tallene i bogen fra 1573 ›" bladrer til bogen, og brevet har "O crassa ingenia"
  await page.click('#opdBog .tg-videre');
  const hentet = await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'bogen' && atomlabTest.opdagelser.scene()?.hentet(), null, 15000);
  const faner = await O(() => [...document.querySelectorAll('#opdBog .bs-fane')].map((f) => f.textContent));
  await page.click('#opdBog .bs-fane >> text=Brevet');
  await vent(page, () => atomlabTest.opdagelser.scene()?.side() === 'brevet' && atomlabTest.opdagelser.scene().hentet(), null, 15000);
  await page.click('#opdBog .bs-glød[data-sted="tykhoveder"] >> nth=0');
  const brev = await O(() => ({ sted: atomlabTest.opdagelser.scene().sted(), latin: document.querySelector('#opdBog .bs-forklaring .bs-latin')?.textContent ?? '', dansk: document.querySelector('#opdBog .bs-forklaring .bs-dansk')?.textContent ?? '' }));
  await page.click('#opdBog .bs-fane >> text=Aftenen');
  const sti = [];
  for (let i = 0; i < 4; i++) {
    sti.push(await O(() => `${atomlabTest.opdagelser.scene()?.side?.()}:${(() => { const r = document.querySelector('#opdBog > .bog-ramme:not(.bog-blad)'); const v = r.querySelector('.bs-videre'); return v && !v.hidden ? v.textContent : `${r.querySelector('.bs-sidst')?.textContent} ${r.querySelector('.bog-næste-knap')?.textContent}`; })()}`));
    await page.click('#opdBog > .bog-ramme:not(.bog-blad) .bs-videre:not([hidden]), #opdBog > .bog-ramme:not(.bog-blad) .bs-sidste-side .bog-næste-knap');
  }
  const om = await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'om' && document.querySelector('#opdBog .bo-knap[data-gaa="kosmos:hviddvaerg"]') && document.querySelector('#opdBog .bo-knap-linje'));
  tjek('Tychos bog fra 1573: fire faner, brevet viser "O crassa ingenia" med dansk, og "Næste side ›" går til "Havde han ret? ›" og "Om Tycho" med "Se en stjerne eksplodere ›"',
    hentet && faner.join('|') === 'Aftenen|Kortet|Brevet|Farven' && brev.sted === 'tykhoveder' && /O crassa ingenia/.test(brev.latin) && /tykke hoveder/.test(brev.dansk)
    && sti.join() === 'a:Næste side ›,b1b:Næste side ›,brevet:Næste side ›,d2:Havde han ret? Næste side Om Tycho ›' && om, JSON.stringify({ faner, brev, sti }));
  // Gør det selv: Hvid dværg i Kosmos med Tychos citat og "Læs Tychos bog ›" (begge veje)
  await page.click('#opdBog .bo-knap');
  const iKosmos = await vent(page, () => location.hash === '#kosmos' && atomlabTest.kosmos?.valgt?.() === 'hviddvaerg', null, 30000);
  // Citatets knap og knappen i emnet "Hvem har set en?" (det emne er lukket, til man åbner det)
  const knapper = await O(() => document.querySelectorAll('#kosmos [data-gaa="opdagelser:tycho"]').length);
  await O(() => document.querySelector('#kosmos #kosmosCitat [data-gaa="opdagelser:tycho"], #kosmos [data-gaa="opdagelser:tycho"]').click());
  const tilbage = await vent(page, () => location.hash === '#opdagelser' && atomlabTest.opdagelser?.vist()?.bog === 'tycho', null, 15000);
  tjek('Gør det selv: "Se en stjerne eksplodere" åbner Hvid dværg i Kosmos, og "Læs Tychos bog" (citatet og "Hvem har set en?") åbner bogen igen',
    iKosmos && knapper >= 2 && tilbage, JSON.stringify({ iKosmos, knapper }));
  await ctx.close();
}

// Rømers gåde, tidsskriftet og "Om Rømer" (R3, test 6): forordet, Jorden trækkes fra august til 9. november (de nye perler er
// gyldne), et forkert tal ryster, et tryk på snoren tæller, 10 er rigtigt, så fra H til E giver 16½, og løsningen gemmes med
// "Og i dag?". Videre til tidsskriftet: fire faner, listen er latin og s. 894 har 9. november, og stien ender i "Om Rømer",
// hvor Gør det selv åbner Jupiter → Månerne med kameraet ude ved månerne, og kortet dér fører tilbage til bogen
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '#opdagelser');
  const O = (f, a) => page.evaluate(f, a);
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('roemer'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await O(() => { while (atomlabTest.opdagelser.vist().opslag !== 'gaaden' && atomlabTest.opdagelser.bladr(1)); });
  await vent(page, () => atomlabTest.opdagelser.scene()?.tilstand);
  const g = () => O(() => atomlabTest.opdagelser.scene().tilstand());
  const forord = await g();
  await page.click('#opdBog .ag-forord-knap');
  const start = await g();
  // Jorden trækkes med musen et stykke langs banen (mod uret), og et tryk sender den resten af vejen
  const jord = await page.locator('#opdBog .rg-jord').boundingBox();
  const sol = await O(() => { const r = document.querySelector('#opdBog .rg-kort').getBoundingClientRect(); const c = document.querySelector('#opdBog .rg-sol'); return { x: r.left + Number(c.getAttribute('cx')), y: r.top + Number(c.getAttribute('cy')) }; });
  await page.mouse.move(jord.x + jord.width / 2, jord.y + jord.height / 2);
  await page.mouse.down();
  const r = Math.hypot(jord.x + jord.width / 2 - sol.x, jord.y + jord.height / 2 - sol.y);
  for (const v of [40, 55, 70]) await page.mouse.move(sol.x + r * Math.cos(v * Math.PI / 180), sol.y - r * Math.sin(v * Math.PI / 180), { steps: 3 });
  await page.mouse.up();
  const trukket = await g();
  await page.click('#opdBog .rg-jord');
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().fase === 'tæl', null, 6000);
  const nov = await g();
  await O(() => atomlabTest.opdagelser.scene().tæl(9));
  await page.click('#opdBog .rg-svar');
  const forkert = await g();
  await O(() => atomlabTest.opdagelser.scene().tæl(0));
  for (let i = 0; i < 10; i++) await O(() => atomlabTest.opdagelser.scene().tryk());
  const talt = await g();
  await page.click('#opdBog .rg-svar');
  const løst1 = await g();
  await page.click('#opdBog .rg-del-to');
  const h = await g();
  // Gættet i del to: Et tryk viser ikke svaret, og det kommer, når perlerne er talt (25. december 2026)
  await page.click('#opdBog .rg-gæt [data-gæt="1"]');
  const gættet = await g();
  await page.click('#opdBog .rg-jord');
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().fase === 'løst', null, 15000);
  const e = await g();
  const efter = { gemt: await O(() => localStorage.getItem('atomlabOpdagelserGaader')), idag: await O(() => document.querySelector('#opdBog .tg-idag')?.textContent ?? '') };
  tjek('Rømers gåde: forordet, Jorden trækkes fra august (36 perler) til 9. november (46, de 10 nye er gyldne), et forkert tal ryster, 10 tryk på snoren er rigtigt, og fra H til E kommer 16½ til (med svaret på gættet)',
    forord.forord && !start.forord && start.fase === 'aug' && start.perler === 36 && start.gyldne === 0 && trukket.fase === 'aug' && trukket.dag > 74 && trukket.gyldne > 0 && trukket.gyldne < 10
    && nov.perler === 46 && nov.gyldne === 10 && forkert.fase === 'tæl' && /Tæl igen/.test(forkert.linje) && talt.talt === 10 && løst1.fase === 'løst1' && /^10 minutter, som Rømer sagde/.test(løst1.linje)
    && h.fase === 'he' && h.gæt === -1 && gættet.fase === 'he' && gættet.gæt === 1 && !/omvendt|16½/.test(gættet.under) && /Dit gæt: For få\. Det var lige omvendt/.test(e.under) && h.perler === 35 && e.gyldne === 16 && e.halv && /^16½ minut/.test(e.linje) && e.løst && /roemer/.test(efter.gemt ?? '') && /16 min 38 s/.test(efter.idag),
    JSON.stringify({ forord, start, trukket, nov, forkert, talt, løst1, h, gættet, e, efter }));
  // "Se det hele i tidsskriftet fra 1677 ›" bladrer til tidsskriftet
  await page.click('#opdBog .tg-videre');
  const hentet = await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'tidsskriftet' && atomlabTest.opdagelser.scene()?.hentet(), null, 15000);
  const faner = await O(() => [...document.querySelectorAll('#opdBog .bs-fane')].map((f) => f.textContent));
  await page.click('#opdBog .bs-fane >> text=Beviset');
  await vent(page, () => atomlabTest.opdagelser.scene()?.side() === 's894' && atomlabTest.opdagelser.scene().hentet(), null, 15000);
  await page.click('#opdBog .bs-sted-knap[data-sted="november"]');
  const bevis = await O(() => ({ engelsk: document.querySelector('#opdBog .bs-forklaring .bs-latin')?.textContent ?? '', lang: document.querySelector('#opdBog .bs-forklaring .bs-latin')?.lang, dansk: document.querySelector('#opdBog .bs-forklaring .bs-dansk')?.textContent ?? '' }));
  await page.click('#opdBog .bs-fane >> text=Listen');
  await vent(page, () => atomlabTest.opdagelser.scene()?.side() === 'liste' && atomlabTest.opdagelser.scene().hentet(), null, 15000);
  await page.click('#opdBog .bs-sted-knap[data-sted="nov9"]');
  const liste = await O(() => ({ mærke: document.querySelector('#opdBog .bs-forklaring .bs-mærke')?.textContent, lang: document.querySelector('#opdBog .bs-forklaring .bs-latin')?.lang, videre: (() => { const r = document.querySelector('#opdBog > .bog-ramme:not(.bog-blad)'); const v = r.querySelector('.bs-videre'); return v && !v.hidden ? v.textContent : `${r.querySelector('.bs-sidst')?.textContent} ${r.querySelector('.bog-næste-knap')?.textContent}`; })() }));
  await page.click('#opdBog > .bog-ramme:not(.bog-blad) .bs-videre:not([hidden]), #opdBog > .bog-ramme:not(.bog-blad) .bs-sidste-side .bog-næste-knap');
  const om = await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'om' && document.querySelector('#opdBog .bo-knap[data-gaa="solsystem:jupiter:maaner"]') && document.querySelector('#opdBog .bo-knap-linje'));
  tjek('Rømers tidsskrift fra 1677: fire faner, s. 894 viser 9. november på engelsk med dansk, listen er latin, og "Men troede de ham? ›" går til "Om Rømer" med "Se Io forsvinde i Jupiters skygge ›"',
    hentet && faner.join('|') === 'Spørgsmålet|Tegningen|Beviset|Listen' && /9th of November/.test(bevis.engelsk) && bevis.lang === 'en' && /10 minutter senere/.test(bevis.dansk)
    && liste.mærke === 'Latin' && liste.lang === 'la' && liste.videre === 'Men troede de ham? Næste side Om Rømer ›' && om, JSON.stringify({ faner, bevis, liste }));
  // Gør det selv: Jupiter → Månerne, hvor kameraet står ude ved månerne (ikke tæt på Jupiter), og kortet fører tilbage
  await page.click('#opdBog .bo-knap');
  const iSolsystem = await vent(page, () => location.hash === '#solsystem' && atomlabTest.solsystem?.valgt?.() === 'jupiter' && atomlabTest.solsystem.sted?.() === 'maaner', null, 30000);
  const ude = await vent(page, () => Math.hypot(...atomlabTest.solsystem.kamera()) > 300, null, 15000);
  const kort = await O(() => atomlabTest.solsystem.side().emner.map((x) => x.titel));
  await O(() => document.querySelector('#solsystem [data-gaa="opdagelser:roemer"]').click());
  const tilbage = await vent(page, () => location.hash === '#opdagelser' && atomlabTest.opdagelser?.vist()?.bog === 'roemer', null, 15000);
  tjek('Gør det selv: "Se Io forsvinde i Jupiters skygge" åbner Jupiter → Månerne med kameraet ude ved månerne, og kortet "Hvordan ved man, at lyset bruger tid?" åbner Rømers bog igen',
    iSolsystem && ude && kort.includes('Hvordan ved man, at lyset bruger tid?') && tilbage, JSON.stringify({ iSolsystem, ude, kort }));
  await ctx.close();
}

// Galileis gåde, bogen fra 1610 og "Om Galilei" (G3, test 6): forordet, Io trækkes med musen for langt ud (snoren er for kort, og
// den ryger hjem) og så hen på sin prik, Callisto lægges med to tryk, en prik uden måne siges, og den 15. løses. Den 7. er
// Europa ikke ved Jupiter, men deler prik med Io. Den 10. kan Io ikke nå nogen prik og lægges på Jupiter. "Slip dem løs" lader
// månerne gå rundt. Så bogen (fem faner) og "Om Galilei", hvor Gør det selv åbner Jupiter → Månerne, og kortet fører tilbage
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '#opdagelser');
  const O = (f, a) => page.evaluate(f, a);
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('galilei'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await O(() => { while (atomlabTest.opdagelser.vist().opslag !== 'gaaden' && atomlabTest.opdagelser.bladr(1)); });
  await vent(page, () => atomlabTest.opdagelser.scene()?.visGåden);
  const g = () => O(() => atomlabTest.opdagelser.scene().tilstand());
  const læg = (navn, s) => O(([n, x]) => atomlabTest.opdagelser.scene().læg(n, x), [navn, s]);
  const sted = (s) => O((x) => atomlabTest.opdagelser.scene().sted(x), s);
  const trækTil = async (navn, s) => {
    const b = await page.locator(`#opdBog .gg-brik[data-maane="${navn}"]`).boundingBox(), p = await sted(s);
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await page.mouse.down();
    await page.mouse.move(p.x, p.y + 60, { steps: 4 });
    await page.mouse.move(p.x, p.y, { steps: 4 });
    await page.mouse.up();
  };
  const forord = await g();
  await page.click('#opdBog .ag-forord-knap');
  await page.waitForTimeout(500);
  const start = await g();
  await trækTil('Io', 3);
  const kort = await g();
  const hjemme = await vent(page, () => atomlabTest.opdagelser.scene().tilstand().steder.Io === 'brik', null, 6000);
  await trækTil('Io', 0);
  const io = await g();
  await page.click('#opdBog .gg-brik[data-maane="Callisto"]');
  const valgt = await g();
  const c = await sted(3);
  await page.mouse.click(c.x, c.y);
  await læg('Ganymedes', 0);
  await læg('Europa', 1);
  const tom = await g();
  await læg('Ganymedes', 2);
  const nat15 = await g();
  tjek('Galileis gåde: forordet, Io\'s snor er for kort til den yderste prik, og den ryger hjem, men når den inderste. Et tryk på Callisto og på prikken virker også, en prik uden måne siges, og den 15. løses',
    forord.forord && !start.forord && start.dag === 15 && kort.valg.Io === undefined && /for kort/.test(kort.linje) && hjemme && io.valg.Io === 0 && valgt.valgt === 'Callisto'
    && tom.valg.Callisto === 3 && tom.fase === 'spil' && /prik uden måne/.test(tom.linje) && nat15.fase === 'løst' && /kun være Callisto/.test(nat15.linje), JSON.stringify({ start, kort, hjemme, io, valgt, tom, nat15 }));
  await page.click('#opdBog .gg-næste');
  for (const [n, s] of [['Callisto', 0], ['Ganymedes', 2], ['Io', 1], ['Europa', 'jupiter']]) await læg(n, s);
  const vedJ = await g();
  await læg('Europa', 1);
  const nat7 = await g();
  await page.click('#opdBog .gg-næste');
  for (const [n, s] of [['Io', 1], ['Io', 1], ['Callisto', 0], ['Ganymedes', 1], ['Europa', 1]]) { await læg(n, s); if (n === 'Io') await page.waitForTimeout(50); }
  const før10 = await g();
  await læg('Io', 1);
  const vink = await g();
  await læg('Io', 'jupiter');
  const nat10 = { ...(await g()), knap: await O(() => document.querySelector('#opdBog .gg-næste').textContent), gemt: await O(() => localStorage.getItem('atomlabOpdagelserGaader')) };
  await page.click('#opdBog .gg-næste');
  const går = await vent(page, () => atomlabTest.opdagelser.scene().tilstand().fase === 'fri' && atomlabTest.opdagelser.scene().tilstand().timer > 5, null, 8000);
  const idag = await O(() => document.querySelector('#opdBog .tg-idag')?.textContent ?? '');
  tjek('Galileis gåde: den 7. deler Io og Europa en prik (Europa er ikke ved Jupiter), den 10. kan Io kun være ved Jupiter, løsningen gemmes, og "Slip dem løs" lader månerne gå rundt med "Kan man se det i dag?"',
    vedJ.dag === 7 && vedJ.fase === 'spil' && /Europa var ikke ved Jupiter/.test(vedJ.linje) && nat7.fase === 'løst' && /To måner i én prik/.test(nat7.linje)
    && før10.dag === 10 && før10.fase === 'spil' && /Læg den på Jupiter/.test(vink.linje) && nat10.fase === 'løst' && nat10.løst && nat10.knap === 'Slip dem løs ›' && /galilei/.test(nat10.gemt ?? '') && går && /håndkikkert/.test(idag),
    JSON.stringify({ vedJ, nat7, før10, vink, nat10, går, idag }));
  await page.click('#opdBog .tg-videre');
  const hentet = await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'bogen' && atomlabTest.opdagelser.scene()?.hentet(), null, 15000);
  const faner = await O(() => [...document.querySelectorAll('#opdBog .bs-fane')].map((f) => f.textContent));
  await page.click('#opdBog .bs-sted-knap[data-sted="stjerner"]');
  const latin = await O(() => ({ latin: document.querySelector('#opdBog .bs-forklaring .bs-latin')?.textContent ?? '', lang: document.querySelector('#opdBog .bs-forklaring .bs-latin')?.lang, dansk: document.querySelector('#opdBog .bs-forklaring .bs-dansk')?.textContent ?? '' }));
  await page.click('#opdBog .bs-fane >> text=Slutningen');
  await vent(page, () => atomlabTest.opdagelser.scene()?.side() === 's28f' && atomlabTest.opdagelser.scene().hentet(), null, 15000);
  await page.click('#opdBog > .bog-ramme:not(.bog-blad) .bs-sidste-side .bog-næste-knap');
  const om = await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'om' && document.querySelector('#opdBog .bo-knap[data-gaa="solsystem:jupiter:maaner"]'));
  await page.click('#opdBog .bo-knap');
  const iSolsystem = await vent(page, () => location.hash === '#solsystem' && atomlabTest.solsystem?.valgt?.() === 'jupiter' && atomlabTest.solsystem.sted?.() === 'maaner', null, 30000);
  const links = await O(() => document.querySelectorAll('#solsystem [data-gaa="opdagelser:galilei"]').length);
  await O(() => document.querySelector('#solsystem [data-gaa="opdagelser:galilei"]').click());
  const tilbage = await vent(page, () => location.hash === '#opdagelser' && atomlabTest.opdagelser?.vist()?.bog === 'galilei', null, 15000);
  tjek('Bogen fra 1610: fem faner, den første nat på latin og dansk, slutningen fører til "Om Galilei", Gør det selv åbner Jupiter → Månerne, og kortet og citatet dér fører tilbage til bogen',
    hentet && faner.join('|') === '7. januar|8.-10. januar|11. januar|13. januar|Slutningen' && /septima Ianuarii/.test(latin.latin) && latin.lang === 'la' && /tre små stjerner/.test(latin.dansk) && om && iSolsystem && links === 2 && tilbage,
    JSON.stringify({ hentet, faner, latin, om, iSolsystem, links, tilbage }));
  await ctx.close();
}

// Betelgeuse (20. november 2026): "Om Tycho" har et stille link under Gør det selv, der åbner fænomenet Betelgeuse
// eksploderer i Kosmos, og adressen #kosmos:betelgeuse åbner det direkte som første skærm
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '#opdagelser');
  const O = (f, a) => page.evaluate(f, a);
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('tycho'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await O(() => { for (let i = 0; i < 4; i++) atomlabTest.opdagelser.bladr(1); });
  const ekstra = await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'om' && document.querySelector('#opdBog .bo-ekstra[data-gaa="kosmos:betelgeuse"]'), null, 8000);
  const stille = await O(() => { const b = document.querySelector('#opdBog .bo-ekstra'), v = document.querySelector('#opdBog .bo-knap'); return b && v && getComputedStyle(b).backgroundColor !== getComputedStyle(v).backgroundColor && b.getBoundingClientRect().height >= 44; });
  await page.click('#opdBog .bo-ekstra');
  const iKosmos = await vent(page, () => location.hash === '#kosmos' && atomlabTest.kosmos?.valgt?.() === 'betelgeuse' && atomlabTest.kosmos.fænomen()?.set?.(), null, 30000);
  await ctx.close();
  const anden = await nySide({ viewport: { width: 1280, height: 800 } }, '#kosmos:betelgeuse');
  const direkte = await vent(anden.page, () => location.hash === '#kosmos' && atomlabTest.kosmos?.valgt?.() === 'betelgeuse' && atomlabTest.kosmos.fænomen()?.set?.(), null, 30000);
  await anden.ctx.close();
  tjek('"Om Tycho": "Sådan ville en ny stjerne se ud i dag: Betelgeuse ›" er et stille link, der åbner Betelgeuse eksploderer i Kosmos, og #kosmos:betelgeuse virker som første adresse',
    ekstra && stille && iKosmos && direkte, JSON.stringify({ ekstra: !!ekstra, stille, iKosmos, direkte }));
}

// Einsteins ligning om tiden (E3, test 7): Skanningen af s. 904 hentes først dér, et glødende sted viser tysk og dansk, kontakten "Sat tekst" viser de samme linjer
// med de samme steder og huskes, når bogen åbnes igen, "Led for led" går gennem de otte led til uret fra turen (9,9), et tryk
// på V i ligningen vælger lysets fart, og "Regn selv" ryster ved et forkert svar og giver 4,3 sekunder ved det rigtige
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '#opdagelser');
  const O = (f, a) => page.evaluate(f, a);
  const sider = [];
  page.on('request', (r) => { const m = r.url().match(/einstein-(s\d+)\.webp/); if (m) sider.push(m[1]); });
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('einstein'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  const førSiden = sider.length;
  await O(() => { const v = atomlabTest.opdagelser; while (v.vist().opslag !== 'tiden' && v.bladr(1)); });
  const hentet = await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'tiden' && atomlabTest.opdagelser.scene()?.hentet?.(), null, 15000);
  const glød = await O(() => [...document.querySelectorAll('#opdBog .bs-glød')].map((g) => g.dataset.sted));
  await page.click('#opdBog .bs-glød[data-sted="rundturen"] >> nth=1');
  const forklaring = await O(() => ({
    sted: atomlabTest.opdagelser.scene().sted(),
    tysk: document.querySelector('#opdBog .bs-forklaring .bs-latin')?.textContent,
    dansk: document.querySelector('#opdBog .bs-forklaring .bs-dansk')?.textContent,
    lukket: [...document.querySelectorAll('#opdBog .bog-ligning-opslag details')].every((d) => !d.open),
    forord: document.querySelector('#opdBog .lg-forord-tekst')?.textContent,
  }));
  tjek('Einsteins ligning: s. 904 hentes først ved opslaget "1905: Tiden", og et glødende sted viser tysk og dansk med lagene lukkede',
    hentet && førSiden === 0 && sider[0] === 's904' && glød.filter((g, i, a) => a.indexOf(g) === i).join() === 'formlen,rundturen' && forklaring.sted === 'rundturen'
    && forklaring.tysk?.includes('zurückkommt') && forklaring.dansk?.includes('bagud') && forklaring.lukket && /side 904/.test(forklaring.forord), JSON.stringify({ førSiden, sider, glød, forklaring }));
  // Kontakten: den sætte tekst har de samme linjer og steder, og valget huskes for bogen
  await page.click('#opdBog .lg-valg[data-visning="sat"]');
  const sat = await O(() => ({
    vist: getComputedStyle(document.querySelector('#opdBog .lg-sat')).display !== 'none' && getComputedStyle(document.querySelector('#opdBog .lg-skanning')).display === 'none',
    linjer: document.querySelectorAll('#opdBog .lg-sat .lg-linje').length,
    formler: document.querySelectorAll('#opdBog .lg-sat .lg-formel').length,
    steder: [...document.querySelectorAll('#opdBog .lg-sat-sted')].map((k) => k.dataset.sted),
    valgt: document.querySelector('#opdBog .lg-sat-sted[data-sted="rundturen"]')?.getAttribute('aria-pressed'),
    gemt: localStorage.getItem('atomlabBogSide'),
  }));
  await page.click('#opdBog .lg-sat-sted[data-sted="formlen"]');
  const satSted = await O(() => atomlabTest.opdagelser.scene().sted());
  await O(() => atomlabTest.opdagelser.hylden());
  await O(() => atomlabTest.opdagelser.åbn('einstein'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await O(() => { const v = atomlabTest.opdagelser; while (v.vist().opslag !== 'tiden' && v.bladr(1)); });
  const igen = await O(() => atomlabTest.opdagelser.scene()?.visning());
  tjek('Einsteins ligning: "Sat tekst" viser s. 904 med 33 linjer, tre formler og de samme to steder (et tryk vælger stedet), og valget huskes, når bogen åbnes igen',
    sat.vist && sat.linjer === 33 && sat.formler === 3 && sat.steder.join() === 'formlen,rundturen' && sat.valgt === 'true' && satSted === 'formlen'
    && JSON.parse(sat.gemt ?? '{}').einstein === 'sat' && igen === 'sat', JSON.stringify({ sat, satSted, igen }));
  // Led for led, så regnestykket (8. december 2026): Ligningen bliver selv til regnestykket med 87 % (standard). Det kører af
  // sig selv, og "Næste trin ›" går ét trin frem. Trinene kommer i rækkefølge, og svaret passer med uret "Fløjet" (9,9 s)
  const led = [];
  for (let i = 0; i < 9; i++) { await page.click('#opdBog .lg-led-næste'); led.push(await O(() => atomlabTest.opdagelser.scene().led())); }
  const r0 = await O(() => atomlabTest.opdagelser.scene().regnestykke());
  const kørteSelv = await vent(page, () => atomlabTest.opdagelser.scene().regnestykke()?.nr >= 1, null, 4000);
  const linjer = [];
  for (let i = 0; i < 6 && !(await O(() => atomlabTest.opdagelser.scene().regnestykke().nr === 5)); i++) {
    linjer.push(await O(() => atomlabTest.opdagelser.scene().regnestykke()));
    await page.click('#opdBog .lg-led-næste');
  }
  const r5 = await O(() => ({ ...atomlabTest.opdagelser.scene().regnestykke(), knap: document.querySelector('#opdBog .lg-led-næste').textContent, lyser: !!document.querySelector('#opdBog .lg-stor.lg-svaret .lg-f-svar'), farver: [document.querySelector('#opdBog .lg-stor .lg-f-t'), document.querySelector('#opdBog .lg-stor .lg-f-svar')].map((e) => e && getComputedStyle(e).color) }));
  const iRækkefølge = linjer.map((x) => x.nr).every((n, i, a) => i === 0 || n === a[i - 1] + 1);
  tjek('Einsteins ligning: "Led for led" går gennem t, τ, v, V, v/V, (v/V)², 1 − (v/V)² og √, og så bliver ligningen selv til regnestykket: det kører af sig selv, "Næste trin ›" går frem i rækkefølge, og svaret 9,9 s lyser op og passer med uret fra turen',
    led.join() === 't,tau,v,V,brok,kvadrat,enminus,rod,slut' && r0?.nr === 0 && r0.antal === 6 && r0.kører && kørteSelv && iRækkefølge
    && r5.nr === 5 && /9,9 s/.test(r5.linje) && /Fløjet/.test(r5.tekst) && r5.knap === 'Forfra ›' && r5.lyser && r5.farver[0] !== r5.farver[1], JSON.stringify({ led, r0, linjer, r5 }));
  // Frem og tilbage (jeres ønske 11. december 2026): "‹ Forrige trin" viser trinet før igen og stopper kørslen, piletasterne
  // går et trin frem eller tilbage uden at bladre, "‹ Forrige trin" er grå ved bogstaverne, og "↻ Se det igen" kører
  // regnestykket af sig selv fra bogstaverne igen. Knapperne er mindst 44 px høje
  const knapper = await O(() => ['.lg-trin-forrige', '.lg-led-næste', '.lg-trin-igen'].map((k) => { const e = document.querySelector(`#opdBog ${k}`); return e && !e.hidden ? Math.round(e.getBoundingClientRect().height) : 0; }));
  await page.click('#opdBog .lg-trin-forrige');
  const før4 = await O(() => atomlabTest.opdagelser.scene().regnestykke());
  await page.keyboard.press('ArrowLeft');
  const pilV = await O(() => ({ nr: atomlabTest.opdagelser.scene().regnestykke().nr, side: atomlabTest.opdagelser.vist().opslag }));
  await page.keyboard.press('ArrowRight');
  const pilH = await O(() => ({ nr: atomlabTest.opdagelser.scene().regnestykke().nr, side: atomlabTest.opdagelser.vist().opslag }));
  for (let i = 0; i < 4; i++) await O(() => atomlabTest.opdagelser.scene().forrigeTrin());
  const ved0 = await O(() => ({ nr: atomlabTest.opdagelser.scene().regnestykke().nr, grå: document.querySelector('#opdBog .lg-trin-forrige').disabled }));
  await page.click('#opdBog .lg-trin-igen');
  const igenStart = await O(() => atomlabTest.opdagelser.scene().regnestykke());
  const igenKører = await vent(page, () => atomlabTest.opdagelser.scene().regnestykke()?.nr >= 1, null, 4000);
  // Kun til fejlbeskeden (set rød én gang 24. december 2026, ikke genskabt): nr 0 og kører = timeren var sen, nr 1 = testen så
  // det for sent, kører ikke = programmet stoppede
  const igenEfter = await O(() => atomlabTest.opdagelser.scene().regnestykke());
  const ens4 = linjer.find((x) => x.nr === 4)?.linje;
  tjek('Einsteins ligning: "‹ Forrige trin" viser trin 4 igen og stopper kørslen, ← og → går et trin uden at bladre, "‹ Forrige trin" er grå ved bogstaverne, "↻ Se det igen" kører fra bogstaverne af sig selv, og knapperne er mindst 44 px',
    knapper.every((h) => h >= 44) && før4.nr === 4 && før4.linje === ens4 && !før4.kører && pilV.nr === 3 && pilV.side === 'tiden' && pilH.nr === 4 && pilH.side === 'tiden'
    && ved0.nr === 0 && ved0.grå && igenStart.nr === 0 && igenStart.kører && igenKører, JSON.stringify({ knapper, før4, ens4, pilV, pilH, ved0, igenStart, igenKører, igenEfter }));
  // En anden fart (50 %), trin for trin: 0,25, 0,75, 0,866 og 17,3 s
  await page.click('#opdBog .lg-fart[data-fart="0.5"]');
  const halv = [];
  for (let i = 0; i < 5; i++) { await O(() => atomlabTest.opdagelser.scene().næsteTrin()); halv.push(await O(() => atomlabTest.opdagelser.scene().regnestykke().linje)); }
  await ståStille(page);
  const storMål = await O(() => { const s = document.querySelector('#opdBog .lg-stor'); return [s.scrollWidth, s.clientWidth, document.querySelectorAll('#opdBog .lg-stor').length]; });
  const overKant = storMål[0] > storMål[1] + 1;
  // Forfra: tilbage til bogstaverne og Led for led, og et tryk på V lyser V op med "I dag skriver man c"
  await page.click('#opdBog .lg-led-næste');
  await ståStille(page);
  await page.click('#opdBog .lg-stor [data-led="V"]');
  const v = await O(() => ({ led: atomlabTest.opdagelser.scene().led(), regn: atomlabTest.opdagelser.scene().regnestykke(), lyser: [...document.querySelectorAll('#opdBog .lg-stor .lg-lyser')].map((e) => e.dataset.led), tekst: document.querySelector('#opdBog .lg-led')?.textContent }));
  tjek('Einsteins ligning: 50 % giver 0,5 i ligningen, så 0,25, 0,75, ca. 0,866 og 17,3 s, linjen går ikke ud over kassen, og "Forfra ›" giver bogstaverne igen, hvor et tryk på V lyser V op med "I dag skriver man c"',
    /0,5\)/.test(halv[0]) && /0,25/.test(halv[1]) && /0,75/.test(halv[2]) && /≈.*0,866/.test(halv[3]) && /≈ ?17,3 s/.test(halv[4]) && !overKant
    && v.led === 'V' && v.regn === null && v.lyser.join() === 'V' && /Lysets fart/.test(v.tekst) && /skriver man c/.test(v.tekst), JSON.stringify({ halv, overKant, storMål, v }));
  // Regn selv: tallene står inde i formlen og skifter, når man trykker
  await page.click('#opdBog .lg-regn > summary');
  const åbnetRegn = Date.now();
  await vent(page, () => /0,01/.test(atomlabTest.opdagelser.scene().regnFormel()), null, 6000);
  const bogstavTid = Date.now() - åbnetRegn;
  const f0 = await O(() => atomlabTest.opdagelser.scene().regnFormel());
  await page.click('#opdBog .lg-regn-knap');
  const f1 = await O(() => atomlabTest.opdagelser.scene().regnFormel());
  await page.click('#opdBog .lg-regn-knap');
  const f2 = await O(() => ({ formel: atomlabTest.opdagelser.scene().regnFormel(), under: document.querySelector('#opdBog .lg-regn-tekst')?.textContent }));
  // "‹ Forrige trin" i Regn selv: formlen fra trinet før står igen, og "Næste" fører frem til spørgsmålet igen
  await page.click('#opdBog .lg-regn-forrige');
  const fTilbage = await O(() => ({ formel: atomlabTest.opdagelser.scene().regnFormel(), trin: atomlabTest.opdagelser.scene().regn().trin }));
  await page.click('#opdBog .lg-regn-knap');
  tjek('Einsteins ligning: "Regn selv" viser bogstaverne ca. 2 s, før tallene glider ind (før 0,7 s), og "‹ Forrige trin" viser formlen fra trinet før (½ · 0,0001)',
    bogstavTid > 1700 && fTilbage.trin === 1 && /½·0,0001/.test(fTilbage.formel.replace(/\s/g, '')) && await O(() => atomlabTest.opdagelser.scene().regn().trin === 2), JSON.stringify({ bogstavTid, fTilbage }));
  await page.click('#opdBog .lg-svar >> text=43 sekunder');
  const forkert = await O(() => ({ vink: document.querySelector('#opdBog .lg-regn-svar')?.textContent, trin: document.querySelectorAll('#opdBog .lg-regn-trin li').length }));
  await page.click('#opdBog .lg-svar >> text=4,3 sekunder');
  const rigtigt = await O(() => ({ svar: document.querySelector('#opdBog .lg-regn-svar')?.textContent, låst: [...document.querySelectorAll('#opdBog .lg-svar')].every((k) => k.disabled), formel: atomlabTest.opdagelser.scene().regnFormel() }));
  tjek('Einsteins ligning: "Regn selv" har tallene inde i formlen (½ · (0,01)² → ½ · 0,0001 → 0,00005 · 86.400 s = ?), "43 sekunder" giver "For meget" og et vink, og "4,3 sekunder" sætter ≈ 4,3 s ind i formlen og giver svaret med 100 km/t',
    /½·\(0,01\)2/.test(f0.replace(/\s/g, '')) && /½·0,0001/.test(f1.replace(/\s/g, '')) && /0,00005·86\.400s=\?/.test(f2.formel.replace(/\s/g, '')) && /0,00005/.test(f2.under)
    && forkert.trin === 1 && /For meget/.test(forkert.vink) && /86\.400/.test(forkert.vink) && /4,3 sekunder om dagen/.test(rigtigt.svar) && /0,000 000 000 37/.test(rigtigt.svar) && rigtigt.låst && /≈4,3s/.test(rigtigt.formel.replace(/\s/g, '')),
    JSON.stringify({ f0, f1, f2, forkert, rigtigt }));
  await ctx.close();
}

// Einsteins energi og tyngde (E4, test 7): Knappen videre i "1905: Tiden" fører til "1905: Energien", hvor s. 641 hentes først.
// Radium-stedet viser tysk og dansk, Led for led ender med E = mc² og tre masser, og "Regn selv" ryster ved "4 gram", giver
// 4 milliardtedele gram og Solen som del to. I "1915: Tyngden" (sidste opslag, ingen knap videre endnu) har den sætte s. 845
// 21 linjer og ti formler, skemaet har 16 felter, et felt på den skrå linje giver et vink, de seks dobbelte foldes, "16"
// ryster, og "10" giver "zehn Gleichungen". Linjen om, hvad man ikke kan, står fremme
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '#opdagelser');
  const O = (f, a) => page.evaluate(f, a);
  const sider = [];
  page.on('request', (r) => { const m = r.url().match(/einstein-(s\d+)\.webp/); if (m) sider.push(m[1]); });
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('einstein'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await O(() => { const v = atomlabTest.opdagelser; while (v.vist().opslag !== 'tiden' && v.bladr(1)); });
  await vent(page, () => atomlabTest.opdagelser.scene()?.hentet?.(), null, 15000);
  const videreTekst = await O(() => `${document.querySelector('#opdBog .lg-videre')?.textContent} ${document.querySelector('#opdBog > .bog-ramme:not(.bog-blad) .bog-næste-knap')?.textContent}`);
  await page.click('#opdBog > .bog-ramme:not(.bog-blad) .bog-næste-knap');
  const energi = await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'energien' && atomlabTest.opdagelser.scene()?.hentet?.() && !document.querySelector('#opdBog .bog-blad'), null, 15000);
  await page.click('#opdBog .bs-glød[data-sted="radium"]');
  const radium = await O(() => ({ tysk: document.querySelector('#opdBog .bs-forklaring .bs-latin')?.textContent, dansk: document.querySelector('#opdBog .bs-forklaring .bs-dansk')?.textContent, fagord: [...document.querySelectorAll('#opdBog .lg-forord-tekst .fagord')].map((f) => f.dataset.ord) }));
  tjek('Einsteins energi: "Tre måneder senere … Hvad med massen?" og "Næste side: 1905: Energien ›" i "1905: Tiden" fører til "1905: Energien", hvor s. 641 hentes, radium-stedet viser tysk og dansk, og forordet forklarer ordet masse',
    /Hvad med massen\?/.test(videreTekst) && /Næste side 1905: Energien ›/.test(videreTekst) && energi && sider.includes('s641') && sider.indexOf('s641') > sider.indexOf('s904') && /Radiumsalzen/.test(radium.tysk) && /radiumsalte/.test(radium.dansk) && radium.fagord.join() === 'masse',
    JSON.stringify({ videreTekst, sider, radium }));
  const led = [];
  for (let i = 0; i < 6; i++) { await page.click('#opdBog .lg-led-næste'); led.push(await O(() => atomlabTest.opdagelser.scene().led())); }
  const intro = await O(() => document.querySelector('#opdBog .lg-led')?.textContent);
  for (let i = 0; i < 3; i++) await O(() => atomlabTest.opdagelser.scene().næsteTrin());
  const slut1 = await O(() => atomlabTest.opdagelser.scene().regnestykke());
  await page.click('#opdBog .lg-fart[data-valg="2"]');
  for (let i = 0; i < 3; i++) await O(() => atomlabTest.opdagelser.scene().næsteTrin());
  const slutKg = await O(() => atomlabTest.opdagelser.scene().regnestykke());
  await page.click('#opdBog .lg-led-næste'); // Forfra: bogstaverne igen
  await page.waitForTimeout(500);
  await page.click('#opdBog .lg-stor [data-led="L"]');
  const l = await O(() => ({ led: atomlabTest.opdagelser.scene().led(), lyser: [...document.querySelectorAll('#opdBog .lg-stor .lg-lyser')].map((e) => e.dataset.led) }));
  tjek('Einsteins energi: "Led for led" går gennem L, V², L/V², Masse og 9 · 10²⁰ til E = mc², der bliver til regnestykket med 1 gram (90.000.000.000.000 J, ca. 28.500 år for lampen), 1 kg giver 28,5 millioner år, og efter "Forfra" lyser et tryk på L op',
    led.join() === 'L,V2,brok,masse,tal,slut' && /E = mc/.test(intro) && slut1.nr === 3 && /90\.000\.000\.000\.000 J/.test(slut1.linje) && /28\.500 år/.test(slut1.tekst) && /28,5 millioner år/.test(slutKg.tekst) && l.led === 'L' && l.lyser.join() === 'L', JSON.stringify({ led, intro, slut1, slutKg, l }));
  await page.click('#opdBog .lg-regn > summary');
  await page.click('#opdBog .lg-regn-knap');
  await page.click('#opdBog .lg-regn-knap');
  const under = await O(() => ({ tekst: document.querySelector('#opdBog .lg-regn-tekst')?.textContent, formel: atomlabTest.opdagelser.scene().regnFormel() }));
  await page.click('#opdBog .lg-svar >> text=4 gram');
  const forkert = { vink: await O(() => document.querySelector('#opdBog .lg-regn-svar')?.textContent), res: [under.tekst, under.formel] };
  await page.click('#opdBog .lg-svar >> text=4 milliardtedele gram');
  const rigtigt = await O(() => document.querySelector('#opdBog .lg-regn-svar')?.textContent);
  await page.click('#opdBog .lg-regn-del2');
  const sol = await O(() => document.querySelector('#opdBog .lg-regn-svar')?.textContent);
  tjek('Einsteins energi: "Regn selv" giver 360.000 joule og 0,000 000 000 004 kg, "4 gram" er for meget, "4 milliardtedele gram" giver radium, og del to giver Solens 4,3 milliarder kg i sekundet',
    /360\.000 ÷ 90/.test(forkert.res[0]) && /0,000 000 000 004 kg/.test(forkert.res[1]) && /For meget/.test(forkert.vink) && /4 milliardtedele gram/.test(rigtigt) && /radium/.test(rigtigt) && /4,3 milliarder kg/.test(sol),
    JSON.stringify({ forkert, rigtigt, sol }));
  // Tyngden: den sætte side, skemaet og svaret
  await page.click('#opdBog > .bog-ramme:not(.bog-blad) .bog-næste-knap');
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'tyngden' && atomlabTest.opdagelser.scene()?.sætVisning && !document.querySelector('#opdBog .bog-blad'), null, 5000);
  await O(() => atomlabTest.opdagelser.scene().sætVisning('sat'));
  const sat = await O(() => ({
    linjer: document.querySelectorAll('#opdBog .lg-sat .lg-linje').length,
    formler: document.querySelectorAll('#opdBog .lg-sat .lg-formel').length,
    numre: [...document.querySelectorAll('#opdBog .lg-sat .lg-fnr')].map((e) => e.textContent).join(),
    steder: [...document.querySelectorAll('#opdBog .lg-sat-sted')].map((k) => k.dataset.sted).join(),
    videre: `${document.querySelector('#opdBog .lg-videre')?.textContent} ${document.querySelector('#opdBog > .bog-ramme:not(.bog-blad) .bog-næste-knap')?.textContent}`,
    ikke: getComputedStyle(document.querySelector('#opdBog .lg-ikke')).display !== 'none' && /universitetet/.test(document.querySelector('#opdBog .lg-ikke').textContent),
    fagord: [...document.querySelectorAll('#opdBog .lg-forord-tekst .fagord')].map((f) => f.dataset.ord).join(),
  }));
  tjek('Einsteins tyngde: "Sat tekst" viser s. 845 med 21 linjer, ti formler med Einsteins numre og stederne "ti" og "stof", spørgsmålet videre er "Havde han ret?" med "Næste side: Om Einstein ›" (E5), linjen om universitetsmatematikken står fremme, og forordet forklarer feltligningen',
    sat.linjer === 21 && sat.formler === 10 && sat.numre === '(2),(3),(3a),(4),(2a),(5),(6),(3a),(7),(7a)' && sat.steder === 'ti,stof' && sat.videre === 'Havde han ret? Næste side Om Einstein ›' && sat.ikke && sat.fagord === 'feltligning', JSON.stringify(sat));
  await page.click('#opdBog .lg-regn > summary');
  const felter = await O(() => document.querySelectorAll('#opdBog .lg-felt').length);
  await page.click('#opdBog .lg-regn-knap');
  await page.click('#opdBog .lg-felt[data-i="3"][data-m="3"]');
  const skrå = await O(() => document.querySelector('#opdBog .lg-regn-svar')?.textContent);
  await page.click('#opdBog .lg-felt[data-i="1"][data-m="2"]');
  await page.click('#opdBog .lg-felt[data-i="4"][data-m="1"]'); // makkeren under den skrå linje virker også
  for (const [i, m] of [[1, 3], [2, 3], [2, 4], [3, 4]]) await page.click(`#opdBog .lg-felt[data-i="${i}"][data-m="${m}"]`);
  const foldet = await O(() => ({ regn: atomlabTest.opdagelser.scene().regn(), væk: document.querySelectorAll('#opdBog .lg-felt.lg-foldet').length, dobbelt: document.querySelectorAll('#opdBog .lg-felt.lg-dobbelt').length }));
  await page.click('#opdBog .lg-svar >> text=16');
  const for16 = await O(() => document.querySelector('#opdBog .lg-regn-svar')?.textContent);
  await page.click('#opdBog .lg-svar >> text=10');
  const svar = await O(() => document.querySelector('#opdBog .lg-regn-svar')?.textContent);
  tjek('Einsteins tyngde: skemaet har 16 felter, G₃₃ på den skrå linje giver et vink, de seks dobbelte foldes oven på deres makker, "16" er for mange, og "10" giver "zehn Gleichungen"',
    felter === 16 && /skrå linje/.test(skrå) && foldet.regn.foldet === 6 && foldet.regn.trin === 2 && foldet.væk === 6 && foldet.dobbelt === 6 && /For mange/.test(for16) && /zehn Gleichungen/.test(svar),
    JSON.stringify({ felter, skrå, foldet, for16, svar }));
  // "Om Einstein" (E5, test 7): "Havde han ret? ›" fører til bogens sidste opslag med to tal, de fire spørgsmål, Gør det
  // selv (Rejsen i tid) og det stille link til Sort hul. Et "Hvorfor?" åbner sit kort, og den vigtige knap åbner Rejsen i tid
  await page.click('#opdBog > .bog-ramme:not(.bog-blad) .bog-næste-knap');
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'om' && !document.querySelector('#opdBog .bog-blad'), null, 5000);
  const om = await O(() => ({
    nr: atomlabTest.opdagelser.vist().nr, antal: atomlabTest.opdagelser.vist().antal, sidste: document.querySelector('#opdBog .bog-pil[data-bladr="1"]').disabled,
    navn: document.querySelector('#opdBog .bo-navn')?.textContent, tal: document.querySelectorAll('#opdBog .bo-tal p').length,
    knap: document.querySelector('#opdBog .bo-knap')?.dataset.gaa, ekstra: document.querySelector('#opdBog .bo-ekstra')?.dataset.gaa,
    hvorfor: document.querySelectorAll('#opdBog button[data-bo-hvorfor]').length, lag: atomlabTest.opdagelser.scene()?.lag?.() ?? [],
  }));
  await page.click('#opdBog button[data-bo-hvorfor="2"]');
  const kort = await vent(page, () => /uendelig meget/.test(document.querySelector('.hvorfor-kort:not(.skjult)')?.textContent ?? ''), null, 3000);
  tjek('"Om Einstein": "Havde han ret? ›" fører til det sidste opslag med navnet, to tal, fire spørgsmål (lysets fart åbner sit kort), Rejsen i tid og Sort hul, og de to lag er lukkede',
    om.nr === om.antal - 1 && om.sidste && /1879-1955/.test(om.navn) && om.tal === 2 && om.knap === 'kosmos:tid' && om.ekstra === 'kosmos:sorthul' && om.hvorfor === 4
    && om.lag.length === 2 && om.lag.every((l) => !l.åben) && kort, JSON.stringify({ om, kort }));
  await page.click('#opdBog .bo-knap');
  const tid = await vent(page, () => location.hash === '#kosmos' && /Flyv/.test(document.querySelector('#kosmos')?.textContent ?? '') && /Tvillingen/.test(document.querySelector('#kosmos')?.textContent ?? ''), null, 20000);
  tjek('Gør det selv: "Send et ur på rejse ›" åbner Rejsen i tid med "Flyv" og tvillingen, som linjen siger', tid);
  await ctx.close();
}

// Links begge veje til Einsteins bog (E5, test 6): "Se Einsteins egen side fra 1905 ›" i Stjerneovnens foldeboks og
// citatet einsteinEnergi i Reaktoren åbner bogen ved opslaget "1905: Energien" (data-gaa="opdagelser:einstein:energien")
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '#fusion');
  const O = (f, a) => page.evaluate(f, a);
  await vent(page, () => !!document.querySelector('#fusion [data-gaa="opdagelser:einstein:energien"]'), null, 15000);
  await O(() => { document.querySelector('[data-lag="fus-energi"]').open = true; });
  await page.click('#fusion [data-gaa="opdagelser:einstein:energien"]');
  const fraOvnen = await vent(page, () => location.hash === '#opdagelser' && atomlabTest.opdagelser?.vist()?.bog === 'einstein' && atomlabTest.opdagelser.vist().opslag === 'energien', null, 15000);
  tjek('Stjerneovnen: "Se Einsteins egen side fra 1905 ›" åbner Einsteins bog ved "1905: Energien"', fraOvnen);
  // Bogen er åben: Et link med et andet opslag bladrer i den åbne bog
  await O(() => { const k = document.createElement('button'); k.dataset.gaa = 'opdagelser:einstein:tiden'; k.id = 'tmpLink'; document.body.append(k); });
  await O(() => document.getElementById('tmpLink').click()); // knappen ligger under lærredet, så klikket sendes direkte
  const iBogen = await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'tiden', null, 5000);
  tjek('et link med et opslag åbner også det opslag, når Opdagelserne allerede er fremme', iBogen);
  // Rumtid i Kosmos: "Einsteins egen side fra 1915 ›" under "Gå videre" åbner "1915: Tyngden"
  await O(() => { location.hash = '#kosmos:rumtid'; });
  const rumtid = await vent(page, () => !!document.querySelector('#kosmos [data-gaa="opdagelser:einstein:tyngden"]'), null, 15000);
  if (rumtid) await O(() => document.querySelector('#kosmos [data-gaa="opdagelser:einstein:tyngden"]').click());
  const fraRumtid = rumtid && await vent(page, () => location.hash === '#opdagelser' && atomlabTest.opdagelser.vist()?.opslag === 'tyngden', null, 15000);
  tjek('Rumtid: "Einsteins egen side fra 1915 ›" åbner Einsteins bog ved "1915: Tyngden"', fraRumtid);
  await ctx.close();
}

// Telefon og tablet på højkant som første skærm: forsiden kan ses uden at rulle (også "Begynd"), et stryg bladrer, og
// intet ligger uden for skærmen
for (const [navn, opsætning] of [
  ['telefon', { viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }],
  ['tablet på højkant', { viewport: { width: 768, height: 1024 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }],
  ['telefon på langs', { viewport: { width: 812, height: 375 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }],
]) {
  const { page, ctx } = await nySide(opsætning, '#opdagelser');
  await vent(page, påHylden, null, 15000);
  const hylde = await page.evaluate(() => {
    const r = [...document.querySelectorAll('#opdHylde [data-bog], #opdLinje')].map((e) => e.getBoundingClientRect());
    // Navnet på omslaget står over årstallet (fundet på en telefon med "TYCHO BRAHE" på to linjer, T3)
    const navneOverÅret = [...document.querySelectorAll('#opdHylde .opd-plads')].every((p) => {
      const n = p.querySelector('.opd-omslag-navn, .opd-ryg-navn')?.getBoundingClientRect(), å = p.querySelector('.opd-år').getBoundingClientRect();
      return !n || n.bottom <= å.top + 0.5;
    });
    // Navnet på omslaget står helt (Galilei G1: "HUYGE…" på et omslag på 100 px)
    const helNavn = [...document.querySelectorAll('#opdHylde .opd-omslag-navn')].every((e) => e.scrollWidth <= e.clientWidth + 0.5);
    return navneOverÅret && helNavn && r.every((x) => x.left >= 0 && x.right <= innerWidth + 0.5 && x.top >= 0 && x.bottom <= innerHeight + 0.5)
      && [...document.querySelectorAll('#opdHylde [data-bog]')].every((e) => e.getBoundingClientRect().width >= 44);
  });
  await page.evaluate(() => atomlabTest.opdagelser.åbn('huygens'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await page.waitForFunction(() => document.querySelector('#opdBog .bog-portræt img')?.complete, null, { timeout: 8000 }).catch(() => {});
  const bog = await page.evaluate(() => {
    const ramme = document.querySelector('#opdBog .bog-ramme').getBoundingClientRect();
    const knap = document.querySelector('#opdBog .bog-begynd').getBoundingClientRect();
    const knapper = [...document.querySelectorAll('#opdBog .bog-bund > button')].map((e) => e.getBoundingClientRect()).filter((x) => x.width); // "‹" og "Begynd ›"
    // Prikkerne (8. december 2026) står mellem pilene, hvor der er plads (ellers er de skjult)
    const prikker = [...document.querySelectorAll('#opdBog .bog-prik')].map((e) => e.getBoundingClientRect()).filter((x) => x.width);
    const inde = (x) => x.left >= 0 && x.right <= innerWidth + 0.5 && x.bottom <= innerHeight + 0.5;
    const alle = knapper.concat(prikker);
    return {
      begyndSes: knap.top >= ramme.bottom && knap.bottom <= innerHeight + 0.5,
      knapper: knapper.length === 2 && knapper.every((k) => inde(k) && k.height >= 44) && prikker.every(inde),
      overlap: alle.some((a, i) => alle.some((c, j) => i < j && a.right > c.left + 0.5 && c.right > a.left + 0.5 && a.bottom > c.top && c.bottom > a.top)),
      bred: document.documentElement.scrollWidth > innerWidth + 1,
    };
  });
  // Et vandret stryg med fingeren bladrer frem
  const r = await page.evaluate(() => { const b = document.querySelector('#opdBog .bog-ramme').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
  const cdp = await ctx.newCDPSession(page);
  const rør = (type, x) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: r.y }] });
  await rør('touchStart', r.x + 100);
  for (let i = 1; i <= 5; i++) await rør('touchMove', r.x + 100 - i * 40);
  await rør('touchEnd');
  const strøget = await vent(page, () => atomlabTest.opdagelser.vist()?.nr === 1, null, 3000);
  tjek(`${navn}: hylden og bogens knapper er inden for skærmen (mindst 44 px), "Begynd" ses uden at rulle, og et stryg bladrer`,
    hylde && bog.begyndSes && bog.knapper && !bog.overlap && !bog.bred && strøget, JSON.stringify({ hylde, ...bog, strøget }));
  // Tychos forside (T1): portrættet og spørgsmålet ses uden at rulle, og intet går ud til siden
  await page.keyboard.press('Escape');
  await vent(page, påHylden);
  await page.evaluate(() => atomlabTest.opdagelser.åbn('tycho'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside' && document.getElementById('opdBog').dataset.bog === 'tycho');
  const tf = await page.evaluate(() => {
    const ramme = document.querySelector('#opdBog .bog-ramme').getBoundingClientRect();
    const ses = (s) => { const x = document.querySelector(s)?.getBoundingClientRect(); return !!x && x.top >= ramme.top - 0.5 && x.top < ramme.bottom && x.left >= 0 && x.right <= innerWidth + 0.5; };
    const kort = document.querySelector('#opdBog .bog-kort');
    return { portræt: ses('#opdBog .bog-portræt img'), titel: ses('#opdBog .bog-titel'), kort: !kort?.offsetWidth || kort.getBoundingClientRect().right <= innerWidth + 0.5, bred: document.documentElement.scrollWidth > innerWidth + 1 };
  });
  tjek(`${navn}: Tychos forside har portrættet og spørgsmålet fremme, W'et er inden for skærmen, og intet går ud til siden`, tf.portræt && tf.titel && tf.kort && !tf.bred, JSON.stringify(tf));
  // Rømers forside (R1): portrættet, spørgsmålet og introduktionen ses uden at rulle, kikkerten er inden for skærmen (eller
  // skjult på en lille telefon), og intet går ud til siden
  await page.evaluate(() => atomlabTest.opdagelser.åbn('roemer'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside' && document.getElementById('opdBog').dataset.bog === 'roemer');
  const rf = await page.evaluate(() => {
    const ramme = document.querySelector('#opdBog .bog-ramme').getBoundingClientRect();
    const ses = (s) => { const x = document.querySelector(s)?.getBoundingClientRect(); return !!x && x.top >= ramme.top - 0.5 && x.top < ramme.bottom && x.left >= 0 && x.right <= innerWidth + 0.5; };
    const k = document.querySelector('#opdBog .bog-kikkert');
    return { portræt: ses('#opdBog .bog-portræt img'), titel: ses('#opdBog .bog-titel'), intro: ses('#opdBog .bog-intro-tekst'), kikkert: !k?.offsetWidth || (k.getBoundingClientRect().right <= innerWidth + 0.5 && k.getBoundingClientRect().left >= 0), bred: document.documentElement.scrollWidth > innerWidth + 1 };
  });
  tjek(`${navn}: Rømers forside har portrættet, spørgsmålet og introduktionen fremme uden at rulle, kikkerten er inden for skærmen, og intet går ud til siden`, rf.portræt && rf.titel && rf.intro && rf.kikkert && !rf.bred, JSON.stringify(rf));
  // Galileis forside (G1): portrættet, spørgsmålet og introduktionen ses uden at rulle, tegningen af den første nat er inden for
  // skærmen (eller skjult på en lille telefon og en lav skærm på langs), og intet går ud til siden
  await page.evaluate(() => atomlabTest.opdagelser.åbn('galilei'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside' && document.getElementById('opdBog').dataset.bog === 'galilei');
  const gf = await page.evaluate(() => {
    const ramme = document.querySelector('#opdBog .bog-ramme').getBoundingClientRect();
    const ses = (s) => { const x = document.querySelector(s)?.getBoundingClientRect(); return !!x && x.top >= ramme.top - 0.5 && x.top < ramme.bottom && x.left >= 0 && x.right <= innerWidth + 0.5; };
    const n = document.querySelector('#opdBog .bog-nat');
    return { portræt: ses('#opdBog .bog-portræt img'), titel: ses('#opdBog .bog-titel'), intro: ses('#opdBog .bog-intro-tekst'), nat: !n?.offsetWidth || (n.getBoundingClientRect().right <= innerWidth + 0.5 && n.getBoundingClientRect().left >= 0), bred: document.documentElement.scrollWidth > innerWidth + 1 };
  });
  tjek(`${navn}: Galileis forside har portrættet, spørgsmålet og introduktionen fremme uden at rulle, tegningen af den første nat er inden for skærmen, og intet går ud til siden`, gf.portræt && gf.titel && gf.intro && gf.nat && !gf.bred, JSON.stringify(gf));
  // Newtons forside (N1): portrættet, spørgsmålet og introduktionen ses uden at rulle, vignetten er inden for skærmen (eller
  // skjult på en lille telefon og under 500 px højde på langs), og intet går ud til siden
  await page.evaluate(() => atomlabTest.opdagelser.åbn('newton'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside' && document.getElementById('opdBog').dataset.bog === 'newton');
  const nf = await page.evaluate(() => {
    const ramme = document.querySelector('#opdBog .bog-ramme').getBoundingClientRect();
    const ses = (s) => { const x = document.querySelector(s)?.getBoundingClientRect(); return !!x && x.top >= ramme.top - 0.5 && x.top < ramme.bottom && x.left >= 0 && x.right <= innerWidth + 0.5; };
    const v = document.querySelector('#opdBog .bog-bjerg'), lav = innerHeight <= 500 && innerWidth > innerHeight;
    return { portræt: ses('#opdBog .bog-portræt img'), titel: ses('#opdBog .bog-titel'), intro: ses('#opdBog .bog-intro-tekst'), vignet: v.offsetWidth ? !lav && ses('#opdBog .bog-bjerg') : true, bred: document.documentElement.scrollWidth > innerWidth + 1 };
  });
  tjek(`${navn}: Newtons forside har portrættet, spørgsmålet og introduktionen fremme uden at rulle, vignetten er inden for skærmen (skjult under 500 px højde på langs), og intet går ud til siden`, nf.portræt && nf.titel && nf.intro && nf.vignet && !nf.bred, JSON.stringify(nf));
  // Ørsteds forside (Ø1): det samme, og linjen "på vej" (så længe bogen kun har forsiden) er helt inden for skærmen under bogen
  await page.evaluate(() => atomlabTest.opdagelser.åbn('oersted'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside' && document.getElementById('opdBog').dataset.bog === 'oersted');
  const øf = await page.evaluate(() => {
    const ramme = document.querySelector('#opdBog .bog-ramme').getBoundingClientRect();
    const ses = (s) => { const x = document.querySelector(s)?.getBoundingClientRect(); return !!x && x.top >= ramme.top - 0.5 && x.bottom <= ramme.bottom + 0.5 && x.left >= 0 && x.right <= innerWidth + 0.5; };
    const v = document.querySelector('#opdBog .bog-kompas'), p = document.querySelector('#opdBog .bog-paa-vej')?.getBoundingClientRect();
    return { portræt: ses('#opdBog .bog-portræt img'), titel: ses('#opdBog .bog-titel'), intro: ses('#opdBog .bog-intro-tekst'), vignet: !v.offsetWidth || ses('#opdBog .bog-kompas'), bred: document.documentElement.scrollWidth > innerWidth + 1,
      påVej: atomlabTest.opdagelser.vist().antal > 1 || (!!p && p.height > 0 && p.top >= ramme.bottom && p.bottom <= innerHeight + 0.5 && p.left >= 0 && p.right <= innerWidth + 0.5) };
  });
  tjek(`${navn}: Ørsteds forside har portrættet, spørgsmålet, hele introduktionen og linjen "på vej" fremme uden at rulle, og intet går ud til siden`, øf.portræt && øf.titel && øf.intro && øf.vignet && øf.påVej && !øf.bred, JSON.stringify(øf));
  // Bohrs forside (B1): det samme, og linjen "på vej" (så længe bogen kun har forsiden) er helt inden for skærmen under bogen
  await page.evaluate(() => atomlabTest.opdagelser.åbn('bohr'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside' && document.getElementById('opdBog').dataset.bog === 'bohr');
  const bf = await page.evaluate(() => {
    const ramme = document.querySelector('#opdBog .bog-ramme').getBoundingClientRect();
    const ses = (s) => { const x = document.querySelector(s)?.getBoundingClientRect(); return !!x && x.top >= ramme.top - 0.5 && x.bottom <= ramme.bottom + 0.5 && x.left >= 0 && x.right <= innerWidth + 0.5; };
    const v = document.querySelector('#opdBog .bog-atom'), p = document.querySelector('#opdBog .bog-paa-vej')?.getBoundingClientRect();
    return { portræt: ses('#opdBog .bog-portræt img'), titel: ses('#opdBog .bog-titel'), intro: ses('#opdBog .bog-intro-tekst'), vignet: !v.offsetWidth || ses('#opdBog .bog-atom'), bred: document.documentElement.scrollWidth > innerWidth + 1,
      påVej: atomlabTest.opdagelser.vist().antal > 1 || (!!p && p.height > 0 && p.top >= ramme.bottom && p.bottom <= innerHeight + 0.5 && p.left >= 0 && p.right <= innerWidth + 0.5) };
  });
  tjek(`${navn}: Bohrs forside har portrættet, spørgsmålet, hele introduktionen og linjen "på vej" fremme uden at rulle, og intet går ud til siden`, bf.portræt && bf.titel && bf.intro && bf.vignet && bf.påVej && !bf.bred, JSON.stringify(bf));
  // Curies forside (C1): det samme, og linjen "på vej" (så længe bogen kun har forsiden) er helt inden for skærmen under bogen
  await page.evaluate(() => atomlabTest.opdagelser.åbn('curie'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside' && document.getElementById('opdBog').dataset.bog === 'curie');
  const cf = await page.evaluate(() => {
    const ramme = document.querySelector('#opdBog .bog-ramme').getBoundingClientRect();
    const ses = (s) => { const x = document.querySelector(s)?.getBoundingClientRect(); return !!x && x.top >= ramme.top - 0.5 && x.bottom <= ramme.bottom + 0.5 && x.left >= 0 && x.right <= innerWidth + 0.5; };
    const v = document.querySelector('#opdBog .bog-krystal'), p = document.querySelector('#opdBog .bog-paa-vej')?.getBoundingClientRect();
    return { portræt: ses('#opdBog .bog-portræt img'), titel: ses('#opdBog .bog-titel'), intro: ses('#opdBog .bog-intro-tekst'), vignet: !v.offsetWidth || ses('#opdBog .bog-krystal'), bred: document.documentElement.scrollWidth > innerWidth + 1,
      påVej: atomlabTest.opdagelser.vist().antal > 1 || (!!p && p.height > 0 && p.top >= ramme.bottom && p.bottom <= innerHeight + 0.5 && p.left >= 0 && p.right <= innerWidth + 0.5) };
  });
  tjek(`${navn}: Curies forside har portrættet, spørgsmålet, hele introduktionen og linjen "på vej" fremme uden at rulle, og intet går ud til siden`, cf.portræt && cf.titel && cf.intro && cf.vignet && cf.påVej && !cf.bred, JSON.stringify(cf));
  // Einsteins forside (E1): portrættet, spørgsmålet og introduktionens første linje ses uden at rulle, vignetten er inden for
  // skærmen (eller skjult på en lille telefon), og intet går ud til siden
  await page.evaluate(() => atomlabTest.opdagelser.åbn('einstein'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside' && document.getElementById('opdBog').dataset.bog === 'einstein');
  const ef = await page.evaluate(() => {
    const ramme = document.querySelector('#opdBog .bog-ramme').getBoundingClientRect();
    const ses = (s) => { const x = document.querySelector(s)?.getBoundingClientRect(); return !!x && x.top >= ramme.top - 0.5 && x.top < ramme.bottom && x.left >= 0 && x.right <= innerWidth + 0.5; };
    const v = document.querySelector('#opdBog .bog-vignet');
    // "Begynd" (E2) ses uden at rulle: i rækken under bogen (22. december 2026) og helt inden for skærmen
    const k = document.querySelector('#opdBog .bog-begynd')?.getBoundingClientRect();
    const begynd = !!k && k.top >= ramme.bottom && k.bottom <= innerHeight + 0.5 && k.left >= 0 && k.right <= innerWidth + 0.5 && k.height >= 44;
    return { portræt: ses('#opdBog .bog-portræt img'), titel: ses('#opdBog .bog-titel'), intro: ses('#opdBog .bog-intro-tekst'), vignet: !v?.offsetWidth || (v.getBoundingClientRect().right <= innerWidth + 0.5 && v.getBoundingClientRect().left >= 0), bred: document.documentElement.scrollWidth > innerWidth + 1, begynd };
  });
  tjek(`${navn}: Einsteins forside har portrættet, spørgsmålet, introduktionen og "Begynd" fremme uden at rulle, vignetten er inden for skærmen, og intet går ud til siden`, ef.portræt && ef.titel && ef.intro && ef.vignet && !ef.bred && ef.begynd, JSON.stringify(ef));
  // Einsteins ligning (E3): forordet, siden og ligningen er inden for skærmen, kontakten og stederne er mindst 44 px, og
  // intet går ud til siden, både med skanningen og den sætte tekst
  for (const [opslag, visning] of ['tiden', 'energien', 'tyngden'].flatMap((o) => [[o, 'skanning'], [o, 'sat']])) {
    await page.evaluate((o) => { const v = atomlabTest.opdagelser; while (v.vist().opslag !== o && v.bladr(1)); }, opslag);
    await vent(page, () => atomlabTest.opdagelser.scene()?.sætVisning);
    await page.evaluate((x) => atomlabTest.opdagelser.scene().sætVisning(x), visning);
    await page.waitForTimeout(700);
    await vent(page, () => !document.querySelector('#opdBog .bog-blad')); // (bladet er en kopi af det gamle opslag med de samme knapper)
    const lg = await page.evaluate(() => {
      const inde = (x) => x.left >= -0.5 && x.right <= innerWidth + 0.5;
      const side = document.querySelector(`#opdBog ${document.querySelector('#opdBog .bog-ligning-opslag').dataset.visning === 'sat' ? '.lg-sat' : '.lg-skanning'}`).getBoundingClientRect();
      const storEl = document.querySelector('#opdBog .lg-stor');
      const stor = storEl.getBoundingClientRect();
      const storPasser = storEl.scrollWidth <= storEl.clientWidth + 1; // ligningen går ikke ud over sin kasse (tyngden er den bredeste)
      const knapper = [...document.querySelectorAll('#opdBog :is(.lg-valg, .bs-sted-knap, .lg-led-næste)')].map((e) => e.getBoundingClientRect());
      return { side: inde(side) && side.width >= 120, stor: inde(stor) && stor.width >= 150 && storPasser, knapper: knapper.length === 5 && knapper.every((k) => inde(k) && k.height >= 40), bred: document.documentElement.scrollWidth > innerWidth + 1, mål: [side.width, stor.width].map(Math.round),
        // (til fejlfinding, når den er rød på GitHub: knappernes mål, ligningens overskud og de skrifttyper, siden har hentet)
        knapMål: knapper.map((k) => [k.left, k.right, k.height].map(Math.round).join()), over: storEl.scrollWidth - storEl.clientWidth, skrifter: [...document.fonts].map((x) => `${x.family} ${x.style} ${x.status}`) };
    });
    tjek(`${navn}: Einsteins ligning om ${opslag} (${visning}) har siden og ligningen inden for skærmen, kontakten og knapperne er mindst 40 px, og intet går ud til siden`, lg.side && lg.stor && lg.knapper && !lg.bred, JSON.stringify(lg));
  }
  await page.evaluate(() => atomlabTest.opdagelser.scene().sætVisning('skanning'));
  await page.evaluate(() => atomlabTest.opdagelser.åbn('tycho')); // tilbage til Tycho til gåden nedenfor
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside' && document.getElementById('opdBog').dataset.bog === 'tycho');
  // Tychos gåde (T3): kortet og de tre tal ses uden at rulle, knapperne er mindst 44 px, og intet går ud til siden
  await page.evaluate(() => { const v = atomlabTest.opdagelser; while (v.vist().opslag !== 'gaaden' && v.bladr(1)); });
  await vent(page, () => atomlabTest.opdagelser.scene()?.visGåden);
  await page.evaluate(() => atomlabTest.opdagelser.scene().visGåden());
  await ståStille(page);
  const gåde = await page.evaluate(() => {
    const ramme = document.querySelector('#opdBog .bog-ramme').getBoundingClientRect();
    const inde = (x) => x.left >= ramme.left - 0.5 && x.right <= ramme.right + 0.5 && x.top >= ramme.top - 0.5 && x.bottom <= ramme.bottom + 0.5;
    const kort = document.querySelector('#opdBog .tg-kort').getBoundingClientRect();
    const tal = [...document.querySelectorAll('#opdBog :is(.tg-tal-knap, .tg-punkt)')].map((e) => e.getBoundingClientRect());
    return { kort: inde(kort) && kort.width >= 240, tal: tal.length === 6 && tal.every((x) => inde(x) && x.height >= 44), bred: document.documentElement.scrollWidth > innerWidth + 1, ramme: [ramme.top, ramme.bottom].map(Math.round), ud: tal.filter((x) => !inde(x) || x.height < 44).map((x) => [x.top, x.bottom, x.left, x.right, x.height].map(Math.round)) };
  });
  tjek(`${navn}: i Tychos gåde ses kortet (mindst 240 px) og de tre tal uden at rulle, knapperne er mindst 44 px, og intet går ud til siden`, gåde.kort && gåde.tal && !gåde.bred, JSON.stringify(gåde));
  await page.evaluate(() => atomlabTest.opdagelser.åbn('huygens'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside' && document.getElementById('opdBog').dataset.bog === 'huygens');
  // "Bogen fra 1659": fanerne og stederne er knapper på mindst 44 px inden for skærmen, og intet går ud til siden
  await page.evaluate(() => { const v = atomlabTest.opdagelser; while (v.vist().opslag !== 'bogen' && v.bladr(1)); atomlabTest.opdagelser.scene().visSide(2); });
  await vent(page, () => atomlabTest.opdagelser.scene()?.hentet(), null, 15000);
  const sider = await page.evaluate(() => {
    const k = [...document.querySelectorAll('#opdBog :is(.bs-fane, .bs-sted-knap)')].map((e) => e.getBoundingClientRect());
    const b = document.querySelector('#opdBog .bs-billede').getBoundingClientRect();
    return { knapper: k.length === 7 && k.every((x) => x.height >= 44 && x.left >= 0 && x.right <= innerWidth + 0.5), billede: b.width >= 120 && b.right <= innerWidth + 0.5, bred: document.documentElement.scrollWidth > innerWidth + 1 };
  });
  tjek(`${navn}: i "Bogen fra 1659" er fanerne og stederne mindst 44 px og inden for skærmen, og siden går ikke ud til siden`, sider.knapper && sider.billede && !sider.bred, JSON.stringify(sider));
  await ctx.close();
}

// Brede og høje pc-skærme (fund 18. november 2026, ultrabred skærm): På tavlen fik panelet til højre 0 px, fordi siden
// fyldte bogens højde og kun var begrænset af skærmens bredde. Nu har panelet plads på alle fire sider, og intet går ud
// over bogens kant
for (const [w, h] of [[3440, 1440], [2560, 1080], [1920, 1080], [1280, 720]]) {
  const { page, ctx } = await nySide({ viewport: { width: w, height: h } }, '#opdagelser');
  await vent(page, påHylden, null, 15000);
  await page.evaluate(() => atomlabTest.opdagelser.åbn('huygens'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await page.evaluate(() => { const v = atomlabTest.opdagelser; while (v.vist().opslag !== 'bogen' && v.bladr(1)); });
  const mål = [];
  for (let i = 0; i < 4; i++) {
    await page.evaluate((i) => atomlabTest.opdagelser.scene().visSide(i), i);
    await vent(page, () => atomlabTest.opdagelser.scene()?.hentet(), null, 15000);
    mål.push(await page.evaluate(() => {
      const r = (q) => document.querySelector(`#opdBog ${q}`).getBoundingClientRect();
      const ramme = r('.bog-ramme'), billede = r('.bs-billede'), tekst = r('.bs-tekst');
      return { side: atomlabTest.opdagelser.scene().side(), tekst: Math.round(tekst.width), inde: billede.right <= ramme.right && tekst.right <= ramme.right + 0.5 && billede.left >= ramme.left, forhold: +(billede.width / billede.height).toFixed(2) };
    }));
  }
  tjek(`${w}×${h}: i "Bogen fra 1659" har panelet ved siden af siden mindst 260 px på alle fire sider (også tavlen), og siden går ikke ud over bogen`,
    mål.every((m) => m.tekst >= 260 && m.inde) && Math.abs(mål[0].forhold - 1000 / 1069) < 0.02, JSON.stringify(mål));
  await ctx.close();
}

// Siden vendes om ryggen (18. november 2026): Et blad med det gamle opslag drejer væk og forsvinder igen, det nye opslag
// er der med det samme, og med reduceret bevægelse kommer der intet blad
for (const [navn, opsætning] of [['bladet', { viewport: { width: 1280, height: 800 } }], ['bladet med reduceret bevægelse', { viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' }]]) {
  const { page, ctx } = await nySide(opsætning, '#opdagelser');
  await vent(page, påHylden, null, 15000);
  await page.evaluate(() => atomlabTest.opdagelser.åbn('huygens'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  const under = await page.evaluate(() => {
    document.querySelector('#opdBog .bog-pil[data-bladr="1"]').click();
    const blad = document.querySelector('#opdBog .bog-blad');
    return { blad: Boolean(blad), portræt: Boolean(blad?.querySelector('.bog-portræt')), nyt: atomlabTest.opdagelser.vist().opslag, skjult: blad?.getAttribute('aria-hidden') === 'true' && blad.inert };
  });
  const væk = await vent(page, () => !document.querySelector('#opdBog .bog-blad'), null, 3000);
  const rolig = navn.includes('reduceret');
  tjek(`${navn}: ${rolig ? 'ingen side vendes, og det nye opslag står der med det samme' : 'et blad med forsiden vendes væk og forsvinder, og det nye opslag står der med det samme'}`,
    under.nyt === 'fortaelling' && væk && (rolig ? !under.blad : under.blad && under.portræt && under.skjult), JSON.stringify(under));
  await ctx.close();
}

// Den smarte rullebjælke i bøgerne (jeres ønske 11. december 2026): Har opslaget mere, end der er plads til, står bjælken,
// toningen og "mere ↓" (ellers intet). Ved bunden er "mere ↓" væk, og toningen står øverst. Bjælken kan trækkes med musen,
// tastaturet ruller, og ingen bjælke står uden for bogen eller over bladringen på de seks størrelser. Ingen vandret rulning
{
  const { page, ctx } = await nySide({ viewport: { width: 1024, height: 768 } }, '#opdagelser');
  const O = (f, a) => page.evaluate(f, a);
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('einstein'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await O(() => { const v = atomlabTest.opdagelser; while (v.vist().opslag !== 'tiden' && v.bladr(1)); });
  await vent(page, () => atomlabTest.opdagelser.rulning().length > 0 && !document.querySelector('#opdBog .bog-blad'), null, 4000);
  const tekst = '#opdBog .bs-tekst';
  const top = await O(() => atomlabTest.opdagelser.rulning());
  // Træk i bjælken med musen
  const t = await page.locator('#opdBog .bog-rul[data-rul-for="bs-tekst"] .bog-rul-tommel').boundingBox();
  await page.mouse.move(t.x + t.width / 2, t.y + 10);
  await page.mouse.down();
  await page.mouse.move(t.x + t.width / 2, t.y + 110, { steps: 4 });
  await page.mouse.up();
  const trukket = await O((s) => document.querySelector(s).scrollTop, tekst);
  // Tastaturet: fokus på en knap i teksten, og Page Down ruller
  await O((s) => { document.querySelector(s).scrollTop = 0; document.querySelector('#opdBog .lg-tal-knap').focus(); }, tekst);
  await page.keyboard.press('PageDown');
  await page.waitForTimeout(400);
  await vent(page, (x) => document.querySelector(x).scrollTop > 0, tekst); // (rulningen glider, og den går i gang med det næste billede)
  const tast = await O((s) => document.querySelector(s).scrollTop, tekst);
  await O((s) => { document.querySelector(s).scrollTop = 1e6; }, tekst);
  await page.waitForTimeout(600);
  const bund = await O(() => atomlabTest.opdagelser.rulning());
  const vandret = await O((s) => { const e = document.querySelector(s); return e.scrollWidth > e.clientWidth + 1; }, tekst);
  tjek('rullebjælken: "1905: Tiden" på 1024×768 har bjælke, toning og "mere ↓" ved teksten, bjælken kan trækkes med musen, Page Down ruller, ved bunden er "mere ↓" væk og toningen står øverst, og ingen vandret rulning',
    top.length === 1 && top[0].hvor === 'bs-tekst' && top[0].ned && !top[0].op && top[0].mere === '1' && top[0].tommel >= 28 && trukket > 40 && tast > 100
    && bund[0]?.op && !bund[0].ned && bund[0].mere === '0' && !vandret, JSON.stringify({ top, trukket, tast, bund, vandret }));
  // De seks størrelser: bjælken står kun, når der er mere, inden for bogen og aldrig over bladringen
  const størrelser = {};
  for (const [w, h] of [[844, 390], [892, 412], [1024, 768], [1280, 800], [800, 1280], [1920, 1080]]) {
    await page.setViewportSize({ width: w, height: h });
    for (const side of ['forside', 'tiden', 'om']) {
      await O(() => { const v = atomlabTest.opdagelser; while (v.vist().opslag !== 'forside' && v.bladr(-1)); });
      await O((s) => { const v = atomlabTest.opdagelser; while (v.vist().opslag !== s && v.bladr(1)); }, side);
      // Bladet, der vendes, er en kopi af det gamle opslag og kan også rulle, så det skal være væk, og siderne hentet. Så to
      // billeder, for bjælken sættes i det næste billede (en fast ventetid på 700 ms var for kort 2 af 5 gange)
      await vent(page, () => !document.querySelector('#opdBog .bog-blad') && [...document.querySelectorAll('#opdBog img')].every((i) => i.complete || i.loading === 'lazy'), null, 15000);
      await toBilleder(page);
      størrelser[`${w}x${h} ${side}`] = await O(() => {
        const ramme = document.querySelector('#opdBog > .bog-ramme').getBoundingClientRect(), nav = document.querySelector('#opdBog .bog-bund').getBoundingClientRect();
        const lag = [...document.querySelectorAll('#opdBog .bog-rul:not([hidden])')].map((l) => l.getBoundingClientRect());
        const rullere = [...document.querySelectorAll('#opdBog > .bog-ramme, #opdBog > .bog-ramme :is(.bs-tekst, .lg-sat)')].filter((e) => /auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight - e.clientHeight > 2 && e.clientHeight > 40).length;
        return { lag: lag.length, rullere, inde: lag.every((r) => r.top >= ramme.top - 1 && r.bottom <= ramme.bottom + 1 && r.bottom <= nav.top + 1 && r.right <= ramme.right + 1), vandret: document.documentElement.scrollWidth > innerWidth + 1 };
      });
    }
  }
  const forkert = Object.entries(størrelser).filter(([, x]) => x.lag !== x.rullere || !x.inde || x.vandret);
  tjek('rullebjælken på de seks størrelser (forsiden, "1905: Tiden" og "Om Einstein"): én bjælke pr. element, der kan rulle, og ingen ellers, inden for bogen, aldrig over bladringen og ingen vandret rulning',
    !forkert.length && Object.values(størrelser).some((x) => x.lag > 0) && Object.values(størrelser).some((x) => x.lag === 0), JSON.stringify(forkert.length ? forkert : størrelser));
  await ctx.close();
}

// Regnestykket med reduceret bevægelse (ROLIG, 8. december 2026): alle trin står på én gang uden bevægelse, og svaret lyser
{
  const { page, ctx } = await nySide({ viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce' }, '#opdagelser');
  await vent(page, påHylden, null, 15000);
  await page.evaluate(() => atomlabTest.opdagelser.åbn('einstein'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await page.evaluate(() => { const v = atomlabTest.opdagelser; while (v.vist().opslag !== 'tiden' && v.bladr(1)); });
  await page.click('#opdBog .lg-tal-knap');
  const r = await page.evaluate(() => ({
    regn: atomlabTest.opdagelser.scene().regnestykke(),
    linjer: [...document.querySelectorAll('#opdBog .lg-stor .lg-trinlinje')].map((e) => e.textContent.replace(/\s+/g, ' ')),
    kopi: !!document.querySelector('#opdBog .lg-morf-kopi'), knap: document.querySelector('#opdBog .lg-led-næste').textContent,
    trinknapper: ['.lg-trin-forrige', '.lg-trin-igen'].map((k) => document.querySelector(`#opdBog ${k}`)?.hidden),
  }));
  tjek('regnestykket med reduceret bevægelse: alle fem trin står på én gang (ingen kopi, der toner), med svaret 9,9 s og "Forfra ›" (og uden "‹ Forrige trin" og "↻ Se det igen")',
    r.linjer.length === 5 && /9,9 s/.test(r.linjer[4]) && /0,7569/.test(r.linjer[1]) && !r.kopi && !r.regn.kører && r.knap === 'Forfra ›' && r.trinknapper.join() === 'true,true', JSON.stringify(r));
  await ctx.close();
}

tjek('ingen fejl i konsollen', fejl.length === 0, fejl.join('\n'));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
