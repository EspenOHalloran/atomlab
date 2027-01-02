// Lavet af billeder/solsystem/yderst/lav_yderst.py (2027-01-02) fra JPL's Small-Body Database (ssd-api.jpl.nasa.gov,
// "NASA/JPL Solar System Dynamics"). Ret ikke i hånden: Kør værktøjet igen. Filen læses af js/data/yderst/baner.js.

export const HENTET = '2027-01-02';
export const EPOKE = 2461200.5; // JD (TDB): M er middelanomalien på denne dag (som asteroidebæltet)
export const GRÆNSER = { a: [28.0, 400.0], e: [0.0, 0.97], i: [0.0, 180.0] }; // a er gemt logaritmisk
export const FIL = 'baner.bin';
export const ANTAL = 3938; // med en god bane (condition code højst 5), dem tegner vi
export const KENDT_I_ALT = 9686; // alle kloder uden for Neptun i databasen
// Banerne om solsystemets tyngdepunkt (AU og grader) og pladsen i listen (sorteret efter H)
export const KENDTE = {
  pluto: { nr: 134340, navn: 'Pluto', indeks: 1, H: -0.55, a: 39.4892469, e: 0.24902687, i: 17.140700, Ω: 110.301036, ω: 113.773801, M: 53.224333 },
  eris: { nr: 136199, navn: 'Eris', indeks: 0, H: -1.26, a: 67.8351761, e: 0.43842984, i: 43.992983, Ω: 35.976469, ω: 151.221064, M: 210.888014 },
  haumea: { nr: 136108, navn: 'Haumea', indeks: 3, H: 0.14, a: 43.1025052, e: 0.19502366, i: 28.204825, Ω: 121.946418, ω: 239.946863, M: 224.080014 },
  makemake: { nr: 136472, navn: 'Makemake', indeks: 2, H: -0.25, a: 45.4987500, e: 0.16038507, i: 29.002082, Ω: 79.441454, ω: 296.065481, M: 171.139432 },
  arrokoth: { nr: 486958, navn: 'Arrokoth', indeks: 3854, H: 11.06, a: 44.2312449, e: 0.03778789, i: 2.449954, Ω: 159.046501, ω: 183.837360, M: 315.932390 },
};
