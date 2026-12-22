// Stregkoden som HTML, én klods til alle steder i Lys og farver: tavlen, kortene og Solens streger i trin 4 og "Sammenlign".
// Hver streg er <i>, en mørk streg <i class="mørk"> og hvert bredt bånd <u>, i lysets egen farve (lysFarve) og på væggens jævne skala. Udseendet står i style.css.
import { STREGKODER, påSkala, sammenlign } from '../data/lys.js';
import { lysFarve } from '../data/lysfarve.js';

const rgb = (nm) => `rgb(${lysFarve(nm).map((x) => Math.round(255 * Math.min(1, x))).join(', ')})`;

// En streg på en skala fra a til b (nm)
export function stregHtml(nm, klasse = '', [a, b] = [380, 780], styrke = 1) {
  return `<i class="${klasse}" style="left:${(((nm - a) / (b - a)) * 100).toFixed(2)}%;--farve:${rgb(nm)}${styrke < 1 ? `;opacity:${(0.45 + 0.55 * styrke).toFixed(2)}` : ''}"></i>`;
}
function båndHtml([a, b, styrke]) {
  const trin = Math.max(1, Math.round((b - a) / 20));
  const farver = Array.from({ length: trin + 1 }, (_, i) => rgb(a + ((b - a) * i) / trin));
  return `<u style="left:${(påSkala(a) * 100).toFixed(2)}%;width:${(((b - a) / 400) * 100).toFixed(2)}%;background:linear-gradient(90deg, ${farver.join(', ')});opacity:${(0.4 + 0.6 * styrke).toFixed(2)}"></u>`;
}
// Hele stregkoden for et stof, eller lampens fulde spektrum. svag: de svage streger er svagere (ellers er alle lige klare)
export function kodeHtml(id, svag = true) {
  if (id === 'lampe') return båndHtml([395, 720, 1]);
  const { linjer, bånd = [], mørke } = STREGKODER[id];
  if (mørke) return båndHtml([395, 720, 1]) + mørke.map(([nm]) => stregHtml(nm, 'mørk')).join('');
  return bånd.map(båndHtml).join('') + linjer.map(([nm, s]) => stregHtml(nm, '', undefined, svag ? s : 1)).join('');
}

// "Sammenlign": Øverst står det, der lyser foran sprækken nu, og nederst en af de andre stregkoder, man har fundet (‹ og › bladrer).
// Skifter lyset, rykker det forrige ned, så de to seneste altid kan sammenlignes.
export function lavSammenlign(rod, navn) {
  const el = (s) => rod.querySelector(s);
  const nu = { over: null, under: null, koder: [] };
  let vink = { først: '', mangler: '' }; // en udfordrings vink: først går forud for sætningen, mangler står, når der kun er én stregkode
  let mærk = []; // navne på stregerne øverst: [nm, tekst, klasse]
  let vist = '';
  function tegn() {
    const { over, under } = nu;
    const kan = nu.koder.filter((id) => id !== over);
    const ny = `${over} ${under} ${kan.length} ${vink.først} ${vink.mangler} ${mærk.length}`;
    if (ny === vist) return;
    vist = ny;
    el('.lys-saml-navne').innerHTML = `<b>${over ? navn(over) : '…'}</b><b>${under ? navn(under) : ''}</b>`;
    el('.lys-saml-over').innerHTML = over ? kodeHtml(over) + mærk.map(([nm, tekst, klasse]) => `<em class="gul ${klasse}" style="left:${(påSkala(nm) * 100).toFixed(2)}%">${tekst}</em>`).join('') : '';
    el('.lys-sol-læg').innerHTML = under ? kodeHtml(under) : 'Prøv et andet stof';
    el('.lys-saml-svar').textContent = vink.først || (over && under ? sammenlign(over, under) : vink.mangler);
    el('.lys-saml-skift').hidden = kan.length < 2; // (med kun én at vælge er der intet at bladre i)
  }
  for (const b of rod.querySelectorAll('button')) {
    b.addEventListener('click', () => {
      const kan = nu.koder.filter((id) => id !== nu.over);
      if (!kan.length) return;
      nu.under = kan[(kan.indexOf(nu.under) + Number(b.dataset.saml) + kan.length) % kan.length];
      tegn();
    });
  }
  return {
    // lys: det, der står på væggen nu. koder: dem, man har fundet
    opdater(lys, koder, nytVink = { først: '', mangler: '' }) {
      nu.koder = koder;
      vink = nytVink;
      if (lys && lys !== nu.over) {
        const forrige = nu.over;
        nu.over = lys;
        if (koder.includes(forrige)) nu.under = forrige;
        else if (nu.under === lys) nu.under = null;
      }
      if (!nu.under || !koder.includes(nu.under) || nu.under === nu.over) nu.under = koder.filter((id) => id !== nu.over).at(-1) ?? null;
      tegn();
    },
    ryd() { Object.assign(nu, { over: null, under: null, koder: [] }); vink = { først: '', mangler: '' }; mærk = []; tegn(); },
    // Lægger en bestemt stregkode nederst (id skal være blandt koderne) og navne på stregerne øverst
    læg(id, navne = []) { nu.under = id; mærk = navne; tegn(); },
    // En sætning i stedet for sammenligningen, til stregkoderne skifter
    sig(tekst) { el('.lys-saml-svar').textContent = tekst; },
    nu: () => ({ over: nu.over, under: nu.under, svar: el('.lys-saml-svar').textContent }),
  };
}
