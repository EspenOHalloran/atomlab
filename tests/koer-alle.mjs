// Kører testene, tre ad gangen, og samler resultatet. Fejler en test, køres den igen alene bagefter, og det bliver skrevet
// tydeligt, så en sjælden fejl ikke bliver gemt væk (den kan være ægte, se docs/erfaringer.md).
// Brug: node tests/koer-alle.mjs            (alle)
//       node tests/koer-alle.mjs --samtidig=1 (én ad gangen)
//       node tests/koer-alle.mjs pause guide (kun de nævnte)
//       node tests/koer-alle.mjs --ændret    (røgtesten og de tests, de ændrede filer kan påvirke, se vælgÆndrede)
//       node tests/koer-alle.mjs --ændret --vis [filer]  (vis kun, hvilke tests der ville blive valgt, evt. for de nævnte filer)
//       node tests/koer-alle.mjs --gem-tider (gemmer tiden pr. test i tests/tider.json. Kun dette flag skriver i filen)
// De længste tests startes først efter tiderne i tests/tider.json, så der ikke står én lang test tilbage til sidst.
// Kører der ikke allerede en server på ADRESSE, startes en med Python i projektmappen.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';

const ADRESSE = process.env.ADRESSE ?? 'http://localhost:8765'; // samme standard som i hjaelp.mjs
const MAPPE = fileURLToPath(new URL('.', import.meta.url));
const PROJEKT = fileURLToPath(new URL('..', import.meta.url));
const ALLE = [
  'roeg', 'sti', 'henfaldsregler', 'orbitaler', 'sorthul', 'tonekurve', 'himmel', 'molekyler', 'vaerksted', 'byttebors', 'byg-molekyler', 'molekyler-forloeb', 'henfald', 'system', 'system-mobil', 'stjerneovn', 'stjerneovn-mus', 'reaktor',
  'volt', 'batteri', 'batteri-forloeb', 'batteri-blender', 'lys', 'lys-blender', 'strom', 'strom-blender', 'kvante-blender', 'toner-blender', 'bakke-blender', 'kvante-shadere', 'huygens-blender', 'miller-blender', 'liv-plade', 'liv', 'liv-celle', 'kosmos', 'kosmos-nye', 'aarstider', 'aarstider-forloeb', 'staa-i-danmark', 'formoerkelser', 'kategorier', 'ordforklaring', 'ordbog', 'beskeder', 'beskeder-2', 'guide', 'lag', 'pause', 'fuldskaerm', 'maaler', 'grafik', 'saturn', 'jupiter', 'isgiganter', 'merkur', 'venus', 'pluto', 'mars', 'mars-steder', 'mars-2', 'mars-pol', 'olympus-film', 'skift-vaek', 'landskab', 'landskab-tablet', 'mars-sten', 'frigiv', 'hentning', 'strimler', 'hoejdekort', 'solsystem', 'jorden', 'ankomst', 'henter', 'karrusel', 'tid', 'tidhvorfor', 'skaermliste', 'forloeb', 'forloeb-plads', 'gaader', 'liv-forloeb', 'liv-kopien', 'liv-fejlen', 'begyndelsen', 'begyndelsen-miller', 'tid-forloeb', 'tid-forloeb2', 'overblik', 'overblik-forloeb', 'opdagelser', 'opdagelser-2', 'hylden', 'ild', 'ild-forloeb', 'ild-forloeb2', 'ild-forloeb3', 'ild-knaldgas', 'ild-blender', 'kvante', 'kvante-forloeb', 'kvante-bakke', 'kvante-bakken', 'kvante-trappe', 'kvante-dal', 'kvante-toner', 'kvante-kugle', 'kvante-laas', 'kvante-laas-egen', 'maaner-underisen', 'maaner-huygens', 'maaner-staa', 'maaner-tablet', 'maaner-land', 'asteroider-vesta', 'asteroider-ceres', 'asteroider', 'yderst', 'asteroider-kloder', 'asteroider-tur', 'introtur', 'introtur-hylde',
];
// En test, der er glemt i ALLE, kører aldrig med (skete for hentning og sti)
const glemte = readdirSync(MAPPE).filter((f) => f.endsWith('.mjs')).map((f) => f.slice(0, -4)).filter((t) => !['hjaelp', 'koer-alle', 'opdagelser-faelles', ...ALLE].includes(t));
if (glemte.length) console.log(`OBS: ${glemte.join(', ')} står ikke i ALLE i koer-alle.mjs og køres derfor ikke med.`);
const argumenter = process.argv.slice(2);
const filArg = argumenter.filter((a) => !a.startsWith('--') && (a.includes('/') || a.includes('.')));
const navne = argumenter.filter((a) => !a.startsWith('--'));
const valgte = argumenter.includes('--ændret') ? vælgÆndrede(filArg.length ? filArg : null) : navne.length ? navne : ALLE;
if (argumenter.includes('--vis')) process.exit(0);
if (!valgte.length) {
  console.log('Ingen ændrede filer, som testene afprøver.');
  process.exit(0);
}

// Finder de tests, som de ændrede filer (i forhold til main, og nye filer) kan påvirke. Røgtesten køres altid.
// - en ændret test køres selv
// - en ændret fil i js/ følges gennem import-linjerne op til skærmene (fx atom.js → vaerksted.js, system.js …),
//   og så køres de tests, der besøger skærmen (#vaerksted, #fusion …), og tests med samme navn som et fælles modul
// - en turs tekster (js/data/forloeb/<tur>.js): turens egne tests og dem, der går alle ture igennem (se testsForTur)
// - index.html og style.css: kun de skærme, de ændrede linjer hører til (se skærmeForLinjer). Kan en linje ikke
//   føres tilbage til én eller få skærme (fx <head>, en dialog eller en regel for .knap), køres alle
// - main.js, scene3d.js, three.js og testhjælperen påvirker alt, så så køres alle
// Hele samlingen køres kun som afslutning på en serie, og når fælles moduler eller data er ændret (CLAUDE.md).
function vælgÆndrede(givne) {
  const git = (...a) => spawnSync('git', a, { cwd: PROJEKT, encoding: 'utf8' });
  // Sammenlign med det sted, grenen gik ud fra main (også når grenen er pushet eller ikke har nogen upstream)
  const base = git('merge-base', 'HEAD', 'origin/main');
  const mod = base.status === 0 ? base.stdout.trim()
    : git('rev-parse', '--verify', '--quiet', '@{upstream}').status === 0 ? '@{upstream}' : 'HEAD';
  const filer = givne ?? [...new Set([
    ...git('diff', '--name-only', mod).stdout.split('\n'),
    ...git('ls-files', '--others', '--exclude-standard').stdout.split('\n'),
  ].filter(Boolean))];
  const ALT = /^(js\/main\.js|js\/scene3d\.js|lib\/|tests\/hjaelp\.mjs)/;
  const altFil = filer.find((f) => ALT.test(f));
  if (altFil) {
    console.log(`${altFil} er ændret og påvirker alt, så alle tests køres.`);
    return ALLE;
  }
  // Kun dokumenter ændret: ingen tests
  if (!filer.some((f) => /^(js\/|tests\/|lib\/|billeder\/|index\.html|style\.css)/.test(f))) {
    console.log(`Ændrede filer: ${filer.join(', ') || 'ingen'}\nIngen af dem er kode.`);
    return [];
  }
  // Hvem importerer hvem (js/…)
  // Alle .js under js/ (Måner · Skyggerne glider jævnt, 15. december 2026: før kun en fast liste af mapper, så en ændring i
  // fx js/maaner/ kun kørte røgtesten og ikke maaner-staa)
  const mapper = (m) => [m, ...readdirSync(PROJEKT + m, { withFileTypes: true }).filter((d) => d.isDirectory()).flatMap((d) => mapper(`${m}/${d.name}`))];
  const jsFiler = mapper('js').flatMap((m) => readdirSync(PROJEKT + m).filter((f) => f.endsWith('.js')).map((f) => `${m}/${f}`));
  const importører = new Map(jsFiler.map((f) => [f, []]));
  for (const f of jsFiler) {
    for (const [, sti] of readFileSync(PROJEKT + f, 'utf8').matchAll(/from '(\.[^']+)'/g)) {
      const mål = new URL(sti, `file:///${f}`).pathname.slice(1);
      importører.get(mål)?.push(f);
    }
  }
  const SKÆRME = { 'js/vaerksted.js': 'vaerksted', 'js/molekyler-skaerm.js': 'molekyler', 'js/system.js': 'system', 'js/fusion.js': 'fusion', 'js/reaktor.js': 'reaktor', 'js/batteri.js': 'batteri', 'js/liv.js': 'liv', 'js/begyndelsen.js': 'begyndelsen', 'js/ild.js': 'ild', 'js/kvante.js': 'kvante', 'js/lys.js': 'lys', 'js/volt.js': 'volt', 'js/strom.js': 'strom', 'js/kosmos.js': 'kosmos', 'js/solsystem.js': 'solsystem', 'js/opdagelser.js': 'opdagelser' };
  const EGEN_TEST = {
    'js/introtur.js': ['introtur'], 'js/data/introtur.js': ['introtur'], 'js/introlyd.js': ['introtur'], 'js/data/introlyd.js': ['introtur'], 'js/introflag.js': ['introtur'], 'js/bog/intro-hylde.js': ['introtur', 'introtur-hylde'], 'introtur.css': ['introtur'],
    'js/kvante/baenk-blender.js': ['kvante-blender'], 'js/volt.js': ['volt'], 'billeder/volt/bord.glb': ['volt'], 'billeder/volt/bord-lille.glb': ['volt'], 'js/volt/bord.js': ['volt'], 'js/volt/lys.js': ['volt'], 'js/volt/bord-blender.js': ['volt'], 'js/volt/hent-bord.js': ['volt'], 'js/data/volt.js': ['volt'], 'js/data/forloeb/volt.js': ['volt'],
    'js/strom.js': ['strom'], 'js/strom/bord.js': ['strom', 'strom-blender'], 'js/strom/bord-blender.js': ['strom-blender'], 'js/strom/felt.js': ['strom'], 'js/strom/faelles.js': ['strom', 'volt'], 'js/strom/lampe.js': ['strom'], 'js/strom/magnet.js': ['strom'], 'js/strom/spole.js': ['strom'], 'js/strom/moelle.js': ['strom'], 'js/strom/kilde.js': ['strom', 'strom-blender'], 'js/strom/elektromagnet.js': ['strom', 'strom-blender'], 'js/strom/hent-bord.js': ['strom', 'strom-blender'], 'js/blender/bagt.js': ['volt', 'strom-blender', 'kvante-blender', 'toner-blender', 'lys-blender', 'ild-blender', 'batteri-blender'], 'js/liv/cellen.js': ['liv-celle'], 'js/liv/celle-blender.js': ['liv-celle'], 'js/liv/vaeske.js': ['liv-celle', 'liv'], 'js/liv/kernehinde.js': ['liv-celle'], 'js/liv/navneskilt.js': ['liv-celle'], 'js/data/liv/cellen.js': ['liv-celle'], 'billeder/liv/celle.glb': ['liv-celle'], 'billeder/liv/celle-lille.glb': ['liv-celle'], 'billeder/liv/celle.json': ['liv-celle'], 'js/liv/cellen.js': ['liv-celle'], 'js/liv/celle-blender.js': ['liv-celle'], 'js/liv/navneskilt.js': ['liv-celle'], 'js/data/liv/cellen.js': ['liv-celle'], 'billeder/liv/celle.glb': ['liv-celle'], 'billeder/liv/celle-lille.glb': ['liv-celle'], 'billeder/liv/celle.json': ['liv-celle'], 'js/blender/hent.js': ['liv-celle', 'liv-celle', 'volt', 'strom', 'strom-blender', 'kvante-blender', 'toner-blender', 'lys-blender', 'ild-blender', 'huygens-blender', 'batteri-blender', 'kvante-shadere'], 'js/data/strom.js': ['strom'], 'js/data/forloeb/strom.js': ['strom'],
    'js/ild/bord.js': ['ild-blender'], 'js/ild/gryde.js': ['ild-blender'], 'js/ild/bord-blender.js': ['ild-blender'], 'js/batteri/hent-bord.js': ['batteri', 'batteri-blender'], 'js/batteri/bord-blender.js': ['batteri-blender'], 'billeder/batteri/batteri.glb': ['batteri-blender'], 'billeder/batteri/batteri-lille.glb': ['batteri-blender'], 'billeder/ild/ildbord.glb': ['ild-blender'], 'billeder/ild/ildbord-lille.glb': ['ild-blender'],
    'js/lys.js': ['lys', 'lys-blender'], 'js/lys/bord.js': ['lys', 'lys-blender'], 'js/lys/bord-blender.js': ['lys-blender'], 'js/lys/trin.js': ['lys'], 'js/data/lys.js': ['lys'], 'js/data/forloeb/lys.js': ['lys'],
    'js/stjernehimmel.js': ['liv-celle', 'himmel', 'tonekurve', 'sorthul'], 'js/data/himmelkugle.js': ['himmel'], 'js/sti.js': ['sti'], 'js/skaerme.js': ['skaermliste', 'karrusel', 'henter'], 'js/forloeb.js': ['forloeb', 'liv-forloeb', 'tid-forloeb', 'tid-forloeb2', 'molekyler-forloeb', 'overblik-forloeb', 'ild-forloeb', 'ild-forloeb2', 'ild-forloeb3', 'kvante-forloeb'], 'js/data/forloeb/foerste-atom.js': ['forloeb', 'vaerksted'], 'js/data/forloeb/molekyler.js': ['molekyler-forloeb'], 'js/data/forloeb/tid.js': ['tid-forloeb', 'tid-forloeb2'], 'js/kosmos/tidfigur.js': ['tid', 'tid-forloeb'], 'js/data/forloeb/opskriften.js': ['liv-forloeb'], 'js/data/forloeb/fejlen.js': ['liv-fejlen'], 'js/data/liv/plade.js': ['liv-fejlen'], 'js/data/forloeb/begyndelsen.js': ['begyndelsen'], 'js/data/liv/begyndelsen.js': ['begyndelsen', 'begyndelsen-miller'], 'js/liv/begyndelsen.js': ['begyndelsen', 'begyndelsen-miller'], 'js/liv/opstilling.js': ['begyndelsen-miller', 'begyndelsen', 'miller-blender'], 'js/liv/plade.js': ['liv-fejlen', 'liv-plade'], 'js/liv/plade-blender.js': ['liv-plade'], 'billeder/liv/plade.glb': ['liv-plade'], 'billeder/liv/plade-lille.glb': ['liv-plade'], 'billeder/liv/plade-lys.webp': ['liv-plade'], 'billeder/liv/plade-lys-lille.webp': ['liv-plade'], 'billeder/liv/plade-kant.webp': ['liv-plade'], 'billeder/liv/plade-kant-lille.webp': ['liv-plade'], 'js/liv/opstilling-blender.js': ['miller-blender'], 'billeder/miller/opstilling.glb': ['miller-blender'], 'billeder/miller/opstilling-lille.glb': ['miller-blender'], 'billeder/miller/lys.webp': ['miller-blender'], 'js/fremgang.js': ['forloeb', 'karrusel'], 'js/gaa.js': ['skaermliste', 'ordbog', 'gaader', 'tid-forloeb'], 'js/gaader.js': ['gaader'], 'js/karrusel.js': ['karrusel'], 'js/menuboble.js': ['karrusel'], 'js/turlinje.js': ['karrusel', 'forloeb'], 'js/data/forloeb/liste.js': ['karrusel', 'forloeb', 'forloeb-plads'], 'js/menubaggrund.js': ['karrusel'], 'js/data/gaader.js': ['gaader', 'ordbog'], 'js/opdagelser.js': ['opdagelser', 'opdagelser-2'], 'js/bog.js': ['opdagelser', 'opdagelser-2'], 'js/data/opdagelser.js': ['opdagelser', 'opdagelser-2'], 'js/data/opdagelser/huygens.js': ['opdagelser'], 'js/data/opdagelser/tycho.js': ['opdagelser'], 'js/data/faenomener.js': ['skaermliste', 'karrusel'], 'js/data/opgaver.js': ['karrusel'], 'js/flamme.js': ['ild', 'ild-forloeb', 'ild-forloeb2', 'ild-forloeb3'], 'js/data/ild.js': ['ild', 'ild-forloeb', 'ild-forloeb2', 'ild-forloeb3'], 'js/data/forloeb/ild.js': ['ild-forloeb', 'ild-forloeb2', 'ild-forloeb3', 'forloeb', 'forloeb-plads'], 'js/data/forloeb/knaldgas.js': ['ild-knaldgas'], 'js/data/forloeb/batteri.js': ['batteri-forloeb', 'forloeb', 'forloeb-plads'], 'js/data/kvante.js': ['kvante', 'kvante-forloeb'], 'js/data/forloeb/kvante.js': ['kvante-forloeb'], 'js/kvante/baenk.js': ['kvante', 'kvante-blender'], 'js/data/kvante-bakke.js': ['kvante-bakke', 'kvante-bakken'], 'js/kvante/bakke.js': ['kvante-bakke', 'kvante-bakken', 'bakke-blender', 'kvante-shadere'], 'js/kvante/bakke-blender.js': ['bakke-blender', 'kvante-shadere'], 'js/kvante/bakke-lys.js': ['bakke-blender', 'kvante-shadere'], 'js/kvante-bakke.js': ['kvante-bakke', 'kvante-bakken', 'bakke-blender', 'kvante-shadere'], 'js/data/forloeb/kvante-bakken.js': ['kvante-bakken'], 'js/data/forloeb/kvante-toner.js': ['kvante-toner'], 'js/kvante-kugle.js': ['kvante-kugle'], 'js/kvante/kugle.js': ['kvante-kugle'], 'js/kvante/nedtur.js': ['kvante-kugle'], 'js/kvante/spejling.js': ['kvante-kugle'], 'js/kvante/maskine.js': ['kvante-kugle'], 'js/data/kvantemaskine.js': ['kvante-kugle'], 'js/data/kvantecomputer.js': ['kvante-kugle'], 'js/data/forloeb/kvante-kuglen.js': ['kvante-kugle'], 'js/kvante-laas.js': ['kvante-laas', 'kvante-laas-egen'], 'js/kvante/laas.js': ['kvante-laas', 'kvante-laas-egen'], 'js/kvante/laas-blender.js': ['kvante-laas', 'kvante-laas-egen'], 'js/kvante/laas-egen.js': ['kvante-laas-egen'], 'js/data/laas-egen.js': ['kvante-laas-egen'], 'js/data/laas.js': ['kvante-laas', 'kvante-laas-egen'], 'js/data/forloeb/kvante-laasen.js': ['kvante-laas'], 'js/kvante-toner.js': ['kvante-trappe', 'kvante-dal', 'kvante-toner', 'toner-blender', 'kvante-shadere'], 'js/kvante/toner-blender.js': ['toner-blender', 'kvante-shadere'], 'js/kvante/klargoer.js': ['kvante-shadere', 'toner-blender', 'bakke-blender'], 'js/kvante/skilt.js': ['kvante', 'kvante-forloeb', 'kvante-bakke'],
    'js/beskeder.js': ['beskeder', 'beskeder-2'], 'js/guide.js': ['guide'], 'js/pause.js': ['pause'], 'js/fuldskaerm.js': ['fuldskaerm'],
    'js/ordforklaring.js': ['ordforklaring'], 'js/data/ordbog.js': ['ordforklaring', 'ordbog'], 'js/data/ordbogliste.js': ['ordbog'], 'js/ordbog.js': ['ordbog'], 'js/data/isotoper.js': ['henfaldsregler'], 'js/data/orbitaler.js': ['orbitaler'], 'js/data/sorthul.js': ['sorthul'], 'js/data/linsefart.js': ['sorthul', 'grafik'], 'js/data/tonekurve.js': ['tonekurve'], 'js/data/molekyler.js': ['molekyler', 'byttebors'], 'js/molekyle3d.js': ['byttebors', 'byg-molekyler'], 'js/data/molekyler-byg.js': ['molekyler', 'byg-molekyler'], 'js/molekyler-byg.js': ['byg-molekyler'], 'js/knaldgas.js': ['ild-knaldgas'], 'js/data/knaldgas.js': ['molekyler', 'ild-knaldgas'], 'js/lag.js': ['lag'], 'js/paneler.js': ['lag'], 'js/data/hvorfor.js': ['lag', 'tid-forloeb'], 'js/data/kategorier.js': ['kategorier'], 'js/kosmos/saturn.js': ['saturn', 'ankomst'], 'js/kosmos/jupiter.js': ['jupiter', 'ankomst'], 'js/data/sider/jupiter.js': ['jupiter'], 'js/solsystem/isgigant.js': ['isgiganter'], 'js/kosmos/uranus.js': ['isgiganter'], 'js/kosmos/neptun.js': ['isgiganter'], 'js/data/isgiganter.js': ['isgiganter', 'merkur', 'venus'], 'js/kosmos/merkur.js': ['merkur'], 'js/kosmos/merkur-sol.js': ['merkur'], 'js/data/merkur.js': ['merkur'], 'js/data/merkur-sol.js': ['merkur'], 'js/data/sider/merkur.js': ['merkur'], 'js/kosmos/pluto.js': ['pluto'], 'js/kosmos/pluto-dis.js': ['pluto'], 'js/data/pluto.js': ['pluto'], 'js/data/sider/pluto.js': ['pluto'], 'js/kosmos/venus.js': ['venus'], 'js/data/venus.js': ['venus'], 'js/data/sider/venus.js': ['venus'], 'js/solsystem/klippeplanet.js': ['mars', 'mars-steder', 'mars-2', 'mars-pol', 'skift-vaek', 'landskab', 'merkur', 'venus', 'pluto', 'asteroider-vesta', 'asteroider-ceres'], 'js/data/vinde-isgiganter.js': ['isgiganter'], 'js/data/ringe-uranus.js': ['isgiganter'], 'js/data/sider/uranus.js': ['isgiganter'], 'js/data/sider/neptun.js': ['isgiganter'], 'js/solsystem/planet.js': ['saturn', 'jupiter', 'isgiganter'], 'js/solsystem/hent.js': ['saturn', 'jupiter', 'isgiganter', 'merkur', 'venus', 'pluto', 'mars', 'mars-steder', 'mars-2', 'skift-vaek', 'landskab', 'landskab-tablet', 'frigiv', 'hentning'], 'js/hentning.js': ['hentning', 'frigiv', 'strom-blender'], 'js/solsystem/hoejdemips.js': ['hoejdekort', 'strimler', 'mars-steder', 'jorden'], 'js/solsystem/kortkoe.js': ['strimler', 'hoejdekort', 'saturn', 'jupiter', 'mars', 'mars-steder', 'landskab', 'landskab-tablet', 'frigiv', 'jorden', 'hentning'], 'js/solsystem/film.js': ['olympus-film'], 'js/data/olympus-film.js': ['olympus-film'], 'js/kosmos/mars.js': ['mars', 'ankomst', 'mars-steder', 'mars-2', 'mars-pol', 'olympus-film', 'landskab', 'landskab-tablet', 'frigiv'], 'js/solsystem/landskab.js': ['landskab', 'landskab-tablet', 'mars-sten', 'frigiv'], 'js/solsystem/skarphed.js': ['frigiv', 'landskab-tablet'], 'js/kosmos/jordkloden.js': ['jorden'], 'js/solsystem/ankomst.js': ['jorden', 'ankomst'], 'js/solsystem/atmosfaere.js': ['ankomst'], 'js/kosmos/solen.js': ['jorden'], 'js/data/solen.js': ['jorden'], 'js/data/himmel.js': ['jorden'], 'js/kosmos/tid.js': ['tid', 'tidhvorfor', 'tid-forloeb', 'tid-forloeb2'], 'js/data/tid.js': ['tid', 'tidhvorfor', 'tid-forloeb'], 'js/kosmos/tidhvorfor.js': ['tidhvorfor', 'tid-forloeb2'], 'js/kosmos/lysur.js': ['tid', 'tidhvorfor'],
    'js/maaner/underisen.js': ['maaner-underisen'], 'js/maaner/snit.js': ['maaner-underisen'], 'js/maaner/magnetfelt.js': ['maaner-underisen'], 'js/maaner/flyvetur.js': ['maaner-underisen'], 'js/maaner/tavle.js': ['maaner-underisen'], 'js/data/maaner/tavle.js': ['maaner-underisen'], 'js/data/maaner/flyvetur.js': ['maaner-underisen'], 'js/data/maaner/underisen.js': ['maaner-underisen'], 'js/data/forloeb/under-isen.js': ['maaner-underisen'], 'js/maaner/landhuygens.js': ['maaner-huygens', 'huygens-blender'], 'js/maaner/nedtur.js': ['maaner-huygens', 'huygens-blender'], 'js/maaner/huygens-blender.js': ['huygens-blender'], 'billeder/huygens/huygens.glb': ['huygens-blender'], 'billeder/huygens/huygens-lille.glb': ['huygens-blender'], 'js/data/maaner/landhuygens.js': ['maaner-huygens'], 'js/data/forloeb/land-med-huygens.js': ['maaner-huygens'], 'billeder/solsystem/KILDER.md': ['maaner-huygens', 'maaner-staa'],
    'js/maaner/staamaaner.js': ['maaner-staa', 'maaner-tablet'], 'js/maaner/isverden.js': ['maaner-staa', 'maaner-tablet'], 'js/maaner/titanverden.js': ['maaner-staa', 'maaner-tablet'], 'js/maaner/blokke.js': ['maaner-staa', 'maaner-tablet', 'landskab', 'mars-sten'], 'billeder/solsystem/landskab/jezero-sten.json': ['mars-sten'], 'billeder/solsystem/landskab/jezero-sten.webp': ['mars-sten'], 'js/maaner/detalje.js': ['maaner-staa'], 'js/data/maaner/staamaaner.js': ['maaner-staa', 'forloeb', 'forloeb-plads'], 'js/solsystem/landskab-kerne.js': ['maaner-staa', 'maaner-tablet', 'landskab', 'landskab-tablet'], 'billeder/solsystem/lav_isverden.py': ['maaner-staa'],
    'js/maaner/maaneklode.js': ['maaner-staa'], 'js/maaner/puslespil.js': ['maaner-staa'], 'js/data/forloeb/staa-paa-maanerne.js': ['maaner-staa', 'forloeb', 'forloeb-plads'], 'billeder/solsystem/lav_pusle.py': ['maaner-staa'], 'js/data/forloeb/liste.js': ['forloeb', 'forloeb-plads'],
    'js/kosmos/aarstider.js': ['aarstider', 'aarstider-forloeb', 'staa-i-danmark'], 'js/kosmos/aarstider-dele.js': ['aarstider', 'aarstider-forloeb'], 'js/kosmos/aarstider-forloeb.js': ['aarstider-forloeb'], 'js/kosmos/staa-i-danmark.js': ['staa-i-danmark', 'aarstider-forloeb'], 'js/kosmos/staa-i-danmark-scene.js': ['staa-i-danmark', 'aarstider-forloeb'], 'js/kosmos/staa-i-danmark-bane.js': ['staa-i-danmark', 'aarstider-forloeb'], 'js/data/staa-i-danmark.js': ['staa-i-danmark'], 'js/data/forloeb/aarstider.js': ['aarstider-forloeb', 'forloeb', 'forloeb-plads'],
    'js/kosmos/overblik.js': ['overblik', 'overblik-forloeb', 'asteroider', 'yderst'], 'js/kosmos/yderst.js': ['yderst'], 'js/yderst/isbaelte.js': ['yderst'], 'js/yderst/start.js': ['yderst'], 'js/data/yderst/baner.js': ['yderst', 'overblik'], 'js/data/yderst/banefil.js': ['yderst'], 'js/data/yderst/maal.js': ['yderst'], 'js/data/yderst/sonder.js': ['yderst'], 'js/data/yderst/sonder-plads.js': ['yderst', 'overblik'], 'js/data/yderst/tekster.js': ['yderst'], 'js/kosmos/asteroider.js': ['asteroider', 'asteroider-vesta', 'asteroider-ceres', 'asteroider-tur'], 'js/asteroider/tur.js': ['asteroider-tur'], 'js/asteroider/slag.js': ['asteroider-tur'], 'js/asteroider/lupe.js': ['asteroider-tur'], 'js/data/forloeb/asteroider.js': ['asteroider-tur', 'forloeb', 'karrusel'], 'js/asteroider/baelte.js': ['asteroider', 'overblik'], 'js/asteroider/dyk.js': ['asteroider', 'asteroider-vesta'], 'js/asteroider/klode.js': ['asteroider-vesta', 'asteroider-ceres'], 'js/solsystem/klippeskygge.js': ['asteroider-vesta'], 'js/data/asteroider/klipper.js': ['asteroider'], 'js/data/asteroider/kloder.js': ['asteroider-kloder', 'asteroider-ceres'], 'js/data/asteroider/dawn-vej-tal.js': ['asteroider-kloder'], 'js/data/asteroider/baner.js': ['asteroider', 'overblik', 'yderst'], 'js/data/asteroider/banefil.js': ['asteroider', 'overblik'], 'js/data/sider/asteroider.js': ['asteroider', 'asteroider-vesta'], 'js/solsystem/overblik-forloeb.js': ['overblik-forloeb'], 'js/solsystem/overblik-lys.js': ['overblik-forloeb'], 'js/data/forloeb/overblik.js': ['overblik-forloeb'], 'js/data/planeter.js': ['overblik', 'overblik-forloeb', 'isgiganter', 'venus', 'pluto'], 'js/data/pluto-bane.js': ['overblik', 'pluto'], 'js/data/sider/overblik.js': ['overblik'], 'js/data/sider/mars.js': ['mars', 'mars-steder', 'mars-pol'], 'js/solsystem/dato.js': ['overblik', 'jorden', 'merkur', 'venus', 'pluto', 'isgiganter'],
  };
  const besøger = Object.fromEntries(ALLE.map((t) => [t, readFileSync(`${MAPPE}${t}.mjs`, 'utf8')]));
  const tests = new Set(['roeg']);
  // En bogs egne filer (js/bog/curie-skur.js, js/data/opdagelser/curie.js og js/data/forloeb/curie.js) hører til den ene af de to test af
  // Opdagelserne. Bøgerne hentes med import(), så importlinjerne kan ikke følges op til js/opdagelser.js
  const bogTest = (f) => {
    const bog = f.match(/^js\/(?:bog|data\/opdagelser|data\/forloeb)\/(tycho|galilei|huygens|roemer|newton|oersted|curie|einstein|bohr|lehmann)\b/)?.[1];
    return bog ? [/^(tycho|galilei|huygens|roemer|newton)$/.test(bog) ? 'opdagelser' : 'opdagelser-2'] : [];
  };
  const testsForSkærm = (s) => {
    for (const t of ALLE) if (besøger[t].includes(`#${s}`)) tests.add(t);
    for (const t of { menu: ['karrusel'], ordbog: ['ordbog'], gaader: ['gaader'], opdagelser: ['opdagelser', 'opdagelser-2'] }[s] ?? []) tests.add(t);
  };
  for (const f of filer.filter((f) => f === 'index.html' || f === 'style.css')) {
    const skærme = skærmeForLinjer(f, mod, git, jsFiler, importører, SKÆRME);
    if (!skærme) {
      console.log(`${f}: en ændret linje hører ikke til én skærm, så alle tests køres.`);
      return ALLE;
    }
    console.log(`${f}: ændret på ${[...skærme].map((s) => '#' + s).join(', ') || 'ingen skærm'}`);
    for (const s of skærme) testsForSkærm(s);
  }
  // En turs tekster (js/data/forloeb/<tur>.js): liste.js importerer dem alle og bruges af alle skærme, så ellers blev næsten alle
  // tests valgt. Turens egne tests er dem, der læser filen, åbner turen (forloeb=<id> eller kører() === '<id>'), står i EGEN_TEST for
  // filen eller for dem, der importerer den (undtagen liste.js), og bogens egen test (bogTest). Med følger de tests, der går alle ture
  // igennem. Findes der ingen egen test, giver det null, og filen følges som de andre.
  const testsForTur = (f) => {
    if (!/^js\/data\/forloeb\/[\w-]+\.js$/.test(f) || f.endsWith('/liste.js') || !existsSync(PROJEKT + f)) return null;
    const tekst = readFileSync(PROJEKT + f, 'utf8');
    const ider = [...tekst.matchAll(/^  id: '([\w-]+)'/gm)].map((m) => m[1]);
    const egne = new Set([f, ...importører.get(f)].filter((m) => m !== 'js/data/forloeb/liste.js').flatMap((m) => EGEN_TEST[m] ?? []));
    for (const t of bogTest(f)) egne.add(t);
    const åbner = new RegExp(`forloeb=(${ider.join('|')})(?![\\w-])|kører(\\?\\.)?\\(\\) === '(${ider.join('|')})'`);
    for (const t of ALLE) if (besøger[t].includes(f.slice(3)) || (ider.length && åbner.test(besøger[t]))) egne.add(t);
    const fælles = ['forloeb', 'forloeb-plads', 'karrusel'];
    return [...egne].some((t) => !fælles.includes(t)) ? [...egne, ...fælles] : null;
  };
  for (const f of filer) {
    const test = f.match(/^tests\/([\w-]+)\.mjs$/)?.[1];
    if (ALLE.includes(test)) tests.add(test);
    if (test === 'opdagelser-faelles') for (const t of ['opdagelser', 'opdagelser-2']) tests.add(t);
    for (const t of bogTest(f)) tests.add(t);
    if (!importører.has(f)) continue;
    const turens = testsForTur(f);
    if (turens) {
      for (const t of turens) tests.add(t);
      continue;
    }
    // Filen selv og alle, der (gennem andre) importerer den
    const berørt = new Set([f]);
    for (const m of berørt) for (const i of importører.get(m) ?? []) if (i !== 'js/main.js') berørt.add(i);
    for (const m of berørt) {
      for (const t of EGEN_TEST[m] ?? []) tests.add(t);
      if (SKÆRME[m]) for (const t of ALLE) if (besøger[t].includes(`#${SKÆRME[m]}`)) tests.add(t);
    }
  }
  const valgt = ALLE.filter((t) => tests.has(t));
  console.log(`Ændrede filer: ${filer.join(', ') || 'ingen'}\nTests: ${valgt.join(', ') || 'ingen'}\n`);
  return valgt;
}

// Hvilke skærme de ændrede linjer i index.html eller style.css hører til (et Set), eller null, hvis det ikke kan afgøres
// for alle linjerne. Både den nye og den gamle udgave af filen ses efter, så også slettede linjer tæller.
// - index.html: linjen står inde i en <section id="…" class="skærm …">
// - style.css: reglen, linjen står i, har et #id, der hører til en skærm (fx #reaktor .del-vælger), eller en klasse,
//   der kun bruges på én eller få skærme (i index.html eller i de js-filer, skærmene bygges af). En regel for noget,
//   der også bruges uden for skærmene eller ikke kan findes (.knap, button, :root), giver null.
function skærmeForLinjer(fil, mod, git, jsFiler, importører, SKÆRME) {
  const ny = readFileSync(PROJEKT + fil, 'utf8').split('\n');
  const gammel = git('show', `${mod}:${fil}`).stdout.split('\n');
  const nyeLinjer = [], gamleLinjer = [];
  for (const [, a, b, c, d] of git('diff', '-U0', mod, '--', fil).stdout.matchAll(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/gm)) {
    for (let i = 0; i < Number(b ?? 1); i++) gamleLinjer.push(Number(a) - 1 + i);
    for (let i = 0; i < Number(d ?? 1); i++) nyeLinjer.push(Number(c) - 1 + i);
  }
  // Skærmene i index.html (linjenumre fra start til </section>). En skærms hjælp (fx <div class="overlag …"
  // id="hjælpKvante">, til den første </div> med to mellemrum foran) hører også til skærmen.
  const skærmIdér = new Set(Object.values(SKÆRME));
  const skærmIHtml = (linjer) => {
    const ud = new Array(linjer.length).fill(null);
    let nu = null, hjælp = false;
    linjer.forEach((l, i) => {
      const start = l.match(/^\s*<section id="([\w-]+)" class="skærm/);
      if (start) nu = start[1];
      const dialog = !nu && l.match(/^  <div class="overlag[^"]*" id="hjælp(\w+)"/);
      if (dialog && skærmIdér.has(dialog[1].toLowerCase())) { nu = dialog[1].toLowerCase(); hjælp = true; }
      ud[i] = nu;
      if (nu && !hjælp && /^  <\/section>/.test(l)) nu = null;
      if (nu && hjælp && /^  <\/div>/.test(l)) { nu = null; hjælp = false; }
    });
    return ud;
  };
  const html = readFileSync(PROJEKT + 'index.html', 'utf8').split('\n');
  const htmlSkærm = skærmIHtml(html);
  if (fil === 'index.html') {
    const gSkærm = skærmIHtml(gammel);
    const skærme = [...nyeLinjer.map((i) => htmlSkærm[i]), ...gamleLinjer.map((i) => gSkærm[i])];
    return skærme.every(Boolean) ? new Set(skærme) : null;
  }
  // style.css: hvor id'er og klasser bruges
  const jsSkærme = new Map();
  for (const f of jsFiler) {
    const nåede = new Set([f]);
    for (const m of nåede) for (const i of importører.get(m) ?? []) if (i !== 'js/main.js') nåede.add(i);
    const s = new Set([...nåede].map((m) => SKÆRME[m]).filter(Boolean));
    if (['js/karrusel.js', 'js/turlinje.js', 'js/turekort.js', 'js/menuboble.js'].includes(f)) s.add('menu'); // menuens egne filer (hentes af main.js)
    if (f === 'js/solsystem/film.js') s.add('solsystem'); // filmen over Olympus Mons (hentes af mars.js med import())
    if (f === 'js/main.js' || !s.size) s.add('*'); // bruges også uden for skærmene
    jsSkærme.set(f, s);
  }
  const jsTekst = new Map(jsFiler.map((f) => [f, readFileSync(PROJEKT + f, 'utf8')]));
  const huskBrug = new Map();
  const brugtPå = (navn) => {
    if (huskBrug.has(navn)) return huskBrug.get(navn);
    const ord = new RegExp(`(?<![\\w-])${navn.replace(/[-]/g, '\\-')}(?![\\w-])`);
    const s = new Set();
    html.forEach((l, i) => { if (/(id|class)="/.test(l) && ord.test(l)) s.add(htmlSkærm[i] ?? '*'); });
    for (const [f, t] of jsTekst) if (ord.test(t)) for (const x of jsSkærme.get(f)) s.add(x);
    if (SKÆRME_ID.has(navn)) { s.clear(); s.add(navn); }
    huskBrug.set(navn, s);
    return s;
  };
  // Selektorerne, som hver linje står inde i (også en linje med selektoren selv)
  const selektorer = (linjer) => {
    const ud = [];
    const stak = [];
    let kommentar = false;
    for (const rå of linjer) {
      let l = rå;
      if (kommentar) { const e = l.indexOf('*/'); if (e < 0) { ud.push(null); continue; } l = l.slice(e + 2); kommentar = false; }
      l = l.replace(/\/\*.*?\*\//g, '');
      if (l.includes('/*')) { l = l.slice(0, l.indexOf('/*')); kommentar = true; }
      if (rå.trim() && !l.trim()) { ud.push(null); continue; } // kun en kommentar: ændrer intet på skærmen
      const her = stak.slice();
      let rest = l;
      for (let k; (k = rest.search(/[{}]/)) >= 0; rest = rest.slice(k + 1)) {
        if (rest[k] === '{') { stak.push(rest.slice(0, k).trim()); her.push(stak.at(-1)); } else stak.pop();
      }
      ud.push(her);
    }
    return ud;
  };
  const SKÆRME_ID = new Set(Object.values(SKÆRME).concat(['menu', 'ordbog', 'gaader', 'opdagelser']));
  const skærmeForSelektor = (sel) => {
    let alle = new Set();
    // (delt ved kommaerne uden for parenteser, så :is(a, b) og :not(a, b) bliver hele)
    for (const del of sel.split(/,(?![^(]*\))/)) {
      if (del.trim().startsWith('@') || !del.trim()) continue;
      const navne = [...del.matchAll(/[#.]([\w\u00c0-\u024f-]+)/g)].map((m) => m[1]);
      // Snit af de skærme, navnene bruges på (et navn, der også bruges uden for skærmene, begrænser intet)
      let snit = null;
      // Står en skærms id i vælgeren (fx #fusion.skærm.skjul-højre), gælder den kun den skærm
      const id = navne.find((n) => SKÆRME_ID.has(n));
      if (id) { alle.add(id); continue; }
      for (const n of navne) {
        const s = brugtPå(n);
        if (!s.size || s.has('*')) continue;
        snit = snit ? new Set([...snit].filter((x) => s.has(x))) : new Set(s);
      }
      if (!snit || !snit.size) return null;
      for (const x of snit) alle.add(x);
    }
    return alle;
  };
  const skærme = new Set();
  for (const [linjer, numre] of [[ny, nyeLinjer], [gammel, gamleLinjer]]) {
    const sel = selektorer(linjer);
    for (const i of numre) {
      if (!linjer[i]?.trim() || sel[i] === null) continue; // tomme linjer og kommentarer
      const regler = (sel[i] ?? []).filter((r) => !r.startsWith('@'));
      if (!regler.length) return null;
      // Den inderste regel afgør, hvad linjen gælder for
      const s = skærmeForSelektor(regler.at(-1));
      if (!s) return null;
      for (const x of s) skærme.add(x);
    }
  }
  return skærme;
}

async function serverSvarer() {
  try {
    // Svaret læses færdigt: Ellers går Node 22.23's fetch ned (assert(!this.paused) i undici), når Pythons server lukker forbindelsen
    const svar = await fetch(ADRESSE);
    await svar.arrayBuffer();
    return svar.ok;
  } catch {
    return false;
  }
}

let server = null;
if (!(await serverSvarer())) {
  const port = new URL(ADRESSE).port || '80';
  for (const python of ['python3', 'python']) {
    const p = spawn(python, ['-m', 'http.server', port], { cwd: PROJEKT, stdio: 'ignore' });
    p.on('error', () => {});
    for (let i = 0; i < 20 && !(await serverSvarer()); i++) await new Promise((r) => setTimeout(r, 250));
    if (await serverSvarer()) {
      server = p;
      break;
    }
    p.kill();
  }
  if (!server) {
    console.error(`Ingen server på ${ADRESSE}, og den kunne ikke startes. Start den selv: python -m http.server 8765`);
    process.exit(1);
  }
}

// Kør én test og vent på den (uden at stoppe de andre, hvis der køres flere ad gangen)
function kørTest(navn) {
  return new Promise((færdig) => {
    const t0 = Date.now();
    const p = spawn(process.execPath, [`${MAPPE}${navn}.mjs`]);
    let ud = '';
    p.stdout.on('data', (d) => { ud += d; });
    p.stderr.on('data', (d) => { ud += d; });
    // Højst 15 minutter pr. test. mars tog 591 af 600 s, da grænsen var 10 minutter (M8b, oktober 2026), og fejlede, når
    // tunge beregninger kørte ved siden af
    const stop = setTimeout(() => { ud += '\nFEJL: testen blev stoppet efter 15 minutter\n'; p.kill(); }, 15 * 60 * 1000);
    p.on('close', (kode) => {
      clearTimeout(stop);
      færdig({ navn, ok: kode === 0, linjer: ud.split('\n'), sek: Math.round((Date.now() - t0) / 1000) });
    });
  });
}

// Målte tider pr. test i sekunder. Filen er kun til rækkefølgen, så den behøver ikke passe præcist, og den skrives kun med
// --gem-tider (ellers ville hver kørsel ændre den og give merge-konflikter)
const TIDSFIL = `${MAPPE}tider.json`;
const tider = existsSync(TIDSFIL) ? JSON.parse(readFileSync(TIDSFIL, 'utf8')) : {};
// Røgtesten først (den siger hurtigst, om noget er helt galt), så tests uden målt tid (de kan være lange), så de længste
const vægt = (navn) => (navn === 'roeg' ? Infinity : tider[navn] ?? 1e6);

const start = Date.now();
const dumpede = [];
const målte = {};
// Tre ad gangen på mindst 4 kerner, ellers to (målt 22. december 2026 på 4 kerner: 31-32 min mod 44, og ingen flere røde tests)
const samtidig = Number(argumenter.find((a) => a.startsWith('--samtidig='))?.split('=')[1] ?? (availableParallelism() >= 4 ? 3 : 2));
const kø = [...valgte].sort((a, b) => (vægt(b) === vægt(a) ? 0 : vægt(b) - vægt(a)));
async function arbejder() {
  while (kø.length) {
    const { navn, ok, linjer, sek } = await kørTest(kø.shift());
    if (ok) målte[navn] = sek;
    const tal = [...linjer].reverse().find((l) => /\d+ OK, \d+ (FEJL|fejl)/.test(l))?.trim() ?? '';
    console.log(`${ok ? 'OK  ' : 'FEJL'} ${navn.padEnd(15)} ${tal.padEnd(16)} ${sek} s`);
    if (!ok) {
      dumpede.push(navn);
      visFejl(linjer);
    }
  }
}
// De røde tjek i en test (eller de sidste linjer, hvis den gik ned uden at skrive et tjek), også stedet i testen
// ("at … tests/navn.mjs:123"), når en ventetid løb ud
function visFejl(linjer) {
  const fejl = linjer.filter((l) => /^FEJL|pageerror|error|Error|Timeout \d+ms|^\s+at .*\/tests\/[\w-]+\.mjs:\d+/.test(l));
  console.log((fejl.length ? fejl : linjer.slice(-15)).slice(0, 15).map((l) => `     ${l}`).join('\n'));
}
await Promise.all(Array.from({ length: samtidig }, arbejder));
// Fejlede noget, mens to kørte samtidig, så kør det igen alene
const alene = [];
if (samtidig > 1 && dumpede.length) {
  console.log('\nKører de fejlede tests igen, én ad gangen:');
  for (const navn of [...dumpede]) {
    const { ok, linjer, sek } = await kørTest(navn);
    const tal = [...linjer].reverse().find((l) => /\d+ OK, \d+ (FEJL|fejl)/.test(l))?.trim() ?? '';
    console.log(`${ok ? 'OK  ' : 'FEJL'} ${navn.padEnd(15)} ${tal.padEnd(16)} ${sek} s (alene)`);
    if (!ok) visFejl(linjer);
    if (ok) { alene.push(navn); dumpede.splice(dumpede.indexOf(navn), 1); }
  }
}
server?.kill();
const minutter = ((Date.now() - start) / 60000).toFixed(1);
console.log(dumpede.length ? `\n${dumpede.length} af ${valgte.length} fejlede: ${dumpede.join(', ')} (${minutter} min)` : `\nAlle ${valgte.length} bestod (${minutter} min)`);
if (argumenter.includes('--gem-tider')) {
  // De tests, der bestod i første forsøg, får den nye tid. De andre beholder den gamle, og tests, der ikke findes mere, ryger ud
  const nye = Object.fromEntries(Object.entries({ ...tider, ...målte }).filter(([t]) => ALLE.includes(t)).sort(([a], [b]) => (a < b ? -1 : 1)));
  writeFileSync(TIDSFIL, `${JSON.stringify(nye, null, 1)}\n`);
  console.log(`Tiderne er gemt i tests/tider.json (${Object.keys(målte).length} målt, ${samtidig} ad gangen).`);
}
if (alene.length) console.log(`OBS: ${alene.join(', ')} fejlede sammen med en anden test, men bestod alene. Undersøg det, før det kaldes ustabilt.`);
process.exit(dumpede.length ? 1 : 0);
