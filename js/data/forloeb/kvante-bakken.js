// Turen "Gennem bakken" i Kvantefysik (Atomer, forløb 3). Ren data uden Three.js, så det kan testes i Node.
// Planen står i docs/plan-kvante-forloeb-2-3.md afsnit 2 (B2), og det, der rører scenen, står i js/kvante-bakke.js under
// samme trin-id. Faktatjekket står i docs/fakta-kvantefysik/faktatjek-bakken.md (afsnittet om turen).
// Tallene: Turen siger ingen tal for chancen uden "i spillet" (formlen e^(-2κL) i js/data/kvante-bakke.js er enkel, og
// en nøjagtig regning giver flere igennem, se "Ærligt talt"). Elektronen er ikke med i turen: Den finder man selv i
// laboratoriet (planen: "Noget, man selv finder").
// Fælderne (docs/erfaringer/fakta-faelder/tid.md): ikke "låner energi", "graver sig igennem" eller "for langsomme" (de har
// for lidt energi), og den svage kernekraft står for det meste af Solens ventetid, ikke tunneleffekten.

export const BAKKEN = {
  id: 'bakken',
  del: 'kvante',
  titel: 'Gennem bakken',
  // Introduktionen i trin 1 (første gang): "En tur i 4 trin om, hvordan en partikel kommer gennem en bakke."
  om: 'hvordan en partikel kommer gennem en bakke',
  kernesætning: 'En bølge stopper ikke brat ved en forhindring. Derfor kan en partikel en sjælden gang dukke op på den anden side, og uden det ville Solen ikke lyse.',
  // Opsamlingen (stilguiden B17): siger noget nyt, ikke det, trinenes Så eller "Prikker bliver til striber" siger.
  // Eddington og 1920'erne (slutTekst i js/kvante-bakke.js) står under betydning på side 2.
  opsamling: {
    hvorfor: 'En partikel kan dukke op et sted, den ikke har energi nok til at nå. Det skyldes den samme slags bølge, som lavede striberne på bænken.',
    betydning: 'I det små: Et tunnelmikroskop kan se enkelte atomer, og din telefon gemmer billeder ved at lade elektroner slippe gennem et tyndt lag. I det store: Solens lys og varme kommer fra protoner, der er sluppet gennem bakken.',
  },
  trin: [
    {
      id: 'kugle',
      spørg: 'En kugle triller mod en bakke, men den kan kun nå op til den stiplede linje. Hvor ender den?',
      gæt: {
        valg: [
          { tekst: 'Den kommer tilbage', efter: 'Prøv det!', svar: 'Ja, hver gang.' },
          { tekst: 'Nogle kommer over', efter: 'Prøv det!', svar: 'Nej. Den har for lidt fart.' },
        ],
      },
      gør: 'Hold Skyd nede, til 10 kugler er sendt af sted.',
      så: 'Alle 10 vendte ved den stiplede linje og kom tilbage. En kugle med for lidt fart kommer aldrig over.',
      ord: [],
    },
    {
      id: 'proton',
      spørg: 'Nu sender vi protoner, der heller ikke kan nå højere end den stiplede linje. En proton breder sig som en bølge, ligesom elektronen på bænken: Kan den komme om på den anden side?',
      gæt: {
        valg: [
          { tekst: 'Aldrig, som kuglen', efter: 'Prøv det!', svar: 'Nej. Nogle få kom igennem.' },
          { tekst: 'En gang imellem', efter: 'Prøv det!', svar: 'Ja, nogle få.' },
        ],
      },
      gør: 'Hold Skyd nede, til 100 protoner er sendt af sted.',
      så: 'Nogle få dukkede op bag bakken. Bølgen stopper ikke brat, men bliver svagere inde i bakken, og lidt af den når igennem: Det hedder tunneleffekten.',
      // Fælden "låner energi": Energien er den samme før og efter (linjen er lige høj på begge sider)
      mereSpørg: 'Kom den over toppen?',
      mere: 'Den kom ikke over toppen. Den har lige så meget energi bagefter, for den stiplede linje er lige høj på begge sider. Bølgen rækker gennem bakken, og så er der en lille chance for at finde protonen på den anden side.',
      ord: ['tunneleffekt'],
    },
    {
      id: 'tyk',
      spørg: 'Nu gør vi bakken dobbelt så tyk. Hvor mange protoner kommer så igennem?',
      gæt: {
        valg: [
          { tekst: 'Halvt så mange', efter: 'Prøv det!', svar: 'Nej, langt færre.' },
          { tekst: 'Næsten ingen', efter: 'Prøv det!', svar: 'Ja. Nu skal du skyde flere hundrede for at se én.' },
        ],
      },
      // Ringen og mærket "Bakkens kant" står ved kanten (stilguiden B9 og B20). Når den er dobbelt så tyk, skydes 100 af sig selv.
      gør: 'Træk i bakkens kant ved den gule ring, til den er dobbelt så tyk.',
      // Med det faste frø slipper ingen af de første 400 igennem (testen kvante-bakken tjekker det)
      så: 'Ingen af de 100 kom igennem. En dobbelt så tyk bakke giver ikke halvt så mange igennem, men mange gange færre.',
      mereSpørg: 'Hvorfor så mange færre?',
      mere: 'Bølgen bliver svagere hele vejen gennem bakken, så en dobbelt så tyk bakke svækker den to gange i træk. I spillet bliver ca. 1 ud af 20 derfor til ca. 1 ud af 400, for 20 · 20 = 400.',
      ord: [],
    },
    {
      id: 'solen',
      // Solens bakke: højere og smallere, protonen bag bakken lyser, og linjen er temperaturen (fra 2 mio. °C)
      spørg: 'Nu er bakken frastødningen fra en anden proton, den lysende bag bakken. Kommer protonerne over ved 15 mio. °C, som i Solens midte?',
      gæt: {
        valg: [
          { tekst: 'Mange kommer over', efter: 'Prøv det!', svar: 'Nej. Ingen kom over.' },
          { tekst: 'Ingen kommer over', efter: 'Prøv det!', svar: 'Ja. Men nogle kom igennem.' },
        ],
      },
      gør: 'Træk linjen op til 15 mio. °C ved den gule ring, og hold Skyd nede.',
      // "Flere hundrede gange for lidt energi" (ca. 400, docs/fakta-ordbog.md), ikke "for langsomme" (farten er ca. 20 gange
      // for lille, E7 punkt 3)
      så: 'Ingen kom over: Selv ved 15 mio. °C har protonerne flere hundrede gange for lidt energi. Men nogle slap igennem bakken og smeltede sammen, og sådan får Solen sin energi.',
      // Fælden: Det meste af ventetiden skyldes den svage kernekraft (en proton skal blive til en neutron), ikke tunneleffekten
      mereSpørg: 'Hvorfor brænder Solen så ikke ud med det samme?',
      mere: 'Når to protoner er sluppet tæt på hinanden, skal den ene også nå at blive til en neutron, ellers skilles de igen. Det sker meget sjældent, og derfor kan Solen lyse i milliarder af år.',
      ord: [],
    },
  ],
};
