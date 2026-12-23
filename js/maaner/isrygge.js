// Isryggene på Europa på mellemafstand (spor Måner, 23. december 2026, docs/kode/maaner-staa.md, "Mellemskalaen").
// Europas is er dækket af lange, næsten lige rygge og revner, der krydser hinanden. Før blev de tegnet med støj
// (1 - |2 · støj - 1|), men den linje er en højdekurve i støjen, og højdekurver slynger sig og lukker sig, så isen
// lignede en labyrint set fra 1.200-200 m. Her er hver ryg i stedet sin egen linje: Isen deles i bånd på tværs af en fast
// retning, og hvert bånd har højst én ryg med sin egen plads, bredde og længde. Så kan ryggene ikke lukke sig til ringe.
// De fleste er dobbelte (to kamme med en rende imellem, som Galileo så dem), og nogle er revner. Tegnet af os.
//
// ryg(en, dx, dy, ret, afst, nr) giver hældningen (dh/døst, dh/dnord), lysstyrken (-1 til 1) og, hvor meget af jorden
// ryggen dækker (0-1). dx og dy er dFdx(en) og dFdy(en), ret er retningen langs ryggene (længde 1), afst m mellem dem.
// Skal stå efter hash4 og stoej.
export const RYG_GLSL = /* glsl */ `
  vec4 ryg(vec2 en, vec2 dx, vec2 dy, vec2 ret, float afst, float nr) {
    vec2 tv = vec2(-ret.y, ret.x);
    // Hvor meget af et bånd en skærmpixel dækker på tværs af ryggene (langs dem må den gerne være lang)
    float px = (abs(dot(dx, tv)) + abs(dot(dy, tv))) / afst;
    if (px > 0.35) return vec4(0.0);
    vec2 q = vec2(dot(en, ret), dot(en, tv)) / afst + nr * 37.3;
    // Næsten lige: bugter på op til ca. 1 bånd over ca. 20 båndbredder
    float y = q.y + 2.2 * stoej(vec2(q.x * 0.05, q.y * 0.07));
    float c = floor(y);
    vec4 h = hash4(vec2(c, nr * 5.7 + 0.5));
    float b = 0.12 + 0.2 * h.x * h.x;                 // ryggens halve bredde (i bånd)
    float a = (y - c - 0.5 - (h.y - 0.5) * (0.9 - 2.0 * b)) / b;
    float u = a * a;
    if (u >= 1.0) return vec4(0.0);
    // Hver ryg er 10-40 bånd lang og toner ud i enderne
    float vis = smoothstep(0.38, 0.62, stoej(vec2(q.x * 0.06 + h.z * 91.0, c + 0.5))) * (1.0 - smoothstep(0.35 * b, 0.95 * b, px));
    bool revne = h.w > 0.72;
    // Tværsnittet H = (1 - u)² (k0 + k1 u): to kamme med en rende (k1 > 0) eller én kam
    // (langt væk bliver de to kamme til én, før de er så smalle, at de flimrer)
    float en1 = h.w > 0.5 ? 1.0 : smoothstep(0.15 * b, 0.4 * b, px);
    float k0 = mix(0.25, 0.7, en1), k1 = mix(2.4, 0.0, en1);
    float H = (1.0 - u) * (1.0 - u) * (k0 + k1 * u);
    float dH = (1.0 - u) * (k1 - 2.0 * k0 - 3.0 * k1 * u) * 2.0 * a;
    float s = revne ? -0.8 : 1.0;
    return vec4(tv * dH * s * vis, (revne ? -H : 1.6 * H - 0.25) * vis, vis * (1.0 - u * u));
  }`;
