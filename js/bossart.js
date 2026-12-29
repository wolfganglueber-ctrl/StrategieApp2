// Zeichnung des Bosses „Urdrache“ (Modus Bosskampf). Ursprung = Bodenmitte, etwa 190 × 150 Einheiten groß.
// phase 1–3: Glutrisse, Augen und Rachen brennen mit jeder Phase heller.
import { hash, shade, mix } from './art.js';

const UD = {
  line: '#0d0807', scale: '#4b4540', scaleD: '#1d1917', scaleL: '#8d8174', plate: '#a5937a', plateD: '#4e4232',
  horn: '#d9cbb0', hornD: '#5d4f3c', memb: '#6b1f18', membD: '#260a09',
};
const UD_GLOW = [null, ['#ffb347', '#e2571a', 0.65], ['#ffd76a', '#ff6a1c', 0.9], ['#fff4c2', '#ff8a24', 1]];

function udPath(ctx, pts, close = true) {
  // pts: [x,y] = Linie, [cx,cy,x,y] = quadratische Kurve, [ax,ay,bx,by,x,y] = Bézierkurve
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (const p of pts.slice(1)) {
    if (p.length === 2) ctx.lineTo(...p);
    else if (p.length === 4) ctx.quadraticCurveTo(...p);
    else ctx.bezierCurveTo(...p);
  }
  if (close) ctx.closePath();
}
function udInk(ctx, w = 1.4) {
  ctx.strokeStyle = UD.line;
  ctx.lineWidth = w;
  ctx.lineJoin = 'round';
  ctx.stroke();
}
function udLin(ctx, x0, y0, x1, y1, ...cols) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  cols.forEach((c, i) => g.addColorStop(i / (cols.length - 1), c));
  return g;
}

// Glutriss: heller Kern mit weichem Schein
function udCrack(ctx, phase, pts, w = 1.3) {
  const [hot, warm, a] = UD_GLOW[phase];
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.strokeStyle = '#120605';
  ctx.lineWidth = w * 2.1;
  ctx.stroke();
  ctx.globalAlpha = a;
  ctx.shadowColor = warm;
  ctx.shadowBlur = 3 + phase * 3;
  ctx.strokeStyle = warm;
  ctx.lineWidth = w * (0.9 + phase * 0.15);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = hot;
  ctx.lineWidth = w * 0.42;
  ctx.stroke();
  ctx.restore();
}

// Reihen dachziegelartiger Schuppen innerhalb der aktuellen Fläche (path wird als Maske benutzt)
function udScales(ctx, path, x0, y0, x1, y1, size, seed = 1) {
  ctx.save();
  path();
  ctx.clip();
  for (let r = 0, y = y0; y < y1; r++, y += size * 0.72) {
    for (let c = 0, x = x0 + (r % 2) * size * 0.5; x < x1; c++, x += size) {
      const h = hash(seed * 97 + r * 31 + c * 7);
      const f = (h - 0.5) * 0.36;
      ctx.beginPath();
      ctx.moveTo(x - size * 0.52, y);
      ctx.quadraticCurveTo(x - size * 0.45, y + size * 0.62, x, y + size * 0.86);
      ctx.quadraticCurveTo(x + size * 0.45, y + size * 0.62, x + size * 0.52, y);
      ctx.fillStyle = f > 0 ? `rgba(255,235,205,${(f * 0.9).toFixed(3)})` : `rgba(0,0,0,${(-f * 1.3).toFixed(3)})`;
      ctx.fill();
      ctx.strokeStyle = 'rgba(10,6,4,0.5)';
      ctx.lineWidth = 0.5;
      ctx.stroke();
    }
  }
  ctx.restore();
}

function udHorn(ctx, pts, w, far = false) {
  // Horn als verjüngter Strang entlang einer quadratischen Kurve, mit Wachstumsrillen
  const [a, b, c] = pts, L = [], R = [], n = 16;
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    const x = u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], y = u * u * a[1] + 2 * u * t * b[1] + t * t * c[1];
    const dx = 2 * u * (b[0] - a[0]) + 2 * t * (c[0] - b[0]), dy = 2 * u * (b[1] - a[1]) + 2 * t * (c[1] - b[1]), d = Math.hypot(dx, dy) || 1;
    const q = (w / 2) * (1 - t) ** 0.8;
    L.push([x - (dy / d) * q, y + (dx / d) * q]);
    R.push([x + (dy / d) * q, y - (dx / d) * q]);
  }
  ctx.beginPath();
  [...L, ...R.slice().reverse()].forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fillStyle = udLin(ctx, a[0], a[1], c[0], c[1], far ? shade(UD.hornD, -0.25) : UD.hornD, far ? UD.hornD : UD.horn, far ? '#8e7f66' : '#f6ecd8');
  ctx.fill();
  udInk(ctx, 1);
  ctx.strokeStyle = 'rgba(40,28,16,0.45)';
  ctx.lineWidth = 0.5;
  for (let i = 2; i < n - 4; i += 2) {
    ctx.beginPath();
    ctx.moveTo(...L[i]);
    ctx.lineTo(...R[i]);
    ctx.stroke();
  }
}

// Ein Flügel (rechts; links gespiegelt): Arm, vier Finger, zerfetzte Haut mit Löchern
function udWing(ctx, phase, seed) {
  const sh = [15, -62], el = [44, -104], wr = [62, -128];
  const tips = [[99, -112], [101, -76], [84, -44], [55, -30]];
  const skin = () => {
    ctx.beginPath();
    ctx.moveTo(...sh);
    ctx.lineTo(...el);
    ctx.lineTo(...wr);
    ctx.quadraticCurveTo(84, -130, ...tips[0]);
    // ausgefranste Kanten zwischen den Fingern
    for (let k = 0; k < tips.length; k++) {
      const [x0, y0] = tips[k], [x1, y1] = tips[k + 1] || [17, -38];
      const cx = (x0 + x1) / 2 - 13, cy = (y0 + y1) / 2 - 7, n = 7;
      for (let i = 1; i <= n; i++) {
        const t = i / n, u = 1 - t;
        const x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * y0 + 2 * u * t * cy + t * t * y1;
        const j = i < n ? (i % 2 ? 1 : -1) * (1.6 + hash(seed * 13 + k * 17 + i) * 3.4) : 0;
        ctx.lineTo(x + j * 0.7, y - j);
      }
    }
    ctx.closePath();
    // Risse und Löcher in der Haut
    for (const [hx, hy, r] of [[78, -92, 4.4], [66, -62, 3.4], [84, -68, 2.6], [47, -56, 2.4]]) {
      ctx.moveTo(hx + r, hy);
      for (let i = 1; i <= 7; i++) {
        const a = -(i / 7) * Math.PI * 2, q = r * (0.65 + hash(seed + i * 5 + hx) * 0.7);
        ctx.lineTo(hx + Math.cos(a) * q, hy + Math.sin(a) * q * 1.5);
      }
    }
  };
  skin();
  const g = ctx.createRadialGradient(40, -70, 6, 62, -80, 66);
  g.addColorStop(0, UD.membD);
  g.addColorStop(0.55, UD.memb);
  g.addColorStop(1, mix(UD.memb, '#d2683a', 0.45));
  ctx.fillStyle = g;
  ctx.fill('evenodd');
  udInk(ctx, 1.3);
  // Adern
  ctx.save();
  skin();
  ctx.clip('evenodd');
  ctx.strokeStyle = 'rgba(20,4,4,0.4)';
  ctx.lineWidth = 0.7;
  for (let k = 0; k < 11; k++) {
    const t = k / 10, ex = 100 - t * 62, ey = -104 + t * 76;
    ctx.beginPath();
    ctx.moveTo(...wr);
    ctx.quadraticCurveTo(66 - t * 10, -92 + t * 10, ex, ey);
    ctx.stroke();
  }
  if (phase > 1) {
    const e = ctx.createRadialGradient(30, -52, 4, 40, -60, 60);
    e.addColorStop(0, `rgba(255,110,30,${phase === 3 ? 0.5 : 0.28})`);
    e.addColorStop(1, 'rgba(255,80,20,0)');
    ctx.fillStyle = e;
    ctx.fillRect(0, -140, 110, 130);
  }
  ctx.restore();
  // Finger und Arm
  const bone = (a, b, c, w) => {
    for (const [col, k] of [[UD.line, w + 2], [UD.scaleD, w], [UD.scale, w * 0.5]]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = k;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(...a);
      ctx.quadraticCurveTo(...b, ...c);
      ctx.stroke();
    }
  };
  bone(wr, [84, -128], tips[0], 2);
  bone(wr, [88, -104], tips[1], 2);
  bone(wr, [76, -88], tips[2], 2);
  bone(wr, [60, -78], tips[3], 2);
  bone(sh, [24, -92], el, 7);
  bone(el, [50, -122], wr, 5);
  udHorn(ctx, [[60, -127], [62, -139], [74, -144]], 5);
  udHorn(ctx, [[43, -104], [36, -110], [35, -119]], 4.4);
}

export function drawUrdrache(ctx, phase = 1) {
  const [hot, warm] = UD_GLOW[phase];
  const both = (fn) => { fn(1); ctx.save(); ctx.scale(-1, 1); fn(-1); ctx.restore(); };
  ctx.save();
  ctx.lineJoin = 'round';
  // Schatten und Glutschein am Boden
  const sh = ctx.createRadialGradient(0, 0, 10, 0, 0, 70);
  sh.addColorStop(0, 'rgba(0,0,0,0.6)');
  sh.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.scale(1, 0.3);
  ctx.fillStyle = sh;
  ctx.fillRect(-80, -80, 160, 160);
  ctx.restore();
  both((s) => udWing(ctx, phase, s > 0 ? 3 : 8));
  // Schwanz: hinter dem Körper hervor, rechts nach vorn, endet in einer Knochenkeule
  const tail = [];
  for (let i = 0; i <= 30; i++) {
    const t = i / 30, u = 1 - t, P = [[12, -14], [62, -26], [84, 4], [44, 8]];
    tail.push([0, 1].map((k) => u * u * u * P[0][k] + 3 * u * u * t * P[1][k] + 3 * u * t * t * P[2][k] + t * t * t * P[3][k]));
  }
  const tw = (i) => 11 - (i / 30) * 7.4;
  const tailP = () => {
    const L = [], R = [];
    tail.forEach(([x, y], i) => {
      const a = tail[Math.max(0, i - 1)], b = tail[Math.min(30, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
      L.push([x - (dy / d) * tw(i), y + (dx / d) * tw(i)]);
      R.push([x + (dy / d) * tw(i), y - (dx / d) * tw(i)]);
    });
    udPath(ctx, [...L, ...R.reverse()]);
  };
  for (let i = 4; i < 28; i += 3) {
    const [x, y] = tail[i], w = tw(i), side = i < 17 ? -1 : 0.2;
    udHorn(ctx, [[x, y + side * w * 0.6], [x + 3, y - w - 3], [x + 6, y - w - 6 + i * 0.12]], 6 - i * 0.1);
  }
  tailP();
  ctx.fillStyle = udLin(ctx, 0, -28, 0, 14, UD.scaleL, UD.scale, UD.scaleD);
  ctx.fill();
  udInk(ctx, 1.6);
  udScales(ctx, tailP, 5, -32, 84, 16, 6, 5);
  for (const [a, b, c] of [[[45, 8], [36, 1], [29, 1]], [[44, 9], [34, 9], [26, 12]], [[46, 6], [42, -3], [36, -8]], [[46, 10], [42, 15], [35, 18]]]) udHorn(ctx, [a, b, c], 6);
  // Hinterbeine
  both(() => {
    const leg = () => udPath(ctx, [[14, -34], [36, -40, 42, -22], [46, -8, 38, 0], [30, 5, 18, 3], [8, -6, 14, -34]]);
    leg();
    ctx.fillStyle = udLin(ctx, 12, -38, 40, 4, UD.scale, UD.scaleD);
    ctx.fill();
    udInk(ctx, 1.6);
    udScales(ctx, leg, 6, -42, 48, 6, 6.4, 9);
    for (const x of [24, 31, 38]) udHorn(ctx, [[x, 0], [x + 3, 1], [x + 4, 7]], 5);
  });
  // Rumpf
  const body = () => udPath(ctx, [[-22, -66], [-34, -48, -29, -22], [-24, 2, 0, 3], [24, 2, 29, -22], [34, -48, 22, -66], [12, -78, 0, -78], [-12, -78, -22, -66]]);
  body();
  ctx.fillStyle = udLin(ctx, -30, -76, 26, 4, UD.scaleL, UD.scale, UD.scaleD);
  ctx.fill();
  udInk(ctx, 1.8);
  udScales(ctx, body, -36, -80, 36, 4, 7, 2);
  // Bauchplatten
  for (let k = 0; k < 8; k++) {
    const y = -62 + k * 8, w = 11 + Math.sin(((k + 1.5) / 9) * Math.PI) * 6;
    udPath(ctx, [[-w, y], [0, y + 5.4, w, y], [w * 0.98, y + 8], [0, y + 13.6, -w * 0.98, y + 8]]);
    ctx.fillStyle = udLin(ctx, -w, y, w, y + 9, UD.plate, mix(UD.plate, UD.plateD, 0.35), UD.plateD);
    ctx.fill();
    udInk(ctx, 0.9);
  }
  // Herzglut in der Brust
  const heart = ctx.createRadialGradient(0, -48, 1, 0, -48, 15 + phase * 5);
  heart.addColorStop(0, hot);
  heart.addColorStop(0.35, warm);
  heart.addColorStop(1, 'rgba(255,80,10,0)');
  ctx.globalAlpha = [0, 0.4, 0.68, 0.95][phase];
  ctx.fillStyle = heart;
  ctx.fillRect(-32, -80, 64, 64);
  ctx.globalAlpha = 1;
  udCrack(ctx, phase, [[-2, -62], [3, -55], [-3, -48], [4, -40], [0, -32]], 1.7);
  udCrack(ctx, phase, [[3, -55], [11, -52], [14, -45]], 1.2);
  udCrack(ctx, phase, [[-3, -48], [-12, -44], [-14, -36]], 1.2);
  if (phase > 1) { udCrack(ctx, phase, [[4, -40], [10, -32], [8, -22]], 1.2); udCrack(ctx, phase, [[-21, -58], [-26, -46], [-22, -36]], 1.3); }
  if (phase > 2) { udCrack(ctx, phase, [[0, -32], [-6, -22], [-2, -12]], 1.4); udCrack(ctx, phase, [[22, -60], [27, -48], [22, -34], [25, -26]], 1.4); }
  // Schulterplatten aus Fels
  both((s) => {
    for (const [x, y, w, h] of [[24, -54, 17, 14], [21, -64, 16, 14]]) {
      udPath(ctx, [[x - w * 0.6, y + h * 0.3], [x - w * 0.5, y - h * 0.7, x + w * 0.1, y - h * 0.8], [x + w * 0.8, y - h * 0.5], [x + w * 0.9, y + h * 0.2], [x + w * 0.4, y + h * 0.75, x - w * 0.6, y + h * 0.3]]);
      ctx.fillStyle = udLin(ctx, x - w * s, y - h, x + w * s, y + h, UD.scaleL, UD.scale, UD.scaleD);
      ctx.fill();
      udInk(ctx, 1.4);
    }
    udHorn(ctx, [[30, -66], [40, -74], [42, -86]], 7);
    udHorn(ctx, [[35, -56], [46, -60], [51, -70]], 6);
  });
  // Vorderbeine: stehen vorn, mit großen Pranken
  both((s) => {
    const arm = () => udPath(ctx, [[17, -50], [36, -54, 38, -36], [37, -22, 32, -12], [34, 2], [36, 10, 24, 10], [10, 10, 14, 1], [17, -14], [13, -34, 17, -50]]);
    arm();
    ctx.fillStyle = udLin(ctx, 13, -52, 36, 10, UD.scaleL, UD.scale, UD.scaleD);
    ctx.fill();
    udInk(ctx, 1.7);
    udScales(ctx, arm, 8, -56, 42, 12, 6, s > 0 ? 4 : 6);
    udCrack(ctx, phase, [[30, -44], [25, -34], [30, -25], [24, -15]], 1.3);
    udHorn(ctx, [[35, -32], [43, -34], [46, -42]], 5);
    for (const x of [14.5, 21, 27.5, 33.5]) {
      udPath(ctx, [[x - 4, 4], [x, -1, x + 4, 4], [x + 3, 12, x, 12], [x - 3, 12, x - 4, 4]]);
      ctx.fillStyle = UD.scale;
      ctx.fill();
      udInk(ctx, 1);
      udHorn(ctx, [[x, 9], [x + 0.6, 12], [x + 0.4, 18]], 5);
    }
  });
  // Hals, nach vorn gebeugt
  const neck = () => udPath(ctx, [[-17, -66], [-19, -84, -13, -98], [13, -98], [19, -84, 17, -66], [0, -54, -17, -66]]);
  neck();
  ctx.fillStyle = udLin(ctx, -18, -96, 18, -62, UD.scaleL, UD.scale, UD.scaleD);
  ctx.fill();
  udInk(ctx, 1.6);
  udScales(ctx, neck, -22, -100, 22, -56, 6, 7);
  for (let k = 0; k < 5; k++) {
    const y = -86 + k * 5.4, w = 7.6 + k * 0.5;
    udPath(ctx, [[-w, y], [0, y + 4, w, y], [w, y + 5.2], [0, y + 9.4, -w, y + 5.2]]);
    ctx.fillStyle = udLin(ctx, -w, y, w, y + 6, UD.plate, UD.plateD);
    ctx.fill();
    udInk(ctx, 0.8);
  }
  // Hörnerkrone (hinten zuerst)
  both(() => {
    udHorn(ctx, [[5, -118], [6, -134], [2.5, -146]], 7, true);
    udHorn(ctx, [[10, -116], [19, -136], [14, -156]], 8.5, true);
    udHorn(ctx, [[15, -108], [34, -110], [38, -96]], 7);
    udHorn(ctx, [[14, -113], [40, -124], [33, -151]], 11);
    udHorn(ctx, [[15, -101], [27, -99], [31, -88]], 5.4);
  });
  // Unterkiefer und Rachen
  udPath(ctx, [[-11, -96], [-11, -80, -6, -73], [0, -69, 6, -73], [11, -80, 11, -96]]);
  ctx.fillStyle = udLin(ctx, 0, -96, 0, -70, UD.scaleD, UD.scale);
  ctx.fill();
  udInk(ctx, 1.5);
  udPath(ctx, [[-8.4, -95], [-8, -82, -4.6, -77], [0, -74.4, 4.6, -77], [8, -82, 8.4, -95]]);
  const maw = ctx.createRadialGradient(0, -85, 0.5, 0, -85, 12);
  maw.addColorStop(0, hot);
  maw.addColorStop(0.45, warm);
  maw.addColorStop(1, '#3a0a04');
  ctx.fillStyle = maw;
  ctx.fill();
  const tooth = (x, y, h, w = 1.5) => {
    udPath(ctx, [[x - w, y], [x + w, y], [x, y + h]]);
    ctx.fillStyle = '#f6eedb';
    ctx.fill();
    udInk(ctx, 0.5);
  };
  for (const [x, h] of [[-5, -5.6], [-2, -3.4], [2, -3.4], [5, -5.6]]) tooth(x, -76.4, h, 1.2);
  udHorn(ctx, [[-3, -73], [-4.4, -66], [-2, -61]], 3.6);
  udHorn(ctx, [[3, -73], [4.4, -66], [2, -61]], 3.6);
  // Schädel von vorn: breite Stirn, schmale Schnauze
  const skull = () => udPath(ctx, [[0, -123], [11, -122, 16, -112], [19, -106, 14, -101], [11, -98, 9.6, -92], [8, -85, 0, -84.6], [-8, -85, -9.6, -92], [-11, -98, -14, -101], [-19, -106, -16, -112], [-11, -122, 0, -123]]);
  skull();
  ctx.fillStyle = udLin(ctx, -12, -124, 12, -84, UD.scaleL, UD.scale, shade(UD.scale, -0.35));
  ctx.fill();
  udInk(ctx, 1.7);
  udScales(ctx, skull, -20, -124, 20, -106, 5, 3);
  // Nasenrücken und Stirnplatte
  udPath(ctx, [[0, -121], [5.4, -112], [3.4, -99], [4.6, -91], [0, -88.6], [-4.6, -91], [-3.4, -99], [-5.4, -112]]);
  ctx.fillStyle = udLin(ctx, -5, -120, 5, -90, '#b5a791', UD.scaleL, UD.scale);
  ctx.fill();
  udInk(ctx, 0.9);
  udHorn(ctx, [[0, -96], [0, -104], [0, -108]], 4.6);
  both(() => {
    // Augenhöhle, Auge und wulstige Braue
    udPath(ctx, [[4.6, -103.4], [9, -109, 14.4, -107.6], [12.6, -101.6, 6.6, -100.8]]);
    ctx.fillStyle = '#100504';
    ctx.fill();
    ctx.save();
    ctx.shadowColor = warm;
    ctx.shadowBlur = 5 + phase * 4;
    udPath(ctx, [[6, -103], [9.4, -106.6, 13.2, -106], [11.4, -102, 7, -101.8]]);
    ctx.fillStyle = udLin(ctx, 6, -103, 13, -105, warm, hot);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#1a0503';
    ctx.beginPath();
    ctx.ellipse(9.4, -104.1, 0.6, 1.9, 0.15, 0, Math.PI * 2);
    ctx.fill();
    udPath(ctx, [[3.4, -103.6], [8, -111, 17, -111.4], [17.6, -108.4], [10, -108.4, 5, -101.8]]);
    ctx.fillStyle = udLin(ctx, 4, -111, 16, -104, UD.scaleL, UD.scaleD);
    ctx.fill();
    udInk(ctx, 1);
    // Nüster und Oberzähne
    ctx.fillStyle = phase > 1 ? warm : '#140706';
    ctx.beginPath();
    ctx.ellipse(4.4, -90.6, 1.7, 1, -0.5, 0, Math.PI * 2);
    ctx.fill();
    udInk(ctx, 0.6);
    tooth(8.2, -89.6, 8, 1.5);
    tooth(5.4, -86.8, 5, 1.2);
    tooth(2.4, -85.6, 3.6, 1);
  });
  udCrack(ctx, phase, [[-11, -118], [-8, -112], [-10, -108]], 1);
  if (phase > 1) udCrack(ctx, phase, [[8, -119], [10, -113], [7, -110]], 1);
  // Alte Kampfspuren: steckengebliebenes Schwert, Speer und Pfeile
  ctx.save();
  ctx.translate(-27, -60);
  ctx.rotate(-0.62);
  ctx.fillStyle = udLin(ctx, -1.6, 0, 1.6, 0, '#e5e7eb', '#8b939c');
  ctx.fillRect(-1.6, -17, 3.2, 17);
  ctx.strokeStyle = UD.line;
  ctx.lineWidth = 0.7;
  ctx.strokeRect(-1.6, -17, 3.2, 17);
  ctx.fillStyle = '#8a6a2a';
  ctx.fillRect(-5, -19, 10, 2.4);
  ctx.strokeRect(-5, -19, 10, 2.4);
  ctx.fillStyle = '#4a2c18';
  ctx.fillRect(-1.2, -26, 2.4, 7);
  ctx.strokeRect(-1.2, -26, 2.4, 7);
  ctx.restore();
  for (const [x, y, a, l] of [[29, -47, 0.9, 15], [33, -44, 1.15, 13], [-33, -30, -1.2, 14]]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.strokeStyle = '#2a1a10';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -l);
    ctx.stroke();
    ctx.strokeStyle = '#9a7448';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.fillStyle = '#d8d2c4';
    udPath(ctx, [[0, -l + 4], [2.4, -l + 1], [2.4, -l - 3], [0, -l], [-2.4, -l - 3], [-2.4, -l + 1]]);
    ctx.fill();
    udInk(ctx, 0.5);
    ctx.restore();
  }
  // Funken, ab Phase 3 Flammen aus Rücken und Maul
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < phase * 9; i++) {
    const x = (hash(i * 3 + 1) - 0.5) * 120, y = -20 - hash(i * 7 + 2) * 120, r = 0.6 + hash(i + 40) * 1.3;
    ctx.fillStyle = i % 2 ? hot : warm;
    ctx.globalAlpha = 0.35 + hash(i + 9) * 0.6;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.restore();
}

// Platzbedarf der Zeichnung um den Ursprung (für den Bildpuffer)
export const BOSS_BOX = { left: 108, right: 108, top: 162, bottom: 26 };

// Höhle: verbrannter Boden mit Felsbrocken und Knochen (Ursprung = Feldmitte, k = Maßstab)
export function drawLair(ctx, k = 1) {
  ctx.save();
  ctx.scale(k, k);
  const g = ctx.createRadialGradient(0, 4, 8, 0, 4, 96);
  g.addColorStop(0, 'rgba(22,12,8,0.85)');
  g.addColorStop(0.6, 'rgba(38,22,14,0.55)');
  g.addColorStop(1, 'rgba(38,22,14,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 6, 96, 72, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + hash(i) * 0.3, d = 58 + hash(i + 20) * 22, r = 6 + hash(i + 40) * 9;
    const x = Math.cos(a) * d, y = 6 + Math.sin(a) * d * 0.75;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(x + 3, y + r * 0.45, r * 1.1, r * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = udLin(ctx, x - r, y - r, x + r, y + r, '#8b8176', '#4c443d', '#26201c');
    udPath(ctx, [[x - r, y + r * 0.4], [x - r * 0.7, y - r * 0.6], [x + r * 0.1, y - r], [x + r * 0.8, y - r * 0.4], [x + r, y + r * 0.45], [x, y + r * 0.7]]);
    ctx.fill();
    udInk(ctx, 0.9);
  }
  // Knochen und Schädel
  for (const [x, y, a] of [[-46, 30, 0.4], [40, 40, -0.7], [-20, 48, 1.3], [54, -8, 0.2]]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.fillStyle = '#e2d8c0';
    ctx.beginPath();
    ctx.rect(-7, -1.3, 14, 2.6);
    for (const [bx, by] of [[-7, -1.8], [-7, 1.8], [7, -1.8], [7, 1.8]]) { ctx.moveTo(bx + 2.2, by); ctx.arc(bx, by, 2.2, 0, Math.PI * 2); }
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// Portalstein: Bogen aus drei alten Steinen; besetzt (open) wirbelt darin blaues Licht
export function drawPortal(ctx, k, open, now) {
  ctx.save();
  ctx.scale(k, k);
  const p = 0.5 + 0.5 * Math.sin(now / 400);
  if (open) {
    const g = ctx.createRadialGradient(0, 2, 4, 0, 2, 38);
    g.addColorStop(0, `rgba(96,200,255,${0.55 + 0.2 * p})`);
    g.addColorStop(1, 'rgba(96,200,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 2, 38, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(3, 16, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Durchgang
  ctx.fillStyle = open ? udLin(ctx, 0, -28, 0, 14, '#dff6ff', '#4cb8f5', '#1d5fae') : 'rgba(14,16,22,0.72)';
  ctx.beginPath();
  ctx.rect(-12, -26, 24, 41);
  ctx.fill();
  if (open) {
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 3; i++) {
      const a = now / 500 + i * 2.1;
      ctx.beginPath();
      ctx.ellipse(0, -5, 9 - i * 2.4, 15 - i * 4, 0, a, a + 2.6);
      ctx.stroke();
    }
  }
  const stone = (pts) => { ctx.fillStyle = udLin(ctx, -22, -40, 22, 16, '#a9a69c', '#6d6a63', '#403d39'); udPath(ctx, pts); ctx.fill(); udInk(ctx, 1.3); };
  stone([[-21, 16], [-20, -25], [-11, -26], [-10, 16]]);
  stone([[10, 16], [11, -26], [20, -25], [21, 16]]);
  stone([[-26, -26], [-24, -37], [2, -40], [24, -36], [26, -26]]);
  // Runen
  ctx.strokeStyle = open ? `rgba(150,225,255,${0.7 + 0.3 * p})` : 'rgba(40,44,52,0.8)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (const x of [-15.5, 15.5]) { ctx.moveTo(x - 2, -14); ctx.lineTo(x + 2, -10); ctx.lineTo(x - 2, -6); ctx.moveTo(x, 0); ctx.lineTo(x, 7); }
  ctx.moveTo(-6, -31); ctx.lineTo(0, -34); ctx.lineTo(6, -31); ctx.lineTo(0, -28); ctx.closePath();
  ctx.stroke();
  ctx.restore();
}
