# Faktatjek: Solsystemets ture efter B20 (30. november 2026)

*Spor Forløb, [plan-b20-ture.md](../plan-b20-ture.md) session 6. Nye og ændrede tekster i `js/data/forloeb/overblik.js`, `under-isen.js` og `land-med-huygens.js`. Tjekket af Opus (15 påstande, søgt selv).*

| Påstand | Vurdering | Kilde |
|---|---|---|
| Merkur farer ca. 47 km i sekundet, Neptun ca. 5 | OK (47,4 og 5,43 km/s i middel) | NSSDC, [del8-merkur-og-pluto.md](del8-merkur-og-pluto.md) |
| Tæt på Solen trækker tyngdekraften hårdest, så en inderste planet skal fare hurtigere sidelæns for ikke at falde ind, og den har en kortere vej rundt | OK (banefart v = √(GM/r)) | Lærebog (Newtons tyngdelov) |
| Neptun, den yderste, er langsomst | OK (af de otte planeter) | NSSDC |
| Isaac Newton viste i 1687, at den samme tyngdekraft, der får en bold til at falde, holder planeterne i deres baner | OK (*Principia*, juli 1687). Æblet er ikke nævnt (fælden i fakta-faelder-videnskabsfolk.md) | [newton.md](../fakta-videnskabsfolk/newton.md) |
| Jorden er ca. 2 mm, når Solen er en fodbold | OK (tjekket af testen `overblik-forloeb`) | Drejebogens afsnit 4 |
| Jupiter ælter Europa, så den bliver varmet indefra (tidevandet) | OK, regnet (som tavlens kort) | [fakta-maaner-liv.md](../fakta-maaner-liv.md), `js/data/maaner/tavle.js` |
| Isen ovenpå holder på varmen som et låg | OK (isskallen isolerer) | Lærebog |
| Salt vand fryser ved en lavere temperatur end rent vand | OK | Lærebog |
| Et magnetfelt, der ændrer sig, sætter strøm i gang i noget, der leder strøm, og strømmen laver et felt, der vender modsat | OK, forenklet (Lenz: det modvirker ændringen) | JPL 2000 ("This changing magnetic field can drive electrical currents in a conductor, such as an ocean") |
| Det samme gør gryden varm på et induktionskomfur | OK (inducerede hvirvelstrømme) | Lærebog |
| Is leder næsten ikke strøm, så laget, der leder, er nok salt vand | OK (Kivelson 2000: "ice is not a good conductor, and therefore we infer that the conductor may be a liquid ocean") | JPL/NASA-pressemeddelelse januar 2000 (læst som søgeresultat) |
| Små iskorn sender mest lys fremad, så fontænerne lyser i modlys og er svage forfra | OK | JPL PIA08199 og PIA10498 (læst som søgeresultat), Ingersoll og Ewald 2011 |
| Cassini fandt salt, brint og stoffer med kulstof i sprøjtet | OK. Salt: Postberg m.fl. 2011 (*Nature* 474:620, saltrige korn tæt på månen, tre passager 2008-2009). Brint: E21 2015. Stoffer med kulstof: Postberg m.fl. 2018. Fosfatet er ikke nævnt, for det kom fra E-ringen (fælden "49 km") | ESA (læst som søgeresultat), [fakta-faelder-liv.md](../erfaringer/fakta-faelder-liv.md) |
| Is ved 0 °C er blød, men meget kold is er langt hårdere, og ved ca. −179 °C er den hård som sten | **Rettet** fra "Is bliver hårdere, jo koldere den er": Ældre målinger giver Mohs ca. 4 ved −44 °C og ca. 6 ved −78,5 °C, men en undersøgelse fra 2023 finder, at hårdheden ikke stiger jævnt (op og ned mellem −40 og −90 °C) | Wikipedia "Ice", *Journal of Glaciology* ("The Hardness of Ice and Aerial Erosion"), Frontiers in Earth Science 2023 (doi 10.3389/feart.2022.1114421), alle læst som søgeresultat |
| På Titan er is det, sten er hos os | OK (overfladens is opfører sig som klippe ved ca. −179 °C) | astrobiology.nasa.gov ("Titan's rocks of ice"), Universe Today (læst som søgeresultat) |
