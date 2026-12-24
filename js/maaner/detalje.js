// Jorden tæt på (spor Måner, 11. december 2026, docs/prompt-grafik-hoej.md session 2): detaljerne i de første 0-50 m i
// "Stå på månerne". Landskabets lag er 2 m pr. punkt i højderne og 2-4 m i billederne, så tæt på blev jorden blød (Europa
// lignede sand). Her lægges en flise med højder, hældning og krogenes skygge (billeder/solsystem/lav_detalje.py, lavet
// med støj) oven på i to størrelser, drejet i forhold til hinanden, så den ikke ses gentaget:
//   - hældningen giver lyset på det små (normalkort), højden giver skygger i det små i lavt sollys (strålen mod Solen
//     følges et par skridt hen over flisen), og krogene (AO) gør revner og fordybninger mørkere i skyggen.
//   - Høj løfter også nettet tæt på kameraet med flisens højder (forskydning), så kanten af isen er ujævn, når man ser
//     hen over den.
// Grafiktrinnet (efterTrin, læst når shaderen bygges): Tablet én størrelse, ingen skygger i det små, ingen anisotropi og
// flisen i 512 (det gamle, tegnede i shaderen er slået fra, så det ikke bliver tungere), Normal to størrelser, 2 skridt
// mod Solen og anisotropi 2, Høj to størrelser, 8 + 4 skridt, anisotropi 8 og forskydningen (målingerne i
// docs/maalinger/grafiktrin-2026-12.md, måling 5).
// Det er tegnet af os, ikke målt: Ingen rumsonde har set Europa eller Enceladus tættere på end nogle meter pr. punkt.
// Titans småsten er tegnet efter Huygens' billede (det står i "Ærligt talt").

import { TEST_HURTIG } from '../scene3d.js';
import { efterTrin } from '../grafiktrin.js';

// Hænger sammen med lav_detalje.py: hældningen gemmes fra -HÆLDNING til HÆLDNING, og højden (B) går fra 0 til høj m på
// en flise på 1 m. s: flisens to størrelser (m), drejet a grader. middel: flisens middelhøjde (B), målt i billedet (ét
// opslag mindre pr. pixel end det groveste niveau). Forholdet mellem størrelserne er ikke et helt tal,
// så de ikke går i takt.
export const HÆLDNING = 2.0;
// s3, a3 (kun Høj, Høj som ægte Høj PR 2, 14. december 2026): størrelsen (m) og drejningen af den kantede støj, der giver
// bakkerne 30-1.000 m væk rygge og render (se D_TRE nedenfor). Titan har ingen (disen skjuler det, der er langt væk).
export const DETALJE = {
  europa: { høj: 0.10, s: [1.7, 6.1], a: [23, 131], s3: 21.7, a3: 67, middel: 0.4628 },
  enceladus: { høj: 0.04, s: [1.9, 6.7], a: [17, 109], s3: 23.9, a3: 53, middel: 0.4322 },
  titan: { høj: 0.06, s: [1.3, 4.6], a: [31, 143], middel: 0.254 },
  // Stå på Mars ved Jezero (24. december 2026, js/solsystem/landskab.js): sand i lave bølger og kantet grus. Ingen støj langt
  // ude (dér har landskabet sit eget foto). mappe: flisen ligger hos Mars' andre lag.
  jezero: { høj: 0.05, s: [1.7, 5.6], a: [19, 127], middel: 0.3551, mappe: 'landskab' },
  // Gale (24. december 2026): lys sandsten i tynde lag med trin, revner, skarpe brudstykker og sand i det lave
  gale: { høj: 0.05, s: [1.7, 5.6], a: [19, 127], middel: 0.2983, mappe: 'landskab' },
};

// Det, grafiktrinnet giver: antal størrelser, skridt mod Solen i den lille og den store, forskydning, flisens punkter og
// anisotropien (flisens egen: opslagene med anisotropi koster mest, Tablet ingen). langt (kun Høj, PR 2 i
// docs/plan-hoej-2.md): den store udgave ud til ca. 260 m i stedet for 70 m og en kantet støj (s3) ud til ca. 1 km, så
// bakkerne lidt væk også har detaljer (jeres fund, måling 7). Høj har anisotropi 16 (før 8; RTX 4060: 4,0 af 10 ms efter
// PR 1, måling 12).
// langt 'stoej' (Normal, 22. december 2026, jeres go: "prøv det på Normal"): kun støjen, ikke flisen længere ud. Flisen til
// 140 m ændrede højst 1 % af billedet (på flad jord er en skærmpixel for lang til dens mønster allerede efter 20-30 m),
// støjen 5-8 % på Europas bakker, og den slår ikke op i nogen tekstur. uLangt (0 eller 1) er kontakten i måleren.
export const DETALJE_FOR = {
  tablet: { skalaer: 1, skridt: [0, 0], flyt: false, str: 512, aniso: 1, langt: false },
  normal: { skalaer: 2, skridt: [2, 0], flyt: false, str: 1024, aniso: 2, langt: 'stoej' },
  hoej: { skalaer: 2, skridt: [8, 4], flyt: true, str: 1024, aniso: 16, langt: true },
};
export const DETALJE_TRIN = () => (TEST_HURTIG
  ? { skalaer: 2, skridt: [4, 0], flyt: false, str: 'lille', aniso: 1 }
  : efterTrin(DETALJE_FOR.tablet, DETALJE_FOR.normal, DETALJE_FOR.hoej));
// Kun støjen langt ude (Normal), på en måne, der har den (ikke Titan)
export const kunStoej = (måne, trin = DETALJE_TRIN()) => trin.langt === 'stoej' && Boolean(DETALJE[måne].s3);

// Titan: ingen skygger i det små (lyset kommer fra hele den disede himmel, L4)
export const detaljeTrin = (måne) => { const t = DETALJE_TRIN(); return måne === 'titan' ? { ...t, skridt: [0, 0] } : t; };

export const detaljeFil = (måne, trin = DETALJE_TRIN()) => `${DETALJE[måne].mappe ?? 'maaner-landskab'}/${måne}-detalje${trin.str === 1024 ? '' : `-${trin.str}`}.png`;

const tal = (x) => x.toFixed(5);
const drej = (a) => { const r = (a * Math.PI) / 180; return `mat2(${tal(Math.cos(r))}, ${tal(Math.sin(r))}, ${tal(-Math.sin(r))}, ${tal(Math.cos(r))})`; };

// Fælles for nettets vertex-shader og overfladens fragment-shader: konstanterne og flisens uniforms
export function detaljeHoved(måne, trin = DETALJE_TRIN()) {
  const D = DETALJE[måne];
  return /* glsl */ `
  #define DETALJE
  ${trin.skalaer > 1 ? '#define D_TO' : ''}
  ${trin.flyt ? '#define D_FLYT' : ''}
  ${trin.langt && D.s3 ? `#define D_TRE
  const float D_S3 = ${D.s3.toFixed(3)};
  const mat2 D_M3 = ${drej(D.a3)};` : ''}${kunStoej(måne, trin) ? `
  uniform float uLangt;         // 1: støjen langt ude (0 kun til målinger)` : ''}
  uniform sampler2D tDetalje;   // flisen: hældning (rg), højde (b) og krogene (a)
  uniform float uDetalje;       // 0, til flisen er hentet, så 1
  const float D_HAELD = ${HÆLDNING.toFixed(2)};
  const float D_HOEJ = ${D.høj.toFixed(4)};
  const vec2 D_S = vec2(${D.s[0].toFixed(3)}, ${D.s[1].toFixed(3)});
  const mat2 D_M1 = ${drej(D.a[0])};
  const mat2 D_M2 = ${drej(D.a[1])};
  const float D_MIDDEL = ${D.middel.toFixed(4)};`;
}

// Til nettets vertex-shader (som 'ekstra' i netVertex): Høj løfter nettet tæt på kameraet (op til ca. 25 m) med flisens
// højder, om dens middel (det groveste niveau), kun hvor nettets punkter ligger tæt nok til at vise den (s: m mellem
// punkterne). Skal stå efter "vRel = p".
export const DETALJE_VERTEX_HOVED = /* glsl */ `
  #ifdef D_FLYT
  uniform vec3 uKam;            // kameraet (m fra stedet: øst, op, syd), fra landskab-kerne.js
  #endif`;
export const DETALJE_VERTEX = /* glsl */ `
  #ifdef D_FLYT
  {
    float rk = length(p - uKam);
    float wv = (1.0 - smoothstep(12.0, 25.0, rk)) * (1.0 - smoothstep(0.004, 0.012, s / D_S.x)) * uDetalje;
    if (wv > 0.0) {
      vec2 q1 = D_M1 * en / D_S.x;
      float l1 = max(0.0, log2(max(s, 1e-3) * 1024.0 / D_S.x));
      float b = (textureLod(tDetalje, q1, l1).b - D_MIDDEL) * D_S.x;
      #ifdef D_TO
      vec2 q2 = D_M2 * en / D_S.y;
      float l2 = max(0.0, log2(max(s, 1e-3) * 1024.0 / D_S.y));
      b += (textureLod(tDetalje, q2, l2).b - D_MIDDEL) * D_S.y * 0.5;
      #endif
      p.y += b * D_HOEJ * wv;
      vRel = p;
    }
  }
  #endif`;

// Til overfladens fragment-shader: detaljer(en, fod, afst, sol, w) fylder dG (hældningen i verden: dh/døst, dh/dnord),
// dAO (krogene, 1 = åben), dB (højden over flisens middel, -1 til 1, til farven: toppene er lysere), dSk (skygger i det
// små, 1 = i sol) og dW (hvor meget af detaljen der ses). fod: m pr. skærmpixel, afst: m fra kameraet, sol: retningen
// mod Solen (øst, op, syd), w: en ekstra vægt (fx 0 ude ved kloden). Kaldes uden for if-sætninger (dFdx).
export function detaljeFragment(trin = DETALJE_TRIN()) {
  const [n1, n2] = trin.skridt;
  const kunS = trin.langt === 'stoej'; // (Normal: støjen uden den store flise længere ud)
  const STR = trin.str === 'lille' ? 256 : trin.str;
  // lod (Mars): et opslag med et fast niveau i stedet for textureGrad, som var det dyreste i jordens shader (testbrowseren:
  // 8 % af billedet på Tablet, 20-25 % på Normal). Niveauet er en halv finere end den længste side af pixlen, så jorden
  // ikke bliver sløret, når man ser hen over den.
  const opslag = (n) => (trin.lod
    ? `textureLod(tDetalje, q${n}, max(0.0, log2(max(0.7 * max(length(gx${n}), length(gy${n})), min(length(gx${n}), length(gy${n}))) * ${STR}.0)))`
    : `textureGrad(tDetalje, q${n}, gx${n}, gy${n})`);
  // Skridtene mod Solen i flisens enheder (en flise = 1), ganget op (de små skygger er korte, de lange få)
  const skridt = (n, t0, q) => {
    if (!n) return '';
    const linjer = [];
    for (let i = 0, t = t0; i < n; i++, t *= q) linjer.push(`t = ${tal(t)}; o = max(o, ((textureLod(tDetalje, q + r * t, l).b - b0) * D_HOEJ - t * tanS) / (t * 0.4 + 0.0015));`);
    return linjer.join('\n        ');
  };
  return /* glsl */ `
  vec2 dG;
  float dAO, dB, dSk, dW;
  // (skridtene slår op med et fast niveau efter pixlens størrelse, uden anisotropi: med textureGrad og anisotropi 8 var
  // de det dyreste i hele landskabet, målt 11. december 2026)
  float dSkygge(vec2 q, vec2 gx, vec2 gy, vec2 r, float tanS, float b0, int lag) {
    float o = 0.0, t;
    float l = max(0.0, log2(max(length(gx), length(gy)) * ${STR}.0));
    if (lag == 0) {
      ${skridt(n1, 0.0025, 1.55) || ''}
    } else {
      ${skridt(n2, 0.012, 1.8) || ''}
    }
    return 1.0 - smoothstep(0.0, 1.0, o);
  }
  #ifdef D_TRE
  // Værdistøj med hældning (x: 0-1, yz: hældningen pr. celle)
  float dHash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  vec3 dStoej(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0), du = 30.0 * f * f * (f * (f - 2.0) + 1.0);
    float a = dHash(i), b = dHash(i + vec2(1.0, 0.0)), c = dHash(i + vec2(0.0, 1.0)), d = dHash(i + vec2(1.0, 1.0));
    float k1 = b - a, k2 = c - a, k3 = a - b - c + d;
    return vec3(a + k1 * u.x + k2 * u.y + k3 * u.x * u.y, du * vec2(k1 + k3 * u.y, k2 + k3 * u.x));
  }
  #endif
  void detaljer(vec2 en, float fod, float afst, vec3 sol, float w) {
    vec2 q1 = D_M1 * en / D_S.x;
    vec2 gx1 = dFdx(q1), gy1 = dFdy(q1);
    // (synlig, til flisens fineste former er under ca. en skærmpixel, og ud til ca. 60 m)
    float afstand = 1.0 - smoothstep(35.0, 70.0, afst);
    float w1 = (1.0 - smoothstep(0.025, 0.09, fod / D_S.x)) * afstand * w * uDetalje;
    dG = vec2(0.0); dAO = 1.0; dB = 0.0; dSk = 1.0; dW = w1;
    vec2 solV = vec2(sol.x, -sol.z);
    float tanS = sol.y / max(length(solV), 1e-3);
    if (w1 > 0.0) {
      vec4 d1 = ${opslag(1)};
      dG = ((d1.rg - 0.5) * 2.0 * D_HAELD * D_M1) * w1; // (rækkevektor gange matricen: flisens hældning drejet tilbage)
      dAO = mix(1.0, d1.a, w1);
      dB = (d1.b - D_MIDDEL) * 2.0 * w1;
      ${n1 ? `if (sol.y > 0.0) dSk = mix(1.0, dSkygge(q1, gx1, gy1, normalize(D_M1 * solV + 1e-6), tanS, d1.b, 0), w1);` : ''}
    }
    #ifdef D_TO
    vec2 q2 = D_M2 * en / D_S.y;
    vec2 gx2 = dFdx(q2), gy2 = dFdy(q2);
    ${kunS ? 'float afstand2 = afstand;' : `#ifdef D_TRE
    float afstand2 = 1.0 - smoothstep(140.0, 260.0, afst); // (Høj: den store ud til ca. 260 m)
    #else
    float afstand2 = afstand;
    #endif`}
    float w2 = (1.0 - smoothstep(0.025, 0.09, fod / D_S.y)) * afstand2 * w * uDetalje;
    // (de to størrelser fylder skiftevis mest i bløde pletter på ca. 15-30 m, så mønstret ikke går igen)
    float skift = 0.5 + 0.5 * sin(en.x * 0.21 + 1.3 * sin(en.y * 0.13) + 0.7 * sin(en.y * 0.31 - en.x * 0.07));
    w2 *= 0.5 + 0.5 * skift;
    if (w2 > 0.0) {
      vec4 d2 = ${opslag(2)};
      dG += ((d2.rg - 0.5) * 2.0 * D_HAELD * D_M2) * w2 * 0.5;
      dAO *= mix(1.0, d2.a, w2 * 0.35);
      dB += (d2.b - D_MIDDEL) * 2.0 * w2 * 0.6;
      dW = max(dW, w2);
      ${n2 ? `if (sol.y > 0.0) dSk *= mix(1.0, dSkygge(q2, gx2, gy2, normalize(D_M2 * solV + 1e-6), tanS, d2.b, 1), w2);` : ''}
    }
    #endif
    #ifdef D_TRE
    // Høj: bakkerne 30-1.000 m væk (jeres fund, måling 7). Flisen hjælper ikke derude: Dens mønster er fint, og det grove
    // mipmap-niveau, der bruges langt væk, er næsten fladt. I stedet en kantet støj (rygge og render som isens revner)
    // i tre størrelser (24, 9 og 3,5 m bølger, 1,2, 0,4 og 0,15 m høje), hver tonet ud, når den bliver under et par
    // skærmpixel (fod). Kun lyset (hældningen) og krogene, toner ind fra 20-60 m (tæt på er det flisen). Tegnet af os.
    float w3 = smoothstep(20.0, 60.0, afst) * (1.0 - smoothstep(600.0, 1000.0, afst)) * w * uDetalje${kunS ? ' * uLangt' : ''};
    if (w3 > 0.0) {
      vec2 g3 = vec2(0.0);
      float r3 = 0.0, sum3 = 0.0;
      vec2 p3 = D_M3 * en;
      for (int k = 0; k < 3; k++) {
        float lam = k == 0 ? D_S3 * 1.1 : k == 1 ? D_S3 * 0.41 : D_S3 * 0.16;
        float amp = lam * 0.05;
        float vk = (1.0 - smoothstep(lam / 8.0, lam / 3.0, fod));${kunS ? `
        if (vk <= 0.0) { p3 = mat2(0.8, 0.6, -0.6, 0.8) * p3; continue; } // (for fin til at ses: spar støjen)` : ''}
        vec3 v = dStoej(p3 / lam + float(k) * 17.3);
        float sg = sign(v.x - 0.5);
        g3 += -2.0 * sg * v.yz / lam * amp * vk;
        r3 += (1.0 - abs(2.0 * v.x - 1.0)) * vk;
        sum3 += vk;
        p3 = mat2(0.8, 0.6, -0.6, 0.8) * p3;
      }
      dG += (g3 * D_M3) * w3 * 3.5;
      if (sum3 > 0.0) dAO *= mix(1.0, 0.55 + 0.45 * smoothstep(0.2, 0.9, r3 / sum3), w3 * 0.8);
    }
    #endif
  }`;
}
