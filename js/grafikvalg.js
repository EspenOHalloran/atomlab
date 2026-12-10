// Kontakten for grafiktrinnene i menuens hjælp (Småting, 10. december 2026, js/grafiktrin.js): fire knapper
// (Automatisk, Tablet, Normal, Høj), som en radiogruppe, og en linje med det trin, der bruges lige nu.
import { VALG, TRIN_NAVN, grafikValg, grafiktrin, vælgGrafik, vedTrinskift } from './grafiktrin.js';

export function lavGrafikvalg() {
  const knapper = [...document.querySelectorAll('[data-grafik]')];
  const nu = document.getElementById('grafikNu');
  if (!knapper.length || !nu) return;
  const vis = () => {
    for (const k of knapper) {
      const valgt = k.dataset.grafik === grafikValg();
      k.setAttribute('aria-checked', String(valgt));
      k.tabIndex = valgt ? 0 : -1;
    }
    nu.textContent = `Lige nu: ${TRIN_NAVN[grafiktrin()]}${grafikValg() === 'auto' ? ' (valgt automatisk)' : ''}.`;
  };
  for (const k of knapper) k.addEventListener('click', () => { vælgGrafik(k.dataset.grafik); vis(); });
  // Piletasterne flytter valget (som en radiogruppe)
  knapper[0].parentElement.addEventListener('keydown', (h) => {
    const skridt = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[h.key];
    if (!skridt) return;
    h.preventDefault();
    const i = (VALG.indexOf(grafikValg()) + skridt + VALG.length) % VALG.length;
    vælgGrafik(VALG[i]);
    vis();
    knapper[i].focus();
  });
  vedTrinskift(vis);
  vis();
}
