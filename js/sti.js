// Stien i toplinjen (stilguiden A2, "Man kan altid se, hvor man er", jeres ønske 8. december 2026, docs/kode/sti.md).
// Hele stien står i delens h2, så den også ses med foldede paneler, på telefonen, under en tur og med "Kun grafik":
//   linje 1: Kosmos › Tid og rum › Hvordan kan det ske?   (delens navn, emnet og stedet, man er)
//   linje 2: Scene 1 af 5: Den mærkelige regel            (kun når stedet har scener eller trin, skjult under en tur)
// visSti(skærm, led, { op, opTitel, linje }):
//   led: [{ tekst, op?, titel? }] efter delens navn. Det sidste led er stedet, man er. Et led med op er et link (fx en klode).
//   op: delens navn er et link ét niveau op (fx Solsystemets overblik). Uden op er navnet almindelig tekst.
//   linje: den lille linje under stien.
// Leddene efter delens navn står i <span id="<skærm>Vej">, som starter med "›" (fx "› Jorden › Årstiderne").
// På en smal skærm kortes de midterste led med "…" først, så stedet, man er, står helt (style.css, "Stien").

const vist = new Map(); // skærm → nøglen på det, der står (stien tegnes kun om, når den ændrer sig)
const handlinger = new Map(); // skærm → { op, led }: de nyeste, så en knap aldrig bruger en gammel funktion

const lav = (tag, klasse, tekst) => Object.assign(document.createElement(tag), { className: klasse, textContent: tekst });

export function visSti(skærm, led = [], { op = null, opTitel = '', linje = '' } = {}) {
  const sektion = document.getElementById(skærm);
  const h2 = sektion?.querySelector('.topbjælke h2');
  if (!h2) return;
  h2.dataset.del ??= h2.textContent.trim();
  handlinger.set(skærm, { op, led });
  const nøgle = JSON.stringify([led.map((l) => [l.tekst, Boolean(l.op), l.titel ?? '']), Boolean(op), opTitel, linje]);
  if (vist.get(skærm) === nøgle) return;
  vist.set(skærm, nøgle);
  const navn = h2.dataset.del;
  h2.classList.add('sti');
  sektion.querySelector('.topbjælke').classList.toggle('har-sti', led.length > 0);

  const vej = lav('span', 'sti-vej', '');
  let del;
  if (op && led.length) {
    del = lav('button', 'link-knap sti-op', navn);
    del.title = opTitel || `Tilbage til ${navn}`;
    del.addEventListener('click', () => handlinger.get(skærm)?.op?.());
  } else del = lav('span', 'sti-del', navn);
  vej.append(del);
  if (led.length) {
    const resten = lav('span', 'sti-led', '');
    resten.id = `${skærm}Vej`;
    led.forEach((l, i) => {
      resten.append(i === 0 ? '› ' : ' › ');
      const sidst = i === led.length - 1;
      const klasse = sidst ? 'sti-her' : 'sti-mellem';
      let el;
      if (l.op && !sidst) {
        el = lav('button', `link-knap ${klasse}`, l.tekst);
        el.addEventListener('click', () => handlinger.get(skærm)?.led[i]?.op?.());
      } else el = lav('span', klasse, l.tekst);
      el.title = l.titel ?? l.tekst;
      if (sidst) el.setAttribute('aria-current', 'location');
      resten.append(el);
    });
    vej.append(' ', resten);
  }
  const lille = lav('small', 'sti-linje', linje);
  lille.hidden = !linje;
  h2.replaceChildren(vej, lille);
}

// Linjen for et trin: "Scene 1 af 5: Den mærkelige regel" eller "Trin 2 af 4" (uden navn)
export function trinLinje(t) {
  if (!t || !(t.ialt > 1)) return '';
  return `${t.ord ?? 'Trin'} ${t.nr + 1} af ${t.ialt}${t.navn ? `: ${t.navn}` : ''}`;
}

// Kun til tests: det, stien siger nu
export function læsSti(skærm) {
  const h2 = document.querySelector(`#${skærm} .topbjælke h2`);
  return { vej: h2?.querySelector('.sti-vej')?.textContent ?? h2?.textContent ?? '', linje: h2?.querySelector('.sti-linje')?.textContent ?? '' };
}
