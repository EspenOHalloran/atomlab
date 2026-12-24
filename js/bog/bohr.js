// Tegningen i bogen om Niels Bohr (Opdagelserne, docs/drejebog-bohr.md, afsnit 3 og 5): turen "Det umulige atom" i et lærred i 2D.
// Atomet (set lige oppefra) eller røret står til venstre og lysets bånd til højre, eller under, når lærredet er højt. Tynde
// streger som figurer i et tidsskrift. Kun lyset har farve, og lyseblå er det, man kan trykke på eller trække i.
//
// lavFortælling(felt, { rolig, tekster, påIgen }) giver forløbDel(data), fri(kapitel), fjern() og test som de andre bøger.
//
// Trinene (B2 og B3, 24. december 2026):
//   fald   Et tryk slipper elektronen. Den går i spiral ind i kernen, og lyset maler en ubrudt regnbue på båndet
//   roer   Regnbuen bliver stående ("Sådan burde det være"). Røret tændes, og fire streger kommer én for én ("Sådan er det")
//   regel  Tre kort med hver sin regel lægges på atomet. Står for sig i js/bog/bohr-regel.js (B3)
// Laboratoriet: "Reglerne" (trinet regel) og "Faldet" (trinet fald): Elektronen trækkes derhen, hvor den skal slippes, eller
// slippes med en af tre knapper. De to forrige fald står som smalle bånd under det nye, så man selv kan se forskellen. Ingen tekst nævner den (stilguiden C3).
//
// Fysikken (lysVed, faldRadius, faldTid og STREGER) står i js/data/opdagelser/bohr.js, så Node kan regne efter, og farverne kommer
// fra js/data/lysfarve.js. Lyset er dæmpet, ellers kan farverne ikke gløde på papiret.
//
// Det, tegningen snyder med: Faldet tager 5 sekunder og en håndfuld omløb. Efter de gamle regler ville det gå milliarder af gange
// hurtigere og tage mange tusind omløb. Kernen og elektronen er tegnet alt for store, og røret lyser også svagt i
// andre farver (fra hydrogenmolekylerne). Tegner kun, når noget bevæger sig.

import { forløbRørt, forløbVenter, forløbVink } from '../forloeb.js';
import { lyd } from '../lyd.js';
import { lysFarve, farveNavn, SYNLIG } from '../data/lysfarve.js';
import { lavRegel } from './bohr-regel.js';
export { lavGåde } from './bohr-gaade.js';
export { lavVen, holderMed } from './bohr-ven.js';
export { lavSedler } from './bohr-sedler.js';
export { lavArk } from './bohr-papirer.js';
import { START, INDERST, lysVed, faldRadius, faldTid, STREGER } from '../data/opdagelser/bohr.js';

const BLÆK = [21, 21, 26], PAPIR = [240, 237, 226], NAT = [19, 20, 27], LYSBLÆK = [224, 221, 210], RØRLYS = [255, 128, 158];
const BLÅ = '#5cc4f2', BLÅ_KANT = '#0f5678';
const BÅND = [780, 350]; // båndets ender i nm: rødt til venstre som i Kvantefysik. Lys uden for enderne står ved kanten
const OMLØB = 0.8; // omgange i sekundet ved START. Tættere på går det hurtigere (som r^1,5), men højst HURTIGST gange
const HURTIGST = 9;
const HVER = 0.75, FØRST = 0.6; // sekunder mellem stregerne og før den første
const TONER = 8; // toner på vej gennem regnbuen
const FANG = 30; // px uden for den yderste ring, hvor et tryk stadig tæller
const FØR = 2; // så mange gamle fald står under båndet i laboratoriet

const klem = (x, a, b) => Math.max(a, Math.min(b, x));
const glat = (a, b, x) => { const t = klem((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const bland = (a, b, t) => a.map((x, i) => Math.round(x + (b[i] - x) * t));
const rgb = (c, a = 1) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;
const kanSes = (nm) => nm >= SYNLIG[0] && nm <= SYNLIG[1];
const farve = (nm) => lysFarve(nm).map((x) => Math.round(x * 255));

export function lavFortælling(felt, { rolig = false, tekster = {}, påIgen = null } = {}) {
  let fl = null; // forløbets data (vinkene), når forløbet kører
  felt.innerHTML = '<div class="hs-lærred"><canvas role="img"></canvas></div><div class="hs-under"></div>';
  const lærred = felt.querySelector('canvas');
  const under = felt.querySelector('.hs-under');
  const g = lærred.getContext('2d');
  const kapitel = felt.closest('.bog-opslag')?.querySelector('.bog-kapitel');
  const titel = kapitel?.textContent ?? '';
  const skrift = getComputedStyle(felt).fontFamily || 'sans-serif';
  const skilte = tekster.skilte ?? {};

  const s = {
    trin: 'fald', lab: false,
    r: START, v: -0.6, // elektronens afstand (i Bohr-radier) og vinkel
    fald: null, // { r0, t (0-1), tid } på vej ind
    faldet: false, faldetVed: -9, harFaldet: false,
    spor: [], // [r, v] langs spiralen
    lysFra: null, lysTil: null, tone: 0, // det stykke af båndet, lyset har været igennem (nm)
    bølger: [], næsteBølge: 0,
    før: [], // de forrige fald i laboratoriet: [fra, til] i nm
    tændt: false, tændtVed: -9, streger: 0, // røret
    lys: 0, op: 0, re: 0, ind: 1, // lyset dæmpet, båndene på plads i trin 2 og i trin 3, og figuren til venstre tonet ind
  };
  let W = 0, H = 0, dpr = 1;
  let aktiv = true;
  let ramme1 = 0, sidst = 0, ur = 0;
  let timere = [];
  let finger = null; // pointerId, mens man holder elektronen i laboratoriet
  let linje = null;

  const rydTimere = () => { timere.forEach(clearTimeout); timere = []; };
  const vink = (id) => { if (fl && !s.lab && forløbVenter()) forløbVink(fl.vink[id]); };
  const tegnIgen = () => {
    if (!ramme1 && aktiv) {
      sidst = 0;
      ramme1 = requestAnimationFrame(billede);
    }
  };
  function tilpas() {
    const r = lærred.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = Math.max(1, r.width);
    H = Math.max(1, r.height);
    lærred.width = Math.round(W * dpr);
    lærred.height = Math.round(H * dpr);
    cancelAnimationFrame(ramme1);
    ramme1 = 0;
    sidst = 0;
    billede(performance.now());
  }
  const ro = new ResizeObserver(tilpas);
  ro.observe(lærred);

  // ---------- Pladserne ----------
  // Figuren (atomet eller røret) til venstre og båndet til højre, eller båndet under, når lærredet er højere end bredt
  function geo() {
    const høj = H > W * 0.95, kant = W < 480 ? 13 : 24, op = glat(0, 1, s.op);
    const nede = s.lab ? 52 : 22; // under trin 3's bånd: farvernes navne (i laboratoriet fire knapper)
    const R = Math.max(34, høj ? Math.min(W / 2 - 34, (H - 40) * 0.31, 210, s.trin === 'regel' ? (H - 152 - nede) / 2 : 210) : Math.min((H - 46) / 2, W * (W < 480 ? 0.215 : 0.235), 230));
    // Røret er smallere end atomet (men har sit skilt til venstre), så båndene bliver bredere på en telefon på langs
    const smal = W < 480 ? op : 0, vest = R + (Math.min(R, 84) - R) * smal, øst = R + (Math.min(R, 34) - R) * smal;
    const bb = høj ? Math.min(W - 2 * kant, 520) : Math.min(W - vest - øst - 3 * kant - 14, 560);
    const x0 = høj ? 0 : Math.max(0, (W - (vest + øst + bb + 3 * kant + 14)) / 2);
    const cx = høj ? W / 2 : x0 + kant + vest, bx = høj ? (W - bb) / 2 : cx + øst + kant + 14;
    const rum = høj ? H - 2 * R - 39 : H; // højden, båndene har
    const bh = klem(rum * (høj ? 0.17 : 0.15), 22, 64);
    const cy = høj ? 23 + R : H / 2, top = høj ? cy + R + 16 : 0;
    // Ét bånd midt i pladsen (trin 1). To bånd med skiltene over og stregernes navne under (trin 2)
    const én = top + (rum - bh) / 2 + (s.lab ? -bh * 0.2 : 4);
    // Trin 3: De rigtige streger øverst og reglens lys tæt under dem
    const tre = top + Math.max(23, (rum - 2 * bh - 34 - nede) / 2 + 9);
    const luft = klem(rum * 0.16, 34, 74), to = top + Math.max(24, (rum - 2 * bh - luft - 24) / 2 + 10);
    const plads = { høj, R, cx, cy, bx, bb, bh, y: én + (to - én) * op, y2: to + bh + luft, a: R / START };
    if (s.trin === 'regel') Object.assign(plads, { y: plads.y2 + (tre - plads.y2) * glat(0, 1, s.re), y2: tre + bh + 34, burde: to });
    return plads;
  }
  const xVed = (nm, p) => p.bx + p.bb * klem((BÅND[0] - nm) / (BÅND[0] - BÅND[1]), 0, 1);
  const sted = (r, v, p) => [p.cx + Math.cos(v) * r * p.a, p.cy + Math.sin(v) * r * p.a];
  const rør = (p) => ({ x: p.cx, y: p.cy, b: klem(p.R * 0.13, 9, 22), h: p.R * 0.96, kolbe: klem(p.R * 0.24, 15, 44) });

  // ---------- Handlingerne ----------
  function nulstilFald(r = START) {
    Object.assign(s, { r, fald: null, faldet: false, faldetVed: -9, spor: [], lysFra: null, lysTil: null, tone: 0, bølger: [], næsteBølge: 0 });
  }
  function gemFør() {
    if (s.lab && s.trin === 'fald' && s.lysFra !== null) s.før = [[s.lysFra, s.lysTil], ...s.før].slice(0, FØR);
  }
  function slip(r = START, tid = faldTid(r)) {
    rydTimere();
    if (s.lab && r !== s.r) gemFør();
    nulstilFald(r);
    s.fald = { r0: r, t: 0, tid };
    s.lysFra = s.lysTil = lysVed(r);
    s.spor.push([r, s.v]);
    lyd.klik();
    if (rolig) { // fire trin uden bevægelse og uden glimt
      [0.32, 0.6, 0.78, 1].forEach((t, i) => timere.push(setTimeout(() => {
        if (!aktiv || !s.fald) return;
        while (s.fald && s.fald.t < t - 1e-6) fremad(Math.min(skridt(), (t - s.fald.t) * s.fald.tid));
        tegnIgen();
      }, 150 + i * 550)));
    }
    sigLinje();
    tegnIgen();
  }
  const skridt = () => (s.r > 3.5 ? 0.008 : 0.003); // sekunder: mindre, når den løber hurtigt, så spiralen er rund
  // Et lille stykke af faldet
  function fremad(dt) {
    const f = s.fald;
    f.t = Math.min(1, f.t + dt / f.tid);
    s.r = faldRadius(f.r0, f.t);
    s.v += 2 * Math.PI * OMLØB * Math.min(HURTIGST, (START / Math.max(0.1, s.r)) ** 1.5) * dt;
    s.spor.push([s.r, s.v]);
    s.lysTil = lysVed(s.r);
    const tone = Math.floor(TONER * klem((SYNLIG[1] - s.lysTil) / (SYNLIG[1] - SYNLIG[0]), -0.01, 1));
    if (tone > s.tone || (tone === 0 && s.tone === 0 && s.lysTil < SYNLIG[1] && s.lysFra > SYNLIG[1] && !f.lød)) {
      f.lød = true;
      if (kanSes(s.lysTil) && !rolig) lyd.streng(900 / s.lysTil); // jo kortere bølger, jo højere tone
    }
    s.tone = Math.max(s.tone, tone);
    if (!rolig && ur >= s.næsteBølge) {
      s.bølger.push({ fra: ur, x: s.r, v: s.v, nm: s.lysTil });
      s.næsteBølge = ur + 0.13;
    }
    if (f.t >= 1) {
      Object.assign(s, { fald: null, faldet: true, harFaldet: true, faldetVed: ur });
      lyd.fjern();
      sigLinje();
    }
  }
  function tænd() {
    rydTimere();
    Object.assign(s, { tændt: true, tændtVed: ur, streger: 0 });
    lyd.tændes();
    if (rolig) STREGER.forEach((_, i) => timere.push(setTimeout(() => { if (aktiv) { s.streger = i + 1; if (i === 3) s.tændtVed = ur - 9; tegnIgen(); } }, 200 + i * 450)));
    tegnIgen();
  }
  function sigLinje() {
    if (!s.lab || !linje) return;
    if (s.trin === 'regel') { linje.textContent = regel.linje() ?? tekster.kapitler?.find((x) => x.id === 'regel')?.linje ?? ''; return; }
    const svar = tekster.svar ?? {};
    linje.textContent = (finger !== null ? svar.holder : s.fald ? svar.falder : s.faldet ? svar.faldet : tekster.kapitler?.[0]?.linje) ?? '';
  }

  function glid(dt) {
    let mere = false;
    const mod = (x, mål, tid) => { if (x === mål) return x; if (rolig || Math.abs(x - mål) < 0.004) return mål; mere = true; return x + (mål - x) * (1 - Math.exp(-dt / tid)); };
    s.lys = mod(s.lys, 1, 0.35);
    s.op = mod(s.op, s.trin === 'roer' ? 1 : 0, 0.3);
    s.re = mod(s.re, s.trin === 'regel' ? 1 : 0, 0.3);
    s.ind = mod(s.ind, 1, 0.25);
    if (s.trin === 'regel' && regel.glid()) mere = true;
    if (s.trin === 'fald' || (s.trin === 'regel' && regel.regel() !== 'bestemte')) {
      if (s.fald) {
        if (!rolig) { for (let rest = dt; rest > 1e-6 && s.fald;) { const d = Math.min(skridt(), rest); fremad(d); rest -= d; } mere = true; }
      } else if (!s.faldet && finger === null && !rolig) { // den løber roligt rundt, til man slipper den
        s.v += 2 * Math.PI * (s.trin === 'regel' ? regel.fart() : 0.13) * dt;
        mere = true;
      }
      s.bølger = s.bølger.filter((b) => ur - b.fra < 1.1);
      if (s.bølger.length || ur - s.faldetVed < 1.6) mere = true;
    } else if (s.trin === 'regel') {
      s.bølger = [];
    } else if (s.tændt && !rolig) {
      const n = klem(Math.floor((ur - s.tændtVed - FØRST) / HVER) + 1, 0, STREGER.length);
      while (s.streger < n) { lyd.streng(900 / STREGER[s.streger]); s.streger++; }
      if (ur - s.tændtVed < FØRST + STREGER.length * HVER + 1) mere = true;
    } else if (!s.tændt && !rolig) mere = true; // ringen om røret
    return mere;
  }

  // ---------- Tegningen ----------
  let blæk = '', papir = '';
  const cirkel = (x, y, r) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 2 * Math.PI); };
  function tekst(t, x, y, { str = 15, align = 'center', fed = false, farve: f = blæk, kant = papir } = {}) {
    if (!t) return;
    g.font = `${fed ? 'bold ' : ''}${str}px ${skrift}`;
    const b = g.measureText(t).width;
    const vx = klem(align === 'center' ? x - b / 2 : align === 'right' ? x - b : x, 4, Math.max(4, W - b - 4));
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.strokeStyle = kant;
    g.lineWidth = 5;
    g.lineJoin = 'round';
    g.strokeText(t, vx, y);
    g.fillStyle = f;
    g.fillText(t, vx, y);
  }
  function skær(x, y, r, c, a) { // et blødt skær
    const f = g.createRadialGradient(x, y, 0, x, y, r);
    f.addColorStop(0, rgb(c, a));
    f.addColorStop(0.35, rgb(c, a * 0.35));
    f.addColorStop(1, rgb(c, 0));
    g.fillStyle = f;
    cirkel(x, y, r);
    g.fill();
  }
  // Den lyseblå ring om det, man kan trykke på
  function ring(x, y, r) {
    const k = rolig ? 1 : 1 + 0.09 * Math.sin(ur * 4);
    cirkel(x, y, r * k);
    g.strokeStyle = BLÅ_KANT;
    g.lineWidth = 5.4;
    g.stroke();
    g.strokeStyle = BLÅ;
    g.lineWidth = 3;
    g.stroke();
  }
  // Regnbuen på et bånd mellem to bølgelængder. Den toner ud ved øjets grænser
  function regnbue(fra, til, x, y, b, h, p, a = 1) {
    const x0 = xVed(Math.min(fra, SYNLIG[1] + 14), p), x1 = xVed(Math.max(til, SYNLIG[0] - 14), p);
    if (x1 <= x0) return;
    const f = g.createLinearGradient(x, 0, x + b, 0);
    for (let nm = BÅND[0]; nm >= BÅND[1]; nm -= 5) {
      const styrke = glat(SYNLIG[1] + 14, SYNLIG[1] - 18, nm) * glat(SYNLIG[0] - 14, SYNLIG[0] + 22, nm);
      f.addColorStop((BÅND[0] - nm) / (BÅND[0] - BÅND[1]), rgb(farve(klem(nm, SYNLIG[0], SYNLIG[1])), a * styrke));
    }
    g.fillStyle = f;
    g.fillRect(x0, y, x1 - x0, h);
  }
  function ramme(p, y, h = p.bh) {
    g.fillStyle = rgb([7, 7, 11], s.lys);
    g.fillRect(p.bx, y, p.bb, h);
    g.strokeStyle = blæk;
    g.lineWidth = 1.1;
    g.strokeRect(p.bx - 0.5, y - 0.5, p.bb + 1, h + 1);
  }
  // Lyset fra figuren hen til sit sted på båndet
  function stråle(fra, til, c, a) {
    const f = g.createLinearGradient(...fra, ...til);
    f.addColorStop(0, rgb(c, a));
    f.addColorStop(1, rgb(c, a * 0.45));
    g.strokeStyle = f;
    for (const [b, k] of [[7, 0.25], [2, 1]]) {
      g.globalAlpha = k;
      g.lineWidth = b;
      g.beginPath();
      g.moveTo(...fra);
      g.lineTo(...til);
      g.stroke();
    }
    g.globalAlpha = 1;
  }

  function atom(p) {
    const { cx, cy, R, a } = p;
    const nu = s.fald || s.faldet ? null : s.r;
    // Den yderste ring (hvor turen begynder), og i laboratoriet ringen der, hvor man holder elektronen
    g.strokeStyle = blæk;
    g.setLineDash([3, 6]);
    g.lineWidth = 1;
    g.globalAlpha *= 0.55;
    cirkel(cx, cy, R);
    g.stroke();
    g.globalAlpha /= 0.55;
    g.setLineDash([]);
    if (nu !== null) { cirkel(cx, cy, nu * a); g.lineWidth = 1.1; g.stroke(); }
    // Bølgerne: lyset breder sig fra det sted, hvor elektronen var
    for (const b of s.bølger) {
      const t = (ur - b.fra) / 1.1, [x, y] = sted(b.x, b.v, p);
      cirkel(x, y, 4 + t * R * 0.75);
      g.strokeStyle = kanSes(b.nm) ? rgb(farve(b.nm), 0.55 * (1 - t) ** 1.5) : rgb(LYSBLÆK, 0.13 * (1 - t));
      g.lineWidth = 2;
      g.stroke();
    }
    // Sporet har den farve, lyset havde der
    if (s.spor.length > 1) {
      const svag = s.faldet ? 1 - 0.45 * klem((ur - s.faldetVed) / 1.2, 0, 1) : 1;
      g.lineCap = 'round';
      for (const [b, k] of [[7, 0.2], [2.2, 0.95]]) { // dækkende farver, ellers ses de runde ender som perler
        g.lineWidth = b;
        for (let i = 1; i < s.spor.length; i++) {
          const [r0, v0] = s.spor[i - 1], [r1, v1] = s.spor[i], nm = lysVed((r0 + r1) / 2), ses = kanSes(nm);
          if (!ses && b > 3) continue;
          g.strokeStyle = rgb(ses ? bland(NAT, farve(nm), k * svag) : bland(NAT, LYSBLÆK, 0.32 * svag));
          g.beginPath();
          g.moveTo(...sted(r0, v0, p));
          g.lineTo(...sted(r1, v1, p));
          g.stroke();
        }
      }
      g.lineCap = 'butt';
    }
    // Kernen
    const glimt = rolig ? 0 : 1 - klem((ur - s.faldetVed) / 0.9, 0, 1);
    if (s.faldet && glimt > 0) {
      skær(cx, cy, R * (0.25 + 0.75 * (1 - glimt)), [255, 255, 255], 0.9 * glimt);
      cirkel(cx, cy, R * 1.05 * (1 - glimt));
      g.strokeStyle = rgb([255, 255, 255], 0.5 * glimt);
      g.lineWidth = 2;
      g.stroke();
    }
    const k = klem(R * 0.055, 5, 9);
    cirkel(cx, cy, k);
    g.fillStyle = blæk;
    g.fill();
    if (!s.fald || s.r > 3.4) tekst(skilte.kerne, cx, cy + k + 14, { str: 14 });
    if (s.faldet) return;
    const [x, y] = sted(s.r, s.v, p);
    if (s.fald && kanSes(s.lysTil)) skær(x, y, 30, farve(s.lysTil), 0.9);
    cirkel(x, y, 5);
    g.fillStyle = s.fald && kanSes(s.lysTil) ? '#fff' : blæk;
    g.fill();
    if (s.fald || s.trin === 'regel') return;
    ring(x, y, 17);
    const ind = s.r * a > 78 ? s.r * a - 34 : s.r * a + 32; // skiltet følger med på indersiden, eller udenfor, når den er tæt på
    if (s.r * a > 78 || s.lab) tekst(skilte.elektron, cx + Math.cos(s.v) * (ind - 14), cy + Math.sin(s.v) * ind, { str: 14 });
  }

  function lysbånd(p) {
    const { y, bh } = p, burde = s.trin === 'roer' || (s.faldet && !s.lab);
    ramme(p, y);
    if (s.lysFra !== null) regnbue(s.lysFra, s.lysTil, p.bx, y, p.bb, bh, p);
    tekst(burde ? skilte.burde : skilte.lys, p.bx, y - 16, { align: 'left', str: burde ? 16 : 15, fed: burde });
    if (s.trin === 'roer') return;
    // Prikken: lysets farve lige nu. Uden for det, øjet kan se, er den en grå, stiplet ring
    if (s.lysTil === null) return;
    const x = xVed(s.lysTil, p), ses = kanSes(s.lysTil);
    if (ses && s.fald) {
      stråle(sted(s.r, s.v, p), [x, p.høj ? y : y + bh / 2], farve(s.lysTil), 0.55);
      skær(x, y + bh / 2, bh * 1.1, farve(s.lysTil), 0.8);
      cirkel(x, y + bh / 2, 6);
      g.fillStyle = '#fff';
      g.fill();
    } else if (!ses) {
      const cx = klem(x, p.bx + 13, p.bx + p.bb - 13);
      g.setLineDash([3, 3]);
      cirkel(cx, y + bh / 2, 8);
      g.strokeStyle = rgb(LYSBLÆK, 0.75);
      g.lineWidth = 1.6;
      g.stroke();
      g.setLineDash([]);
      tekst(skilte.usynlig, s.lysTil > SYNLIG[1] ? p.bx : p.bx + p.bb, y + bh + 15, { align: s.lysTil > SYNLIG[1] ? 'left' : 'right', str: 14 });
    }
    // De forrige fald i laboratoriet
    s.før.forEach(([fra, til], i) => {
      const h = klem(bh * 0.3, 8, 16), y1 = y + bh + 34 + i * (h + 8);
      if (y1 + h > H - 2) return;
      ramme(p, y1, h);
      regnbue(fra, til, p.bx, y1, p.bb, h, p, 0.75);
    });
  }

  function hydrogenrør(p) {
    const t = rør(p), { x, y, b, h, kolbe } = t;
    const styrke = !s.tændt ? 0 : rolig ? 1 : klem((ur - s.tændtVed) / 0.25, 0, 1) * (ur - s.tændtVed < 0.5 && Math.sin(ur * 70) < -0.2 ? 0.45 : 1);
    const form = () => { // et smalt rør med en kolbe i hver ende
      const k = kolbe, z = h - k;
      g.beginPath();
      g.moveTo(x - b / 2, y - z + k * 0.8);
      g.bezierCurveTo(x - k, y - z + k * 0.5, x - k, y - h, x, y - h);
      g.bezierCurveTo(x + k, y - h, x + k, y - z + k * 0.5, x + b / 2, y - z + k * 0.8);
      g.lineTo(x + b / 2, y + z - k * 0.8);
      g.bezierCurveTo(x + k, y + z - k * 0.5, x + k, y + h, x, y + h);
      g.bezierCurveTo(x - k, y + h, x - k, y + z - k * 0.5, x - b / 2, y + z - k * 0.8);
      g.closePath();
    };
    if (styrke) { // skæret om røret
      g.save();
      g.globalAlpha *= styrke;
      g.shadowColor = rgb(RØRLYS, 0.95);
      g.shadowBlur = p.R * 0.3 * dpr;
      form();
      g.fillStyle = rgb(RØRLYS, 0.35);
      g.fill();
      g.shadowBlur = p.R * 0.1 * dpr;
      g.beginPath();
      g.roundRect(x - b * 0.3, y - h * 0.72, b * 0.6, h * 1.44, b * 0.3);
      g.fillStyle = rgb([255, 214, 224], 0.95);
      g.fill();
      g.restore();
    }
    form();
    g.strokeStyle = blæk;
    g.lineWidth = 1.6;
    g.stroke();
    for (const o of [-1, 1]) { // ledningerne og de to metalplader
      g.beginPath();
      g.moveTo(x, y + o * (h + 14));
      g.lineTo(x, y + o * (h - kolbe * 0.75));
      g.moveTo(x - kolbe * 0.3, y + o * (h - kolbe * 0.75));
      g.lineTo(x + kolbe * 0.3, y + o * (h - kolbe * 0.75));
      g.lineWidth = 2;
      g.stroke();
    }
    tekst(skilte.rør, x - Math.max(b, 12) - 8, y - h * 0.3, { align: 'right', str: 14 });
    if (s.tændt) return;
    ring(x, y, 22);
    tekst(skilte.tænd, x - 34, y, { align: 'right', fed: true });
  }

  // En streg i et bånd (rammen er båndets top, så stregen kan falde ned i det). frisk 1: lige kommet, lyser op
  function streg(p, y, nm, frisk = 0, rammen = y) {
    const x = xVed(nm, p), c = farve(nm), { bh } = p, bred = 13 + 26 * frisk;
    g.save();
    g.beginPath();
    g.rect(p.bx, Math.min(y, rammen), p.bb, rammen + bh - Math.min(y, rammen));
    g.clip();
    const f = g.createLinearGradient(x - bred, 0, x + bred, 0);
    f.addColorStop(0, rgb(c, 0));
    f.addColorStop(0.5, rgb(c, 0.55 + 0.35 * frisk));
    f.addColorStop(1, rgb(c, 0));
    g.fillStyle = f;
    g.fillRect(x - bred, y, 2 * bred, bh);
    g.fillStyle = rgb(bland(c, [255, 255, 255], 0.12 + 0.7 * frisk));
    g.fillRect(x - 1.5, y, 3, bh);
    g.restore();
  }
  function stregbånd(p) {
    const { y2: y, bh } = p, t = rør(p);
    ramme(p, y);
    tekst(skilte.er, p.bx, y - 16, { align: 'left', str: 16, fed: true });
    STREGER.slice(0, s.streger).forEach((nm, i) => {
      const x = xVed(nm, p), c = farve(nm), alder = rolig ? 9 : ur - s.tændtVed - FØRST - i * HVER, frisk = 1 - klem(alder / 0.7, 0, 1);
      if (frisk > 0) stråle([t.x + t.b / 2, p.cy], [x, p.høj ? y : y + bh / 2], c, 0.8 * frisk);
      streg(p, y, nm, frisk);
      // 434 og 410 nm står tæt, så navnene står på hver sin side af deres streg
      tekst(farveNavn(nm), x + (nm < 420 ? -3 : nm < 600 ? 3 : 0), y + bh + 15, { align: nm < 420 ? 'left' : nm < 600 ? 'right' : 'center', str: 14 });
    });
  }

  function billede(nu) {
    ramme1 = 0;
    if (!aktiv) return;
    const dt = sidst ? Math.min(0.1, Math.max(0, nu - sidst) / 1000) : 0;
    sidst = nu;
    ur += dt;
    const mere = glid(dt), p = geo();
    blæk = rgb(bland(BLÆK, LYSBLÆK, s.lys));
    papir = rgb(bland(PAPIR, NAT, s.lys));
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    g.beginPath(); // lyset er dæmpet
    g.roundRect(0, 0, W, H, 10);
    g.fillStyle = rgb(NAT, s.lys);
    g.fill();
    g.save();
    g.globalAlpha = s.ind;
    (s.trin === 'roer' ? hydrogenrør : s.trin === 'regel' ? regel.figur : atom)(p);
    g.restore();
    if (s.trin === 'roer') { g.save(); g.globalAlpha = glat(0.4, 1, s.op); stregbånd(p); g.restore(); }
    if (s.trin === 'regel') {
      if (s.re < 1) { g.save(); g.globalAlpha = 1 - s.re; ramme(p, p.burde); regnbue(lysVed(START), 0, p.bx, p.burde, p.bb, p.bh, p); g.restore(); } // regnbuen fra trin 2 toner ud
      regel.bånd(p);
    } else lysbånd(p);
    if (mere) ramme1 = requestAnimationFrame(billede);
    else sidst = 0;
  }

  // ---------- Trin 3 (js/bog/bohr-regel.js) ----------
  const regel = lavRegel({
    felt, under, g, s, rolig, tekster, slip, nulstilFald, vink, tegnIgen, sig: () => sigLinje(), ur: () => ur, W: () => W, H: () => H, rørt: () => { if (!s.lab) forløbRørt(); },
    klods: { tekst, cirkel, ramme, regnbue, stråle, skær, atom, streg, xVed, farve, geo, blæk: () => blæk, NAT, LYSBLÆK, BLÅ, BLÅ_KANT, rgb },
  });

  // ---------- Fingeren ----------
  const lokal = (h) => { const r = lærred.getBoundingClientRect(); return [h.clientX - r.left, h.clientY - r.top]; };
  // I laboratoriet følger elektronen fingeren, men kun mellem INDERST og START
  const hold = (x, y, p) => {
    s.v = Math.atan2(y - p.cy, x - p.cx);
    s.r = klem(Math.hypot(x - p.cx, y - p.cy) / p.a, INDERST, START);
  };
  const ned = (h) => {
    if (!h.isPrimary) return;
    const [x, y] = lokal(h), p = geo();
    if (s.trin === 'roer') {
      const t = rør(p);
      if (Math.abs(x - t.x) > Math.max(44, t.kolbe + 10) || Math.abs(y - t.y) > t.h + 16) { vink('roer'); return; }
      if (s.tændt && ur - s.tændtVed < FØRST + STREGER.length * HVER) return;
      forløbRørt();
      tænd();
      return;
    }
    if (s.trin === 'regel') { // et tryk på atomet viser reglen igen
      if (regel.regel() && Math.hypot(x - p.cx, y - p.cy) < p.R + FANG) regel.læg(regel.regel());
      else if (!regel.regel()) vink('regel');
      return;
    }
    if (Math.hypot(x - p.cx, y - p.cy) > p.R + FANG) { if (!s.fald) vink('fald'); return; }
    if (!s.lab) { // hele atomet tæller som elektronen (stilguiden B5), for den løber jo rundt
      if (s.fald) return;
      forløbRørt();
      slip();
      return;
    }
    rydTimere();
    gemFør();
    nulstilFald();
    finger = h.pointerId;
    hold(x, y, p);
    sigLinje();
    lærred.setPointerCapture?.(h.pointerId);
    tegnIgen();
  };
  const flyt = (h) => { if (h.pointerId === finger) { hold(...lokal(h), geo()); tegnIgen(); } };
  const op = (h) => { if (h.pointerId === finger) { finger = null; slip(s.r); } };
  const afbryd = (h) => { if (h.pointerId === finger) { finger = null; sigLinje(); tegnIgen(); } };
  const lyttere = { pointerdown: ned, pointermove: flyt, pointerup: op, pointercancel: afbryd };
  for (const [n, f] of Object.entries(lyttere)) lærred.addEventListener(n, f);

  // ---------- Trinene ----------
  function sætTrin(trin, { lab = false } = {}) {
    rydTimere();
    finger = linje = null;
    felt.dataset.boTrin = lab ? 'lab' : trin;
    under.replaceChildren();
    regel.start();
    s.re = trin === 'regel' && (lab || s.trin !== 'roer') ? 1 : 0;
    if (trin !== s.trin && !rolig) s.ind = 0;
    nulstilFald();
    Object.assign(s, { trin, lab, harFaldet: false, før: [], tændt: false, tændtVed: -9, streger: 0 });
    // Trin 2 begynder der, hvor trin 1 slutter, også når det vælges alene: med hele regnbuen
    if (trin === 'roer') Object.assign(s, { lysFra: lysVed(START), lysTil: 0 });
    lærred.setAttribute('aria-label', (trin === 'roer' ? tekster.altRør : trin === 'regel' ? tekster.altRegel : tekster.alt) ?? '');
    if (trin === 'regel' && !lab) regel.lavKort();
    tegnIgen();
  }
  const sætKapitel = (t) => { if (kapitel) kapitel.textContent = t ?? titel; };

  function forløbDel(data) {
    fl = data;
    const igen = [{ id: 'igen', tekst: 'Prøv igen', gør: () => slip() }];
    const trin = {
      fald: {
        start: () => sætTrin('fald'),
        get knapper() { return s.harFaldet ? igen : []; }, // først, når den er faldet én gang
        færdig: () => s.harFaldet && !s.fald && (rolig || ur - s.faldetVed > 1.1),
        mærke: 'Atomet er væk',
        visMig: () => { if (!s.fald) slip(); },
      },
      roer: {
        start: () => sætTrin('roer'),
        færdig: () => s.streger === STREGER.length && ur - s.tændtVed > FØRST + STREGER.length * HVER,
        mærke: 'Fire streger',
        visMig: () => { if (!s.tændt) tænd(); },
      },
      regel: {
        start: () => sætTrin('regel'),
        færdig: () => regel.slut(),
        mærke: 'Fire streger passer',
        visMig: () => { if (regel.regel() !== 'bestemte') regel.læg('bestemte'); },
      },
    };
    for (const t of data.trin) {
      const d = trin[t.id];
      if (!d) continue;
      const st = d.start;
      d.start = () => { sætKapitel(t.kapitel); st(); };
    }
    return { trin };
  }

  // Laboratoriet. Efter turens sidste trin begynder det med reglerne, og springer man fra før, med faldet
  function fri(kap = s.trin === 'regel' ? 'regel' : 'fald') {
    sætKapitel(titel);
    sætTrin(kap, { lab: true });
    const række = (klasse, navn) => {
      const d = document.createElement('div');
      d.className = klasse;
      d.setAttribute('role', 'group');
      d.setAttribute('aria-label', navn ?? '');
      under.append(d);
      return d;
    };
    const knap = (i, t, f) => {
      const b = document.createElement('button');
      b.className = 'hs-kapitel';
      b.textContent = t;
      b.addEventListener('click', f);
      i.append(b);
      return b;
    };
    const kapitler = tekster.kapitler ?? [];
    if (kapitler.length > 1) {
      const r = række('hs-kapitler', tekster.vælg);
      for (const x of kapitler) knap(r, x.tekst, () => fri(x.id)).setAttribute('aria-pressed', String(x.id === kap));
    }
    if (kap === 'regel') {
      regel.lavKort();
      regel.lavHop();
    } else {
      const valg = række('ts-knapper', tekster.slip?.navn);
      for (const x of tekster.slip?.valg ?? []) knap(valg, x.tekst, () => { gemFør(); nulstilFald(); slip(x.r); });
    }
    linje = document.createElement('p');
    linje.className = 'hs-linje';
    linje.setAttribute('aria-live', 'polite');
    const igen = document.createElement('button');
    igen.className = 'knap hs-igen';
    igen.textContent = `${tekster.igen ?? 'Fortæl det igen'} ›`;
    igen.addEventListener('click', () => påIgen?.());
    under.append(linje, igen);
    // Pladsen er den længste af linjerne, så tegningen ikke skifter højde
    let højst = 0;
    for (const t of [...kapitler.map((x) => x.linje), ...Object.values((kap === 'regel' ? tekster.regler?.linjer : tekster.svar) ?? {})]) { linje.textContent = t; højst = Math.max(højst, linje.offsetHeight); }
    linje.style.minHeight = `${højst}px`;
    sigLinje();
    tegnIgen();
  }

  return {
    forløbDel,
    fri,
    fjern() {
      aktiv = false;
      rydTimere();
      regel.fjern();
      cancelAnimationFrame(ramme1);
      ramme1 = 0;
      ro.disconnect();
      for (const [n, f] of Object.entries(lyttere)) lærred.removeEventListener(n, f);
      felt.replaceChildren();
      delete felt.dataset.boTrin;
    },
    test: {
      tilstand: () => {
        const p = geo();
        return {
          trin: s.trin, lab: s.lab, r: s.r, falder: Boolean(s.fald), faldet: s.faldet, lysFra: s.lysFra, lysTil: s.lysTil, omgange: s.spor.length ? (s.v - s.spor[0][1]) / (2 * Math.PI) : 0,
          før: s.før.map((x) => [...x]), bølger: s.bølger.length, tændt: s.tændt, streger: s.streger, kører: Boolean(ramme1),
          regel: regel.tilstand(), elektron: sted(s.r, s.v, p), kerne: [p.cx, p.cy], R: p.R, bånd: { x: p.bx, y: p.y, b: p.bb, h: p.bh, y2: p.y2 }, stregX: STREGER.map((nm) => xVed(nm, p)),
        };
      },
      lærred: () => { const r = lærred.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; },
      // Farven midt i et bånd ved bølgelængden (nr 1: det øverste, 2: det nederste), læst fra lærredet
      pixel: (nm, nr = 1) => { const p = geo(); return [...g.getImageData(Math.round(xVed(nm, p) * dpr), Math.round(((nr === 1 ? p.y : p.y2) + p.bh * 0.2) * dpr), 1, 1).data]; },
      // Tiden går med det samme (sekunder), i små skridt
      spol: (sek = 5) => { for (let t = 0; t < sek; t += 0.02) { ur += 0.02; glid(0.02); } tegnIgen(); },
      lab: (kap) => fri(kap),
    },
  };
}
