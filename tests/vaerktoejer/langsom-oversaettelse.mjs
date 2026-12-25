// Efterligner en browser, der oversætter shadere i baggrunden (KHR_parallel_shader_compile, fx Chrome og Edge på Windows). Bruges med side.addInitScript.
// linse, andre: så mange ms tager lysbøjningens shader (uKameraVerden) og de andre. Bruges et program, før det er klar, venter siden på det, og det
// skrives i window.langsomHak. Den samme tekst igen er klar med det samme, som i browserens eget lager.
export function langsomOversættelse({ linse, andre }) {
  const KLAR = 0x91b1, P = WebGL2RenderingContext.prototype, kendt = new Map(), hak = (window.langsomHak = []);
  const { getExtension, getSupportedExtensions, shaderSource, attachShader, linkProgram, getProgramParameter } = P;
  P.getExtension = function (navn) { return navn === 'KHR_parallel_shader_compile' ? { COMPLETION_STATUS_KHR: KLAR } : getExtension.call(this, navn); };
  P.getSupportedExtensions = function () { return [...getSupportedExtensions.call(this), 'KHR_parallel_shader_compile']; };
  P.shaderSource = function (s, tekst) { s.tekst = tekst; shaderSource.call(this, s, tekst); };
  P.attachShader = function (p, s) { p.tekst = (p.tekst ?? '') + s.tekst; attachShader.call(this, p, s); };
  P.linkProgram = function (p) {
    linkProgram.call(this, p);
    p.erLinse = /uKameraVerden/.test(p.tekst);
    p.klarVed = Math.min(kendt.get(p.tekst) ?? Infinity, performance.now() + (p.erLinse ? linse : andre));
    kendt.set(p.tekst, p.klarVed);
  };
  const vent = (p) => {
    const nu = performance.now();
    if (!p?.klarVed || nu >= p.klarVed) return;
    if (p.klarVed - nu > 100) { const t = window.atomlabTest?.introtur?.tilstand(); hak.push({ ms: Math.round(p.klarVed - nu), navn: p.erLinse ? 'linsen' : 'en anden', scene: t?.id, fase: t?.fase }); }
    while (performance.now() < p.klarVed);
  };
  P.getProgramParameter = function (p, hvad) { if (hvad === KLAR) return performance.now() >= (p.klarVed ?? 0); vent(p); return getProgramParameter.call(this, p, hvad); };
  for (const navn of ['getUniformLocation', 'getActiveUniform', 'getAttribLocation', 'getActiveAttrib', 'getProgramInfoLog', 'useProgram']) {
    const gammel = P[navn];
    P[navn] = function (p, ...mere) { vent(p); return gammel.call(this, p, ...mere); };
  }
}
