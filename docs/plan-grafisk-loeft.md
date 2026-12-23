# Plan: et grafisk løft med Blender, AI og WebGL (overblik)

*Skrevet 23. december 2026 af orkestrator (19) efter jeres spørgsmål: "Jeg ser meget flot grafik på nettet lavet af Ai og blender. Og så er der webgl. [...] hvilke muligheder har vi, hvis vi vil løfte atomlab grafisk. Alle muligheder åbne." **Status: Prøven med Ørsteds bord har fået go 23. december 2026. Resten er kun overblik og bygges ikke uden jeres go.** Det ældre står i [plan-grafik.md](plan-grafik.md) (mulighederne i koden) og [review-3d.md](review-3d.md) (skærmene en for en).*

## Mulighederne
| Vej | Hvad | Passer til | Dom |
|---|---|---|---|
| A. Blender som værksted | Ting bygges i Blender, lyset regnes på forhånd og gemmes i overfladen ("bages"), og modellen vises i AtomLab (`GLTFLoader` er der allerede, brugt til Curiosity) | Ting på et bord: Ørsteds bord, batteriet, kvantebænken, reaktoren | **Prøv først** |
| B. Færdige film og billeder fra Blender | Billeder, der må tage minutter hver | Indgange, forsider, menukort. Kan ikke drejes eller røres | God til få steder |
| C. AI, der laver 3D-modeller | Meshy, Tripo, Hunyuan3D m.fl. | Pynt i baggrunden. Skal ryddes op, og licensen tjekkes | Senere, ikke til fysik eller apparater, der skal være rigtige |
| D. Frie modeller og skanninger | NASA (som Curiosity), museer | Rumsonder og instrumenter | God, licens for hver |
| E. Bedre lys, kamera og shadere i WebGL | Det, vi gør nu | Atomer, plasma, kloder, rum | Fortsæt |
| F. WebGPU | Afløseren for WebGL. Three.js kan falde tilbage til WebGL 2 | Mange flere partikler | Vent: Vores shadere skal laves om, og det bliver ikke flottere af sig selv |
| G. Gaussian splatting | Et rigtigt sted optaget med mange fotos | Et museum eller et laboratorium | Sjov senere, tung på tablet |
| H. Spilmotor (Unity, Unreal) | Programmet skrives om | - | Nej |

## Prøven (jeres go 23. december 2026: "Ja, lav prøven med Ørsteds bord i Blender")
Ørsteds bord i 3D (Strøm og magneter, `js/strom/bord.js`): den samme scene i dag og med model og bagt lys fra Blender, vist ved siden af hinanden. Måles på Tab A11. Prompten: [prompt-blender-1.md](prompt-blender-1.md). Det nye bord vises kun med `?bord=blender`, til I har valgt.

**Undersøgt 23. december 2026:** Blender 5.3.1 kører i skyen uden skærm og grafikkort (pakken `bpy` fra PyPI). Intet domæne skal åbnes. En enkel flade på 1024×1024 blev bagt på 55 sekunder, og en `.glb` kunne gemmes. Ørsteds bog i Biblioteket er tegnet i 2D og røres ikke, så prøven behøver ikke vente på bogen. Blender er et værktøj, der køres én gang, ikke et byggetrin. Links eller skærmbilleder af 2-3 ting, I synes er flotte, er stadig velkomne.

## Kilder (set i søgeresultater, siderne er ikke læst igennem)
[Three.js om WebGPURenderer](https://threejs.org/manual/en/webgpurenderer), [web.dev om WebGPU i browserne](https://web.dev/blog/webgpu-supported-major-browsers), [BlenderMCP](https://github.com/ahujasid/blender-mcp), [test af BlenderMCP](https://www.3daistudio.com/3d-generator-ai-comparison-alternatives-guide/blender-mcp), [AI-modeller sammenlignet](https://www.krea.ai/blog/best-ai-3d-model-generators-2026), [Spark](https://github.com/sparkjsdev/spark).
