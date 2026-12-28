// Pladen fra Blender (docs/kode/liv-ture.md): skålen, geleen, podenålen og bordet til js/liv/plade.js. Formerne og det bagte lys kommer fra
// billeder/liv/lav_plade.py. Alle får den. ?plade=gammel viser den gamle.
//
// Bakterierne er data og tegnes i geleens shader: et lille billede med ét punkt for hvert felt i gitteret (hvor mange fejl, hvor langt den er vokset, og hvor
// i feltet den står). Shaderen lægger de fire nærmeste sammen til en våd måtte, hvor hver prik er en lille bule. Før var de op til 10.000
// cirkler, der blev flyttet og sendt til grafikkortet, hver gang én af dem voksede.
//
// Alt står i pladens egne retninger: x til højre, y op ad pladen og z op fra bordet (0 er geleens overside). Der er ingen rigtige lamper, for de
// ville lave de andre shadere om. Lampen er en fast retning, og det, der spejles i det våde (et vindue og et svagt loft), er regnet i rum().

import * as THREE from 'three';
import { LAV_KVALITET } from '../scene3d.js';
import { lavMappe, tekstur, former, sætForm } from '../blender/bagt.js';
import { SLUT, GLSL_STØJ, hentStøj } from './vaeske.js';
import { OMRÅDER } from '../data/liv/plade.js';

const MAPPE = lavMappe('liv');
const SIDE = 20; // som i plade.js
const BORD = -1.2; // bordets højde (BORD i lav_plade.py)
const FLADE = [44, 40]; // så stor en del af bordet dækker plade-lys (FLADE i lav_plade.py)
const LYS_MAKS = 2; // LYS_MAKS_PLADE i lav_plade.py
const LAMPE = new THREE.Vector3(-13, 9, 22).normalize(); // retningen mod lampen (LAMPE i lav_plade.py)
const BORD_STØRRELSE = 150;
const RADIUS = 0.82; // en priks radius i felter
const VÆKST = 1.6; // den største skala, billedet kan gemme (en prik, der pulserer, er 1,45)
const PULS = 8; // lægges til antal fejl, når prikken pulserer

const VERTEX = /* glsl */ `
  uniform mat4 uModel; // fra formen til pladens retninger
  varying vec3 vP;
  varying vec3 vN;
  varying vec3 vSyn;
  varying vec2 vUv2;
  varying vec4 vTone;
  uniform vec3 uOje;
  #ifdef TONE
  attribute vec4 color;
  #endif
  void main() {
    vec4 p = uModel * vec4( position, 1.0 );
    vP = p.xyz;
    vN = normalize( mat3( uModel ) * normal );
    vSyn = uOje - vP;
    vUv2 = uv;
    #ifdef TONE
    vTone = color;
    #else
    vTone = vec4( 1.0 );
    #endif
    gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
  }`;

const FÆLLES = /* glsl */ `
  uniform sampler2D tLys;
  uniform float uOpacitet;
  varying vec3 vP;
  varying vec3 vN;
  varying vec3 vSyn;
  varying vec2 vUv2;
  varying vec4 vTone;
  const vec3 LAMPE = vec3( ${LAMPE.toArray().map((x) => x.toFixed(4)).join(', ')} );
  const vec3 LAMPELYS = vec3( 1.0, 0.92, 0.82 );
  // Store, bløde bølger (-1 til 1)
  float bolge( vec2 p ) { return sin( p.x * 0.52 + 1.7 * sin( p.y * 0.31 + 0.6 ) ) * sin( p.y * 0.47 + 1.3 * sin( p.x * 0.27 ) ); }
  float felt( float x, float a, float b, float blod ) { return smoothstep( a - blod, a + blod, x ) * smoothstep( b + blod, b - blod, x ); }
  // Det, der spejles: et vindue med to ruder bagved, som ses svagt i geleens øverste højre hjørne, en skærm og et svagt loft. blod: hvor uklar spejlingen er
  vec3 rum( vec3 d, float blod ) {
    vec2 q = d.xy / max( d.z, 0.08 );
    float vindue = ( felt( q.x, 0.02, 0.135, blod * 0.6 ) + felt( q.x, 0.155, 0.27, blod * 0.6 ) ) * felt( q.y, 0.52, 1.20, blod );
    float skaerm = felt( q.x, 0.85, 1.7, blod * 2.0 ) * felt( q.y, -0.7, 0.9, blod * 2.0 );
    return vec3( 0.030, 0.036, 0.046 ) * ( 0.4 + 0.6 * d.z ) + vec3( 0.62, 0.80, 1.0 ) * ( 0.85 * vindue + 0.35 * skaerm );
  }
  float fresnel( float c ) { float k = 1.0 - clamp( c, 0.0, 1.0 ); return 0.04 + 0.96 * k * k * k * k * k; }
  // Lampens kegle på bordet: lys ved pladen og mørkt længere ude, så man ikke ser, hvor bordet slutter
  float kegle( vec2 p ) { float r = length( ( p - vec2( -1.0, 1.0 ) ) * vec2( 0.92, 1.0 ) ); return exp( -r * r / 560.0 ); }
  vec3 bagtLys( vec2 p ) { return texture2D( tLys, vec2( p.x / ${FLADE[0].toFixed(1)} + 0.5, 0.5 - p.y / ${FLADE[1].toFixed(1)} ) ).rgb * ${LYS_MAKS.toFixed(1)}; }`;
const SLUTTEN = /* glsl */ `
    gl_FragColor = vec4( farve, uOpacitet );
    ${SLUT}`;

// Bordet: sort, glat epoxy med et svagt korn
const BORD_KODE = /* glsl */ `
  ${FÆLLES}
  #ifdef KORN
  ${GLSL_STØJ}
  #endif
  void main() {
    vec3 v = normalize( vSyn );
    vec2 p = vP.xy;
    float k = kegle( p );
    vec3 lys = abs( p.x ) < ${(FLADE[0] / 2).toFixed(1)} && abs( p.y ) < ${(FLADE[1] / 2).toFixed(1)} ? bagtLys( p ) : vec3( 1.0 );
    #ifdef KORN
    float korn = ( stoj( vec3( p * 9.0, 0.5 ) ) - 0.5 ) * smoothstep( 0.10, 0.03, fwidth( p.x ) );
    #else
    float korn = 0.0; // (på tabletten kan det ikke ses, og det kostede en femtedel af pladen)
    #endif
    float skjold = 0.35 * bolge( p * 0.8 );
    vec3 farve = vec3( 0.040, 0.047, 0.056 ) * ( 1.0 + 0.35 * korn + 0.22 * skjold ) * lys * ( 0.05 + 1.15 * k );
    vec3 d = reflect( -v, normalize( vec3( korn * 0.02, skjold * 0.03, 1.0 ) ) );
    farve += rum( d, 0.30 ) * fresnel( v.z ) * 1.1 * lys * ( 0.15 + 0.85 * k );
    ${SLUTTEN}
  }`;

// Geleen og bakterierne
const GELE_KODE = /* glsl */ `
  ${FÆLLES}
  uniform sampler2D tPrik;
  uniform vec3 uBaand[${OMRÅDER}];
  uniform vec3 uPrik[5];
  uniform float uPuls;
  uniform float uKol;
  float daekke( vec2 g ) { return textureLod( tPrik, g / uKol, 2.0 ).g * ${VÆKST.toFixed(1)}; }
  void main() {
    vec3 v = normalize( vSyn );
    vec3 n = normalize( vN );
    vec2 p = vP.xy;
    // Båndet, og den svage samling mellem to bånd, der ikke er ens
    float o = clamp( ( p.x / ${SIDE.toFixed(1)} + 0.5 ) * ${OMRÅDER.toFixed(1)}, 0.0, ${(OMRÅDER - 0.001).toFixed(3)} );
    int i = int( o );
    float til = fract( o );
    int nabo = til < 0.5 ? max( i - 1, 0 ) : min( i + 1, ${OMRÅDER - 1} );
    float kant = ( til < 0.5 ? til : 1.0 - til ) * ${(SIDE / OMRÅDER).toFixed(1)};
    float px = fwidth( p.x );
    vec3 gele = mix( uBaand[i], uBaand[nabo], 0.5 * smoothstep( 0.10 + px, 0.0, kant ) );
    float samling = uBaand[i] == uBaand[nabo] ? 0.0 : smoothstep( 0.16 + px, 0.0, kant );
    // Bakterierne: de fire nærmeste felter
    vec2 g = vec2( ( p.x / ${SIDE.toFixed(1)} + 0.5 ) * uKol, ( 0.5 - p.y / ${SIDE.toFixed(1)} ) * uKol ); // (gitterets j går nedad)
    vec2 hjoerne = floor( g - 0.5 );
    float sum = 0.0, vaegt = 0.0;
    vec2 skraa = vec2( 0.0 );
    vec3 prik = vec3( 0.0 );
    // (er der ingen bakterier i nærheden, springes de fire opslag over: tom gele er billig)
    if ( textureLod( tPrik, g / uKol, 1.0 ).g > 0.0 ) for ( int k = 0; k < 4; k ++ ) {
      vec2 f = hjoerne + vec2( float( k & 1 ), float( k >> 1 ) );
      if ( f.x < 0.0 || f.y < 0.0 || f.x >= uKol || f.y >= uKol ) continue;
      vec4 t = texelFetch( tPrik, ivec2( f ), 0 );
      if ( t.g <= 0.0 ) continue;
      float r = ${RADIUS.toFixed(2)} * t.g * ${VÆKST.toFixed(1)};
      vec2 fra = g - ( f + t.ba );
      float w = 1.0 - dot( fra, fra ) / ( r * r );
      if ( w <= 0.0 ) continue;
      int nr = int( t.r * 255.0 + 0.5 );
      float puls = nr >= ${PULS} ? uPuls : 0.0;
      float w2 = w * w;
      sum += w2 * w;
      skraa += w2 * fra * ( -2.0 / ( r * r ) );
      float w4 = w2 * w2 + 1e-4;
      prik += uPrik[ nr & 7 ] * ( 1.0 + puls ) * w4;
      vaegt += w4;
    }
    float h = pow( sum, 1.0 / 3.0 );
    float felter = fwidth( g.x ) + fwidth( g.y ); // hvor mange felter en pixel fylder (gange to)
    float maatte = vaegt > 0.0 ? smoothstep( 0.0, 0.22 + 0.6 * felter, h ) : 0.0;
    // Måttens tykkelse set over flere felter: Kanten hælder, og den skygger for geleen ved siden af
    float d0 = daekke( g );
    vec2 stor = maatte > 0.0 ? vec2( daekke( g + vec2( 2.5, 0.0 ) ), daekke( g + vec2( 0.0, 2.5 ) ) ) - d0 : vec2( 0.0 );
    float skygge = daekke( g + vec2( LAMPE.x, -LAMPE.y ) * 3.0 );

    vec3 lys = bagtLys( clamp( p, -10.05, 10.05 ) ) * // (helt ude ved siden skygger plasten i billedet)
      ( 0.16 + 0.95 * kegle( p ) );
    // Geleen: Lyset går lidt ned i den, så den er blød og lysest, hvor den er tykkest
    float bolger = 0.35 * bolge( p );
    vec3 nGele = normalize( n + vec3( bolger * 0.012 + samling * ( til < 0.5 ? 0.012 : -0.012 ), bolger * 0.010, 0.0 ) );
    vec3 farve = gele * lys * ( 1.15 + 0.50 * max( dot( nGele, LAMPE ), 0.0 ) ) * ( 1.0 - 0.45 * max( skygge, d0 ) * ( 1.0 - maatte ) );
    farve *= 1.0 + 0.10 * samling;
    vec3 nVaad = nGele;
    float glat = 0.022;
    if ( maatte > 0.0 ) {
      float fin = smoothstep( 0.85, 0.30, felter ); // langt væk er bulerne mindre end en pixel
      vec2 hld = skraa / max( h * h, 0.12 ) * 0.24 * fin;
      vec3 nPrik = normalize( vec3( -hld.x - stor.x * 0.55, hld.y + stor.y * 0.55, 1.0 ) );
      float ned = max( dot( nPrik, LAMPE ), 0.0 );
      // Buen i hver prik: lysest på toppen og mørkere nede mellem dem
      float top = mix( 0.94, 0.74 + 0.30 * smoothstep( 0.35, 0.95, h ), fin );
      vec3 b = prik / vaegt * top * ( 0.34 + 0.72 * ned ) * min( lys * 1.02, vec3( 1.05 ) );
      farve = mix( farve, b, maatte );
      nVaad = normalize( mix( nGele, nPrik, maatte * 0.85 ) );
      glat = mix( 0.022, 0.12, maatte );
    }
    // Det våde: vinduet spejles, og lampen giver små blink på kanten af prikkerne
    vec3 d = reflect( -v, nVaad );
    float f = fresnel( dot( nVaad, v ) );
    farve += rum( d, glat ) * f * mix( 1.5, 1.0, maatte );
    farve += LAMPELYS * pow( max( dot( d, LAMPE ), 0.0 ), 90.0 ) * 0.30 * maatte * smoothstep( 0.02, 0.10, length( nVaad.xy ) );
    ${SLUTTEN}
  }`;

// Skålens plast: bagt med lysbrydning. Lidt spejling lagt oven i, så den lever, når kameraet flytter sig
const PLAST_KODE = /* glsl */ `
  ${FÆLLES}
  uniform sampler2D tKant;
  void main() {
    vec3 v = normalize( vSyn );
    vec3 n = normalize( vN );
    if ( !gl_FrontFacing ) n = -n;
    vec3 b = min( texture2D( tKant, vUv2 ).rgb, 0.8 );
    vec3 farve = b / ( 1.0 - b ) * PLASTLYS;
    farve = min( farve, vec3( 0.55 ) );
    farve += rum( reflect( -v, n ), 0.10 ) * min( fresnel( dot( n, v ) ), 0.3 ) * 0.8; // (uden loftet bliver omridset en stiplet, lys streg)
    ${SLUTTEN}
  }`.replace('PLASTLYS', '2.1');

// Podenålen: metal, der spejler rummet, lampen og bordet
const METAL_KODE = /* glsl */ `
  ${FÆLLES}
  void main() {
    vec3 v = normalize( vSyn );
    vec3 n = normalize( vN );
    vec3 d = reflect( -v, n );
    vec3 s = d.z > 0.0 ? rum( d, 0.35 ) * 1.6 + vec3( 0.16, 0.18, 0.21 ) * smoothstep( 0.0, 0.7, d.z ) : vec3( 0.02, 0.023, 0.028 );
    s += LAMPELYS * ( 1.6 * pow( max( dot( d, LAMPE ), 0.0 ), 22.0 ) + 0.22 * max( dot( n, LAMPE ), 0.0 ) );
    vec3 farve = min( vTone.rgb * s, vec3( 0.8 ) ) * mix( 0.25, 1.0, vTone.a ) * ( 0.25 + 0.9 * kegle( vP.xy ) );
    ${SLUTTEN}
  }`;

export async function hentPlade() {
  const [form, lys, kant] = await Promise.all([former(MAPPE, 'plade'), tekstur(MAPPE, 'plade-lys'), tekstur(MAPPE, 'plade-kant', true)]);
  kant.wrapS = THREE.RepeatWrapping;
  // kol: gitterets søjler. prikFarve: farverne efter antal fejl (PRIK_FARVE i plade.js)
  return ({ kol, prikFarve }) => {
    const gruppe = new THREE.Group();
    gruppe.name = 'plade-blender';
    const data = new Uint8Array(kol * kol * 4);
    const prikker = new THREE.DataTexture(data, kol, kol, THREE.RGBAFormat, THREE.UnsignedByteType);
    prikker.minFilter = THREE.LinearMipmapLinearFilter;
    prikker.magFilter = THREE.LinearFilter;
    prikker.generateMipmaps = true;
    prikker.needsUpdate = true;
    const fælles = { tLys: { value: lys }, uOpacitet: { value: 1 }, uOje: { value: new THREE.Vector3() }, uStoj: { value: hentStøj() } };
    const uPuls = { value: 0 };
    const uBaand = { value: Array.from({ length: OMRÅDER }, () => new THREE.Color()) };
    const lav = (kode, uniforms = {}, defines = {}) => {
      // Altid gennemsigtig, så den kan tone ind og ud uden en ny shader. Den skriver dybde, så væsken bagved ikke tegnes, hvor bordet dækker
      return new THREE.ShaderMaterial({ vertexShader: VERTEX, fragmentShader: kode, uniforms: { ...fælles, uModel: { value: new THREE.Matrix4() }, ...uniforms }, defines, transparent: true });
    };
    // Formerne ligger ned (y er op). Her står pladen op som i tegningen, og js/liv/plade.js vipper den
    const model = new THREE.Group();
    model.rotation.x = Math.PI / 2;
    gruppe.add(model);
    const bord = new THREE.Mesh(new THREE.PlaneGeometry(BORD_STØRRELSE, BORD_STØRRELSE), lav(BORD_KODE, {}, LAV_KVALITET ? {} : { KORN: 1 }));
    bord.name = 'bord';
    bord.position.z = BORD;
    gruppe.add(bord);
    const gele = lav(GELE_KODE, { tPrik: { value: prikker }, uBaand, uPrik: { value: prikFarve.map((f) => new THREE.Color(f)) }, uPuls, uKol: { value: kol } });
    // Rækkefølgen: det forreste først, så bordet kun regnes, hvor det kan ses
    const net = [sætForm(form, 'skaal', lav(PLAST_KODE, { tKant: { value: kant } }), model), sætForm(form, 'naal', lav(METAL_KODE, {}, { TONE: 1 }), model), sætForm(form, 'flade', gele.clone(), model), sætForm(form, 'gele', gele, model), bord];
    // (klonen har sin egen uModel, men skal dele resten)
    const u = net[2].material.uniforms;
    for (const [n, x] of Object.entries(gele.uniforms)) if (n !== 'uModel') u[n] = x;
    gruppe.updateMatrixWorld(true);
    const ind = gruppe.matrixWorld.clone().invert();
    net.forEach((m, i) => {
      m.material.uniforms.uModel.value.multiplyMatrices(ind, m.matrixWorld);
      m.renderOrder = 1 + i * 0.01; // (ringene, stregen og skiltet kommer efter, se klæd i plade.js)
      m.frustumCulled = false;
    });
    // Kameraets plads i pladens retninger (den, der tegnes først, sætter den)
    net[0].onBeforeRender = (_r, _s, kamera) => gruppe.worldToLocal(fælles.uOje.value.setFromMatrixPosition(kamera.matrixWorld));
    let ændret = false;
    return {
      gruppe,
      net, // (så deres shadere kan laves på forhånd, ét net ad gangen)
      // Prik i felt i: antal fejl, skala (0 er tom), hvor i feltet (0-1) og om den pulserer
      sæt(i, fejl, skala, x, y, puls = false) {
        const a = i * 4;
        data[a] = fejl + (puls ? PULS : 0);
        data[a + 1] = Math.min(255, Math.round((skala / VÆKST) * 255));
        data[a + 2] = Math.round(x * 255);
        data[a + 3] = Math.round(y * 255);
        ændret = true;
      },
      send() { if (ændret) prikker.needsUpdate = true; ændret = false; },
      sætPuls(x) { uPuls.value = x; },
      sætBånd(farver) { farver.forEach((f, i) => uBaand.value[i].set(f)); },
      sætSynlighed(a) { fælles.uOpacitet.value = a; },
      prik: (i) => ({ fejl: data[i * 4] & 7, puls: data[i * 4] >= PULS, skala: (data[i * 4 + 1] / 255) * VÆKST }), // (til testen)
      teksturer: [lys, kant, prikker],
    };
  };
}
