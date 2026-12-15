// Levende tal (stilguiden A10, jeres ønske 14. december 2026): Tal, der skifter, mens man ser på dem, står stille.
// (a) Cifrene har samme bredde (CSS-klassen .levende-tal i style.css), (b) boksen har en fast bredde, og den faste tekst
// og enheden står samme sted (kun .lt-tal skifter), (c) en fast form inden for en enhed og skift af enhed med hysterese,
// (d) teksten skifter højst ca. 4 gange i sekundet (lavRytme). Ingen Three.js og ingen DOM, så det kan testes i Node.

// Hvor tit et levende tal højst skifter (gange i sekundet)
export const SKIFT_PR_S = 4;

// Rytmen: kald med dt (s) hvert billede. Svarer true, når teksten må skifte (højst hz gange i sekundet).
// nulstil() lader den næste skifte med det samme (når tallet vises igen, eller en test stiller tiden).
export function lavRytme(hz = SKIFT_PR_S) {
  let ur = Infinity;
  const r = (dt) => {
    ur += dt;
    if (ur < 1 / hz) return false;
    ur = 0;
    return true;
  };
  r.nulstil = () => { ur = Infinity; };
  return r;
}

// Vælger enhed med hysterese: grænser er stigende (fx [1e6, 1e9]), og svaret er et trin 0..grænser.length.
// Op går det ved grænsen, ned først under hysterese × grænsen, så tallet ikke vipper frem og tilbage ved grænsen.
export function vælgTrin(værdi, grænser, forrige = -1, hysterese = 0.9) {
  let trin = 0;
  while (trin < grænser.length && værdi >= grænser[trin]) trin++;
  if (forrige > trin && værdi >= grænser[forrige - 1] * hysterese) return forrige;
  return trin;
}

// Et tal med et fast antal decimaler på dansk (1.234,5)
export const fastTal = (x, decimaler = 0) =>
  x.toLocaleString('da-DK', { minimumFractionDigits: decimaler, maximumFractionDigits: decimaler });

// Fylder et heltal op til et fast antal cifre med et tal-mellemrum (U+2007, lige så bredt som et ciffer med
// tabular-nums), så fx "8 min  4 s" og "8 min 14 s" står ens uden et nul foran
export const fyld = (n, cifre) => String(n).padStart(cifre, '\u2007');

// En afstand i km i to dele, så tallet kan stå i sit eget felt: { tal, enhed, trin } (dykket i Asteroidebæltet og
// "Til Jorden" i overblikkets tur). Fast form inden for en enhed: km med to betydende cifre ("48.000", højst
// "990.000"), mio. og mia. km altid med én decimal ("2,9", "12,0"). forrige: trinet sidst (0 km, 1 mio., 2 mia.), så
// enheden skifter med hysterese (op ved 1 mio. km, ned først under 0,9 mio. km).
export function afstandDele(km, forrige = -1) {
  const trin = vælgTrin(km, [1e6, 1e9], forrige);
  if (trin === 2) return { tal: fastTal(km / 1e9, 1), enhed: 'mia. km', trin };
  if (trin === 1) return { tal: fastTal(km / 1e6, 1), enhed: 'mio. km', trin };
  if (km >= 100) {
    const e = 10 ** (Math.floor(Math.log10(km)) - 1); // to betydende cifre
    return { tal: fastTal(Math.min(Math.round(km / e) * e, 990000)), enhed: 'km', trin };
  }
  return { tal: String(Math.max(1, Math.round(km))), enhed: 'km', trin };
}

// Deler en færdig tekst, der starter med et tal, i tallet og resten: "1.234 km" og "36 m over isen"
export function delTal(tekst) {
  const m = /^([\d.,−-]+) (.*)$/.exec(tekst);
  return m ? { tal: m[1], enhed: m[2] } : { tal: tekst, enhed: '' };
}

// Skriver et levende tal i en boks: den faste tekst (kan være tom), tallet og enheden i hver sit felt (klassen
// levende-tal og felterne lt-fast, lt-tal og lt-enhed i style.css, bredderne med --lt-tal og --lt-enhed). Kun det, der er
// ændret, skrives, og boksens textContent er den samme tekst med almindelige mellemrum ("Til Jorden: 19.000 km").
export function sætLevende(el, fast, tal, enhed = '') {
  let f = el.querySelector(':scope > .lt-fast'), t = el.querySelector(':scope > .lt-tal');
  if (!t || Boolean(f) !== Boolean(fast)) {
    el.classList.add('levende-tal');
    el.innerHTML = `${fast ? '<span class="lt-fast"></span> ' : ''}<span class="lt-tal"></span> <span class="lt-enhed"></span>`;
    f = el.querySelector(':scope > .lt-fast');
    t = el.querySelector(':scope > .lt-tal');
  }
  const e = el.querySelector(':scope > .lt-enhed');
  if (f && f.textContent !== fast) f.textContent = fast;
  if (t.textContent !== tal) t.textContent = tal;
  if (e.textContent !== enhed) e.textContent = enhed;
}
