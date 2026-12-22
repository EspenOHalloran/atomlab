// En klippeplanet med rigtige højder (først Mars). Kuglen er et fint net, der løftes efter højdekortet i
// vertex-shaderen, så bjergene rager op over horisonten, og kløfter og kratere ligger lavere. Lyset regnes med
// bjergenes skrå sider (ud fra det samme højdekort), så de kaster lys og skygge, når Solen står lavt.
//
// Kortene ligger som Jordens: længdegrad 0° i midten (retningen +x i kuglen), øst til højre (mod −z) og nord opad (+y).
// Højdekortet har 16 bit i rød og grøn (se billeder/solsystem/lav_mars.py).
// Radier og højder regnes i kuglens egne enheder (1 = radius ved ækvator), så det virker, når systemet er skaleret.
//
// Højderne ligger også i en tabel i JS (den højeste værdi i hvert felt), så kameraet kan holdes over bjergene
// (overflade) og et sted kan findes på kuglen (sted).
//
// Over et sted kan der ligge et lokalt net med sit eget, skarpere højdekort og farvekort (lokalt, Mars M7a), og inden
// for det et detaljekort med endnu skarpere højder (detalje), der hentes, når man skal helt tæt på.

import * as THREE from 'three';
import { SKY_GLSL } from './skyer.js';
import { lavKlippeskygge } from './klippeskygge.js';

// Det, kuglen og de lokale net har til fælles: højden fra et kort og hældningen af bjergenes sider
const HOEJDE_GLSL = /* glsl */ `
  uniform float hMin;      // laveste højde i kortet (i radier)
  uniform float hSpan;     // fra laveste til højeste (i radier)
  uniform float overdriv;  // 1 = rigtige højder
  uniform float flad;      // polradius / radius ved ækvator
  const float OMGANG = 6.2831853;
  float hoejdeAf(sampler2D t, vec2 uv) {
    vec2 v = texture2D(t, uv).rg;
    return v.x * (65280.0 / 65535.0) + v.y * (255.0 / 65535.0);
  }
  #ifdef DETALJE
  // Detaljekortet (et skarpere højdekort i en del af det lokale net). lod: niveauet i kortets mipmaps, så nettets
  // punkter får middelhøjden omkring sig og ikke tilfældige toppe og bunde fra det skarpe kort.
  uniform sampler2D detaljeHoejde;
  uniform float harDetalje;
  uniform vec4 detaljeBoks;  // detaljekortets grænser i stedets uv
  uniform vec2 detaljeKant;  // overgangen i detaljekortets uv
  float hoejdeLod(sampler2D t, vec2 uv, float lod) {
    vec2 v = textureLod(t, uv, lod).rg;
    return v.x * (65280.0 / 65535.0) + v.y * (255.0 / 65535.0);
  }
  // Hvor meget detaljekortet bruges (0 udenfor, 1 inde bag overgangen), og stedet i detaljekortet (d)
  float detaljeVaegt(vec2 lok, out vec2 d) {
    d = (lok - detaljeBoks.xy) / (detaljeBoks.zw - detaljeBoks.xy);
    vec2 e = min(d, 1.0 - d) / detaljeKant;
    return harDetalje > 0.5 ? smoothstep(0.0, 1.0, clamp(min(e.x, e.y), 0.0, 1.0)) : 0.0;
  }
  #endif
  // Bjergenes skrå sider: hvor meget højden ændrer sig pr. strækning mod øst og nord (begge i radier). tx er en pixel i
  // kortet, og spaend er, hvor mange radianer hele kortet dækker mod øst og nord.
  vec2 haeldning(sampler2D t, vec2 uv, vec2 tx, vec2 spaend, float cosB) {
    float dO = hoejdeAf(t, uv + vec2(tx.x, 0.0)) - hoejdeAf(t, uv - vec2(tx.x, 0.0));
    float dN = hoejdeAf(t, uv + vec2(0.0, tx.y)) - hoejdeAf(t, uv - vec2(0.0, tx.y));
    float s = hSpan * overdriv;
    return vec2(dO * s / (2.0 * tx.x * spaend.x * max(cosB, 0.02)), dN * s / (2.0 * tx.y * spaend.y));
  }`;

const VERTEX = /* glsl */ `
  uniform sampler2D hoejde;
  uniform float harHoejde;
  ${HOEJDE_GLSL}
  varying vec2 vUv;
  varying vec3 vObjN;
  varying vec3 vVerden;
  varying float vTynd;
  uniform float luftH;
  void main() {
    vUv = uv;
    vec3 n = normalize(position);
    vObjN = n;
    float h = harHoejde > 0.5 ? hMin + hSpan * hoejdeAf(hoejde, uv) : 0.0;
    vTynd = exp(-max(h, 0.0) / luftH);
    vec3 p = n * vec3(1.0, flad, 1.0) + n * h * overdriv;
    vec4 v = modelMatrix * vec4(p, 1.0);
    vVerden = v.xyz;
    gl_Position = projectionMatrix * viewMatrix * v;
  }`;

// Et lokalt net over et sted (fx Olympus Mons): et gitter i bredde og længde med sit eget, skarpere højdekort.
// Ved kanten glider det over i kuglens net, så de mødes uden sprækker: Inderst bruges det lokale kort, og helt ude ved
// kanten ligger nettet præcis på kuglens trekanter (regnet som i THREE.SphereGeometry, med de samme punkter og højder).
// Kanten har et skørt, der hænger lidt ned, så små huller mellem de to net ikke kan ses.
const VERTEX_LOKAL = /* glsl */ `
  uniform sampler2D hoejde;
  uniform float harHoejde;
  uniform sampler2D lokalHoejde;
  uniform vec4 boks;         // stedets grænser i kuglens uv (u0, v0, u1, v1)
  uniform vec2 kant;         // overgangens bredde i stedets uv
  uniform vec2 netKugle;     // kuglens net: felter omkring og fra pol til pol
  uniform float skoertDybde; // hvor langt skørtet hænger ned (i radier)
  #ifdef DETALJE
  uniform float detaljeLod;
  #endif
  #ifdef POLNET
  // Polarnettet (Mars M7b-pol): kortet er set lige ovenfra polen (stereografisk, P = (x, −z) / (1 + y)), og kanten
  // er en cirkel med radius polR i planet. polKant: overgangen til kuglen (i planet)
  uniform float polR;
  uniform float polKant;
  #endif
  attribute float skoert;
  attribute vec3 kugle;      // punktet på kuglens trekant her uden bjerge (regnet i JS: sin og cos i shaderen er for unøjagtige)
  ${HOEJDE_GLSL}
  varying vec2 vUv;
  varying vec2 vLok;
  varying float vVaegt;
  varying vec3 vObjN;
  varying vec3 vVerden;
  varying float vTynd;
  uniform float luftH;
  // Højden i et punkt i kuglens net (søjle og række fra nordpolen)
  float kugleHoejde(vec2 i) {
    return hMin + hSpan * hoejdeAf(hoejde, vec2(i.x / netKugle.x, 1.0 - i.y / netKugle.y));
  }
  void main() {
    vUv = uv;
    vec3 n = normalize(position);
    #ifdef POLNET
    #ifdef POLSYD
    vec2 P = vec2(n.x, -n.z) / (1.0 - n.y);
    #else
    vec2 P = vec2(n.x, -n.z) / (1.0 + n.y);
    #endif
    vLok = P / (2.0 * polR) + 0.5;
    float w = smoothstep(0.0, 1.0, clamp((polR - length(P)) / polKant, 0.0, 1.0));
    #else
    vLok = (uv - boks.xy) / (boks.zw - boks.xy);
    vec2 e = min(vLok, 1.0 - vLok) / kant;
    float w = smoothstep(0.0, 1.0, clamp(min(e.x, e.y), 0.0, 1.0));
    #endif
    vVaegt = w;
    vObjN = n;
    #ifdef DETALJE
    // Inde i detaljekortet læses kun det (det sparer tid), og i overgangen begge
    vec2 d;
    float wd = detaljeVaegt(vLok, d);
    float h = wd < 1.0 ? hMin + hSpan * hoejdeAf(lokalHoejde, vLok) : 0.0;
    if (wd > 0.0) h = mix(h, hMin + hSpan * hoejdeLod(detaljeHoejde, d, detaljeLod), wd);
    #else
    float h = hMin + hSpan * hoejdeAf(lokalHoejde, vLok);
    #endif
    vec3 p = n * vec3(1.0, flad, 1.0) + n * h * overdriv;
    float hL = h; // til støvet i luften
    if (w < 1.0) {
      // Kuglens overflade her: den trekant i kuglens net, punktet ligger i (diagonalen går fra nordvest til sydøst).
      // Højderne i trekantens hjørner lægges langs n (i stedet for hjørnernes egne retninger, det flytter punktet højst
      // nogle få meter til siden).
      vec2 g = vec2(uv.x * netKugle.x, (1.0 - uv.y) * netKugle.y);
      vec2 i0 = floor(g);
      vec2 f = g - i0;
      float hb = kugleHoejde(i0), hd = kugleHoejde(i0 + 1.0);
      float hK = f.x >= f.y
        ? hb * (1.0 - f.x) + kugleHoejde(i0 + vec2(1.0, 0.0)) * (f.x - f.y) + hd * f.y
        : hb * (1.0 - f.y) + kugleHoejde(i0 + vec2(0.0, 1.0)) * (f.y - f.x) + hd * f.x;
      if (harHoejde < 0.5) hK = 0.0;
      p = mix(kugle + n * hK * overdriv, p, w);
      hL = mix(hK, h, w);
    }
    vTynd = exp(-max(hL, 0.0) / luftH);
    p -= n * skoert * skoertDybde;
    vec4 v = modelMatrix * vec4(p, 1.0);
    vVerden = v.xyz;
    gl_Position = projectionMatrix * viewMatrix * v;
  }`;

// Kortets farve. Med TONE (Venus) er kortet gråtoner med én kanal (radaren), og gråtonen ganges med en farve.
const KORT_GLSL = /* glsl */ `
  #ifdef TONE
  uniform vec3 uTone;
  vec3 kortFarve(sampler2D t, vec2 uv) { return texture2D(t, uv).r * uTone; }
  #else
  vec3 kortFarve(sampler2D t, vec2 uv) { return texture2D(t, uv).rgb; }
  #endif
  #ifdef PLETTER
  // Lyse pletter (Ceres): et lille kort (0-1) over en del af kloden (pletBoks i kuglens uv) goer jorden lysere
  uniform sampler2D pletter;
  uniform vec4 pletBoks;
  uniform float pletLys;     // saa meget lysere (0 = som kortet)
  vec3 medPletter(vec3 c, vec2 uv) { return c * (1.0 + pletLys * texture2D(pletter, (uv - pletBoks.xy) / (pletBoks.zw - pletBoks.xy)).r); }
  #endif`;

// Gløden fra jorden (Venus, V3): Plancks lov ved én bølgelængde i forhold til middelhøjden (Wiens tilnærmelse, som
// afviger under en milliontedel, når exp(c2 / λT) er så stor). Temperaturen falder med højden (gloedT: T0, fald pr. km,
// nul i km og c2 / λ). Højden er den rigtige (uden overdriv). Ses kun på natsiden (om dagen drukner den i sollyset).
const GLOED_GLSL = /* glsl */ `
  #ifdef GLOED
  uniform float gloedStyrke;
  uniform vec3 gloedFarve;
  uniform vec4 gloedT;
  uniform float radiusKm;
  vec3 gloed(float h, vec3 n0) {
    float T = gloedT.x - gloedT.y * (h * radiusKm - gloedT.z);
    float L = exp(gloedT.w * (1.0 / gloedT.x - 1.0 / T));
    float nat = 1.0 - smoothstep(-0.12, 0.08, dot(normalize(rot * n0), uSol));
    return gloedFarve * min(L, 4.0) * gloedStyrke * nat;
  }
  #endif`;

// Polkortene (Merkur, MP1): Ved polerne ligger kortets pixler meget tættere mod øst end mod nord, så grafikkortet slører
// dem, og der kommer stråler ud fra polen. Over ca. 72° bruges i stedet et kort for hver pol set lige ovenfra
// (stereografisk: P = (x, −z) / (1 + |y|) i kuglens retninger, kortets kant ved polGr.x), og højderne dér giver
// bjergenes skrå sider. Det glider over i det almindelige kort mellem sin(bredde) = polGr.y og polGr.z.
const POL_GLSL = /* glsl */ `
  #ifdef POL
  uniform sampler2D polKortN;
  uniform sampler2D polKortS;
  uniform sampler2D polHoejdeN;
  uniform sampler2D polHoejdeS;
  uniform vec4 harPol;    // kortet mod nord, mod syd, højderne mod nord, mod syd (0 eller 1)
  uniform vec3 polGr;     // kortets kant i planet (RMAX), og hvor polkortet starter og er helt over (sinus til bredden)
  uniform float polTexel; // en pixel i polhøjderne (i planet)
  #ifdef POLIS
  // Radarens is ved nordpolen (Merkur, MP2): et kort i samme projektion som polkortet, der lægges oven på lyset som
  // en farve, der lyser af sig selv (isen ligger i evig skygge, så den ville ellers være sort, som på NASA's billeder).
  uniform sampler2D polIs;
  uniform float polIsStyrke;
  uniform vec3 polIsFarve;
  vec3 polIsen(vec3 n0, vec3 ud) {
    if (polIsStyrke < 0.001 || n0.y < 0.9) return ud; // kortet går ned til 70° (sin = 0,94)
    vec2 uv = vec2(n0.x, -n0.z) / (1.0 + n0.y) / (2.0 * polGr.x) + 0.5;
    float m = texture2D(polIs, uv).r * polIsStyrke;
    return mix(ud, polIsFarve, m);
  }
  #endif
  vec2 polGrad(sampler2D t, vec2 uv) {
    float d = polTexel / (2.0 * polGr.x);
    return vec2(hoejdeAf(t, uv + vec2(d, 0.0)) - hoejdeAf(t, uv - vec2(d, 0.0)),
                hoejdeAf(t, uv + vec2(0.0, d)) - hoejdeAf(t, uv - vec2(0.0, d)));
  }
  // g: bjergenes skrå sider mod øst og nord, c: farven (begge glider over i polkortets)
  void polBland(vec3 n0, inout vec2 g, inout vec3 c) {
    float y = abs(n0.y);
    float w = smoothstep(polGr.y, polGr.z, y);
    if (w <= 0.0) return;
    bool nord = n0.y > 0.0;
    vec2 P = vec2(n0.x, -n0.z) / (1.0 + y);
    vec2 uv = P / (2.0 * polGr.x) + 0.5;
    if (nord ? harPol.x > 0.5 : harPol.y > 0.5) {
      vec3 cp = nord ? kortFarve(polKortN, uv) : kortFarve(polKortS, uv);
      c = mix(c, mix(farve, cp, harKort), w);
    }
    if (nord ? harPol.z > 0.5 : harPol.w > 0.5) {
      vec2 d = nord ? polGrad(polHoejdeN, uv) : polGrad(polHoejdeS, uv);
      // Fra kortets pixler til radier på kuglen: stereografisk er dP = (1 + r²) / 2 · ds
      float r2 = dot(P, P);
      vec2 grad = d * hSpan * overdriv / (2.0 * polTexel) * (1.0 + r2) * 0.5;
      float r = max(sqrt(r2), 1e-6);
      vec2 l = P / r; // (cos, sin) til længden
      vec2 gp = vec2(dot(grad, vec2(-l.y, l.x)), (nord ? -1.0 : 1.0) * dot(grad, l));
      g = mix(g, gp, w);
    }
  }
  #endif`;

// Lyset, luften, isen og skyernes skygge (fælles for kuglen og de lokale net). n0 er retningen fra midten, nr
// retningen vinkelret på bjergsiden (begge i kuglens egne retninger), og c farven.
const LYS_GLSL = /* glsl */ `
  uniform mat3 rot;        // kuglens drejning (fra dens egne retninger til verdens)
  uniform vec3 uSol;       // retningen mod Solen (i verden)
  uniform vec3 tusFarve;   // farven på lyset i tusmørket og på støvet i luften
  uniform float tusSin;    // hvor langt ind i natten tusmørket når (sinus til vinklen)
  uniform float sloer;     // hvor meget støvet i luften slører kloden mod kanten
  uniform float luftH;     // luftens skalahøjde (i radier)
  uniform float skala;     // kuglens radius i verden
  uniform float skyH;      // skyernes højde over kuglen (i radier)
  varying vec3 vVerden;
  varying float vTynd;     // hvor tynd luften er ved stedet (1 ved nulpunktet og lavere)
  #ifdef SKYER
  SKY_GLSL_HER
  #endif
  #ifdef SKYGGE
  // Slagskyggerne (klippeskygge.js): iSol er 1 i sol og 0 i skygge. Uden luft er det eneste lys i skyggen det, den
  // solbeskinnede jord omkring kaster tilbage: mest på skrå sider, som ser mere jord og mindre himmel.
  uniform sampler2D skyggeKort;
  uniform sampler2D skyggeSkarp; // det skarpe kort, og hvor meget det bruges (glider ind, når Solen står stille)
  uniform float skyggeGlid;
  uniform float harSkygge;
  uniform float fyld;
  float iSol = 1.0;
  #endif
  vec3 belys(vec3 n0, vec3 nr, vec3 c) {
    vec3 N = normalize(rot * n0);
    vec3 Nr = normalize(rot * nr);
    vec3 V = normalize(cameraPosition - vVerden);
    #ifdef IS
    // Polkapperne: Kortet viser isen lidt rosa og mat. Lyse steder uden meget rødt tæt på polerne gøres hvidere.
    float lum = dot(c, vec3(0.3, 0.59, 0.11));
    float isen = smoothstep(0.6, 0.76, c.b / max(c.r, 0.01)) * smoothstep(0.25, 0.42, lum) * smoothstep(0.82, 0.9, abs(n0.y));
    c = mix(c, vec3(lum * 1.12) * vec3(0.97, 0.99, 1.02), isen * 0.8);
    #endif
    float i = max(dot(Nr, uSol), 0.0);
    float e = max(dot(N, V), 0.0);
    // Støv og sten: mest som en mat flade (Lambert), lidt som Månen (Lommel-Seeliger), så kanten ikke bliver for mørk
    float lys = mix(i, 2.0 * i / (i + e + 0.05), 0.3);
    // Ved grænsen mellem dag og nat slukker lyset blødt. Bjergsider, der vender mod Solen, lyser lidt længere ind i natten.
    float cosZ = dot(N, uSol);
    #ifdef SKYGGE
    lys *= mix(smoothstep(-0.02, 0.04, dot(mix(N, Nr, 0.6), uSol)), iSol, harSkygge);
    #else
    lys *= smoothstep(-0.02, 0.04, dot(mix(N, Nr, 0.6), uSol));
    #endif
    #ifdef SKYER
    // Skyernes skygge: kig fra stedet mod Solen op til skyernes højde
    if (cosZ > 0.0 && skyAktiv > 0.5) {
      vec3 solObj = normalize(transpose(rot) * uSol);
      vec3 vandret = solObj - n0 * dot(solObj, n0);
      lys *= 1.0 - 0.45 * skyer(normalize(n0 + vandret * skyH / max(cosZ, 0.25)));
    }
    #endif
    vec3 ud = c * lys + c * 0.006;
    #ifdef SKYGGE
    ud += c * fyld * smoothstep(-0.05, 0.4, cosZ) * (0.2 + 1.3 * (1.0 - dot(Nr, N)));
    #endif
    #ifdef LUFT
    // Tusmørket: Støv højt oppe i luften er stadig i sollys, når Solen er gået ned, og spreder lidt lys ind i natten
    float tus = smoothstep(-tusSin, 0.02, cosZ) * (1.0 - smoothstep(0.0, 0.12, cosZ));
    ud += c * tusFarve * tus * tus * tus * 0.12;
    // Himlens lys: Den støvede himmel lyser lidt ind i skyggerne om dagen (mest på flader, der vender opad)
    ud += c * 0.06 * smoothstep(-0.02, 0.25, cosZ) * (0.5 + 0.5 * dot(Nr, N));
    // Støvet i luften: Mod kanten kigger man gennem mere luft, så kloden bliver lidt sløret og lysere brun
    // Luften mellem stedet og kameraet: Fra rummet er det hele luften over stedet (sloer / e). Er kameraet tæt på (inde i
    // luften), er det kun den del, der ligger på strækningen L. Højt oppe er luften tyndere (skalahøjden).
    float luftLys = smoothstep(-tusSin, 0.15, cosZ);
    float ee = max(e, 0.04);
    float L = length(cameraPosition - vVerden) / skala; // i radier
    float s = 1.0 - exp(-sloer / ee * (1.0 - exp(-L * ee / luftH)) * vTynd);
    ud = mix(ud, tusFarve * 0.32 * luftLys, s * 0.65);
    #endif
    return ud;
  }
  // Retningerne øst og nord på kuglen (nord = cross(n0, oest)). Giver cos til bredden.
  float oestNord(vec3 n0, out vec3 oest, out vec3 nord) {
    oest = vec3(n0.z, 0.0, -n0.x);
    float cosB = length(oest);
    oest = cosB > 1e-4 ? oest / cosB : vec3(0.0, 0.0, -1.0);
    nord = cross(n0, oest);
    return cosB;
  }`;


const FRAGMENT = /* glsl */ `
  uniform sampler2D kort;
  uniform float harKort;   // 0-1: glider fra farven til kortet, når kortet er hentet (toningen i mars.js)
  uniform vec3 farve;      // farven, indtil kortet er hentet
  uniform sampler2D hoejde;
  uniform float harHoejde;
  uniform vec2 texel;      // en pixel i højdekortet (u, v)
  #if HULLER > 0
  uniform vec4 huller[HULLER]; // de lokale nets grænser i uv: dér tegnes kuglen ikke (0 = intet hul)
  #endif
  ${HOEJDE_GLSL}
  ${LYS_GLSL}
  ${KORT_GLSL}
  ${GLOED_GLSL}
  ${POL_GLSL}
  varying vec2 vUv;
  varying vec3 vObjN;
  void main() {
    #if HULLER > 0
    for (int k = 0; k < HULLER; k++) {
      vec4 b = huller[k];
      if (vUv.x > b.x && vUv.x < b.z && vUv.y > b.y && vUv.y < b.w) discard;
    }
    #endif
    vec3 n0 = normalize(vObjN);
    vec3 oest, nord;
    float cosB = oestNord(n0, oest, nord);
    vec2 g = harHoejde > 0.5 ? haeldning(hoejde, vUv, texel, vec2(OMGANG, OMGANG * 0.5), cosB) : vec2(0.0);
    vec3 c = mix(farve, kortFarve(kort, vUv), harKort);
    #ifdef POL
    polBland(n0, g, c);
    #endif
    #ifdef SKYGGE
    iSol = mix(texture2D(skyggeKort, vUv).r, texture2D(skyggeSkarp, vUv).r, skyggeGlid);
    g /= 1.0 + hMin + hSpan * hoejdeAf(hoejde, vUv); // (højderne er en stor del af radius, så skråningen er mindre)
    #endif
    #ifdef PLETTER
    c = medPletter(c, vUv);
    #endif
    gl_FragColor = vec4(belys(n0, normalize(n0 - g.x * oest - g.y * nord), c), 1.0);
    #ifdef POLIS
    gl_FragColor.rgb = polIsen(n0, gl_FragColor.rgb);
    #endif
    #ifdef GLOED
    if (gloedStyrke > 0.001) gl_FragColor.rgb += gloed(harHoejde > 0.5 ? hMin + hSpan * hoejdeAf(hoejde, vUv) : gloedT.z / radiusKm, n0);
    #endif
  }`;

const FRAGMENT_LOKAL = /* glsl */ `
  uniform sampler2D kort;
  uniform float harKort;
  uniform vec3 farve;
  uniform sampler2D hoejde;
  uniform float harHoejde;
  uniform vec2 texel;
  uniform sampler2D lokalKort;
  uniform float harLokalKort;
  uniform sampler2D lokalHoejde;
  uniform vec2 lokalTexel;   // en pixel i det lokale højdekort
  uniform vec2 lokalSpaend;  // hvor mange radianer stedet dækker mod øst og nord
  #ifdef SKYGGE
  uniform sampler2D lokalSkygge;
  uniform sampler2D lokalSkarp;
  #endif
  #ifdef DETALJE
  uniform vec2 detaljeTexel;
  uniform vec2 detaljeSpaend;
  #endif
  ${HOEJDE_GLSL}
  ${LYS_GLSL}
  ${KORT_GLSL}
  ${GLOED_GLSL}
  #ifdef POLNET
  // Bjergenes skrå sider mod øst og nord i polarnettet (som polBland i POL_GLSL). tx: en pixel i kortets uv
  uniform float polR;
  vec2 polHaeldning(sampler2D t, vec2 uv, float tx) {
    float dX = hoejdeAf(t, uv + vec2(tx, 0.0)) - hoejdeAf(t, uv - vec2(tx, 0.0));
    float dZ = hoejdeAf(t, uv + vec2(0.0, tx)) - hoejdeAf(t, uv - vec2(0.0, tx));
    vec2 P = (uv - 0.5) * 2.0 * polR;
    float r2 = dot(P, P);
    // Fra kortets pixler til radier på kuglen: En pixel er 2 · polR · tx i planet, og stereografisk er dP = (1 + r²) / 2 · ds
    vec2 grad = vec2(dX, dZ) * hSpan * overdriv / (4.0 * polR * tx) * (1.0 + r2) * 0.5;
    vec2 l = P / max(sqrt(r2), 1e-6); // (cos, sin) til længden
    #ifdef POLSYD
    return vec2(dot(grad, vec2(-l.y, l.x)), dot(grad, l)); // (væk fra sydpolen er mod nord)
    #else
    return vec2(dot(grad, vec2(-l.y, l.x)), -dot(grad, l));
    #endif
  }
  #endif
  varying vec2 vUv;
  varying vec2 vLok;
  varying float vVaegt;
  varying vec3 vObjN;
  void main() {
    vec3 n0 = normalize(vObjN);
    vec3 oest, nord;
    float cosB = oestNord(n0, oest, nord);
    // Ved kanten glider hældningen og farven over i kuglens
    #if defined(POLNET)
    vec2 g = polHaeldning(lokalHoejde, vLok, lokalTexel.x);
    #elif defined(DETALJE)
    vec2 d;
    float wd = detaljeVaegt(vLok, d);
    vec2 g = wd < 1.0 ? haeldning(lokalHoejde, vLok, lokalTexel, lokalSpaend, cosB) : vec2(0.0);
    if (wd > 0.0) g = mix(g, haeldning(detaljeHoejde, d, detaljeTexel, detaljeSpaend, cosB), wd);
    #else
    vec2 g = haeldning(lokalHoejde, vLok, lokalTexel, lokalSpaend, cosB);
    #endif
    vec3 c = harLokalKort > 0.5 ? kortFarve(lokalKort, vLok) : mix(farve, kortFarve(kort, vUv), harKort);
    if (vVaegt < 0.999) {
      vec2 gK = harHoejde > 0.5 ? haeldning(hoejde, vUv, texel, vec2(OMGANG, OMGANG * 0.5), cosB) : vec2(0.0);
      g = mix(gK, g, vVaegt);
      vec3 cK = mix(farve, kortFarve(kort, vUv), harKort);
      c = mix(cK, c, vVaegt);
    }
    #ifdef SKYGGE
    iSol = mix(mix(texture2D(skyggeKort, vUv).r, texture2D(skyggeSkarp, vUv).r, skyggeGlid), mix(texture2D(lokalSkygge, vLok).r, texture2D(lokalSkarp, vLok).r, skyggeGlid), vVaegt);
    g /= 1.0 + hMin + hSpan * hoejdeAf(lokalHoejde, vLok);
    #endif
    #ifdef PLETTER
    c = medPletter(c, vUv);
    #endif
    gl_FragColor = vec4(belys(n0, normalize(n0 - g.x * oest - g.y * nord), c), 1.0);
    #ifdef GLOED
    if (gloedStyrke > 0.001) {
      float hG = hoejdeAf(lokalHoejde, vLok);
      if (vVaegt < 0.999) hG = mix(harHoejde > 0.5 ? hoejdeAf(hoejde, vUv) : hG, hG, vVaegt);
      gl_FragColor.rgb += gloed(hMin + hSpan * hG, n0);
    }
    #endif
  }`;

// Højdetabellen: højst størrelse[0] × størrelse[1] felter, hvert med den højeste højde (i radier) fra højdekortet i
// feltet. Billedet læses i strimler med en pause imellem (ca. 10 ms ad gangen), så billedet ikke fryser imens.
function lavTabel(billede, hMin, hSpan, størrelse, færdig) {
  const B = Math.min(størrelse[0], billede.width), H = Math.min(størrelse[1], billede.height);
  const fx = billede.width / B, fy = billede.height / H;
  const v = new Float32Array(B * H).fill(-1);
  const c = document.createElement('canvas');
  const STRIMMEL = 64;
  c.width = billede.width;
  c.height = STRIMMEL;
  const g = c.getContext('2d', { willReadFrequently: true });
  let y0 = 0;
  const strimmel = () => {
    // Billedet er frigivet imens (man har skiftet planet, smid i hent.js): et lukket ImageBitmap har bredden 0 og må
    // ikke tegnes ("The image source is detached"). Tabellen bliver aldrig færdig, men ingen bruger den mere.
    if (!billede.width) return;
    const h = Math.min(STRIMMEL, billede.height - y0);
    g.clearRect(0, 0, c.width, c.height);
    g.drawImage(billede, 0, -y0);
    const px = g.getImageData(0, 0, c.width, h).data;
    for (let y = 0; y < h; y++) {
      const yy = billede.vendt ? billede.height - 1 - (y0 + y) : y0 + y; // (et ImageBitmap fra hent(…, { vendt }) står på hovedet)
      const række = Math.min(H - 1, Math.floor(yy / fy)) * B;
      for (let x = 0; x < c.width; x++) {
        const i = (y * c.width + x) * 4;
        const j = række + Math.min(B - 1, Math.floor(x / fx));
        const værdi = (px[i] * 256 + px[i + 1]) / 65535;
        if (værdi > v[j]) v[j] = værdi;
      }
    }
    y0 += STRIMMEL;
    if (y0 < billede.height) {
      setTimeout(strimmel, 0);
      return;
    }
    for (let j = 0; j < v.length; j++) v[j] = hMin + hSpan * v[j];
    færdig({ B, H, v });
  };
  strimmel();
}

// Tabellen gemmes på billedet, så den kun laves én gang (billedet bliver i grafikkortet, når planeten lukkes).
// færdig(tabel) kaldes, når den er klar (med det samme, hvis den allerede findes).
function tabelFor(t, hMin, hSpan, størrelse, færdig) {
  const nøgle = `${hMin}:${hSpan}:${størrelse}`;
  let gemt = t.userData.højdeTabel;
  if (gemt?.nøgle !== nøgle) {
    gemt = t.userData.højdeTabel = { nøgle, tabel: null, venter: [] };
    lavTabel(t.image, hMin, hSpan, størrelse, (ny) => {
      gemt.tabel = ny;
      for (const f of gemt.venter) f(ny);
      gemt.venter.length = 0;
    });
  }
  if (gemt.tabel) færdig(gemt.tabel);
  else gemt.venter.push(færdig);
}

// Højden i tabellen ved (x, y) i felter. maks: den højeste i felterne omkring (3 × 3), for nettet kan ligge højere end
// kortet mellem to punkter i nettet. Ellers glat mellem felternes midter. rundt: kortet går hele vejen rundt.
function slåOp({ B, H, v }, x, y, maks, rundt) {
  const søjle = (i) => (rundt ? (i + B) % B : THREE.MathUtils.clamp(i, 0, B - 1));
  if (maks) {
    const x0 = Math.floor(x), y0 = Math.floor(y);
    let h = -Infinity;
    for (let dy = -1; dy <= 1; dy++) {
      const r = THREE.MathUtils.clamp(y0 + dy, 0, H - 1) * B;
      for (let dx = -1; dx <= 1; dx++) h = Math.max(h, v[r + søjle(x0 + dx)]);
    }
    return h;
  }
  const fx = rundt ? x - 0.5 : THREE.MathUtils.clamp(x - 0.5, 0, B - 1), fy = THREE.MathUtils.clamp(y - 0.5, 0, H - 1);
  const x0 = Math.floor(fx), y0 = Math.floor(fy), y1 = Math.min(H - 1, y0 + 1);
  const tx = fx - x0, ty = fy - y0;
  const a = søjle(x0), b = søjle(x0 + 1);
  return (v[y0 * B + a] * (1 - tx) + v[y0 * B + b] * tx) * (1 - ty) + (v[y1 * B + a] * (1 - tx) + v[y1 * B + b] * tx) * ty;
}

const glidende = (x) => { const t = THREE.MathUtils.clamp(x, 0, 1); return t * t * (3 - 2 * t); }; // som smoothstep(0, 1, x)

// radius og polRadius i km, skala i km pr. enhed. højdeMin og højdeMax i meter (de samme som i billedværktøjet).
// net: [omkring, fra pol til pol] (hvor fint nettet er)
// luft: { tusmørke (grader ind i natten), farve, slør, skalahøjde (km) } giver tusmørke og støv i luften. is: polkapperne gøres hvidere.
// skyer: skyerne fra js/solsystem/skyer.js, som kaster skygge på jorden.
// tone: [r, g, b] (Venus): kortene er gråtoner med én kanal (RedFormat), og gråtonen ganges med denne farve.
// pol: { rmax, fra, til } (Merkur): polkortene (POL_GLSL) med kanten rmax i planet, og de bruges fra bredden fra til til
// (grader). Kortene sættes med sætPolKort og sætPolHøjde. pol.is (Merkur, MP2): et kort over radarens is ved nordpolen
// i polkortets projektion (sætPolIs(t) og sætPolIsStyrke(v, farve)), som lyser af sig selv oven på kloden fra pol.fra.
// glød: { T0, fald, nul, bølge, c2 } (Venus, V3): jorden gløder på natsiden efter højden (sætGlød(styrke, farve)).
// midte (Pluto, MP3): den længde (grader øst), kortene har i midten. Pluto har 180° i midten som kilden, så hjertet ikke
// ligger på kortets kant. Kuglen drejes så midte grader om sin akse, og sted, punkt, overflade og lokalt tager stadig
// den rigtige længde (længde 0° mod +x i kuglens forælder). Uden midte (0) er alt som før.
// skygge: { grov, skarp, skridt, fyld } (Vesta, A3b): slagskygger i kort (klippeskygge.js), regnet med regnSkygge(renderer,
// sol) i hvert billede. grov og skarp: { hele: [bredde, højde], lokal } i pixel. fyld: lyset fra jorden i skyggerne.
// pletter: { nord, syd, vest, øst } (Ceres, A3c): grænserne for et lille kort (0-1), der gør jorden lysere (sætPletter og
// sætPletLys: 2 = 3 gange så lys som kortet, hvor pletkortet er 1).
export function lavKlippeplanet({ skala, radius, polRadius = radius, højdeMin, højdeMax, net = [1024, 512], farve = [0.6, 0.35, 0.2], luft = null, is = false, skyer = null, tone = null, glød = null, pol = null, midte = 0, skygge = null, pletter = null }) {
  const R = radius / skala;
  const defines = { ...(luft && { LUFT: '' }), ...(is && { IS: '' }), ...(skyer && { SKYER: '' }), ...(tone && { TONE: '' }), ...(glød && { GLOED: '' }), ...(pol && { POL: '' }), ...(pol?.is && { POLIS: '' }), ...(skygge && { SKYGGE: '' }), ...(pletter && { PLETTER: '' }) };
  const medSkyer = (glsl) => glsl.replace('SKY_GLSL_HER', skyer ? SKY_GLSL : '');
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      kort: { value: null },
      harKort: { value: 0 },
      farve: { value: new THREE.Vector3(...farve) },
      hoejde: { value: null },
      harHoejde: { value: 0 },
      texel: { value: new THREE.Vector2(1, 1) },
      hMin: { value: højdeMin / 1000 / radius },
      hSpan: { value: (højdeMax - højdeMin) / 1000 / radius },
      overdriv: { value: 1 },
      flad: { value: polRadius / radius },
      rot: { value: new THREE.Matrix3() },
      uSol: { value: new THREE.Vector3(1, 0, 0) },
      tusFarve: { value: new THREE.Vector3(...(luft?.farve ?? [0, 0, 0])) },
      tusSin: { value: Math.sin(THREE.MathUtils.degToRad(luft?.tusmørke ?? 0)) },
      sloer: { value: luft?.slør ?? 0 },
      luftH: { value: (luft?.skalahøjde ?? 11) / radius },
      skyH: { value: skyer?.højde ?? 0 },
      huller: { value: [] },
      skala: { value: 1 },
      ...(skyer ? skyer.uniforms : {}),
      ...(tone && { uTone: { value: new THREE.Vector3(...tone) } }),
      ...(glød && {
        gloedStyrke: { value: 0 },
        gloedFarve: { value: new THREE.Vector3(1, 0.25, 0.06) },
        gloedT: { value: new THREE.Vector4(glød.T0, glød.fald, glød.nul, glød.c2 / glød.bølge) },
        radiusKm: { value: radius },
      }),
      ...(pol && {
        polKortN: { value: null }, polKortS: { value: null }, polHoejdeN: { value: null }, polHoejdeS: { value: null },
        harPol: { value: new THREE.Vector4() },
        polGr: { value: new THREE.Vector3(pol.rmax, Math.sin(pol.fra * Math.PI / 180), Math.sin(pol.til * Math.PI / 180)) },
        polTexel: { value: 1 },
        ...(pol.is && { polIs: { value: null }, polIsStyrke: { value: 0 }, polIsFarve: { value: new THREE.Vector3(1, 0.85, 0.1) } }),
      }),
      ...(skygge && { skyggeKort: { value: null }, skyggeSkarp: { value: null }, skyggeGlid: { value: 0 }, harSkygge: { value: 0 }, fyld: { value: skygge.fyld ?? 0.4 } }),
      ...(pletter && {
        pletter: { value: null }, pletLys: { value: 0 },
        pletBoks: { value: new THREE.Vector4((pletter.vest - midte + 180) / 360, (pletter.syd + 90) / 180, (pletter.øst - midte + 180) / 360, (pletter.nord + 90) / 180) },
      }),
    },
    defines: { ...defines, HULLER: 0 },
    vertexShader: VERTEX,
    fragmentShader: medSkyer(FRAGMENT),
  });
  const u = mat.uniforms;
  // Kuglens trekanter på kanten af de lokale net tegnes med et materiale, der har huller (discard), og trekanterne helt
  // inde under et lokalt net tegnes ikke, når nettet er klar. Resten tegnes uden huller, for discard gør shaderen
  // langsommere (grafikkortet kan ikke springe skjulte punkter over, før de er regnet).
  const matHul = new THREE.ShaderMaterial({ uniforms: u, defines: { ...defines, HULLER: 0 }, vertexShader: VERTEX, fragmentShader: medSkyer(FRAGMENT) });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, net[0], net[1]), [mat, matHul]);
  const alle = mesh.geometry.index.array.slice(); // kuglens trekanter
  mesh.geometry.addGroup(0, alle.length, 0);
  mesh.scale.setScalar(R);
  mesh.rotation.y = THREE.MathUtils.degToRad(midte); // kortets midte (længde midte) mod den rigtige længde
  const cosM = Math.cos(THREE.MathUtils.degToRad(midte)), sinM = Math.sin(THREE.MathUtils.degToRad(midte));
  // Bjergene kan rage ud over kuglen (også når de er gjort højere), så den må ikke skæres fra for tidligt
  mesh.geometry.computeBoundingSphere();
  mesh.geometry.boundingSphere.radius = 1.1;
  mesh.onBeforeRender = () => {
    u.rot.value.setFromMatrix4(mesh.matrixWorld);
    u.skala.value = mesh.matrixWorld.getMaxScaleOnAxis();
  };
  const flad = polRadius / radius;
  const skygger = skygge ? lavKlippeskygge(u, skygge) : null;
  if (skygger) { u.skyggeKort.value = skygger.hele.grov.texture; u.skyggeSkarp.value = skygger.hele.skarp.texture; u.skyggeGlid = skygger.glid; }
  const solKugle = new THREE.Vector3();
  let tabel = null;
  const lokale = []; // de lokale net (lokalt)
  const n = new THREE.Vector3();
  // Kuglens hul, hvor de lokale net er klar (et hul på 0 × 0 skjuler intet), og hvilke trekanter der tegnes
  let dele = null; // { uden, rand, inde: [antal under hvert lokalt net] } (trekanternes rækkefølge i kuglens liste)
  let sorteringVenter = false;
  // sin og cos i kuglens net (til de lokale net, som slår op i dem mange gange)
  const trig = {
    cosPhi: Float64Array.from({ length: net[0] + 2 }, (_, i) => Math.cos((i / net[0]) * 2 * Math.PI)),
    sinPhi: Float64Array.from({ length: net[0] + 2 }, (_, i) => Math.sin((i / net[0]) * 2 * Math.PI)),
    cosTh: Float64Array.from({ length: net[1] + 2 }, (_, i) => Math.cos((i / net[1]) * Math.PI)),
    sinTh: Float64Array.from({ length: net[1] + 2 }, (_, i) => Math.sin((i / net[1]) * Math.PI)),
  };
  // Kuglens trekanter i rækkefølgen: uden for alle lokale net, på kanten af et og helt inde under hvert af dem
  function sorterTrekanter() {
    const uvA = mesh.geometry.attributes.uv.array;
    const antal = alle.length / 3;
    const slags = new Int16Array(antal); // −2: uden for, −1: på kanten, k: inde under net k
    const tæl = new Uint32Array(lokale.length + 2);
    for (let t = 0; t < antal; t++) {
      const a = alle[t * 3] * 2, b = alle[t * 3 + 1] * 2, c = alle[t * 3 + 2] * 2;
      const uMin = Math.min(uvA[a], uvA[b], uvA[c]), uMaks = Math.max(uvA[a], uvA[b], uvA[c]);
      const vMin = Math.min(uvA[a + 1], uvA[b + 1], uvA[c + 1]), vMaks = Math.max(uvA[a + 1], uvA[b + 1], uvA[c + 1]);
      let s = -2;
      for (let k = 0; k < lokale.length; k++) {
        const o = lokale[k].hul;
        if (uMin > o.x && uMaks < o.z && vMin > o.y && vMaks < o.w) s = k;
        else if (s === -2 && uMaks > o.x && uMin < o.z && vMaks > o.y && vMin < o.w) s = -1;
      }
      slags[t] = s;
      tæl[s + 2]++;
    }
    const start = new Uint32Array(tæl.length);
    for (let k = 1; k < tæl.length; k++) start[k] = start[k - 1] + tæl[k - 1] * 3;
    const ud = mesh.geometry.index.array;
    for (let t = 0; t < antal; t++) {
      const p = start[slags[t] + 2];
      ud[p] = alle[t * 3]; ud[p + 1] = alle[t * 3 + 1]; ud[p + 2] = alle[t * 3 + 2];
      start[slags[t] + 2] = p + 3;
    }
    mesh.geometry.index.needsUpdate = true;
    dele = { uden: tæl[0] * 3, rand: tæl[1] * 3, inde: [...tæl.slice(2)].map((x) => x * 3) };
  }
  function opdaterHuller() {
    if (!dele) return; // trekanterne er ikke sorteret endnu (det sker lige om lidt, og så kaldes den igen)
    lokale.forEach((l, k) => { if (l.klar) u.huller.value[k].copy(l.hul); else u.huller.value[k].set(0, 0, 0, 0); });
    const g = mesh.geometry;
    g.clearGroups();
    g.addGroup(0, dele.uden, 0);
    g.addGroup(dele.uden, dele.rand, 1);
    let start = dele.uden + dele.rand;
    dele.inde.forEach((antal, k) => {
      if (!lokale[k].klar) g.addGroup(start, antal, 0);
      start += antal;
    });
  }
  // Højden (i radier, med overdriv) ved retningen n fra kuglens midte. maks: den højeste i felterne omkring,
  // ellers glat. Inden for et lokalt net bruges dets tabel, og ved kanten glider den over i kuglens.
  function højde(retning, maks) {
    if (!tabel) return 0;
    // Længden i kortet (længdegrad 0° i midten, øst til højre): den rigtige længde minus kortets midte
    const længde = Math.atan2(-(retning.z * cosM + retning.x * sinM), retning.x * cosM - retning.z * sinM);
    const bredde = Math.asin(THREE.MathUtils.clamp(retning.y, -1, 1));
    const x = ((længde / (2 * Math.PI) + 0.5) * tabel.B) % tabel.B;
    const y = (0.5 - bredde / Math.PI) * tabel.H; // nord øverst
    let h = slåOp(tabel, x, y, maks, true);
    for (const l of lokale) {
      if (!l.tabel) continue;
      if (l.pol) {
        // Polarnettet: punktet i planet set lige ovenfra polen (kortets række 0 er øverst, mod 90° Ø)
        const y = l.pol.syd ? -retning.y : retning.y;
        if (y <= 0) continue;
        const px = retning.x / (1 + y), pz = -retning.z / (1 + y), r = Math.hypot(px, pz);
        if (r >= l.pol.r) continue;
        const w = glidende((l.pol.r - r) / l.pol.kant);
        h += (slåOp(l.tabel, (px / (2 * l.pol.r) + 0.5) * l.tabel.B, (0.5 - pz / (2 * l.pol.r)) * l.tabel.H, maks, false) - h) * w;
        continue;
      }
      const lx = (længde - l.vest) / (l.øst - l.vest), ly = (l.nord - bredde) / (l.nord - l.syd);
      if (lx <= 0 || lx >= 1 || ly <= 0 || ly >= 1) continue;
      const w = glidende(Math.min(lx / l.kant[0], (1 - lx) / l.kant[0], ly / l.kant[1], (1 - ly) / l.kant[1]));
      h += (slåOp(l.tabel, lx * l.tabel.B, ly * l.tabel.H, maks, false) - h) * w;
      const d = l.detalje;
      if (!d?.tabel) continue;
      const dx = (længde - d.vest) / (d.øst - d.vest), dy = (d.nord - bredde) / (d.nord - d.syd);
      if (dx <= 0 || dx >= 1 || dy <= 0 || dy >= 1) continue;
      const wd = glidende(Math.min(dx / d.kant[0], (1 - dx) / d.kant[0], dy / d.kant[1], (1 - dy) / d.kant[1]));
      h += (slåOp(d.tabel, dx * d.tabel.B, dy * d.tabel.H, maks, false) - h) * wd;
    }
    return h * u.overdriv.value;
  }
  return {
    mesh,
    radius: R,
    get overdriv() { return u.overdriv.value; },
    set overdriv(v) { u.overdriv.value = v; u.skyH.value = (skyer?.højde ?? 0) * v; },
    get harTabel() { return !!tabel; },
    sætKort(t) { u.kort.value = t; u.harKort.value = t ? 1 : 0; },
    // De lyse pletter (kun med pletter): kortet, og hvor meget lysere jorden er dér
    sætPletter(t) { if (u.pletter) u.pletter.value = t; },
    sætPletLys(v) { if (u.pletter) u.pletLys.value = u.pletter.value ? v : 0; },
    // Toner kortet ind fra farven (v fra 0 til 1), og farven, der ses, indtil kortet er hentet
    toneKort(v) { u.harKort.value = v; },
    sætFarve(f) { u.farve.value.set(...f); },
    // Gløden (kun med glød): styrke 0-1 og farven (den, L = 1 giver)
    sætGlød(styrke, f) {
      if (!u.gloedStyrke) return;
      u.gloedStyrke.value = styrke;
      if (f) u.gloedFarve.value.set(...f);
    },
    // Polkortene (kun med pol): nord = true eller false, t er kortet (gråtoner som kortet) eller højderne (16 bit)
    sætPolKort(nord, t) {
      if (!u.harPol) return;
      u[nord ? 'polKortN' : 'polKortS'].value = t;
      u.harPol.value[nord ? 'x' : 'y'] = t ? 1 : 0;
    },
    sætPolHøjde(nord, t) {
      if (!u.harPol) return;
      u[nord ? 'polHoejdeN' : 'polHoejdeS'].value = t;
      u.harPol.value[nord ? 'z' : 'w'] = t ? 1 : 0;
      if (t) u.polTexel.value = (2 * u.polGr.value.x) / t.image.width;
    },
    // Radarens is ved nordpolen (kun med pol.is): kortet (én kanal) og styrken 0-1 (og farven)
    sætPolIs(t) {
      if (!u.polIs) return;
      u.polIs.value = t;
      if (!t) u.polIsStyrke.value = 0;
    },
    sætPolIsStyrke(v, f) {
      if (!u.polIs) return;
      u.polIsStyrke.value = u.polIs.value ? v : 0;
      if (f) u.polIsFarve.value.set(...f);
    },
    sætHøjde(t) {
      u.hoejde.value = t;
      u.harHoejde.value = t ? 1 : 0;
      if (t) u.texel.value.set(1 / t.image.width, 1 / t.image.height);
      // Indtil tabellen er klar, regnes der uden bjerge
      tabel = null;
      if (t) tabelFor(t, u.hMin.value, u.hSpan.value, [1024, 512], (ny) => { if (u.hoejde.value === t) tabel = ny; });
    },
    // Et lokalt net over et sted med sit eget højdekort og farvekort (sættes med sætHøjde og sætKort).
    // grænser: { nord, syd, vest, øst } i grader (øst positiv). net: punkter på hver led. kant: overgangen til kuglen
    // i km. Kuglen tegnes ikke inden for grænserne, når det lokale højdekort er hentet.
    // detalje: { nord, syd, vest, øst, kant } et mindre område inden for stedet med et skarpere højdekort (sætDetalje),
    // som glider over i stedets kort på kant km.
    // pol (Mars M7b-pol): bredden (grader nord), hvor et polarnet over nordpolen slutter. Nettet er ringe om polen
    // (net[0] ringe, færre punkter ind mod polen), og kortene er set lige ovenfra (stereografisk som Merkurs polkort:
    // længde 0° til højre og 90° Ø opad, kanten ved pol). Grænserne gives så ikke. Kræver midte = 0. Er pol negativ, ligger
    // nettet over sydpolen (Vesta), og kortene er set lige nedefra med de samme retninger (P = (x, −z) / (1 − y)).
    lokalt({ nord, syd, vest, øst, net: lokalNet = [512, 512], kant = 40, detalje = null, pol = null }) {
      const rad = THREE.MathUtils.degToRad;
      if (pol !== null) {
        if (midte !== 0) throw new Error('polarnettet kræver midte = 0');
        nord = pol < 0 ? pol : 90; syd = pol < 0 ? -90 : pol; vest = -180; øst = 180; detalje = null;
      }
      const sydpol = pol !== null && pol < 0;
      // Nettet ligger i kuglens egne retninger, hvor kortets midte er længde 0° (midte: Pluto)
      vest -= midte; øst -= midte;
      if (detalje) detalje = { ...detalje, vest: detalje.vest - midte, øst: detalje.øst - midte };
      const midt = rad((nord + syd) / 2);
      const l = {
        nord: rad(nord), syd: rad(syd), vest: rad(vest), øst: rad(øst),
        // overgangen i stedets uv (km omregnet med radius ved ækvator; mod øst ved stedets midterste bredde)
        kant: [kant / (rad(øst - vest) * radius * Math.cos(midt)), kant / (rad(nord - syd) * radius)],
        boks: new THREE.Vector4((vest + 180) / 360, (syd + 90) / 180, (øst + 180) / 360, (nord + 90) / 180),
        tabel: null,
        klar: false, // nettet tegnes (og kuglen har et hul): højdekortet er hentet, og nettet er aktivt
        harHøjde: false,
        aktiv: true,
        detalje: detalje && {
          nord: rad(detalje.nord), syd: rad(detalje.syd), vest: rad(detalje.vest), øst: rad(detalje.øst),
          kant: [(detalje.kant ?? 15) / (rad(detalje.øst - detalje.vest) * radius * Math.cos(rad((detalje.nord + detalje.syd) / 2))), (detalje.kant ?? 15) / (rad(detalje.nord - detalje.syd) * radius)],
          tabel: null,
        },
      };
      // Hullet i kuglen er 1,5 km mindre end nettet. I den smalle stribe tegnes begge (de ser ens ud, for nettet ligger
      // på kuglens trekanter helt ude ved kanten). Ellers kan der komme en revne på en pixel, når man kigger hen over kanten.
      const kU = 1.5 / (2 * Math.PI * radius * Math.cos(midt)), kV = 1.5 / (Math.PI * radius);
      l.hul = new THREE.Vector4(l.boks.x + kU, l.boks.y + kV, l.boks.z - kU, l.boks.w - kV);
      if (pol !== null) {
        // Hele kalotten over pol (hele vejen rundt), og kanten i planet: r og overgangen (stereografisk er
        // dP = (1 + r²) / 2 · ds, ds i radianer)
        const r = Math.tan(rad(90 - Math.abs(pol)) / 2);
        l.pol = { r, kant: (kant / radius) * (1 + r * r) / 2, syd: sydpol };
        if (sydpol) l.hul.set(-1, -1, 2, l.boks.w - kV); else l.hul.set(-1, l.boks.y + kV, 2, 2);
      }
      const [M, N] = lokalNet;
      // Et punkt i kuglens net uden bjerge (som i THREE.SphereGeometry, trykket flad)
      const [W, H] = net;
      // (skrevet uden nye lister pr. punkt: nettene har ca. 260.000 punkter hver, og det tog før sekunder at lave dem)
      const hj = new Float64Array(9); // tre punkter: b, d og c
      const kp = (ix, iy, o) => {
        const st = trig.sinTh[iy];
        hj[o] = -trig.cosPhi[ix] * st;
        hj[o + 1] = trig.cosTh[iy] * flad;
        hj[o + 2] = trig.sinPhi[ix] * st;
      };
      // Punktet k med bredden b og længden lg (radianer) i listerne: retningen, uv i kuglens kort og punktet på kuglens
      // trekant her (som i shaderen)
      const sætPunkt = (pos, uv, kugle, k, b, lg) => {
        const cb = Math.cos(b);
        pos[k * 3] = cb * Math.cos(lg);
        pos[k * 3 + 1] = Math.sin(b);
        pos[k * 3 + 2] = -cb * Math.sin(lg);
        const u = (lg / Math.PI + 1) / 2, v = b / Math.PI + 0.5;
        uv[k * 2] = u;
        uv[k * 2 + 1] = v;
        const gx = u * W, gy = (1 - v) * H, i0 = Math.floor(gx), j0 = Math.floor(gy), fx = gx - i0, fy = gy - j0;
        kp(i0, j0, 0);
        kp(i0 + 1, j0 + 1, 3);
        if (fx >= fy) kp(i0 + 1, j0, 6);
        else kp(i0, j0 + 1, 6);
        const wb = fx >= fy ? 1 - fx : 1 - fy, wc = fx >= fy ? fx - fy : fy - fx, wd = fx >= fy ? fy : fx;
        for (let a = 0; a < 3; a++) kugle[k * 3 + a] = hj[a] * wb + hj[6 + a] * wc + hj[3 + a] * wd;
      };
      const lavGeo = (pos, uv, skørt, kugle, index) => {
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
        geo.setAttribute('skoert', new THREE.BufferAttribute(skørt, 1));
        geo.setAttribute('kugle', new THREE.BufferAttribute(kugle, 3));
        geo.setIndex(new THREE.BufferAttribute(index, 1));
        return geo;
      };
      // Gitteret i bredde og længde og skørtet langs kanten (de sidste 4 · (M − 1) punkter)
      function gitter() {
        const kantPunkter = [];
        for (let j = 0; j < N; j++) for (let i = 0; i < M; i++) if (i === 0 || j === 0 || i === M - 1 || j === N - 1) kantPunkter.push([i, j]);
        const antal = M * N + kantPunkter.length;
        const pos = new Float32Array(antal * 3), uv = new Float32Array(antal * 2), skørt = new Float32Array(antal);
        const kugle = new Float32Array(antal * 3);
        const sæt = (k, i, j, s) => {
          sætPunkt(pos, uv, kugle, k, rad(nord + ((syd - nord) * j) / (N - 1)), rad(vest + ((øst - vest) * i) / (M - 1)));
          skørt[k] = s;
        };
        for (let j = 0; j < N; j++) for (let i = 0; i < M; i++) sæt(j * M + i, i, j, 0);
        const skørtNr = new Map();
        kantPunkter.forEach(([i, j], k) => { sæt(M * N + k, i, j, 1); skørtNr.set(j * M + i, M * N + k); });
        // Skørtet: fra kanten og ned
        const kantRundt = [];
        for (let i = 0; i < M - 1; i++) kantRundt.push(i);
        for (let j = 0; j < N - 1; j++) kantRundt.push(j * M + M - 1);
        for (let i = M - 1; i > 0; i--) kantRundt.push((N - 1) * M + i);
        for (let j = N - 1; j > 0; j--) kantRundt.push(j * M);
        const index = new Uint32Array((M - 1) * (N - 1) * 6 + kantRundt.length * 12);
        let ni = 0;
        const læg = (...a) => { for (const x of a) index[ni++] = x; };
        for (let j = 0; j < N - 1; j++) {
          for (let i = 0; i < M - 1; i++) {
            const a = j * M + i, b = a + 1, c = a + M, d = c + 1;
            index[ni++] = a; index[ni++] = c; index[ni++] = b;
            index[ni++] = b; index[ni++] = c; index[ni++] = d;
          }
        }
        kantRundt.forEach((a, k) => {
          const b = kantRundt[(k + 1) % kantRundt.length], sa = skørtNr.get(a), sb = skørtNr.get(b);
          læg(a, b, sa, b, sb, sa, a, sa, b, b, sa, sb); // begge veje, så skørtet ses fra begge sider
        });
        return lavGeo(pos, uv, skørt, kugle, index);
      }
      // Polarnettet: NR ringe fra kanten (r i planet) ind mod polen, lige langt imellem. Hver ring har S punkter rundt
      // (fra −180° til 180°, så det første og det sidste ligger samme sted, og ingen trekant går hen over kortets kant ved
      // 180°). Ind mod polen halveres S, når punkterne kommer tættere end ca. 0,7 gange afstanden mellem ringene, og
      // ringene syes sammen med tre trekanter pr. felt. Inderst en vifte om polen. Skørtet hænger ned fra den yderste ring.
      function polGitter(NR, r) {
        let S0 = 8;
        while (S0 < 2 * Math.PI * NR) S0 *= 2;
        const radius_ = (j) => r * (1 - j / NR); // ringens radius i planet (j = NR er polen)
        const S = new Int32Array(NR);
        S[0] = S0;
        for (let j = 1; j < NR; j++) {
          S[j] = S[j - 1];
          if (S[j] > 8 && (2 * Math.PI * radius_(j)) / S[j] < 0.7 * (r / NR)) S[j] /= 2;
        }
        const start = new Int32Array(NR + 1);
        for (let j = 0; j < NR; j++) start[j + 1] = start[j] + S[j] + 1;
        const midt_ = start[NR]; // polen
        const skørtStart = midt_ + 1;
        const antal = skørtStart + S0 + 1;
        const pos = new Float32Array(antal * 3), uv = new Float32Array(antal * 2), skørt = new Float32Array(antal);
        const kugle = new Float32Array(antal * 3);
        const sæt = (k, rr, i, s, n) => {
          sætPunkt(pos, uv, kugle, k, (Math.PI / 2 - 2 * Math.atan(rr)) * (sydpol ? -1 : 1), -Math.PI + (2 * Math.PI * i) / n);
          skørt[k] = s;
        };
        for (let j = 0; j < NR; j++) for (let i = 0; i <= S[j]; i++) sæt(start[j] + i, radius_(j), i, 0, S[j]);
        sæt(midt_, 0, 0, 0, 1);
        for (let i = 0; i <= S0; i++) sæt(skørtStart + i, r, i, 1, S0);
        // Trekanterne (mod uret set udefra: længden vokser mod øst, og ind mod polen)
        let tæl = 0;
        for (let j = 0; j < NR - 1; j++) tæl += S[j + 1] === S[j] ? S[j] * 2 : S[j + 1] * 3;
        tæl += S[NR - 1] + S0 * 4;
        const index = new Uint32Array(tæl * 3);
        let ni = 0;
        const læg = (a, b, c) => { index[ni++] = a; index[ni++] = b; index[ni++] = c; };
        for (let j = 0; j < NR - 1; j++) {
          const a = start[j], b = start[j + 1];
          if (S[j + 1] === S[j]) {
            for (let i = 0; i < S[j]; i++) { læg(a + i, a + i + 1, b + i); læg(a + i + 1, b + i + 1, b + i); }
          } else {
            for (let i = 0; i < S[j + 1]; i++) {
              const y = a + 2 * i;
              læg(y, y + 1, b + i); læg(y + 1, y + 2, b + i + 1); læg(y + 1, b + i + 1, b + i);
            }
          }
        }
        const sidste = start[NR - 1];
        for (let i = 0; i < S[NR - 1]; i++) læg(sidste + i, sidste + i + 1, midt_);
        // Skørtet: begge veje, så det ses fra begge sider
        for (let i = 0; i < S0; i++) {
          const a = i, b = i + 1, sa = skørtStart + i, sb = sa + 1;
          læg(a, b, sa); læg(b, sb, sa); læg(a, sa, b); læg(b, sa, sb);
        }
        // Set nedefra over sydpolen vender trekanterne den anden vej
        if (sydpol) for (let i = 0; i < ni; i += 3) { const b = index[i + 1]; index[i + 1] = index[i + 2]; index[i + 2] = b; }
        return lavGeo(pos, uv, skørt, kugle, index);
      }
      const geo = pol !== null ? polGitter(lokalNet[0], l.pol.r) : gitter();
      geo.computeBoundingSphere();
      geo.boundingSphere.radius += 0.07; // bjergene, også 10 gange højere
      const lm = new THREE.ShaderMaterial({
        uniforms: {
          ...u, // de samme uniforms som kuglen (de deles, så lyset, højderne og overdriv følger med)
          rot: { value: new THREE.Matrix3() },
          skala: { value: 1 },
          lokalKort: { value: null },
          harLokalKort: { value: 0 },
          lokalHoejde: { value: null },
          lokalTexel: { value: new THREE.Vector2(1, 1) },
          lokalSpaend: { value: new THREE.Vector2(rad(øst - vest), rad(nord - syd)) },
          boks: { value: l.boks },
          kant: { value: new THREE.Vector2(...l.kant) },
          netKugle: { value: new THREE.Vector2(...net) },
          skoertDybde: { value: 1.5 / radius }, // 1,5 km
          ...(detalje && {
            detaljeHoejde: { value: null },
            harDetalje: { value: 0 },
            // detaljekortets grænser i stedets uv (vest og syd er 0)
            detaljeBoks: { value: new THREE.Vector4((detalje.vest - vest) / (øst - vest), (detalje.syd - syd) / (nord - syd), (detalje.øst - vest) / (øst - vest), (detalje.nord - syd) / (nord - syd)) },
            detaljeKant: { value: new THREE.Vector2(...l.detalje.kant) },
            detaljeTexel: { value: new THREE.Vector2(1, 1) },
            detaljeSpaend: { value: new THREE.Vector2(rad(detalje.øst - detalje.vest), rad(detalje.nord - detalje.syd)) },
            detaljeLod: { value: 0 },
          }),
          ...(pol !== null && { polR: { value: l.pol.r }, polKant: { value: l.pol.kant } }),
          ...(skygge && { lokalSkygge: { value: null }, lokalSkarp: { value: null } }),
        },
        defines: { ...defines, ...(detalje && { DETALJE: '' }), ...(pol !== null && { POLNET: '' }), ...(sydpol && { POLSYD: '' }) },
        vertexShader: VERTEX_LOKAL,
        fragmentShader: medSkyer(FRAGMENT_LOKAL),
      });
      const lu = lm.uniforms;
      // Nettets eget skyggekort (samme udsnit som højderne)
      const ls = skygger?.lokalt(new THREE.Vector4(l.vest, l.syd, l.øst, l.nord), l.pol ? l.pol.r * (sydpol ? -1 : 1) : 0);
      if (ls) { ls.aktiv = false; lu.lokalSkygge.value = ls.grov.texture; lu.lokalSkarp.value = ls.skarp.texture; }
      const lmesh = new THREE.Mesh(geo, lm);
      lmesh.visible = false; // indtil højdekortet er hentet
      lmesh.renderOrder = -1; // før kuglen, så kuglens punkter bag nettet kan springes over
      lmesh.onBeforeRender = () => {
        lu.rot.value.setFromMatrix4(lmesh.matrixWorld);
        lu.skala.value = lmesh.matrixWorld.getMaxScaleOnAxis();
      };
      mesh.add(lmesh); // samme retninger og skala som kuglen
      lokale.push(l);
      // Kuglens shader med huller skal kende antallet (laves helst, før kuglen tegnes første gang), og trekanterne,
      // der rører et lokalt net, flyttes til sidst i kuglens liste og tegnes med den.
      u.huller.value.push(new THREE.Vector4());
      matHul.defines.HULLER = lokale.length;
      matHul.needsUpdate = true;
      // Trekanterne sorteres én gang, når alle de lokale net er lavet (Mars laver fem lige efter hinanden), men før
      // kuglen tegnes første gang (en mikroopgave kører, før browseren tegner igen)
      if (!sorteringVenter) {
        sorteringVenter = true;
        queueMicrotask(() => { sorteringVenter = false; sorterTrekanter(); opdaterHuller(); });
      }
      return {
        mesh: lmesh,
        get harTabel() { return !!l.tabel; },
        get klar() { return l.klar; },
        sætKort(t) { lu.lokalKort.value = t; lu.harLokalKort.value = t ? 1 : 0; },
        sætHøjde(t) {
          lu.lokalHoejde.value = t;
          if (t) lu.lokalTexel.value.set(1 / t.image.width, 1 / t.image.height);
          l.harHøjde = !!t;
          l.klar = lmesh.visible = l.harHøjde && l.aktiv;
          if (ls) ls.aktiv = l.klar;
          l.tabel = null;
          if (t) tabelFor(t, u.hMin.value, u.hSpan.value, [512, 512], (ny) => { if (lu.lokalHoejde.value === t) l.tabel = ny; });
          opdaterHuller();
        },
        get harDetaljeTabel() { return !!l.detalje?.tabel; },
        // Et net, der ikke er aktivt, tegnes ikke, og kuglen tegnes dér i stedet (hvert net koster billeder i sekundet,
        // også når det er på bagsiden). Højdetabellen bruges stadig, så kameraet holdes over bjergene.
        get aktiv() { return l.aktiv; },
        set aktiv(v) {
          if (l.aktiv === v) return;
          l.aktiv = v;
          l.klar = lmesh.visible = l.harHøjde && v;
          if (ls) ls.aktiv = l.klar;
          opdaterHuller();
        },
        // Detaljekortet (kun med detalje). Nettets punkter bruger det niveau i kortets mipmaps, der passer til
        // afstanden mellem punkterne.
        sætDetalje(t) {
          if (!l.detalje) return;
          lu.detaljeHoejde.value = t;
          lu.harDetalje.value = t ? 1 : 0;
          l.detalje.tabel = null;
          if (!t) return;
          lu.detaljeTexel.value.set(1 / t.image.width, 1 / t.image.height);
          const punkter = (M - 1) * (detalje.øst - detalje.vest) / (øst - vest); // nettets felter hen over detaljekortet
          lu.detaljeLod.value = Math.max(0, Math.log2(t.image.width / punkter));
          tabelFor(t, u.hMin.value, u.hSpan.value, [512, 512], (ny) => { if (lu.detaljeHoejde.value === t) l.detalje.tabel = ny; });
        },
      };
    },
    // Hvor langt fra midten (i radier) overfladen er under punktet p (i kuglens egne retninger, 1 = radius).
    // maks: den højeste overflade i nærheden (til kameraet), ellers glat (til et sted).
    overflade(p, maks = true) {
      n.set(p.x, p.y / flad, p.z).normalize(); // retningen på kuglen, før den er trykket flad
      return Math.hypot(n.x, n.y * flad, n.z) + højde(n, maks);
    },
    // Et sted (bredde og længde i grader øst) i kuglens egne retninger: retningen fra midten, den lodrette retning
    // (vinkelret på den fladtrykte kugle) og retningerne mod nord og øst
    sted(bredde, længde) {
      const b = THREE.MathUtils.degToRad(bredde), l = THREE.MathUtils.degToRad(længde);
      const retning = new THREE.Vector3(Math.cos(b) * Math.cos(l), Math.sin(b), -Math.cos(b) * Math.sin(l));
      const op = new THREE.Vector3(retning.x, retning.y / flad, retning.z).normalize();
      const øst = new THREE.Vector3(-Math.sin(l), 0, -Math.cos(l));
      const nord = new THREE.Vector3().crossVectors(op, øst);
      return { retning, op, nord, øst };
    },
    // Punktet på overfladen i retningen fra sted() (som nettet i vertex-shaderen, med overdriv)
    punkt(retning, ud = new THREE.Vector3()) {
      return ud.set(retning.x, retning.y * flad, retning.z).addScaledVector(retning, højde(retning, false));
    },
    sæt(solRetning) { u.uSol.value.copy(solRetning); },
    // Skyggekortene (kun med skygge): sol er retningen mod Solen i klodens egne retninger (som sted: længde 0° mod +x)
    regnSkygge(renderer, sol) {
      if (!skygger || !u.hoejde.value) return;
      skygger.regn(renderer, solKugle.set(sol.x * cosM - sol.z * sinM, sol.y, sol.z * cosM + sol.x * sinM));
      u.harSkygge.value = 1;
    },
    get skygger() { return skygger; },
    stop() {
      for (const c of [...mesh.children]) if (c.geometry && c.material?.uniforms?.lokalHoejde) { c.geometry.dispose(); c.material.dispose(); }
      mesh.geometry.dispose();
      mat.dispose();
      matHul.dispose();
      skygger?.stop();
    },
  };
}
