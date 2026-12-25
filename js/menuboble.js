// Boblen i menuen (docs/kode/menu.md): verdenens navn over et ikon i docken og delens korte linje over dens knap i feltet.
// Den kommer med det samme ved musen og ved Tab, men ikke ved touch. Teksterne findes i forvejen (VERDENER og .kort-tekst small),
// og en skærmlæser får dem fra knappen selv (aria-label og aria-describedby), så boblen er kun for øjet.
// Den må ikke hænge fast: Den skjules også ved tryk, Esc, hjul, ny størrelse, skærmskift, og når ringen drejer (skjulBoble).

const KANT = 8; // mindste afstand til skærmens kant
let boble = null;
let ved = null; // knappen, boblen står ved

export function lavMenuboble(menu) {
  boble = document.createElement('div');
  boble.className = 'menu-boble';
  boble.setAttribute('aria-hidden', 'true');
  menu.append(boble);
  menu.addEventListener('pointerdown', skjulBoble, true);
  menu.addEventListener('wheel', skjulBoble, { capture: true, passive: true });
  addEventListener('keydown', (h) => { if (h.key === 'Escape') skjulBoble(); });
  addEventListener('resize', skjulBoble);
  addEventListener('blur', skjulBoble);
}

// tekst: det, der står i boblen. luft: hvor meget luft der er over det synlige inde i knappen (ikonerne er mindre end trykfladen)
export function givBoble(knap, tekst, luft = 0) {
  const vis = () => visBoble(knap, tekst, luft);
  const skjul = () => { if (ved === knap) skjulBoble(); };
  knap.addEventListener('pointerenter', (h) => { if (h.pointerType === 'mouse' && !h.buttons) vis(); });
  knap.addEventListener('pointerleave', skjul);
  knap.addEventListener('focus', () => { if (knap.matches(':focus-visible')) vis(); });
  knap.addEventListener('blur', skjul);
}

function visBoble(knap, tekst, luft) {
  ved = knap;
  boble.textContent = tekst;
  const k = knap.getBoundingClientRect();
  const midt = k.left + k.width / 2;
  const halv = boble.offsetWidth / 2;
  const x = Math.max(KANT + halv, Math.min(innerWidth - KANT - halv, midt));
  boble.style.left = `${x}px`;
  boble.style.top = `${k.top + luft}px`;
  boble.style.setProperty('--pil', `${midt - x}px`); // pilen peger på knappen, også når boblen er rykket ind fra kanten
  boble.classList.add('vist');
}

export function skjulBoble() {
  ved = null;
  boble?.classList.remove('vist');
}

// Når ringen drejer, forsvinder knapperne i feltet, uden at musen har flyttet sig
export function skjulBobleI(felt) {
  if (ved && felt.contains(ved)) skjulBoble();
}
