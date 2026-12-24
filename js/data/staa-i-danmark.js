// "Stå i Danmark" (Årstiderne, B1): tallene bag haven. Ren regning uden Three.js, så den kan testes i Node.
// Rummet: x er øst, y er op, z er syd (nord er -z), 1 enhed er 1 meter, og barnet står i (0, 0, 0).
// Årstiderne i haven er et almindeligt år. Løvet kan springe ud og falde et par uger før eller efter.

import { deklination, middagshøjde, dagslængde } from './solbane.js';

export const BREDDE = 55.68; // København
export const HØJDE = 1.6; // barnets
const RAD = Math.PI / 180;

// Solens retning [øst, op, syd] (længde 1) på dag n med timevinklen t i grader (0 = middag, 15 = en time efter)
export function solRetning(n, t = 0) {
  const δ = deklination(n) * RAD, φ = BREDDE * RAD, h = t * RAD;
  return [-Math.cos(δ) * Math.sin(h), Math.sin(φ) * Math.sin(δ) + Math.cos(φ) * Math.cos(δ) * Math.cos(h), Math.sin(φ) * Math.cos(δ) * Math.cos(h) - Math.cos(φ) * Math.sin(δ)];
}
export const solHøjde = (n) => middagshøjde(BREDDE, n);
export const skyggeLængde = (n) => HØJDE / Math.tan(solHøjde(n) * RAD);
export const halvDag = (n) => (dagslængde(BREDDE, n) / 2) * 15; // timevinklen ved solnedgang (grader)
// Hvor Solen står op, som på et kompas (0 = nord, 90 = øst, 180 = syd)
export function solopgang(n) {
  const [øst, , syd] = solRetning(n, -halvDag(n));
  return (Math.atan2(øst, -syd) / RAD + 360) % 360;
}

const glid = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Alt er 0-1 og glider med dagen (n = dag i året, også med brøkdele)
export const løvPå = (n) => glid(112, 145, n) * (1 - glid(283, 330, n)); // æbletræets blade: ud i maj, og de falder fra midt i oktober
export const gulPå = (n) => glid(252, 302, n) * (1 - glid(360, 365, n)); // hvor mange af dem, der er blevet gule eller brune
export const faldPå = (n) => (n > 200 ? 1 : 0); // 1: de blade, der mangler, er faldet (og ikke bare på vej ud)
export const liggerPå = (n) => (n > 200 ? 0.62 - 0.40 * glid(335, 365, n) : 0); // hvor mange af de faldne blade, der stadig ligger der
export const blomstPå = (n) => glid(122, 132, n) * (1 - glid(142, 150, n)); // æbletræet blomstrer i maj
export const hækBrun = (n) => Math.max(1 - glid(114, 134, n), glid(278, 318, n)); // bøgehækken beholder sine brune blade om vinteren
export const bedPå = (n) => glid(125, 165, n) * (1 - glid(268, 300, n)); // blomsterne i bedene
export const bellisPå = (n) => glid(95, 125, n) * (1 - glid(285, 312, n));
export const flagPå = (n) => glid(122, 130, n) * (1 - glid(268, 276, n)); // hvor højt flaget er hejst
export const sommertøj = (n) => n > 105 && n < 300; // T-shirt og shorts, ellers jakke og hue
export const kransPå = (n) => n >= 335 || n <= 6; // på døren i december
export const rimPå = (n) => Math.max(1 - glid(35, 70, n), glid(318, 350, n));
// 1 midt på sommeren og 0 midt på vinteren (lysets og himlens farve)
export const sommerlys = (n) => glid(8, 52, solHøjde(n));
