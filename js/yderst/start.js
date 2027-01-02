// Hvor "Yderst ude" skal starte næste gang (sat af overblikket: et tryk på Kuiperbæltet giver 'yderst' med det samme, og
// mærket "Voyager 1 ›" giver 'sonderne'). Uden det starter man ved Neptun. Glemmes, når det er hentet.
let næste = null;
export const startVed = (id) => { næste = id; };
export const tagStart = () => { const id = næste; næste = null; return id; };
