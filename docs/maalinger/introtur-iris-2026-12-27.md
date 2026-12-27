# Introturen på en pc med Intel Iris Xe, Høj (27. december 2026)

*Målt af faren og sendt i orkestrator (53)'s chat. Rådata, ordret.*

**Hans ord:** "intro på høj kvalitet på iris - kører faktisk fint det meste af tiden, men fps er selvfølgelig ikke så høj. nogle enkelte forstyrrende hak."

```
AtomLab-måler 27.12.2026, 09.45.20, skærm #introtur
Browser: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36
Grafikkort: ANGLE (Intel, Intel(R) Iris(R) Xe Graphics (0x00009A49) Direct3D11 vs_5_0 ps_5_0, D3D11)
Skærm 1536×864, vindue 1536×864, devicePixelRatio 1.25, touch (LAV_KVALITET): nej
Lærred 2304×1296 (pixelRatio 1.5, MSAA 4×), grafik Høj (valgt: Høj)

Nu: 43 billeder/s, 23 ms pr. billede, værst (5 s) 46 ms, grafikkortet 23 ms pr. billede, skærmens loft ca. 60 billeder/s (ikke rørt)
Kald 20, trekanter 33.425 (hele billedet), geometrier 68, teksturer 55, shaderprogrammer 122
Teksturer i grafikkortet (skøn): 444 MB nu, højst 695 MB. JavaScript-hukommelse: 50 MB
Siden start (225 s): 7.599 billeder, gennemsnit 34 billeder/s, median 25 ms, 95 % under 54 ms, 99 % under 71 ms, ryk over 50 ms: 487
Kort lagt i grafikkortet: 200 (1.922 ms i alt). Shaderprogrammer lavet: 175 (7.351 ms i alt)
De dyreste shadere: MeshStandard 1008 ms (09.41.39); MeshStandard 441 ms (09.41.41); MeshStandard 428 ms (09.41.40); tDiffuse 355 ms (09.43.02); kaempestjerne 342 ms (09.42.45); MeshStandard 310 ms (09.41.40); MeshStandard 224 ms (09.41.41); uden navn 206 ms (09.41.40)
De dyreste kort: 1000×1411 huygens-s48.webp på forhånd 532 ms (09.44.19); 4096×2048 jorden-dag-04-4k.jpg på forhånd 196 ms (09.44.51); 4096×2048 jorden-dag-01-4k.jpg på forhånd 170 ms (09.44.51); 4096×2048 jorden-dag-07-4k.jpg på forhånd 166 ms (09.44.51); 4096×2048 saturn-4k.jpg på forhånd 162 ms (09.43.29); 4096×2048 jorden-nat-4k.jpg på forhånd 154 ms (09.44.51); 4096×2048 jorden-dag-10-4k.jpg på forhånd 152 ms (09.44.52); 4096×2048 jorden-skyer-4k.jpg på forhånd 118 ms (09.44.52)
Skift af grafikken: 09.41.38 Grafik: Normal → Høj (introturen); 09.41.45 Kantudglatning: SMAA → FXAA (38 billeder/s)

Ryk (de sidste 100): klokken, længden, tid i opdater og tegn, og hvad der skete lige før
09.41.36  83 ms (opdater 2,0, tegn 9,3): kort i grafikkortet 0,9 ms: 15 små; lang opgave 82 ms; hentet kerner.webp (0,0 MB); hentet atomer.webp (0,0 MB)
09.41.36  52 ms (opdater 0,5, tegn 46): ny shader 44 ms (FXAAShader)
09.41.37  101 ms (opdater 0,6, tegn 0,7): lang opgave 97 ms
09.41.38  91 ms (opdater 75, tegn 1,5): shadere 12 ms; hentet trae-flade.webp (0,1 MB); hentet ildbord.glb (0,2 MB); hentet trae.webp (0,2 MB); lang opgave 90 ms
09.41.38  57 ms (opdater 0,2, tegn 0,7): lang opgave 56 ms
09.41.38  399 ms (opdater 0,6, tegn 1,7): shadere 55 ms; tryk: Høj; Grafik: Normal → Høj (introturen); lang opgave 59 ms; lang opgave 339 ms
09.41.38  123 ms (opdater 0,2, tegn 2,5): shadere 116 ms; kort i grafikkortet 0,2 ms: 15 små; lang opgave 121 ms
09.41.39  2398 ms (opdater 3,2, tegn 2388): 8 nye shadere 2361 ms (MeshStandard | MeshStandard | MeshStandard | MeshStandard …); kort i grafikkortet 9,9 ms: 2048×1441 7,5 ms, 1024×720 2,2 ms, 1 små; tryk: Fuld skærm; lang opgave 2393 ms
09.41.41  57 ms (opdater 0,8, tegn 1,6): 21 nye shadere 0,3 ms (uPrik | uKort | diffuse, opacity, uvTransform | uTid, uAspekt, uVaegt …); lang opgave 53 ms
09.41.41  197 ms (opdater 1,1, tegn 81): shadere 99 ms; oprydning i hukommelsen (−5 MB); lang opgave 104 ms
09.41.41  788 ms (opdater 0,5, tegn 1,7): shadere 444 ms; kort i grafikkortet 0,0 ms: 15 små; lang opgave 463 ms
09.41.43  251 ms (opdater 0,3, tegn 1,3): lang opgave 230 ms
09.41.43  72 ms (opdater 0,5, tegn 1,1): lang opgave 59 ms
09.41.47  2006 ms (opdater 0,4, tegn 0,6): hentet galilei-oval.webp (0,0 MB); hentet roemer-oval.webp (0,0 MB); hentet tycho-oval.webp (0,0 MB); hentet oersted-oval.webp (0,0 MB); hentet newton-oval.webp (0,0 MB); hentet huygens-oval.webp (0,0 MB); hentet bohr-oval.webp (0,0 MB); hentet curie-oval.webp (0,0 MB); hentet einstein-oval.webp (0,0 MB); hentet musik-chok.mp3 (0,2 MB); hentet musik-steppe.mp3 (0,9 MB); hentet musik-morgen.mp3 (0,9 MB); hentet musik-slut.mp3 (0,1 MB); hentet stoed-glasset-1.mp3 (0,0 MB)
09.41.49  1040 ms (opdater 0,7, tegn 0,8): hentet stoed-glasset-2.mp3 (0,1 MB); hentet lyd-supernova.mp3 (0,1 MB); hentet lyd-sorthul.mp3 (0,1 MB); hentet lyd-nystjerne.mp3 (0,1 MB)
09.41.52  50 ms (opdater 0,7, tegn 2,1): hentet enceladus-f1.jpg (0,0 MB); hentet enceladus-h1.png (1,2 MB)
09.41.56  57 ms (opdater 0,2, tegn 1,0): hentet galilei.webp (0,2 MB); tryk: Start; lang opgave 53 ms
09.41.57  3706 ms (opdater 0,3, tegn 0,7): hentet curie.webp (0,2 MB); hentet einstein.webp (0,2 MB); hentet bohr.webp (0,2 MB); hentet huygens-s47.webp (0,2 MB); hentet huygens-s48.webp (0,2 MB); hentet trae.webp (0,2 MB); hentet huygens-s16.webp (0,2 MB); hentet jorden-dag-01-4k.jpg (1,2 MB); hentet jorden-dag-04-4k.jpg (1,2 MB); hentet jorden-dag-07-4k.jpg (1,1 MB); hentet jorden-dag-10-4k.jpg (1,2 MB); hentet jorden-nat-4k.jpg (0,3 MB); hentet jorden-skyer-4k.jpg (2,2 MB); hentet jorden-hoejde-2k.png (1,3 MB); hentet jorden-hav.png (0,1 MB)
09.42.12  114 ms (opdater 0,3, tegn 1,1): 17 nye shadere 0,1 ms (uTid, uAspekt, uVaegt | uVaegt | uTid, uAspekt, uVaegt | uVaegt …); lang opgave 114 ms
09.42.12  200 ms (opdater 1,5, tegn 160): shadere 192 ms; lang opgave 199 ms
09.42.18  85 ms (opdater 0,3, tegn 0,8): shadere 82 ms; lang opgave 84 ms
09.42.20  82 ms (opdater 0,3, tegn 0,9): shadere 80 ms; lang opgave 81 ms
09.42.25  80 ms (opdater 0,2, tegn 1,1): 4 nye shadere 0,1 ms (uStoej, uMoerk, uFlyt | MeshStandard | diffuse, opacity, transmissionMapTransform | diffuse, opacity, dashSize); lang opgave 75 ms
09.42.25  224 ms (opdater 3,4, tegn 186): shadere 214 ms; kort i grafikkortet 0,5 ms: 4 små; lang opgave 224 ms
09.42.26  65 ms (opdater 0,6, tegn 1,2): Introturen: stjernen klar efter 399 ms
09.42.45  104 ms (opdater 0,4, tegn 0,6): 10 nye shadere 0,1 ms (uSide, uFroe | kaempestjerne | kaempestjernens | MeshStandard …); kort i grafikkortet 0,0 ms: 6 små; lang opgave 79 ms
09.42.45  406 ms (opdater 0,6, tegn 381): shadere 398 ms; kort i grafikkortet 0,1 ms: 1 små; lang opgave 406 ms
09.42.46  85 ms (opdater 0,2, tegn 0,6): shadere 83 ms; lang opgave 85 ms
09.42.46  53 ms (opdater 0,8, tegn 52): ny shader 49 ms (uSide, uFroe); lang opgave 52 ms
09.42.50  91 ms (opdater 0,7, tegn 90): shadere 87 ms; kort i grafikkortet 0,0 ms: 1 små; lang opgave 91 ms
09.43.02  67 ms (opdater 0,5, tegn 0,7): 5 nye shadere 0,0 ms (tLinse, uProjInv, uProj | diffuse, opacity, transmissionMapTransform | diffuse, opacity, dashSize | diffuse, opacity, transmissionMapTransform …)
09.43.02  374 ms (opdater 0,6, tegn 369): 2 nye shadere 370 ms (tDiffuse | tDiffuse); kort i grafikkortet 0,0 ms: 1 små; lang opgave 374 ms
09.43.02  73 ms (opdater 0,3, tegn 0,7): Introturen: sorthul klar efter 661 ms
09.43.08  61 ms (opdater 0,5, tegn 1,7): Sort hul: opløsning 0.85 → 0.72 (24 billeder/s)
09.43.09  67 ms (opdater 0,4, tegn 1,1): Sort hul: opløsning 0.72 → 0.61 (26 billeder/s)
09.43.10  58 ms (opdater 0,3, tegn 1,4): Sort hul: opløsning 0.61 → 0.52 (27 billeder/s)
09.43.11  67 ms (opdater 0,4, tegn 1,1): Sort hul: opløsning 0.52 → 0.50 (27 billeder/s)
09.43.15  112 ms (opdater 0,5, tegn 1,0): 5 nye shadere 0,1 ms (diffuse, opacity, uvTransform | diffuse, opacity, transmissionMapTransform | diffuse, opacity, transmissionMapTransform | diffuse, opacity, transmissionMapTransform …); lang opgave 80 ms
09.43.15  120 ms (opdater 1,7, tegn 118): shadere 115 ms; kort i grafikkortet 0,0 ms: 1 små; lang opgave 120 ms
09.43.15  78 ms (opdater 0,3, tegn 0,9): shadere 76 ms; lang opgave 78 ms
09.43.16  69 ms (opdater 0,6, tegn 1,7): Introturen: nystjerne klar efter 655 ms
09.43.29  181 ms (opdater 0,7, tegn 1,1): 9 nye shadere 0,0 ms (tRing, uRingInd, tKort | tRing, uRingInd, uSol | uSol, tKort, uHarKort | diffuse, opacity, transmissionMapTransform …); lang opgave 171 ms
09.43.29  227 ms (opdater 0,7, tegn 1,4): shadere 62 ms; kort i grafikkortet 162 ms: 4096×2048 saturn-4k.jpg på forhånd 162 ms; oprydning i hukommelsen (−4 MB); lang opgave 226 ms
09.43.29  106 ms (opdater 0,4, tegn 0,5): Introturen: saturn klar efter 651 ms
09.43.43  76 ms (opdater 0,5, tegn 1,2): ny shader 0,0 ms (tKort, uHarKort, uSol)
09.43.43  73 ms (opdater 11, tegn 53): shadere 46 ms; lang opgave 65 ms
09.43.44  416 ms (opdater 0,3, tegn 0,6): 15 nye shadere 0,2 ms (bLag, uPx, uSolL | bLag, uPx, tH0 | uden navn | uden navn …); kort i grafikkortet 0,1 ms: 4 små; hentet europa-pusle.jpg (0,1 MB); hentet enceladus.json (0,0 MB); lang opgave 390 ms
09.43.44  165 ms (opdater 28, tegn 125): shadere 110 ms; kort i grafikkortet 0,0 ms: 1 små; lang opgave 170 ms
09.43.44  102 ms (opdater 0,7, tegn 0,7): ny shader 38 ms (kort, niveau); kort i grafikkortet 1,9 ms: 1 små; lang opgave 72 ms
09.43.44  57 ms (opdater 0,7, tegn 0,4): kort i grafikkortet 2,0 ms: 1 små; lang opgave 56 ms
09.43.44  60 ms (opdater 0,6, tegn 1,5): kort i grafikkortet 43 ms: 4096×512 saturn-4k.jpg (strimmel 2 af 4) 43 ms
09.43.44  71 ms (opdater 1,3, tegn 1,4): shadere 64 ms; kort i grafikkortet 3,0 ms: 4096×256 saturn-4k.jpg (strimmel 3 af 6) 3,0 ms; lang opgave 70 ms
09.43.45  1244 ms (opdater 2,7, tegn 1239): billedet før: skygge: lag 3 skarp 1/1, nyt kort; skyggerne regnes; lang opgave 1244 ms
09.43.46  59 ms (opdater 1,2, tegn 1,4): Introturen: enceladus klar efter 2866 ms
09.44.00  141 ms (opdater 73, tegn 66): ny shader 63 ms (EquirectangularToCubeUV); kort i grafikkortet 0,6 ms: 3 små; lang opgave 86 ms
09.44.00  1242 ms (opdater 0,3, tegn 1,9): shadere 1232 ms; lang opgave 1240 ms
09.44.02  101 ms (opdater 0,3, tegn 0,8): 3 nye shadere 95 ms (uPrik | uKort | diffuse, opacity, uvTransform); lang opgave 98 ms
09.44.02  167 ms (opdater 3,7, tegn 161): ny shader 146 ms (opacity, transmissionMapTransform, thicknessMapTransform); kort i grafikkortet 5,4 ms: 2048×1441 4,2 ms, 6 små; lang opgave 166 ms
09.44.02  57 ms (opdater 0,7, tegn 1,0): Introturen: stregkoden klar efter 1909 ms
09.44.18  111 ms (opdater 40, tegn 46): ny shader 42 ms (diffuse, opacity, transmissionMapTransform); kort i grafikkortet 0,1 ms: 2 små; lang opgave 87 ms
09.44.19  784 ms (opdater 0,4, tegn 1,0): 7 nye shadere 29 ms (MeshStandard | MeshStandard | MeshStandard | diffuse, opacity, transmissionMapTransform …); kort i grafikkortet 596 ms: 1000×1411 huygens-s48.webp på forhånd 532 ms, 1024×1489 tegnet på forhånd 42 ms, 2048×1441 trae.webp på forhånd 11 ms, 50 små; lang opgave 781 ms
09.44.20  65 ms (opdater 0,4, tegn 0,7): shadere 59 ms; lang opgave 59 ms
09.44.20  52 ms (opdater 0,2, tegn 0,6): shadere 50 ms
09.44.20  85 ms (opdater 0,4, tegn 0,9): shadere 82 ms; lang opgave 81 ms
09.44.20  347 ms (opdater 0,4, tegn 2,6): Introturen: boegerne klar efter 1780 ms
09.44.37  54 ms (opdater 0,3, tegn 2,1): ingen kendt årsag (måske grafikkortet eller browseren)
09.44.37  51 ms (opdater 0,5, tegn 2,1): ingen kendt årsag (måske grafikkortet eller browseren)
09.44.37  51 ms (opdater 0,6, tegn 2,1): ingen kendt årsag (måske grafikkortet eller browseren)
09.44.37  53 ms (opdater 0,4, tegn 2,2): ingen kendt årsag (måske grafikkortet eller browseren)
09.44.37  50 ms (opdater 0,4, tegn 2,4): ingen kendt årsag (måske grafikkortet eller browseren)
09.44.37  57 ms (opdater 0,7, tegn 2,4): ingen kendt årsag (måske grafikkortet eller browseren)
09.44.37  51 ms (opdater 0,5, tegn 1,9): ingen kendt årsag (måske grafikkortet eller browseren)
09.44.37  53 ms (opdater 0,5, tegn 2,4): ingen kendt årsag (måske grafikkortet eller browseren)
09.44.37  54 ms (opdater 0,3, tegn 2,2): ingen kendt årsag (måske grafikkortet eller browseren)
09.44.38  54 ms (opdater 0,2, tegn 1,6): ingen kendt årsag (måske grafikkortet eller browseren)
09.44.38  52 ms (opdater 0,4, tegn 1,9): ingen kendt årsag (måske grafikkortet eller browseren)
09.44.38  52 ms (opdater 0,4, tegn 2,1): ingen kendt årsag (måske grafikkortet eller browseren)
09.44.38  51 ms (opdater 0,5, tegn 2,3): ingen kendt årsag (måske grafikkortet eller browseren)
09.44.38  56 ms (opdater 0,5, tegn 2,5): ingen kendt årsag (måske grafikkortet eller browseren)
09.44.38  52 ms (opdater 0,5, tegn 2,1): ingen kendt årsag (måske grafikkortet eller browseren)
09.44.38  52 ms (opdater 1,2, tegn 4,0): ingen kendt årsag (måske grafikkortet eller browseren)
09.44.38  53 ms (opdater 0,4, tegn 2,0): ingen kendt årsag (måske grafikkortet eller browseren)
09.44.38  96 ms (opdater 0,8, tegn 1,6): ingen kendt årsag (måske grafikkortet eller browseren)
09.44.38  111 ms (opdater 0,3, tegn 0,9): 14 nye shadere 0,4 ms (tLinse, uProjInv, uProj | tLinse, uNaer, uTexel | diffuse, opacity, linewidth | MeshStandard …); kort i grafikkortet 0,0 ms: 1 små; lang opgave 57 ms
09.44.38  52 ms (opdater 0,8, tegn 0,8): ingen kendt årsag (måske grafikkortet eller browseren)
09.44.38  72 ms (opdater 1,3, tegn 1,8): shadere 60 ms; lang opgave 64 ms
09.44.39  65 ms (opdater 0,6, tegn 0,9): shadere 53 ms; kort i grafikkortet 0,5 ms: 3 små; lang opgave 57 ms
09.44.39  64 ms (opdater 0,5, tegn 2,5): Introturen: gaaderne klar efter 702 ms; oprydning i hukommelsen (−4 MB)
09.44.51  77 ms (opdater 0,3, tegn 1,2): 5 nye shadere 0,2 ms (dagA, dagB, dagMix | diffuse, opacity, transmissionMapTransform | midt, R, H | kort, synlig, forskydU …); lang opgave 56 ms
09.44.51  164 ms (opdater 2,0, tegn 158): shadere 155 ms; kort i grafikkortet 0,1 ms: 3 små; lang opgave 162 ms
09.44.51  159 ms (opdater 0,6, tegn 1,2): kort i grafikkortet 154 ms: 4096×2048 jorden-nat-4k.jpg på forhånd 154 ms; lang opgave 157 ms
09.44.51  169 ms (opdater 0,4, tegn 0,8): kort i grafikkortet 166 ms: 4096×2048 jorden-dag-07-4k.jpg på forhånd 166 ms; lang opgave 169 ms
09.44.51  205 ms (opdater 0,4, tegn 0,7): kort i grafikkortet 196 ms: 4096×2048 jorden-dag-04-4k.jpg på forhånd 196 ms; lang opgave 198 ms
09.44.51  201 ms (opdater 0,4, tegn 0,6): kort i grafikkortet 170 ms: 4096×2048 jorden-dag-01-4k.jpg på forhånd 170 ms; lang opgave 174 ms
09.44.52  180 ms (opdater 0,4, tegn 0,6): kort i grafikkortet 152 ms: 4096×2048 jorden-dag-10-4k.jpg på forhånd 152 ms; lang opgave 155 ms
09.44.52  63 ms (opdater 0,3, tegn 0,5): kort i grafikkortet 16 ms: 2048×1024 jorden-hoejde-2k.png på forhånd 16 ms; lang opgave 62 ms
09.44.52  120 ms (opdater 0,3, tegn 0,8): kort i grafikkortet 118 ms: 4096×2048 jorden-skyer-4k.jpg på forhånd 118 ms; lang opgave 120 ms
09.44.53  142 ms (opdater 0,3, tegn 0,8): Introturen: solopgang klar efter 1851 ms
09.44.53  355 ms (opdater 0,4, tegn 0,6): ingen kendt årsag (måske grafikkortet eller browseren)
09.44.53  230 ms (opdater 1,0, tegn 1,1): ingen kendt årsag (måske grafikkortet eller browseren)
```
