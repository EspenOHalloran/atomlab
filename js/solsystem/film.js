// Filmen over Olympus Mons (docs/plan-olympus-film.md, docs/kode/mars.md): dækker hele skærmen og hentes først, når man
// trykker på knappen ved Olympus Mons (js/kosmos/mars.js, som også først henter dette modul dér). Filmen hentes helt, før
// den starter, så den ikke går i stå, og så man kan spole. Imens tegnes scenen ikke (holdTegning i js/scene3d.js).
// Lukkes med knappen, Escape, tilbage-knappen, og når man skifter skærm.
import { LAV_KVALITET, ROLIG, holdTegning } from '../scene3d.js';
import { lyd, lydErTændt, skiftLyd } from '../lyd.js';
import { MAPPE } from './hent.js';
import { lavFilmlyd } from './filmlyd.js';
import { LÆNGDE, FILER, TITEL, ÆRLIGT, KILDE, tekstVed } from '../data/olympus-film.js';

const RO = 2600; // ms: så længe står knapperne fremme, når man ikke rører noget
const tegn = (d, fyld = '') => `<svg viewBox="0 0 24 24" aria-hidden="true"${fyld}>${d}</svg>`;
const IKON = {
  spil: tegn('<path d="M7 4l13 8-13 8z"/>', ' class="fyldt"'),
  pause: tegn('<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>', ' class="fyldt"'),
  luk: tegn('<path d="M5 5l14 14M19 5L5 19"/>'),
  lydTil: tegn('<path d="M3 9.5h3.5L12 5v14l-5.5-4.5H3z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.3 6.2a8.2 8.2 0 0 1 0 11.6"/>'),
  lydFra: tegn('<path d="M3 9.5h3.5L12 5v14l-5.5-4.5H3z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>'),
};
const tal = (s) => `0:${String(Math.floor(s)).padStart(2, '0')}`;
export const filmFil = () => (LAV_KVALITET ? FILER.lille : FILER.stor);

let åben = null; // det, der hører til filmen, mens den er åben

export function åbnFilm() {
  if (åben) return;
  const før = document.activeElement;
  const lag = document.createElement('div');
  lag.id = 'film';
  lag.setAttribute('role', 'dialog');
  lag.setAttribute('aria-modal', 'true');
  lag.setAttribute('aria-label', 'Filmen over Olympus Mons');
  lag.innerHTML = `
    <div class="film-billede">
      <video playsinline muted preload="auto" disablepictureinpicture></video>
      <p class="film-titel" aria-hidden="true">${TITEL}</p>
      <p class="film-tekst" aria-live="polite"></p>
    </div>
    <div class="film-kort">
      <div class="film-venter"><h3>Olympus Mons</h3><p class="film-status" role="status"></p><div class="henter-bjaelke"><div class="film-fyld"></div></div></div>
      <div class="film-slut" hidden><h3>Ærligt talt</h3><p>${ÆRLIGT}</p><p class="film-kilde">${KILDE}</p></div>
      <div class="film-valg"></div>
    </div>
    <div class="film-bund">
      <button class="knap film-spil"></button>
      <input type="range" min="0" max="${LÆNGDE}" step="0.1" value="0" aria-label="Spol i filmen">
      <span class="film-tid">0:00 / ${tal(LÆNGDE)}</span>
      <button class="knap film-ærligt">Ærligt talt</button>
    </div>
    <button class="knap film-lyd"></button>
    <button class="knap film-luk" title="Luk filmen" aria-label="Luk filmen">${IKON.luk}</button>`;
  document.body.append(lag);
  const $ = (v) => lag.querySelector(v);
  const video = $('video');
  const stop = new AbortController(); // lytterne og hentningen stopper, når filmen lukkes
  const med = { signal: stop.signal };
  // Resten af siden kan ikke nås med tastaturet, mens filmen dækker den
  const skjulte = [...document.body.children].filter((el) => el !== lag && !el.inert);
  for (const el of skjulte) el.inert = true;
  let adresse = null, roTimer = 0, billedNr = 0;
  const filmlyd = lavFilmlyd();
  filmlyd.klargør(); // (her, i trykket på "Se filmen")
  åben = { lag, video, luk, filmlyd };
  holdTegning(true);
  if (!history.state?.atomlabFilm) history.pushState({ atomlabFilm: true }, ''); // så tilbage-knappen lukker filmen

  // ---------- Hentningen ----------
  async function hentFilm() {
    const fil = filmFil();
    const status = $('.film-status');
    const vis = (b) => {
      status.textContent = `Henter filmen … ${Math.min(fil.mb, Math.round(b / 1e6))} af ${fil.mb} MB`;
      $('.film-fyld').style.width = `${Math.min(100, b / fil.mb / 1e4)}%`;
    };
    tilstand('henter');
    vis(0);
    try {
      const svar = await fetch(new URL(fil.fil, MAPPE), med);
      if (!svar.ok) throw new Error(`${svar.status} ${fil.fil}`);
      const læser = svar.body.getReader();
      const dele = [];
      for (let n = 0; ;) {
        const { done, value } = await læser.read();
        if (done) break;
        dele.push(value);
        vis(n += value.length);
      }
      if (stop.signal.aborted) return;
      adresse = URL.createObjectURL(new Blob(dele, { type: 'video/mp4' }));
      video.src = adresse;
      await new Promise((ja, nej) => {
        video.addEventListener('loadeddata', ja, { once: true, ...med });
        video.addEventListener('error', () => nej(new Error('filmen kan ikke afspilles')), { once: true, ...med });
      });
    } catch (fejl) {
      if (stop.signal.aborted) return;
      console.warn(fejl.message);
      if (adresse) URL.revokeObjectURL(adresse);
      adresse = null;
      video.removeAttribute('src');
      tilstand('fejl');
      status.textContent = 'Filmen kunne ikke hentes. Tjek forbindelsen til nettet, og prøv igen.';
      return;
    }
    tilstand('klar');
    if (!ROLIG) spil(); // (med "reducer bevægelse" starter den først, når man trykker)
  }

  // ---------- Det, man ser ----------
  // henter, fejl, klar (filmen ses) eller slut (kortet "Ærligt talt", også midt i filmen)
  function tilstand(navn) {
    lag.dataset.tilstand = navn;
    $('.film-venter').hidden = navn === 'slut';
    $('.film-slut').hidden = navn !== 'slut';
    const valg = $('.film-valg');
    valg.replaceChildren();
    const knap = (tekst, klasse, gør) => {
      const b = Object.assign(document.createElement('button'), { className: `knap ${klasse}`, textContent: tekst });
      b.addEventListener('click', () => { lyd.klik(); gør(); });
      valg.append(b);
    };
    if (navn === 'fejl') knap('Prøv igen', 'film-vigtig', hentFilm);
    if (navn === 'slut') {
      if (video.ended) knap('Se den igen', 'film-vigtig', () => { video.currentTime = 0; spil(); });
      else knap('Se videre', 'film-vigtig', spil);
      knap('Tilbage til Mars', '', () => luk());
    }
    visKnap();
    visTid();
  }
  function visKnap() {
    const b = $('.film-spil');
    b.innerHTML = video.paused ? IKON.spil : IKON.pause;
    b.title = video.paused ? 'Afspil (mellemrum)' : 'Pause (mellemrum)';
    b.setAttribute('aria-label', b.title);
    rør();
  }
  function visTid() {
    const t = video.currentTime;
    $('input').value = t;
    $('.film-tid').textContent = `${tal(Math.min(t, LÆNGDE))} / ${tal(LÆNGDE)}`;
    const tekst = $('.film-tekst');
    const ny = lag.dataset.tilstand === 'klar' ? tekstVed(t) : '';
    tekst.classList.toggle('vist', Boolean(ny));
    if (ny && tekst.textContent !== ny) tekst.textContent = ny; // (den gamle tekst bliver stående, mens den toner ud)
    $('.film-titel').classList.toggle('vist', lag.dataset.tilstand === 'klar' && t > 0.2 && t < 2);
  }
  // Filmen dækker lydknappen i toplinjen, så den har sin egen. Indstillingen er den samme, og de andre knapper følger med
  function visLyd() {
    const til = lydErTændt(), b = $('.film-lyd');
    b.innerHTML = til ? IKON.lydTil : IKON.lydFra;
    b.title = til ? 'Slå lyden fra' : 'Slå lyden til';
    b.setAttribute('aria-label', b.title);
    for (const knap of document.querySelectorAll('[data-lyd-knap], #knapLyd')) knap.textContent = til ? '🔊' : '🔇';
  }
  // Knapperne toner væk, mens filmen kører, og kommer frem, så snart man rører skærmen
  function rør() {
    lag.classList.remove('ro');
    clearTimeout(roTimer);
    roTimer = setTimeout(() => { if (!video.paused) lag.classList.add('ro'); }, RO);
  }

  // ---------- Afspil, spol og luk ----------
  function spil() {
    if (!adresse) return;
    if (video.ended) video.currentTime = 0;
    tilstand('klar');
    video.play().then(visKnap, visKnap); // (må browseren ikke starte den selv, står afspil-knappen der)
  }
  function skift() {
    if (!adresse) return;
    if (video.paused) spil();
    else video.pause();
  }
  function spol(t) {
    if (!adresse) return;
    video.currentTime = Math.max(0, Math.min(LÆNGDE, t));
    if (lag.dataset.tilstand === 'slut') tilstand('klar');
    visTid();
    rør();
  }
  function ærligt() {
    video.pause();
    tilstand('slut');
    $('.film-valg .knap').focus();
  }
  // fraHistorik: man trykkede tilbage eller skiftede skærm, så historikken er allerede flyttet
  function luk(fraHistorik = false) {
    if (!åben) return;
    if (!fraHistorik && history.state?.atomlabFilm) {
      history.back(); // popstate lukker filmen lige efter
      return;
    }
    åben = null;
    stop.abort();
    clearTimeout(roTimer);
    cancelAnimationFrame(billedNr);
    filmlyd.luk();
    video.pause();
    video.removeAttribute('src');
    video.load(); // (slipper videoens hukommelse)
    if (adresse) URL.revokeObjectURL(adresse);
    lag.remove();
    for (const el of skjulte) el.inert = false;
    holdTegning(false);
    if (før?.isConnected) før.focus({ preventScroll: true });
  }

  for (const h of ['play', 'pause']) video.addEventListener(h, visKnap, med);
  video.addEventListener('ended', ærligt, med);
  const følg = () => {
    visTid();
    // (readyState under 3: filmen er gået i stå)
    filmlyd.følg(video.currentTime, lag.dataset.tilstand === 'klar' && !video.paused && !video.ended && !video.seeking && video.readyState > 2 && !document.hidden);
    billedNr = requestAnimationFrame(følg);
  };
  følg();
  $('.film-billede').addEventListener('click', skift, med);
  $('.film-spil').addEventListener('click', skift, med);
  $('.film-ærligt').addEventListener('click', ærligt, med);
  $('.film-lyd').addEventListener('click', () => { skiftLyd(); visLyd(); lyd.klik(); }, med);
  lag.addEventListener('click', filmlyd.klargør, med); // (måtte lyden ikke begynde før, eller er den lige slået til)
  document.addEventListener('visibilitychange', () => { if (document.hidden) filmlyd.stille(); }, med); // (billederne stopper, så følg kaldes ikke)
  $('.film-luk').addEventListener('click', () => { lyd.klik(); luk(); }, med);
  $('input').addEventListener('input', (h) => spol(Number(h.target.value)), med);
  lag.addEventListener('pointermove', rør, med);
  lag.addEventListener('pointerdown', rør, med);
  // Tasterne: før alt andet på siden (capture), så mellemrum og Escape ikke også rammer scenen bagved
  addEventListener('keydown', (h) => {
    h.stopPropagation();
    rør();
    filmlyd.klargør();
    if (h.ctrlKey || h.metaKey || h.altKey) return;
    if (h.key === 'Escape') luk();
    else if (h.key === ' ' && !h.target.closest?.('button')) skift();
    else if (h.key === 'ArrowLeft' || h.key === 'ArrowRight') spol(video.currentTime + (h.key === 'ArrowLeft' ? -5 : 5));
    else return;
    h.preventDefault();
  }, { capture: true, ...med });
  addEventListener('popstate', () => luk(true), med);
  addEventListener('hashchange', () => luk(true), med);
  visLyd();
  $('.film-luk').focus({ preventScroll: true });
  hentFilm();
}

// Til testene
export const filmTest = () => åben && {
  tilstand: åben.lag.dataset.tilstand, t: åben.video.currentTime, spiller: !åben.video.paused && !åben.video.ended,
  lyd: åben.filmlyd.spiller(), styrke: åben.filmlyd.styrke(),
  længde: åben.video.duration, bredde: åben.video.videoWidth, tekst: åben.lag.querySelector('.film-tekst.vist')?.textContent ?? '',
};
