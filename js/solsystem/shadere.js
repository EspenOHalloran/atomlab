// Shaderne laves på forhånd, så det ikke hakker første gang noget ses (G1 i docs/plan-grafik.md). Målt med ?maal: Hvert
// nyt shaderprogram (fx Mars' lokale net og kuglen med huller) tog 200-500 ms i testbrowseren, første gang kameraet fløj
// til et sted. renderer.compile laver programmerne til alle materialerne i objektet (også dem, der er skjult), og
// derefter gøres ét program færdigt ad gangen i de næste billeder:
// - Kan browseren oversætte i baggrunden (KHR_parallel_shader_compile, fx Chrome på pc og tablet), ventes der, til et
//   program er klar (isReady), så koster det næsten intet på hovedtråden.
// - Ellers (fx testbrowseren) venter hovedtråden på hvert program, første gang det bruges. Så sker det, ét pr. billede,
//   lige når skærmen er åbnet (mens kortene hentes), og ikke midt i en flyvning.
import { verden, TEST_HURTIG } from '../scene3d.js';

// compile tæller lamperne i scenen og så dem i objektet, for den regner med, at objektet ikke er i scenen endnu. Står det der
// allerede (og kan ses), blev dets egne lamper talt to gange: Shaderne passede ikke, og de rigtige blev lavet i det første
// billede (Rejsen i tid og Land med Huygens, 25. december 2026). Så får compile objektet uden lamper.
function udenDobbelteLamper(objekt, scene) {
  for (let o = objekt; o?.visible; o = o.parent) if (o === scene) return { traverse: (f) => objekt.traverse(f), traverseVisible: () => {} };
  return objekt;
}

// aktiv(): om skærmen stadig er åben (ellers stoppes der). hovedtråd: false = kun hvis browseren kan oversætte i
// baggrunden (fx landskabet i Stå på Mars, som bygges, mens kameraet flyver ned: Uden baggrund ville hakket flytte fra
// landingen, hvor billedet er tonet ned, til flyvningen).
// færdig() kaldes, når alle programmerne er klar (eller ikke kunne laves her).
// mål: et andet mål at tegne i end scenens (fx Gådernes sorte hul, der tegnes i et lag for sig).
// alle: også det, der er skjult lige nu (fx regnen, fontænerne og isklumpen i Stå på månerne, som ellers lavede deres
// shadere, første gang de blev vist: 25-66 ms i jeres målinger 7.-8. december 2026). Gøres synligt kun under compile.
// Skjulte lamper tælles ikke med: Antallet af lamper står i shaderen, så ellers passer ingen af dem til det, der ses (Ild fik
// 4 lamper i stedet for 1, og 9 shadere blev lavet igen, netop når bordet kom frem: 498 ms på Tab A11, 31. december 2026).
// scene, kamera: en anden scene og et andet kamera end verdens (fx skyggernes regnescene i landskab-kerne.js, hvor
// verdens lys ellers ville give en anden udgave af shaderen).
export function lavShadereFørst(objekt, aktiv = () => true, { hovedtråd = true, færdig = () => {}, mål, alle = false, scene: sc, kamera: ka } = {}) {
  const { renderer, komponist } = verden;
  const kamera = ka ?? verden.kamera, scene = sc ?? verden.scene;
  const baggrund = renderer.extensions.has('KHR_parallel_shader_compile');
  if (!baggrund && !hovedtråd) { færdig(); return; }
  const før = renderer.getRenderTarget();
  let materialer;
  // Samme mål som tegningen: Gløden tegner scenen i et billede uden tonemapping (komponistens buffer), testene direkte
  // på skærmen. Ellers bliver det andre udgaver af shaderne, end dem der bruges.
  renderer.setRenderTarget(mål !== undefined ? mål : TEST_HURTIG ? null : komponist.readBuffer);
  const skjulte = [], slukkede = [];
  if (alle) {
    objekt.traverse((o) => {
      if (!o.isLight) return;
      for (let f = o; f && f !== objekt; f = f.parent) if (!f.visible) { slukkede.push([o, o.visible]); return; }
    });
    objekt.traverse((o) => { if (!o.visible) { skjulte.push(o); o.visible = true; } });
    for (const [o] of slukkede) o.visible = false;
  }
  try {
    materialer = [...renderer.compile(udenDobbelteLamper(objekt, scene), kamera, scene)];
  } catch {
    færdig();
    return;
  } finally {
    for (const o of skjulte) o.visible = false;
    for (const [o, synlig] of slukkede) o.visible = synlig;
    renderer.setRenderTarget(før);
  }
  const færdige = new Set();
  const trin = () => {
    if (!aktiv()) return;
    for (const m of materialer) {
      if (færdige.has(m)) continue;
      const p = renderer.properties.get(m).currentProgram;
      if (!p?.program) { færdige.add(m); continue; } // (materialet er fjernet eller har skiftet program)
      if (!p.isReady()) continue; // oversættes stadig i baggrunden
      p.getUniforms(); // gør programmet færdigt (Three.js gør det ellers første gang, det tegnes)
      færdige.add(m);
      if (!baggrund) break; // ét pr. billede, når hovedtråden selv skal vente
    }
    if (færdige.size < materialer.length) requestAnimationFrame(trin);
    else færdig();
  };
  requestAnimationFrame(trin);
}

// Skjul gruppen, til dens shadere er oversat (højst maks sekunder), og kald så klar(). Three.js venter ellers på en
// shader, første gang den tegnes (getUniforms), og det gav ryk på 150-700 ms ved skift (feedback nr. 5, 16. november
// 2026). Oversættelsen starter, mens gruppen er synlig (renderer.compile tager kun det synlige med), og gruppen skjules
// bagefter. Kun den nyeste gruppe vises igen (et nyt skift undervejs vinder). Bruges under rejseskiltet og i
// overblikkets toning gennem mørke.
let skjulNr = 0;
export function skjulTilKlar(gruppe, klar = () => {}, maks = 1.5) {
  const mit = ++skjulNr;
  let færdig = false;
  const vis = () => {
    if (færdig) return;
    færdig = true;
    if (mit === skjulNr) gruppe.visible = true;
    klar();
  };
  lavShadereFørst(gruppe, () => mit === skjulNr, { færdig: vis });
  if (!færdig) gruppe.visible = false;
  setTimeout(vis, maks * 1000);
}
