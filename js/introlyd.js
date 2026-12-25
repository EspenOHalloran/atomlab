// Introturens lyd (docs/kode/introtur.md, "Lyden"): musikken følger turens tid, og lydene falder på det, man ser. Tabellerne står i
// js/data/introlyd.js. Den har sit eget AudioContext, så turens pause kan stoppe det hele (suspend), uden at klikkene fra js/lyd.js stopper.
//
// Turen kalder følg() i hvert billede. Af scenen og dens ur regnes det sted i musikken, der hører til (Tp), så næste, tilbage og
// "Se den igen" virker af sig selv. Kan en fil ikke hentes eller afkodes, kører turen videre uden den.
import { lydErTændt } from './lyd.js';
import { hentForud } from './hentning.js';
import { MAPPE, GAB, MUSIK, FORAN, LYDE } from './data/introlyd.js';

const STEMT = 1.2; // sekunder: overgangen, når musikken flyttes til et andet sted i det samme stykke
const FOR_SEN = 1; // sekunder: en lyd, der ikke er klar så længe efter sit slag, springes over
const styrke = (dB) => 10 ** (dB / 20);
const adresse = (fil) => `${MAPPE}${fil}.mp3`;
const kurve = (f) => Float32Array.from({ length: 65 }, (_, i) => f((i / 64) * (Math.PI / 2)));
const OP = kurve(Math.sin), NED = kurve(Math.cos); // (lige kraftigt hele vejen gennem en overgang)

export function lavIntrolyd(liste, hel) {
  let ctx = null, musik = null, lyde = null, hoved = null; // musikkens, lydenes og det hele styrke
  let plan = null; // { start: [sekund for hver scene], slut, stykker }
  let nu = null; // stykket, der spiller: { stykke, kilde, ud, t, sted }
  let toner = []; // lydene, der er i gang: { kilde, ud }
  let scene = -1, venter = true, sidst = 0; // scenen, om den er undervejs, og dens ur ved sidste billede
  let affyret = new Set();
  let stille = false, ur = 0, holdt = '';
  const lager = new Map(); // fil → { lyd: AudioBuffer eller null }
  const spillet = []; // til testene

  // ---------- Hentning ----------
  const filer = () => [...new Set([...MUSIK[hel ? 'hel' : 'kort'].map((s) => s.fil), ...liste.flatMap((s) => (LYDE[s.id] ?? []).map((l) => l.fil))])];
  const hent = (hvilke) => (lydErTændt() ? hvilke.map((f) => hentForud(adresse(f))) : []);
  async function afkod(fil) {
    try {
      const blob = await hentForud(adresse(fil));
      return blob && ctx ? await ctx.decodeAudioData(await blob.arrayBuffer()) : null;
    } catch { return null; }
  }
  // Afkodet lyd fylder ca. 0,4 MB pr. sekund, så kun det, der snart skal bruges, er pakket ud
  function hold(hvilke) {
    if (holdt === hvilke.join()) return;
    holdt = hvilke.join();
    for (const f of lager.keys()) if (!hvilke.includes(f)) lager.delete(f);
    for (const f of hvilke) {
      if (lager.has(f)) continue;
      const plads = { lyd: null };
      lager.set(f, plads);
      afkod(f).then((lyd) => { plads.lyd = lyd; });
    }
  }

  // ---------- Start, pause og stop ----------
  // Kaldes i trykket på Start (ellers må browseren ikke spille)
  function start() {
    if (!plan) lavPlan();
    if (ctx || !lydErTændt() || (navigator.userActivation && !navigator.userActivation.hasBeenActive)) return;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'playback' });
      // Et loft til sidst, så musik og eksplosion sammen ikke skratter. Browseren skruer selv 1,7 dB op bagefter, og det tages fra igen her
      const loft = new DynamicsCompressorNode(ctx, { threshold: -3, knee: 0, ratio: 20, attack: 0.002, release: 0.2 });
      hoved = new GainNode(ctx, { gain: styrke(-1.7) });
      musik = new GainNode(ctx);
      lyde = new GainNode(ctx);
      musik.connect(loft);
      lyde.connect(loft);
      loft.connect(hoved).connect(ctx.destination);
    } catch { ctx = null; return; }
    document.addEventListener('visibilitychange', tilpas);
  }
  function lavPlan() {
    let T = 0;
    const begynder = liste.map((s) => { const her = T; T += s.sek + GAB; return her; });
    plan = { start: begynder, slut: T - GAB };
    const T0 = ([id, t]) => (id === 'slut' ? plan.slut : begynder[liste.findIndex((s) => s.id === id)]) + t;
    plan.stykker = MUSIK[hel ? 'hel' : 'kort'].map((s) => ({ ...s, T0: T0(s.ved) }));
  }
  function pause(til) { stille = til; tilpas(); }
  // Turens pause og en skjult fane stopper lyden (og dens ur), men tone den helt kort ud først, så det ikke knalder
  function tilpas() {
    if (!ctx) return;
    clearTimeout(ur);
    const kør = !stille && !document.hidden;
    hoved.gain.setTargetAtTime(kør ? styrke(-1.7) : 0, ctx.currentTime, 0.03);
    if (kør) ctx.resume().catch(() => {});
    else ur = setTimeout(() => ctx?.suspend().catch(() => {}), 120);
  }
  function stop() {
    if (!ctx) return;
    clearTimeout(ur);
    document.removeEventListener('visibilitychange', tilpas);
    const gammel = ctx;
    hoved.gain.setTargetAtTime(0, gammel.currentTime, 0.08);
    setTimeout(() => gammel.close().catch(() => {}), gammel.state === 'running' ? 350 : 0);
    ctx = nu = null;
    toner = [];
    lager.clear();
  }

  // ---------- Musikken ----------
  function tonUd(x, sek) {
    x.ud.gain.setValueCurveAtTime(NED, ctx.currentTime, sek);
    x.kilde.stop(ctx.currentTime + sek + 0.05);
  }
  function afspil(lyd, sted, ind, til) {
    const kilde = new AudioBufferSourceNode(ctx, { buffer: lyd }), op = new GainNode(ctx, { gain: 0 }), ud = new GainNode(ctx);
    if (ind) op.gain.setValueCurveAtTime(OP, ctx.currentTime, ind);
    else op.gain.value = 1;
    kilde.connect(op).connect(ud).connect(til);
    kilde.start(0, sted);
    return { kilde, ud };
  }
  function spil(stykke, sted, ind) {
    const lyd = lager.get(stykke.fil)?.lyd;
    if (!lyd) return; // (ikke klar: det gamle spiller videre, og der prøves igen i det næste billede)
    const nyt = sted < lyd.duration - 0.1 ? afspil(lyd, sted, ind, musik) : {}; // (er stykket slut, er der stille)
    if (nu?.kilde) tonUd(nu, ind);
    nu = { stykke, sted, t: ctx.currentTime, ...nyt };
    spillet.push(stykke.fil);
  }
  const stedNu = () => nu.sted + ctx.currentTime - nu.t;

  // ---------- Hvert billede ----------
  // En fejl i lyden må aldrig stoppe filmen: Så er der bare stille
  function følg(fase, nr, tid) {
    if (!ctx || fase === 'start') return;
    try { følgTuren(fase, nr, tid); } catch (e) { console.warn('Introturens lyd:', e); stop(); }
  }
  function følgTuren(fase, nr, tid) {
    // Man hører lyden lidt efter, den er sendt af sted (meget i trådløse højttalere), så den sendes lidt før
    const t = tid + Math.min(0.3, ctx.outputLatency || 0);
    const Tp = fase === 'slut' ? plan.slut + t : fase === 'kører' ? plan.start[nr] + t : plan.start[nr] - GAB;
    const i = plan.stykker.findLastIndex((s) => s.T0 <= Tp + 0.01);
    const lydeI = (n) => LYDE[liste[n]?.id] ?? [];
    hold([...new Set([...plan.stykker.slice(Math.max(0, i), i + 2), ...lydeI(nr), ...lydeI(nr + 1)].map((x) => x.fil))]);

    const her = fase === 'slut' ? liste.length : nr;
    let ny = false; // er scenen lige begyndt?
    if (fase === 'skifter') {
      // Er man sprunget videre midt i scenen, toner dens lyde ud. Ellers må de klinge ind i den næste
      if (!venter && scene < liste.length && sidst < liste[scene].sek - 0.3) stopLyde();
      venter = true;
    } else if (venter || her !== scene) {
      ny = true;
      venter = false;
      affyret = new Set();
    }
    scene = her;
    sidst = tid;

    const stykke = plan.stykker[i];
    if (!stykke) { if (nu?.kilde) tonUd(nu, STEMT); nu = null; } else {
      const sted = Math.max(0, Tp - stykke.T0 + stykke.fra);
      if (nu?.stykke !== stykke) spil(stykke, sted, stykke.ind);
      else if (ny) {
        // Var ventetiden lang (eller kort, fordi man trykkede på næste), er musikken et andet sted end billedet
        const foran = stedNu() - sted;
        if (foran < -1 || foran > (FORAN[liste[her]?.id] ?? FORAN.andre)) spil(stykke, sted, STEMT);
      }
    }
    if (fase === 'kører') for (const l of lydeI(nr)) affyr(l, liste[nr], t);
  }

  function affyr(l, s, t) {
    const slaget = typeof l.t === 'string' ? s[l.t] : l.t, sen = t - (slaget - l.nul), forbi = t > slaget + FOR_SEN;
    if (sen < 0 || affyret.has(l)) return;
    const lyd = lager.get(l.fil)?.lyd;
    if (!lyd && !forbi) return; // (den er måske klar om lidt)
    affyret.add(l);
    if (!lyd || forbi) return;
    const inde = sen > 0.08 ? sen : 0; // (et billede for sent kan ikke høres, og så er anslaget med)
    const g = new GainNode(ctx, { gain: styrke(l.dB) });
    g.connect(lyde);
    const x = afspil(lyd, inde, inde ? 0.03 : 0, g);
    toner.push(x);
    x.kilde.onended = () => { toner = toner.filter((y) => y !== x); g.disconnect(); };
    spillet.push(l.fil);
    if (!l.ned) return;
    // Musikken går kort ned ved slaget, så det kan høres
    const slag = ctx.currentTime + l.nul - inde;
    musik.gain.cancelScheduledValues(ctx.currentTime);
    musik.gain.setValueAtTime(1, slag);
    musik.gain.linearRampToValueAtTime(styrke(-l.ned), slag + 0.05);
    musik.gain.setTargetAtTime(1, slag + 0.05, l.tilbage ?? 1);
  }
  function stopLyde() {
    for (const x of toner) tonUd(x, 0.8);
    toner = [];
    musik.gain.cancelScheduledValues(ctx.currentTime);
    musik.gain.setTargetAtTime(1, ctx.currentTime, 0.2);
  }

  return {
    start, stop, pause, følg,
    hentFørst: () => hent(filer().filter((f) => f === 'musik-lys' || f === 'lyd-flammen')),
    hentResten: async () => { for (const f of filer()) await Promise.all(hent([f])); },
    // Kun til tests (?test): ctx' tilstand ('ingen', når lyden er slukket), stykket, stedet i det (sekunder) og alt, der er spillet
    tilstand: () => ({ ctx: ctx?.state ?? 'ingen', stykke: nu?.stykke.fil ?? null, sted: nu ? stedNu() : 0, spillet: [...spillet], toner: toner.length, afkodet: [...lager].filter(([, p]) => p.lyd).map(([f]) => f) }),
    udgang: () => ({ ctx, hoved }),
  };
}
