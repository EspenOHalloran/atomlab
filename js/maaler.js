// Måleren (?maal i adressen, G1 i docs/plan-grafik.md): et lille felt i et hjørne med billeder i sekundet, tid pr.
// billede, det værste billede, ryk og renderer.info. Den vigtigste del er listen over ryk (billeder over 50 ms) med det,
// der skete lige før: nye shadere, kort lagt i grafikkortet, billeder hentet færdigt, en kamerarejse, et tryk, en lang
// opgave eller oprydning i hukommelsen. "Kopiér" giver en tekst, der kan sættes ind i chatten.
// Hentes kun med ?maal (main.js), så starten ikke bliver større. Hænger sig på verden (scene3d.js) udefra: et punkt
// forrest i verden.opdateringer, en indpakning af komponist.render og renderer.render og af nogle få kald på
// WebGL-konteksten (teksturer og shadere). Den virker også under pause, for billederne tegnes stadig.
import { verden, LAV_KVALITET, tilpasStørrelse, kvalitetstrin, skærmLoft, gpuTilMåleren, gpuMsGennemsnit, komponistPrøver } from './scene3d.js';
import { grafiktrin, grafikValg, TRIN_NAVN } from './grafiktrin.js';

// Skærmens loft og berøring (målingen på Tab A11, 22. november 2026): Tablettens skærm går til ca. 90 billeder/s, mens
// fingrene er på den, og til 60 uden. Derfor står loftet (skønnet ud fra tiden mellem billederne, skærmLoft i scene3d.js)
// og tiden siden sidste berøring i teksten, så tal fra forskellige målinger kan sammenlignes.
let sidstRørt = -Infinity;
addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') sidstRørt = performance.now(); }, { capture: true, passive: true });
addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') sidstRørt = performance.now(); }, { capture: true, passive: true });
function loftTekst() {
  const sek = (performance.now() - sidstRørt) / 1000;
  const rørt = sek < 1 ? 'med fingre nu' : Number.isFinite(sek) ? `sidst rørt for ${Math.round(sek)} s siden` : 'ikke rørt';
  return `skærmens loft ca. ${skærmLoft()} billeder/s (${rørt})`;
}

const RYK = 50; // ms: et billede, der tager længere, er et ryk
const VINDUE = 5000; // ms: "det værste billede" ses over de sidste 5 sekunder
const FØR = 200; // ms: hændelser så længe før et ryk regnes med til "hvad skete lige før" (hver kun til ét ryk)
const MAKS_RYK = 100; // ryk i listen (de ældste smides ud)
const MAKS_HIST = 250; // ms: billeder længere end det tælles i den sidste spand
const SPROG = 'da-DK';

const nu = () => performance.now();
const ms = (x) => (x < 10 ? x.toFixed(1) : Math.round(x).toString()).replace('.', ',');
const tal = (x) => Math.round(x).toLocaleString(SPROG);
const ur = (t) => new Date(performance.timeOrigin + t).toLocaleTimeString(SPROG, { hour12: false });

// Tilstanden
const billeder = []; // de sidste 5 sekunder: { t, interval }
const ryk = []; // { t, interval, opdater, tegn, årsager: [] }
const hændelser = []; // de sidste par sekunder: { t, tekst }
const hist = new Uint32Array(MAKS_HIST + 1); // antal billeder pr. ms (til median og 95 %/99 %)
const total = { billeder: 0, tid: 0, ryk: 0, upload: 0, uploads: 0, shader: 0, shadere: 0, start: nu() };
const shaderListe = []; // hvert shaderprogram: { navn, ms, t } (ms: den tid, der blev ventet på det)
const kortListe = []; // hvert kort lagt i grafikkortet (over 2 ms): { navn, dt, forhånd, t }
const hukommelse = { nu: 0, højst: 0, pr: new Map() }; // teksturerne i grafikkortet (skøn i byte), pr. tekstur pr. niveau

// Det, der sker i det billede, der tegnes nu (nulstilles, når et nyt billede starter)
let akt = nytBillede(0);
function nytBillede(t) {
  return { start: t, slut: t, tegn: 0, upload: 0, uploads: [], shader: 0, programmer: [], mipmap: 0, noter: [] };
}
let forrigeNoter = []; // (noterne fra billedet før: et ryk kan vise sig ét billede efter det arbejde, der gav det)
let forrigeStart = 0;
let skjult = false; // fanen var skjult: billedet efter tæller ikke
let sidsteHeap = 0;
let iTegning = 0; // dybden af render-kald (komponisten kalder selv renderer.render)
let iForhånd = false; // inde i renderer.initTexture

// Skift af grafikken (trin, skarphed, kanter, skygger) står også i "Kopiér", selvom de ikke faldt sammen med et ryk
// (før forsvandt fx "Grafik: bliver i Normal" i målingerne 11. december 2026)
const skift = [];
const SKIFT = /^(Grafik|Kvalitet|Kantudglatning|Skygge i krogene|Gåderne: kant|Skarphed|Stå på)/;
function hændelse(tekst, t = nu()) {
  if (SKIFT.test(tekst)) { skift.push({ t, tekst }); if (skift.length > 30) skift.shift(); }
  hændelser.push({ t, tekst });
  while (hændelser.length && nu() - hændelser[0].t > 5000) hændelser.shift();
}

export function start() {
  if (!verden.renderer || globalThis.atomlabMåler) return;
  globalThis.atomlabMåler = hændelse; // andre moduler kan melde noget (fx en kamerarejse): atomlabMåler?.('…')
  globalThis.atomlabMålerKontakter = sætKontakter; // og lægge kontakter i feltet (fx Stå på Mars)
  // En note til det billede, der tegnes nu (fx "skygge: lag 2 grov 3/32"): står ved rykket, hvis billedet bliver et
  globalThis.atomlabMålerBillede = (tekst) => { if (akt.noter.length < 4) akt.noter.push(tekst); };
  // Ekstra linjer i "Kopiér" fra en skærm (fx skyggernes strimler): fn giver en liste af linjer, null fjerner dem
  globalThis.atomlabMålerLinjer = (navn, fn) => { if (fn) ekstraLinjer.set(navn, fn); else ekstraLinjer.delete(navn); };
  hægtPå();
  // Gløden laver sine billeder forfra (ved en anden størrelse), så de kommer med i hukommelsen
  verden.komponist.setSize(2, 2);
  tilpasStørrelse();
  lytTil();
  lavFelt();
  if (new URLSearchParams(location.search).has('test')) globalThis.atomlabMålerTest = testAdgang();
}

// --- Målingen ---

function hægtPå() {
  const { renderer, komponist } = verden;
  // Et punkt forrest i opdateringerne: her starter et billede. Sættet bygges om, så punktet står først
  // (de samme funktioner, så skærmenes delete virker som før).
  const gamle = [...verden.opdateringer];
  verden.opdateringer.clear();
  verden.opdateringer.add(billedStart);
  for (const f of gamle) verden.opdateringer.add(f);

  // Kald og trekanter for hele billedet (alle gløde-trin og billeder tegnet undervejs): Three.js nulstiller ellers
  // tallene ved hvert render, så kun gløden sidste trin blev vist. Nulstilles i billedStart.
  renderer.info.autoReset = false;

  // Tegningen: tiden i komponist.render (eller renderer.render i testene og ved tegning af andre billeder undervejs)
  const pakInd = (obj, navn) => {
    const før = obj[navn].bind(obj);
    obj[navn] = (...a) => {
      if (iTegning) return før(...a);
      iTegning++;
      const t0 = nu();
      try { return før(...a); } finally {
        iTegning--;
        akt.slut = nu();
        akt.tegn += akt.slut - t0;
      }
    };
  };
  pakInd(komponist, 'render');
  pakInd(renderer, 'render');

  // Kort lagt i grafikkortet på forhånd (initTexture, fx i mars.js)
  const init = renderer.initTexture.bind(renderer);
  renderer.initTexture = (tekstur) => {
    iForhånd = true;
    try { return init(tekstur); } finally { iForhånd = false; }
  };

  const gl = renderer.getContext();
  hægtHukommelsePå(gl);
  // Teksturer: tiden for at lægge et billede i grafikkortet (pakkes billedet først ud her, er det med i tiden)
  for (const navn of ['texImage2D', 'texSubImage2D', 'texImage3D', 'texSubImage3D', 'compressedTexImage2D', 'compressedTexSubImage2D']) {
    const før = gl[navn];
    if (!før) continue;
    gl[navn] = function (...a) {
      const t0 = nu();
      try { return før.apply(gl, a); } finally {
        const dt = nu() - t0;
        akt.upload += dt;
        total.upload += dt;
        if (a[1] === 0) { // kun niveau 0 (mipmaps er små)
          total.uploads++;
          const u = { dt, navn: teksturNavn(navn, a), forhånd: iForhånd, t: t0 };
          akt.uploads.push(u);
          if (dt > 2) læg(kortListe, u);
        }
      }
    };
  }
  const mip = gl.generateMipmap;
  gl.generateMipmap = function (...a) {
    const t0 = nu();
    try { return mip.apply(gl, a); } finally { akt.mipmap += nu() - t0; }
  };
  // Shadere: oversættelsen kan vente på grafikdriveren (især første gang, et program bruges). Tiden regnes til
  // programmet (shaderProgram: shader → program, programmer: program → { navn, ms }).
  const typer = new WeakMap(); // shader → VERTEX_SHADER eller FRAGMENT_SHADER
  const kilder = new WeakMap(); // shader → kilde
  const shaderProgram = new WeakMap();
  const programmer = new WeakMap();
  for (const navn of ['compileShader', 'linkProgram', 'getProgramParameter', 'getShaderParameter', 'getProgramInfoLog', 'getShaderInfoLog']) {
    const før = gl[navn];
    gl[navn] = function (...a) {
      const t0 = nu();
      try { return før.apply(gl, a); } finally {
        const dt = nu() - t0;
        akt.shader += dt;
        total.shader += dt;
        const rec = programmer.get(a[0]) ?? programmer.get(shaderProgram.get(a[0]));
        if (rec) rec.ms += dt;
      }
    };
  }
  // Hvilken shader: navnet findes i fragment-shaderens kilde (se shaderNavn)
  const lav = gl.createShader;
  gl.createShader = function (type) { const sh = lav.call(gl, type); typer.set(sh, type); return sh; };
  const kilde = gl.shaderSource;
  gl.shaderSource = function (sh, k) { kilder.set(sh, k); return kilde.call(gl, sh, k); };
  const sæt = gl.attachShader;
  gl.attachShader = function (pr, sh) {
    shaderProgram.set(sh, pr);
    if (!programmer.has(pr)) programmer.set(pr, { navn: '', ms: 0, t: nu() });
    if (typer.get(sh) === gl.FRAGMENT_SHADER) programmer.get(pr).navn = shaderNavn(kilder.get(sh) ?? '');
    return sæt.call(gl, pr, sh);
  };
  const link = gl.linkProgram;
  gl.linkProgram = function (pr) {
    const rec = programmer.get(pr) ?? { navn: '', ms: 0, t: nu() };
    rec.navn ||= 'uden navn';
    akt.programmer.push(rec);
    læg(shaderListe, rec);
    total.shadere++;
    return link.call(gl, pr);
  };

  // Tiden på grafikkortet (kun nogle browsere, fx Chrome på pc): scene3d.js måler den om selve tegningen (før målte
  // måleren selv fra ét billede til det næste, og så kom ventetiden på skærmen med, se docs/kode/grafiktrin.md)
  gpuTilMåleren(true);
}

// Lægger noget i en af listerne (højst 200, de ældste smides ud)
function læg(liste, x) {
  liste.push(x);
  if (liste.length > 200) liste.shift();
}

// Et genkendeligt navn for en shader: materialets navn, Three.js' egne materialer, eller de første af shaderens egne
// uniforms (fx "kort, hoejde, sol"), som kan findes med grep i koden
const INDBYGGET = { STANDARD: 'MeshStandard', PHYSICAL: 'MeshPhysical', PHONG: 'MeshPhong', LAMBERT: 'MeshLambert', TOON: 'MeshToon', MATCAP: 'MeshMatcap' };
const FÆLLES = new Set(['viewMatrix', 'cameraPosition', 'isOrthographic', 'toneMappingExposure', 'modelMatrix', 'modelViewMatrix', 'projectionMatrix', 'normalMatrix']);
function shaderNavn(k) {
  const navn = /#define SHADER_NAME (\S+)/.exec(k)?.[1];
  if (navn) return navn;
  for (const [def, n] of Object.entries(INDBYGGET)) if (k.includes(`#define ${def}\n`)) return n;
  const egne = [...k.matchAll(/^\s*uniform\s+(?:(?:highp|mediump|lowp)\s+)?\w+\s+(\w+)/gm)].map((m) => m[1]).filter((u) => !FÆLLES.has(u));
  if (/gl_PointCoord/.test(k) && !egne.length) return 'punkter';
  return egne.length ? egne.slice(0, 3).join(', ') : 'uden navn';
}

// Bredde og højde i et kald, der lægger et billede i grafikkortet
function størrelse(kald, a) {
  const kilde = a.find((x) => x && typeof x === 'object' && 'width' in x && !ArrayBuffer.isView(x));
  if (kilde && /Sub/.test(kald) && a.length >= 9) return [a[4], a[5], kilde]; // en strimmel af billedet (kortkoe.js)
  if (kilde) return [kilde.width, kilde.height, kilde];
  if (/Sub/.test(kald)) return [a[4], a[5]]; // texSubImage2D(mål, niveau, x, y, bredde, højde, …)
  return [a[3], a[4]]; // texImage2D(mål, niveau, format, bredde, højde, …)
}

// Navnet på et billede, der lægges i grafikkortet: bredde × højde og filnavnet, hvis det kendes
function teksturNavn(kald, a) {
  const [b, h, kilde] = størrelse(kald, a);
  const fil = kilde ? kilde.dataset?.fil ?? (kilde instanceof HTMLCanvasElement ? 'tegnet' : '') : '';
  return `${b}×${h}${fil ? ' ' + fil : ''}`;
}

// Hukommelsen til teksturerne i grafikkortet (et skøn): Hver gang plads til en tekstur laves (texStorage2D/3D og
// texImage2D), regnes bredde × højde × byte pr. punkt for hvert niveau, og det trækkes fra igen, når teksturen slettes.
// Det, der blev lavet, før måleren startede, er ikke med (kun det lille omgivelseskort til refleksionerne: Gløden
// laves forfra i start, og skærmenes billeder hentes, efter måleren er startet).
function hægtHukommelsePå(gl) {
  const BYTE = new Map([
    [gl.R8, 1], [gl.RG8, 2], [gl.RGB8, 3], [gl.RGBA8, 4], [gl.SRGB8, 3], [gl.SRGB8_ALPHA8, 4], [gl.R16F, 2], [gl.RG16F, 4],
    [gl.RGB16F, 6], [gl.RGBA16F, 8], [gl.R32F, 4], [gl.RG32F, 8], [gl.RGB32F, 12], [gl.RGBA32F, 16], [gl.R11F_G11F_B10F, 4],
    [gl.RGB565, 2], [gl.RGBA4, 2], [gl.RGB5_A1, 2], [gl.RED, 1], [gl.RG, 2], [gl.RGB, 3], [gl.RGBA, 4], [gl.LUMINANCE, 1],
    [gl.ALPHA, 1], [gl.LUMINANCE_ALPHA, 2], [gl.DEPTH_COMPONENT24, 4], [gl.DEPTH24_STENCIL8, 4], [gl.DEPTH_COMPONENT32F, 4],
  ]);
  const KUBE = new Set([0, 1, 2, 3, 4, 5].map((i) => gl.TEXTURE_CUBE_MAP_POSITIVE_X + i));
  const bundet = (mål) => gl.getParameter(
    mål === gl.TEXTURE_2D ? gl.TEXTURE_BINDING_2D : mål === gl.TEXTURE_3D ? gl.TEXTURE_BINDING_3D
      : mål === gl.TEXTURE_2D_ARRAY ? gl.TEXTURE_BINDING_2D_ARRAY : gl.TEXTURE_BINDING_CUBE_MAP);
  const sæt = (tekstur, nøgle, byte) => {
    if (!tekstur) return;
    let niveauer = hukommelse.pr.get(tekstur);
    if (!niveauer) hukommelse.pr.set(tekstur, niveauer = new Map());
    hukommelse.nu += byte - (niveauer.get(nøgle) ?? 0);
    niveauer.set(nøgle, byte);
    hukommelse.højst = Math.max(hukommelse.højst, hukommelse.nu);
  };
  const pak = (navn, efter) => {
    const før = gl[navn];
    if (!før) return;
    gl[navn] = function (...a) {
      const svar = før.apply(gl, a);
      try { efter(a); } catch { /* et skøn: må aldrig stoppe tegningen */ }
      return svar;
    };
  };
  // texStorage2D(mål, niveauer, format, bredde, højde): alle niveauer på én gang (en kube har seks sider)
  pak('texStorage2D', ([mål, niveauer, format, b, h]) => {
    let byte = 0;
    for (let i = 0; i < niveauer; i++) byte += Math.max(1, b >> i) * Math.max(1, h >> i);
    sæt(bundet(mål), 'alle', byte * (BYTE.get(format) ?? 4) * (mål === gl.TEXTURE_CUBE_MAP ? 6 : 1));
  });
  pak('texStorage3D', ([mål, niveauer, format, b, h, d]) => {
    let byte = 0;
    for (let i = 0; i < niveauer; i++) byte += Math.max(1, b >> i) * Math.max(1, h >> i) * (mål === gl.TEXTURE_3D ? Math.max(1, d >> i) : d);
    sæt(bundet(mål), 'alle', byte * (BYTE.get(format) ?? 4));
  });
  // texImage2D(mål, niveau, format, …): ét niveau (og én side af en kube)
  pak('texImage2D', (a) => {
    const [b, h] = størrelse('texImage2D', a);
    sæt(bundet(KUBE.has(a[0]) ? gl.TEXTURE_CUBE_MAP : a[0]), `${a[0]}:${a[1]}`, b * h * (BYTE.get(a[2]) ?? 4));
  });
  pak('deleteTexture', ([tekstur]) => {
    const niveauer = hukommelse.pr.get(tekstur);
    if (!niveauer) return;
    for (const byte of niveauer.values()) hukommelse.nu -= byte;
    hukommelse.pr.delete(tekstur);
  });
}

// Et nyt billede starter: det forrige gøres op
function billedStart() {
  const t = nu();
  verden.renderer.info.reset(); // (kald og trekanter for hele billedet, se hægtPå)
  if (forrigeStart && !skjult) gørOp(t);
  gørRykFærdige(t);
  skjult = false;
  forrigeStart = t;
  forrigeNoter = akt.noter;
  akt = nytBillede(t);
  // Oprydning i hukommelsen (kun Chrome kan se det): heapen falder pludselig
  const heap = performance.memory?.usedJSHeapSize;
  if (heap) {
    if (sidsteHeap - heap > 4e6) hændelse(`oprydning i hukommelsen (−${tal((sidsteHeap - heap) / 1e6)} MB)`);
    sidsteHeap = heap;
  }
}

function gørOp(t) {
  const interval = t - forrigeStart;
  billeder.push({ t, interval });
  while (billeder.length && t - billeder[0].t > VINDUE) billeder.shift();
  total.billeder++;
  total.tid += interval;
  hist[Math.min(MAKS_HIST, Math.round(interval))]++;
  if (interval < RYK) return;
  total.ryk++;
  const opdater = Math.max(0, akt.slut - akt.start - akt.tegn);
  ryk.push({ t: forrigeStart, til: t, interval, opdater, tegn: akt.tegn, årsager: [...årsager(akt), ...noterAf(akt)], færdig: false });
  if (ryk.length > MAKS_RYK) {
    // Fuld liste: et ryk uden kendt årsag smides ud før et med (så de vigtige bliver, også når alt er langsomt)
    const i = ryk.findIndex((r) => r.færdig && !r.årsager.length);
    ryk.splice(Math.max(0, i), 1);
  }
}

// Hentninger og lange opgaver meldes lidt efter, at de skete. Derfor tages hændelserne med 1 sekund efter rykket.
function gørRykFærdige(t) {
  for (const r of ryk) {
    if (r.færdig || t - r.til < 1000) continue;
    for (const h of hændelser) {
      if (h.brugt || h.t < r.t - FØR || h.t >= r.til) continue;
      r.årsager.push(h.tekst);
      h.brugt = true;
    }
    r.færdig = true;
  }
}

// Noterne fra billedet (og billedet før, hvis de er andre), fx hvad skyggerne regnede
function noterAf(b) {
  const ud = [...b.noter];
  const før = forrigeNoter.filter((n) => !b.noter.includes(n));
  if (før.length) ud.push(`billedet før: ${før.join(', ')}`);
  return ud;
}

// Hvad skete der i billedet og lige før? (de største først)
function årsager(b) {
  const ud = [];
  if (b.programmer.length) {
    const n = b.programmer.length;
    ud.push(`${n === 1 ? 'ny shader' : `${n} nye shadere`} ${ms(b.shader)} ms (${b.programmer.slice(0, 4).map((p) => p.navn).join(' | ')}${n > 4 ? ' …' : ''})`);
  }
  else if (b.shader > 5) ud.push(`shadere ${ms(b.shader)} ms`);
  if (b.uploads.length) {
    const store = b.uploads.filter((u) => u.dt > 2).sort((x, y) => y.dt - x.dt).slice(0, 3);
    const resten = b.uploads.length - store.length;
    const navne = store.map((u) => `${u.navn}${u.forhånd ? ' på forhånd' : ''} ${ms(u.dt)} ms`);
    if (resten) navne.push(`${resten} små`);
    ud.push(`kort i grafikkortet ${ms(b.upload)} ms: ${navne.join(', ')}`);
  }
  if (b.mipmap > 2) ud.push(`mipmaps ${ms(b.mipmap)} ms`);
  return ud;
}

function lytTil() {
  addEventListener('visibilitychange', () => {
    if (document.hidden) skjult = true;
    else hændelse('fanen vises igen');
  });
  addEventListener('hashchange', () => hændelse(`skærm ${location.hash || '#menu'}`));
  // Tryk på knapper og navne (det, man gjorde lige før et ryk)
  addEventListener('click', (h) => {
    const el = h.target.closest?.('button, a, summary, label, [role="button"], li');
    if (!el || el.closest('.maaler')) return;
    const tekst = (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    hændelse(`tryk: ${tekst || el.tagName.toLowerCase()}`);
  }, true);
  let sidstZoom = 0;
  addEventListener('wheel', () => {
    if (nu() - sidstZoom > 1000) hændelse('zoom med hjulet');
    sidstZoom = nu();
  }, { capture: true, passive: true });
  try {
    new PerformanceObserver((liste) => {
      for (const e of liste.getEntries()) {
        if (e.initiatorType === 'fetch' || e.initiatorType === 'img') {
          const fil = decodeURIComponent(e.name.split('/').pop().split('?')[0]);
          const mb = e.encodedBodySize ? ` (${ms(e.encodedBodySize / 1e6)} MB)` : '';
          hændelse(`hentet ${fil}${mb}`, e.responseEnd);
        }
      }
    }).observe({ type: 'resource' });
  } catch { /* browseren kan ikke */ }
  try {
    // Lange opgaver (over 50 ms) på hovedtråden, også uden for tegningen (kun Chrome)
    new PerformanceObserver((liste) => {
      for (const e of liste.getEntries()) hændelse(`lang opgave ${ms(e.duration)} ms`, e.startTime + e.duration / 2); // (midten: i det billede, den hører til)
    }).observe({ type: 'longtask' });
  } catch { /* browseren kan ikke */ }
}

// --- Tallene ---

function tallene() {
  const sidste = billeder.filter((b) => b.t > nu() - 1000);
  const sum = sidste.reduce((s, b) => s + b.interval, 0);
  const værst = billeder.reduce((m, b) => Math.max(m, b.interval), 0);
  const info = verden.renderer.info;
  const lærred = verden.renderer.domElement;
  const gpuMs = gpuMsGennemsnit();
  return {
    fps: sum ? (sidste.length * 1000) / sum : 0,
    prBillede: sidste.length ? sum / sidste.length : 0,
    værst,
    ryk: total.ryk,
    kald: info.render.calls,
    trekanter: info.render.triangles,
    geometrier: info.memory.geometries,
    teksturer: info.memory.textures,
    programmer: info.programs?.length ?? 0,
    bredde: lærred.width,
    højde: lærred.height,
    pixelRatio: verden.renderer.getPixelRatio(),
    gpu: gpuMs,
    teksturMB: hukommelse.nu / 1e6,
    teksturMBHøjst: hukommelse.højst / 1e6,
    heapMB: performance.memory ? performance.memory.usedJSHeapSize / 1e6 : null,
  };
}

// Den del af billederne (0-1), der tog højst så mange ms
function percentil(p) {
  let n = 0;
  const mål = p * total.billeder;
  for (let i = 0; i <= MAKS_HIST; i++) {
    n += hist[i];
    if (n >= mål) return i;
  }
  return MAKS_HIST;
}

function grafikkort() {
  try {
    const gl = verden.renderer.getContext();
    const e = gl.getExtension('WEBGL_debug_renderer_info');
    return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
  } catch { return 'ukendt'; }
}

// Teksten til "Kopiér"
export function tekst() {
  gørRykFærdige(Infinity);
  const t = tallene();
  const sek = (nu() - total.start) / 1000;
  const linjer = [
    `AtomLab-måler ${new Date().toLocaleString(SPROG)}, skærm ${location.hash || '#menu'}`,
    `Browser: ${navigator.userAgent}`,
    `Grafikkort: ${grafikkort()}`,
    `Skærm ${screen.width}×${screen.height}, vindue ${innerWidth}×${innerHeight}, devicePixelRatio ${devicePixelRatio}, touch (LAV_KVALITET): ${LAV_KVALITET ? 'ja' : 'nej'}`,
    `Lærred ${t.bredde}×${t.højde} (pixelRatio ${t.pixelRatio}${komponistPrøver() ? `, MSAA ${komponistPrøver()}×` : ''}), grafik ${TRIN_NAVN[grafiktrin()]} (valgt: ${TRIN_NAVN[grafikValg()]})${LAV_KVALITET && grafiktrin() === 'tablet' ? `, undertrin ${kvalitetstrin() === 'høj' ? 'Skarp' : 'Basis'}` : ''}`,
    ...(kontakter ? [`${kontakter.navn}: ${kontakter.liste.map((k) => `${k.navn} ${k.til ? 'til' : 'fra'}`).join(', ')}`] : []),
    '',
    `Nu: ${ms(t.fps)} billeder/s, ${ms(t.prBillede)} ms pr. billede, værst (5 s) ${ms(t.værst)} ms${t.gpu != null ? `, grafikkortet ${ms(t.gpu)} ms pr. billede` : ''}, ${loftTekst()}`,
    `Kald ${t.kald}, trekanter ${tal(t.trekanter)} (hele billedet), geometrier ${t.geometrier}, teksturer ${t.teksturer}, shaderprogrammer ${t.programmer}`,
    `Teksturer i grafikkortet (skøn): ${tal(t.teksturMB)} MB nu, højst ${tal(t.teksturMBHøjst)} MB${t.heapMB != null ? `. JavaScript-hukommelse: ${tal(t.heapMB)} MB` : ''}`,
    `Siden start (${tal(sek)} s): ${tal(total.billeder)} billeder, gennemsnit ${ms(total.billeder ? (total.billeder * 1000) / total.tid : 0)} billeder/s, median ${percentil(0.5)} ms, 95 % under ${percentil(0.95)} ms, 99 % under ${percentil(0.99)} ms, ryk over ${RYK} ms: ${total.ryk}`,
    `Kort lagt i grafikkortet: ${total.uploads} (${tal(total.upload)} ms i alt). Shaderprogrammer lavet: ${total.shadere} (${tal(total.shader)} ms i alt)`,
    `De dyreste shadere: ${dyreste(shaderListe, (p) => p.ms, (p) => `${p.navn} ${ms(p.ms)} ms (${ur(p.t)})`)}`,
    `De dyreste kort: ${dyreste(kortListe, (k) => k.dt, (k) => `${k.navn}${k.forhånd ? ' på forhånd' : ''} ${ms(k.dt)} ms (${ur(k.t)})`)}`,
    `Skift af grafikken: ${skift.length ? skift.map((h) => `${ur(h.t)} ${h.tekst}`).join('; ') : '(ingen)'}`,
    '',
    `Ryk (de sidste ${Math.min(ryk.length, MAKS_RYK)}): klokken, længden, tid i opdater og tegn, og hvad der skete lige før`,
  ];
  for (const r of ryk) linjer.push(rykLinje(r));
  if (!ryk.length) linjer.push('(ingen)');
  for (const [navn, fn] of ekstraLinjer) {
    linjer.push('', `${navn}:`);
    try { linjer.push(...fn()); } catch { linjer.push('(kunne ikke læses)'); }
  }
  return linjer.join('\n');
}

// De otte største i en liste
function dyreste(liste, mål, tekst) {
  if (!liste.length) return '(ingen)';
  return [...liste].sort((a, b) => mål(b) - mål(a)).slice(0, 8).map(tekst).join('; ');
}

function rykLinje(r) {
  const hvad = r.årsager.length ? r.årsager.join('; ') : 'ingen kendt årsag (måske grafikkortet eller browseren)';
  return `${ur(r.t)}  ${ms(r.interval)} ms (opdater ${ms(r.opdater)}, tegn ${ms(r.tegn)}): ${hvad}`;
}

// --- Kontakter fra en skærm (til målinger, fx stenene i Stå på Mars) ---
// liste: [{ navn, til, skift(til) }], eller null for at fjerne dem. Står i feltet og i "Kopiér".
let kontakter = null;
let kontaktBoks = null;
const ekstraLinjer = new Map(); // navn → fn (atomlabMålerLinjer)
function sætKontakter(navn, liste) {
  kontakter = liste ? { navn, liste } : null;
  tegnKontakter();
}
function tegnKontakter() {
  if (!kontaktBoks) return;
  kontaktBoks.hidden = !kontakter;
  if (!kontakter) { kontaktBoks.textContent = ''; return; }
  kontaktBoks.innerHTML = `<b>${kontakter.navn}:</b>` + kontakter.liste.map((k, i) => `<button type="button" data-kontakt="${i}" aria-pressed="${k.til}">${k.navn}</button>`).join('');
}

// --- Feltet ---

const HJØRNER = ['nede-v', 'oppe-v', 'oppe-h', 'nede-h'];
const CSS = `
.maaler { position: fixed; z-index: 9999; max-width: min(340px, calc(100vw - 16px)); padding: 6px 8px; border-radius: 8px;
  background: rgba(5, 8, 20, 0.82); border: 1px solid rgba(140, 170, 255, 0.35); color: #dfe7ff;
  font: 11px/1.35 ui-monospace, Menlo, Consolas, monospace; pointer-events: auto; user-select: text; }
.maaler.nede-v { left: 8px; bottom: 8px; } .maaler.oppe-v { left: 8px; top: 8px; }
.maaler.oppe-h { right: 8px; top: 8px; } .maaler.nede-h { right: 8px; bottom: 8px; }
.maaler-top { display: flex; gap: 4px; align-items: center; }
.maaler-top strong { flex: 1; font-size: 12px; }
.maaler button { font: inherit; padding: 1px 6px; border-radius: 5px; border: 1px solid rgba(140, 170, 255, 0.5);
  background: rgba(40, 60, 120, 0.6); color: inherit; cursor: pointer; }
.maaler .maaler-ryk { max-height: 7.5em; overflow-y: auto; margin-top: 3px; color: #ffd28a; }
.maaler.lille .maaler-mere { display: none; }
.maaler-dårlig { color: #ff9a8a; }
.maaler-kontakter { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 4px; }
.maaler-kontakter b { width: 100%; font-weight: normal; color: #9fb4ff; }
.maaler .maaler-kontakter button[aria-pressed="false"] { background: transparent; color: #8a93b0; }
`;

function lavFelt() {
  const stil = document.createElement('style');
  stil.textContent = CSS;
  document.head.appendChild(stil);
  const felt = document.createElement('div');
  felt.className = 'maaler nede-v';
  felt.setAttribute('aria-label', 'Måler for billeder i sekundet');
  felt.innerHTML = `<div class="maaler-top"><strong class="maaler-fps">… billeder/s</strong>
      <button type="button" class="maaler-kopier">Kopiér</button>
      <button type="button" class="maaler-flyt" title="Flyt til et andet hjørne" aria-label="Flyt måleren">⇲</button>
      <button type="button" class="maaler-fold" title="Fold sammen" aria-label="Fold måleren sammen">–</button></div>
    <div class="maaler-mere"><div class="maaler-tal"></div><div class="maaler-kontakter" hidden></div><div class="maaler-ryk"></div>
      <button type="button" class="maaler-nulstil">Nulstil</button></div>`;
  document.body.appendChild(felt);
  const $ = (s) => felt.querySelector(s);
  kontaktBoks = $('.maaler-kontakter');
  kontaktBoks.addEventListener('click', (e) => {
    const b = e.target.closest('[data-kontakt]');
    const k = kontakter?.liste[Number(b?.dataset.kontakt)];
    if (!k) return;
    k.til = !k.til;
    k.skift(k.til);
    hændelse(`${kontakter.navn}: ${k.navn} ${k.til ? 'til' : 'fra'}`);
    tegnKontakter();
  });
  tegnKontakter();
  let hjørne = 0;
  $('.maaler-flyt').addEventListener('click', () => {
    felt.classList.remove(HJØRNER[hjørne]);
    hjørne = (hjørne + 1) % HJØRNER.length;
    felt.classList.add(HJØRNER[hjørne]);
  });
  $('.maaler-fold').addEventListener('click', () => {
    const lille = felt.classList.toggle('lille');
    $('.maaler-fold').textContent = lille ? '+' : '–';
  });
  $('.maaler-nulstil').addEventListener('click', () => {
    ryk.length = 0;
    shaderListe.length = 0;
    kortListe.length = 0;
    hist.fill(0);
    hukommelse.højst = hukommelse.nu;
    Object.assign(total, { billeder: 0, tid: 0, ryk: 0, upload: 0, uploads: 0, shader: 0, shadere: 0, start: nu() });
  });
  $('.maaler-kopier').addEventListener('click', () => kopiér($('.maaler-kopier')));
  // Feltet må ikke dreje kameraet eller lukke noget, når man trykker i det
  for (const h of ['pointerdown', 'wheel', 'touchstart']) felt.addEventListener(h, (e) => e.stopPropagation(), { passive: true });

  const vis = () => {
    const t = tallene();
    $('.maaler-fps').textContent = `${ms(t.fps)} billeder/s`;
    $('.maaler-fps').classList.toggle('maaler-dårlig', t.fps > 0 && t.fps < 45);
    $('.maaler-tal').innerHTML =
      `${ms(t.prBillede)} ms pr. billede · værst (5 s) <span class="${t.værst >= RYK ? 'maaler-dårlig' : ''}">${ms(t.værst)} ms</span><br>` +
      `Ryk over ${RYK} ms: ${t.ryk}${t.gpu != null ? ` · grafikkort ${ms(t.gpu)} ms` : ''}<br>` +
      `Kald ${t.kald} · trekanter ${tal(t.trekanter)}<br>` +
      `Geometrier ${t.geometrier} · teksturer ${t.teksturer} · shadere ${t.programmer}<br>` +
      `Teksturer i grafikkortet ca. ${tal(t.teksturMB)} MB (højst ${tal(t.teksturMBHøjst)})<br>` +
      `Lærred ${t.bredde}×${t.højde} · pixelRatio ${t.pixelRatio}${komponistPrøver() ? ` · MSAA ${komponistPrøver()}×` : ''} · grafik ${TRIN_NAVN[grafiktrin()]}${LAV_KVALITET && grafiktrin() === 'tablet' ? ` (${kvalitetstrin() === 'høj' ? 'Skarp' : 'Basis'})` : ''}<br>` +
      loftTekst().replace(/^s/, 'S');
    const kasse = $('.maaler-ryk');
    kasse.textContent = '';
    for (const r of ryk.slice(-8).reverse()) {
      const linje = document.createElement('div');
      linje.textContent = `${ur(r.t)} ${ms(r.interval)} ms: ${r.årsager.join('; ') || 'ukendt årsag'}`; // (kort, alt står i "Kopiér")
      kasse.appendChild(linje);
    }
  };
  vis();
  setInterval(vis, 500);
}

async function kopiér(knap) {
  const t = tekst();
  let ok = false;
  try {
    await navigator.clipboard.writeText(t);
    ok = true;
  } catch {
    // Uden adgang til udklipsholderen: marker teksten i et felt, så den kan kopieres med hånden
    const felt = document.createElement('textarea');
    felt.value = t;
    Object.assign(felt.style, { position: 'fixed', left: '8px', top: '8px', width: 'calc(100vw - 16px)', height: '50vh', zIndex: 10000 });
    document.body.appendChild(felt);
    felt.select();
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    if (ok) felt.remove();
    else felt.addEventListener('blur', () => felt.remove());
  }
  knap.textContent = ok ? 'Kopieret ✓' : 'Kopiér selv';
  setTimeout(() => { knap.textContent = 'Kopiér'; }, 2000);
}

// Til tests (?test&maal)
export const testAdgang = () => ({ tekst, tallene, antalRyk: () => ryk.length, hændelse, kontakter: () => kontakter?.liste.map(({ navn, til }) => ({ navn, til })) ?? null });
