// De formindskede udgaver (mipmaps) af et højdekort i to bytes, regnet af højden selv (23. december 2026).
// Højden ligger i rød (den store del) og grøn (den lille del). Grafikkortets egen generateMipmap tager middel af hver byte
// for sig og runder af, så højden bliver op til 128 trin forkert i niveau 1 (256 i niveau 2), hvor den øverste byte
// skifter. I lyset ses det som riller og kurver, der følger højden (Olympus Mons, Mount Sharp i Gale, Occator, se
// docs/erfaringer/rodaarsager-grafik.md). Her læses fire punkter fra niveauet før som ét tal, og middel af dem skrives i
// to bytes igen. Det er lige så glat langt væk som før og rigtigt på under ét trin pr. niveau.
// Kortkøen (kortkoe.js) kalder det, hver gang et højdekort er lagt i grafikkortet. Hvert niveau tegnes i en lille
// tekstur for sig og kopieres ind, så kortet aldrig læses og tegnes i på samme tid (det kan nogle grafikkort ikke lide).

const VERTEX = `#version 300 es
void main() { gl_Position = vec4(vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2.0 - 1.0, 0.0, 1.0); }`;
const FRAGMENT = `#version 300 es
precision highp float;
precision highp int;
uniform highp sampler2D kort;
uniform int niveau; // det, der læses fra
out vec4 ud;
int hoejde(ivec2 p) {
  ivec2 v = ivec2(texelFetch(kort, min(p, textureSize(kort, niveau) - 1), niveau).rg * 255.0 + 0.5);
  return v.x * 256 + v.y;
}
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy) * 2;
  int h = (hoejde(p) + hoejde(p + ivec2(1, 0)) + hoejde(p + ivec2(0, 1)) + hoejde(p + ivec2(1, 1)) + 2) / 4;
  ud = vec4(float(h / 256) / 255.0, float(h % 256) / 255.0, 0.0, 1.0);
}`;

const lavet = new WeakMap(); // gl → { program, kort, niveau } (laves igen, hvis grafikkortet har mistet dem)
function program(gl) {
  const x = lavet.get(gl);
  if (x && gl.isProgram(x.program)) return x;
  const p = gl.createProgram();
  for (const [type, kode] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, kode);
    gl.compileShader(s);
    gl.attachShader(p, s);
    gl.deleteShader(s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { gl.deleteProgram(p); return null; }
  const ny = { program: p, kort: gl.getUniformLocation(p, 'kort'), niveau: gl.getUniformLocation(p, 'niveau') };
  lavet.set(gl, ny);
  return ny;
}

// Regn niveauerne i teksturen tex (RG8, b × h, med plads til alle niveauer). Alt i gl sættes tilbage, så Three.js ikke
// mærker det. Giver false, hvis det ikke kan lade sig gøre (så bliver grafikkortets egne niveauer).
export function højdeMips(gl, tex, b, h) {
  const p = program(gl);
  if (!p) return false;
  const nu = (x) => gl.getParameter(x);
  const før = {
    program: nu(gl.CURRENT_PROGRAM), tegn: nu(gl.DRAW_FRAMEBUFFER_BINDING), læs: nu(gl.READ_FRAMEBUFFER_BINDING), felt: nu(gl.VIEWPORT),
    vao: nu(gl.VERTEX_ARRAY_BINDING), enhed: nu(gl.ACTIVE_TEXTURE), kort: nu(gl.TEXTURE_BINDING_2D), maske: nu(gl.COLOR_WRITEMASK), sampler: nu(gl.SAMPLER_BINDING),
  };
  const til = [gl.BLEND, gl.DEPTH_TEST, gl.SCISSOR_TEST, gl.CULL_FACE, gl.STENCIL_TEST, gl.RASTERIZER_DISCARD].filter((x) => gl.isEnabled(x));
  for (const x of til) gl.disable(x);
  const mål = gl.createTexture(), ramme = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, mål);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RG8, Math.max(1, b >> 1), Math.max(1, h >> 1));
  gl.bindFramebuffer(gl.FRAMEBUFFER, ramme);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, mål, 0);
  const klar = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  if (klar) {
    gl.colorMask(true, true, true, true);
    gl.bindVertexArray(null);
    gl.bindSampler(før.enhed - gl.TEXTURE0, null);
    gl.useProgram(p.program);
    gl.uniform1i(p.kort, før.enhed - gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    for (let i = 1; Math.max(b, h) >> i > 0; i++) {
      const bi = Math.max(1, b >> i), hi = Math.max(1, h >> i);
      gl.viewport(0, 0, bi, hi);
      gl.uniform1i(p.niveau, i - 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.copyTexSubImage2D(gl.TEXTURE_2D, i, 0, 0, 0, 0, bi, hi);
    }
  }
  gl.bindTexture(gl.TEXTURE_2D, før.kort);
  gl.bindSampler(før.enhed - gl.TEXTURE0, før.sampler);
  gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, før.tegn);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, før.læs);
  gl.deleteFramebuffer(ramme);
  gl.deleteTexture(mål);
  gl.viewport(...før.felt);
  gl.bindVertexArray(før.vao);
  gl.useProgram(før.program);
  gl.colorMask(...før.maske);
  for (const x of til) gl.enable(x);
  return klar;
}
