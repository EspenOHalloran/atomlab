// Den smarte rullebjælke i bøgerne (jeres ønske 11. december 2026): Når et opslag (eller en del af det) har mere, end der
// er plads til i højden, får det
//   - en tynd, diskret bjælke i bogens blæk ved højre kant (kan trækkes med musen),
//   - en blød toning nederst og en lille "mere ↓", der forsvinder, når man er nået til bunden,
//   - en toning øverst, når man har rullet ned.
// Kan det hele ses, er der ingenting. Selve rulningen er browserens egen (hjul, touch, tastatur), så den virker overalt.
// Bjælken er et lag (.bog-rul) lige efter det element, der ruller, med position: absolute målt fra samme offsetParent.
// Så ruller laget med, når et omgivende element ruller (bogen på højkant), og det klippes af bogens kant. Laget er uden for
// gitteret og tager ingen plads. Kun transform og opacity, mens man ruller.

// De elementer i bogen, der kan rulle lodret (bladet, der vendes, er en kopi og tælles ikke med)
const RULLERE = '.bog-ramme, .bs-tekst, .bs-ark, .lg-sat, .tg-side, .bog-scene.tg-felt, .bog-scene.ag-felt';
const MINDST = 28; // px: bjælkens mindste længde
const KANT = 2; // px: så meget mere skal der være, før det tæller

export function lavRulning(rod, { rolig = false } = {}) {
  const lag = new Map(); // element → { el, lag, tommel, mere, rulle }
  let venter = false, levende = true;

  const kanRulle = (el) => {
    const o = getComputedStyle(el).overflowY;
    return (o === 'auto' || o === 'scroll') && el.scrollHeight - el.clientHeight > KANT && el.clientHeight > 40;
  };

  function nyt(el) {
    const l = document.createElement('div');
    l.className = 'bog-rul';
    l.setAttribute('aria-hidden', 'true');
    l.hidden = true; // til placer() har målt, at der er mere at se
    l.dataset.rulFor = el.classList.contains('bog-ramme') ? 'ramme' : [...el.classList][0];
    l.innerHTML = '<div class="bog-rul-op"></div><div class="bog-rul-ned"></div><div class="bog-rul-spor"><div class="bog-rul-tommel"></div></div><span class="bog-rul-mere">mere ↓</span>';
    el.after(l);
    const x = { el, lag: l, spor: l.querySelector('.bog-rul-spor'), tommel: l.querySelector('.bog-rul-tommel'), vises: false };
    // Rulningen: kun bjælken og toningerne flyttes (højst én gang pr. billede)
    let r = false;
    x.rulle = () => {
      if (r) return;
      r = true;
      requestAnimationFrame(() => { r = false; if (levende) placer(x, false); });
      l.classList.add('bog-rul-rører');
      clearTimeout(x.hvile);
      x.hvile = setTimeout(() => l.classList.remove('bog-rul-rører'), 900);
    };
    el.addEventListener('scroll', x.rulle, { passive: true });
    // Træk i bjælken med musen (eller fingeren): bjælkens plads svarer til en plads i teksten
    x.tommel.addEventListener('pointerdown', (h) => {
      if (h.button > 0) return;
      h.preventDefault();
      h.stopPropagation();
      const start = { y: h.clientY, top: el.scrollTop };
      const sporH = x.spor.clientHeight, tH = x.tommel.offsetHeight;
      const forhold = (el.scrollHeight - el.clientHeight) / Math.max(1, sporH - tH);
      x.tommel.setPointerCapture(h.pointerId);
      l.classList.add('bog-rul-træk');
      const flyt = (e) => { el.scrollTop = start.top + (e.clientY - start.y) * forhold; };
      const slip = () => {
        l.classList.remove('bog-rul-træk');
        x.tommel.removeEventListener('pointermove', flyt);
        x.tommel.removeEventListener('pointerup', slip);
        x.tommel.removeEventListener('pointercancel', slip);
      };
      x.tommel.addEventListener('pointermove', flyt);
      x.tommel.addEventListener('pointerup', slip);
      x.tommel.addEventListener('pointercancel', slip);
    });
    størrelse?.observe(el);
    for (const b of el.children) if (!b.classList.contains('bog-rul')) størrelse?.observe(b);
    lag.set(el, x);
    return x;
  }

  function fjernEt(x) {
    x.el.removeEventListener('scroll', x.rulle);
    clearTimeout(x.hvile);
    størrelse?.unobserve(x.el);
    x.lag.remove();
    x.el.classList.remove('bog-rul-plads');
    lag.delete(x.el);
  }

  // Lagets plads og størrelse (målt) og bjælkens plads (af rulningen)
  function placer(x, mål = true) {
    const { el, lag: l } = x;
    const ja = el.isConnected && kanRulle(el);
    if (ja !== x.vises) {
      x.vises = ja;
      l.hidden = !ja;
      // Tekstsøjlen får en smal margen til højre, så bjælken ikke står oven i kasserne (CSS: .bog-rul-plads)
      el.classList.toggle('bog-rul-plads', ja);
    }
    if (!ja) return;
    if (mål) {
      // Samme offsetParent som elementet (laget står lige efter det), så tallene passer direkte
      Object.assign(l.style, { top: `${el.offsetTop}px`, left: `${el.offsetLeft}px`, width: `${el.offsetWidth}px`, height: `${el.offsetHeight}px` });
    }
    const max = el.scrollHeight - el.clientHeight;
    const top = Math.max(0, Math.min(max, el.scrollTop));
    l.classList.toggle('bog-rul-har-op', top > KANT);
    l.classList.toggle('bog-rul-har-ned', max - top > KANT);
    const sporH = x.spor.clientHeight || el.clientHeight;
    const tH = Math.max(MINDST, Math.round(sporH * el.clientHeight / el.scrollHeight));
    x.tommel.style.height = `${tH}px`;
    x.tommel.style.transform = `translateY(${Math.round((sporH - tH) * (max ? top / max : 0))}px)`;
  }

  // Find de elementer, der ruller nu (et nyt opslag, en gåde, der skifter klasse, en boks, der åbnes)
  function skan() {
    venter = false;
    if (!levende) return;
    const nu = new Set([rod.querySelector(':scope > .bog-ramme'), ...rod.querySelectorAll(':scope > .bog-ramme :is(' + RULLERE + ')')].filter(Boolean));
    for (const [el, x] of lag) if (!nu.has(el) || !el.isConnected) fjernEt(x);
    for (const el of nu) {
      if (el.closest('.bog-blad')) continue;
      const x = lag.get(el) ?? nyt(el);
      // Laget skal stå lige efter elementet (et opslag, der skifter, kan have flyttet det)
      if (x.el.nextElementSibling !== x.lag) x.el.after(x.lag);
      for (const b of el.children) if (!b.classList.contains('bog-rul')) størrelse?.observe(b);
      placer(x);
    }
  }
  const senere = () => { if (!venter) { venter = true; requestAnimationFrame(skan); } };
  const størrelse = typeof ResizeObserver === 'function' ? new ResizeObserver(senere) : null;
  const ændring = new MutationObserver((liste) => {
    // Ændringer inde i selve lagene (bjælkens højde og plads) tæller ikke
    if (liste.some((m) => !m.target.closest?.('.bog-rul'))) senere();
  });
  ændring.observe(rod, { childList: true, subtree: true, attributes: true, attributeFilter: ['open', 'class', 'hidden'] });
  addEventListener('resize', senere);
  // Billeder, der hentes (siderne fra bøgerne), gør opslaget højere
  rod.addEventListener('load', senere, true);
  if (rolig) rod.classList.add('bog-rul-rolig');
  skan();

  return {
    skan,
    // Til testene: hvert element, der kan rulle nu, med om der er mere under og over
    tilstand: () => [...lag.values()].filter((x) => x.vises).map((x) => ({
      hvor: x.lag.dataset.rulFor,
      ned: x.lag.classList.contains('bog-rul-har-ned'),
      op: x.lag.classList.contains('bog-rul-har-op'),
      mere: getComputedStyle(x.lag.querySelector('.bog-rul-mere')).opacity,
      tommel: x.tommel.getBoundingClientRect().height,
    })),
    fjern() {
      levende = false;
      ændring.disconnect();
      størrelse?.disconnect();
      removeEventListener('resize', senere);
      rod.removeEventListener('load', senere, true);
      for (const x of [...lag.values()]) fjernEt(x);
      rod.classList.remove('bog-rul-rolig');
    },
  };
}
