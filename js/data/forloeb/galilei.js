// Forløbet "Tre små stjerner" i bogen om Galileo Galilei (Opdagelserne, docs/drejebog-galilei.md, afsnit 5). Ren data
// uden DOM, så det kan testes i Node. G2 (20. december 2026) har drejebogens fire trin og "Det så du". Vejene fra "Det så
// du" står i js/data/opdagelser/galilei.js (VEJE). Det, der rører scenen (aftenhimlen, kikkerten, rækkerne på papiret,
// sporene og ringene fra oven), står i js/bog/galilei.js under samme trin-id.
// Fakta: docs/fakta-videnskabsfolk/galilei.md og drejebogens afsnit 14. Han kalder dem aldrig måner, kun "stjerner", så
// et citat fra ham siger "stjerner", mens fortælleren må sige "måner" (Opus' noter). Navnene Io, Europa, Ganymedes og
// Callisto står ikke i turen (de var ikke opfundet i 1610). Skriv ikke, at han opdagede månerne den 7. januar (fælden):
// Han forstod det den 11. og så fire den 13. Han gættede selv forkert to gange (stjerner langt ude og Jupiter, der flyttede
// sig), og det er gættene i trin 1 og 2.

export const TRE_SMÅ_STJERNER = {
  id: 'tre-smaa-stjerner',
  del: 'opdagelser',
  titel: 'Tre små stjerner',
  // Introduktionen i trin 1 (første gang): "En tur i N trin om …" (plan-b20-ture.md afsnit 1)
  om: 'de små stjerner, Galilei så ved Jupiter',
  bagefter: 'Bagefter leger du frit.',
  // Kernesætningen (jeres valg 17. november 2026, drejebogen afsnit 1), med "du" i "Det så du"
  kernesætning: 'Jupiter har fire måner. Galilei fandt dem ved at tegne de samme lysprikker nat efter nat og se, at de flyttede sig, og du kan selv se dem gå rundt om Jupiter.',
  // Opsamlingen (stilguiden B17, drejebogen trin 5): et argument, ikke et bevis (fælden "Månerne beviste, at Jorden går om
  // Solen", faktafilen afsnit 8). Det første: Ingen havde før set noget gå rundt om en anden klode end Jorden
  opsamling: {
    hvorfor: 'Det var første gang, nogen så noget gå rundt om en anden klode end Jorden. Så kunne Jorden ikke være midten, som alt på himlen drejer om.',
    betydning: 'Galilei brugte det som et argument for, at Jorden går rundt om Solen og har Månen med: Jupiter har jo fire måner med på sin vej.',
  },
  // Vinkene (stilguiden B5, js/bog/galilei.js), kun mens trinet venter
  vink: {
    ring: 'Træk ringen helt hen over den lysende prik.',
    nætter: 'Træk ringen ned gennem nætterne.',
  },
  trin: [
    {
      id: 'kikkert',
      kapitel: 'Padova, 7. januar 1610',
      // Gættet står fremme fra begyndelsen, men et træk i kikkerten lader det blive stående (drejebogen: gættet stilles, når
      // de tre stjerner er kommet), og Så kommer først efter gættet (eller "Næste ›")
      spørg: 'Den lysende prik i øst er planeten Jupiter. Ret Galileis kikkert mod den. Hvad er de små stjerner ved den?',
      gæt: {
        valg: [
          // "klarere end andre stjerner af samme størrelse": blad 17 forside ("caeteris magnitudine paribus splendidiores")
          { tekst: 'Stjerner langt bag Jupiter', svar: 'Det troede Galilei også. Men de var klarere end andre stjerner af samme størrelse, og det undrede ham.' },
          { tekst: 'Noget, der hører til Jupiter', svar: 'Godt gæt, men det vidste Galilei ikke endnu. Han troede, de var stjerner langt ude. Følg med næste nat.' },
        ],
      },
      gør: 'Træk kikkertens ring hen over den lysende prik.',
      så: 'Ved Jupiter står tre små, klare stjerner på en helt lige linje. Galilei troede, de var almindelige stjerner langt ude, men linjen undrede ham.',
      mereSpørg: 'Hvorfor står øst til venstre?',
      mere: 'Galilei skrev Ori. (øst) til venstre og Occ. (vest) til højre. Sådan ser himlen ud, når man står og kigger mod syd: Øst er til venstre, hvor stjernerne står op.',
      ord: [],
    },
    {
      id: 'flytter',
      kapitel: 'Den 8. januar',
      spørg: 'Næste aften kigger Galilei igen. Nu står alle tre stjerner vest for Jupiter. Hvad har flyttet sig?',
      gæt: {
        // Det rigtige står ikke samme sted som i trin 1 og 3 (stilguiden B4)
        valg: [
          { tekst: 'De små stjerner', svar: 'Det er rigtigt, men Galilei var ikke sikker endnu. Han ventede på næste nat for at se igen.' },
          // "den forkerte vej": Han frygtede, at Jupiter "i modsætning til astronomernes beregninger" gik fremad (n41).
          // Jupiter gik baglæns (mod vest mellem stjernerne) i januar 1610 (Horizons, drejebogen afsnit 14)
          { tekst: 'Jupiter', svar: 'Det troede Galilei også først. Men efter astronomernes tabeller gik Jupiter den anden vej i januar 1610.' },
        ],
      },
      gør: 'Skift mellem 7. og 8. januar, og se, hvad der flytter sig.',
      så: 'Galilei troede først, at det var Jupiter. Men så gik Jupiter den forkerte vej efter astronomernes tabeller, og det passede ikke.',
      mereSpørg: 'Hvorfor var det den forkerte vej?',
      mere: 'I januar 1610 gled Jupiter langsomt mod vest mellem stjernerne. Hvis de små stjerner stod stille langt ude, skulle de så komme til at stå øst for Jupiter. Men de stod alle vest for den.',
      ord: [],
    },
    {
      id: 'skyer',
      kapitel: 'Skyer, og så kun to',
      // Scenen viser selv skyerne den 9. og de to stjerner den 10., mens man læser. Så står den stille ved den 10.
      spørg: 'Den 9. er himlen fuld af skyer. Den 10. er der kun to stjerner. Hvor er den tredje?',
      gæt: {
        valg: [
          { tekst: 'Den er fløjet væk', svar: 'Den var der igen nætterne efter. Den stod bare så tæt ved Jupiter, at den ikke kunne ses.' },
          { tekst: 'Den var aldrig en rigtig stjerne', svar: 'Det havde du ret i på en måde: Det var ikke en stjerne, men en måne. Den stod så tæt ved Jupiter, at den ikke kunne ses.' },
          { tekst: 'Bag eller foran Jupiter', svar: 'Det gættede Galilei også. I dag ved vi, at den stod helt tæt ved Jupiter, så den ikke kunne ses i lyset fra planeten.' },
        ],
      },
      gør: 'Tryk Næste nat, og se den 11. januar.',
      // Hans egne ord den 11. (blad 18 forside): "instar Veneris atque Mercurii circa Solem". Forandringen "lå ikke i Jupiter,
      // men i de stjerner, jeg havde tegnet" (n42)
      så: 'Det er stjernerne, der flytter sig, ikke Jupiter. Den 11. slog Galilei fast, at de går rundt om Jupiter, "ligesom Venus og Merkur om Solen".',
      ord: [],
    },
    {
      id: 'fire',
      kapitel: 'Den 13. januar: fire',
      spørg: 'Den 13. ser Galilei for første gang fire. Læg alle hans nætter under hinanden. Hvad gør stjernerne?',
      gør: 'Træk ringen ned gennem nætterne (eller tryk Læg nætterne under hinanden).',
      så: 'Stjernerne svinger frem og tilbage om Jupiter, fordi de går i ring om den, og vi ser ringene fra kanten. Det er måner.',
      mereSpørg: 'Hvorfor ser vi dem på en linje?',
      mere: 'Månernes baner ligger næsten i samme flade, og vi ser den flade næsten fra kanten. Derfor står månerne altid på en linje ved Jupiter, ligesom når man ser en karrusel fra siden.',
      ord: [],
    },
  ],
};
