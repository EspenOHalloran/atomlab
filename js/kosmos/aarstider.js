// Årstiderne: Jorden på sin bane om Solen. Aksen hælder ca. 23,4° og peger samme vej hele året.
// Turen "Sommer til jul" (aarstider-forloeb.js) kommer først, og bagefter er datoen i kortet øverst i scenen til at lege med.
// Det første wow er: Det samme bundt lys bliver smurt ud over 4½ gange så meget jord om vinteren (lysbundtet).
// Kortet viser dagens længde og Solens højde i Danmark og Australien, og panelet viser fire steder. Tallene regnes ud i
// js/data/solbane.js for de rigtige steder (de passer med almanakkerne inden for få minutter, se tests/aarstider.mjs).
// Byggeklodserne (lysbundtet, stråler, akser, de fire kloder og kameraets plads) ligger i aarstider-dele.js.

import * as THREE from 'three';
import { sted, gå } from '../sideknap.js';
import { stjerne } from './faelles.js';
import { verden, ROLIG } from '../scene3d.js';
import { lavJorden, overflade } from './jorden.js';
import { lavAkse, AKSE_TOP, lavKloder, lavLysbundt, lavMålebånd, lavPile, lavSkilt, lavStråler, pasIRude, pxVed1, retningAf } from './aarstider-dele.js';
import { lavÅrstiderForløb } from './aarstider-forloeb.js';
import { lavHaven } from './staa-i-danmark-scene.js';
import { HÆLDNING, dagIÅret, dagIDag, datoTekst, måned, dagslængde, middagshøjde, afstand, solensLængde, timerTekst } from '../data/solbane.js';

const BANE = 12; // Jordens bane i animationen (1 astronomisk enhed)
const JORD_R = 1.8;
const RAD = Math.PI / 180;
const OMDREJNING = 9; // sekunder for én omdrejning af Jorden i animationen
const MIDDAG = 5; // sekunder, Jorden står stille, når det er middag i Danmark
const GLID = 3; // sekunder, Jorden er om at glide til juni eller december (knapperne i bjælken)
const BUNDT = 0.3; // lysbundtets bredde
const OMGANG = Math.PI * 2;

// De fire steder i panelet: navn, by, bredde og længde i grader (nord og øst er positive) og farve.
// skub = [øst, nord]: navnet flyttes lidt, så Danmark og N ikke står oven i hinanden. Kun Danmark og Australien står i scenen.
const STEDER = [
  { navn: 'Danmark', by: 'København', bredde: 55.68, længde: 12.57, farve: '#ffd166', skub: [0.55, -0.2], iScenen: true },
  { navn: 'Australien', by: 'Sydney', bredde: -33.87, længde: 151.21, farve: '#7ee0ff', skub: [0, 0.62], iScenen: true },
  { navn: 'Ækvator', by: 'Singapore', bredde: 1.35, længde: 103.82, farve: '#9dff9d' },
  { navn: 'Nordgrønland', by: 'Ilulissat', bredde: 69.22, længde: -51.1, farve: '#ff9de2' },
];

// Årstiden et sted (som DMI regner dem: vinter er december-februar, forår marts-maj osv.)
const NORD = ['vinter', 'vinter', 'forår', 'forår', 'forår', 'sommer', 'sommer', 'sommer', 'efterår', 'efterår', 'efterår', 'vinter'];
const SYD = ['sommer', 'sommer', 'efterår', 'efterår', 'efterår', 'vinter', 'vinter', 'vinter', 'forår', 'forår', 'forår', 'sommer'];
function årstid(sted, n) {
  if (Math.abs(sted.bredde) < 10) return 'ingen sommer og vinter';
  return (sted.bredde > 0 ? NORD : SYD)[måned(n)];
}

// De fire dage, hvor Jorden står ved et jævndøgn eller et solhverv (kloderne på banen og mærkerne på skyderen)
const DAGE = [
  { n: dagIÅret(3, 20), dag: '20. ', md: 'marts', vedSiden: true },
  { n: dagIÅret(6, 21), dag: '21. ', md: 'juni', afstand: true },
  { n: dagIÅret(9, 23), dag: '23. ', md: 'sept.' },
  { n: dagIÅret(12, 21), dag: '21. ', md: 'dec.', afstand: true },
];
const JUNI = DAGE[1].n, DECEMBER = DAGE[3].n;
// Pilene, der bliver stående efter Jorden i turen (mellem de fire kloder)
const PILE = [28, 50, 107, 136, 210, 238, 294, 316];
// Telefoner: skiltene i scenen er kortere (kortet siger, at det er Danmark)
const LILLE = () => Math.min(innerWidth, innerHeight) < 500;

// Jordens plads i banen på dag n. Ved sommersolhverv ligger Jorden på -x, så den nordlige halvdel hælder mod Solen (+x).
function jordPlads(n, v = new THREE.Vector3()) {
  const θ = (solensLængde(n) + 90) * RAD;
  const r = BANE * afstand(n) / 149.6;
  return v.set(Math.cos(θ) * r, 0, -Math.sin(θ) * r);
}

export default {
  id: 'aarstider',
  navn: 'Årstiderne',
  ikon: '🌍',
  tåger: false, // vores eget solsystem: sort himmel med stjerner
  undertitel: 'Hvorfor det er sommer i nord, når det er vinter i syd',
  citat: 'einsteinNysgerrighed',
  kamera: { retning: [0.15, 0.9, 1], radius: 17 },
  tal: [
    ['Jordaksen hælder', 'ca. 23,4°'],
    ['Tættest på Solen', 'ca. 3. januar'],
    ['Længste dag i København', 'ca. 17½ time'],
    ['Korteste dag i København', 'ca. 7 timer'],
  ],
  // Teksten i højre panel (siden i lag, U3 i docs/plan-ux.md)
  side: {
    kort: 'Jordens akse hælder ca. 23,4° og peger hele tiden samme vej ud i rummet, mod Nordstjernen. Det giver årstiderne. Træk i datoen øverst i billedet, og se, hvad der sker med lyset.',
    emner: [
      {
        titel: 'Hvorfor holder de jul om sommeren i Australien?',
        tekst: '<p>Den nordlige halvdel af Jorden hælder mod Solen i den ene halvdel af året og væk fra den i den anden. Når den hælder mod Solen, er det sommer i nord: Solen står højt på himlen, og dagene er lange. Samtidig hælder den sydlige halvdel væk fra Solen, så det er vinter i fx Australien.</p>',
      },
      {
        titel: 'Hvorfor er det varmere om sommeren?',
        tekst: '<p>Af to grunde. Solen står højere, så lyset rammer mere lige ned. I København står Solen ca. 58° over horisonten ved middag på årets længste dag og kun ca. 11° på den korteste. Om vinteren bliver det samme sollys derfor fordelt på et ca. 4½ gange større område, så hver kvadratmeter får mindre. Og om sommeren skinner Solen mange flere timer.</p>',
      },
      {
        titel: 'Er det ikke afstanden til Solen?',
        tekst: '<p>Nej. Jordens bane er næsten en cirkel. Jorden er tættest på Solen omkring 3. januar (ca. 147 mio. km) og længst væk i starten af juli (ca. 152 mio. km). I januar rammer der ca. 7 % mere sollys Jorden end i juli, og alligevel er det vinter i Danmark. Hvis afstanden gav årstiderne, ville hele Jorden have sommer på samme tid.</p>',
      },
      {
        titel: 'Hvor er forskellen størst?',
        tekst: '<p>Jo længere man er fra ækvator, jo større er forskellen mellem sommer og vinter. Ved ækvator er dagen ca. 12 timer hele året. Nord for polarcirklen, fx i Nordgrønland, går Solen slet ikke ned midt på sommeren, og midt på vinteren står den slet ikke op.</p>',
      },
    ],
    videre: [sted('jorden', 'Jorden lige nu'), gå('solsystem:formoerkelser', 'Formørkelser')],
    nørd: `
      <p><b>Jævndøgn og solhverv:</b> Ved jævndøgn (ca. 20. marts og 23. september) står Solen lige over ækvator, og dag og nat er næsten lige lange overalt. Ved solhverv (ca. 21. juni og 21. december) står Solen længst mod nord eller syd, og dagen er længst eller kortest.</p>
      <p><b>Middag</b> betyder her det tidspunkt, hvor Solen står højst. I København er det ca. kl. 13.10 på årets længste dag (fordi uret er stillet til sommertid) og ca. kl. 12.10 på den korteste.</p>
      <p><b>Polarcirklen</b> ligger ca. 66,6° nord for ækvator (90° minus 23,4°). Mellem den og Nordpolen er der mindst én dag om året, hvor Solen ikke går ned, og mindst én, hvor den ikke står op. (Lige ved cirklen snyder luften lidt: Den bøjer lyset, så man kan skimte Solen midt på dagen.) I Ilulissat i Grønland er der midnatssol i ca. to måneder (ca. 20. maj til 23. juli) og mørketid i ca. seks uger (ca. 30. november til 11. januar). Mørketid er ikke kulsort i Ilulissat: Midt på dagen er der tusmørke.</p>
      <p><b>Hvorfor er juli varmere end 21. juni?</b> Land og hav er længe om at blive varme og om at køle af igen. Derfor er det som regel varmest i juli og august og koldest i januar og februar, lidt efter solhverv.</p>
      <p><b>Lidt over 12 timer ved ækvator:</b> I Singapore er dagen mellem ca. 12 t 03 min og 12 t 12 min hele året. Den er lidt over 12 timer, fordi luften bøjer sollyset, så man kan se Solen et par minutter, før den egentlig er over horisonten, og et par minutter efter den er gået ned. Og dagen regnes fra Solens øverste kant.</p>`,
    billeder: '<p>Billederne af Jorden er fra NASA. Jorden om dagen er sat sammen af satellitbilleder fra 2004, én måned for hver årstid, så man kan se sneen komme og gå, når du flytter datoen. Byernes lys om natten er fra 2016.</p>',
    ærligt: '<p>Solen og Jorden er tegnet alt for store i forhold til banen. Solen er ca. 109 gange bredere end Jorden, og afstanden mellem dem er ca. 11.700 gange Jordens bredde. I virkeligheden går der ca. 365 døgn, mens Jorden kommer én tur rundt om Solen. Tallene i panelet er regnet ud for de rigtige steder med den rigtige hældning, fra solopgang til solnedgang. Skyerne er de samme hele året. Bjergene er gjort højere, og luften om Jorden er tegnet ca. 10 gange tykkere end i virkeligheden. Ellers kunne man ikke se dem. Stykket jord i Danmark er tegnet kæmpestort, og Solens lys rammer i virkeligheden hele dagsiden på én gang. Jorden holder heller ikke pause, når det er middag i Danmark. Det gør den kun her, så du kan nå at se lyset.</p><p>Haven i "Stå i Danmark" er fundet på. Solen er tegnet stor og tæt på, lyset i december er gjort stærkere, så du kan se noget, og lyset i vinduerne er pynt. Det skifter fra år til år, hvornår træerne springer ud og taber bladene, tit med et par uger. Men Solens højde og skyggens længde passer.</p>',
  },

  lav(gruppe, { fase, kamera, opdaterKnapper, forklaring, toplag, tiden, vælgFænomen, fraLink }) {
    const rum = new THREE.Group(); // alt ude i rummet (skjules, mens man står i haven, staa-i-danmark-scene.js)
    gruppe.add(rum);
    // ---------- Solen ----------
    const sol = stjerne(2, '#fff1b8', '#ff8a20', new THREE.Color(2.2, 1.6, 0.7), 2.6, { styrke: 1.5 });
    rum.add(sol);

    // ---------- Overblikket: banen og fire kloder, hvis akser peger samme vej (skjult tæt på Jorden) ----------
    const banePunkter = [];
    for (let n = 1; n <= 365; n += 2) banePunkter.push(jordPlads(n));
    const baneMat = new THREE.LineBasicMaterial({ color: 0x8fa4d8, transparent: true, opacity: 0.35, depthWrite: false });
    const bane = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(banePunkter), baneMat);
    rum.add(bane);
    const aksen = new THREE.Vector3(Math.sin(HÆLDNING * RAD), Math.cos(HÆLDNING * RAD), 0); // peger samme vej hele året
    // Hvor meget Jorden skal være drejet, for at det er middag i Danmark på dag n
    const hjælp = new THREE.Vector3();
    function middagsDrej(n) {
      jordPlads(n, hjælp).negate().normalize();
      const x = hjælp.x * Math.cos(HÆLDNING * RAD) - hjælp.y * Math.sin(HÆLDNING * RAD); // i klodens hældning
      return Math.atan2(-hjælp.z, x) - STEDER[0].længde * RAD;
    }
    const kloder = lavKloder(DAGE.map(({ n, dag: d, md, afstand: vis, vedSiden }) => ({
      n,
      vedSiden,
      drej: middagsDrej(n),
      linjer: [
        { tekst: LILLE() ? d + md : datoTekst(n), farve: '#dbe4fb', stor: 1.1 },
        { tekst: LILLE() ? årstid(STEDER[0], n) : `${årstid(STEDER[0], n)} i Danmark`, farve: '#ffd166' },
        ...(vis ? [{ tekst: `${Math.round(afstand(n))} mio. km`, farve: '#9fc4ff' }] : []),
      ],
    })), jordPlads, 1.45, HÆLDNING);
    rum.add(kloder.gruppe);
    // Målebåndet fra Solen til Jorden (med afstanden) og pilene, der bliver stående, hvor Jorden har været (turen)
    const bånd = lavMålebånd();
    const pile = lavPile(PILE.map((n) => jordPlads(n)), 0.95, HÆLDNING);
    rum.add(bånd.gruppe, pile.gruppe);
    let visBånd = true, visPile = false;
    let harAfstand = () => true; // hvilke skilte har afstanden på (turen viser den først, når Jorden har været der)
    function skrivAfstande() {
      kloder.kloder.forEach((k, i) => {
        const linjer = k.linjer.slice(0, DAGE[i].afstand && !harAfstand(k.n) ? -1 : undefined);
        k.skilt.sæt(linjer);
      });
    }

    // ---------- Jorden (js/kosmos/jorden.js): aksen hælder mod +x og peger samme vej hele året ----------
    // (laves efter de fire kloder, for bjælken "Henter Jorden …" følger den sidste, og den ses i alle trin)
    const { klode: jord, hældning, omdrejning, breddeCirkel, sætLys, sætDato: jordSætDato } = lavJorden(JORD_R, { hældning: HÆLDNING });
    rum.add(jord);
    sætLys(new THREE.Vector3(0, 0, 0), 2); // Solen i midten
    const nord = lavSkilt([{ tekst: 'N', farve: '#c8d4f0', stor: 1.1 }]);
    nord.sprite.position.set(0, JORD_R * AKSE_TOP + 0.26, 0);
    hældning.add(lavAkse(JORD_R), nord.sprite, breddeCirkel(0, 0xffffff, 0.3), breddeCirkel(66.56, 0x9fd3ff, 0.4), breddeCirkel(-66.56, 0x9fd3ff, 0.4));

    // Danmark og Australien: en prik og et navn, som drejer med Jorden. Navnene tegnes oven på kloden (så de ikke
    // bliver skåret af ved kanten), men skjules, når stedet er på bagsiden, og i overblikket (der er de for små).
    const navne = [];
    for (const s of STEDER.filter((x) => x.iScenen)) {
      const prik = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), new THREE.MeshBasicMaterial({ color: s.farve }));
      prik.position.copy(overflade(s.bredde, s.længde, JORD_R * 1.01));
      const skilt = lavSkilt([{ tekst: s.navn, farve: s.farve }]);
      const navn = skilt.sprite;
      const b = s.bredde * RAD, l = s.længde * RAD;
      const øst = new THREE.Vector3(-Math.sin(l), 0, -Math.cos(l));
      const nordpå = new THREE.Vector3(-Math.sin(b) * Math.cos(l), Math.cos(b), Math.sin(b) * Math.sin(l));
      navn.position.copy(overflade(s.bredde, s.længde, JORD_R * 1.24)).addScaledVector(øst, s.skub[0]).addScaledVector(nordpå, s.skub[1]);
      omdrejning.add(prik, navn);
      navne.push({ prik, navn, skilt, danmark: s === STEDER[0] });
    }

    // ---------- Sollyset tæt på Jorden (js/kosmos/aarstider-dele.js) ----------
    const lys = new THREE.Group(); // følger Jorden, men hælder og drejer ikke med
    const stråler = lavStråler(JORD_R);
    const bundt = lavLysbundt(JORD_R, STEDER[0].bredde, BUNDT);
    const bundtSkilt = lavSkilt();
    const lysSkilt = lavSkilt([{ tekst: 'Lys fra Solen', farve: '#e8bd6c' }]);
    const juniSkilt = lavSkilt([{ tekst: 'i juni', farve: '#c8d4f0', stor: 0.85 }], 0.5, 0);
    lys.add(stråler.gruppe, bundt.gruppe, juniSkilt.sprite, bundtSkilt.sprite, lysSkilt.sprite);
    rum.add(lys);
    const pletIJuni = BUNDT / Math.sin(middagshøjde(STEDER[0].bredde, JUNI) * RAD);

    // ---------- Tilstand ----------
    const idagNr = dagIDag();
    let dag = idagNr;
    let visDag = idagNr; // den dag, Jorden er tegnet ved (glider hen mod dag langs banen)
    let glid = null; // { fra, frem, til, sek, t, jævn }: Jorden glider langsomt til en dato, og datoen i kortet følger med
    let kør = true; // Jorden kører rundt af sig selv (overblikket, til man rører datoen)
    let bundtTil = true; // skal lysbundtet være fremme tæt på?
    let hold = false; // turen: Jorden bliver stående ved middag, så lyset kan ses, mens man læser
    let sammenlign = true; // sig, hvor meget større pletten er end i juni (ikke i turen, før man har set juni)
    let tæt = false;
    let nær = 0; // 0 = overblikket, 1 = tæt på (toner banen og kloderne)
    let tid = 0; // glimtene i lyset

    // Middag i Danmark: ekstra er, hvor langt Jorden er drejet efter middag (0-2π)
    let ekstra = 0;
    let middag = 'fri'; // 'fri' (drejer hele tiden), 'til' (på vej til middag), 'står', 'omgang' eller 'dyk' (hurtigt til middag, og så bliver den der)
    let ur = 0;
    let bundtLys = 0; // 0-1, toner
    let trukket = false; // datoen er lige trukket (så må Jorden dreje til middag, også under pause)
    let kørte = true; // kørte opdater() i sidste billede? (ellers er der pause)
    const medBundt = () => tæt && bundtTil;
    let tur = null; // turen (aarstider-forloeb.js), laves til sidst

    // ---------- Kortet øverst i scenen: datoen med skyder og dagens lys to steder ----------
    const kort = document.createElement('div');
    kort.className = 'aarstid-kort';
    const mærke = (n) => `calc(9px + (100% - 18px) * ${((n - 1) / 364).toFixed(4)})`; // (midten af skyderens knap)
    kort.innerHTML = `<b class="ak-dato"></b>
      <input class="aarstid-dato" type="range" min="1" max="365" step="1" aria-label="Dato">
      <div class="ak-mærker" aria-hidden="true">${DAGE.map((d) => `<span data-dag="${d.n}" style="left:${mærke(d.n)}"><i>${d.dag}</i>${d.md}</span>`).join('')}</div>
      ${STEDER.filter((s) => s.iScenen).map((s) => `<div class="ak-sted" data-sted="${s.navn}">
        <span class="ak-navn"><span class="farveprik" style="background:${s.farve}"></span>${s.navn} <small></small></span>
        <span class="ak-døgn" aria-hidden="true"><i></i></span>
        <span class="ak-tal levende-tal"><span><b class="ak-timer"></b> lys</span><span class="ak-prik"> · </span><span>Solen <b class="ak-højde"></b> over horisonten kl. middag</span></span>
      </div>`).join('')}`;
    toplag().append(kort);
    const datoFelt = kort.querySelector('.ak-dato');
    const skyder = kort.querySelector('.aarstid-dato');
    const steder = STEDER.filter((s) => s.iScenen).map((s) => {
      const r = kort.querySelector(`[data-sted="${s.navn}"]`);
      return { s, årstid: r.querySelector('small'), lys: r.querySelector('i'), timer: r.querySelector('.ak-timer'), højde: r.querySelector('.ak-højde') };
    });
    skyder.addEventListener('input', () => {
      dag = Number(skyder.value);
      glid = null;
      kør = false;
      trukket = true;
      efterTræk = tæt ? 0.6 : 0;
      if (medBundt()) {
        if (middag === 'står') ur = MIDDAG;
        else middag = 'til';
      }
      panel();
      tur?.træk();
    });

    function panel() {
      const d = ((Math.round(dag) - 1 + 365) % 365) + 1; // dag kan være et kommatal, mens Jorden kører rundt
      datoFelt.textContent = datoTekst(d);
      skyder.setAttribute('aria-valuetext', datoTekst(d));
      for (const x of steder) {
        const timer = dagslængde(x.s.bredde, d);
        x.årstid.textContent = årstid(x.s, d);
        x.timer.textContent = timerTekst(timer);
        x.højde.textContent = `${Math.round(middagshøjde(x.s.bredde, d))}°`;
        x.lys.style.left = `${((12 - timer / 2) / 24) * 100}%`;
        x.lys.style.width = `${(timer / 24) * 100}%`;
      }

      const linjer = STEDER.map((s) => {
        const timer = dagslængde(s.bredde, d);
        const h = middagshøjde(s.bredde, d);
        const dagTekst = timer >= 24 ? 'Midnatssol: Solen går ikke ned' : timer <= 0 ? 'Mørketid: Solen står ikke op' : `Dagens længde: ${timerTekst(timer)} · Solen ved middag: ${Math.round(h)}° over horisonten`;
        return `<li data-sted="${s.navn}"><span class="farveprik" style="background:${s.farve}"></span><span><b>${s.navn}</b> (${s.by}) · ${årstid(s, d)}<br><span class="sted-tal">${dagTekst}</span></span></li>`;
      }).join('');
      forklaring(`<p><b>${datoTekst(d)}</b> · Afstand til Solen: ${afstand(d).toFixed(1).replace('.', ',')} mio. km</p><ul class="sted-liste">${linjer}</ul>`);
    }

    // ---------- Kameraet: hele banen eller tæt på Jorden, passet ind mellem kortet og linjen ----------
    // Flugten måles fra Jorden (tæt på) eller fra Solen (overblikket), så Jorden bliver i billedet, mens den glider.
    let flugt = null; // { t, varighed, fra: { mål, az, el, afstand }, til: … }
    let skalStille = true; // stilles i det næste billede, når kortet og linjen har fået deres plads
    let sidstePlads = null; // (til testen)
    let rudeNøgle = '';
    let rudeTid = 0;
    let rørt = false; // man har selv drejet eller zoomet
    let efterTræk = 0; // sekunder, til billedet passes ind igen, når man har trukket i datoen tæt på
    let solAz = 0; // Solens retning sidst (når man trækker, drejer kameraet med den)
    const NUL = new THREE.Vector3();
    const base = () => (tæt && !haven.inde() ? jord.position : NUL);
    const vedStart = () => { rørt = true; flugt = null; };
    verden.styring.addEventListener('start', vedStart);
    const stilKamera = () => { skalStille = true; };

    // Pladsen i px fra hullets midte (y opad): ruder, billedet kan passes ind i, og det, der står i vejen
    function plads3D() {
      const h = verden.hul;
      const mx = h.left + h.width / 2, my = h.top + h.height / 2, luft = 8;
      const om = (r) => (r?.height ? { x0: r.left - luft - mx, x1: r.right + luft - mx, y0: my - r.bottom - luft, y1: my - r.top + luft } : null);
      const boks = (valg) => om(verden.vindue?.querySelector(valg)?.getBoundingClientRect());
      const k = om(kort.getBoundingClientRect());
      const bund = boks('.vindue-bund');
      const hel = { x0: luft - h.width / 2, x1: h.width / 2 - luft, y0: bund ? bund.y1 : luft - h.height / 2, y1: h.height / 2 - luft };
      const fane = boks('.panel-fane.højre');
      const styr = boks('.styr > summary');
      const forbudt = [k, fane, styr].filter(Boolean);
      const toppe = [...(k ? [0, 0.35, 0.7, 1] : [0]).map((b) => hel.y1 - b * (hel.y1 - (k?.y0 ?? 0))), ...(styr ? [styr.y0] : [])];
      const ruder = [];
      for (const a of k ? [0, 0.35, 0.7, 1] : [0]) for (const y1 of toppe) for (const c of fane ? [hel.x1, fane.x0] : [hel.x1]) {
        const r = { ...hel, x0: hel.x0 + a * ((k?.x1 ?? 0) - hel.x0), y1, x1: c };
        if (r.x1 - r.x0 > 80 && r.y1 - r.y0 > 70) ruder.push(r);
      }
      if (!ruder.length) ruder.push({ ...hel, y1: Math.max(hel.y0 + 80, k ? k.y0 : hel.y1) });
      const nøgle = [k, bund, fane, hel].map((r) => (r ? [r.x0, r.x1, r.y0, r.y1].map((v) => Math.round(v / 8)).join() : '-')).join('|') + `|${innerWidth}x${innerHeight}`;
      return { ruder, forbudt, nøgle };
    }
    const bogstaver = () => (LILLE() ? 13 : innerWidth < 1100 ? 14 : 16); // skiltenes bogstaver i px
    const azAf = (v) => Math.atan2(v.x, v.z);
    const kortest = (a) => a - OMGANG * Math.round(a / OMGANG);

    // Finder kameraets plads for det, der skal ses nu: { mål (i forhold til base()), az, el, afstand }
    function findPlads({ ruder, forbudt }) {
      let bedst = null;
      const prøv = (az, el, ting) => {
        for (const rude of ruder) {
          const p = pasIRude(ting, az, el, rude, forbudt, bedst ? { ...bedst, loft: bedst.pris } : undefined);
          if (!Number.isFinite(p.afstand)) continue;
          // (tæt på er bedst, men ikke bag kortet eller en knap)
          const pris = p.afstand * (1 + p.straf / 25);
          if (!bedst || pris < bedst.pris) bedst = { ...p, az, el, pris };
        }
      };
      const str = (dyb) => (bogstaver() * dyb) / pxVed1(); // bogstavernes højde i rummet
      if (haven.inde()) {
        const { az, el } = haven.vinkler();
        prøv(az, el, (d) => haven.ting(d, str));
      } else if (tæt) {
        // Vinkelret på Solens retning, på den side, kameraet er nærmest (og kørKamera drejer videre med Solen)
        const solRet = azAf(hjælp.copy(jord.position).negate());
        const el = 17 * RAD;
        const nu = azAf(hjælp.copy(verden.kamera.position).sub(verden.styring.target));
        const az = Math.abs(kortest(nu - solRet - Math.PI / 2)) < Math.PI / 2 ? solRet + Math.PI / 2 : solRet - Math.PI / 2;
        const solSide = Math.sign(Math.sin(solRet - az)) || 1; // Solen til højre (1) eller venstre (-1) i billedet
        const R = JORD_R, bred = medBundt() ? 1.05 : LILLE() ? 1.6 : 1.3; // (uden bundtet står landenes navne ud over kanten)
        const v = (x, y) => new THREE.Vector3(Math.cos(az) * x, y, -Math.sin(az) * x);
        prøv(az, el, (d) => {
          const s = str(d);
          const x0 = solSide * R * 1.12, x1 = x0 + solSide * s * (medBundt() ? 10.6 : 6.8);
          const top = medBundt() ? R * 0.9 : -R * 0.86; // (skiltet ved bundtet eller "Lys fra Solen")
          return [
            [v(-R * bred, 0), v(R * bred, 0), v(0, R * 1.05), v(0, -R * 1.2)],
            [aksen.clone().multiplyScalar(R * 1.3), aksen.clone().multiplyScalar(R * AKSE_TOP + 0.5)], // pilen og N
            [v(x0, top), v(x1, top - (medBundt() ? R * 0.6 : 0) - s * (medBundt() ? (LILLE() ? 2.8 : 4) : 1.6))],
          ];
        });
      } else {
        for (const grader of [26, 32, 38, 46, 56]) {
          const el = grader * RAD, az = 0.08;
          const op = retningAf(az, el - Math.PI / 2).negate(), hen = new THREE.Vector3(Math.cos(az), 0, -Math.sin(az)), frem = retningAf(az, el);
          const J = JORD_R * 1.1, hj3 = (c, x, y) => c.clone().addScaledVector(hen, x).addScaledVector(op, y);
          const undervejs = [35, 126, 219, 311].map((n) => jordPlads(n)).map((c) => [hj3(c, -J, 0), hj3(c, J, 0), hj3(c, 0, J), hj3(c, 0, -J)]); // Jorden, der kører
          prøv(az, el, (d) => undervejs.concat(kloder.kloder.flatMap((k) => {
            const s = str(d - k.plads.dot(frem)), r = k.r * 1.12, bred = s * (LILLE() ? 6.4 : 9.6), lang = s * (k.linjer.length * 1.24 + 0.4);
            const p = (x, y) => hj3(k.plads, x, y);
            return [
              [p(-J, 0), p(J, 0), p(0, J), p(0, -J)],
              [p(-r, 0), p(r, 0), p(0, -r), p(k.r * 0.7, k.r * 1.45)],
              Object.assign(k.vedSiden ? [p(r, lang / 2), p(r + bred, -lang / 2)] : [p(-bred / 2, -r), p(bred / 2, -r - lang)], { skilt: true }),
            ];
          })));
        }
      }
      return bedst;
    }

    function startFlugt() {
      skalStille = false;
      const p = plads3D();
      rudeNøgle = p.nøgle;
      const til = findPlads(p);
      const { kamera: k, styring: s } = verden;
      const nu = hjælp.copy(k.position).sub(s.target);
      const afst = nu.length();
      sidstePlads = til;
      flugt = {
        t: 0, varighed: 1.3,
        fra: { mål: s.target.clone().sub(base()), az: azAf(nu), el: Math.asin(nu.y / afst), afstand: afst },
        til,
      };
      til.az = flugt.fra.az + kortest(til.az - flugt.fra.az); // den korteste vej rundt
      verden.målAfstand = null; // (zoomMod må ikke trække i den anden retning)
      verden.styring.autoRotate = false;
      rørt = false;
    }

    const ret = new THREE.Vector3(), OP = new THREE.Vector3(0, 1, 0);
    function kørKamera(dt) {
      const { kamera: k, styring: s } = verden;
      // Tæt på Jorden drejer kameraet med Solen, så lyset ses fra siden hele året
      const az = azAf(hjælp.copy(jord.position).negate());
      const vedJorden = tæt && !haven.inde();
      const drej = vedJorden ? kortest(az - solAz) : 0;
      solAz = az;
      if (skalStille) startFlugt();
      if (flugt) {
        if (drej && flugt.t > 0) for (const x of [flugt.fra, flugt.til]) { x.az += drej; x.mål.applyAxisAngle(OP, drej); }
        flugt.t = ROLIG ? 1 : Math.min(1, flugt.t + dt / flugt.varighed);
        const e = flugt.t * flugt.t * (3 - 2 * flugt.t);
        const { fra, til } = flugt;
        s.target.lerpVectors(fra.mål, til.mål, e).add(base());
        retningAf(fra.az + (til.az - fra.az) * e, fra.el + (til.el - fra.el) * e, ret);
        k.position.copy(s.target).addScaledVector(ret, fra.afstand + (til.afstand - fra.afstand) * e);
        if (flugt.t >= 1) { flugt = null; haven.påPlads(); }
      } else if (vedJorden) {
        // Følger Jorden (og drejer med Solen), også når man selv har drejet billedet
        ret.copy(k.position).sub(s.target).applyAxisAngle(OP, drej);
        s.target.sub(jordFør).applyAxisAngle(OP, drej).add(jord.position);
        k.position.copy(s.target).add(ret);
      }
      // Kortet, linjen eller skærmen har skiftet størrelse: pas billedet ind igen (ikke, når man selv har drejet)
      if (efterTræk > 0 && (efterTræk -= dt) <= 0 && !rørt) skalStille = true; // (aksen hælder til en anden side nu)
      rudeTid += dt;
      if (rudeTid > 0.4 && !flugt) {
        rudeTid = 0;
        if (!rørt && plads3D().nøgle !== rudeNøgle) skalStille = true;
      }
    }

    // ---------- Hvad scenen viser ----------
    // Stiller scenen: datoen, tæt på eller overblikket, med eller uden lysbundtet, og om Jorden kører rundt af sig selv
    // (have: ned i haven i Danmark)
    function sæt({ dag: d = dag, tæt: t = tæt, bundt: b = true, kør: k = false, hold: h = false, sammenlign: s = true, have = false }) {
      if (have) haven.åbn();
      else if (haven.inde() || haven.dykker()) haven.luk({ straks: haven.dykker() });
      hold = h;
      sammenlign = s;
      dag = d;
      tæt = t;
      bundtTil = b;
      kør = k;
      glid = null;
      trukket = false;
      if (have) middag = 'dyk';
      else if (!medBundt()) middag = 'fri';
      else if (middag === 'står') ur = MIDDAG;
      else middag = 'til';
      skyder.value = dag;
      tætKontakt.til = tæt;
      opdaterKnapper();
      stilKamera();
      panel();
    }
    // Jorden glider til en dato, og skyderen følger med. frem: hvor mange dage (skyderens vej, medmindre den går hen over
    // nytår). jævn: samme fart hele vejen. Med "reducer bevægelse" er den der med det samme
    function gåTil(til, { sek = 0, frem = til - visDag, jævn = false } = {}) {
      kør = false;
      glid = ROLIG || !sek || Math.abs(frem) < 0.5 ? null : { fra: visDag, frem, til, sek, t: 0, jævn };
      if (!glid) { dag = til; skyder.value = dag; panel(); }
      if (!medBundt()) return;
      if (middag === 'står') ur = MIDDAG + sek;
      else middag = 'til';
    }
    // Laboratoriet: Jorden kører rundt, til man rører datoen
    function laboratorium() {
      harAfstand = () => true;
      skrivAfstande();
      visBånd = true;
      sæt({ tæt: false, kør: true });
      fase('Prøv selv', 'Træk i datoen, og gå tæt på: Hvad sker der med lyset i Danmark?');
    }

    const tætKontakt = {
      tekst: 'Tæt på Jorden', til: tæt, skjul: () => haven.inde(),
      skift: (t) => {
        tæt = t;
        middag = medBundt() ? 'til' : 'fri';
        stilKamera();
      },
    };
    // Knapperne i bjælken: tæt på Jorden i juni eller december (skiftet mellem dem er det, man skal se)
    const til = (n) => () => {
      if (tæt || haven.inde()) gåTil(n, { sek: GLID });
      else sæt({ dag: n, tæt: true });
    };

    // Jorden drejer. Med bundtet: hen til middag i Danmark, pause, en omgang og pause igen.
    function kørMiddag(dt) {
      if (middag === 'fri') ekstra = (ekstra + (dt * OMGANG) / OMDREJNING) % OMGANG;
      else if (middag === 'dyk') ekstra = ekstra && OMGANG - ekstra > 0.004 ? ekstra + Math.min(OMGANG - ekstra, dt * (1 + (OMGANG - ekstra) * 6)) : 0;
      else if (middag === 'til') {
        const rest = ekstra ? OMGANG - ekstra : 0;
        ekstra += Math.min(rest, dt * (0.5 + rest * 2.4));
        if (ROLIG || OMGANG - ekstra < 0.004 || !ekstra) { ekstra = 0; middag = 'står'; ur = MIDDAG; }
      } else if (middag === 'står') {
        if (!hold) ur -= dt;
        if (ur <= 0) { middag = 'omgang'; ur = 0; }
      } else {
        ur += dt / OMDREJNING;
        const e = Math.min(1, ur);
        ekstra = OMGANG * (e - Math.sin(e * OMGANG) / OMGANG); // blød start og slutning
        if (e >= 1) { ekstra = 0; middag = 'står'; ur = MIDDAG; }
      }
      const mål = medBundt() && (middag === 'står' || (middag === 'til' && OMGANG - ekstra < 0.25)) ? 1 : 0;
      bundtLys = ROLIG ? mål : bundtLys + Math.max(-dt / 0.5, Math.min(dt / 0.5, mål - bundtLys));
    }

    const solRet = new THREE.Vector3(), jordFør = new THREE.Vector3(), op = new THREE.Vector3(), tilHøjre = new THREE.Vector3();
    const halve = (x) => { const h = Math.round(x * 2) / 2; return `${Math.floor(h)}${h % 1 ? '½' : ''}`; };
    // Lyset på Jorden og skiltene ved det
    function tegnLys() {
      lys.position.copy(jord.position);
      solRet.copy(jord.position).negate().normalize();
      const v = nær > 0.5 ? (nær - 0.5) * 2 : 0;
      stråler.sæt(solRet);
      stråler.tænd(v, tid);
      bundt.sæt(solRet, aksen, 1, sammenlign ? pletIJuni : 0);
      bundt.tænd(bundtLys * v, tid);
      // Skiltene står ved siden af kloden på Solens side: teksten går væk fra kloden
      const anker = solRet.dot(tilHøjre) > 0 ? 0 : 1;
      for (const s of [bundtSkilt, lysSkilt]) s.sprite.center.x = anker;
      const h = middagshøjde(STEDER[0].bredde, visDag);
      const gange = bundt.tilstand.længde / pletIJuni;
      bundtSkilt.sæt([
        { tekst: 'Danmark kl. middag:', farve: '#ffd166' },
        { tekst: `Solen ${Math.round(h)}° oppe`, farve: '#ffd166', stor: 1.15 },
        ...(LILLE() || (!sammenlign && gange >= 1.25) ? [] : [{ tekst: gange < 1.25 ? 'et lille stykke jord' : `${halve(gange)} gange så meget jord`, farve: '#c8d4f0', stor: 0.9 }]),
      ]);
      const under = Math.min(bundt.tilstand.midt.y - 0.3, JORD_R * 0.9);
      bundtSkilt.sprite.center.y = 1;
      bundtSkilt.sprite.position.copy(solRet).multiplyScalar(JORD_R * 1.12).setY(under);
      bundtSkilt.sprite.material.opacity = bundtLys * v;
      bundtSkilt.sprite.visible = bundtLys * v > 0.01;
      // Stregerne ved pletten: så lille var den i juni
      juniSkilt.sprite.position.copy(bundt.tilstand.midt).addScaledVector(bundt.tilstand.normal, 0.24);
      juniSkilt.sprite.material.opacity = bundtLys * v;
      juniSkilt.sprite.visible = bundtLys * v > 0.01 && bundt.streger();
      lysSkilt.sprite.center.y = 1;
      lysSkilt.sprite.position.copy(solRet).multiplyScalar(JORD_R * 1.12).setY(-JORD_R * 0.86);
      lysSkilt.sprite.material.opacity = v;
      lysSkilt.sprite.visible = v > 0.01;
    }

    // ---------- Haven i Danmark: et dyk ned fra kloden (js/kosmos/staa-i-danmark-scene.js) ----------
    const haven = lavHaven({
      gruppe, rum, bogstaver,
      danmark: (p, k = 1) => { navne[0].prik.getWorldPosition(p); return p.sub(jord.position).multiplyScalar(k).add(jord.position); },
      // Kortet viser kun datoen og Danmark, mens man står i haven (turen stiller det selv)
      // (datoen skifter bag skyen, se altid)
      skift: (inde) => { if (!glid) visDag = dag; if (!tur?.kører()) { if (inde) kort.dataset.vis = 'danmark'; else delete kort.dataset.vis; } opdaterKnapper(); },
      færdig: () => stilKamera(),
      nyNær: () => { opdaterKnapper(); tur.nyeKnapper(); },
    });
    const ned = () => { kør = false; dag = Math.round(dag); skyder.value = dag; middag = 'dyk'; haven.åbn(); fase('Stå i Danmark', 'Træk i datoen: Hvad sker der med din skygge?'); };

    laboratorium();
    kamera({ retning: [0.08, 0.6, 1], radius: 17, drej: false }); // (skallen flyver ind, og så passer kørKamera billedet ind)

    const TÆT_KLODE = (n) => kloder.kloder.find((k) => k.n === n);
    tur = lavÅrstiderForløb({
      haven, kort, skyder, sæt, gåTil, stilKamera, laboratorium, tiden, vælgFænomen, fraLink,
      dag: () => visDag,
      undervejs: () => Boolean(glid),
      lysFremme: () => bundtLys > 0.95 && middag === 'står',
      målebånd: (v) => { visBånd = v; },
      afstande: (f) => { harAfstand = f; skrivAfstande(); },
      pile: (v) => { visPile = v; pile.nulstil(); },
      // Steder til turens skilte: over kloden på en af de fire dage, og på grænsen mellem dag og nat midt for kameraet
      overKlode: (n, p) => { const k = TÆT_KLODE(n); return p.copy(k.plads).addScaledVector(op, k.r * 1.75); },
      dagNatGrænse: (p) => p.copy(verden.kamera.position).sub(jord.position).setLength(JORD_R).add(jord.position),
    });

    let panelUge = -1, panelTid = 0;
    return {
      // (Tilbage til Jorden står først, så den ikke er dér, hvor fingeren lige har trykket på Stå i Danmark)
      styring: [tætKontakt, { tekst: 'Tilbage til Jorden', handling: laboratorium, skjul: () => !haven.inde() }, { tekst: '21. juni', handling: til(JUNI) }, { tekst: '21. december', handling: til(DECEMBER) },
        { tekst: 'Stå i Danmark', vigtig: true, handling: ned, skjul: () => haven.inde() },
        { tekst: 'Tæt på barnet', handling: () => haven.sætNær(true), skjul: () => !haven.inde() || haven.nær() },
        { tekst: 'Hele haven', handling: () => haven.sætNær(false), skjul: () => !haven.nær() }],
      stop: () => { verden.styring.removeEventListener('start', vedStart); tur.stop(); haven.stop(); },
      // Kun til tests
      test: {
        jordPlads: () => jord.position.toArray(),
        bundt: () => ({ ...bundt.tilstand, normal: bundt.tilstand.normal.toArray(), midt: bundt.tilstand.midt.toArray(), lys: bundtLys, juni: pletIJuni, middag }),
        stråler: () => stråler.ender.map((p) => p.length() / JORD_R),
        danmark: () => { const p = new THREE.Vector3(); navne[0].prik.getWorldPosition(p); return p.sub(jord.position).normalize().toArray(); },
        plads: () => ({ straf: sidstePlads?.straf, afstand: sidstePlads?.afstand, turKører: Boolean(flugt) }),
        nord: () => { const p = nord.sprite.getWorldPosition(new THREE.Vector3()).project(verden.kamera); return [((p.x + 1) / 2) * innerWidth, ((1 - p.y) / 2) * innerHeight]; }, // N i px på skærmen
        skilte: () => kloder.kloder.map((k) => k.skilt.tekst()),
        tur: tur.test,
        haven: () => haven.test(),
        dag: () => visDag,
        afstand: () => (bånd.gruppe.visible ? bånd.tekst() : null),
        pile: () => pile.antal(),
        kloder: () => kloder.kloder.map((k) => k.klode.visible && kloder.gruppe.visible),
        // Klodernes og Jordens midte og top i px på skærmen (så testen kan se, at de er fri af kortet og linjen)
        påSkærmen: () => {
          const liste = tæt ? [[jord.position, JORD_R]] : kloder.kloder.map((k) => [k.plads, k.r]);
          return liste.map(([p, r]) => {
            const q = p.clone().project(verden.kamera), o = p.clone().addScaledVector(op, r).project(verden.kamera);
            return { x: ((q.x + 1) / 2) * innerWidth, y: ((1 - q.y) / 2) * innerHeight, r: (Math.abs(o.y - q.y) / 2) * innerHeight };
          });
        },
      },
      // Når tiden går: Jorden drejer, glider til en dato eller kører rundt om Solen af sig selv
      opdater(dt) {
        kørte = true;
        tid += dt;
        // Af sig selv kører Jorden rundt om Solen (et år på ca. 24 sekunder), så man kan se, at aksen peger samme vej hele året.
        // Kortet og panelet skrives kun om én gang om ugen i animationen (ellers forsvinder ordforklaringerne hele tiden).
        if (kør) {
          dag = ((dag - 1 + (dt * 365) / 24) % 365) + 1;
          skyder.value = dag;
          const uge = Math.floor(dag / 7);
          if (uge !== panelUge) {
            panelUge = uge;
            panel();
          }
        }
        if (glid) glid.t = Math.min(1, glid.t + dt / glid.sek);
        kørMiddag(dt);
      },
      // Hvert billede, også under pause (så Jorden følger skyderen)
      altid(dt) {
        if (!kørte && trukket && middag !== 'omgang') kørMiddag(middag === 'står' ? Math.min(dt, Math.max(0, ur - 1)) : dt); // pause: kun hen til middag
        kørte = false;
        if (glid) {
          const e = glid.jævn ? glid.t : glid.t * glid.t * (3 - 2 * glid.t);
          visDag = glid.fra + glid.frem * e;
          dag = ((visDag - 1 + 365) % 365) + 1;
          const slut = glid.t >= 1;
          if (slut) { dag = visDag = glid.til; glid = null; efterTræk = tæt ? 0.3 : 0; }
          skyder.value = dag;
          if ((panelTid -= dt) <= 0 || slut) { panelTid = 0.25; panel(); }
        } else {
          // Jorden glider langs banen hen til datoen (den korteste vej rundt, og hurtigt, så skyderen føles direkte)
          // (i haven altid skyderens vej, så et hop fra juni til december går gennem efteråret)
          // (og under dykket står Jorden stille)
          const forskel = haven.dykker() && !haven.inde() ? 0 : dag - visDag - (haven.inde() ? 0 : 365 * Math.round((dag - visDag) / 365));
          visDag += ROLIG || Math.abs(forskel) < 0.05 ? forskel : forskel * (1 - Math.exp(-dt * 7));
        }
        visDag = ((((visDag - 1) % 365) + 365) % 365) + 1;
        jordFør.copy(jord.position);
        jordPlads(visDag, jord.position);
        jordSætDato(visDag); // sne og grønt efter årstiden (når der er billeder)
        omdrejning.rotation.y = middagsDrej(visDag) + ekstra;
        tur.hvertBillede(dt);
        if (!haven.kørDyk(dt)) kørKamera(dt);
        haven.opdater(dt, visDag);
        if (haven.inde()) return; // (rummet er skjult)
        // Overblikket toner væk, når man går tæt på
        const mål = tæt ? 1 : 0;
        nær = ROLIG ? mål : nær + Math.max(-dt / 0.8, Math.min(dt / 0.8, mål - nær));
        baneMat.opacity = 0.35 * (1 - nær);
        bane.visible = nær < 0.99;
        verden.kamera.updateMatrixWorld();
        op.setFromMatrixColumn(verden.kamera.matrixWorld, 1);
        tilHøjre.setFromMatrixColumn(verden.kamera.matrixWorld, 0);
        kloder.sæt(1 - nær, jord.position, JORD_R, op, tilHøjre, bogstaver());
        bånd.sæt(visBånd ? 1 - nær : 0, jord.position, 2.1, JORD_R * 1.12, `${Math.round(afstand(visDag))} mio. km`, op, bogstaver());
        pile.sæt(visPile ? 1 - nær : 0, jord.position, JORD_R, dt);
        tegnLys();
        // Navne på bagsiden af Jorden skjules (lige bag kanten må de gerne stå, for de stikker ud over kloden).
        // Danmarks navn er væk, mens bundtets skilt siger det.
        const k = verden.kamera.position;
        jord.updateMatrixWorld(true);
        for (const { prik, navn, danmark } of navne) {
          prik.getWorldPosition(hjælp);
          const ux = hjælp.x - jord.position.x, uy = hjælp.y - jord.position.y, uz = hjælp.z - jord.position.z;
          const kx = k.x - hjælp.x, ky = k.y - hjælp.y, kz = k.z - hjælp.z;
          const styrke = nær * (danmark ? Math.max(0, 1 - bundtLys * 3) : hold ? 0 : 1); // (turens trin om Danmark viser kun Danmark)
          prik.visible = styrke > 0.01;
          navn.material.opacity = styrke;
          // (telefoner: kun Danmark, som i kortet, for Australien ramte fanen til højre)
          navn.visible = styrke > 0.01 && (danmark || !LILLE()) && (ux * kx + uy * ky + uz * kz) / (Math.hypot(ux, uy, uz) * Math.hypot(kx, ky, kz)) > -0.15;
        }
        nord.sprite.visible = nær > 0.5;
        for (const x of [nord, bundtSkilt, juniSkilt, lysSkilt, ...navne.map((n) => n.skilt)]) x.følgPx(bogstaver());
      },
    };
  },
};
