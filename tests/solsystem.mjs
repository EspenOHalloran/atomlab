// Solsystemet (Mars M4a og M4b): menukortet, listen med Solen, Jorden, Mars, Jupiter og Saturn (Solen og Jorden med egne visninger), flytningen af gemte data fra Kosmos,
// links til de flyttede fænomener og layoutet af menuen og listen på pc, tablet og telefon.
import { chromium, ADRESSE, ARGS, billedmappe } from './hjaelp.mjs';
const UD = billedmappe('solsystem');
const b = await chromium.launch({ args: ARGS });
const fejl = []; let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const FLYTTET = ['solstorm', 'solensfremtid', 'aarstider', 'formoerkelser', 'mars', 'saturn'];
const ALLE = ['overblik', 'solen', 'solstorm', 'solensfremtid', 'merkur', 'venus', 'jorden', 'aarstider', 'formoerkelser', 'mars', 'asteroider', 'jupiter', 'saturn', 'underisen', 'landhuygens', 'staamaaner', 'uranus', 'neptun', 'pluto', 'yderst']; // (underisen, landhuygens og staamaaner står under Saturn, spor Måner)

async function side(vp, gemt, opt = {}) {
  const s = await (await b.newContext({ viewport: vp, ...opt })).newPage();
  s.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  s.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fejl.push(m.type() + ': ' + m.text()); });
  if (gemt) await s.addInitScript((g) => { if (!sessionStorage.getItem('sat')) { sessionStorage.setItem('sat', '1'); for (const [k, v] of Object.entries(g)) localStorage.setItem(k, v); } }, gemt);
  await s.goto(`${ADRESSE}/?test`);
  await s.waitForFunction(() => window.atomlabTest);
  return s;
}
// Et tryk på en anden klode viser først rejseskiltet. Kloden bygges, når det er tegnet, så testen venter på det.
const efterRejsen = (s) => s.waitForFunction(() => !document.querySelector('#solsystemVindue .rejseskilt')?.classList.contains('vist'), null, { timeout: 20000, polling: 50 });
const vis = (s, skærm) => s.evaluate((sk) => { location.hash = `#${sk}`; }, skærm).then(() => s.waitForFunction((sk) => document.querySelector(`#${sk}:not(.skjult)`), skærm));

// ---------- Gemte data flytter med fra Kosmos ----------
{
  const s = await side({ width: 1280, height: 800 }, { atomlabKosmos: 'saturn', atomlabKosmosSet: JSON.stringify(['bigbang', 'mars', 'saturn']) });
  const rummet = await s.evaluate(() => atomlabTest.karrusel.verdener().find((v) => v.id === 'rummet')?.dele);
  tjek('menuen: Solsystemet står lige før Kosmos i Rummet', rummet?.join() === 'solsystem,kosmos', JSON.stringify(rummet));
  await s.click('.alle-ture-knap');
  const tal = await s.evaluate(() => ['solsystem', 'kosmos'].map((id) => document.querySelector(`#fremgangListe [data-del="${id}"] .fremgang-tal`)?.textContent));
  // (Kosmos har en forside, oversigt, siden 16. november 2026, og den tælles med som overblikket i Solsystemet)
  tjek('"Din fremgang": 2 af 20 besøgt i Solsystemet (med overblikket) og 1 af 14 i Kosmos (med forsiden)', tal[0] === '2 af 20 besøgt' && tal[1] === '1 af 14 besøgt', JSON.stringify(tal));
  await s.keyboard.press('Escape');
  await vis(s, 'solsystem');
  const sol = await s.evaluate(() => ({ valgt: atomlabTest.solsystem.valgt(), set: document.getElementById('solsystemSet').textContent, ider: atomlabTest.solsystem.fænomener }));
  tjek('Solsystemet åbner på forsiden (overblikket) og tæller den som set: 3 af 20 set', sol.valgt === 'overblik' && sol.set === '3 af 20 set', JSON.stringify(sol));
  tjek('Solsystemet har Solen, Jorden, Jupiter, Uranus, Neptun og de seks flyttede fænomener i rækkefølge', sol.ider.join() === ALLE.join(), JSON.stringify(sol.ider));
  const prikker = await s.evaluate(() => [...document.querySelectorAll('#solsystem .kosmos-valg.ny')].map((k) => k.dataset.id));
  tjek('de sete kloder (Mars og Saturn) har ingen prik, de andre har', prikker.join() === 'solen,merkur,venus,jorden,asteroider,jupiter,uranus,neptun,pluto,yderst', JSON.stringify(prikker));
  // Solsystemets forside beholder sine paneler (kun Kosmos har forsideAlene)
  tjek('Solsystemets forside har stadig listen til venstre', !(await s.evaluate(() => document.getElementById('solsystem').classList.contains('kun-forside'))) && await s.isVisible('#solsystem .venstre-panel'));
  await s.click('#solsystem .sol-klode[data-id="solen"]');
  await efterRejsen(s);
  // Træet tegnes ved næste tjek (fire gange i sekundet), så vent på knappen (under belastning var den der ikke endnu)
  await s.waitForSelector('#solsystemTræ button[data-id="solstorm"]', { timeout: 10000 }).catch(() => {});
  tjek('forsøgene, man ikke har set, har en prik i træet', await s.evaluate(() => document.querySelector('#solsystemTræ button[data-id="solstorm"]').classList.contains('ny')));
  await vis(s, 'kosmos');
  const kos = await s.evaluate(() => ({ valgt: atomlabTest.kosmos.valgt(), set: document.getElementById('kosmosSet').textContent, gemt: JSON.parse(localStorage.getItem('atomlabKosmosSet')) }));
  tjek('Kosmos starter på forsiden og tæller den som set: 2 af 14 set', kos.valgt === 'oversigt' && kos.set === '2 af 14 set', JSON.stringify(kos));
  tjek('de flyttede er væk fra Kosmos\' gemte liste', !kos.gemt.some((id) => FLYTTET.includes(id)), JSON.stringify(kos.gemt));
  // Linket på Kosmos' forside og linket i Hvid dværg
  tjek('Kosmos: linket til Solsystemet på forsiden', await s.isVisible('#kosmos .kf-top .kosmos-videre'));
  await s.click('#kosmos .kf-top .kosmos-videre');
  await s.waitForFunction(() => document.querySelector('#solsystem:not(.skjult)'));
  tjek('linket åbner Solsystemet', true);
  await vis(s, 'kosmos');
  await s.evaluate(() => atomlabTest.kosmos.vælg('hviddvaerg'));
  await s.click('#kosmosTekst [data-gaa="solsystem:solensfremtid"]');
  await s.waitForFunction(() => document.querySelector('#solsystem:not(.skjult)'));
  tjek('Hvid dværg: "Solens fremtid" åbner Solens fremtid i Solsystemet', (await s.evaluate(() => atomlabTest.solsystem.valgt())) === 'solensfremtid');
  await s.context().close();
}

// ---------- Listen, hjælpen og grundstofkortets link (pc) ----------
{
  const s = await side({ width: 1280, height: 800 });
  await vis(s, 'solsystem');
  // U1 (docs/plan-ux.md): kloderne på én række og et træ med den valgte klodes steder, måner og forsøg
  const kloder = await s.evaluate(() => [...document.querySelectorAll('#solsystem .sol-klode')].map((k) => k.textContent));
  tjek('kloderne: Solsystemet (overblikket), Solen, Merkur, Venus, Jorden, Mars, Asteroidebæltet, Jupiter, Saturn, Uranus, Neptun, Pluto og Yderst ude (efter afstanden til Solen)', kloder.join() === '🪐Solsystemet,☀️Solen,🌑Merkur,🟡Venus,🌍Jorden,🔴Mars,🪨Asteroidebæltet,🟠Jupiter,🪐Saturn,Uranus,🔵Neptun,🤍Pluto,❄️Yderst ude', JSON.stringify(kloder));
  tjek('Uranus har et rundt, tegnet ikon og intet hjerte (29. december 2026)', await s.evaluate(() => Boolean(document.querySelector('#solsystem .sol-klode[data-id="uranus"] .kosmos-valg-ikon svg circle'))));
  tjek('Solsystemet åbner på overblikket (forsiden, 15. november 2026)', (await s.evaluate(() => atomlabTest.solsystem.valgt())) === 'overblik');
  tjek('"Indstillinger" er foldet sammen fra start, også på pc (eftersynet, fund 5)', !(await s.evaluate(() => atomlabTest.solsystem.styrÅben())));
  const træ = () => s.evaluate(() => atomlabTest.solsystem.træ());
  tjek('overblikkets træ: turen "Rundt om Solen" øverst og Solsystemet (Merkur og Pluto har deres egen visning fra MP1 og MP3)', (await træ()).map((p) => p.id).join() === 'tur:overblik,overblik', JSON.stringify(await træ()));
  await s.evaluate(() => atomlabTest.solsystem.vælg('solen'));
  let t = await træ();
  tjek('træet ved Solen: Solen og forsøgene Solstorm og Solens fremtid', t.map((p) => p.id).join() === 'solen,solstorm,solensfremtid' && t[0].valgt, JSON.stringify(t));
  tjek('gruppen hedder "Forsøg"', (await s.textContent('#solsystemTræ .sol-gruppe-navn')) === 'Forsøg');
  await s.click('#solsystem .sol-klode[data-id="jorden"]');
  await efterRejsen(s);
  tjek('et tryk på Jorden åbner Jordens egen visning', (await s.evaluate(() => atomlabTest.solsystem.valgt())) === 'jorden');
  tjek('Jordens klode er markeret', await s.evaluate(() => document.querySelector('#solsystem .sol-klode[data-id="jorden"]').classList.contains('valgt')));
  t = await træ();
  tjek('træet ved Jorden: Jorden, Månen (under Måner), Årstiderne med turen og Formørkelser', t.map((p) => p.id).join() === 'jorden,månen,aarstider,tur:aarstider,formoerkelser' && t[0].valgt, JSON.stringify(t));
  tjek('vejen i toplinjen: › Jorden', (await s.textContent('#solsystemVej')) === '› Jorden');
  await s.click('#solsystemTræ button[data-sted="månen"]');
  tjek('Månen i træet: kameraet flyver til Månen', (await s.evaluate(() => atomlabTest.solsystem.sted())) === 'månen');
  const hoved = await s.evaluate(() => ({ navn: solsystemNavn.textContent, under: solsystemUndertitel.textContent, vej: solsystemVej.textContent, side: atomlabTest.solsystem.side() }));
  tjek('ved Månen: panelet hedder Månen, vejen er › Jorden › Månen, og siden er Månens egen med Månens tal (U3)', hoved.navn === 'Månen' && hoved.vej === '› Jorden › Månen' && hoved.side.nøgle === 'jorden:månen' && hoved.side.tal.join() === 'Bredde,Afstand,En omgang,Fra fuldmåne til fuldmåne' && hoved.side.sidst === 'Ærligt talt' && !/Danmark/.test(hoved.side.tekst), JSON.stringify(hoved));
  tjek('ved Månen: Månen er markeret i træet', (await træ()).find((p) => p.id === 'månen').valgt);
  tjek('"Lige nu" står i højre panel og er tom ved Månen (Månens side fortæller om den)', await s.evaluate(() => Boolean(solsystemForklaring.closest('.højre-panel')) && solsystemForklaring.textContent === '' && /bundet rotation/.test(solsystemTekst.textContent)));
  await s.click('#solsystemVej button');
  tjek('vejen: et tryk på "Jorden" flyver tilbage', (await s.evaluate(() => atomlabTest.solsystem.sted())) === 'jorden' && (await s.textContent('#solsystemNavn')) === 'Jorden');
  await s.click('#solsystemTræ button[data-id="aarstider"]');
  tjek('forsøget Årstiderne åbner og er markeret, og vejen er › Jorden › Årstiderne', (await s.evaluate(() => atomlabTest.solsystem.valgt())) === 'aarstider' && (await træ()).find((p) => p.id === 'aarstider').valgt && (await s.textContent('#solsystemVej')) === '› Jorden › Årstiderne');
  await s.click('#solsystemTræ button[data-sted="månen"]');
  await efterRejsen(s);
  tjek('fra Årstiderne: Månen i træet åbner Jorden og flyver til Månen', (await s.evaluate(() => [atomlabTest.solsystem.valgt(), atomlabTest.solsystem.sted()].join())) === 'jorden,månen');
  tjek('"Månen" er ikke en kontakt i Styr-boksen', !(await s.evaluate(() => atomlabTest.solsystem.knapper())).includes('Månen'));
  tjek('"Prøv selv" og pauseknappen i panelet er væk', !(await s.$('#solsystemStyring')) && !(await s.$('#solsystemPause')));
  await s.click('#solsystem .kosmos-valg[data-id="mars"]');
  await efterRejsen(s);
  tjek('Mars kan vælges', (await s.evaluate(() => atomlabTest.solsystem.valgt())) === 'mars' && (await s.textContent('#solsystemNavn')) === 'Mars');
  await s.screenshot({ path: `${UD}/pc-mars.png` });
  await s.click('#solsystemHjælp');
  tjek('hjælpen vises', await s.isVisible('#hjælpSolsystem'));
  await s.keyboard.press('Escape');
  // Tidsknappen hører til skærmen
  await s.click('#solsystemTid button[data-tid="pause"]');
  tjek('pause i Solsystemet', await s.evaluate(() => atomlabTest.solsystem.pause()));
  await s.click('#solsystemTid button[data-tid="spil"]');
  // Grundstofkortet for carbon linker til Solens fremtid
  await vis(s, 'system');
  await s.evaluate(() => atomlabTest.system.åbn(6));
  await s.click('#sysMere summary').catch(() => {});
  await s.click('button:has-text("Solsystemet: Solens fremtid")');
  await s.waitForFunction(() => document.querySelector('#solsystem:not(.skjult)'));
  tjek('grundstofkortet: "Solsystemet: Solens fremtid" åbner det', (await s.evaluate(() => atomlabTest.solsystem.valgt())) === 'solensfremtid');
  // Tilbage til menuen rydder op
  await s.click('#solsystem a[href="#"]');
  await s.waitForFunction(() => document.querySelector('#menu:not(.skjult)'));
  tjek('Solsystemet ryddet', (await s.evaluate(() => atomlabTest.solsystem.antalObjekter())) === 1);
  await s.context().close();
}

// ---------- Menuen og listen i alle størrelser ----------
const STØRRELSER = [
  ['pc', { width: 1440, height: 900 }],
  ['tablet-langs', { width: 1180, height: 820 }],
  ['tablet-hoejkant', { width: 820, height: 1180 }],
  ['telefon', { width: 390, height: 844 }],
  ['telefon-langs', { width: 844, height: 390 }],
];
for (const [navn, vp] of STØRRELSER) {
  const s = await side(vp, null, navn === 'pc' ? {} : { hasTouch: true, isMobile: true });
  // Menuen (ringen): det runde vindue forrest står i midten og helt inde på skærmen, og intet stikker ud til siden (navnet og feltet måles i karrusel)
  const menu = await s.evaluate(() => {
    const r = document.querySelector('#menu .verden.midt .verden-rund').getBoundingClientRect();
    // På telefonen på langs er ringen i venstre halvdel og feltet til højre (docs/kode/menu.md)
    const midte = innerHeight < 500 && innerWidth > innerHeight ? document.querySelector('#menuVindue').getBoundingClientRect() : { left: 0, right: innerWidth };
    return { midt: (r.left + r.right) / 2 - (midte.left + midte.right) / 2, inde: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, bredde: document.documentElement.scrollWidth - innerWidth };
  });
  tjek(`${navn}: menuen: verdenen forrest står i midten og helt inde på skærmen`, Math.abs(menu.midt) < 3 && menu.inde && menu.bredde <= 0, JSON.stringify(menu));
  await s.screenshot({ path: `${UD}/${navn}-menu.png` });
  await vis(s, 'solsystem');
  await s.evaluate(() => atomlabTest.solsystem.vælg('formoerkelser'));
  await s.waitForTimeout(400);
  const hoveder = await s.evaluate(() => [...document.querySelectorAll('#solsystem .sol-klode')].map((k) => { const r = k.getBoundingClientRect(); return { y: Math.round(r.top), x: Math.round(r.left), synlig: r.width > 0 }; }));
  // Ti kloder (Venus kom med 9. november 2026, Merkur og Pluto 17. november 2026) i et gitter (fem pr. række på pc, tre ved smalle
  // paneler): alle rækker er fulde undtagen den sidste. "Solsystemet" (den første) har to felter (E14, 16. november 2026),
  // så der er 12 felter i alt. Asteroidebæltet (A1, 7. december 2026) har også to felter: 12 kloder i 14 felter.
  // Yderst ude (U1, 2. januar 2027) er den 13. og har hele den sidste række.
  const iRække1 = hoveder.filter((h) => h.y === hoveder[0].y).length + 1; // felter i første række
  const klodeRækker = Math.ceil((hoveder.length - 1 + 2) / iRække1) + 1;
  tjek(`${navn}: de ${hoveder.length} kloder står i ${klodeRækker} rækker med ${iRække1} felter i hver`, hoveder.length === 13 && iRække1 >= 3 && new Set(hoveder.map((h) => h.y)).size === klodeRækker && hoveder.every((h) => h.synlig), JSON.stringify(hoveder));
  tjek(`${navn}: kun Jordens forsøg står i træet`, (await s.isVisible('#solsystemTræ button[data-id="aarstider"]')) && !(await s.$('#solsystemTræ button[data-id="solstorm"]')));
  const vindue = await s.evaluate(() => document.getElementById('solsystemVindue').getBoundingClientRect().height);
  tjek(`${navn}: 3D-billedet har plads`, vindue > 150, vindue);
  await s.screenshot({ path: `${UD}/${navn}-solsystem.png` });
  await s.context().close();
}

// ---------- Siden i lag (U3): hvert sted i træet har sin egen side ----------
{
  const s = await side({ width: 1280, height: 800 });
  await vis(s, 'solsystem');
  const S = (f, a) => s.evaluate(f, a);
  for (const klode of ['jorden', 'mars', 'jupiter', 'saturn']) {
    await S((k) => atomlabTest.solsystem.vælg(k), klode);
    await s.waitForTimeout(300);
    // Alle steder i træet har en side (også dem, der kun står, når man er ved stedet over dem)
    const mangler = await S(async (k) => {
      const f = (await import(`/js/kosmos/${k === 'jorden' ? 'jordkloden' : k}.js`)).default;
      const ider = f.træ.grupper.flatMap((g) => [g.id, ...g.punkter.flatMap((p) => [p.id, ...(p.under ?? []).map((u) => u.id)])]).filter(Boolean);
      return ider.filter((id) => !f.sider?.[id]?.ærligt || !(f.sider[id].tal?.length >= 2 && f.sider[id].tal.length <= 4));
    }, klode);
    tjek(`${klode}: alle steder i træet har en side med 2-4 tal og "Ærligt talt"`, mangler.length === 0, JSON.stringify(mangler));
    const forsøg = await S(() => atomlabTest.solsystem.fænomener);
    const ider = (await S(() => atomlabTest.solsystem.træ())).filter((p) => p.niveau > 0 && p.id && !p.id.startsWith('stå-') && p.id !== 'tur' && !p.id.startsWith('tur:') && !forsøg.includes(p.id)).map((p) => p.id);
    const ider2 = klode === 'mars' ? [...ider, 'caldera', 'skraent', 'phobos-mars'] : ider; // det tredje niveau
    for (const id of ider2) {
      await S((i) => atomlabTest.solsystem.gåTil(i), id);
      await s.waitForFunction(() => { const f = atomlabTest.solsystem.fænomen(); f.hop?.(); return !(f.tur?.().flyver ?? f.flyver?.()); }, null, { timeout: 30000, polling: 300 }).catch(() => {});
      await s.waitForTimeout(500);
      const sd = await S(() => atomlabTest.solsystem.side());
      const fase = await S(() => atomlabTest.solsystem.fase());
      const døde = sd.knapper.filter((k) => !k.findes && !['handling', 'tur'].includes(k.slags));
      tjek(`${klode} › ${id}: egen side, "Ærligt talt" sidst, ingen "Tryk", knapperne virker, og underteksten står ikke på siden`,
        sd.nøgle === `${klode}:${id}` && sd.sidst === 'Ærligt talt' && !/Tryk "|i listen/.test(sd.tekst) && !døde.length && (!fase || !sd.tekst.includes(fase.tekst)),
        JSON.stringify({ nøgle: sd.nøgle, sidst: sd.sidst, døde, fase: fase?.tekst }));
    }
  }
  // Forsøgene og Solen: siden, "Ærligt talt" og knapperne
  for (const id of ['solen', 'solstorm', 'solensfremtid', 'aarstider', 'formoerkelser']) {
    await S((i) => atomlabTest.solsystem.vælg(i), id);
    await s.waitForTimeout(300);
    // Formørkelsernes kontakt "Uden hældning" kommer først efter trinene (indtil da er knappen i teksten grå)
    if (id === 'formoerkelser') {
      tjek('formoerkelser: knappen "Uden hældning" i teksten er grå, før kontakten findes', (await S(() => atomlabTest.solsystem.side().knapper.find((k) => k.mål === 'Uden hældning').slået)));
      for (let i = 0; i < 12; i++) {
        const t = await S(() => atomlabTest.solsystem.trin());
        if (!t || t.nr >= t.ialt - 1) break;
        await S(() => atomlabTest.solsystem.trykPå('Næste'));
      }
    }
    const sd = await S(() => atomlabTest.solsystem.side());
    tjek(`${id}: Kort, emner, "Ærligt talt" sidst og knapper, der virker`, sd.kort && sd.emner.length >= 2 && sd.sidst === 'Ærligt talt' && sd.knapper.every((k) => k.findes), JSON.stringify(sd.knapper.filter((k) => !k.findes)));
  }
  // Solens fremtid peger på Hvid dværg i Kosmos
  await S(() => atomlabTest.solsystem.vælg('solensfremtid'));
  await S(() => document.querySelector('#solsystemTekst [data-gaa="kosmos:hviddvaerg"]').click());
  await s.waitForFunction(() => document.querySelector('#kosmos:not(.skjult)'));
  tjek('Solens fremtid: "Hvid dværg i Kosmos" åbner Hvid dværg', (await S(() => atomlabTest.kosmos.valgt())) === 'hviddvaerg');
  // Ordbogen kan pege på et sted (data-gaa="solsystem:mars:olympus")
  await S(() => { location.hash = '#ordbog'; });
  await s.waitForFunction(() => document.querySelector('#ordbog:not(.skjult)'));
  await S(() => { const b = document.createElement('button'); b.dataset.gaa = 'solsystem:mars:olympus'; b.id = 'prøveLink'; document.body.append(b); });
  await S(() => document.getElementById('prøveLink').click());
  await s.waitForFunction(() => atomlabTest.solsystem.sted?.() === 'olympus', null, { timeout: 15000 }).catch(() => {});
  tjek('et link til "solsystem:mars:olympus" åbner Mars og flyver til Olympus Mons', (await S(() => atomlabTest.solsystem.valgt())) === 'mars' && (await S(() => atomlabTest.solsystem.sted())) === 'olympus');
  await s.context().close();
}

console.log(fejl.length ? 'Konsol: ' + fejl.join(' | ') : 'Konsol: ingen fejl');
console.log(`${ok} OK, ${dårlig} FEJL`);
await b.close();
process.exit(dårlig || fejl.length ? 1 : 0);
