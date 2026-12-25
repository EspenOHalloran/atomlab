// "Om Curie", bogens sidste opslag (docs/drejebog-curie.md afsnit 10, C8 25. december 2026). Uden DOM. Eksporteres fra curie.js.
// Kilderne står i docs/fakta-videnskabsfolk/curie.md (afsnittene er nævnt ved hvert punkt), og faktatjekket i afsnit 11.
// "Ærligt talt" samler det, C2-C7 snyder med. Ændres noget i turen, gåden, skuret eller splinten, skal det også rettes her.
export const OM = {
  titel: 'Om Curie',
  navn: 'Marie Curie (1867-1934)',
  tal: [
    { tal: '52 og 9', tekst: 'så meget strålede de to ens sten' },
    { tal: '2 nobelpriser', tekst: 'i fysik i 1903 og i kemi i 1911' },
  ],
  // Ordet radioaktiv: titlen på artiklen fra juli 1898 (af Pierre og Marie) og Nobelforedraget 1911 (afsnit 1)
  sætninger: 'Marie Curie troede på et tal, der ikke passede, og ledte efter et ukendt stof i stenen. Sammen med Pierre fandt hun to: polonium og radium. Ordet radioaktiv kommer også fra dem.',
  knap: {
    // Tredje del, 'vis', stiller atomet frem uden at gøre det opdaget (js/gaa.js og åbnGrundstof i js/vaerksted.js)
    tekst: 'Se en radiumkerne henfalde', gaa: 'vaerksted:88:vis',
    linje: 'Radium står klar i Værkstedet. Tryk på "Henfald" (på en lille skærm under "Om atomet"), så skyder kernen en lille stump ud og bliver til et andet grundstof.',
  },
  hvorfor: [
    {
      // Marie i Stockholm 1911 (afsnit 5). Bémont: medforfatter på artiklen om radium (Comptes rendus 127, s. 1215)
      spørgsmål: 'Hvad gjorde Marie selv?',
      svar: 'Målingerne, prøven med hendes egen sten og tanken om et ukendt stof var hendes. Polonium og radium fandt hun og Pierre sammen, og kemikeren Gustave Bémont var med til at finde radium.\n\nSenere lavede hun det rene radiumsalt og fandt ud af, hvor tungt et radiumatom er. Men det var Henri Becquerel, der havde opdaget strålingen.',
    },
    {
      // Fröman, nobelprize.org: "several members … including Henri Poincaré and Gaston Darboux" (afsnit 6 og 11). Hvorfor hun manglede, siger kilden ikke
      spørgsmål: 'Var hun lige ved ikke at få prisen?',
      svar: 'Ja, den første. I 1903 foreslog flere franske forskere kun Becquerel og Pierre til Nobelprisen i fysik. En svensk professor, Gösta Mittag-Leffler, skrev til Pierre, og Pierre svarede, at han meget gerne ville have Marie med.\n\nSådan blev det: Becquerel fik den ene halvdel, og Marie og Pierre delte den anden. I 1911 fik hun også Nobelprisen i kemi, og den fik hun alene.',
    },
    {
      // Lægens ord: history.aip.org. 1995: D. Butler, Nature 377, s. 96, "X-rays, not radium, may have killed Curie" (afsnit 8 og 11)
      spørgsmål: 'Døde hun af strålingen?',
      svar: 'Måske. Hun døde af en blodsygdom i 1934, og lægen skrev, at strålingen nok havde gjort hende syg.\n\nI 1995 blev hendes kiste flyttet og undersøgt. Forskerne mente ikke, at radium var nok til at forklare det. Måske var det mest røntgenstrålerne fra krigen. Ingen kan vide det helt sikkert.',
    },
    {
      // Bibliothèque nationale de France, "Les cahiers de Marie Curie … sont-ils radioactifs ?" (afsnit 8)
      spørgsmål: 'Kan man se hendes notesbøger?',
      svar: 'Ja, men kun efter aftale. De ligger på Frankrigs nationalbibliotek og er stadig radioaktive. De værste sider er lukket ind i plastik.\n\nDet er ikke farligt at se dem bag glas på en udstilling. På ti minutter får man meget mindre stråling fra dem, end naturen giver på en dag.',
    },
  ],
  nørd: {
    titel: 'Vil du vide mere?',
    linje: 'Strømmen, stenens alder og en streg, man ikke kan se.',
    punkter: [
      // Tabellen: 24 · 10⁻¹² A for uran (afsnit 1)
      'Strømmen fra rent uran var 24 billiontedele ampere. En lille lommelygte bruger flere milliarder gange så meget.',
      // Regnet af formlen (afsnit 2). Afhandlingen bruger navnet chalcolit
      'Den grønne sten hed chalcolit dengang og hedder torbernit i dag. Ca. 51 % af dens vægt er uran, så efter Maries regel skulle den give ca. 12. Hendes egen gav 9, og stenen fra bjerget gav 52.',
      { tekst: 'Radium i en gammel sten kommer fra uranet, der langsomt henfalder. Der er kun ca. 0,34 gram radium for hvert ton uran.', gaa: 'reaktor', knap: 'Hvad bruger man uran til i dag?' },
      'Halveringstiden er 1.600 år for radium-226 og 138 dage for det polonium, de fandt. Så polonium forsvinder hurtigt igen.',
      'Gerhard Schmidt i Tyskland skrev først, at thorium også stråler. Marie fandt det også selv, uden at kende hans artikel.',
      'Radiums streg ligger ved 381,48 nanometer. Det er ultraviolet, lige uden for det, øjet kan se. Derfor skulle den fotograferes.',
      { tekst: 'Einstein foreslog i 1905, at man kunne prøve hans idé om energi og masse med radium.', gaa: 'opdagelser:einstein:energien', knap: 'Einsteins idé med radium' },
      'Pierre døde i 1906, da han blev kørt over af en hestevogn. Marie overtog hans undervisning og blev den første kvinde, der underviste på universitetet Sorbonne.',
    ],
  },
  ærligt: {
    titel: 'Ærligt talt',
    linje: 'Det, vi har gjort enklere eller selv har fundet på.',
    punkter: [
      'Man kan ikke se strålingen. Det grønne skær er tegnet hele vejen gennem bogen.',
      'I skuffen går flere døgn på tre sekunder, og Becquerels billeder var mere uskarpe.',
      'Maries lod sank næsten ikke. Det trak bare hårdere og hårdere, og uret ventede ikke på hende. At de tunge lodder er præcis 2 og 4 gange så tunge, har vi selv valgt.',
      // C3: noget, man selv finder. Uranet var "légèrement carburé". At det er grunden, skriver Marie ikke
      'I laboratoriet slår det sorte uranpulver det rene uran (27 mod 24). Det gjorde det også hos Marie. Hendes uran var ikke helt rent.',
      'Stenene er tegnet hele, men Marie knuste dem til fint pulver. Krystallerne i glasset voksede meget langsommere, og de to sten har nok ikke lignet hinanden så præcist.',
      'Jagten i gåden er meget kortere end den rigtige. De delte stoffet mange flere gange, og i røret varmede de stoffet sammen med svovl, ikke det hvide pulver. At de gik tilbage til netop det gule glas, er vores fortælling.',
      'Fotografiet af lyset havde også streger fra andre stoffer, fx bly og platin. Hvor kraftige stregerne er hos os, har vi selv valgt.',
      'Tallet fra 138 til 226 tog flere år. Marie krystalliserede flere tusind gange, ikke fire.',
      'Glassene i skuret lyser stærkere hos os. Marie skrev selv "svagt", og øjnene skulle have længere tid i mørket. Hvor glassene står, har vi fundet på.',
      'I "Find splinten" er benet, splinterne og strålerne tegnet, og røret og skyggerne flytter sig 3 gange for langt. Marie brugte én snor og en lineal, og på hendes plader gav knoglerne også to skygger.',
      'Siderne fra 1898 er klippet til, og artiklerne fortsætter på andre sider. Oversættelserne er vores egne.',
      'Portrættet er et foto. Vi har lagt det samme filter over som de andre, så alle personerne i bogreolen ligner hinanden.',
    ],
  },
};
