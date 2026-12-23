// Forløbet "Tre små stjerner" i bogen om Galileo Galilei (Opdagelserne, docs/drejebog-galilei.md, afsnit 5). Ren data
// uden DOM, så det kan testes i Node. G2 (20. december 2026) har drejebogens fire trin og "Det så du". Vejene fra "Det så
// du" står i js/data/opdagelser/galilei.js (VEJE). Det, der rører scenen (aftenhimlen, kikkerten, rækkerne på papiret,
// sporene og ringene fra oven), står i js/bog/galilei.js under samme trin-id.
// Fakta: docs/fakta-videnskabsfolk/galilei.md og drejebogens afsnit 14. Han kalder dem aldrig måner, kun "stjerner", så
// et citat fra ham siger "stjerner", mens fortælleren må sige "måner" (Opus' noter). Navnene Io, Europa, Ganymedes og
// Callisto står ikke i turen (de var ikke opfundet i 1610). Skriv ikke, at han opdagede månerne den 7. januar (fælden):
// Han forstod det den 11. og så fire den 13. Han gættede selv forkert to gange (stjerner langt ude, trin 1, og Jupiter,
// der flyttede sig, turens eneste gæt i trin 2).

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
      // Intet gæt (Færre gæt PR 7, stilguiden B4): Svaret kom først i trin 4
      spørg: 'Den lysende prik i øst er planeten Jupiter. Hvad ser Galilei ved den i sin kikkert?',
      gør: 'Træk kikkertens ring hen over den lysende prik, og se, hvad der dukker op.',
      // "det klare lys": "caeteris magnitudine paribus splendidiores", klarere end andre stjerner af samme størrelse (blad 17 forside)
      så: 'Ved Jupiter står tre små, klare stjerner på en helt lige linje. Galilei troede, de var almindelige stjerner langt ude, men linjen og det klare lys undrede ham.',
      mereSpørg: 'Hvorfor står øst til venstre?',
      mere: 'Galilei skrev Ori. (øst) til venstre og Occ. (vest) til højre. Sådan ser himlen ud, når man står og kigger mod syd: Øst er til venstre, hvor stjernerne står op.',
      ord: [],
    },
    {
      id: 'flytter',
      kapitel: 'Den 8. januar',
      // "Hvorfor?" og ikke "Hvad har flyttet sig?": Jupiter gled også lidt (mod vest), men det skulle have stillet stjernerne
      // mod øst (se mere). Så har gættet kun ét rigtigt svar (Færre gæt PR 7, stilguiden B4)
      spørg: 'Næste aften kigger Galilei igen. Nu står alle tre små stjerner vest for Jupiter. Hvorfor?',
      gæt: {
        valg: [
          { tekst: 'Jupiter har flyttet sig', svar: 'Nej, men du gættede det samme som Galilei.' },
          { tekst: 'Stjernerne har flyttet sig', svar: 'Rigtigt gættet!' },
        ],
      },
      gør: 'Skift mellem 7. og 8. januar, og se, hvad der flytter sig.',
      // "den forkerte vej": Han frygtede, at Jupiter "i modsætning til astronomernes beregninger" gik fremad (n41).
      // Jupiter gik baglæns (mod vest mellem stjernerne) i januar 1610 (Horizons, drejebogen afsnit 14)
      så: 'Det er de små stjerner, der har flyttet sig. Galilei troede først, det var Jupiter, men så gik Jupiter den forkerte vej efter astronomernes tabeller.',
      mereSpørg: 'Hvorfor var det den forkerte vej?',
      mere: 'I januar 1610 gled Jupiter langsomt mod vest mellem stjernerne. Hvis de små stjerner stod stille langt ude, skulle de så komme til at stå øst for Jupiter. Men de stod alle vest for den.',
      ord: [],
    },
    {
      id: 'skyer',
      kapitel: 'Skyer, og så kun to',
      // Scenen viser selv skyerne den 9. og de to stjerner den 10., mens man læser. Så står den stille ved den 10.
      spørg: 'Den 9. er himlen fuld af skyer. Den 10. er der kun to stjerner. Hvor er den tredje?',
      gør: 'Tryk på Næste nat, og se, hvor stjernerne står den 11.',
      // Hans egne ord den 11. (blad 18 forside): "instar Veneris atque Mercurii circa Solem". Forandringen "lå ikke i Jupiter,
      // men i de stjerner, jeg havde tegnet" (n42)
      så: 'Den tredje stod skjult tæt ved Jupiter. Den 11. slog Galilei fast, at stjernerne går rundt om Jupiter, "ligesom Venus og Merkur om Solen".',
      // (fra svarene på gættet, der gik ud i Færre gæt PR 7) Io stod 0,5′ fra Jupiters midte den 10. (Horizons), og Galilei
      // troede, den gemte sig bag Jupiter (blad 17 bagside)
      mereSpørg: 'Hvorfor kunne han ikke se den?',
      mere: 'I dag kan vi regne ud, at den stod så tæt ved Jupiter, at den forsvandt i lyset fra planeten. Galilei gættede selv på, at den gemte sig bag Jupiter.',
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
