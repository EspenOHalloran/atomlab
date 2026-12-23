// Det, tegningerne i Newtons bog deler (js/bog/newton.js, newton-ud.js, newton-ure.js og gåden newton-gaade.js):
//   F            farverne: blæk og papir, guld til stenen og faldet, og lyseblå til det, man kan trække i
//   streger      kobberstikkets parallelle streger i en kugle
//   lavTekst     tekst på lærredet med en kant af papir, så den kan læses oven på streger. bred() er lærredets bredde
//   lavFaldstreger  faldstregen i guld, skæret, når to streger passer, og seglet "=". b er { y0 (den fælles øverste linje), L
//                (4,9 m i px), midt og bred (stregens tykkelse) }, og t er sekunder, siden de mødtes. Seglet er ens i turens
//                trin 4 og i gåden, så man kender det igen

export const F = { BLÆK: '#17130e', PAPIR: '#f2e8cb', GULD: '#f0ab22', GULD_KANT: '#8a5204', BLÅ: '#5cc4f2', BLÅ_KANT: '#0f5678' };
const klem = (x, a, b) => Math.max(a, Math.min(b, x));
const glat = (a, b, x) => { const t = klem((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const hop = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2); // lidt for stort og så på plads

// Et sæt parallelle streger i kuglen, hvor hver streg er tyk i skyggen og tynd i lyset, som en gravstikke laver dem.
// tyk(x, y) giver stregens tykkelse som del af afstanden (x og y i jordradier, y nedad)
export function streger(g, R, vinkel, afstand, tyk, bølge) {
  const c = Math.cos(vinkel), n = Math.sin(vinkel), da = afstand / R, skridt = 3 / R;
  g.beginPath();
  for (let s = -1 + da / 2, nr = 0; s < 1; s += da, nr++) {
    const halv = Math.sqrt(1 - s * s);
    let over = [], under = [];
    const luk = () => {
      if (over.length > 1) {
        over.concat(under.reverse()).forEach(([x, y], i) => (i ? g.lineTo(x * R, y * R) : g.moveTo(x * R, y * R)));
        g.closePath();
      }
      over = [];
      under = [];
    };
    for (let t = -halv; t < halv + skridt; t += skridt) {
      const u = Math.min(t, halv), w = s + bølge * Math.sin(u * 9 + nr * 1.7) * da;
      const x = u * c - w * n, y = u * n + w * c;
      const d = tyk(x, y) * da * (0.92 + 0.16 * Math.sin(u * 31 + nr * 5.3)) / 2;
      if (d * R < 0.09) { luk(); continue; }
      over.push([x + n * d, y - c * d]);
      under.push([x - n * d, y + c * d]);
    }
    luk();
  }
  g.fill();
}

export const lavTekst = (g, { skrift, bred }) => (t, x, y, { str = 15, farve = F.BLÆK, align = 'center', fed = false, kursiv = false, kant = true } = {}) => {
  g.font = `${kursiv ? 'italic ' : ''}${fed ? 'bold ' : ''}${Math.round(str)}px ${skrift}`;
  const b = g.measureText(t).width;
  const vx = klem(align === 'center' ? x - b / 2 : align === 'right' ? x - b : x, 3, Math.max(3, bred() - b - 3));
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  if (kant) {
    g.strokeStyle = F.PAPIR;
    g.lineWidth = str * 0.3;
    g.lineJoin = 'round';
    g.strokeText(t, vx, y);
  }
  g.fillStyle = farve;
  g.fillText(t, vx, y);
};

export function lavFaldstreger(g, { pk, rolig }) {
  const cirkel = (x, y, r) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 2 * Math.PI); };
  const linje = (x1, y1, x2, y2) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
  // En faldstreg i guld fra den fælles øverste linje, med en lille tværstreg for enden, når uret er stoppet
  function streg(b, { x, l }, ender, lys = 0) {
    if (l < 0.5) return;
    g.lineCap = 'butt';
    g.strokeStyle = F.GULD_KANT;
    g.lineWidth = b.bred + 2.4;
    linje(x, b.y0 - 1.2, x, b.y0 + l + 1.2);
    g.strokeStyle = F.GULD;
    g.lineWidth = b.bred;
    linje(x, b.y0, x, b.y0 + l);
    if (lys > 0) {
      g.strokeStyle = `rgba(255, 246, 214, ${lys})`;
      linje(x, b.y0, x, b.y0 + l);
    }
    if (ender > 0) {
      g.strokeStyle = F.GULD_KANT;
      g.lineWidth = 2.6;
      for (const y of [b.y0, b.y0 + l]) linje(x - 8 * pk() * ender, y, x + 8 * pk() * ender, y);
    }
  }
  // Et varmt skær bag de to streger, når de passer, en ring af lys og gnister
  function glød(b, t) {
    const x = b.midt, y = b.y0 + b.L / 2, r = b.L * 0.62, styrke = rolig ? 0.4 : 0.4 + 0.5 * (1 - glat(0, 1.2, t));
    g.save();
    g.translate(x, y);
    g.scale(0.55, 1);
    const l = g.createRadialGradient(0, 0, 0, 0, 0, r);
    l.addColorStop(0, `rgba(255, 196, 64, ${styrke})`);
    l.addColorStop(1, 'rgba(255, 196, 64, 0)');
    g.fillStyle = l;
    g.fillRect(-r, -r, 2 * r, 2 * r);
    g.restore();
    if (t > 1.1 || rolig) return;
    const n = t / 1.1, ud = 1 - (1 - n) ** 3;
    cirkel(x, y, (16 + 70 * ud) * pk());
    g.strokeStyle = `rgba(214, 140, 16, ${0.85 * (1 - n)})`;
    g.lineWidth = 5 * (1 - n) + 0.5;
    g.stroke();
    for (let i = 0; i < 26; i++) {
      const side = i % 2 ? 1 : -1, s = 0.5 + 0.5 * Math.sin(i * 5.1), op = (i / 25 - 0.5) * b.L;
      cirkel(x + side * (6 + (24 + 60 * s) * ud) * pk(), y + op * (1 + 0.12 * ud) + 22 * n * n, 2.8 * pk() * (1 - n));
      g.fillStyle = i % 3 ? F.GULD : F.GULD_KANT;
      g.fill();
    }
  }
  // "=" i et segl midt på de to streger
  function segl(b, y, t) {
    const n = rolig ? 1 : hop((t - 0.08) / 0.4), r = 13.5 * pk() * n;
    if (r < 1) return;
    cirkel(b.midt, y, r);
    g.fillStyle = '#ffe9b4';
    g.fill();
    g.strokeStyle = F.GULD_KANT;
    g.lineWidth = 2.4;
    g.stroke();
    g.strokeStyle = F.BLÆK;
    g.lineCap = 'round';
    g.lineWidth = 2.8 * pk();
    for (const d of [-0.25, 0.25]) linje(b.midt - r * 0.45, y + d * r, b.midt + r * 0.45, y + d * r);
  }
  return { streg, glød, segl };
}
