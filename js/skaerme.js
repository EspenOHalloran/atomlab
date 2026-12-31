// Listen over AtomLabs dele (skærme) og verdener (10a i docs/arkiv/plan-skaermliste.md). Menuen, "Din fremgang" og
// skærmskiftet i main.js bruger den. En skærm hentes med import() og bygges (lav) første gang, den åbnes.
//
// En ny del: en linje i SKÆRME, en sektion med samme id i index.html (og et link i .menukort) og et modul, der
// eksporterer lav, start og stop (og testAdgang til ?test). modul er stien fra denne fil.
// status: 'færdig' eller 'prøve' (prøvet af et barn eller ej, se docs/retning.md). Det vises ikke anderledes endnu (nr. 13).
// høj: true = skærmen må få kvalitetstrinnet Høj på touch (js/scene3d.js, docs/plan-kvalitetstrin.md). Gåderne (91 billeder/s
// på Tab A11) har det fra 20. november 2026. høj: 'tung' = kun, når billedet følger skærmens loft (mindst 92 %, TRIN_GRÆNSER_TUNG):
// Solsystemet, Kosmos og Begyndelsen fra 21. november 2026 (telefonen A56 havde 117-119 billeder/s i Basis dér).
// html og css er til 10b, når en skærm får sine egne filer (tomme indtil da).
export const SKÆRME = [
  { id: 'vaerksted', verden: 'atomer', titel: 'Atomværkstedet', modul: './vaerksted.js', status: 'færdig', høj: true },
  { id: 'molekyler', verden: 'kemi', titel: 'Molekyler', modul: './molekyler-skaerm.js', status: 'færdig', høj: true },
  { id: 'system', verden: 'atomer', titel: 'Det periodiske system', modul: './system.js', status: 'færdig', høj: true },
  { id: 'kvante', verden: 'atomer', titel: 'Kvantefysik', modul: './kvante.js', status: 'prøve', høj: true },
  { id: 'ild', verden: 'kemi', titel: 'Ild', modul: './ild.js', status: 'prøve', høj: true },
  { id: 'fusion', verden: 'kerner', titel: 'Stjerneovnen', modul: './fusion.js', status: 'færdig', høj: true },
  { id: 'reaktor', verden: 'kerner', titel: 'Reaktoren', modul: './reaktor.js', status: 'færdig', høj: true },
  { id: 'liv', verden: 'liv', titel: 'Liv', modul: './liv.js', status: 'prøve', høj: true },
  { id: 'begyndelsen', verden: 'liv', titel: 'Begyndelsen', modul: './begyndelsen.js', status: 'prøve', høj: 'tung' },
  { id: 'volt', verden: 'elektricitet', titel: 'Volt og ampere', modul: './volt.js', status: 'prøve', høj: true },
  { id: 'batteri', verden: 'elektricitet', titel: 'Batteriet', modul: './batteri.js', status: 'færdig', høj: true },
  { id: 'lys', verden: 'elektricitet', titel: 'Lys og farver', modul: './lys.js', status: 'prøve', høj: true },
  { id: 'strom', verden: 'elektricitet', titel: 'Strøm og magneter', modul: './strom.js', status: 'prøve', høj: true },
  { id: 'solsystem', verden: 'rummet', titel: 'Solsystemet', modul: './solsystem.js', status: 'færdig', høj: 'tung' },
  { id: 'kosmos', verden: 'rummet', titel: 'Kosmos', modul: './kosmos.js', status: 'færdig', høj: 'tung' },
  { id: 'ordbog', verden: 'biblioteket', titel: 'Ordbogen', modul: './ordbog.js', status: 'færdig', høj: true },
  { id: 'gaader', verden: 'biblioteket', titel: 'Gåderne', modul: './gaader.js', status: 'prøve', høj: true },
  { id: 'opdagelser', verden: 'biblioteket', titel: 'Opdagelserne', modul: './opdagelser.js', status: 'prøve', høj: true },
];

// Verdenerne i ringens rækkefølge (menuen, js/karrusel.js): fra det mindste til det største, Kernerne først og
// Biblioteket og Ture sidst uden for skalaen (docs/plan-verdener.md). dele er delene i SKÆRME med samme verden, i listens rækkefølge.
// tekst er den korte linje under navnet (4-7 ord). motiv er baggrunden bag ringen (js/menubaggrund.js), og billedet i vinduet
// er billeder/verdener/<id>.webp.
export const VERDENER = [
  { id: 'kerner', navn: 'Kernerne', tekst: 'Smelt dem sammen, eller flæk dem', motiv: 'fusion' },
  { id: 'atomer', navn: 'Atomer', tekst: 'Byg dem selv, og mød de 118 grundstoffer', motiv: 'vaerksted' },
  { id: 'kemi', navn: 'Kemi', tekst: 'Atomer, der finder sammen, og ild', motiv: 'ild' },
  { id: 'liv', navn: 'Liv', tekst: 'Opskriften i dine celler', motiv: 'liv' },
  { id: 'elektricitet', navn: 'Elektricitet', tekst: 'Batterier, farvet lys og magneter', motiv: 'batteri' },
  { id: 'rummet', navn: 'Rummet', tekst: 'Planeter, sorte huller og supernovaer', motiv: 'solsystem' },
  { id: 'biblioteket', navn: 'Biblioteket', tekst: 'Ord, gåder og store opdagelser', motiv: 'ordbog' },
  { id: 'ture', navn: 'Ture', tekst: 'Bliv vist rundt, ét trin ad gangen', motiv: 'ture' }, // ingen dele: billederne og knapperne laves i js/turekort.js
].map((v) => ({ ...v, dele: SKÆRME.filter((s) => s.verden === v.id).map((s) => s.id) }));

export const skærmMed = (id) => SKÆRME.find((s) => s.id === id) ?? null;

const løfter = new Map(); // id → løfte om modulet (bygget)
const hentede = new Map(); // id → modulet, når det er hentet og bygget

// Henter og bygger en skærm (én gang). Giver modulet. Fejler hentningen (fx intet net), glemmes løftet, men browseren
// husker selv den mislykkede import(), så i praksis skal siden genindlæses (main.js siger det).
export function hentSkærm(id) {
  let løfte = løfter.get(id);
  if (!løfte) {
    const s = skærmMed(id);
    if (!s) return Promise.reject(new Error(`Ukendt skærm: ${id}`));
    løfte = import(s.modul).then((m) => {
      m.lav();
      hentede.set(id, m);
      return m;
    });
    løfte.catch(() => løfter.delete(id));
    løfter.set(id, løfte);
  }
  return løfte;
}

// Modulet, hvis skærmen er hentet og bygget, ellers null
export const hentetSkærm = (id) => hentede.get(id) ?? null;
