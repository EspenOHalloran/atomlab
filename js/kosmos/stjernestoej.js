// Støj og bobler til stjernernes overflade (GLSL). Fælles for Solen (solen.js) og kæmpestjernen i Supernova (kaempestjerne.js).
// Flyttet hertil fra solen.js 25. december 2026 uden at ændre et tegn, så Solen ser ud som før.
// hash1/hash3: tilfældige tal, stoej: blød støj (0 til 1), celle: bobler med render imellem (Voronoi).

export const STJERNE_STØJ = `  vec3 hash3(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.xxy + p.yxx) * p.zyx);
  }
  float hash1(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float stoej(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash1(i), hash1(i + vec3(1, 0, 0)), f.x), mix(hash1(i + vec3(0, 1, 0)), hash1(i + vec3(1, 1, 0)), f.x), f.y),
               mix(mix(hash1(i + vec3(0, 0, 1)), hash1(i + vec3(1, 0, 1)), f.x), mix(hash1(i + vec3(0, 1, 1)), hash1(i + vec3(1, 1, 1)), f.x), f.y), f.z);
  }
  // Cellestøj: afstanden til det nærmeste og det næstnærmeste punkt og et tal for den nærmeste celle (dens lysstyrke).
  // Punkterne bevæger sig langsomt, så cellerne ændrer sig.
  // Kun de 8 nærmeste celler (før 27, som hakkede på tabletten tæt på, 22. december 2026). Punkterne flytter sig højst
  // UDSVING fra cellens midte, så alle andre er mindst 1 - UDSVING væk. Afstandene har det tal som loft, og derfor giver
  // de 8 præcis det samme som 27 (regnet efter i Node: uden loftet er der revner i 3,6 % af punkterne).
  #ifdef GAMLE_KORN
    #define UDSVING 0.38
    #define FRA -1
    #define LOFT 8.0
    #define RYK 0.0
    #define RENDE 0.45
  #else
    #define UDSVING 0.24
    #define FRA 0
    #define LOFT 0.5776 // (1 - UDSVING) i anden
    #define RYK 0.5
    #define RENDE 0.47
  #endif
  vec3 celle(vec3 p, float t) {
    vec3 i = floor(p - RYK);
    vec3 f = p - i;
    float d1 = LOFT;
    float d2 = LOFT;
    float id = 0.0;
    for (int z = FRA; z <= 1; z++)
    for (int y = FRA; y <= 1; y++)
    for (int x = FRA; x <= 1; x++) {
      vec3 g = vec3(float(x), float(y), float(z));
      vec3 h = hash3(i + g);
      vec3 r = g + 0.5 + UDSVING * sin(t * (0.6 + 0.5 * h) + 6.2831 * h) - f;
      float d = dot(r, r);
      if (d < d1) { d2 = d1; d1 = d; id = h.z; } else if (d < d2) { d2 = d; }
    }
    return vec3(sqrt(vec2(d1, d2)), id);
  }
`;
