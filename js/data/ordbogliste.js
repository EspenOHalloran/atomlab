// Ordbogens liste: fagordene i alfabetisk rækkefølge (dansk: æ, ø og å til sidst), søgningen og links til steder,
// hvor ordene bruges. Uden Three.js, så det kan testes i Node (tests/ordbog.mjs).

import { ORDBOG } from './ordbog.js';

// Kun links, der er enkle og sikre: et "Hvorfor?"-kort, en skærm eller et fænomen, hvor ordet står i teksten.
// hvorfor: id i HVORFOR, skærm: [adresse, navn], gaa: [skærm:id eller skærm:id:sted, navn] (åbnes af knapper
// med data-gaa, også gaader:id til et kort i Gåderne).
export const LINKS = {
  tunneleffekt: { hvorfor: 'tunnel', gaa: ['kvante:bakke', 'Kvantefysik: Gennem bakken'] },
  energitrin: { gaa: ['kvante:toner', 'Kvantefysik: Atomets toner'] },
  prisme: { skærm: ['lys', 'Lys og farver'] },
  spektrum: { skærm: ['lys', 'Lys og farver'] },
  spektrallinje: { skærm: ['lys', 'Lys og farver'] },
  stroem: { skærm: ['strom', 'Strøm og magneter'] },
  spole: { skærm: ['strom', 'Strøm og magneter: Spolen', 'spole'] },
  generator: { skærm: ['strom', 'Strøm og magneter: Vindmøllen', 'moelle'] },
  elektromagnet: { skærm: ['strom', 'Strøm og magneter: Elektromagneten', 'elmagnet'] },
  induktion: { skærm: ['strom', 'Strøm og magneter: Spolen', 'spole'] },
  vekselstroem: { skærm: ['strom', 'Strøm og magneter: Vindmøllen', 'moelle'] },
  magnetfelt: { hvorfor: 'magnetfelt', skærm: ['strom', 'Strøm og magneter: Se et magnetfelt', 'felt'] },
  interferens: { skærm: ['kvante', 'Kvantefysik'] },
  kvantefysik: { skærm: ['kvante', 'Kvantefysik'] },
  superposition: { hvorfor: 'kvanteToSteder' },
  qubit: { gaa: ['kvante:kugle', 'Kvantefysik: Pilen på kuglen'] },
  kvantecomputer: { gaa: ['kvante:kugle', 'Kvantefysik: Pilen på kuglen'] },
  kryptering: { gaa: ['kvante:laas', 'Kvantefysik: Låsen'] },
  primtal: { gaa: ['kvante:laas', 'Kvantefysik: Låsen'] },
  kvantesikker: { gaa: ['kvante:laas', 'Kvantefysik: Låsen'] },
  sammenfiltret: { gaa: ['opdagelser:bohr:sedlerne', 'Bohrs bog: Svarsedlerne'] },
  foton: { gaa: ['kvante:lys', 'Kvantefysik: Skyd med lys'] },
  kernekraft: { hvorfor: 'kernen' },
  alfahenfald: { skærm: ['vaerksted', 'Atomværkstedet'] },
  betahenfald: { skærm: ['vaerksted', 'Atomværkstedet'], gaa: ['kosmos:kilonova', 'Kosmos: Kilonova'] },
  bindingsenergi: { hvorfor: 'binding' },
  'kovalent-binding': { hvorfor: 'bygBinder' },
  'frit-par': { hvorfor: 'bygForm' },
  fission: { skærm: ['reaktor', 'Reaktoren'] },
  moderator: { skærm: ['reaktor', 'Reaktoren'] },
  fusion: { skærm: ['fusion', 'Stjerneovnen'] },
  emc2: { skærm: ['fusion', 'Stjerneovnen'] },
  plasma: { skærm: ['fusion', 'Stjerneovnen'] },
  deuterium: { skærm: ['fusion', 'Stjerneovnen'] },
  elektrolyt: { skærm: ['batteri', 'Batteriet'] },
  dna: { skærm: ['liv', 'Liv'] },
  kromosom: { skærm: ['liv', 'Liv'] },
  basepar: { skærm: ['liv', 'Liv'] },
  hydrogenbinding: { skærm: ['liv', 'Liv'] },
  'naturligt-udvalg': { hvorfor: 'livMenneske' },
  hinde: { skærm: ['begyndelsen', 'Begyndelsen'] },
  dendrit: { skærm: ['batteri', 'Batteriet'] },
  diffusion: { hvorfor: 'batterisag' },
  'indre-modstand': { hvorfor: 'batterisag' },
  spaending: { hvorfor: 'batterisag' },
  sorthul: { hvorfor: 'sorthul', gaa: ['kosmos:sorthul', 'Kosmos: Sort hul'] },
  negativmasse: { hvorfor: 'moerktAnti' },
  horisont: { gaa: ['kosmos:sorthul', 'Kosmos: Sort hul'] },
  singularitet: { gaa: ['gaader:sorthul', 'Gåden: Hvad er der inde i et sort hul?'] },
  antistof: { hvorfor: 'moerktAnti', gaa: ['gaader:antistof', 'Gåden: Hvor blev antistoffet af?'] },
  moerktstof: { hvorfor: 'moerktAnti', gaa: ['gaader:moerktstof', 'Gåden: Hvad er mørkt stof?'] },
  moerkenergi: { hvorfor: 'moerktAnti', gaa: ['gaader:moerkenergi', 'Gåden: Hvorfor udvider Universet sig hurtigere og hurtigere?'] },
  sigma: { hvorfor: 'opdaget' },
  fotonring: { gaa: ['kosmos:sorthul', 'Kosmos: Sort hul'] },
  doppler: { gaa: ['kosmos:sorthul', 'Kosmos: Sort hul'] },
  hviddvaerg: { gaa: ['kosmos:hviddvaerg', 'Kosmos: Hvid dværg'] },
  neutronstjerne: { gaa: ['kosmos:pulsar', 'Kosmos: Pulsar'] },
  brundvaerg: { gaa: ['kosmos:stjernefoedsel', 'Kosmos: Ny stjerne'] },
  baggrundsstraaling: { gaa: ['kosmos:bigbang', 'Kosmos: Big Bang'] },
  rproces: { gaa: ['kosmos:kilonova', 'Kosmos: Kilonova'] },
  tidsforlaengelse: { gaa: ['kosmos:tid', 'Kosmos: Tid'] },
  laengdeforkortelse: { gaa: ['kosmos:tid', 'Kosmos: Tid'] },
  samtidighed: { gaa: ['kosmos:tidhvorfor', 'Kosmos: Tid, Hvordan kan det ske?'] },
  egentid: { gaa: ['kosmos:tidhvorfor', 'Kosmos: Tid, Hvordan kan det ske?'] },
  lysetsfart: { gaa: ['kosmos:tidhvorfor', 'Kosmos: Tid, Hvordan kan det ske?'] },
  lysur: { gaa: ['kosmos:tidhvorfor', 'Kosmos: Tid, Hvordan kan det ske?'] },
  myon: { gaa: ['kosmos:tidhvorfor', 'Kosmos: Tid, Hvordan kan det ske?'] },
  roedkaempe: { gaa: ['solsystem:solensfremtid', 'Solsystemet: Solens fremtid'] },
  jaevndoegn: { gaa: ['solsystem:aarstider', 'Solsystemet: Årstiderne'] },
  solhverv: { gaa: ['solsystem:aarstider', 'Solsystemet: Årstiderne'] },
  polarcirkel: { gaa: ['solsystem:aarstider', 'Solsystemet: Årstiderne'] },
  midnatssol: { gaa: ['solsystem:aarstider', 'Solsystemet: Årstiderne'] },
  moerketid: { gaa: ['solsystem:aarstider', 'Solsystemet: Årstiderne'] },
  korona: { gaa: ['solsystem:formoerkelser', 'Solsystemet: Formørkelser'] },
  protuberans: { gaa: ['solsystem:solen', 'Solsystemet: Solen'] },
  kerneskygge: { gaa: ['solsystem:formoerkelser', 'Solsystemet: Formørkelser'] },
  halvskygge: { gaa: ['solsystem:formoerkelser', 'Solsystemet: Formørkelser'] },
  toeris: { gaa: ['solsystem:mars', 'Solsystemet: Mars'] },
  asteroidebaelte: { gaa: ['solsystem:asteroider', 'Solsystemet: Asteroidebæltet'] },
  kuiperbaelte: { gaa: ['solsystem:yderst:yderst', 'Solsystemet: Yderst ude'] },
  meteorit: { gaa: ['solsystem:asteroider:rheasilvia', 'Solsystemet: Det store krater på Vesta'] },
  skalahoejde: { gaa: ['solsystem:mars', 'Solsystemet: Mars'] },
  skjoldvulkan: { gaa: ['solsystem:mars:olympus', 'Solsystemet: Olympus Mons'] },
  caldera: { gaa: ['solsystem:mars:caldera', 'Solsystemet: Calderaen på Olympus Mons'] },
  optiskdybde: { gaa: ['solsystem:saturn:ringe', 'Solsystemet: Saturns ringe'] },
  zone: { gaa: ['solsystem:jupiter', 'Solsystemet: Jupiter'] },
  baelte: { gaa: ['solsystem:jupiter', 'Solsystemet: Jupiter'] },
  jetstroem: { gaa: ['solsystem:jupiter', 'Solsystemet: Jupiter'] },
  antikyklon: { gaa: ['solsystem:jupiter:plet', 'Solsystemet: Den Store Røde Plet'] },
  resonans: { gaa: ['solsystem:jupiter:maaner', 'Solsystemet: Jupiters måner'] },
  nordlys: { hvorfor: 'magnetfelt', gaa: ['solsystem:solstorm', 'Solsystemet: Solstorm'] },
};

const sorter = new Intl.Collator('da', { sensitivity: 'base' });
// "Den stærke kernekraft" står under S, "Den kosmiske baggrundsstråling" under K
export const sorteringsnavn = (o) => o.ord.replace(/^Den /, '');
export const sorterOrd = (liste) => [...liste].sort((a, b) => sorter.compare(sorteringsnavn(a), sorteringsnavn(b)));
export const ORDNE = sorterOrd(ORDBOG);
export const forbogstav = (o) => sorteringsnavn(o)[0].toUpperCase();

// Søgning: ord, hvor navnet eller en bøjning passer, kommer først. Derefter ord, hvor teksten nævner det.
export function søgOrd(tekst) {
  const q = tekst.trim().toLowerCase();
  if (!q) return ORDNE;
  const iNavn = ORDNE.filter((o) => o.ord.toLowerCase().includes(q) || o.former.some((f) => f.includes(q)));
  const iTekst = ORDNE.filter((o) => !iNavn.includes(o) && [o.tekst, o.ikke ?? '', ...(o.mere ?? []).flat()].join(' ').toLowerCase().includes(q));
  return [...iNavn, ...iTekst];
}

