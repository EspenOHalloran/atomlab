// Lavet af billeder/solsystem/asteroider/lav_asteroider.py (2026-12-06) fra JPL's Small-Body Database
// (ssd-api.jpl.nasa.gov, "NASA/JPL Solar System Dynamics"). Ret ikke i hånden: Kør værktøjet igen.
// Banefilerne (baner-*.bin) ligger i billeder/solsystem/asteroider/. Læses af js/data/asteroider/baner.js.

export const HENTET = '2026-12-06';
export const EPOKE = 2461200.5; // JD (TDB): M er middelanomalien på denne dag
export const GRÆNSER = { a: [1.8, 5.5], e: [0.0, 0.65], i: [0.0, 60.0] };
// Delene i rækkefølge: de første 5.000 (overblikket og testene), resten med H < 14 (tablet) og resten (pc)
export const DELE = [{ fil: 'baner-0.bin', antal: 5000 }, { fil: 'baner-1.bin', antal: 19505 }, { fil: 'baner-2.bin', antal: 51142 }];
export const ANTAL = { bælte: 63995, trojanere: 11652 };
// De største med JPL's tal i fuld præcision (grader og AU) og deres plads i listen (sorteret efter H)
export const KENDTE = {
  ceres: { nr: 1, navn: 'Ceres', indeks: 1, H: 3.34, a: 2.765552595034094, e: 0.07969229514816586, i: 10.58802780183462, Ω: 80.24862682043221, ω: 73.29421453021587, M: 274.4193463761342 },
  vesta: { nr: 4, navn: 'Vesta', indeks: 0, H: 3.25, a: 2.361365965127599, e: 0.09020374382834395, i: 7.143925545058711, Ω: 103.701293265032, ω: 151.4686478221564, M: 81.19015607686903 },
  pallas: { nr: 2, navn: 'Pallas', indeks: 2, H: 4.12, a: 2.769559010737709, e: 0.2307000995648547, i: 34.93279321851542, Ω: 172.8866193357694, ω: 310.9699161652136, M: 254.2496521742734 },
  hygiea: { nr: 10, navn: 'Hygiea', indeks: 6, H: 5.65, a: 3.150974033963701, e: 0.1067092741240963, i: 3.829529946447122, Ω: 283.1198927508594, ω: 312.4242387344704, M: 252.0344242359649 },
};
