// Zeichenfunktionen für Gelände, Städte und Spielfiguren ("Miniaturen").
// Alle Figuren sind in Koordinaten für eine Hex-Größe von 40 entworfen und werden skaliert.
import { SQRT3 } from './hex.js';

export function hash(i) {
  let x = (i + 1) * 374761393;
  x = (x ^ (x >>> 13)) * 1274126177;
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

export function hexPath(ctx, x, y, r) {
  ctx.beginPath();
  for (let k = 0; k < 6; k++) {
    const a = (Math.PI / 180) * (60 * k - 30);
    const px = x + r * Math.cos(a), py = y + r * Math.sin(a);
    if (k === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function hexCorner(x, y, r, k) {
  const a = (Math.PI / 180) * (60 * k - 30);
  return [x + r * Math.cos(a), y + r * Math.sin(a)];
}

// Farbe aufhellen/abdunkeln (#rrggbb, f in −1..1)
export function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  if (f >= 0) { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; }
  else { r *= 1 + f; g *= 1 + f; b *= 1 + f; }
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}
export function mix(hexA, hexB, t) {
  const a = parseInt(hexA.slice(1), 16), b = parseInt(hexB.slice(1), 16);
  const ch = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
  return '#' + [16, 8, 0].map((s) => ch(s).toString(16).padStart(2, '0')).join('');
}

// ------------------------------------------------------------------ Gelände

export const TILE = {
  plain: { top: '#86cf52', dark: '#5fa83a', side: '#7a5530' },
  forest: { top: '#4f9a3c', dark: '#357a2a', side: '#6b4a2a' },
  hill: { top: '#c3b061', dark: '#9c8a43', side: '#7d6338' },
  mountain: { top: '#9a9488', dark: '#77716a', side: '#5e574f' },
  water: { top: '#2f86c9', dark: '#1d5f99', side: '#174a78' },
  clay: { top: '#b98a5c', dark: '#8f6440', side: '#6e4a2c' },
};

export function drawTileTop(ctx, t, x, y, H, seed) {
  const c = TILE[t];
  const g = ctx.createLinearGradient(x - H * 0.6, y - H, x + H * 0.5, y + H);
  g.addColorStop(0, shade(c.top, 0.18));
  g.addColorStop(0.55, c.top);
  g.addColorStop(1, c.dark);
  ctx.fillStyle = g;
  hexPath(ctx, x, y, H);
  ctx.fill();

  // Struktur
  ctx.save();
  hexPath(ctx, x, y, H - 1);
  ctx.clip();
  if (t === 'plain') {
    for (let k = 0; k < 14; k++) {
      const px = x + (hash(seed * 31 + k) - 0.5) * H * 1.7, py = y + (hash(seed * 17 + k * 7) - 0.5) * H * 1.6;
      const dark = hash(seed + k * 13) > 0.45;
      ctx.strokeStyle = dark ? 'rgba(40,100,25,0.55)' : 'rgba(210,255,160,0.55)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(px - 2.5, py - 3.5);
      ctx.lineTo(px, py + 1);
      ctx.lineTo(px + 2.5, py - 3.5);
      ctx.moveTo(px, py + 1);
      ctx.lineTo(px, py - 4.5);
      ctx.stroke();
    }
    for (let k = 0; k < 3; k++) {
      if (hash(seed * 7 + k) < 0.5) continue;
      const px = x + (hash(seed * 3 + k * 5) - 0.5) * H * 1.3, py = y + (hash(seed * 9 + k * 3) - 0.5) * H * 1.2;
      ctx.fillStyle = hash(seed + k) > 0.5 ? '#fff6a8' : '#ffffff';
      ctx.beginPath();
      ctx.arc(px, py, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (t === 'forest') {
    for (let k = 0; k < 18; k++) {
      const px = x + (hash(seed * 29 + k) - 0.5) * H * 1.8, py = y + (hash(seed * 13 + k * 3) - 0.5) * H * 1.7;
      ctx.fillStyle = hash(seed + k * 5) > 0.5 ? 'rgba(20,60,15,0.35)' : 'rgba(150,210,90,0.25)';
      ctx.beginPath();
      ctx.ellipse(px, py, 3, 2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (t === 'hill') {
    for (let k = 0; k < 10; k++) {
      const px = x + (hash(seed * 23 + k) - 0.5) * H * 1.7, py = y + (hash(seed * 11 + k * 3) - 0.5) * H * 1.6;
      ctx.strokeStyle = 'rgba(110,90,30,0.45)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(px - 3, py);
      ctx.quadraticCurveTo(px, py - 3, px + 3, py);
      ctx.stroke();
    }
  } else if (t === 'mountain') {
    for (let k = 0; k < 12; k++) {
      const px = x + (hash(seed * 19 + k) - 0.5) * H * 1.7, py = y + (hash(seed * 7 + k * 3) - 0.5) * H * 1.6;
      ctx.fillStyle = hash(seed + k) > 0.5 ? 'rgba(60,55,50,0.35)' : 'rgba(255,255,255,0.18)';
      ctx.beginPath();
      ctx.arc(px, py, 1.5 + hash(seed + k * 3) * 2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (t === 'clay') {
    // Lehm: Risse und Geröll vom gesprengten Berg
    ctx.strokeStyle = 'rgba(80,50,25,0.5)';
    ctx.lineWidth = 1;
    for (let k = 0; k < 7; k++) {
      const px = x + (hash(seed * 21 + k) - 0.5) * H * 1.5, py = y + (hash(seed * 5 + k * 7) - 0.5) * H * 1.4;
      ctx.beginPath();
      ctx.moveTo(px - 4, py);
      ctx.lineTo(px - 1, py - 1.5);
      ctx.lineTo(px + 1.5, py + 1);
      ctx.lineTo(px + 4.5, py - 0.5);
      ctx.stroke();
    }
    for (let k = 0; k < 6; k++) {
      const px = x + (hash(seed * 13 + k) - 0.5) * H * 1.5, py = y + (hash(seed * 29 + k * 3) - 0.5) * H * 1.4;
      ctx.fillStyle = hash(seed + k * 11) > 0.5 ? '#8a7f74' : '#a39686';
      ctx.beginPath();
      ctx.ellipse(px, py, 1.6 + hash(seed + k) * 1.6, 1.1 + hash(seed + k * 2), 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (t === 'water') {
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1.4;
    ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      const px = x + (hash(seed * 7 + k) - 0.5) * H * 1.2, py = y + (hash(seed * 3 + k * 5) - 0.5) * H * 1.1;
      ctx.beginPath();
      ctx.moveTo(px - 6, py);
      ctx.quadraticCurveTo(px - 3, py - 2.5, px, py);
      ctx.quadraticCurveTo(px + 3, py + 2.5, px + 6, py);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Fase: oben hell, unten dunkel
  ctx.lineWidth = 2;
  for (let k = 0; k < 6; k++) {
    const [ax, ay] = hexCorner(x, y, H - 1.2, k);
    const [bx, by] = hexCorner(x, y, H - 1.2, k + 1);
    const upper = k >= 3; // Kanten oben/links
    ctx.strokeStyle = upper ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 1;
  hexPath(ctx, x, y, H);
  ctx.stroke();
}

// Seitenwand eines Feldes (sichtbar nach unten)
export function drawTileSide(ctx, t, x, y, H, D) {
  const c = TILE[t];
  const g = ctx.createLinearGradient(0, y, 0, y + H + D);
  g.addColorStop(0, shade(c.side, 0.1));
  g.addColorStop(1, shade(c.side, -0.35));
  ctx.fillStyle = g;
  ctx.beginPath();
  const p1 = hexCorner(x, y, H, 0), p2 = hexCorner(x, y, H, 1), p3 = hexCorner(x, y, H, 2), p4 = hexCorner(x, y, H, 3);
  ctx.moveTo(p1[0], p1[1]);
  ctx.lineTo(p2[0], p2[1]);
  ctx.lineTo(p3[0], p3[1]);
  ctx.lineTo(p4[0], p4[1]);
  ctx.lineTo(p4[0], p4[1] + D);
  ctx.lineTo(p3[0], p3[1] + D);
  ctx.lineTo(p2[0], p2[1] + D);
  ctx.lineTo(p1[0], p1[1] + D);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

function shadowEllipse(ctx, x, y, rx, ry, a = 0.28) {
  ctx.fillStyle = `rgba(0,0,0,${a})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

// Schlagschatten: Licht von links oben, Schatten fällt nach rechts unten
function castShadow(ctx, x, y, w, h, a = 0.26) {
  const g = ctx.createRadialGradient(x, y, 0, x + h * 0.3, y + h * 0.1, h * 0.6);
  g.addColorStop(0, `rgba(10,15,5,${a})`);
  g.addColorStop(1, 'rgba(10,15,5,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x + h * 0.28, y + h * 0.08, h * 0.5, w, 0.32, 0, Math.PI * 2);
  ctx.fill();
  shadowEllipse(ctx, x + w * 0.2, y + w * 0.1, w * 0.9, w * 0.35, a * 0.9);
}

function conifer(ctx, x, y, s) {
  castShadow(ctx, x, y, 6 * s, 22 * s);
  ctx.fillStyle = '#5a3a1e';
  ctx.fillRect(x - 1.3 * s, y - 4 * s, 2.6 * s, 5 * s);
  ctx.fillStyle = '#2e1c0d';
  ctx.fillRect(x + 0.2 * s, y - 4 * s, 1.1 * s, 5 * s);
  for (let l = 0; l < 3; l++) {
    const by = y - 3 * s - l * 5.5 * s, w = (8 - l * 2) * s, h = 9 * s;
    ctx.fillStyle = '#1f5e2a';
    ctx.beginPath();
    ctx.moveTo(x - w, by);
    ctx.lineTo(x, by - h);
    ctx.lineTo(x + w, by);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3b8a3c';
    ctx.beginPath();
    ctx.moveTo(x - w, by);
    ctx.lineTo(x, by - h);
    ctx.lineTo(x - w * 0.05, by);
    ctx.closePath();
    ctx.fill();
    // Unterkante jeder Lage wirft Schatten auf die nächste
    ctx.fillStyle = 'rgba(5,30,10,0.45)';
    ctx.beginPath();
    ctx.moveTo(x - w, by);
    ctx.lineTo(x + w, by);
    ctx.lineTo(x + w * 0.7, by + 1.4 * s);
    ctx.lineTo(x - w * 0.7, by + 1.4 * s);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(210,255,170,0.35)';
  ctx.beginPath();
  ctx.moveTo(x - 0.3 * s, y - 19.5 * s);
  ctx.lineTo(x - 2.2 * s, y - 15 * s);
  ctx.lineTo(x - 0.6 * s, y - 15.5 * s);
  ctx.closePath();
  ctx.fill();
}

function leafTree(ctx, x, y, s) {
  castShadow(ctx, x, y, 7 * s, 22 * s);
  ctx.fillStyle = '#5a3a1e';
  ctx.fillRect(x - 1.5 * s, y - 7 * s, 3 * s, 8 * s);
  ctx.fillStyle = '#2e1c0d';
  ctx.fillRect(x + 0.3 * s, y - 7 * s, 1.2 * s, 8 * s);
  const g = ctx.createRadialGradient(x - 3 * s, y - 15 * s, 1, x, y - 12 * s, 9 * s);
  g.addColorStop(0, '#8fd45e');
  g.addColorStop(0.6, '#3f9a3a');
  g.addColorStop(1, '#22652a');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x - 3.5 * s, y - 11 * s, 5.5 * s, 0, Math.PI * 2);
  ctx.arc(x + 3.5 * s, y - 11 * s, 5.5 * s, 0, Math.PI * 2);
  ctx.arc(x, y - 16 * s, 6.5 * s, 0, Math.PI * 2);
  ctx.fill();
  // Blattbüschel: Lichtflecken oben links, Schattentaschen unten rechts
  for (const [dx, dy, r, c] of [[-4, -17, 2.2, 'rgba(200,245,140,0.45)'], [-1, -20, 1.6, 'rgba(200,245,140,0.4)'], [-6, -12, 1.5, 'rgba(200,245,140,0.3)'], [4, -9, 2.6, 'rgba(10,45,15,0.4)'], [6, -13, 1.8, 'rgba(10,45,15,0.35)'], [1, -11, 1.6, 'rgba(10,45,15,0.3)']]) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawForest(ctx, x, y, H, seed) {
  const s = H / 40;
  const spots = [[-15, -6], [6, -12], [16, 2], [-6, 6], [-20, 10], [10, 16], [-2, -18]];
  const trees = spots.map(([dx, dy], k) => ({ x: x + dx * s + (hash(seed * 5 + k) - 0.5) * 4 * s, y: y + dy * s + 8 * s, k }));
  trees.sort((a, b) => a.y - b.y);
  for (const t of trees) {
    const sc = s * (0.85 + hash(seed * 11 + t.k) * 0.3);
    if (hash(seed * 3 + t.k) > 0.45) conifer(ctx, t.x, t.y, sc);
    else leafTree(ctx, t.x, t.y, sc);
  }
}

// Traubenhain: Rebstock mit leuchtenden violetten Trauben und magischem Schimmer
export function drawGrapes(ctx, x, y, H, seed) {
  const s = H / 40;
  ctx.save();
  // magischer Schein am Boden
  const g = ctx.createRadialGradient(x, y + 2 * s, 2 * s, x, y + 2 * s, 22 * s);
  g.addColorStop(0, 'rgba(216,180,254,0.55)');
  g.addColorStop(1, 'rgba(168,85,247,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y + 2 * s, 22 * s, 14 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  for (const [dx, dy] of [[-9, 4], [8, 6], [0, -4]]) {
    const bx = x + dx * s, by = y + dy * s;
    // Rebpfahl und Ranke
    ctx.strokeStyle = '#5b3a1e';
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.moveTo(bx, by + 8 * s);
    ctx.lineTo(bx, by - 8 * s);
    ctx.stroke();
    ctx.fillStyle = '#4d7c0f';
    for (const [lx, ly, r] of [[-3.5, -7, 3.4], [3.5, -6, 3], [0, -9.5, 2.8]]) {
      ctx.beginPath();
      ctx.ellipse(bx + lx * s, by + ly * s, r * s, r * 0.75 * s, lx * 0.15, 0, Math.PI * 2);
      ctx.fill();
    }
    // Traube: Beeren in Dreiecksform
    const berries = [[-2.4, -3], [0, -3], [2.4, -3], [-1.2, -0.8], [1.2, -0.8], [0, 1.4]];
    for (const [ox, oy] of berries) {
      ctx.fillStyle = hash(seed * 7 + ox * 3 + oy) > 0.5 ? '#9333ea' : '#7e22ce';
      ctx.beginPath();
      ctx.arc(bx + ox * s, by + oy * s, 1.5 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(245,208,254,0.85)';
      ctx.beginPath();
      ctx.arc(bx + (ox - 0.5) * s, by + (oy - 0.5) * s, 0.5 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Funkeln
  ctx.fillStyle = '#fef3c7';
  for (let k = 0; k < 3; k++) {
    const px = x + (hash(seed * 13 + k) - 0.5) * 26 * s, py = y + (hash(seed * 17 + k) - 0.5) * 18 * s - 4 * s;
    ctx.beginPath();
    ctx.moveTo(px, py - 2.2 * s);
    ctx.lineTo(px + 0.7 * s, py);
    ctx.lineTo(px, py + 2.2 * s);
    ctx.lineTo(px - 0.7 * s, py);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// Erzgrube: Stolleneingang mit Holzrahmen, Erzbrocken und Lore
export function drawPit(ctx, x, y, H, seed) {
  const s = H / 40;
  ctx.save();
  // Aushub
  ctx.fillStyle = '#7c5a3a';
  ctx.beginPath();
  ctx.ellipse(x, y + 6 * s, 20 * s, 10 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5b4029';
  ctx.beginPath();
  ctx.ellipse(x - 2 * s, y + 4 * s, 15 * s, 7 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  // Stolleneingang
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.moveTo(x - 8 * s, y + 6 * s);
  ctx.lineTo(x - 8 * s, y - 4 * s);
  ctx.quadraticCurveTo(x, y - 11 * s, x + 8 * s, y - 4 * s);
  ctx.lineTo(x + 8 * s, y + 6 * s);
  ctx.closePath();
  ctx.fill();
  // Holzrahmen
  ctx.strokeStyle = '#a16207';
  ctx.lineWidth = 2.2 * s;
  ctx.beginPath();
  ctx.moveTo(x - 8.5 * s, y + 6 * s);
  ctx.lineTo(x - 8.5 * s, y - 5 * s);
  ctx.lineTo(x + 8.5 * s, y - 5 * s);
  ctx.lineTo(x + 8.5 * s, y + 6 * s);
  ctx.stroke();
  // Erzbrocken
  for (let k = 0; k < 5; k++) {
    const px = x + 11 * s + (hash(seed * 5 + k) - 0.5) * 9 * s, py = y + 8 * s + (hash(seed * 11 + k) - 0.5) * 5 * s;
    ctx.fillStyle = hash(seed + k * 7) > 0.5 ? '#94a3b8' : '#64748b';
    ctx.beginPath();
    ctx.arc(px, py, (1.5 + hash(seed * 3 + k)) * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(px - 0.4 * s, py - 0.6 * s, 0.9 * s, 0.9 * s);
  }
  // Lore
  ctx.fillStyle = '#57534e';
  ctx.fillRect(x - 17 * s, y + 4 * s, 8 * s, 5 * s);
  ctx.fillStyle = '#1c1917';
  for (const dx of [-15, -11]) {
    ctx.beginPath();
    ctx.arc(x + dx * s, y + 9.5 * s, 1.4 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawHill(ctx, x, y, H, seed) {
  const s = H / 40;
  const mounds = [[-11, 6, 15, 11], [10, -2, 17, 13], [2, 15, 11, 7]];
  for (const [dx, dy, rx, ry] of mounds) {
    const cx = x + dx * s, cy = y + dy * s;
    shadowEllipse(ctx, cx + 3 * s, cy + 1 * s, rx * s, ry * 0.3 * s, 0.22);
    const g = ctx.createRadialGradient(cx - rx * 0.4 * s, cy - ry * 0.8 * s, 1, cx, cy - ry * 0.3 * s, rx * 1.1 * s);
    g.addColorStop(0, '#e8d98b');
    g.addColorStop(0.55, '#b49d4c');
    g.addColorStop(1, '#7e6a2c');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * s, ry * s, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    // Schattenflanke rechts und Grasbüschel
    ctx.fillStyle = 'rgba(60,40,10,0.28)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * s, ry * s, 0, -Math.PI * 0.42, 0);
    ctx.lineTo(cx + rx * 0.25 * s, cy);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(95,110,40,0.7)';
    ctx.lineWidth = 0.9 * s;
    for (let k = 0; k < 4; k++) {
      const gx = cx + (hash(seed * 13 + dx + k) - 0.5) * rx * 1.3 * s, gy = cy - hash(seed * 17 + dy + k) * ry * 0.6 * s;
      ctx.beginPath();
      ctx.moveTo(gx - 1.2 * s, gy - 1.6 * s);
      ctx.lineTo(gx, gy);
      ctx.lineTo(gx + 0.2 * s, gy - 2.2 * s);
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + 1.4 * s, gy - 1.5 * s);
      ctx.stroke();
    }
  }
  // Erzbrocken
  for (let k = 0; k < 3; k++) {
    const px = x + (hash(seed * 7 + k) - 0.5) * 30 * s, py = y + 18 * s - hash(seed + k) * 8 * s;
    ctx.fillStyle = '#6f6a63';
    ctx.beginPath();
    ctx.moveTo(px - 3 * s, py);
    ctx.lineTo(px - 1 * s, py - 3 * s);
    ctx.lineTo(px + 2.5 * s, py - 2.5 * s);
    ctx.lineTo(px + 3 * s, py);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#9fd3ff';
    ctx.fillRect(px - 0.5 * s, py - 2 * s, 1.4 * s, 1.4 * s);
  }
}

export function drawMountain(ctx, x, y, H, seed) {
  const s = H / 40;
  const peak = (px, py, w, h) => {
    // Langer Schlagschatten nach rechts unten
    ctx.fillStyle = 'rgba(15,12,25,0.22)';
    ctx.beginPath();
    ctx.moveTo(px - w * 0.3, py);
    ctx.lineTo(px + w * 1.5, py + w * 0.2);
    ctx.lineTo(px + w * 0.9, py + w * 0.42);
    ctx.lineTo(px - w * 0.5, py + w * 0.25);
    ctx.closePath();
    ctx.fill();
    shadowEllipse(ctx, px + w * 0.25, py, w * 1.05, w * 0.28, 0.3);
    // Licht- und Schattenseite
    ctx.fillStyle = '#a8a297';
    ctx.beginPath();
    ctx.moveTo(px - w, py);
    ctx.lineTo(px - w * 0.08, py - h);
    ctx.lineTo(px + w * 0.1, py);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6a645c';
    ctx.beginPath();
    ctx.moveTo(px - w * 0.08, py - h);
    ctx.lineTo(px + w, py);
    ctx.lineTo(px + w * 0.1, py);
    ctx.closePath();
    ctx.fill();
    // Gesteinsschichten und Felskanten
    ctx.strokeStyle = 'rgba(40,36,32,0.35)';
    ctx.lineWidth = 0.8;
    for (let k = 1; k <= 3; k++) {
      const f = 0.25 + k * 0.17;
      ctx.beginPath();
      ctx.moveTo(px - w * (1 - f) * 0.92, py - h * f);
      ctx.lineTo(px - w * (1 - f) * 0.4, py - h * f + 1.5 * s);
      ctx.lineTo(px - w * 0.05, py - h * f - 0.5 * s);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(px + w * 0.1, py - h * f + 1 * s);
      ctx.lineTo(px + w * (1 - f) * 0.85, py - h * f + 2.5 * s);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,250,235,0.18)';
    ctx.beginPath();
    ctx.moveTo(px - w * 0.08, py - h);
    ctx.lineTo(px - w * 0.6, py - h * 0.35);
    ctx.lineTo(px - w * 0.45, py - h * 0.33);
    ctx.closePath();
    ctx.fill();
    // Geröll am Fuß
    for (let k = 0; k < 3; k++) {
      const bx = px + (hash(seed * 19 + k + w) - 0.5) * w * 1.4, by = py - 0.5 * s;
      ctx.fillStyle = '#7d776d';
      ctx.beginPath();
      ctx.ellipse(bx, by, 2.4 * s, 1.5 * s, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#4f4a43';
      ctx.beginPath();
      ctx.ellipse(bx + 0.8 * s, by, 1.4 * s, 1.1 * s, 0, Math.PI * 1.5, 0);
      ctx.lineTo(bx + 0.8 * s, by);
      ctx.fill();
    }
    // Grat
    ctx.strokeStyle = 'rgba(40,36,32,0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px - w * 0.08, py - h);
    ctx.lineTo(px + w * 0.05, py - h * 0.55);
    ctx.lineTo(px - w * 0.1, py - h * 0.25);
    ctx.stroke();
    // Schnee
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(px - w * 0.08, py - h);
    ctx.lineTo(px - w * 0.42, py - h * 0.6);
    ctx.lineTo(px - w * 0.2, py - h * 0.66);
    ctx.lineTo(px - w * 0.05, py - h * 0.56);
    ctx.lineTo(px + w * 0.12, py - h * 0.68);
    ctx.lineTo(px + w * 0.38, py - h * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d6e2ee';
    ctx.beginPath();
    ctx.moveTo(px - w * 0.08, py - h);
    ctx.lineTo(px + w * 0.38, py - h * 0.6);
    ctx.lineTo(px + w * 0.12, py - h * 0.68);
    ctx.closePath();
    ctx.fill();
  };
  const v = hash(seed) * 6;
  peak(x + 14 * s, y + 14 * s, 14 * s, (24 + v) * s);
  peak(x - 6 * s, y + 18 * s, 22 * s, (44 + v) * s);
}

export function drawShore(ctx, x, y, H, edgeK) {
  const [ax, ay] = hexCorner(x, y, H - 2, edgeK);
  const [bx, by] = hexCorner(x, y, H - 2, edgeK + 1);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(bx, by);
  ctx.stroke();
}

// ------------------------------------------------------------------ Städte

function house(ctx, x, y, w, h, roof, s) {
  const d = w * 0.45;
  const rh = h * 0.75;
  shadowEllipse(ctx, x + d * 0.6, y + 1.5 * s, w * 0.85, 3 * s, 0.3);
  // Seitenwand
  ctx.fillStyle = '#c9b48c';
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2 + d, y - d * 0.55);
  ctx.lineTo(x + w / 2 + d, y - h - d * 0.55);
  ctx.lineTo(x + w / 2, y - h);
  ctx.closePath();
  ctx.fill();
  // Front
  ctx.fillStyle = '#f6ead2';
  ctx.fillRect(x - w / 2, y - h, w, h);
  ctx.strokeStyle = 'rgba(60,40,20,0.55)';
  ctx.lineWidth = 0.8 * s;
  ctx.strokeRect(x - w / 2, y - h, w, h);
  // Tür + Fenster
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(x - w * 0.12, y - h * 0.55, w * 0.24, h * 0.55);
  ctx.fillStyle = '#ffd96a';
  ctx.fillRect(x + w / 2 + d * 0.3, y - h * 0.75 - d * 0.2, d * 0.35, h * 0.3);
  // Dach
  ctx.fillStyle = shade(roof, -0.25);
  ctx.beginPath();
  ctx.moveTo(x, y - h - rh);
  ctx.lineTo(x + w / 2 + 1 * s, y - h);
  ctx.lineTo(x + w / 2 + d + 1 * s, y - h - d * 0.55);
  ctx.lineTo(x + d, y - h - rh - d * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - w / 2 - 1 * s, y - h);
  ctx.lineTo(x, y - h - rh);
  ctx.lineTo(x + w / 2 + 1 * s, y - h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,20,10,0.6)';
  ctx.stroke();
}

function tower(ctx, x, y, r, h, roof, s) {
  const g = ctx.createLinearGradient(x - r, 0, x + r, 0);
  g.addColorStop(0, '#f2eadb');
  g.addColorStop(0.6, '#cfc3ad');
  g.addColorStop(1, '#9d917c');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - h, r * 2, h);
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.35, 0, 0, Math.PI);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,20,0.5)';
  ctx.lineWidth = 0.8 * s;
  ctx.strokeRect(x - r, y - h, r * 2, h);
  ctx.fillStyle = '#4a3420';
  ctx.fillRect(x - r * 0.25, y - h * 0.7, r * 0.5, h * 0.22);
  // Kegeldach
  const rg = ctx.createLinearGradient(x - r, 0, x + r, 0);
  rg.addColorStop(0, shade(roof, 0.25));
  rg.addColorStop(1, shade(roof, -0.35));
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.moveTo(x - r - 2 * s, y - h);
  ctx.lineTo(x, y - h - r * 2.2);
  ctx.lineTo(x + r + 2 * s, y - h);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

// Steinverlauf für Mauern und Türme
function stone(ctx, x0, x1, dark = 0) {
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, shade('#efe6d3', -dark));
  g.addColorStop(0.55, shade('#cdbfa4', -dark));
  g.addColorStop(1, shade('#9a8d74', -dark));
  return g;
}

// Fahne an einer Stange
function flag(ctx, x, y, len, col, s, big = false) {
  const h = (big ? 10 : 7) * s, w = (big ? 16 : 11) * s;
  ctx.strokeStyle = '#3a3a3a';
  ctx.lineWidth = (big ? 1.6 : 1.2) * s;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - len);
  ctx.stroke();
  ctx.fillStyle = '#e8c35a';
  ctx.beginPath();
  ctx.arc(x, y - len, 1.2 * s, 0, Math.PI * 2);
  ctx.fill();
  const fy = y - len + 1.5 * s;
  ctx.fillStyle = col.main;
  ctx.beginPath();
  ctx.moveTo(x, fy);
  ctx.quadraticCurveTo(x + w * 0.5, fy - 2 * s, x + w, fy + h * 0.3);
  ctx.lineTo(x + w * 0.82, fy + h * 0.5);
  ctx.lineTo(x + w, fy + h * 0.75);
  ctx.quadraticCurveTo(x + w * 0.5, fy + h * 0.55, x, fy + h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = col.dark;
  ctx.lineWidth = 0.7 * s;
  ctx.stroke();
}

// Hängendes Banner mit goldenem Wappen
function banner(ctx, x, y, w, h, col, s) {
  ctx.fillStyle = col.main;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.lineTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.lineTo(x, y + h - w * 0.45);
  ctx.lineTo(x - w / 2, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = col.dark;
  ctx.lineWidth = 0.6 * s;
  ctx.stroke();
  ctx.fillStyle = '#f2c94c';
  ctx.fillRect(x - w / 2, y, w, 1.2 * s);
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.25);
  ctx.lineTo(x + w * 0.22, y + h * 0.42);
  ctx.lineTo(x, y + h * 0.6);
  ctx.lineTo(x - w * 0.22, y + h * 0.42);
  ctx.closePath();
  ctx.fill();
}

// Zinnen auf einer waagerechten Kante
function merlons(ctx, x0, x1, y, s, n) {
  const w = (x1 - x0) / (n * 2 - 1);
  ctx.fillStyle = '#e9e0cc';
  ctx.strokeStyle = 'rgba(60,45,25,0.6)';
  ctx.lineWidth = 0.6 * s;
  for (let k = 0; k < n; k++) {
    ctx.fillRect(x0 + k * 2 * w, y - 3 * s, w, 3 * s);
    ctx.strokeRect(x0 + k * 2 * w, y - 3 * s, w, 3 * s);
  }
}

// Runder Wehrturm mit Zinnenkranz und Kegeldach in Spielerfarbe
function turret(ctx, x, y, r, h, col, s, roof = true, rk = 2.6) {
  shadowEllipse(ctx, x + r * 0.5, y + 1 * s, r * 1.3, r * 0.45, 0.3);
  ctx.fillStyle = stone(ctx, x - r, x + r);
  ctx.fillRect(x - r, y - h, r * 2, h);
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.35, 0, 0, Math.PI);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,20,0.55)';
  ctx.lineWidth = 0.7 * s;
  ctx.beginPath();
  ctx.moveTo(x - r, y);
  ctx.lineTo(x - r, y - h);
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + r, y - h);
  ctx.stroke();
  // Steinfugen
  ctx.strokeStyle = 'rgba(90,75,55,0.3)';
  for (let yy = y - 4 * s; yy > y - h + 3 * s; yy -= 4 * s) {
    ctx.beginPath();
    ctx.moveTo(x - r, yy);
    ctx.lineTo(x + r, yy);
    ctx.stroke();
  }
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(x - 0.6 * s, y - h * 0.62, 1.2 * s, 3 * s);
  // Kranz
  const top = y - h;
  ctx.fillStyle = stone(ctx, x - r - 1.2 * s, x + r + 1.2 * s);
  ctx.fillRect(x - r - 1.2 * s, top - 2 * s, (r + 1.2 * s) * 2, 3 * s);
  merlons(ctx, x - r - 1.2 * s, x + r + 1.2 * s, top - 2 * s, s, 3);
  if (roof) {
    const rg = ctx.createLinearGradient(x - r, 0, x + r, 0);
    rg.addColorStop(0, shade(col.main, 0.3));
    rg.addColorStop(1, shade(col.main, -0.35));
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(x - r - 0.5 * s, top - 2 * s);
    ctx.lineTo(x, top - 2 * s - r * rk);
    ctx.lineTo(x + r + 0.5 * s, top - 2 * s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(40,20,10,0.6)';
    ctx.stroke();
  }
  return roof ? top - 2 * s - r * rk : top - 5 * s;
}

// Dicke Stadtmauer als Ring mit Wehrgang; erst die hintere Hälfte (vor den Häusern), dann die vordere
function cityWall(ctx, x, y, s, col, half, big) {
  const cx = x, cy = y + 7 * s, rx = 38 * s, ry = 23.5 * s;
  const wh = (big ? 14 : 12) * s, thick = 5 * s;
  const a0 = half === 'back' ? Math.PI : 0, a1 = half === 'back' ? Math.PI * 2 : Math.PI;
  const N = 18;
  const pt = (a, inset = 0) => [cx + Math.cos(a) * (rx - inset), cy + Math.sin(a) * (ry - inset * 0.62)];
  for (let k = 0; k < N; k++) {
    const aa = a0 + ((a1 - a0) * k) / N, ab = a0 + ((a1 - a0) * (k + 1)) / N;
    // Hinten sieht man die Innenseite der Mauer, vorne die Außenseite
    const inset = half === 'back' ? thick : 0;
    const [x0, y0] = pt(aa, inset), [x1, y1] = pt(ab, inset);
    const light = half === 'back' ? -0.3 : -0.02 - 0.3 * Math.max(0, Math.cos(aa + Math.PI / 4));
    ctx.fillStyle = shade('#d6c9ad', light);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.lineTo(x1, y1 - wh);
    ctx.lineTo(x0, y0 - wh);
    ctx.closePath();
    ctx.fill();
    // Mauerwerk: Lagen und versetzte Fugen
    ctx.strokeStyle = 'rgba(70,55,35,0.35)';
    ctx.lineWidth = 0.5 * s;
    ctx.stroke();
    for (let r = 1; r < 4; r++) {
      const f = r / 4;
      ctx.beginPath();
      ctx.moveTo(x0, y0 - wh * f);
      ctx.lineTo(x1, y1 - wh * f);
      ctx.stroke();
      const m = (k + r) % 2 ? 0.33 : 0.66;
      const mx = x0 + (x1 - x0) * m, my = y0 + (y1 - y0) * m;
      ctx.beginPath();
      ctx.moveTo(mx, my - wh * f);
      ctx.lineTo(mx, my - wh * (f - 0.25));
      ctx.stroke();
    }
    // Sockel aus dunklerem Stein
    ctx.fillStyle = 'rgba(60,45,30,0.25)';
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.lineTo(x1, y1 - 2 * s);
    ctx.lineTo(x0, y0 - 2 * s);
    ctx.closePath();
    ctx.fill();
    // Wehrgang: breite, helle Oberseite der Mauer
    const [ox0, oy0] = pt(aa, 0), [ox1, oy1] = pt(ab, 0), [ix0, iy0] = pt(aa, thick), [ix1, iy1] = pt(ab, thick);
    ctx.fillStyle = shade('#efe6d2', half === 'back' ? -0.08 : 0);
    ctx.beginPath();
    ctx.moveTo(ox0, oy0 - wh);
    ctx.lineTo(ox1, oy1 - wh);
    ctx.lineTo(ix1, iy1 - wh);
    ctx.lineTo(ix0, iy0 - wh);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(70,55,35,0.4)';
    ctx.stroke();
    // Zinnen an der Außenkante
    const mx = (ox0 + ox1) / 2, my = (oy0 + oy1) / 2 - wh;
    ctx.fillStyle = shade('#e6dcc6', light * 0.5);
    ctx.fillRect(mx - 1.6 * s, my - 3.5 * s, 3.2 * s, 3.5 * s);
    ctx.strokeStyle = 'rgba(60,45,25,0.6)';
    ctx.lineWidth = 0.5 * s;
    ctx.strokeRect(mx - 1.6 * s, my - 3.5 * s, 3.2 * s, 3.5 * s);
  }
  ctx.strokeStyle = 'rgba(50,38,25,0.7)';
  ctx.lineWidth = 1 * s;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, a0, a1);
  ctx.stroke();
  if (half !== 'back') {
    // Torhaus
    const [gx, gy] = pt(Math.PI / 2);
    const gw = 14 * s, gh = wh + 7 * s;
    ctx.fillStyle = stone(ctx, gx - gw / 2, gx + gw / 2);
    ctx.fillRect(gx - gw / 2, gy - gh, gw, gh);
    ctx.strokeStyle = 'rgba(60,40,20,0.6)';
    ctx.lineWidth = 0.7 * s;
    ctx.strokeRect(gx - gw / 2, gy - gh, gw, gh);
    merlons(ctx, gx - gw / 2, gx + gw / 2, gy - gh, s, 4);
    ctx.fillStyle = '#2b2118';
    ctx.beginPath();
    ctx.arc(gx, gy - 5 * s, 3.5 * s, Math.PI, 0);
    ctx.lineTo(gx + 3.5 * s, gy);
    ctx.lineTo(gx - 3.5 * s, gy);
    ctx.fill();
    // Fallgitter
    ctx.strokeStyle = 'rgba(170,150,110,0.75)';
    ctx.lineWidth = 0.6 * s;
    for (let k = -2; k <= 2; k++) {
      ctx.beginPath();
      ctx.moveTo(gx + k * 1.4 * s, gy - 8 * s);
      ctx.lineTo(gx + k * 1.4 * s, gy);
      ctx.stroke();
    }
    for (const yy of [-6, -3]) {
      ctx.beginPath();
      ctx.moveTo(gx - 3.4 * s, gy + yy * s);
      ctx.lineTo(gx + 3.4 * s, gy + yy * s);
      ctx.stroke();
    }
    banner(ctx, gx, gy - gh + 1.5 * s, 4.5 * s, 7 * s, col, s);
  }
}

// Kleine Kirche mit Glockenturm
function chapel(ctx, x, y, roof, s) {
  house(ctx, x, y, 10 * s, 7 * s, roof, s);
  const tx = x - 6 * s;
  ctx.fillStyle = stone(ctx, tx - 2.5 * s, tx + 2.5 * s);
  ctx.fillRect(tx - 2.5 * s, y - 15 * s, 5 * s, 15 * s);
  ctx.strokeStyle = 'rgba(60,40,20,0.55)';
  ctx.lineWidth = 0.7 * s;
  ctx.strokeRect(tx - 2.5 * s, y - 15 * s, 5 * s, 15 * s);
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(tx - 1 * s, y - 13 * s, 2 * s, 3 * s);
  ctx.fillStyle = shade(roof, -0.2);
  ctx.beginPath();
  ctx.moveTo(tx - 3 * s, y - 15 * s);
  ctx.lineTo(tx, y - 24 * s);
  ctx.lineTo(tx + 3 * s, y - 15 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#e8c35a';
  ctx.lineWidth = 0.8 * s;
  ctx.beginPath();
  ctx.moveTo(tx, y - 24 * s);
  ctx.lineTo(tx, y - 28 * s);
  ctx.moveTo(tx - 1.5 * s, y - 26.5 * s);
  ctx.lineTo(tx + 1.5 * s, y - 26.5 * s);
  ctx.stroke();
}

// Burg: großer Bergfried mit Ecktürmchen, flankiert von Rundtürmen
function fortress(ctx, x, y, s, col, walled) {
  const roof = col.main;
  // Ohne Stadtmauer flankieren zwei Rundtürme den Bergfried
  if (!walled) {
    turret(ctx, x - 18 * s, y - 1 * s, 4.5 * s, 22 * s, col, s);
    turret(ctx, x + 19 * s, y + 1 * s, 4.5 * s, 20 * s, col, s);
  }
  // Bergfried
  const kw = 20 * s, kh = 30 * s, kx = x + 1 * s, ky = y + 9 * s, dep = 7 * s;
  shadowEllipse(ctx, kx + 6 * s, ky + 1.5 * s, kw * 0.8, 4 * s, 0.35);
  ctx.fillStyle = shade('#b8ab93', -0.05);
  ctx.beginPath();
  ctx.moveTo(kx + kw / 2, ky);
  ctx.lineTo(kx + kw / 2 + dep, ky - dep * 0.55);
  ctx.lineTo(kx + kw / 2 + dep, ky - kh - dep * 0.55);
  ctx.lineTo(kx + kw / 2, ky - kh);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = stone(ctx, kx - kw / 2, kx + kw / 2);
  ctx.fillRect(kx - kw / 2, ky - kh, kw, kh);
  ctx.strokeStyle = 'rgba(60,40,20,0.6)';
  ctx.lineWidth = 0.9 * s;
  ctx.strokeRect(kx - kw / 2, ky - kh, kw, kh);
  ctx.strokeStyle = 'rgba(90,75,55,0.28)';
  ctx.lineWidth = 0.6 * s;
  for (let yy = ky - 4 * s; yy > ky - kh; yy -= 4 * s) {
    ctx.beginPath();
    ctx.moveTo(kx - kw / 2, yy);
    ctx.lineTo(kx + kw / 2, yy);
    ctx.stroke();
  }
  // Oberer Rand der Seitenwand + Zinnen
  merlons(ctx, kx - kw / 2, kx + kw / 2, ky - kh, s, 4);
  // Fenster und Tor
  ctx.fillStyle = '#2b2118';
  for (const [wx, wy] of [[-5, -22], [5, -22], [0, -15]]) {
    ctx.beginPath();
    ctx.arc(kx + wx * s, ky + wy * s, 1.4 * s, Math.PI, 0);
    ctx.lineTo(kx + wx * s + 1.4 * s, ky + wy * s + 3 * s);
    ctx.lineTo(kx + wx * s - 1.4 * s, ky + wy * s + 3 * s);
    ctx.fill();
  }
  ctx.fillStyle = '#ffd96a';
  ctx.fillRect(kx - 5.6 * s, ky - 21.5 * s, 1.2 * s, 1.5 * s);
  ctx.fillStyle = '#4a3420';
  ctx.beginPath();
  ctx.arc(kx, ky - 5 * s, 3.5 * s, Math.PI, 0);
  ctx.lineTo(kx + 3.5 * s, ky);
  ctx.lineTo(kx - 3.5 * s, ky);
  ctx.fill();
  banner(ctx, kx - 7 * s, ky - kh + 3 * s, 4 * s, 11 * s, col, s);
  banner(ctx, kx + 7 * s, ky - kh + 3 * s, 4 * s, 11 * s, col, s);
  // Ecktürmchen
  for (const ex of [-kw / 2, kw / 2]) {
    turret(ctx, kx + ex, ky - kh + 6 * s, 2.8 * s, 9 * s, col, s);
  }
  // Große Fahne auf dem Bergfried
  flag(ctx, kx + 2 * s, ky - kh - 3 * s, 18 * s, col, s, true);
  // Häuser vor der Burg
  house(ctx, x - 15 * s, y + 19 * s, 8 * s, 6 * s, roof, s);
  house(ctx, x + 16 * s, y + 20 * s, 8 * s, 6 * s, roof, s);
}

// Kleiner Drache, der auf einem Turm sitzt (Füße bei x, y)
function miniDragon(ctx, x, y, s, col) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const body = '#5a1f1a', dark = '#260c09';
  // Flügel in Spielerfarbe, halb gespreizt
  for (const [wx, sx] of [[-1, -1], [1, 1]]) {
    ctx.fillStyle = sx < 0 ? col.dark : col.main;
    ctx.beginPath();
    ctx.moveTo(wx, -6);
    ctx.lineTo(wx + sx * 7, -15);
    ctx.quadraticCurveTo(wx + sx * 6, -11, wx + sx * 9, -9);
    ctx.quadraticCurveTo(wx + sx * 5, -8, wx + sx * 6, -4);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.5);
  }
  // Schwanz hängt über die Kante
  ctx.strokeStyle = dark;
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-3, -2);
  ctx.quadraticCurveTo(-7, 1, -6, 6);
  ctx.stroke();
  // Körper und Hals
  ctx.fillStyle = grad(ctx, -4, 5, '#8a3a2c', body);
  ctx.beginPath();
  ctx.ellipse(0, -3, 4, 3, -0.2, 0, Math.PI * 2);
  ctx.fill();
  outline(ctx, 0.5);
  ctx.beginPath();
  ctx.moveTo(2, -5);
  ctx.quadraticCurveTo(4, -10, 6, -11);
  ctx.lineTo(7.5, -9.5);
  ctx.quadraticCurveTo(5, -8, 4, -3);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.4);
  // Kopf mit Horn, Auge und Glut
  ctx.beginPath();
  ctx.ellipse(7.5, -11, 2.6, 1.6, 0.2, 0, Math.PI * 2);
  ctx.fill();
  outline(ctx, 0.4);
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath();
  ctx.moveTo(6.5, -12.2);
  ctx.lineTo(5, -14.5);
  ctx.lineTo(7.4, -12.5);
  ctx.fill();
  ctx.fillStyle = '#ffd23f';
  ctx.fillRect(7.6, -11.7, 0.9, 0.7);
  ctx.fillStyle = 'rgba(255,140,40,0.85)';
  ctx.beginPath();
  ctx.arc(10.6, -10.4, 1.2, 0, Math.PI * 2);
  ctx.fill();
  // Krallen
  ctx.fillStyle = dark;
  ctx.fillRect(-2.5, -0.8, 1.4, 1.2);
  ctx.fillRect(1.5, -0.8, 1.4, 1.2);
  ctx.restore();
}

// Gebäude ändern das Stadtbild nicht (Wolfgangs Wunsch), nur die Mauer ist sichtbar: keine Burg bei vollem Ausbau
export function isFortress(city) {
  return false;
}

// Bild der Stadt: Stufe 1–5 (Sterne = Stufe)
// ---------------------------------------------------------------- Dorf/Stadt nach Stufen (Wolfgangs Plan)
// 1 Weiler (Holzhütten, Strohdach, Erdboden, Lattenzaun, Brunnen) · 2 Dorf (Fachwerk, Dorfplatz, Palisade, Fahne)
// 3 Marktflecken (Steinhäuser, Ziegeldach, Pflaster, Kapelle mit Glockenturm, Marktstände)
// 4 Stadt (zweistöckige Häuser, Rathausturm, Kirche) · 5 Großstadt (Häuserring, Kathedrale mit 2 Türmen, Banner)
const T_WALL = {
  log: ['#9a6a3c', '#6e4724'],
  timber: ['#f8eedb', '#d6c6a3'],
  stone: ['#f3ecdc', '#cbbd9e'],
};
function wallTexture(ctx, kind, x, y, w, h, s, seed) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  if (kind === 'log') {
    ctx.strokeStyle = 'rgba(50,28,10,0.55)';
    ctx.lineWidth = 0.5 * s;
    for (let yy = y + 1.4 * s; yy < y + h; yy += 1.6 * s) {
      ctx.beginPath();
      ctx.moveTo(x, yy);
      ctx.lineTo(x + w, yy);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,220,170,0.18)';
    for (let yy = y + 0.3 * s; yy < y + h; yy += 1.6 * s) ctx.fillRect(x, yy, w, 0.5 * s);
  } else if (kind === 'timber') {
    ctx.strokeStyle = '#5a3a22';
    ctx.lineWidth = 0.9 * s;
    ctx.strokeRect(x, y, w, h);
    ctx.beginPath();
    ctx.moveTo(x, y + h * 0.5);
    ctx.lineTo(x + w, y + h * 0.5);
    ctx.moveTo(x + w * 0.5, y);
    ctx.lineTo(x + w * 0.5, y + h);
    ctx.moveTo(x, y + h * 0.5);
    ctx.lineTo(x + w * 0.5, y);
    ctx.moveTo(x + w, y + h * 0.5);
    ctx.lineTo(x + w * 0.5, y);
    ctx.stroke();
  } else {
    const rh = 1.7 * s;
    for (let r = 0, yy = y; yy < y + h; yy += rh, r++) {
      for (let xx = x - (r % 2) * 1.6 * s, k = 0; xx < x + w; xx += 3.2 * s, k++) {
        const v = hash(seed * 31 + r * 7 + k) * 0.12 - 0.06;
        ctx.fillStyle = shade('#f0e8d6', v);
        ctx.fillRect(xx + 0.15 * s, yy + 0.15 * s, 3.2 * s - 0.3 * s, rh - 0.3 * s);
      }
    }
  }
  ctx.restore();
}
function roofTexture(ctx, kind, path, color, s, top, bottom) {
  ctx.save();
  path();
  ctx.clip();
  if (kind === 'thatch') {
    ctx.strokeStyle = 'rgba(90,60,20,0.45)';
    ctx.lineWidth = 0.4 * s;
    for (let yy = top + 1 * s; yy < bottom; yy += 1.3 * s) {
      for (let xx = -60 * s; xx < 60 * s; xx += 1.4 * s) {
        ctx.beginPath();
        ctx.moveTo(ctx.__cx + xx, yy);
        ctx.lineTo(ctx.__cx + xx + 0.4 * s, yy + 1.1 * s);
        ctx.stroke();
      }
    }
  } else {
    ctx.strokeStyle = shade(color, -0.35);
    ctx.lineWidth = 0.45 * s;
    for (let yy = top + 1.6 * s, r = 0; yy < bottom; yy += 1.6 * s, r++) {
      ctx.beginPath();
      ctx.moveTo(ctx.__cx - 60 * s, yy);
      ctx.lineTo(ctx.__cx + 60 * s, yy);
      ctx.stroke();
      for (let xx = -60 * s + (r % 2) * 1.2 * s; xx < 60 * s; xx += 2.4 * s) {
        ctx.beginPath();
        ctx.moveTo(ctx.__cx + xx, yy - 1.6 * s);
        ctx.lineTo(ctx.__cx + xx, yy);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}
// Haus: x Mitte der Vorderseite, y Grundlinie; wall 'log' | 'timber' | 'stone'; roofKind 'thatch' | 'tile'; floors 1–2
function townHouse(ctx, x, y, w, h, s, o) {
  const { wall = 'stone', roofKind = 'tile', roof = '#a33', floors = 1, seed = 1 } = o;
  const d = w * 0.45, rh = h * (roofKind === 'thatch' ? 0.95 : 0.75);
  const [wc, wd] = T_WALL[wall];
  shadowEllipse(ctx, x + d * 0.6, y + 1.5 * s, w * 0.85, 3 * s, 0.3);
  // Seitenwand
  ctx.fillStyle = wd;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2 + d, y - d * 0.55);
  ctx.lineTo(x + w / 2 + d, y - h - d * 0.55);
  ctx.lineTo(x + w / 2, y - h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(70,70,70,0.55)';
  ctx.lineWidth = 0.7 * s;
  ctx.stroke();
  // Front
  ctx.fillStyle = wc;
  ctx.fillRect(x - w / 2, y - h, w, h);
  if (wall === 'timber' && floors === 2) {
    wallTexture(ctx, 'stone', x - w / 2, y - h / 2, w, h / 2, s, seed);
    wallTexture(ctx, 'timber', x - w / 2, y - h, w, h / 2, s, seed);
  } else wallTexture(ctx, wall, x - w / 2, y - h, w, h, s, seed);
  ctx.strokeStyle = 'rgba(70,70,70,0.65)';
  ctx.lineWidth = 0.8 * s;
  ctx.strokeRect(x - w / 2, y - h, w, h);
  // Tür
  ctx.fillStyle = wall === 'log' ? '#4a2c14' : '#6b4423';
  ctx.beginPath();
  const dw = w * 0.2, dh = Math.min(h * (floors === 2 ? 0.32 : 0.55), 5.5 * s);
  ctx.moveTo(x - dw, y);
  ctx.lineTo(x - dw, y - dh + dw);
  ctx.arc(x, y - dh + dw, dw, Math.PI, 0);
  ctx.lineTo(x + dw, y);
  ctx.closePath();
  ctx.fill();
  // Fenster (leuchtend)
  const win = (wx, wy, ww, wh) => {
    ctx.fillStyle = '#3b2a1a';
    ctx.fillRect(wx - 0.3 * s, wy - 0.3 * s, ww + 0.6 * s, wh + 0.6 * s);
    ctx.fillStyle = '#ffd36a';
    ctx.fillRect(wx, wy, ww, wh);
    ctx.fillStyle = 'rgba(255,255,220,0.6)';
    ctx.fillRect(wx, wy, ww * 0.45, wh * 0.45);
  };
  if (wall === 'log' && floors === 2) {
    for (const fx of [-0.25, 0.25]) win(x + fx * w - 0.7 * s, y - h * 0.8, 1.4 * s, 1.4 * s);
    win(x + w * 0.24, y - h * 0.38, 1.4 * s, 1.4 * s);
  } else if (wall !== 'log') {
    const ww = Math.max(1.3 * s, w * 0.13), wh = ww * 1.2;
    if (floors === 2) for (const fx of [-0.3, 0, 0.3]) win(x + fx * w - ww / 2, y - h * 0.82, ww, wh);
    for (const fx of [-0.32, 0.32]) win(x + fx * w - ww / 2, y - h * (floors === 2 ? 0.4 : 0.7), ww, wh);
  } else win(x + w * 0.22, y - h * 0.68, 1.4 * s, 1.4 * s);
  if (wall === 'log' && floors === 2) {
    // Balkenlage zwischen den Geschossen
    ctx.fillStyle = '#5a3a1e';
    ctx.fillRect(x - w / 2, y - h * 0.52, w, 0.9 * s);
  }
  // Seitenfenster
  ctx.fillStyle = '#ffd36a';
  ctx.fillRect(x + w / 2 + d * 0.35, y - h * 0.72 - d * 0.22, d * 0.3, h * 0.24);
  // Dach
  const rc = roofKind === 'thatch' ? '#c9a14e' : roof;
  const ov = (roofKind === 'thatch' ? 1.8 : 1) * s;
  ctx.fillStyle = shade(rc, -0.28);
  ctx.beginPath();
  ctx.moveTo(x, y - h - rh);
  ctx.lineTo(x + w / 2 + ov, y - h + (roofKind === 'thatch' ? 1 * s : 0));
  ctx.lineTo(x + w / 2 + d + ov, y - h - d * 0.55 + (roofKind === 'thatch' ? 1 * s : 0));
  ctx.lineTo(x + d, y - h - rh - d * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,20,10,0.6)';
  ctx.lineWidth = 0.7 * s;
  ctx.stroke();
  const front = () => {
    ctx.beginPath();
    ctx.moveTo(x - w / 2 - ov, y - h + (roofKind === 'thatch' ? 1 * s : 0));
    ctx.lineTo(x, y - h - rh);
    ctx.lineTo(x + w / 2 + ov, y - h + (roofKind === 'thatch' ? 1 * s : 0));
    ctx.closePath();
  };
  const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  g.addColorStop(0, shade(rc, 0.18));
  g.addColorStop(1, shade(rc, -0.12));
  ctx.fillStyle = g;
  front();
  ctx.fill();
  ctx.__cx = x;
  roofTexture(ctx, roofKind, front, rc, s, y - h - rh, y - h + 1 * s);
  front();
  ctx.strokeStyle = 'rgba(40,20,10,0.65)';
  ctx.lineWidth = 0.8 * s;
  ctx.stroke();
  if (roofKind === 'thatch') {
    ctx.strokeStyle = '#8a6a2a';
    ctx.lineWidth = 1.1 * s;
    ctx.beginPath();
    ctx.moveTo(x, y - h - rh);
    ctx.lineTo(x + d, y - h - rh - d * 0.55);
    ctx.stroke();
  }
}
function townWell(ctx, x, y, s) {
  shadowEllipse(ctx, x + 1 * s, y + 1 * s, 4 * s, 1.6 * s, 0.3);
  ctx.fillStyle = stone(ctx, x - 3.2 * s, x + 3.2 * s);
  ctx.beginPath();
  ctx.ellipse(x, y, 3.2 * s, 1.4 * s, 0, 0, Math.PI);
  ctx.lineTo(x - 3.2 * s, y - 2.6 * s);
  ctx.ellipse(x, y - 2.6 * s, 3.2 * s, 1.4 * s, 0, Math.PI, 0, true);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.6 * s);
  ctx.fillStyle = '#2a4a6a';
  ctx.beginPath();
  ctx.ellipse(x, y - 2.6 * s, 2.4 * s, 0.9 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5a3a1e';
  ctx.lineWidth = 0.8 * s;
  ctx.beginPath();
  ctx.moveTo(x - 2.6 * s, y - 2.4 * s);
  ctx.lineTo(x - 2.6 * s, y - 7 * s);
  ctx.moveTo(x + 2.6 * s, y - 2.4 * s);
  ctx.lineTo(x + 2.6 * s, y - 7 * s);
  ctx.moveTo(x - 2.6 * s, y - 5.6 * s);
  ctx.lineTo(x + 2.6 * s, y - 5.6 * s);
  ctx.stroke();
  ctx.fillStyle = '#8a5a30';
  ctx.beginPath();
  ctx.moveTo(x - 4 * s, y - 6.6 * s);
  ctx.lineTo(x, y - 9.4 * s);
  ctx.lineTo(x + 4 * s, y - 6.6 * s);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.5 * s);
}
function townStall(ctx, x, y, s, col, seed) {
  shadowEllipse(ctx, x + 1 * s, y + 0.8 * s, 4 * s, 1.4 * s, 0.25);
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(x - 3.4 * s, y - 2.2 * s, 6.8 * s, 2.2 * s);
  ctx.strokeStyle = '#4a3018';
  ctx.lineWidth = 0.6 * s;
  ctx.beginPath();
  ctx.moveTo(x - 3.2 * s, y);
  ctx.lineTo(x - 3.2 * s, y - 6 * s);
  ctx.moveTo(x + 3.2 * s, y);
  ctx.lineTo(x + 3.2 * s, y - 6 * s);
  ctx.stroke();
  for (let k = 0; k < 5; k++) {
    ctx.fillStyle = ['#e2483a', '#f2c94c', '#7cb342', '#e8893a', '#9b59b6'][(seed + k) % 5];
    ctx.beginPath();
    ctx.arc(x - 2.4 * s + k * 1.2 * s, y - 2.6 * s, 0.6 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let k = 0; k < 4; k++) {
    ctx.fillStyle = k % 2 ? '#f4ecdc' : col.main;
    ctx.beginPath();
    ctx.moveTo(x - 4 * s + k * 2 * s, y - 6.6 * s);
    ctx.lineTo(x - 2 * s + k * 2 * s, y - 6.6 * s);
    ctx.lineTo(x - 2 * s + k * 2 * s, y - 5 * s);
    ctx.lineTo(x - 4 * s + k * 2 * s, y - 5 * s);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(40,25,10,0.6)';
  ctx.strokeRect(x - 4 * s, y - 6.6 * s, 8 * s, 1.6 * s);
}
// Quadratischer Steinturm mit Pyramidendach (Glockenturm, Rathausturm, Kathedralturm)
function townTower(ctx, x, y, w, h, s, o) {
  const { roof = '#a33', clock = false, bell = false, spire = 1.6, cross = false, door = false, seed = 3 } = o;
  const d = w * 0.4;
  ctx.fillStyle = '#cbbd9e';
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2 + d, y - d * 0.55);
  ctx.lineTo(x + w / 2 + d, y - h - d * 0.55);
  ctx.lineTo(x + w / 2, y - h);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.6 * s);
  ctx.fillStyle = '#f3ecdc';
  ctx.fillRect(x - w / 2, y - h, w, h);
  wallTexture(ctx, 'stone', x - w / 2, y - h, w, h, s, seed);
  ctx.strokeStyle = 'rgba(70,70,70,0.65)';
  ctx.lineWidth = 0.7 * s;
  ctx.strokeRect(x - w / 2, y - h, w, h);
  if (bell) {
    ctx.fillStyle = '#2b2118';
    ctx.beginPath();
    ctx.moveTo(x - w * 0.25, y - h + 5 * s);
    ctx.lineTo(x - w * 0.25, y - h + 2.6 * s);
    ctx.arc(x, y - h + 2.6 * s, w * 0.25, Math.PI, 0);
    ctx.lineTo(x + w * 0.25, y - h + 5 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8b33a';
    ctx.beginPath();
    ctx.arc(x, y - h + 3.6 * s, w * 0.14, Math.PI, 0);
    ctx.lineTo(x + w * 0.18, y - h + 4.4 * s);
    ctx.lineTo(x - w * 0.18, y - h + 4.4 * s);
    ctx.fill();
  }
  if (clock) {
    const cy = y - h + 4 * s;
    ctx.fillStyle = '#f7f1e2';
    ctx.beginPath();
    ctx.arc(x, cy, w * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3b2a1a';
    ctx.lineWidth = 0.6 * s;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, cy);
    ctx.lineTo(x, cy - w * 0.22);
    ctx.moveTo(x, cy);
    ctx.lineTo(x + w * 0.16, cy + w * 0.05);
    ctx.stroke();
  }
  // Fensterschlitz
  ctx.fillStyle = '#ffd36a';
  ctx.fillRect(x - 0.5 * s, y - h * 0.45, 1 * s, 2.4 * s);
  if (door) {
    const dw = Math.min(w * 0.24, 1.6 * s), dh = 4.5 * s;
    ctx.fillStyle = '#6b4423';
    ctx.beginPath();
    ctx.moveTo(x - dw, y);
    ctx.lineTo(x - dw, y - dh + dw);
    ctx.arc(x, y - dh + dw, dw, Math.PI, 0);
    ctx.lineTo(x + dw, y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3b2a1a';
    ctx.lineWidth = 0.4 * s;
    ctx.stroke();
  }
  // Pyramidendach
  const rh = w * spire;
  ctx.fillStyle = shade(roof, -0.3);
  ctx.beginPath();
  ctx.moveTo(x + w / 2 + 0.8 * s, y - h);
  ctx.lineTo(x + w / 2 + d + 0.8 * s, y - h - d * 0.55);
  ctx.lineTo(x + d * 0.5, y - h - rh - d * 0.3);
  ctx.closePath();
  ctx.fill();
  const front = () => {
    ctx.beginPath();
    ctx.moveTo(x - w / 2 - 0.8 * s, y - h);
    ctx.lineTo(x + d * 0.5, y - h - rh - d * 0.3);
    ctx.lineTo(x + w / 2 + 0.8 * s, y - h);
    ctx.closePath();
  };
  ctx.fillStyle = shade(roof, 0.05);
  front();
  ctx.fill();
  ctx.__cx = x;
  roofTexture(ctx, 'tile', front, roof, s, y - h - rh, y - h);
  front();
  outline(ctx, 0.6 * s);
  const tx = x + d * 0.5, ty = y - h - rh - d * 0.3;
  if (cross) {
    ctx.strokeStyle = '#e8c35a';
    ctx.lineWidth = 0.8 * s;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(tx, ty - 3.4 * s);
    ctx.moveTo(tx - 1.3 * s, ty - 2.3 * s);
    ctx.lineTo(tx + 1.3 * s, ty - 2.3 * s);
    ctx.stroke();
  }
  return [tx, ty];
}
// Kathedrale: Langhaus nach hinten, Westfassade mit zwei Türmen, Rosette und Portal
function townCathedral(ctx, x, y, s, col, roof) {
  // Fassade
  const fw = 15 * s, fh = 16 * s;
  // Langhaus: läuft in derselben Flucht wie die Häuser nach hinten und steht auf dem Boden
  const D = 18 * s, k = 0.55, gh = 6.5 * s, ex = x + fw / 2;
  shadowEllipse(ctx, ex + D * 0.5, y - D * k * 0.5 + 1.5 * s, D * 0.8, 3 * s, 0.3);
  ctx.fillStyle = '#cbbd9e';
  ctx.beginPath();
  ctx.moveTo(ex, y);
  ctx.lineTo(ex + D, y - D * k);
  ctx.lineTo(ex + D, y - fh - D * k);
  ctx.lineTo(ex, y - fh);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = 'rgba(90,75,55,0.28)';
  ctx.lineWidth = 0.4 * s;
  for (let yy = 2 * s; yy < fh; yy += 2 * s) {
    ctx.beginPath();
    ctx.moveTo(ex, y - yy);
    ctx.lineTo(ex + D, y - yy - D * k);
    ctx.stroke();
  }
  ctx.restore();
  // hohe Spitzbogenfenster und Strebepfeiler
  for (let i = 0; i < 3; i++) {
    const f = (i + 0.8) / 3.4, wx = ex + D * f, wy = y - D * k * f;
    ctx.fillStyle = '#5b8fd6';
    ctx.beginPath();
    ctx.moveTo(wx - 1 * s, wy - 3 * s + 0.55 * s);
    ctx.lineTo(wx - 1 * s, wy - 9 * s + 0.55 * s);
    ctx.lineTo(wx, wy - 11 * s);
    ctx.lineTo(wx + 1 * s, wy - 9 * s - 0.55 * s);
    ctx.lineTo(wx + 1 * s, wy - 3 * s - 0.55 * s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3b2a1a';
    ctx.lineWidth = 0.4 * s;
    ctx.stroke();
    const bf = f + 0.5 / 3.4, bx = ex + D * bf, by = y - D * k * bf;
    ctx.fillStyle = '#b5a785';
    ctx.fillRect(bx - 0.7 * s, by - fh + 3 * s, 1.4 * s, fh - 3 * s);
  }
  ctx.beginPath();
  ctx.moveTo(ex, y);
  ctx.lineTo(ex + D, y - D * k);
  ctx.lineTo(ex + D, y - fh - D * k);
  ctx.lineTo(ex, y - fh);
  ctx.closePath();
  ctx.strokeStyle = 'rgba(70,70,70,0.65)';
  ctx.lineWidth = 0.7 * s;
  ctx.stroke();
  // Dach des Langhauses: First von der Giebelspitze aus in derselben Flucht
  const slate = '#59606e';
  ctx.fillStyle = shade(slate, -0.25);
  ctx.beginPath();
  ctx.moveTo(x, y - fh - gh);
  ctx.lineTo(ex + 0.8 * s, y - fh + 0.4 * s);
  ctx.lineTo(ex + D + 0.8 * s, y - fh - D * k + 0.4 * s);
  ctx.lineTo(x + D, y - fh - gh - D * k);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,20,10,0.6)';
  ctx.lineWidth = 0.7 * s;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 0.4 * s;
  for (let i = 1; i < 6; i++) {
    const f = i / 6;
    ctx.beginPath();
    ctx.moveTo(x + (ex - x) * f, y - fh - gh + (gh + 0.4 * s) * f);
    ctx.lineTo(x + D + (ex - x) * f, y - fh - gh - D * k + (gh + 0.4 * s) * f);
    ctx.stroke();
  }
  ctx.fillStyle = '#f3ecdc';
  ctx.fillRect(x - fw / 2, y - fh, fw, fh);
  wallTexture(ctx, 'stone', x - fw / 2, y - fh, fw, fh, s, 43);
  ctx.strokeStyle = 'rgba(70,70,70,0.65)';
  ctx.lineWidth = 0.8 * s;
  ctx.strokeRect(x - fw / 2, y - fh, fw, fh);
  ctx.fillStyle = '#f3ecdc';
  ctx.beginPath();
  ctx.moveTo(x - fw / 2, y - fh);
  ctx.lineTo(x, y - fh - 6.5 * s);
  ctx.lineTo(x + fw / 2, y - fh);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.7 * s);
  // Rosette
  ctx.fillStyle = '#5b8fd6';
  ctx.beginPath();
  ctx.arc(x, y - fh + 3 * s, 3 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f2c94c';
  ctx.lineWidth = 0.4 * s;
  for (let k = 0; k < 8; k++) {
    ctx.beginPath();
    ctx.moveTo(x, y - fh + 3 * s);
    ctx.lineTo(x + Math.cos((k * Math.PI) / 4) * 3 * s, y - fh + 3 * s + Math.sin((k * Math.PI) / 4) * 3 * s);
    ctx.stroke();
  }
  ctx.strokeStyle = '#3b2a1a';
  ctx.lineWidth = 0.6 * s;
  ctx.beginPath();
  ctx.arc(x, y - fh + 3 * s, 3 * s, 0, Math.PI * 2);
  ctx.stroke();
  // Portal
  ctx.fillStyle = '#4a2c14';
  ctx.beginPath();
  ctx.moveTo(x - 2.8 * s, y);
  ctx.lineTo(x - 2.8 * s, y - 5.5 * s);
  ctx.arc(x, y - 5.5 * s, 2.8 * s, Math.PI, 0);
  ctx.lineTo(x + 2.8 * s, y);
  ctx.closePath();
  ctx.fill();
  // Zwei Türme
  let top = null;
  for (const tx of [-1, 1]) {
    const t = townTower(ctx, x + tx * 9 * s, y + 1 * s, 6 * s, 32 * s, s, { roof, spire: 2.8, cross: true, bell: true, seed: 47 + tx });
    if (!top || t[1] < top[1]) top = t;
  }
  banner(ctx, x - 9 * s, y - 22 * s, 4 * s, 10 * s, col, s);
  banner(ctx, x + 9 * s, y - 22 * s, 4 * s, 10 * s, col, s);
  return top;
}
// Lattenzaun (Stufe 1) oder Palisade (Stufe 2) entlang eines Halbbogens; half 'back' | 'front'
function townFence(ctx, x, y, rx, ry, s, kind, half) {
  const pts = [];
  const n = kind === 'palisade' ? 34 : 16;
  for (let k = 0; k <= n; k++) {
    const t = (half === 'front' ? 0 : Math.PI) + (Math.PI * k) / n;
    pts.push([x + rx * Math.cos(t), y + ry * Math.sin(t)]);
  }
  if (half === 'front') {
    // Tor vorne offen lassen
  }
  if (kind === 'fence') {
    ctx.strokeStyle = half === 'front' ? '#8a5a30' : '#6e4724';
    ctx.lineWidth = 0.7 * s;
    for (const off of [1.4, 2.8]) {
      ctx.beginPath();
      pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py - off * s) : ctx.moveTo(px, py - off * s)));
      ctx.stroke();
    }
    ctx.lineWidth = 0.9 * s;
    for (const [px, py] of pts) {
      if (half === 'front' && Math.abs(px - x) < 3 * s && py > y) continue;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px, py - 3.6 * s);
      ctx.stroke();
    }
  } else {
    for (const [px, py] of pts) {
      if (half === 'front' && Math.abs(px - x) < 3.4 * s && py > y) continue;
      const h = 5.5 * s;
      ctx.fillStyle = half === 'front' ? '#9a6a3c' : '#6e4724';
      ctx.beginPath();
      ctx.moveTo(px - 1 * s, py);
      ctx.lineTo(px - 1 * s, py - h);
      ctx.lineTo(px, py - h - 1.4 * s);
      ctx.lineTo(px + 1 * s, py - h);
      ctx.lineTo(px + 1 * s, py);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(40,22,8,0.7)';
      ctx.lineWidth = 0.4 * s;
      ctx.stroke();
    }
  }
}
// Boden: Erde (1), festgetretener Dorfplatz (2), Pflaster (3–5)
function townGround(ctx, x, y, rx, ry, s, lv) {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  const g = ctx.createRadialGradient(x - rx * 0.2, y - ry * 0.3, 2, x, y, rx);
  if (lv <= 1) { g.addColorStop(0, '#a88a5a'); g.addColorStop(1, '#7d6440'); }
  else if (lv === 2) { g.addColorStop(0, '#c9ae7e'); g.addColorStop(1, '#9a7d52'); }
  else { g.addColorStop(0, '#efe2c4'); g.addColorStop(1, '#bfa77c'); }
  ctx.fillStyle = g;
  ctx.fill();
  ctx.clip();
  if (lv >= 3) {
    // Pflastersteine
    for (let r = 0, yy = y - ry; yy < y + ry; yy += 1.9 * s, r++) {
      for (let xx = x - rx + (r % 2) * 1.3 * s, k = 0; xx < x + rx; xx += 2.6 * s, k++) {
        ctx.fillStyle = hash(r * 97 + k) > 0.5 ? 'rgba(80,60,35,0.1)' : 'rgba(255,250,235,0.22)';
        ctx.beginPath();
        ctx.ellipse(xx, yy, 1.1 * s, 0.75 * s, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    for (let k = 0; k < 26; k++) {
      ctx.fillStyle = lv <= 1 ? 'rgba(70,110,40,0.55)' : 'rgba(90,70,40,0.25)';
      const px = x + (hash(k * 13 + lv) - 0.5) * rx * 2, py = y + (hash(k * 29 + lv) - 0.5) * ry * 2;
      ctx.beginPath();
      ctx.ellipse(px, py, 1.4 * s, 0.6 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(70,50,25,0.5)';
  ctx.lineWidth = 1.1 * s;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();
}
// Kleiner Holzturm (Wachturm) auf vier Pfosten mit Plattform und Spitzdach
function woodTower(ctx, x, y, s, col) {
  const h = 15 * s, w = 5 * s;
  shadowEllipse(ctx, x + 1.5 * s, y + 1 * s, 4.5 * s, 1.6 * s, 0.3);
  ctx.strokeStyle = '#5a3a1e';
  ctx.lineWidth = 1.1 * s;
  ctx.beginPath();
  for (const dx of [-w / 2, w / 2]) {
    ctx.moveTo(x + dx, y);
    ctx.lineTo(x + dx * 0.8, y - h);
  }
  ctx.moveTo(x - w / 2, y - 1 * s);
  ctx.lineTo(x + w * 0.42, y - h * 0.5);
  ctx.moveTo(x + w / 2, y - 1 * s);
  ctx.lineTo(x - w * 0.42, y - h * 0.5);
  ctx.moveTo(x - w * 0.45, y - h * 0.5);
  ctx.lineTo(x + w * 0.45, y - h * 0.5);
  ctx.stroke();
  // Plattform mit Brüstung aus Brettern
  ctx.fillStyle = '#9a6a3c';
  ctx.fillRect(x - w * 0.75, y - h - 3.6 * s, w * 1.5, 3.6 * s);
  wallTexture(ctx, 'log', x - w * 0.75, y - h - 3.6 * s, w * 1.5, 3.6 * s, s, 9);
  ctx.strokeStyle = 'rgba(40,22,8,0.75)';
  ctx.lineWidth = 0.6 * s;
  ctx.strokeRect(x - w * 0.75, y - h - 3.6 * s, w * 1.5, 3.6 * s);
  // Spitzdach in Spielerfarbe
  ctx.fillStyle = col.main;
  ctx.beginPath();
  ctx.moveTo(x - w * 0.95, y - h - 3.6 * s);
  ctx.lineTo(x, y - h - 10 * s);
  ctx.lineTo(x + w * 0.95, y - h - 3.6 * s);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.6 * s);
  return [x, y - h - 10 * s];
}
// Gibt den Sitzplatz für den kleinen Drachen zurück; inner: innerhalb der Burg (ohne Zaun/Palisade)
function townStage(ctx, x, y, s, lv, col, walled, inner = false) {
  // Kein Schlagschatten je Stein/Ziegel (die Karte zeichnet Städte mit Schatten – das machte Fugen dunkel); Häuser haben eigene Bodenschatten
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0)';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  const perch = townStageInner(ctx, x, y, s, lv, col, walled, inner);
  ctx.restore();
  return perch;
}
function townStageInner(ctx, x, y, s, lv, col, walled, inner) {
  const roof = col.main;
  const items = [];
  const H = (hx, hy, w, h, o) => items.push([hy, () => townHouse(ctx, x + hx * s, y + hy * s, w * s, h * s, s, { roof, ...o })]);
  let perch = null;
  const R = [0, [25, 15], [23, 14], [25, 15.5], [27, 17], [29, 18]][Math.min(5, lv)];
  townGround(ctx, x, y + 8 * s, R[0] * s, R[1] * s, s, lv);
  if (lv === 1) {
    if (!inner) townFence(ctx, x, y + 8 * s, R[0] * s, R[1] * s, s, 'fence', 'back');
    items.push([8, () => townWell(ctx, x + 1 * s, y + 8 * s, s)]);
    H(-11, 7, 11, 7.5, { wall: 'log', roofKind: 'thatch', seed: 1 });
    H(11, 9, 10, 7, { wall: 'log', roofKind: 'thatch', seed: 2 });
    H(-1, 19, 8.5, 6, { wall: 'log', roofKind: 'thatch', seed: 7 });
    items.push([2, () => flag(ctx, x - 17 * s, y + 3 * s, 9 * s, col, s)]);
  } else if (lv === 2) {
    if (!walled && !inner) townFence(ctx, x, y + 8 * s, R[0] * s, R[1] * s, s, 'palisade', 'back');
    items.push([9, () => townWell(ctx, x + 1 * s, y + 9 * s, s)]);
    H(-12, 4, 10, 10, { wall: 'log', floors: 2, seed: 3 });
    H(9, 5, 10, 10, { wall: 'log', floors: 2, roofKind: 'thatch', seed: 4 });
    H(-4, 19, 11, 10.5, { wall: 'log', floors: 2, seed: 5 });
    H(13, 18, 8.5, 7, { wall: 'log', roofKind: 'thatch', seed: 6 });
    items.push([1, () => { const t = woodTower(ctx, x - 1 * s, y + 1 * s, s, col); perch = t; flag(ctx, t[0], t[1], 6 * s, col, s); }]);
  } else if (lv === 3) {
    items.push([3, () => { const t = townTower(ctx, x - 14 * s, y + 3 * s, 5 * s, 16 * s, s, { roof, bell: true, cross: true, seed: 11 }); perch = t; }]);
    H(-6, 3, 10, 7, { wall: 'stone', seed: 12 });
    H(9, -1, 11, 7.5, { wall: 'stone', seed: 13 });
    H(19, 10, 9, 6.5, { wall: 'timber', seed: 14 });
    H(-19, 15, 9, 6.5, { wall: 'stone', seed: 15 });
    H(-6, 22, 11, 7.5, { wall: 'stone', seed: 16 });
    H(11, 23, 9, 6.5, { wall: 'stone', seed: 17 });
    items.push([11, () => townStall(ctx, x + 1 * s, y + 11 * s, s, col, 1)]);
    items.push([13, () => townStall(ctx, x + 9 * s, y + 13 * s, s, col, 3)]);
  } else if (lv === 4) {
    items.push([2, () => { const t = townTower(ctx, x + 6 * s, y + 2 * s, 6.5 * s, 22 * s, s, { roof, clock: true, door: true, seed: 21 }); perch = t; flag(ctx, t[0], t[1], 8 * s, col, s); }]);
    items.push([3, () => { townHouse(ctx, x - 12 * s, y + 3 * s, 11 * s, 8 * s, s, { wall: 'stone', roof, seed: 22 }); townTower(ctx, x - 18 * s, y + 3 * s, 4.5 * s, 17 * s, s, { roof, bell: true, cross: true, door: true, seed: 23 }); }]);
    H(19, 8, 9.5, 10, { wall: 'timber', floors: 2, seed: 24 });
    H(-21, 16, 9, 10, { wall: 'timber', floors: 2, seed: 25 });
    H(-6, 23, 11, 11, { wall: 'timber', floors: 2, seed: 26 });
    H(9, 24, 10, 10.5, { wall: 'timber', floors: 2, seed: 27 });
    H(22, 21, 8, 9, { wall: 'timber', floors: 2, seed: 28 });
    items.push([13, () => townStall(ctx, x + 1 * s, y + 13 * s, s, col, 2)]);
  } else {
    items.push([1.5, () => { perch = townCathedral(ctx, x - 2 * s, y + 4 * s, s, col, roof); }]);
    H(18, 2, 9, 10, { wall: 'stone', floors: 2, seed: 30 });
    H(-20, 1, 9, 10, { wall: 'stone', floors: 2, seed: 31 });
    H(25, 13, 9, 10, { wall: 'timber', floors: 2, seed: 32 });
    H(-25, 11, 9, 10, { wall: 'timber', floors: 2, seed: 33 });
    H(-20, 22, 10, 11, { wall: 'stone', floors: 2, seed: 34 });
    H(-5, 25, 11, 11, { wall: 'timber', floors: 2, seed: 35 });
    H(10, 26, 10, 10.5, { wall: 'stone', floors: 2, seed: 36 });
    H(24, 24, 8, 9, { wall: 'timber', floors: 2, seed: 37 });
    items.push([14, () => townStall(ctx, x + 12 * s, y + 14 * s, s, col, 4)]);
    items.push([15, () => townStall(ctx, x - 14 * s, y + 15 * s, s, col, 0)]);
  }
  items.sort((a, b) => a[0] - b[0]);
  for (const [, f] of items) f();
  if (lv === 1 && !inner) townFence(ctx, x, y + 8 * s, R[0] * s, R[1] * s, s, 'fence', 'front');
  if (lv === 2 && !walled && !inner) townFence(ctx, x, y + 8 * s, R[0] * s, R[1] * s, s, 'palisade', 'front');
  return perch;
}

const CITY_LOOK = [0, 1, 2, 3, 4, 5];
// ---------------------------------------------------------------- Gebäude-Details am Stadtrand
// Gebäude ändern das Stadtbild nicht, sie fügen nur kleine Details am Rand hinzu (rechts und vorne, links steht der Ertrag).
// Feste Reihenfolge von vorne links nach rechts hinten.
const PROP_ORDER = ['market', 'tavern', 'barracks', 'workshop', 'sanctum', 'nest', 'lair', 'dragonlair'];

function propShadow(ctx, x, y, w, s) {
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(x + 1 * s, y, w, w * 0.35, 0, 0, Math.PI * 2);
  ctx.fill();
}

function propLine(ctx, s, w = 0.6) {
  ctx.strokeStyle = 'rgba(30,20,12,0.85)';
  ctx.lineWidth = w * s;
  ctx.stroke();
}

const PROPS = {
  // Markt: Stand mit gestreiftem Sonnendach
  market(ctx, x, y, s, col) {
    propShadow(ctx, x, y, 6 * s, s);
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(x - 5 * s, y - 7 * s, 0.9 * s, 7 * s);
    ctx.fillRect(x + 4.1 * s, y - 7 * s, 0.9 * s, 7 * s);
    ctx.fillStyle = '#b07a3e';
    ctx.fillRect(x - 5.5 * s, y - 3 * s, 11 * s, 2.5 * s);
    ctx.beginPath();
    ctx.rect(x - 5.5 * s, y - 3 * s, 11 * s, 2.5 * s);
    propLine(ctx, s, 0.5);
    // Waren
    for (const [dx, c] of [[-3.5, '#e0a32e'], [-1, '#c2410c'], [1.6, '#65a30d'], [3.8, '#e0a32e']]) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(x + dx * s, y - 3.6 * s, 1 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    // Sonnendach in Streifen (Spielerfarbe/weiß)
    for (let k = 0; k < 4; k++) {
      ctx.fillStyle = k % 2 ? '#f4efe4' : col.main;
      ctx.beginPath();
      ctx.moveTo(x + (-6.5 + k * 3.25) * s, y - 6.5 * s);
      ctx.lineTo(x + (-6.5 + (k + 1) * 3.25) * s, y - 6.5 * s);
      ctx.lineTo(x + (-5 + (k + 1) * 2.5) * s, y - 10 * s);
      ctx.lineTo(x + (-5 + k * 2.5) * s, y - 10 * s);
      ctx.closePath();
      ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(x - 6.5 * s, y - 6.5 * s);
    ctx.lineTo(x + 6.5 * s, y - 6.5 * s);
    ctx.lineTo(x + 5 * s, y - 10 * s);
    ctx.lineTo(x - 5 * s, y - 10 * s);
    ctx.closePath();
    propLine(ctx, s);
  },
  // Taverne: Fässer und ein Schild mit Krug
  tavern(ctx, x, y, s) {
    propShadow(ctx, x, y, 6 * s, s);
    const barrel = (bx, by, r, h) => {
      ctx.fillStyle = grad(ctx, bx - r, bx + r, '#b98a52', '#6b4523');
      ctx.beginPath();
      ctx.moveTo(bx - r * 0.85, by);
      ctx.quadraticCurveTo(bx - r * 1.1, by - h / 2, bx - r * 0.85, by - h);
      ctx.lineTo(bx + r * 0.85, by - h);
      ctx.quadraticCurveTo(bx + r * 1.1, by - h / 2, bx + r * 0.85, by);
      ctx.closePath();
      ctx.fill();
      propLine(ctx, s, 0.5);
      ctx.strokeStyle = '#3f3a36';
      ctx.lineWidth = 0.6 * s;
      for (const f of [0.22, 0.78]) {
        ctx.beginPath();
        ctx.moveTo(bx - r * 0.98, by - h * f);
        ctx.lineTo(bx + r * 0.98, by - h * f);
        ctx.stroke();
      }
    };
    barrel(x - 2.6 * s, y, 2.4 * s, 5.5 * s);
    barrel(x + 2.4 * s, y + 0.6 * s, 2.4 * s, 5.5 * s);
    // Schild am Pfosten
    ctx.fillStyle = '#6b4523';
    ctx.fillRect(x + 5.2 * s, y - 11 * s, 0.9 * s, 11 * s);
    ctx.fillRect(x + 1.5 * s, y - 11 * s, 4.6 * s, 0.8 * s);
    ctx.fillStyle = '#d8b67a';
    ctx.fillRect(x + 1.2 * s, y - 10 * s, 3.6 * s, 3.4 * s);
    ctx.beginPath();
    ctx.rect(x + 1.2 * s, y - 10 * s, 3.6 * s, 3.4 * s);
    propLine(ctx, s, 0.45);
    ctx.fillStyle = '#e0a32e';
    ctx.fillRect(x + 2.1 * s, y - 9.3 * s, 1.5 * s, 2 * s);
    ctx.fillStyle = '#fff';
    ctx.fillRect(x + 2.1 * s, y - 9.5 * s, 1.5 * s, 0.6 * s);
  },
  // Kaserne: Übungspuppe aus Stroh mit Schild
  barracks(ctx, x, y, s, col) {
    propShadow(ctx, x, y, 4.5 * s, s);
    ctx.fillStyle = '#6b4523';
    ctx.fillRect(x - 0.5 * s, y - 11 * s, 1 * s, 11 * s);
    ctx.fillRect(x - 4.5 * s, y - 8.2 * s, 9 * s, 1 * s);
    // Strohkörper
    ctx.fillStyle = '#d9b75a';
    ctx.beginPath();
    ctx.ellipse(x, y - 6.5 * s, 2.3 * s, 3.4 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    propLine(ctx, s, 0.5);
    ctx.beginPath();
    ctx.arc(x, y - 11.2 * s, 1.6 * s, 0, Math.PI * 2);
    ctx.fill();
    propLine(ctx, s, 0.5);
    // Schild in Spielerfarbe
    ctx.fillStyle = col.main;
    ctx.beginPath();
    ctx.moveTo(x + 2.6 * s, y - 4.6 * s);
    ctx.lineTo(x + 6.4 * s, y - 4.6 * s);
    ctx.lineTo(x + 6.4 * s, y - 2 * s);
    ctx.quadraticCurveTo(x + 4.5 * s, y + 0.4 * s, x + 4.5 * s, y + 0.4 * s);
    ctx.quadraticCurveTo(x + 2.6 * s, y - 0.6 * s, x + 2.6 * s, y - 2 * s);
    ctx.closePath();
    ctx.fill();
    propLine(ctx, s, 0.5);
    // Speer schräg angelehnt
    ctx.strokeStyle = '#7a5a33';
    ctx.lineWidth = 0.7 * s;
    ctx.beginPath();
    ctx.moveTo(x - 5 * s, y);
    ctx.lineTo(x - 1.5 * s, y - 12 * s);
    ctx.stroke();
    ctx.fillStyle = '#c9ccd1';
    ctx.beginPath();
    ctx.moveTo(x - 1.5 * s, y - 12 * s);
    ctx.lineTo(x - 0.9 * s, y - 14.2 * s);
    ctx.lineTo(x - 2.1 * s, y - 12.4 * s);
    ctx.closePath();
    ctx.fill();
  },
  // Werkstatt: kleines Katapult
  workshop(ctx, x, y, s) {
    propShadow(ctx, x, y, 6.5 * s, s);
    ctx.fillStyle = '#7a5130';
    ctx.fillRect(x - 6 * s, y - 3 * s, 12 * s, 1.4 * s);
    ctx.beginPath();
    ctx.rect(x - 6 * s, y - 3 * s, 12 * s, 1.4 * s);
    propLine(ctx, s, 0.5);
    // Gestell
    ctx.strokeStyle = '#6b4523';
    ctx.lineWidth = 1 * s;
    ctx.beginPath();
    ctx.moveTo(x - 2.5 * s, y - 2.5 * s);
    ctx.lineTo(x, y - 7.5 * s);
    ctx.lineTo(x + 2.5 * s, y - 2.5 * s);
    ctx.stroke();
    // Wurfarm mit Löffel
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 1.1 * s;
    ctx.beginPath();
    ctx.moveTo(x + 4.5 * s, y - 2.8 * s);
    ctx.lineTo(x - 5 * s, y - 10.5 * s);
    ctx.stroke();
    ctx.fillStyle = '#5b3a1e';
    ctx.beginPath();
    ctx.arc(x - 5.3 * s, y - 10.9 * s, 1.5 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9ca3af';
    ctx.beginPath();
    ctx.arc(x - 5.3 * s, y - 11.6 * s, 1 * s, 0, Math.PI * 2);
    ctx.fill();
    // Räder
    for (const dx of [-4, 4]) {
      ctx.fillStyle = '#5b3a1e';
      ctx.beginPath();
      ctx.arc(x + dx * s, y - 1 * s, 1.7 * s, 0, Math.PI * 2);
      ctx.fill();
      propLine(ctx, s, 0.5);
      ctx.fillStyle = '#b08a5a';
      ctx.beginPath();
      ctx.arc(x + dx * s, y - 1 * s, 0.5 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  },
  // Turm der Weisen: Runenstein mit leuchtendem Kristall
  sanctum(ctx, x, y, s) {
    propShadow(ctx, x, y, 3.5 * s, s);
    ctx.fillStyle = grad(ctx, x - 2.5 * s, x + 2.5 * s, '#a8a29e', '#57534e');
    ctx.beginPath();
    ctx.moveTo(x - 2.6 * s, y);
    ctx.lineTo(x - 2 * s, y - 8 * s);
    ctx.lineTo(x, y - 9.5 * s);
    ctx.lineTo(x + 2 * s, y - 8 * s);
    ctx.lineTo(x + 2.6 * s, y);
    ctx.closePath();
    ctx.fill();
    propLine(ctx, s, 0.5);
    ctx.strokeStyle = '#c4b5fd';
    ctx.lineWidth = 0.5 * s;
    ctx.beginPath();
    ctx.moveTo(x - 0.8 * s, y - 6.5 * s);
    ctx.lineTo(x + 0.8 * s, y - 5 * s);
    ctx.lineTo(x - 0.8 * s, y - 3.5 * s);
    ctx.moveTo(x, y - 6.5 * s);
    ctx.lineTo(x, y - 2 * s);
    ctx.stroke();
    const g = ctx.createRadialGradient(x, y - 12 * s, 0, x, y - 12 * s, 3.5 * s);
    g.addColorStop(0, 'rgba(216,180,254,0.9)');
    g.addColorStop(1, 'rgba(167,139,250,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y - 12 * s, 3.5 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a78bfa';
    ctx.beginPath();
    ctx.moveTo(x, y - 14 * s);
    ctx.lineTo(x + 1.2 * s, y - 12 * s);
    ctx.lineTo(x, y - 10.4 * s);
    ctx.lineTo(x - 1.2 * s, y - 12 * s);
    ctx.closePath();
    ctx.fill();
    propLine(ctx, s, 0.4);
  },
  // Basiliskennest: Reisignest mit grünen Eiern
  nest(ctx, x, y, s) {
    propShadow(ctx, x, y, 5 * s, s);
    ctx.fillStyle = '#7c5a33';
    ctx.beginPath();
    ctx.ellipse(x, y - 1.5 * s, 5 * s, 2.2 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    propLine(ctx, s, 0.5);
    ctx.strokeStyle = '#a07a48';
    ctx.lineWidth = 0.5 * s;
    for (let k = 0; k < 6; k++) {
      ctx.beginPath();
      ctx.moveTo(x + (-4.5 + k * 1.6) * s, y - 0.2 * s);
      ctx.lineTo(x + (-3.2 + k * 1.4) * s, y - 2.8 * s);
      ctx.stroke();
    }
    for (const [dx, dy] of [[-1.6, -3], [1.4, -3.2], [0, -2.4]]) {
      ctx.fillStyle = grad(ctx, x + (dx - 1.2) * s, x + (dx + 1.2) * s, '#bef264', '#4d7c0f');
      ctx.beginPath();
      ctx.ellipse(x + dx * s, y + dy * s, 1.3 * s, 1.7 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      propLine(ctx, s, 0.4);
    }
  },
  // Trollhöhle: Felsen mit dunklem Eingang und Knochen
  lair(ctx, x, y, s) {
    propShadow(ctx, x, y, 6 * s, s);
    ctx.fillStyle = grad(ctx, x - 6 * s, x + 6 * s, '#8b8378', '#4a453f');
    ctx.beginPath();
    ctx.moveTo(x - 6.5 * s, y);
    ctx.quadraticCurveTo(x - 6 * s, y - 7 * s, x - 1 * s, y - 8.5 * s);
    ctx.quadraticCurveTo(x + 5 * s, y - 8 * s, x + 6.5 * s, y);
    ctx.closePath();
    ctx.fill();
    propLine(ctx, s, 0.5);
    ctx.fillStyle = '#1c1917';
    ctx.beginPath();
    ctx.moveTo(x - 2.8 * s, y);
    ctx.quadraticCurveTo(x - 2.6 * s, y - 4.8 * s, x, y - 4.9 * s);
    ctx.quadraticCurveTo(x + 2.6 * s, y - 4.8 * s, x + 2.8 * s, y);
    ctx.closePath();
    ctx.fill();
    // Knochen davor
    ctx.strokeStyle = '#f1ead8';
    ctx.lineWidth = 0.8 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 2.6 * s, y + 0.6 * s);
    ctx.lineTo(x + 6 * s, y - 0.4 * s);
    ctx.moveTo(x - 5.5 * s, y + 0.4 * s);
    ctx.lineTo(x - 3.2 * s, y + 0.9 * s);
    ctx.stroke();
    ctx.lineCap = 'butt';
  },
  // Drachenhöhle/Drachengruft: dunkler Fels mit glühendem Schlund und Drachenschädel
  dragonlair(ctx, x, y, s) {
    propShadow(ctx, x, y, 6.5 * s, s);
    ctx.fillStyle = grad(ctx, x - 6 * s, x + 6 * s, '#57534e', '#1c1917');
    ctx.beginPath();
    ctx.moveTo(x - 7 * s, y);
    ctx.lineTo(x - 5 * s, y - 6 * s);
    ctx.lineTo(x - 2 * s, y - 10 * s);
    ctx.lineTo(x + 1 * s, y - 8 * s);
    ctx.lineTo(x + 3.5 * s, y - 11 * s);
    ctx.lineTo(x + 7 * s, y);
    ctx.closePath();
    ctx.fill();
    propLine(ctx, s, 0.5);
    const g = ctx.createRadialGradient(x, y - 1.5 * s, 0, x, y - 1.5 * s, 4 * s);
    g.addColorStop(0, '#fde047');
    g.addColorStop(0.45, '#f97316');
    g.addColorStop(1, '#450a0a');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - 3 * s, y);
    ctx.quadraticCurveTo(x - 3 * s, y - 5.4 * s, x, y - 5.6 * s);
    ctx.quadraticCurveTo(x + 3 * s, y - 5.4 * s, x + 3 * s, y);
    ctx.closePath();
    ctx.fill();
    // Schädel mit Horn
    const kx = x + 5 * s, ky = y + 0.4 * s;
    ctx.fillStyle = '#efe7d4';
    ctx.beginPath();
    ctx.ellipse(kx, ky - 1.2 * s, 2 * s, 1.4 * s, -0.2, 0, Math.PI * 2);
    ctx.fill();
    propLine(ctx, s, 0.45);
    ctx.beginPath();
    ctx.moveTo(kx - 1 * s, ky - 2.2 * s);
    ctx.quadraticCurveTo(kx - 2.5 * s, ky - 4.5 * s, kx - 3.4 * s, ky - 4 * s);
    ctx.lineTo(kx - 0.2 * s, ky - 2.4 * s);
    ctx.closePath();
    ctx.fill();
    propLine(ctx, s, 0.4);
    ctx.fillStyle = '#1c1917';
    ctx.beginPath();
    ctx.arc(kx + 0.6 * s, ky - 1.4 * s, 0.45 * s, 0, Math.PI * 2);
    ctx.fill();
  },
};

// Details um eine Stadt herum (Mittelpunkt x/y, Halbachsen rx/ry des Rings, auf dem sie stehen)
function cityProps(ctx, city, x, y, s, col, rx, ry) {
  const list = PROP_ORDER.filter((b) => city.buildings?.includes(b));
  if (!list.length) return;
  // gleichmäßig auf dem Bogen vorne links bis rechts hinten verteilen (Reihenfolge fest)
  const step = Math.min(24, 140 / Math.max(1, list.length - 1));
  const a0 = 112;
  const items = list.map((b, k) => {
    const a = ((a0 - k * step) * Math.PI) / 180;
    return [b, x + Math.cos(a) * rx, y + Math.sin(a) * ry];
  });
  items.sort((p, q) => p[2] - q[2]);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0)';
  for (const [b, px, py] of items) PROPS[b](ctx, px, py, s, col);
  ctx.restore();
}

export function drawCity(ctx, city, x, y, H, col) {
  if (city.stars == null) city = { ...city, stars: city.level, level: CITY_LOOK[city.level] ?? city.level };
  const s = H / 40;
  const big = isFortress(city);
  const walled = !!city.buildings?.includes('wall');
  let perch = null; // Sitzplatz für den kleinen Drachen (Drachenhöhle)
  // Neutrale Siedlungen behalten das alte Dorfbild (Wunsch von Wolfgang), Spielerstädte zeigen die Stufen-Stadt
  const townLook = !big && !city.capital && city.owner >= 0;
  // Pflaster
  const g = townLook ? null : ctx.createRadialGradient(x - 6 * s, y, 2, x, y + 4 * s, 26 * s);
  if (g) {
    g.addColorStop(0, '#efe2c4');
    g.addColorStop(1, '#bfa77c');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y + 6 * s, (big ? 30 : 27) * s, (big ? 18 : 17) * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,65,35,0.5)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  if (walled) cityWall(ctx, x, y, s, col, 'back', big);
  const roof = col.main;
  if (big) {
    fortress(ctx, x, y, s, col, walled);
    perch = [x - 5 * s, y - 24 * s];
  } else if (city.capital) {
    // Burg: Bergfried mit Türmen
    tower(ctx, x - 15 * s, y + 10 * s, 5.5 * s, 22 * s, roof, s);
    const kw = 22 * s, kh = 24 * s, kx = x - 4 * s, ky = y + 12 * s;
    ctx.fillStyle = '#b8ab93';
    ctx.beginPath();
    ctx.moveTo(kx + kw / 2, ky);
    ctx.lineTo(kx + kw / 2 + 7 * s, ky - 4 * s);
    ctx.lineTo(kx + kw / 2 + 7 * s, ky - kh - 4 * s);
    ctx.lineTo(kx + kw / 2, ky - kh);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = stone(ctx, kx - kw / 2, kx + kw / 2);
    ctx.fillRect(kx - kw / 2, ky - kh, kw, kh);
    ctx.strokeStyle = 'rgba(60,40,20,0.6)';
    ctx.lineWidth = 0.9 * s;
    ctx.strokeRect(kx - kw / 2, ky - kh, kw, kh);
    merlons(ctx, kx - kw / 2, kx + kw / 2, ky - kh, s, 4);
    ctx.fillStyle = '#4a3420';
    ctx.beginPath();
    ctx.arc(kx, ky - 6 * s, 4 * s, Math.PI, 0);
    ctx.lineTo(kx + 4 * s, ky);
    ctx.lineTo(kx - 4 * s, ky);
    ctx.fill();
    if (city.level >= 3) banner(ctx, kx - 6 * s, ky - kh + 2 * s, 3.5 * s, 9 * s, col, s);
    if (city.level >= 4) banner(ctx, kx + 6 * s, ky - kh + 2 * s, 3.5 * s, 9 * s, col, s);
    flag(ctx, kx, ky - kh - 3 * s, 19 * s, col, s, city.level >= 4);
    perch = [kx + 6 * s, ky - kh - 3 * s];
    tower(ctx, x + 16 * s, y + 14 * s, 5 * s, 18 * s, roof, s);
    const dy = walled ? -3 * s : 0;
    if (city.level >= 3) house(ctx, x - 20 * s, y + 22 * s + dy, 9 * s, 7 * s, roof, s);
    if (city.level >= 4) house(ctx, x + 4 * s, y + 24 * s + dy, 9 * s, 7 * s, roof, s);
    if (city.level >= 5) house(ctx, x + 22 * s, y + 24 * s + dy, 8 * s, 6 * s, roof, s);
  } else if (townLook) {
    perch = townStage(ctx, x, y, s, city.level, col, walled);
  } else {
    const dy = walled ? -3 : 0;
    const layouts = {
      1: [[-7, 8, 12], [9, 14, 10]],
      2: [[-10, 4, 11], [10, 6, 11], [-1, 18, 12]],
      3: [[4, -2, 12], [16, 10, 10], [-6, 19, 11], [10, 22, 9]],
    }[Math.min(3, city.level)];
    if (city.level >= 4) {
      // Burgstadt / Metropole: Turm in der Mitte, Kirche, mehr Häuser
      chapel(ctx, x - 12 * s, y + 6 * s, roof, s);
      const th = city.level >= 5 ? 22 * s : 17 * s;
      const top = turret(ctx, x + 6 * s, y + 6 * s, 5 * s, th, col, s);
      perch = [x + 6 * s, y + 6 * s - th - 2 * s];
      flag(ctx, x + 6 * s, top, 8 * s, col, s, city.level >= 5);
      for (const [hx, hy, w] of [[18, 10, 10], [-8, 22 + dy, 11], [10, 24 + dy, 10], ...(city.level >= 5 ? [[-22, 18 + dy, 8], [24, 22 + dy, 8]] : [])]) {
        house(ctx, x + hx * s, y + hy * s, w * s, w * 0.75 * s, roof, s);
      }
    } else {
      if (city.level >= 3) { chapel(ctx, x - 12 * s, y + 3 * s, roof, s); perch = [x - 18 * s, y - 12 * s]; }
      for (const [hx, hy, w] of layouts) house(ctx, x + hx * s, y + (hy + (hy > 15 ? dy : 0)) * s, w * s, w * 0.75 * s, roof, s);
      if (city.level >= 2) flag(ctx, x + (city.level >= 3 ? 4 : -10) * s, y + (city.level >= 3 ? -9 : -4) * s, 9 * s, col, s);
    }
  }
  if (walled) cityWall(ctx, x, y, s, col, 'front', big);
  // Gebäude-Details am Rand (Stadtbild bleibt unverändert)
  const prx = walled ? 45 : 33 + Math.min(5, city.level);
  cityProps(ctx, city, x, y + 7 * s, s * 0.85, col, prx * s, prx * 0.62 * s);
}

// ------------------------------------------------------------------ Figuren

const SKIN_DEF = '#f1c59a';
// Hautfarbe je Volk (Drachenmenschen grün geschuppt, Hexer blass)
const SKINS = { dragonkin: ['#d9f99d', '#4d7c0f', '#a3c45a'], witches: ['#f3eefa', '#9c8bb5', '#d8cce8'] };
function skinOf() {
  return SKINS[FIGST.faction]?.[2] || SKIN_DEF;
}

function grad(ctx, x0, x1, light, dark) {
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, light);
  g.addColorStop(1, dark);
  return g;
}

function outline(ctx, w = 1) {
  ctx.strokeStyle = 'rgba(20,14,10,0.85)';
  ctx.lineWidth = w;
  ctx.stroke();
}

// Polierter Stahl: Glanzkante links oben, dunkel nach rechts
function steel(ctx, x0, x1, y0 = 0, y1 = 0) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  // Ab Entwicklungsstufe 4: geschwärzter Stahl
  const c = FIGST.stage >= 4 ? ['#b4b8c0', '#5b606b', '#2b2e35', '#0b0c10'] : STEEL_LOOK[FIGST.faction] || ['#f4f7fa', '#d5dbe2', '#8f99a4', '#4f5862'];
  g.addColorStop(0, c[0]);
  g.addColorStop(0.3, c[1]);
  g.addColorStop(0.65, c[2]);
  g.addColorStop(1, c[3]);
  return g;
}

// Aktuelle Entwicklung der gezeichneten Figur (Stufe 0–5 und gewählte Ausbauten) und Volk (faction)
let FIGST = { stage: 0, ups: new Set() };
// Metall je Volk: Wikinger dunkles Eisen, Hexer violetter Stahl, Drachenmenschen Bronze
const STEEL_LOOK = {
  vikings: ['#d6d3cf', '#a8a29e', '#6b6560', '#36312c'],
  witches: ['#e9dcf7', '#b9a3d6', '#6d5491', '#33244a'],
  dragonkin: ['#fde3b0', '#e0a556', '#a4652a', '#5a3312'],
};
// Volks-Zubehör am Kopf: Wikinger Hörner, Hexer spitzer Hut, Drachenmenschen Hörner und Stachelkamm
function factionHorns(ctx, x, y, big = 1) {
  const bone = grad(ctx, x - 9, x + 9, '#fff7e6', '#c9b48a');
  for (const sx of [-1, 1]) {
    ctx.fillStyle = bone;
    ctx.beginPath();
    ctx.moveTo(x + sx * 3.8, y - 3);
    ctx.quadraticCurveTo(x + sx * 9 * big, y - 4, x + sx * 8.5 * big, y - 10 * big);
    ctx.quadraticCurveTo(x + sx * 6.5, y - 5.5, x + sx * 3.4, y - 5.2);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.6);
  }
}
function witchHat(ctx, x, y) {
  ctx.fillStyle = grad(ctx, x - 7, x + 7, '#5b3b86', '#1e1030');
  ctx.beginPath();
  ctx.ellipse(x, y - 3.2, 7.2, 1.7, 0, 0, Math.PI * 2);
  ctx.fill();
  outline(ctx, 0.6);
  ctx.beginPath();
  ctx.moveTo(x - 4.2, y - 3.6);
  ctx.quadraticCurveTo(x - 1, y - 9, x + 3.5, y - 15.5);
  ctx.quadraticCurveTo(x + 2, y - 9, x + 4.2, y - 3.6);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.6);
  ctx.fillStyle = '#c084fc';
  ctx.fillRect(x - 4, y - 5.2, 8, 1.1);
}
function dragonCrest(ctx, x, y) {
  ctx.fillStyle = grad(ctx, x - 4, x + 4, '#fb923c', '#9a3412');
  for (let k = 0; k < 4; k++) {
    const px = x - 3 + k * 1.9, py = y - 6.6 + Math.abs(k - 1.5) * 0.9;
    ctx.beginPath();
    ctx.moveTo(px - 1, py + 1);
    ctx.lineTo(px + 0.2, py - 3.4);
    ctx.lineTo(px + 1.2, py + 1);
    ctx.closePath();
    ctx.fill();
  }
}
function factionHead(ctx, x, y, helmeted) {
  if (FIGST.own) return; // eigene Volksfiguren zeichnen ihren Kopfschmuck selbst
  const f = FIGST.faction;
  if (f === 'vikings') factionHorns(ctx, x, y, helmeted ? 1.05 : 0.9);
  else if (f === 'witches') witchHat(ctx, x, y + (helmeted ? -2 : 0));
  else if (f === 'dragonkin') { dragonCrest(ctx, x, y + (helmeted ? -1 : 0)); if (!helmeted) factionHorns(ctx, x, y + 1, 0.7); }
}
const hasUp = (id) => FIGST.ups.has(id);

// Haarschopf für Figuren ohne Helm
function hair(ctx, x, y, c = '#5a3a1e') {
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.arc(x, y - 0.8, 4.4, Math.PI * 1.05, Math.PI * 1.95);
  ctx.quadraticCurveTo(x + 2, y - 3.6, x - 4.1, y - 0.2);
  ctx.fill();
  ctx.strokeStyle = shade(c, 0.35);
  ctx.lineWidth = 0.35;
  ctx.beginPath();
  for (const k of [-2.6, -1, 0.6, 2.2]) {
    ctx.moveTo(x + k - 0.6, y - 4.6);
    ctx.quadraticCurveTo(x + k + 0.4, y - 3.6, x + k + 0.8, y - 2.6);
  }
  ctx.stroke();
}

// Goldene Stufen-Steine vorn am Sockel und goldene Aura bei voller Entwicklung
function stageMarks(ctx, r) {
  const n = FIGST.stage;
  if (!n) return;
  for (let k = 0; k < n; k++) {
    const x = (k - (n - 1) / 2) * 3.6, y = 9.6 + r * 0.02;
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = 'rgba(90,60,0,0.9)';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(x, y - 1.6);
    ctx.lineTo(x + 1.3, y);
    ctx.lineTo(x, y + 1.6);
    ctx.lineTo(x - 1.3, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}
function stageAura(ctx) {
  if (FIGST.stage < 5) return;
  const g = ctx.createRadialGradient(0, -16, 2, 0, -16, 32);
  g.addColorStop(0, 'rgba(253,230,138,0.55)');
  g.addColorStop(0.55, 'rgba(250,204,21,0.18)');
  g.addColorStop(1, 'rgba(250,204,21,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, -16, 30, 34, 0, 0, Math.PI * 2);
  ctx.fill();
}

function cloth(ctx, x0, x1, col) {
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, col.light);
  g.addColorStop(0.4, col.main);
  g.addColorStop(1, col.dark);
  return g;
}

function shine(ctx, x, y, rx, ry, a = 0.55) {
  ctx.fillStyle = `rgba(255,255,255,${a})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, -0.5, 0, Math.PI * 2);
  ctx.fill();
}

function pedestal(ctx, col, r = 15) {
  // Sockel in Spielerfarbe mit Goldrand
  const k = r / 15;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(2 * k, 13, 17 * k, 6 * k, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = col.dark;
  ctx.beginPath();
  ctx.ellipse(0, 10, r, 5.5 * k, 0, 0, Math.PI);
  ctx.lineTo(-r, 6);
  ctx.ellipse(0, 6, r, 5.5 * k, 0, Math.PI, 0, true);
  ctx.closePath();
  ctx.fill();
  const g = ctx.createLinearGradient(-r, 0, r, 0);
  g.addColorStop(0, col.light);
  g.addColorStop(0.45, col.main);
  g.addColorStop(1, col.dark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 6, r, 5.5 * k, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = RIM[FIGST.faction] || '#f2d27a';
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.ellipse(0, 6, r - 3, 5.5 * k - 1.2, 0, Math.PI * 1.05, Math.PI * 1.6);
  ctx.stroke();
  factionEmblem(ctx, -r * 0.7, 8.6 * Math.min(1, k + 0.1));
}
// Sockelrand und Zeichen je Volk (Königreich: Gold ohne Zeichen)
const RIM = { vikings: '#d6d3d1', witches: '#c084fc', dragonkin: '#fb923c' };
function factionEmblem(ctx, x, y) {
  const f = FIGST.faction;
  if (!RIM[f]) return;
  ctx.save();
  ctx.fillStyle = 'rgba(15,10,20,0.75)';
  ctx.beginPath();
  ctx.arc(x, y, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = RIM[f];
  ctx.fillStyle = RIM[f];
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.beginPath();
  if (f === 'vikings') { // Axt
    ctx.moveTo(x - 1.4, y + 1.8); ctx.lineTo(x + 1, y - 1.6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 0.3, y - 2); ctx.quadraticCurveTo(x + 2.4, y - 1.6, x + 1.8, y + 0.2); ctx.lineTo(x + 0.6, y - 0.8); ctx.fill();
  } else if (f === 'witches') { // Mondsichel
    ctx.arc(x, y, 2, Math.PI * 0.3, Math.PI * 1.7); ctx.arc(x + 0.9, y, 1.5, Math.PI * 1.6, Math.PI * 0.4, true); ctx.fill();
  } else { // Flamme
    ctx.moveTo(x, y - 2.2); ctx.quadraticCurveTo(x + 2, y, x, y + 2); ctx.quadraticCurveTo(x - 2, y, x, y - 2.2); ctx.fill();
  }
  ctx.restore();
}

// Beine mit Hose und Lederstiefeln
function legs(ctx, x, y, trouser = '#4a3a2e', spread = 2.6) {
  for (const sx of [-1, 1]) {
    const lx = x + sx * spread;
    ctx.fillStyle = grad(ctx, lx - 2, lx + 2, shade(trouser, 0.2), shade(trouser, -0.3));
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(lx - 1.9, y - 13, 3.8, 9, 1.4) : ctx.rect(lx - 1.9, y - 13, 3.8, 9);
    ctx.fill();
    outline(ctx, 0.6);
    // Stiefel mit Spitze nach vorne
    ctx.fillStyle = grad(ctx, lx - 2, lx + 3, '#7a5236', '#2e1d12');
    ctx.beginPath();
    ctx.moveTo(lx - 2.1, y - 5.5);
    ctx.lineTo(lx + 2.1, y - 5.5);
    ctx.lineTo(lx + 2.2, y - 1.6);
    ctx.quadraticCurveTo(lx + 4.4, y - 1.2, lx + 4.2, y + 0.4);
    ctx.lineTo(lx - 2.2, y + 0.4);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.6);
    ctx.strokeStyle = 'rgba(255,230,200,0.35)';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(lx - 1.4, y - 5);
    ctx.lineTo(lx - 1.4, y - 1);
    ctx.stroke();
  }
}

// Umhang in Spielerfarbe hinter dem Körper
function cape(ctx, x, y, col, len = 22, wide = 9) {
  ctx.fillStyle = cloth(ctx, x - wide, x + wide, { light: shade(col.main, 0.1), main: col.dark, dark: shade(col.dark, -0.35) });
  ctx.beginPath();
  ctx.moveTo(x - 5, y - 20);
  ctx.quadraticCurveTo(x - wide - 1, y - 8, x - wide, y - 20 + len);
  ctx.quadraticCurveTo(x - 2, y - 20 + len + 2, x + wide - 2, y - 20 + len - 1);
  ctx.quadraticCurveTo(x + wide - 1, y - 8, x + 5, y - 20);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.7);
  ctx.strokeStyle = 'rgba(0,0,0,0.2)';
  ctx.lineWidth = 0.6;
  for (const fx of [-3, 1.5]) {
    ctx.beginPath();
    ctx.moveTo(x + fx, y - 15);
    ctx.quadraticCurveTo(x + fx - 1.5, y - 6, x + fx - 1, y - 20 + len - 1);
    ctx.stroke();
  }
}

// Oberkörper: 'tunic' (Stoff), 'leather', 'mail' (Kettenhemd), 'plate' (Plattenpanzer); dazu Wappenrock
function torso(ctx, x, y, col, kind = 'tunic', shoulders = [-1, 1]) {
  const top = y - 22, waist = y - 11;
  const body = () => {
    ctx.beginPath();
    ctx.moveTo(x - 5.6, waist + 1);
    ctx.lineTo(x - 5.2, top + 3);
    ctx.quadraticCurveTo(x - 5, top, x - 2, top);
    ctx.lineTo(x + 2, top);
    ctx.quadraticCurveTo(x + 5, top, x + 5.2, top + 3);
    ctx.lineTo(x + 5.6, waist + 1);
    ctx.closePath();
  };
  if (kind === 'mail') {
    ctx.fillStyle = steel(ctx, x - 6, x + 6);
    body();
    ctx.fill();
    outline(ctx, 0.8);
    // Kettenringe
    ctx.save();
    body();
    ctx.clip();
    ctx.strokeStyle = 'rgba(40,46,54,0.5)';
    ctx.lineWidth = 0.25;
    for (let yy = top + 1, row = 0; yy < waist + 1.5; yy += 1.1, row++) {
      for (let xx = x - 6 + (row % 2 ? 0.6 : 0); xx < x + 6; xx += 1.2) {
        ctx.beginPath();
        ctx.arc(xx, yy, 0.55, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  } else if (kind === 'plate' || kind === 'darkplate') {
    ctx.fillStyle = kind === 'darkplate' ? grad(ctx, x - 6, x + 6, '#6a707a', '#0d0e11') : steel(ctx, x - 6, x + 6, top, waist);
    body();
    ctx.fill();
    outline(ctx, 0.8);
    ctx.strokeStyle = kind === 'darkplate' ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(x - 0.4, top + 1);
    ctx.lineTo(x - 0.4, waist);
    ctx.stroke();
    // Bauchreifen und Nieten
    ctx.strokeStyle = 'rgba(25,28,34,0.55)';
    ctx.lineWidth = 0.4;
    for (let k = 1; k <= 3; k++) {
      ctx.beginPath();
      ctx.moveTo(x - 5.4, waist + 1 - k * 1.7);
      ctx.quadraticCurveTo(x, waist + 2 - k * 1.7, x + 5.4, waist + 1 - k * 1.7);
      ctx.stroke();
    }
    ctx.fillStyle = '#e5e7eb';
    for (const [rx, ry] of [[-4.4, top + 2.4], [4.4, top + 2.4], [-4.6, waist - 1], [4.6, waist - 1]]) {
      ctx.beginPath();
      ctx.arc(x + rx, ry, 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
    shine(ctx, x - 2.6, top + 4, 1.4, 2.6, 0.6);
  } else {
    const c = kind === 'leather' ? { light: '#b98756', main: '#8a5a30', dark: '#4d3018' } : col;
    ctx.fillStyle = cloth(ctx, x - 6, x + 6, c);
    body();
    ctx.fill();
    outline(ctx, 0.8);
    if (kind === 'leather') {
      // Schnürung und Hemdkragen in Spielerfarbe
      ctx.fillStyle = col.main;
      ctx.beginPath();
      ctx.moveTo(x - 2, top);
      ctx.lineTo(x, top + 4);
      ctx.lineTo(x + 2, top);
      ctx.fill();
      ctx.strokeStyle = '#e8d2a8';
      ctx.lineWidth = 0.4;
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        ctx.moveTo(x - 1, top + 5 + k * 1.6);
        ctx.lineTo(x + 1, top + 5.8 + k * 1.6);
        ctx.stroke();
      }
    } else {
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(x - 2.5, top + 2);
      ctx.lineTo(x - 3, waist);
      ctx.moveTo(x + 2.5, top + 2);
      ctx.lineTo(x + 3, waist);
      ctx.stroke();
    }
  }
  if (kind === 'mail' || kind === 'plate') {
    // Wappenrock in Spielerfarbe mit Goldsaum
    ctx.fillStyle = cloth(ctx, x - 4, x + 4, col);
    ctx.beginPath();
    ctx.moveTo(x - 3.3, top + 5);
    ctx.lineTo(x + 3.3, top + 5);
    ctx.lineTo(x + 3.8, y - 5);
    ctx.lineTo(x, y - 3.8);
    ctx.lineTo(x - 3.8, y - 5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#e9c45a';
    ctx.lineWidth = 0.6;
    ctx.stroke();
    ctx.fillStyle = '#f2d06a';
    ctx.beginPath();
    ctx.moveTo(x, top + 7);
    ctx.lineTo(x + 1.5, top + 9);
    ctx.lineTo(x, top + 11);
    ctx.lineTo(x - 1.5, top + 9);
    ctx.closePath();
    ctx.fill();
  } else {
    // Rockschoß
    ctx.fillStyle = cloth(ctx, x - 6, x + 6, col);
    ctx.beginPath();
    ctx.moveTo(x - 5.6, waist);
    ctx.lineTo(x + 5.6, waist);
    ctx.lineTo(x + 6.2, y - 6);
    ctx.lineTo(x - 6.2, y - 6);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.6);
  }
  // Gürtel mit Schnalle
  ctx.fillStyle = '#3b2616';
  ctx.fillRect(x - 5.7, waist - 1, 11.4, 2);
  ctx.fillStyle = '#e9c45a';
  ctx.fillRect(x - 1, waist - 1.2, 2, 2.4);
  // Schulterstücke (shoulders: welche Seiten; beim Reiter nur die vordere, sonst ragt hinten ein Knubbel heraus)
  if (kind === 'plate' || kind === 'mail' || kind === 'darkplate') {
    for (const sx of shoulders) {
      ctx.fillStyle = kind === 'darkplate' ? grad(ctx, x + sx * 6 - 3, x + sx * 6 + 3, '#6a707a', '#0d0e11') : steel(ctx, x + sx * 6 - 3, x + sx * 6 + 3, top, top + 4);
      ctx.beginPath();
      ctx.ellipse(x + sx * 5.6, top + 2.2, 3, 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
      outline(ctx, 0.6);
    }
  }
}

// Arm von der Schulter zur Hand
function arm(ctx, x0, y0, x1, y1, sleeve, armored = false) {
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(20,14,10,0.85)';
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
  ctx.strokeStyle = armored ? '#b9c1ca' : sleeve;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  // Glanzlinie und Ellbogen (gerüstet: Kachel)
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(x0, y0 - 0.7);
  ctx.lineTo(x1, y1 - 0.7);
  ctx.stroke();
  if (armored) {
    ctx.fillStyle = steel(ctx, mx - 2, mx + 2, my - 2, my + 2);
    ctx.beginPath();
    ctx.arc(mx, my, 1.5, 0, Math.PI * 2);
    ctx.fill();
    outline(ctx, 0.4);
  }
  ctx.fillStyle = armored ? '#8f99a4' : skinOf();
  ctx.beginPath();
  ctx.arc(x1, y1, 1.6, 0, Math.PI * 2);
  ctx.fill();
  outline(ctx, 0.5);
}

// Kopf mit Gesicht; beard: Bartfarbe oder null
function face(ctx, x, y, beard = null) {
  const g = ctx.createRadialGradient(x - 1.5, y - 1.5, 0.5, x, y, 5);
  const sk = SKINS[FIGST.faction] || ['#ffe6cc', '#cf9466'];
  if (beard == null && FIGST.faction === 'vikings') beard = '#d6a24a'; // Wikinger: blonder Bart (false = ohne)
  g.addColorStop(0, sk[0]);
  g.addColorStop(1, sk[1]);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, 4.2, 0, Math.PI * 2);
  ctx.fill();
  outline(ctx, 0.7);
  // Ohr und Wange
  ctx.fillStyle = sk[1];
  ctx.beginPath();
  ctx.ellipse(x - 2.6, y + 0.2, 0.9, 1.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(220,90,80,0.22)';
  ctx.beginPath();
  ctx.arc(x + 2.6, y + 1.1, 1, 0, Math.PI * 2);
  ctx.fill();
  if (beard) {
    ctx.fillStyle = beard;
    ctx.beginPath();
    ctx.moveTo(x - 3.6, y + 0.5);
    ctx.quadraticCurveTo(x, y + 6.5, x + 3.6, y + 0.5);
    ctx.quadraticCurveTo(x, y + 2.5, x - 3.6, y + 0.5);
    ctx.fill();
    ctx.strokeStyle = shade(beard, -0.3);
    ctx.lineWidth = 0.3;
    ctx.beginPath();
    for (const bx of [-1.6, 0, 1.6]) {
      ctx.moveTo(x + bx, y + 2.6);
      ctx.lineTo(x + bx * 0.8, y + 4.6);
    }
    ctx.stroke();
  }
  // Augen mit Weiß, Pupille und Brauen
  const eye = FIGST.faction === 'dragonkin' ? '#facc15' : FIGST.faction === 'witches' ? '#a855f7' : '#2a1a10';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.ellipse(x + 0.5, y - 0.4, 0.75, 0.6, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 2.7, y - 0.4, 0.75, 0.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = eye;
  ctx.beginPath();
  ctx.arc(x + 0.7, y - 0.4, 0.45, 0, Math.PI * 2);
  ctx.arc(x + 2.9, y - 0.4, 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,35,20,0.75)';
  ctx.lineWidth = 0.45;
  ctx.beginPath();
  ctx.moveTo(x - 0.3, y - 1.5);
  ctx.lineTo(x + 1.3, y - 1.7);
  ctx.moveTo(x + 2, y - 1.7);
  ctx.lineTo(x + 3.5, y - 1.5);
  ctx.stroke();
  // Nase und Mund
  ctx.strokeStyle = 'rgba(120,60,30,0.55)';
  ctx.lineWidth = 0.45;
  ctx.beginPath();
  ctx.moveTo(x + 2, y - 0.2);
  ctx.quadraticCurveTo(x + 2.9, y + 0.8, x + 2.1, y + 1);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(60,30,15,0.6)';
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(x + 0.9, y + 2);
  ctx.quadraticCurveTo(x + 1.7, y + 2.4, x + 2.5, y + 1.9);
  ctx.stroke();
  factionHead(ctx, x, y, false);
}

function helmet(ctx, x, y, type, col) {
  helmetInner(ctx, x, y, type, col);
  factionHead(ctx, x, y, true);
}
function helmetInner(ctx, x, y, type, col) {
  if (type === 'kettle') {
    // Eisenhut mit breiter Krempe
    ctx.fillStyle = steel(ctx, x - 5, x + 5, y - 6, y);
    ctx.beginPath();
    ctx.arc(x, y - 1, 4.6, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.7);
    ctx.fillStyle = steel(ctx, x - 7, x + 7);
    ctx.beginPath();
    ctx.ellipse(x, y - 0.8, 7, 1.6, 0, 0, Math.PI * 2);
    ctx.fill();
    outline(ctx, 0.6);
    shine(ctx, x - 1.8, y - 3.6, 1, 1.6);
  } else if (type === 'nasal') {
    ctx.fillStyle = steel(ctx, x - 5, x + 5, y - 8, y);
    ctx.beginPath();
    ctx.moveTo(x - 4.8, y);
    ctx.quadraticCurveTo(x - 4.8, y - 6, x, y - 7.5);
    ctx.quadraticCurveTo(x + 4.8, y - 6, x + 4.8, y);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.7);
    ctx.fillStyle = '#9aa3ad';
    ctx.fillRect(x + 1.1, y - 0.5, 1.1, 4);
    ctx.fillStyle = '#e9c45a';
    ctx.fillRect(x - 4.8, y - 1, 9.6, 1.1);
    shine(ctx, x - 2, y - 4.5, 1, 1.8);
  } else if (type === 'great') {
    // Topfhelm mit Sehschlitz und Helmbusch
    ctx.fillStyle = col.main;
    ctx.beginPath();
    ctx.moveTo(x - 1, y - 6.5);
    ctx.quadraticCurveTo(x - 10, y - 15, x - 13, y - 6);
    ctx.quadraticCurveTo(x - 7, y - 10, x + 1, y - 6);
    ctx.fill();
    outline(ctx, 0.6);
    ctx.fillStyle = steel(ctx, x - 5.5, x + 5.5, y - 7, y + 5);
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(x - 5.2, y - 6.5, 10.4, 11.5, [3, 3, 1.5, 1.5]) : ctx.rect(x - 5.2, y - 6.5, 10.4, 11.5);
    ctx.fill();
    outline(ctx, 0.8);
    // Stirnband mit Nieten, Sehschlitz mit Glanz, Atemlöcher
    ctx.fillStyle = steel(ctx, x - 5, x + 5, y - 4, y - 2);
    ctx.fillRect(x - 5.2, y - 3.4, 10.4, 1.3);
    outline(ctx, 0.3);
    ctx.fillStyle = '#1b1d21';
    ctx.fillRect(x - 4.2, y - 1.6, 8.4, 1.3);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillRect(x - 4, y - 1.6, 8, 0.3);
    ctx.fillStyle = '#e9c45a';
    ctx.fillRect(x - 0.5, y - 6.3, 1, 11);
    ctx.fillStyle = '#f5d77a';
    for (const hx of [-4.4, -2.2, 2.2, 4.4]) {
      ctx.beginPath();
      ctx.arc(x + hx, y - 2.75, 0.32, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#1b1d21';
    for (const hy of [1.2, 2.5, 3.8]) for (const hx of [1.4, 2.7, 4]) ctx.fillRect(x + hx, y + hy, 0.55, 0.55);
    shine(ctx, x - 3, y - 3.8, 0.9, 2);
    shine(ctx, x - 3.6, y + 2, 0.5, 1.2, 0.35);
  } else if (type === 'hood') {
    ctx.fillStyle = cloth(ctx, x - 6, x + 6, col);
    ctx.beginPath();
    ctx.moveTo(x - 5.6, y + 3.5);
    ctx.quadraticCurveTo(x - 6.4, y - 7, x - 0.5, y - 7.4);
    ctx.quadraticCurveTo(x + 6, y - 6.8, x + 5.6, y + 3.5);
    ctx.quadraticCurveTo(x + 3.8, y - 2.4, x + 0.6, y - 2.8);
    ctx.quadraticCurveTo(x - 3, y - 2.4, x - 5.6, y + 3.5);
    ctx.fill();
    outline(ctx, 0.7);
  }
}

// Schwert mit Hohlkehle, Parierstange und Knauf
function sword(ctx, x0, y0, x1, y1) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy);
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const gx = x0 + ux * 3, gy = y0 + uy * 3;
  ctx.fillStyle = steel(ctx, gx + nx * 1.2, gx - nx * 1.2, gy + ny * 1.2, gy - ny * 1.2);
  ctx.beginPath();
  ctx.moveTo(gx + nx * 1.2, gy + ny * 1.2);
  ctx.lineTo(x1 + nx * 0.5 - ux * 1.5, y1 + ny * 0.5 - uy * 1.5);
  ctx.lineTo(x1, y1);
  ctx.lineTo(x1 - nx * 0.5 - ux * 1.5, y1 - ny * 0.5 - uy * 1.5);
  ctx.lineTo(gx - nx * 1.2, gy - ny * 1.2);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.6);
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(gx + ux * 1, gy + uy * 1);
  ctx.lineTo(x1 - ux * 4, y1 - uy * 4);
  ctx.stroke();
  // Griff, Parierstange, Knauf
  ctx.strokeStyle = '#4a2f1a';
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0 - ux * 1, y0 - uy * 1);
  ctx.lineTo(gx, gy);
  ctx.stroke();
  ctx.strokeStyle = '#d9ad3c';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(gx + nx * 3.2, gy + ny * 3.2);
  ctx.lineTo(gx - nx * 3.2, gy - ny * 3.2);
  ctx.stroke();
  ctx.fillStyle = '#e9c45a';
  ctx.beginPath();
  ctx.arc(x0 - ux * 1.6, y0 - uy * 1.6, 1.1, 0, Math.PI * 2);
  ctx.fill();
}

// Rundschild: Holz in Spielerfarbe geviertelt, Metallrand und Buckel
function roundShield(ctx, x, y, r, col) {
  ctx.fillStyle = cloth(ctx, x - r, x + r, col);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillRect(x - r, y - r, r, r);
  ctx.fillRect(x, y, r, r);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = steel(ctx, x - r, x + r);
  ctx.beginPath();
  ctx.arc(x, y, r - 0.6, 0, Math.PI * 2);
  ctx.stroke();
  outline(ctx, 0.5);
  ctx.fillStyle = steel(ctx, x - 2, x + 2, y - 2, y + 2);
  ctx.beginPath();
  ctx.arc(x, y, 2.2, 0, Math.PI * 2);
  ctx.fill();
  outline(ctx, 0.5);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x - 0.8, y - 0.8, 0.6, 0, Math.PI * 2);
  ctx.fill();
}

// Dreiecksschild mit goldenem Wappen
function kiteShield(ctx, x, y, w, h, col, sign = 'cross') {
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.lineTo(x + w / 2, y);
    ctx.lineTo(x + w / 2, y + h * 0.45);
    ctx.quadraticCurveTo(x + w / 2, y + h * 0.85, x, y + h);
    ctx.quadraticCurveTo(x - w / 2, y + h * 0.85, x - w / 2, y + h * 0.45);
    ctx.closePath();
  };
  ctx.fillStyle = cloth(ctx, x - w / 2, x + w / 2, col);
  path();
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = steel(ctx, x - w / 2, x + w / 2);
  ctx.stroke();
  ctx.lineWidth = 0.5;
  ctx.strokeStyle = 'rgba(20,14,10,0.85)';
  ctx.stroke();
  ctx.fillStyle = '#f2d06a';
  if (sign === 'cross') {
    ctx.fillRect(x - w * 0.09, y + h * 0.12, w * 0.18, h * 0.66);
    ctx.fillRect(x - w * 0.32, y + h * 0.3, w * 0.64, h * 0.14);
  } else {
    // Sparren
    ctx.beginPath();
    ctx.moveTo(x - w * 0.42, y + h * 0.55);
    ctx.lineTo(x, y + h * 0.22);
    ctx.lineTo(x + w * 0.42, y + h * 0.55);
    ctx.lineTo(x + w * 0.42, y + h * 0.7);
    ctx.lineTo(x, y + h * 0.38);
    ctx.lineTo(x - w * 0.42, y + h * 0.7);
    ctx.closePath();
    ctx.fill();
  }
  // Wappenkante, Nieten im Rand, Kratzer und Glanz
  ctx.strokeStyle = 'rgba(120,80,10,0.6)';
  ctx.lineWidth = 0.35;
  ctx.stroke();
  ctx.fillStyle = '#d6dbe2';
  for (const [rx, ry] of [[-0.42, 0.06], [0, 0.06], [0.42, 0.06], [0.44, 0.4], [-0.44, 0.4], [0.3, 0.72], [-0.3, 0.72]]) {
    ctx.beginPath();
    ctx.arc(x + w * rx, y + h * ry + 0.3, Math.max(0.3, w * 0.035), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 0.3;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.15, y + h * 0.2);
  ctx.lineTo(x + w * 0.3, y + h * 0.28);
  ctx.moveTo(x - w * 0.2, y + h * 0.6);
  ctx.lineTo(x - w * 0.05, y + h * 0.66);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.beginPath();
  ctx.moveTo(x - w / 2 + 1, y + 1);
  ctx.lineTo(x - w * 0.1, y + 1);
  ctx.lineTo(x - w / 2 + 1, y + h * 0.5);
  ctx.closePath();
  ctx.fill();
}

// Pferd seitlich, Kopf nach rechts. armored: Schabracke in Spielerfarbe und Rossstirn
function horse(ctx, coat, mane, col, armored) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const legC = shade(coat, -0.3);
  const leg = (x, y, back, farSide) => {
    const c = farSide ? shade(coat, -0.45) : legC;
    ctx.strokeStyle = 'rgba(20,14,10,0.8)';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (back ? -1.2 : 0.8), y + 6);
    ctx.lineTo(x + (back ? 0.2 : 0.4), y + 12.5);
    ctx.stroke();
    ctx.strokeStyle = c;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.fillStyle = '#2a2420';
    ctx.fillRect(x + (back ? -1.2 : -0.9), y + 12, 2.6, 1.8);
  };
  // hintere Beine (fern)
  leg(-9, -10, true, true);
  leg(8, -10, false, true);
  // Schweif
  ctx.strokeStyle = mane;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-14.5, -16);
  ctx.quadraticCurveTo(-21, -12, -18.5, -1);
  ctx.stroke();
  ctx.strokeStyle = shade(mane, 0.3);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-15, -15.5);
  ctx.quadraticCurveTo(-20, -11, -18, -3);
  ctx.stroke();
  // Rumpf
  const g = ctx.createLinearGradient(0, -22, 0, -6);
  g.addColorStop(0, shade(coat, 0.3));
  g.addColorStop(0.55, coat);
  g.addColorStop(1, shade(coat, -0.35));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-15, -15);
  ctx.quadraticCurveTo(-15, -21.5, -7, -21);
  ctx.quadraticCurveTo(2, -20, 9, -21);
  ctx.quadraticCurveTo(14, -20, 14, -14);
  ctx.quadraticCurveTo(13, -8, 8, -8);
  ctx.lineTo(-9, -8);
  ctx.quadraticCurveTo(-15, -9, -15, -15);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.9);
  // Hals und Kopf
  ctx.beginPath();
  ctx.moveTo(8, -19);
  ctx.quadraticCurveTo(11, -27, 15, -31);
  ctx.quadraticCurveTo(18, -33.5, 20.5, -31);
  ctx.lineTo(24.5, -24.5);
  ctx.quadraticCurveTo(25, -22, 22.5, -22);
  ctx.lineTo(19.5, -24);
  ctx.quadraticCurveTo(16, -18, 13.5, -12);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.9);
  // Ohr, Auge, Nüster
  ctx.fillStyle = shade(coat, -0.2);
  ctx.beginPath();
  ctx.moveTo(16, -31.5);
  ctx.lineTo(16.5, -35);
  ctx.lineTo(18, -32);
  ctx.fill();
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.arc(18.6, -28.4, 0.8, 0, Math.PI * 2);
  ctx.arc(23.3, -23.6, 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillRect(18.7, -28.8, 0.4, 0.4);
  // Mähne
  ctx.fillStyle = mane;
  ctx.beginPath();
  ctx.moveTo(15.5, -32);
  ctx.quadraticCurveTo(10, -28, 7.5, -19);
  ctx.lineTo(9.5, -19.5);
  ctx.quadraticCurveTo(12, -27, 16.5, -30.5);
  ctx.fill();
  // Zaumzeug
  ctx.strokeStyle = '#3b2616';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(17, -30);
  ctx.lineTo(22.5, -24.2);
  ctx.moveTo(21.5, -23.4);
  ctx.quadraticCurveTo(14, -22, 6, -20);
  ctx.stroke();
  // vordere Beine (nah)
  leg(-6, -9.5, true, false);
  leg(10.5, -9.5, false, false);
  if (armored) {
    // Schabracke mit Zackensaum und Goldlilien
    ctx.fillStyle = cloth(ctx, -15, 14, col);
    ctx.beginPath();
    ctx.moveTo(-15, -17);
    ctx.quadraticCurveTo(-12, -21.5, -4, -21);
    ctx.lineTo(12, -21);
    ctx.quadraticCurveTo(15.5, -18, 14, -12);
    ctx.lineTo(14, -4);
    for (let k = 0; k <= 7; k++) ctx.lineTo(14 - k * 4.1, k % 2 ? -1.5 : -4);
    ctx.lineTo(-15, -4);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.8);
    ctx.strokeStyle = '#e9c45a';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-15, -6);
    ctx.lineTo(14, -6);
    ctx.stroke();
    ctx.fillStyle = '#f2d06a';
    for (const [lx, ly] of [[-9, -14], [-1, -12], [7, -14]]) {
      ctx.beginPath();
      ctx.moveTo(lx, ly - 2.2);
      ctx.lineTo(lx + 1.2, ly);
      ctx.lineTo(lx, ly + 1.6);
      ctx.lineTo(lx - 1.2, ly);
      ctx.closePath();
      ctx.fill();
    }
    // Rossstirn aus Stahl
    ctx.fillStyle = steel(ctx, 16, 25, -32, -22);
    ctx.beginPath();
    ctx.moveTo(15.6, -31);
    ctx.lineTo(19.5, -32.5);
    ctx.lineTo(24.5, -25);
    ctx.lineTo(22, -23.5);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.5);
  } else {
    // Satteldecke und Sattel
    ctx.fillStyle = cloth(ctx, -8, 6, col);
    ctx.beginPath();
    ctx.moveTo(-8, -21);
    ctx.lineTo(6, -21);
    ctx.lineTo(5, -11.5);
    ctx.lineTo(-7, -11.5);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.7);
    ctx.strokeStyle = '#e9c45a';
    ctx.lineWidth = 0.6;
    ctx.strokeRect(-6.5, -19.5, 11, 6.5);
    ctx.fillStyle = grad(ctx, -6, 4, '#8a5a30', '#3e2614');
    ctx.beginPath();
    ctx.moveTo(-6, -21.5);
    ctx.quadraticCurveTo(-1, -19, 4, -21.5);
    ctx.lineTo(4, -23);
    ctx.quadraticCurveTo(-1, -21, -6, -23.5);
    ctx.closePath();
    ctx.fill();
  }
  shine(ctx, -4, -19.5, 5, 1.2, 0.25);
}

// Greif: Adlerkopf und Schwingen, Löwenleib (Reittier des Greifenreiters)
// Flügelumriss als eine Fläche: Vorderkante glatt, Hinterkante aus Federspitzen (spitz-runde Enden statt Halbkreise).
// lead: Punkte der Vorderkante von der Wurzel bis zur Flügelspitze; trail: Punkte der Hinterkante von der Spitze zurück zur Wurzel.
function wingSilhouette(ctx, lead, trail, tipLen = 3.2, round = false) {
  ctx.beginPath();
  ctx.moveTo(lead[0][0], lead[0][1]);
  for (let i = 1; i < lead.length; i++) {
    const [px, py] = lead[i - 1], [x, y] = lead[i];
    ctx.quadraticCurveTo((px + x) / 2 + (y - py) * 0.12, (py + y) / 2 - (x - px) * 0.12, x, y);
  }
  // Hinterkante: zwischen zwei Punkten eine Federspitze, nach außen und leicht nach hinten gezogen
  for (let i = 1; i < trail.length; i++) {
    const [px, py] = trail[i - 1], [x, y] = trail[i];
    const dx = x - px, dy = y - py, L = Math.hypot(dx, dy) || 1;
    const nx = dy / L, ny = -dx / L;
    if (round) {
      // runde Federenden (Schwan): fast halbkreisförmiger Bogen
      // Bogen nach außen, die Spitzen zwischen den Bögen zeigen in den Umriss hinein (wie beim Adlerflügel)
      ctx.bezierCurveTo(px + dx * 0.05 - nx * tipLen * 1.3, py + dy * 0.05 - ny * tipLen * 1.3, px + dx * 0.85 - nx * tipLen * 1.3, py + dy * 0.85 - ny * tipLen * 1.3, x, y);
      continue;
    }
    // runder Federbauch, Spitze zum Körper hin (Federn hängen nach hinten unten), kurzer steiler Rücksprung
    const tx = px + dx * 0.9 + nx * tipLen, ty = py + dy * 0.9 + ny * tipLen;
    ctx.quadraticCurveTo(px + dx * 0.35 + nx * tipLen * 1.25, py + dy * 0.35 + ny * tipLen * 1.25, tx, ty);
    ctx.quadraticCurveTo(px + dx * 0.98 + nx * tipLen * 0.4, py + dy * 0.98 + ny * tipLen * 0.4, x, y);
  }
  ctx.closePath();
}
// Gefiederter Flügel, nach oben hinten aufgestellt (Wurzel bei 0,0). Von hinten nach vorn: Handschwingen, Armschwingen,
// zwei Reihen Deckfedern, Flügelbug. eagle: gespreizte „Finger“ an den Handschwingen (Adler), sonst geschlossen und breit (Schwan).
// pal: { prim, sec, cov, edge, tip }
function featherWing(ctx, ox, oy, sc, pal, eagle, dark = 0) {
  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(sc, sc);
  ctx.lineJoin = 'round';
  const W = [-11, -27];
  const feather = (x, y, ang, len, w, c, tipC = null) => {
    const ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux;
    const tx = x + ux * len, ty = y + uy * len;
    ctx.fillStyle = grad(ctx, x, tx, shade(c, 0.18 + dark), shade(c, -0.2 + dark));
    ctx.beginPath();
    ctx.moveTo(x + nx * w * 0.45, y + ny * w * 0.45);
    ctx.quadraticCurveTo(x + ux * len * 0.55 + nx * w, y + uy * len * 0.55 + ny * w, tx, ty);
    ctx.quadraticCurveTo(x + ux * len * 0.55 - nx * w * 0.8, y + uy * len * 0.55 - ny * w * 0.8, x - nx * w * 0.45, y - ny * w * 0.45);
    ctx.closePath();
    ctx.fill();
    // weiche Kontur in dunklerem Federton statt Schwarz, damit viele Federn nicht zu einer dunklen Fläche werden
    ctx.strokeStyle = shade(c, -0.6 + dark);
    ctx.lineWidth = 0.32;
    ctx.stroke();
    if (tipC) {
      // dunkle bzw. helle Federspitze
      ctx.save();
      ctx.clip();
      ctx.fillStyle = shade(tipC, dark);
      ctx.beginPath();
      ctx.arc(tx, ty, len * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Federkiel
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 0.3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + ux * len * 0.85, y + uy * len * 0.85);
    ctx.stroke();
  };
  const along = (t) => [W[0] * t, W[1] * t];
  // Handschwingen: vom Handgelenk fächerförmig nach hinten oben
  const nP = eagle ? 6 : 7;
  for (let k = nP - 1; k >= 0; k--) {
    const a = -1.95 - k * (eagle ? 0.19 : 0.14), len = eagle ? 15 - k * 0.7 : 14.5 - k * 0.5;
    const bx = W[0] - 1 - k * 0.6, by = W[1] - 1.6 + k * 1.2;
    feather(bx, by, a, len, eagle ? 2.6 : 3.6, pal.prim, pal.tip);
  }
  // Armschwingen: vom Arm nach hinten
  for (let k = 7; k >= 0; k--) {
    const t = 0.14 + k * 0.11, [x, y] = along(t);
    feather(x, y, 2.95 - t * 0.35, 12 + t * 3, eagle ? 3 : 3.6, pal.sec, pal.tip);
  }
  // Deckfedern in zwei Reihen
  for (let k = 6; k >= 0; k--) {
    const t = 0.1 + k * 0.13, [x, y] = along(t);
    feather(x, y, 2.85 - t * 0.3, 8, 3, pal.cov);
  }
  for (let k = 7; k >= 0; k--) {
    const t = 0.08 + k * 0.12, [x, y] = along(t);
    feather(x + 0.4, y + 0.2, 2.75 - t * 0.3, 4.6, 2.4, pal.edge || pal.cov);
  }
  // Flügelbug (Vorderkante) als weicher Wulst
  ctx.strokeStyle = shade(pal.edge || pal.cov, -0.6);
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0.4, -0.6);
  ctx.quadraticCurveTo(-2.4, -18, W[0] - 1, W[1] - 1.6);
  ctx.stroke();
  ctx.strokeStyle = shade(pal.edge || pal.cov, 0.1 + dark);
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.restore();
}
function griffinMount(ctx, col, st) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const fur = st >= 4 ? '#6e6052' : '#c99a55';
  const feather = st >= 4 ? '#2e2c33' : '#8a5a2e', featherL = st >= 4 ? '#6a6874' : '#e2b86c';
  // Flügel: Umriss wie bisher (eine Fläche), die Rundungen der Hinterkante als Federspitzen; Struktur folgt später
  const wing = (ox, oy, sc, dark) => {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(sc, sc);
    const g = ctx.createLinearGradient(0, 0, -18, -40);
    g.addColorStop(0, shade(feather, dark));
    g.addColorStop(1, shade(featherL, dark));
    ctx.fillStyle = g;
    wingSilhouette(ctx,
      [[0, 0], [-4, -22], [-14, -40], [-21, -44.5]],
      [[-21, -44.5], [-24.6, -38], [-26, -31], [-26.4, -24.5], [-25.4, -18], [-23.4, -12], [-20, -7], [-15.4, -3.4], [-9.6, -0.6], [0, 0]],
      3.4);
    ctx.fill();
    // breite Federn innerhalb des Umrisses: je Federspitze ein Feld von der Hinterkante zur Vorderkante,
    // abwechselnd leicht schattiert, mit Trennlinie, hellem Kiel und einer Reihe Deckfedern an der Vorderkante
    ctx.save();
    ctx.clip();
    const T = [[-21, -44.5], [-24.6, -38], [-26, -31], [-26.4, -24.5], [-25.4, -18], [-23.4, -12], [-20, -7], [-15.4, -3.4], [-9.6, -0.6], [0, 0]];
    const LE = [[-21, -44.5], [-17.6, -42.6], [-14, -40], [-11, -35], [-8.4, -30], [-6.4, -24.6], [-4.4, -19], [-3, -13], [-1.6, -6.6], [0, 0]];
    const n = T.length - 1;
    const tipOf = (i) => {
      const [px, py] = T[i], [x, y] = T[i + 1], dx = x - px, dy = y - py, L = Math.hypot(dx, dy) || 1;
      return [px + dx * 0.9 + (dy / L) * 3.4, py + dy * 0.9 + (-dx / L) * 3.4];
    };
    for (let i = 0; i < n; i++) {
      // Federfeld
      ctx.fillStyle = i % 2 ? 'rgba(40,20,5,0.12)' : 'rgba(255,245,220,0.10)';
      ctx.beginPath();
      ctx.moveTo(T[i][0], T[i][1]);
      const tp = tipOf(i);
      ctx.lineTo(tp[0], tp[1]);
      ctx.lineTo(T[i + 1][0], T[i + 1][1]);
      ctx.lineTo(LE[i + 1][0], LE[i + 1][1]);
      ctx.lineTo(LE[i][0], LE[i][1]);
      ctx.closePath();
      ctx.fill();
      // Trennlinie zur nächsten Feder (leicht gebogen)
      ctx.strokeStyle = shade(feather, -0.55 + dark);
      ctx.lineWidth = 0.55;
      ctx.beginPath();
      ctx.moveTo(T[i + 1][0], T[i + 1][1]);
      ctx.quadraticCurveTo((T[i + 1][0] + LE[i + 1][0]) / 2 - 1, (T[i + 1][1] + LE[i + 1][1]) / 2 + 1, LE[i + 1][0], LE[i + 1][1]);
      ctx.stroke();
      // heller Kiel von der Spitze zur Vorderkante
      const mx = (LE[i][0] + LE[i + 1][0]) / 2, my = (LE[i][1] + LE[i + 1][1]) / 2;
      ctx.strokeStyle = 'rgba(255,240,205,0.45)';
      ctx.lineWidth = 0.4;
      ctx.beginPath();
      ctx.moveTo(tp[0] + (mx - tp[0]) * 0.08, tp[1] + (my - tp[1]) * 0.08);
      ctx.lineTo(mx + (tp[0] - mx) * 0.3, my + (tp[1] - my) * 0.3);
      ctx.stroke();
    }
    // Deckfedern: schuppige Reihe parallel zur Vorderkante, etwas heller
    const cov = LE.map(([x, y], i) => [x + (T[i][0] - x) * 0.32, y + (T[i][1] - y) * 0.32]);
    ctx.fillStyle = 'rgba(255,240,210,0.16)';
    ctx.beginPath();
    ctx.moveTo(LE[0][0], LE[0][1]);
    for (const [x, y] of LE.slice(1)) ctx.lineTo(x, y);
    for (let i = n; i > 0; i--) {
      const [x0, y0] = cov[i], [x1, y1] = cov[i - 1];
      ctx.quadraticCurveTo((x0 + x1) / 2 - 1.6, (y0 + y1) / 2 + 0.8, x1, y1);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = shade(feather, -0.45 + dark);
    ctx.lineWidth = 0.45;
    ctx.beginPath();
    ctx.moveTo(cov[n][0], cov[n][1]);
    for (let i = n; i > 0; i--) {
      const [x0, y0] = cov[i], [x1, y1] = cov[i - 1];
      ctx.quadraticCurveTo((x0 + x1) / 2 - 1.6, (y0 + y1) / 2 + 0.8, x1, y1);
    }
    ctx.stroke();
    ctx.restore();
    wingSilhouette(ctx,
      [[0, 0], [-4, -22], [-14, -40], [-21, -44.5]],
      T, 3.4);
    outline(ctx, 0.8);
    ctx.restore();
  };
  // ferner Flügel
  wing(7, -19, 0.92, -0.35);
  const leg = (x, y, talon, farSide) => {
    const c = talon ? (farSide ? '#a8822a' : '#e0b040') : shade(fur, farSide ? -0.45 : -0.25);
    ctx.strokeStyle = 'rgba(20,14,10,0.8)';
    ctx.lineWidth = talon ? 3 : 4.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (talon ? 1 : -1.4), y + 6);
    ctx.lineTo(x + 0.4, y + 12);
    ctx.stroke();
    ctx.strokeStyle = c;
    ctx.lineWidth = talon ? 2 : 3.2;
    ctx.stroke();
    if (talon) {
      // Krallen
      ctx.strokeStyle = '#1d1712';
      ctx.lineWidth = 0.8;
      for (const d of [-1.6, 0, 1.6]) {
        ctx.beginPath();
        ctx.moveTo(x + 0.4, y + 12);
        ctx.quadraticCurveTo(x + 0.4 + d * 1.4, y + 13, x + 0.4 + d * 1.8, y + 14.2);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = shade(fur, -0.3);
      ctx.beginPath();
      ctx.ellipse(x + 0.6, y + 12.6, 2.2, 1.3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  leg(-9, -10, false, true);
  leg(8, -10, true, true);
  // Löwenschweif mit Quaste
  ctx.strokeStyle = shade(fur, -0.2);
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-14.5, -15);
  ctx.quadraticCurveTo(-22, -14, -21, -4);
  ctx.stroke();
  ctx.fillStyle = st >= 4 ? '#18161b' : '#5a3a1e';
  ctx.beginPath();
  ctx.ellipse(-21, -3, 2.2, 3.2, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Rumpf
  const g = ctx.createLinearGradient(0, -22, 0, -6);
  g.addColorStop(0, shade(fur, 0.3));
  g.addColorStop(0.55, fur);
  g.addColorStop(1, shade(fur, -0.35));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-15, -15);
  ctx.quadraticCurveTo(-15, -21.5, -7, -21);
  ctx.quadraticCurveTo(2, -20, 9, -21.5);
  ctx.quadraticCurveTo(14.5, -20, 14, -13);
  ctx.quadraticCurveTo(13, -8, 8, -8);
  ctx.lineTo(-9, -8);
  ctx.quadraticCurveTo(-15, -9, -15, -15);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.9);
  // Gefiederter Hals und Adlerkopf
  ctx.fillStyle = grad(ctx, 8, 22, st >= 4 ? '#9a98a2' : '#fbf6ea', st >= 4 ? '#4a4852' : '#d8ccb0');
  ctx.beginPath();
  ctx.moveTo(7, -20);
  ctx.quadraticCurveTo(10, -29, 14, -33);
  ctx.quadraticCurveTo(18, -36.5, 21, -33);
  ctx.quadraticCurveTo(22, -30, 19.5, -27.5);
  ctx.quadraticCurveTo(16, -20, 14, -12);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.9);
  // Federschopf
  ctx.beginPath();
  ctx.moveTo(14.5, -33);
  ctx.lineTo(10, -36);
  ctx.lineTo(13.5, -31);
  ctx.lineTo(9.5, -32);
  ctx.lineTo(13, -29);
  ctx.fill();
  // Hakenschnabel
  ctx.fillStyle = grad(ctx, 19, 26, '#ffd34d', '#c47a10');
  ctx.beginPath();
  ctx.moveTo(19.5, -34);
  ctx.quadraticCurveTo(25, -34, 26, -29);
  ctx.quadraticCurveTo(25.5, -27, 24, -27.5);
  ctx.quadraticCurveTo(23.5, -30, 20.5, -29.5);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.6);
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.arc(17.8, -32.2, 0.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillRect(17.9, -32.6, 0.4, 0.4);
  // Zaumzeug
  ctx.strokeStyle = '#3b2616';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(19.5, -30);
  ctx.quadraticCurveTo(12, -24, 6, -20);
  ctx.stroke();
  leg(-6, -9.5, false, false);
  leg(10.5, -9.5, true, false);
  // Sattel (ab Stufe 2 mit Schabracke in Spielerfarbe)
  ctx.fillStyle = cloth(ctx, -8, 6, col);
  ctx.beginPath();
  ctx.moveTo(-8, -21);
  ctx.lineTo(6, -21);
  ctx.lineTo(5, st >= 2 ? -8 : -12);
  ctx.lineTo(-7, st >= 2 ? -8 : -12);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.7);
  ctx.strokeStyle = '#e9c45a';
  ctx.lineWidth = 0.6;
  ctx.strokeRect(-6.5, -19.5, 11, st >= 2 ? 10 : 6.5);
  shine(ctx, -4, -19.5, 5, 1.2, 0.25);
  // naher Flügel, hinter dem Reiter erhoben
  wing(1, -20, 1, 0);
}

// Türme: Stufe 1 Holzwachturm, 2 steinerner Wehrturm, 3 großer Bergfried mit Kegeldach
function drawTowerFigure(ctx, col, level) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(3, 9, 19, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  if (level === 1) {
    // Steinsockel
    ctx.fillStyle = stone(ctx, -12, 12, 0.1);
    ctx.beginPath();
    ctx.ellipse(0, 6, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    outline(ctx, 0.7);
    const log = (x0, y0, x1, y1, w) => {
      ctx.strokeStyle = 'rgba(20,14,10,0.85)';
      ctx.lineWidth = w + 1;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
      ctx.strokeStyle = grad(ctx, Math.min(x0, x1) - 1, Math.max(x0, x1) + 1, '#b07a44', '#5e3b1c');
      ctx.lineWidth = w;
      ctx.stroke();
    };
    // Beine und Streben
    log(-6, 5, -5, -26, 2.2);
    log(6, 5, 5, -26, 2.2);
    log(-10, 6, -8, -26, 2.6);
    log(10, 6, 8, -26, 2.6);
    log(-9, 2, 8, -10, 1.3);
    log(9, 2, -8, -10, 1.3);
    log(-8, -12, 8, -24, 1.3);
    log(8, -12, -8, -24, 1.3);
    // Leiter
    ctx.strokeStyle = '#7a5230';
    ctx.lineWidth = 0.8;
    for (const lx of [-2.2, 2.2]) {
      ctx.beginPath();
      ctx.moveTo(lx, 6);
      ctx.lineTo(lx * 0.8, -26);
      ctx.stroke();
    }
    for (let y = 3; y > -25; y -= 3.5) {
      ctx.beginPath();
      ctx.moveTo(-2, y);
      ctx.lineTo(2, y);
      ctx.stroke();
    }
    // Plattform mit Brüstung aus Brettern
    ctx.fillStyle = grad(ctx, -13, 13, '#c8935a', '#6b4423');
    ctx.fillRect(-13, -34, 26, 9);
    ctx.strokeStyle = 'rgba(60,35,15,0.6)';
    ctx.lineWidth = 0.6;
    for (let x = -10; x < 13; x += 3.2) {
      ctx.beginPath();
      ctx.moveTo(x, -34);
      ctx.lineTo(x, -25);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(20,14,10,0.85)';
    ctx.lineWidth = 0.9;
    ctx.strokeRect(-13, -34, 26, 9);
    ctx.fillStyle = '#5e3b1c';
    ctx.fillRect(-14, -26, 28, 2);
    // Wappenbanner an der Brüstung
    banner(ctx, 0, -33, 6, 9, col, 1);
    // Pfosten und Schindeldach
    log(-11, -34, -11, -42, 1.4);
    log(11, -34, 11, -42, 1.4);
    ctx.fillStyle = grad(ctx, -15, 15, shade(col.main, 0.15), shade(col.dark, -0.2));
    ctx.beginPath();
    ctx.moveTo(-16, -41);
    ctx.lineTo(0, -51);
    ctx.lineTo(16, -41);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.9);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 0.6;
    for (let k = 1; k < 4; k++) {
      ctx.beginPath();
      ctx.moveTo(-16 + k * 4, -41 - k * 2.5);
      ctx.lineTo(16 - k * 4, -41 - k * 2.5);
      ctx.stroke();
    }
    flag(ctx, 0, -51, 9, col, 1);
  } else if (level === 2) {
    // Steinerner Rundturm mit Holzerker und Zinnen
    const r = 10, base = 7, top = -36;
    ctx.fillStyle = stone(ctx, -r, r);
    ctx.beginPath();
    ctx.moveTo(-r - 1.5, base);
    ctx.lineTo(-r, top);
    ctx.lineTo(r, top);
    ctx.lineTo(r + 1.5, base);
    ctx.ellipse(0, base, r + 1.5, 3.5, 0, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 1);
    ctx.strokeStyle = 'rgba(90,75,55,0.35)';
    ctx.lineWidth = 0.6;
    for (let y = base - 4, row = 0; y > top + 2; y -= 4, row++) {
      ctx.beginPath();
      ctx.moveTo(-r, y);
      ctx.lineTo(r, y);
      ctx.stroke();
      for (let x = -r + (row % 2 ? 2 : 5); x < r; x += 6) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 4);
        ctx.stroke();
      }
    }
    shine(ctx, -6, -12, 1.5, 9, 0.25);
    // Tor und Schießscharten
    ctx.fillStyle = '#3a2416';
    ctx.beginPath();
    ctx.arc(0, base - 5, 3.5, Math.PI, 0);
    ctx.lineTo(3.5, base);
    ctx.lineTo(-3.5, base);
    ctx.fill();
    ctx.strokeStyle = '#d9ad3c';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(-3.5, base - 3);
    ctx.lineTo(3.5, base - 3);
    ctx.stroke();
    ctx.fillStyle = '#1e1610';
    for (const [x, y] of [[-4, -14], [4, -14], [0, -24]]) ctx.fillRect(x - 0.7, y, 1.4, 4.5);
    // Kragen und Zinnen
    ctx.fillStyle = stone(ctx, -r - 2.5, r + 2.5);
    ctx.fillRect(-r - 2.5, top - 3, (r + 2.5) * 2, 4);
    outline(ctx, 0.6);
    ctx.strokeRect(-r - 2.5, top - 3, (r + 2.5) * 2, 4);
    merlons(ctx, -r - 2.5, r + 2.5, top - 3, 1, 5);
    // Wappenband
    ctx.fillStyle = cloth(ctx, -r, r, col);
    ctx.fillRect(-r, top + 2, r * 2, 3);
    ctx.fillStyle = '#e9c45a';
    ctx.fillRect(-r, top + 5, r * 2, 0.7);
    banner(ctx, 6, top + 6, 5, 10, col, 1);
    flag(ctx, -4, top - 6, 12, col, 1);
  } else {
    // Großer Wehrturm: Stufensockel, Pechnasen, Ecktürmchen, Kegeldach
    const r = 12, base = 7, top = -36;
    ctx.fillStyle = stone(ctx, -r - 4, r + 4, 0.08);
    ctx.beginPath();
    ctx.moveTo(-r - 4, base);
    ctx.lineTo(-r - 2, base - 8);
    ctx.lineTo(r + 2, base - 8);
    ctx.lineTo(r + 4, base);
    ctx.ellipse(0, base, r + 4, 4, 0, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.9);
    ctx.fillStyle = stone(ctx, -r, r);
    ctx.fillRect(-r, top, r * 2, base - 8 - top);
    outline(ctx, 1);
    ctx.strokeRect(-r, top, r * 2, base - 8 - top);
    ctx.strokeStyle = 'rgba(90,75,55,0.33)';
    ctx.lineWidth = 0.6;
    for (let y = base - 12, row = 0; y > top + 2; y -= 4, row++) {
      ctx.beginPath();
      ctx.moveTo(-r, y);
      ctx.lineTo(r, y);
      ctx.stroke();
      for (let x = -r + (row % 2 ? 2 : 5); x < r; x += 6) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 4);
        ctx.stroke();
      }
    }
    shine(ctx, -7, -16, 1.6, 11, 0.25);
    // Tor mit Fallgitter, Fenster mit Licht
    ctx.fillStyle = '#2b2118';
    ctx.beginPath();
    ctx.arc(0, base - 13, 4, Math.PI, 0);
    ctx.lineTo(4, base - 8);
    ctx.lineTo(-4, base - 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(180,160,120,0.7)';
    ctx.lineWidth = 0.5;
    for (let k = -2; k <= 2; k++) {
      ctx.beginPath();
      ctx.moveTo(k * 1.5, base - 16);
      ctx.lineTo(k * 1.5, base - 8);
      ctx.stroke();
    }
    for (const [x, y] of [[-5, -24], [5, -24], [0, -33]]) {
      ctx.fillStyle = '#2b2118';
      ctx.beginPath();
      ctx.arc(x, y, 1.6, Math.PI, 0);
      ctx.lineTo(x + 1.6, y + 3.5);
      ctx.lineTo(x - 1.6, y + 3.5);
      ctx.fill();
      ctx.fillStyle = '#ffcf5a';
      ctx.fillRect(x - 0.6, y + 0.5, 1.2, 2.5);
    }
    // Wappenbanner
    banner(ctx, -7, top + 6, 4.5, 13, col, 1);
    banner(ctx, 7, top + 6, 4.5, 13, col, 1);
    // Pechnasen-Kranz
    ctx.fillStyle = stone(ctx, -r - 3, r + 3);
    ctx.fillRect(-r - 3, top - 5, (r + 3) * 2, 5);
    outline(ctx, 0.6);
    ctx.strokeRect(-r - 3, top - 5, (r + 3) * 2, 5);
    ctx.fillStyle = '#4a3c2c';
    for (let x = -r - 1; x < r + 2; x += 3.4) {
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x + 2, top);
      ctx.lineTo(x + 1, top + 2.2);
      ctx.closePath();
      ctx.fill();
    }
    merlons(ctx, -r - 3, r + 3, top - 5, 1, 6);
    // Ecktürmchen und Kegeldach
    for (const ex of [-r - 1, r + 1]) turret(ctx, ex, top - 4, 3, 8, col, 1);
    const rg = ctx.createLinearGradient(-r, 0, r, 0);
    rg.addColorStop(0, shade(col.main, 0.3));
    rg.addColorStop(0.5, col.main);
    rg.addColorStop(1, shade(col.main, -0.4));
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(-r + 1, top - 8);
    ctx.lineTo(0, top - 26);
    ctx.lineTo(r - 1, top - 8);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.9);
    ctx.strokeStyle = 'rgba(0,0,0,0.2)';
    ctx.lineWidth = 0.6;
    for (let k = 1; k < 5; k++) {
      ctx.beginPath();
      ctx.moveTo(0, top - 26);
      ctx.lineTo(-r + 1 + k * (2 * r - 2) / 5, top - 8);
      ctx.stroke();
    }
    flag(ctx, 0, top - 25, 8, col, 1, true);
  }
  ctx.restore();
}

// Bauart des Turms: Kanone, Balliste, Eisenbeschläge (Bollwerk) oder Feuerbecken
function drawTowerKind(ctx, kind, level) {
  const r = level >= 3 ? 12 : 10;
  ctx.save();
  ctx.lineJoin = 'round';
  if (kind === 'cannon') {
    // Kanonenrohr ragt aus der Schießscharte nach rechts, Kugeln am Fuß
    ctx.save();
    ctx.translate(r - 2, -24);
    ctx.rotate(-0.18);
    ctx.fillStyle = grad(ctx, 0, 0, '#5b6068', '#1d2024');
    const g = ctx.createLinearGradient(0, -3.2, 0, 3.2);
    g.addColorStop(0, '#8a9099');
    g.addColorStop(0.5, '#3c4148');
    g.addColorStop(1, '#16181b');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(-3, -3.2, 15, 6.4, 2);
    ctx.fill();
    outline(ctx, 0.8);
    ctx.fillStyle = '#2a2d31';
    ctx.beginPath();
    ctx.roundRect(10.5, -4, 3.5, 8, 1.2);
    ctx.fill();
    outline(ctx, 0.6);
    ctx.fillStyle = '#0b0c0d';
    ctx.beginPath();
    ctx.ellipse(14, 0, 0.9, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    for (const [x, y] of [[-r - 5, 6], [-r - 1.5, 6.5], [-r - 3.3, 3.6]]) {
      const b = ctx.createRadialGradient(x - 0.8, y - 0.8, 0.3, x, y, 2.2);
      b.addColorStop(0, '#9aa0a8');
      b.addColorStop(1, '#202326');
      ctx.fillStyle = b;
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'ballista') {
    // Große Armbrust auf der Plattform
    ctx.save();
    ctx.translate(0, -40);
    ctx.strokeStyle = '#3b2412';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-9, -3);
    ctx.quadraticCurveTo(0, 5, 9, -3);
    ctx.stroke();
    ctx.strokeStyle = '#a0703c';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.strokeStyle = '#efe6d2';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(-9, -3);
    ctx.lineTo(0, 4);
    ctx.lineTo(9, -3);
    ctx.stroke();
    ctx.fillStyle = grad(ctx, -1.5, 1.5, '#b07a44', '#5e3b1c');
    ctx.fillRect(-1.4, -6, 2.8, 12);
    ctx.strokeStyle = 'rgba(20,14,10,0.85)';
    ctx.lineWidth = 0.6;
    ctx.strokeRect(-1.4, -6, 2.8, 12);
    ctx.fillStyle = '#c9ced6';
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(1.8, -6.5);
    ctx.lineTo(-1.8, -6.5);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.5);
    ctx.restore();
  } else if (kind === 'bulwark') {
    // Eisenbänder mit Nieten und ein Schild am Turm
    for (const y of [-30, -12]) {
      ctx.fillStyle = grad(ctx, -r, r, '#9aa1aa', '#3b4047');
      ctx.fillRect(-r - 0.5, y, 2 * r + 1, 3);
      ctx.strokeStyle = 'rgba(20,14,10,0.85)';
      ctx.lineWidth = 0.6;
      ctx.strokeRect(-r - 0.5, y, 2 * r + 1, 3);
      ctx.fillStyle = '#e5e7eb';
      for (let x = -r + 2; x <= r - 2; x += 4) {
        ctx.beginPath();
        ctx.arc(x, y + 1.5, 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = grad(ctx, -5, 5, '#d1d5db', '#4b5563');
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(5, -24);
    ctx.lineTo(5, -19);
    ctx.quadraticCurveTo(4, -15, 0, -13.5);
    ctx.quadraticCurveTo(-4, -15, -5, -19);
    ctx.lineTo(-5, -24);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.8);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(0, -16);
    ctx.moveTo(-3, -21);
    ctx.lineTo(3, -21);
    ctx.stroke();
  } else if (kind === 'fire') {
    // Feuerbecken an einem Ausleger, Glut und Flammen
    ctx.strokeStyle = '#2b2b2b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(r - 1, -26);
    ctx.lineTo(r + 6, -30);
    ctx.stroke();
    const bx = r + 7, by = -31;
    ctx.fillStyle = grad(ctx, bx - 4, bx + 4, '#57534e', '#1c1917');
    ctx.beginPath();
    ctx.moveTo(bx - 4.5, by);
    ctx.lineTo(bx + 4.5, by);
    ctx.lineTo(bx + 2.5, by + 4);
    ctx.lineTo(bx - 2.5, by + 4);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.6);
    const fl = ctx.createRadialGradient(bx, by - 2, 0.5, bx, by - 3, 8);
    fl.addColorStop(0, 'rgba(254,240,138,0.95)');
    fl.addColorStop(0.45, 'rgba(249,115,22,0.85)');
    fl.addColorStop(1, 'rgba(220,38,38,0)');
    ctx.fillStyle = fl;
    ctx.beginPath();
    ctx.moveTo(bx - 4, by);
    ctx.quadraticCurveTo(bx - 5, by - 6, bx - 1, by - 11);
    ctx.quadraticCurveTo(bx, by - 6, bx + 1.5, by - 9);
    ctx.quadraticCurveTo(bx + 5, by - 5, bx + 4, by);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(251,146,60,0.35)';
    ctx.beginPath();
    ctx.arc(bx, by - 3, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Steinwall: massiver Mauerblock mit Zinnen und Wappenband
function drawBarrierFigure(ctx, col) {
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(3, 8, 17, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  const w = 11, top = -14, base = 7, d = 6;
  // Seitenwand
  ctx.fillStyle = shade('#b5a78b', -0.15);
  ctx.beginPath();
  ctx.moveTo(w, base);
  ctx.lineTo(w + d, base - d * 0.6);
  ctx.lineTo(w + d, top - d * 0.6);
  ctx.lineTo(w, top);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.8);
  // Vorderseite mit Quadern
  ctx.fillStyle = stone(ctx, -w, w);
  ctx.fillRect(-w, top, w * 2, base - top);
  ctx.strokeStyle = 'rgba(70,55,35,0.45)';
  ctx.lineWidth = 0.6;
  for (let r = 0; r < 5; r++) {
    const y = top + 4 + r * 4;
    ctx.beginPath();
    ctx.moveTo(-w, y);
    ctx.lineTo(w, y);
    ctx.stroke();
    for (let k = -w + (r % 2 ? 3 : 6); k < w; k += 6) {
      ctx.beginPath();
      ctx.moveTo(k, y - 4);
      ctx.lineTo(k, y);
      ctx.stroke();
    }
  }
  ctx.strokeStyle = 'rgba(20,14,10,0.85)';
  ctx.lineWidth = 0.9;
  ctx.strokeRect(-w, top, w * 2, base - top);
  // Oberseite und Zinnen
  ctx.fillStyle = '#efe6d2';
  ctx.beginPath();
  ctx.moveTo(-w, top);
  ctx.lineTo(w, top);
  ctx.lineTo(w + d, top - d * 0.6);
  ctx.lineTo(-w + d, top - d * 0.6);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.6);
  for (let k = 0; k < 4; k++) {
    const mx = -w + 1 + k * 6;
    ctx.fillStyle = stone(ctx, mx, mx + 3.6);
    ctx.fillRect(mx, top - 4, 3.6, 4);
    ctx.strokeStyle = 'rgba(20,14,10,0.7)';
    ctx.lineWidth = 0.5;
    ctx.strokeRect(mx, top - 4, 3.6, 4);
  }
  // Wappenband in Spielerfarbe
  ctx.fillStyle = cloth(ctx, -w, w, col);
  ctx.fillRect(-w, top + 3, w * 2, 2.6);
  ctx.fillStyle = '#e9c45a';
  ctx.fillRect(-w, top + 5.6, w * 2, 0.6);
  // Schießscharte
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(-0.8, top + 9, 1.6, 5);
}

export function drawFigure(ctx, type, col, level = 1, noPedestal = false, opts = null) {
  const prevFig = FIGST;
  FIGST = opts || { stage: 0, ups: new Set() };
  try { drawFigureInner(ctx, type, col, level, noPedestal); } finally { FIGST = prevFig; }
}
function drawFigureInner(ctx, type, col, level, noPedestal) {
  if (type === 'tower') { drawTowerFigure(ctx, col, level); if (FIGST.kind) drawTowerKind(ctx, FIGST.kind, level); return; }
  if (type === 'barrier') { drawBarrierFigure(ctx, col); return; }
  ctx.save();
  ctx.lineJoin = 'round';
  if (!noPedestal) {
    stageAura(ctx);
    pedestal(ctx, col, type === 'troll' || type === 'giant' || type === 'dragon' || type === 'blackknight' ? 18 : 15);
    stageMarks(ctx, type === 'troll' || type === 'giant' || type === 'dragon' ? 18 : 15);
  }
  // Völker: eigene Figuren (Königreich: die Figuren unten)
  const own = FIGST.faction && FACTION_FIGS[FIGST.faction]?.[type];
  if (own) {
    const prev = FIGST.own;
    FIGST.own = true;
    try { own(ctx, col); } finally { FIGST.own = prev; }
    ctx.restore();
    return;
  }
  switch (type) {
    case 'warrior': {
      // Krieger: Hellebarde beidhändig über der rechten Schulter (Grundgerüst wie der Berserker)
      const st = FIGST.stage;
      rigTwoHand(ctx, col, {
        kind: st >= 4 ? 'plate' : 'mail', cape: col, flap: col, trouser: '#4a3a2e', sleeve: '#9aa3ad', armored: st >= 4, armoredLegs: st >= 4,
        head: () => {
          face(ctx, 0, 0);
          if (st >= 2) helmet(ctx, 0, -1, st >= 5 ? 'great' : 'kettle', col);
          else hair(ctx, 0, 0);
        },
        weapon: (c, at, ang) => {
          thHaft(c, at);
          const [x, y] = at(1);
          thHalberd(c, x, y, ang, hasUp('w5') || st >= 5 ? 1.2 : 1, hasUp('w3a'));
        },
      });
      break;
    }
    case 'archer': {
      // Bogenschütze im Vollauszug (Vorbild Langbogenschütze): Körper zum Betrachter, Kopf zum Ziel gedreht,
      // Bogenarm gestreckt, Zugarm mit hohem Ellbogen nach hinten, Zughand am Kinn
      const st = FIGST.stage;
      const skin = skinOf();
      const sleeve = st >= 4 ? '#9aa3ad' : col.main;
      rigBody(ctx, col, {
        feet: [[-4.2, 4.6], [4.4, 4.6]], trouser: '#3d4a2e', kind: st >= 4 ? 'mail' : 'leather',
        backArm: () => rigArm(ctx, [3.9, -19.8], [14.4, -22.4], { sleeve, armored: st >= 4, skin, elbow: [9.2, -21.6], grip: 0 }),
        back: (c) => {
          // Köcher schräg auf dem Rücken, Pfeile ragen über die linke Schulter
          c.save();
          c.translate(-4.6, -20.4);
          c.rotate(-0.4);
          c.fillStyle = grad(c, -2, 2, '#9a6334', '#4d2c12');
          c.fillRect(-2.2, -6, 4.4, 13);
          outline(c, 0.6);
          for (const fx of [-1.3, 0, 1.3]) {
            ffLine(c, fx, -6, fx, -9.5, 0.5, '#6b4a2b');
            c.fillStyle = fx === 0 ? col.light : '#f5f5f5';
            c.fillRect(fx - 0.6, -11, 1.2, 2.5);
          }
          c.restore();
        },
      });
      const H = [14.4, -22.4], E = [9.2, -21.6], D = [-2.6, -22.6], DE = [-8.6, -23.4];
      const br = hasUp('a3a') ? 18 : 14;
      // Bogen: Wurfarme biegen sich vom Schützen weg, Spitzen leicht zurückgebogen
      const T1 = [H[0] - 4.2, H[1] - br], T2 = [H[0] - 4.2, H[1] + br];
      const bowPath = () => {
        ctx.beginPath();
        ctx.moveTo(T1[0] - 0.8, T1[1] + 0.6);
        ctx.quadraticCurveTo(H[0] + 4.6, H[1] - br * 0.55, H[0] + 0.6, H[1]);
        ctx.quadraticCurveTo(H[0] + 4.6, H[1] + br * 0.55, T2[0] - 0.8, T2[1] - 0.6);
      };
      // Sehne zur Zughand
      ffLine(ctx, T1[0], T1[1], D[0] + 0.6, D[1], 0.45, 'rgba(255,255,255,0.9)');
      ffLine(ctx, T2[0], T2[1], D[0] + 0.6, D[1], 0.45, 'rgba(255,255,255,0.9)');
      ctx.lineCap = 'round';
      bowPath();
      ctx.strokeStyle = 'rgba(20,14,10,0.9)';
      ctx.lineWidth = 2.6;
      ctx.stroke();
      bowPath();
      ctx.strokeStyle = grad(ctx, H[0] - 4, H[0] + 4, st >= 4 ? '#5b3a22' : '#c08a4a', st >= 4 ? '#24140a' : '#6b3d14');
      ctx.lineWidth = 1.6;
      ctx.stroke();
      rigHeadOn(ctx, () => {
        face(ctx, 0, 0);
        helmet(ctx, 0, 0, 'hood', col);
      }, skin);
      // Pfeil vom Kinn über die Bogenhand hinaus
      const AX = H[0] + 6;
      ffLine(ctx, D[0] - 1, D[1], AX - 2.5, H[1] - 0.3, 0.9, '#4a3420');
      ctx.fillStyle = steel(ctx, AX - 3, AX + 1);
      ctx.beginPath();
      ctx.moveTo(AX + 0.6, H[1] - 0.3);
      ctx.lineTo(AX - 2.8, H[1] - 2);
      ctx.lineTo(AX - 2.8, H[1] + 1.4);
      ctx.closePath();
      ctx.fill();
      outline(ctx, 0.35);
      if (hasUp('a3b')) {
        const fg = ctx.createRadialGradient(AX, H[1] - 1.5, 0.3, AX, H[1] - 1.5, 5);
        fg.addColorStop(0, 'rgba(255,250,200,1)');
        fg.addColorStop(0.4, 'rgba(255,140,30,0.9)');
        fg.addColorStop(1, 'rgba(220,40,0,0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.ellipse(AX, H[1] - 2, 3.2, 5, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      // Bogenarm (hinter dem Körper) gestreckt, Faust um den Griff
      rigFist(ctx, H, 0, st >= 4, skin, E);
      // Zugarm: Oberarm waagerecht nach hinten, Unterarm zurück zum Kinn, Befiederung vor der Hand
      ctx.fillStyle = col.light;
      ctx.beginPath();
      ctx.moveTo(D[0] - 1, D[1]);
      ctx.lineTo(D[0] - 3.4, D[1] - 1.6);
      ctx.lineTo(D[0] - 4.4, D[1]);
      ctx.lineTo(D[0] - 3.4, D[1] + 1.6);
      ctx.closePath();
      ctx.fill();
      outline(ctx, 0.3);
      rigArm(ctx, [-3.9, -19.8], D, { sleeve, armored: st >= 4, skin, elbow: DE, grip: 0 });
      break;
    }
    case 'defender': {
      // Wächter: Speer (ab Stufe 2 Hellebarde, Pikenier lang) senkrecht in der rechten Faust, Drachenschild vor dem Körper
      const st = FIGST.stage;
      const pk = hasUp('d3b') ? -14 : 0;
      rigGuard(ctx, col, {
        kind: 'plate', cape: col, trouser: '#3a3f46', sleeve: '#9aa3ad', armored: st >= 3, armoredLegs: st >= 3, spearTop: -40 + pk,
        head: () => {
          face(ctx, 0, 0);
          helmet(ctx, 0, -1, st >= 4 ? 'great' : 'nasal', col);
        },
        spear: (c, x, y) => {
          if (st >= 2) thHalberd(c, x, y, -Math.PI / 2, st >= 5 ? 1.15 : 1, false);
          else thSpear(c, x, y, -Math.PI / 2, 1, false, col);
        },
        shield: (c) => {
          if (hasUp('d3a')) kiteShield(c, -5, -22.4, 16, 31, col, 'cross');
          else if (st >= 1) kiteShield(c, -4.8, -21.6, 14.5, 28, col, 'cross');
          else kiteShield(c, -4.5, -20.6, 13, 26, col, 'cross');
        },
      });
      break;
    }
    case 'rider': {
      // Leichter Reiter mit Gelenken: Speer schräg nach vorn oben (Säbelreiter: Krummsäbel erhoben), ab Stufe 2 Rundschild
      const st = FIGST.stage;
      ctx.save();
      ctx.translate(0, 6);
      horse2(ctx, st >= 4 ? '#4a2e1a' : '#9a5b2a', '#2b1a0e', col, { armored: false, dapple: false, feather: '#d6c3a5' });
      fdReins(ctx, [-2.4, -24.2]);
      rigRider(ctx, col, {
        kind: st >= 4 ? 'mail' : 'leather', legCol: '#5a4636', capeCol: st >= 1 ? col : null, scabbard: false,
        weapon: hasUp('r3a') ? 'sword' : 'spear', blade: riderSaber,
        shield: null,
        tail: hasUp('r3b') ? () => riderJavelins(ctx) : null,
        head: () => {
          face(ctx, 0, 0);
          helmet(ctx, 0, st >= 4 ? -1.4 : 0, st >= 4 ? 'kettle' : 'hood', col);
        },
      });
      ctx.restore();
      break;
    }
    case 'griffin': {
      // Greifenreiter mit Gelenken (Ritter-Gerüst): eingelegte Lanze mit Wimpel, Drachenschild, Helm ab Stufe 1, Platte ab 2
      const st = FIGST.stage;
      ctx.save();
      ctx.translate(0, 4);
      griffinMount(ctx, col, st);
      rigRider(ctx, col, {
        armored: st >= 2, kind: st >= 2 ? 'plate' : 'mail', legCol: '#6b4a2e', sign: 'lion', capeCol: null, shield: null, fistAlong: true,
        weapon: 'lance', lanceLen: 44, lanceCol: st >= 4 ? '#3b3b44' : '#f1e3c4', lanceStripe: col.main, pennant: col,
        head: () => {
          face(ctx, 0, 0);
          if (st >= 1) helmet(ctx, 0, -0.5, 'great', col);
          else hair(ctx, 0, 0, '#c08a3a');
        },
      });
      ctx.restore();
      break;
    }
    case 'knight': {
      ctx.save();
      ctx.translate(0, 6);
      // Ritter wächst mit: ohne Helm mit Schwert → Lanze → Helm und Rossharnisch → schwarze Rüstung → Ordensritter
      const st = FIGST.stage;
      const coat = st >= 4 ? '#3a3a42' : '#e4e4ea', mane = st >= 4 ? '#15151a' : '#8f8f99';
      horse2(ctx, coat, mane, col, { armored: st >= 2, dapple: st < 4, feather: st >= 4 ? '#2a2a30' : '#f4f4f6' });
      fdReins(ctx, [-2.4, -24.2]);
      rigRider(ctx, col, {
        armored: st >= 2, kind: st >= 2 ? 'plate' : 'mail', legCol: '#6b4a2e', sign: 'lion',
        weapon: st === 0 ? 'sword' : 'lance', lanceLen: hasUp('k3a') ? 58 : 46,
        lanceCol: st >= 4 ? '#3b3b44' : '#f1e3c4', lanceStripe: st >= 5 ? '#facc15' : col.main, pennant: col,
        shield: [hasUp('k3b') ? 10.5 : 8, hasUp('k3b') ? 17 : 13, 'chevron', col],
        head: () => {
          face(ctx, 0, 0);
          if (st >= 2) {
            helmet(ctx, 0, -0.5, 'great', col);
            if (hasUp('k3a') || st >= 5) {
              // Federbusch
              ctx.fillStyle = st >= 5 ? '#facc15' : col.light;
              ctx.beginPath();
              ctx.moveTo(0, -6.5);
              ctx.quadraticCurveTo(-8, -12.5, -11, -4.5);
              ctx.quadraticCurveTo(-5, -8.5, 0, -4.5);
              ctx.fill();
              outline(ctx, 0.5);
            }
          } else hair(ctx, 0, 0, '#c08a3a');
        },
      });
      ctx.restore();
      break;
    }
    case 'catapult':
      drawCatapult(ctx, col, null, kingdomCrew(col));
      break;
    case 'mage': {
      // Magier: Robe in Spielerfarbe mit Goldsaum, Stab mit Kristall (Kriegsmagier Feuer, Heiliger Hüter Gold), langer Bart, Spitzhut
      const sp = hasUp('m3a') ? ['rgba(255,140,40,0.95)', 'rgba(239,68,68,0)'] : hasUp('m3b') ? ['rgba(253,224,71,0.95)', 'rgba(250,204,21,0)'] : ['rgba(147,220,255,0.95)', 'rgba(125,211,252,0)'];
      rigMage(ctx, col, {
        robe: col.main, spell: sp,
        staffTop: (c, x, y) => {
          c.strokeStyle = '#6b4a2b';
          c.lineWidth = 1;
          c.beginPath();
          c.moveTo(x, y + 1);
          c.quadraticCurveTo(x - 3, y - 2, x - 2, y - 5);
          c.moveTo(x, y + 1);
          c.quadraticCurveTo(x + 3, y - 2, x + 2, y - 5);
          c.stroke();
          ffGlow(c, x, y - 3, hasUp('m3a') ? 10 : 8, sp[0], sp[1]);
          c.fillStyle = '#e0f7ff';
          c.beginPath();
          c.moveTo(x, y - 6.5);
          c.lineTo(x + 1.6, y - 3);
          c.lineTo(x, y);
          c.lineTo(x - 1.6, y - 3);
          c.closePath();
          c.fill();
          outline(c, 0.3);
        },
        head: () => {
          face(ctx, 0, 0);
          ctx.save();
          // Hut tiefer auf dem Kopf
          ctx.translate(0, 22.6);
          // Spitzhut mit Hutband und Sternen
          ctx.fillStyle = cloth(ctx, -7, 7, col);
          ctx.beginPath();
          ctx.moveTo(-7.5, -23);
          ctx.quadraticCurveTo(0, -25.5, 7.5, -23);
          ctx.lineTo(2.5, -28);
          ctx.quadraticCurveTo(1.5, -37, -4.5, -42);
          ctx.quadraticCurveTo(-2, -34, -3, -28);
          ctx.closePath();
          ctx.fill();
          outline(ctx, 0.8);
          ctx.fillStyle = '#e9c45a';
          ctx.beginPath();
          ctx.moveTo(-3.3, -26.5);
          ctx.quadraticCurveTo(0, -27.6, 3, -26.6);
          ctx.lineTo(2.6, -25.2);
          ctx.quadraticCurveTo(0, -26, -3.5, -25.2);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#fff3b0';
          for (const [sx, sy, r] of [[-1, -31, 1], [1, -34.5, 0.7], [-2.6, -37, 0.6]]) {
            ctx.beginPath();
            ctx.arc(sx, sy, r, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        },
        // langer Bart vor dem linken Arm
        front: () => {
          ctx.fillStyle = grad(ctx, -4, 4, '#ffffff', '#c9ccd1');
          ctx.beginPath();
          ctx.moveTo(-3.8, 0.5);
          ctx.quadraticCurveTo(-3, 10.5, 0, 12.5);
          ctx.quadraticCurveTo(3, 10.5, 3.8, 0.5);
          ctx.quadraticCurveTo(0, 3, -3.8, 0.5);
          ctx.fill();
          outline(ctx, 0.5);
        },
      });
      break;
    }
    case 'troll':
      drawTroll2(ctx, col);
      break;
    case 'giant':
      // Riesentroll: der neue Troll, größer, zweiköpfig und gepanzert
      ctx.save();
      ctx.scale(1.35, 1.35);
      ctx.translate(0, -1.4);
      drawTroll2(ctx, col, { giant: true });
      ctx.restore();
      break;
    case 'blackknight':
      drawBlackKnight(ctx, col);
      break;
    case 'dragon':
      drawDragon(ctx, col);
      break;
    case 'basilisk':
      drawBasilisk(ctx, col);
      break;
    case 'trebuchet':
      drawTrebuchet(ctx, col, null, kingdomCrew(col));
      break;
  }
  ctx.restore();
}

// Katapult (Holz und Eisen über pal umfärbbar, für die Völker)
// Holzmaserung auf einem Balken: feine dunkle Fasern und ein paar Astlöcher
function siegeGrain(ctx, x0, y0, x1, y1, w) {
  if (w < 1.8) return;
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  ctx.strokeStyle = 'rgba(50,28,10,0.35)';
  ctx.lineWidth = 0.22;
  for (const o of [-0.22, 0.12, 0.3]) {
    ctx.beginPath();
    ctx.moveTo(x0 + dx * 0.06 + nx * w * o, y0 + dy * 0.06 + ny * w * o);
    ctx.quadraticCurveTo(x0 + dx * 0.5 + nx * w * (o + 0.08), y0 + dy * 0.5 + ny * w * (o + 0.08), x0 + dx * 0.94 + nx * w * o, y0 + dy * 0.94 + ny * w * o);
    ctx.stroke();
  }
  if (L > 14) {
    ctx.fillStyle = 'rgba(50,28,10,0.45)';
    ctx.beginPath();
    ctx.ellipse(x0 + dx * 0.37, y0 + dy * 0.37, Math.min(1.1, w * 0.3), w * 0.16, Math.atan2(dy, dx), 0, Math.PI * 2);
    ctx.fill();
  }
}
// Bediener je Volk für die Belagerungswaffen
function kingdomCrew(col) {
  const st = FIGST.stage;
  return { kind: st >= 4 ? 'mail' : 'leather', trouser: '#4a3a2e', head: (ctx) => { face(ctx, 0, 0); helmet(ctx, 0, st >= 4 ? -1.2 : 0, st >= 4 ? 'kettle' : 'hood', col); } };
}
function vikingCrew() {
  const st = FIGST.stage;
  return { kind: st >= 4 ? 'mail' : 'leather', trouser: '#4a3f2e', boot: '#4a3828', bare: true, head: (ctx) => { face(ctx, 0, 0); if (st >= 2) ffHornHelm(ctx, 0, -0.6, false); else hair(ctx, 0, 0, '#c08a3a'); } };
}
function dragonCrew() {
  const st = FIGST.stage;
  return { kind: st >= 4 ? 'mail' : 'leather', trouser: DK_SKIN[1], boot: DK_SKIN[1], bare: true, skin: DK_SKIN[0], tail: (c) => dkTail(c, -2, -4, 12), head: (ctx) => { dkHead(ctx, 0, 0); if (st >= 2) dkHelm(ctx, 0, -1); } };
}
function witchCrew(col) {
  const st = FIGST.stage;
  return { robe: st >= 4 ? '#0b0612' : '#2a1838', head: (ctx) => ffHood(ctx, 0, 0.6, col, '#a3e635', st >= 2) };
}
// Bediener einer Belagerungswaffe mit Gelenken, kleiner gezeichnet (Maßstab 0,78), steht bei x auf dem Boden.
// look: { kind, trouser, boot, skin, bare, sleeve, robe, tail, head(ctx) }; hands: [nahe Hand, ferne Hand] in Figurkoordinaten,
// elbows optional; grip: Griffwinkel der Fäuste
function siegeCrew(ctx, col, x, look, hands, elbows = null, grip = 0) {
  const S = 0.78;
  const toL = ([hx, hy]) => [(hx - x) / S, hy / S];
  const hN = toL(hands[0]), hF = toL(hands[1]);
  const eN = elbows ? toL(elbows[0]) : null, eF = elbows ? toL(elbows[1]) : null;
  const skin = look.skin || skinOf();
  const sleeve = look.sleeve || look.robe || col.main;
  ctx.save();
  ctx.translate(x, 0);
  ctx.scale(S, S);
  rigBody(ctx, col, {
    kind: look.kind, trouser: look.trouser, boot: look.boot, robe: look.robe, tail: look.tail,
    feet: [[-3.2, 4.6], [3.6, 4.6]],
    // rechter Arm hinter dem Körper
    backArm: () => rigArm(ctx, [3.9, -19.8], hN, { sleeve, bare: look.bare, skin, elbow: eN || undefined, bend: 1, grip }),
  });
  rigHeadOn(ctx, () => look.head(ctx), skin);
  rigArm(ctx, [-3.9, -19.8], hF, { sleeve, bare: look.bare, skin, elbow: eF || undefined, bend: 1, grip });
  rigFist(ctx, hN, grip, false, skin, eN || [hN[0] - 3, hN[1] + 3]);
  ctx.restore();
}
function drawCatapult(ctx, col, pal = null, crew = null) {
  const [wood, woodD, iron] = pal || ['#9a6634', '#5c3b1b', '#4b4f55'];
  const beam = (x0, y0, x1, y1, w, c = wood) => {
    ctx.strokeStyle = 'rgba(20,14,10,0.85)';
    ctx.lineWidth = w + 1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,220,170,0.35)';
    ctx.lineWidth = w * 0.3;
    ctx.beginPath();
    ctx.moveTo(x0, y0 - w * 0.2);
    ctx.lineTo(x1, y1 - w * 0.2);
    ctx.stroke();    siegeGrain(ctx, x0, y0, x1, y1, w);
  };
  const wheel = (x, y, r, far) => {
    ctx.fillStyle = far ? shade(woodD, -0.2) : grad(ctx, x - r, x + r, shade(wood, 0.25), woodD);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    outline(ctx, 0.8);
    ctx.strokeStyle = iron;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(x, y, r - 0.6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = woodD;
    ctx.lineWidth = 0.9;
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3 + 0.3;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * (r - 1), y + Math.sin(a) * (r - 1));
      ctx.stroke();
    }
    ctx.fillStyle = iron;
    ctx.beginPath();
    ctx.arc(x, y, 1.6, 0, Math.PI * 2);
    ctx.fill();
  };
  wheel(-9, -1, 5.5, true);
  wheel(12, -1, 5.5, true);
  // Rahmen
  beam(-15, -4, 16, -4, 4);
  beam(-14, -7, 15, -7, 2.4, shade(wood, -0.1));
  for (const bx of [-8, 3]) {
    ctx.fillStyle = iron;
    ctx.fillRect(bx, -9, 1.6, 7);
  }
  // A-Gestell mit gepolstertem Querbalken
  beam(-4, -5, 1, -22, 2.8);
  beam(6, -5, 1, -22, 2.8);
  beam(-2, -21, 4, -21, 3.2, '#7a3b28');
  // Seilwinde
  ctx.fillStyle = grad(ctx, 4, 12, '#c9a56b', '#7a5a2e');
  ctx.beginPath();
  ctx.ellipse(8, -8, 3.4, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();
  outline(ctx, 0.6);
  ctx.strokeStyle = 'rgba(80,55,25,0.8)';
  ctx.lineWidth = 0.5;
  for (let k = -2; k <= 2; k++) {
    ctx.beginPath();
    ctx.moveTo(8 + k, -10.4);
    ctx.lineTo(8 + k, -5.6);
    ctx.stroke();
  }
  // Wurfarm mit Schale und Stein
  beam(11, -6, -12, -33, 2.6, woodD);
  // gedrehtes Seilbündel (Torsion) am Fuß des Wurfarms
  ctx.fillStyle = grad(ctx, 7, 14, '#d8c79e', '#7a6440');
  ctx.beginPath();
  ctx.ellipse(10.6, -6.2, 2.6, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();
  outline(ctx, 0.5);
  ctx.strokeStyle = 'rgba(90,65,30,0.8)';
  ctx.lineWidth = 0.35;
  for (let k = -2; k <= 2; k++) {
    ctx.beginPath();
    ctx.moveTo(8.4, -6.2 + k * 1.2 - 0.6);
    ctx.lineTo(12.8, -6.2 + k * 1.2 + 0.6);
    ctx.stroke();
  }
  // Spannkurbel links am Rahmen
  ctx.fillStyle = iron;
  ctx.beginPath();
  ctx.arc(-14.2, -7.6, 1.6, 0, Math.PI * 2);
  ctx.fill();
  outline(ctx, 0.4);
  ctx.strokeStyle = iron;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-14.2, -7.6);
  ctx.lineTo(-16.6, -11.6);
  ctx.stroke();
  ctx.strokeStyle = woodD;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-16.6, -11.6);
  ctx.lineTo(-17.8, -11.2);
  ctx.stroke();
  ctx.strokeStyle = '#d8c79e';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(8, -8);
  ctx.lineTo(4, -12);
  ctx.stroke();
  ctx.fillStyle = grad(ctx, -17, -8, '#a0703c', '#4e3017');
  ctx.beginPath();
  ctx.ellipse(-13, -34, 4.6, 2.6, -0.7, 0, Math.PI * 2);
  ctx.fill();
  outline(ctx, 0.7);
  const rg = ctx.createRadialGradient(-14.5, -38, 0.5, -13.5, -36.5, 4);
  rg.addColorStop(0, hasUp('c3b') ? '#d6b98c' : '#c9c4bb');
  rg.addColorStop(1, hasUp('c3b') ? '#6b4a22' : '#5f5a53');
  ctx.fillStyle = rg;
  if (hasUp('c3b')) {
    // Streugeschosse: viele kleine Steine
    for (const [sx, sy] of [[-15.5, -37], [-12, -38.5], [-13.5, -35], [-11, -35.8], [-16, -34.5]]) {
      ctx.beginPath();
      ctx.arc(sx, sy, 1.5, 0, Math.PI * 2);
      ctx.fill();
      outline(ctx, 0.4);
    }
  } else {
    ctx.beginPath();
    ctx.arc(-13.5, -36.5, hasUp('c3a') ? 3.9 : 3.4, 0, Math.PI * 2);
    ctx.fill();
    outline(ctx, 0.6);
  }
  if (FIGST.stage >= 5) {
    // Brandladung
    const fg = ctx.createRadialGradient(-13.5, -39, 0.5, -13.5, -39, 6);
    fg.addColorStop(0, 'rgba(255,240,180,0.95)');
    fg.addColorStop(0.5, 'rgba(255,120,20,0.7)');
    fg.addColorStop(1, 'rgba(220,40,0,0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(-13.5, -39, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Wimpel
  ctx.strokeStyle = '#3a3a3a';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(14.5, -6);
  ctx.lineTo(14.5, -22);
  ctx.stroke();
  ctx.fillStyle = col.main;
  ctx.beginPath();
  ctx.moveTo(14.5, -22);
  ctx.quadraticCurveTo(19, -22, 23, -19.5);
  ctx.lineTo(14.5, -16.5);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.5);
  wheel(-11, 1.5, 6.2, false);
  wheel(10, 1.5, 6.2, false);
  // Bediener an der Kurbel
  if (crew) siegeCrew(ctx, col, -21.5, crew, [[-17, -11.6], [-17.6, -10.8]], [[-17.6, -15.2], [-21, -12.4]], -1.2);
}

// Basilisk: geschuppte Riesenechse mit Kamm in Spielerfarbe und glühendem Versteinerungsblick
function drawBasilisk(ctx, col, pal = null) {
  const [sc, scD, scL, belly] = pal || ['#3f6b2a', '#1b3010', '#8fbf5a', '#d9cf8a'];
  const body = (x0, y0, r) => {
    const g = ctx.createRadialGradient(x0 - r * 0.4, y0 - r * 0.5, r * 0.1, x0, y0, r);
    g.addColorStop(0, scL);
    g.addColorStop(0.5, sc);
    g.addColorStop(1, scD);
    return g;
  };
  ctx.lineCap = 'round';
  // Schwanz: setzt hinten am Rumpf an, schwingt im S nach hinten links und läuft spitz zu (Mittellinie mit abnehmender Breite)
  const tailPts = [];
  const segs = [[[-8, -5], [-17, -5], [-24, 0], [-25, -6]], [[-25, -6], [-26, -12], [-30, -15], [-33, -12.4]]];
  for (const [p0, p1, p2, p3] of segs) {
    for (let i = tailPts.length ? 1 : 0; i <= 14; i++) {
      const t = i / 14, u = 1 - t;
      tailPts.push([
        u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
        u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
      ]);
    }
  }
  const tailP = () => {
    const n = tailPts.length, L = [], R = [];
    for (let i = 0; i < n; i++) {
      const [x0, y0] = tailPts[Math.max(0, i - 1)], [x1, y1] = tailPts[Math.min(n - 1, i + 1)];
      const d = Math.hypot(x1 - x0, y1 - y0) || 1, w = 3.4 - 3 * (i / (n - 1));
      const nx = -(y1 - y0) / d * w, ny = (x1 - x0) / d * w;
      L.push([tailPts[i][0] + nx, tailPts[i][1] + ny]);
      R.push([tailPts[i][0] - nx, tailPts[i][1] - ny]);
    }
    ctx.beginPath();
    ctx.moveTo(L[0][0], L[0][1]);
    for (const [x, y] of L.slice(1)) ctx.lineTo(x, y);
    for (const [x, y] of R.reverse()) ctx.lineTo(x, y);
    ctx.closePath();
  };
  // Rumpf-Umriss zuerst, damit am Übergang zum Schwanz kein Strich bleibt
  ctx.beginPath();
  ctx.ellipse(-1, -5, 13, 8, -0.15, 0, Math.PI * 2);
  outline(ctx, 0.9);
  ctx.fillStyle = grad(ctx, -30, -2, scL, sc);
  tailP();
  ctx.fill();
  outline(ctx, 0.8);
  // Schwanzstachel
  ctx.fillStyle = col.main;
  ctx.beginPath();
  ctx.moveTo(-31, -14);
  ctx.lineTo(-37, -17);
  ctx.lineTo(-34, -10);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.7);
  // Hinterbeine
  // Beine wie beim Wolf-Vorbild: Hinterbein mit Oberschenkel nach vorn, Sprunggelenk nach hinten, Mittelfuß senkrecht;
  // Vorderbein fast gerade, leicht nach vorn; Fuß nach vorn mit Krallen an den Zehenspitzen (ohne Trennstrich)
  const leg = (x, y, dx, far) => {
    const hind = dx < 0, c = far ? scD : sc;
    const pts = hind
      ? [[x, y], [x + 2.6, y + 3.8], [x - 1.2, y + 6.6], [x - 1, y + 8.8]]
      : [[x, y], [x + 1, y + 5], [x + 1.4, y + 8.8]];
    limbSmooth(ctx, pts, hind ? [5, 3.6, 2.8] : [4.2, 3.2], c);
    const [ax, ay] = pts[pts.length - 1];
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(ax + 1.4, ay + 0.5, 2.6, 1.1, 0, 0, Math.PI * 2);
    ctx.fill();
    outline(ctx, 0.5);
    ctx.fillStyle = '#efe6c8';
    for (const k of [0, 1.1]) {
      const cx = ax + 2.6 + k, cy = ay + 0.6;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 0.7);
      ctx.quadraticCurveTo(cx + 1.3, cy - 0.6, cx + 1.6, cy + 0.6);
      ctx.lineTo(cx, cy + 0.6);
      ctx.closePath();
      ctx.fill();
    }
  };
  const neckP = () => {
    ctx.beginPath();
    ctx.moveTo(6, -10);
    ctx.quadraticCurveTo(12, -14, 13, -24);
    ctx.lineTo(19, -24);
    ctx.quadraticCurveTo(18, -12, 11, -3);
    ctx.closePath();
  };
  const headP = () => {
    ctx.beginPath();
    ctx.moveTo(10, -26);
    ctx.quadraticCurveTo(13, -33, 20, -32);
    ctx.quadraticCurveTo(28, -31, 30, -26);
    ctx.quadraticCurveTo(27, -22, 20, -21);
    ctx.quadraticCurveTo(13, -21, 10, -26);
    ctx.closePath();
  };
  leg(-9, -2, -4, true);
  leg(7, -4, 4, true);
  // Umrisse von Hals und Kopf zuerst, damit an den Übergängen kein Strich bleibt
  neckP();
  outline(ctx, 1.6);
  headP();
  outline(ctx, 1.8);
  // Rumpf
  ctx.fillStyle = body(-1, -6, 14);
  ctx.beginPath();
  ctx.ellipse(-1, -5, 13, 8, -0.15, 0, Math.PI * 2);
  ctx.fill();
  // Bauchschuppen
  ctx.fillStyle = belly;
  ctx.beginPath();
  ctx.ellipse(1, 0, 9, 3, -0.1, 0, Math.PI);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,70,30,0.55)';
  ctx.lineWidth = 0.6;
  for (let i = -6; i <= 8; i += 2.4) {
    ctx.beginPath();
    ctx.moveTo(i, 0.5);
    ctx.lineTo(i + 0.6, 2.8);
    ctx.stroke();
  }
  // Schuppenmuster
  ctx.strokeStyle = 'rgba(20,40,10,0.55)';
  ctx.lineWidth = 0.6;
  for (let r = 0; r < 3; r++) {
    for (let i = 0; i < 6; i++) {
      const sx = -10 + i * 4 + (r % 2) * 2, sy = -10 + r * 3;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.6, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
    }
  }
  shine(ctx, -5, -10, 5, 2, 0.25);
  // Rückenkamm in Spielerfarbe
  ctx.fillStyle = cloth(ctx, -12, 8, col);
  ctx.beginPath();
  ctx.moveTo(-12, -9);
  for (let i = 0; i < 5; i++) {
    const x = -11 + i * 4.4;
    ctx.lineTo(x + 1.2, -18 - (i === 2 ? 3 : 0) + Math.abs(i - 2) * 1.2);
    ctx.lineTo(x + 3.2, -12.5);
  }
  ctx.lineTo(10, -10);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.7);
  // Vorderbeine
  leg(-6, 0, -3, false);
  leg(8, -1, 3, false);
  // Hals und Kopf, erhoben nach rechts
  neckP();
  ctx.fillStyle = body(12, -16, 9);
  ctx.fill();
  headP();
  ctx.fillStyle = body(17, -28, 8);
  ctx.fill();
  // Maul mit Zähnen und Zunge
  ctx.strokeStyle = scD;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(30, -25.5);
  ctx.quadraticCurveTo(24, -24, 18, -24.5);
  ctx.stroke();
  ctx.fillStyle = '#fff8e0';
  for (const tx of [21, 24, 27]) {
    ctx.beginPath();
    ctx.moveTo(tx, -24.6);
    ctx.lineTo(tx + 0.8, -22.8);
    ctx.lineTo(tx + 1.6, -24.8);
    ctx.fill();
  }
  ctx.strokeStyle = '#c0263a';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(30, -25.5);
  ctx.lineTo(34, -24.5);
  ctx.moveTo(34, -24.5);
  ctx.lineTo(36, -26);
  ctx.moveTo(34, -24.5);
  ctx.lineTo(36, -23.5);
  ctx.stroke();
  // Kopfkrone (Kamm) in Spielerfarbe mit Goldspitzen
  ctx.fillStyle = cloth(ctx, 10, 22, col);
  ctx.beginPath();
  ctx.moveTo(11, -28);
  ctx.lineTo(10, -38);
  ctx.lineTo(14, -32);
  ctx.lineTo(16, -41);
  ctx.lineTo(18, -32.5);
  ctx.lineTo(22, -38);
  ctx.lineTo(21, -31);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.7);
  ctx.fillStyle = '#f2d27a';
  for (const [gx, gy] of [[10, -38], [16, -41], [22, -38]]) {
    ctx.beginPath();
    ctx.arc(gx, gy, 0.9, 0, Math.PI * 2);
    ctx.fill();
  }
  // Glühendes Auge
  const eg = ctx.createRadialGradient(22, -28, 0, 22, -28, 6);
  eg.addColorStop(0, 'rgba(255,240,120,0.95)');
  eg.addColorStop(0.35, 'rgba(190,255,80,0.55)');
  eg.addColorStop(1, 'rgba(120,255,60,0)');
  ctx.fillStyle = eg;
  ctx.beginPath();
  ctx.arc(22, -28, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff36b';
  ctx.beginPath();
  ctx.ellipse(22, -28, 2.1, 1.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.ellipse(22.2, -28, 0.5, 1.4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Nüster
  ctx.fillStyle = scD;
  ctx.beginPath();
  ctx.arc(28, -28, 0.6, 0, Math.PI * 2);
  ctx.fill();
}

// Tribok: hohes Gestell, langer Wurfarm mit Schlinge, schwerer Gegengewichtskasten
function drawTrebuchet(ctx, col, pal = null, crew = null) {
  const [wood, woodD, iron] = pal || ['#9a6634', '#5c3b1b', '#4b4f55'];
  const beam = (x0, y0, x1, y1, w, c = wood) => {
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(20,14,10,0.85)';
    ctx.lineWidth = w + 1;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,220,170,0.3)';
    ctx.lineWidth = w * 0.3;
    ctx.beginPath();
    ctx.moveTo(x0 - w * 0.2, y0 - w * 0.2);
    ctx.lineTo(x1 - w * 0.2, y1 - w * 0.2);
    ctx.stroke();    siegeGrain(ctx, x0, y0, x1, y1, w);
  };
  // Hinteres Gestell (dunkler)
  beam(-12, -4, -2, -46, 3, woodD);
  beam(10, -4, 0, -46, 3, woodD);
  // Schlitten
  beam(-20, 0, 20, 0, 4.2);
  beam(-17, -6, 17, -6, 2.6, shade(wood, -0.1));
  for (const bx of [-14, -2, 10]) {
    ctx.fillStyle = iron;
    ctx.fillRect(bx, -8, 1.6, 10);
  }
  // Gegengewichtskasten an der kurzen Seite (rechts), hängt am Drehpunkt
  const px = 1, py = -46;
  const kx = 13, ky = -36;
  beam(px, py, kx, ky, 3.2, woodD);
  ctx.strokeStyle = '#3a3f45';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(kx - 3, ky + 1);
  ctx.lineTo(kx - 5, ky + 8);
  ctx.moveTo(kx + 3, ky + 1);
  ctx.lineTo(kx + 5, ky + 8);
  ctx.stroke();
  ctx.fillStyle = grad(ctx, kx - 7, kx + 7, '#a97a45', '#4e3017');
  ctx.beginPath();
  ctx.moveTo(kx - 7, ky + 7);
  ctx.lineTo(kx + 7, ky + 7);
  ctx.lineTo(kx + 6, ky + 18);
  ctx.lineTo(kx - 6, ky + 18);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.8);
  // Steinfüllung und Eisenbänder
  ctx.fillStyle = '#8d877e';
  for (const [sx, sy, r] of [[-3.5, 8.5, 1.8], [0, 7.8, 2], [3.6, 8.6, 1.7]]) {
    ctx.beginPath();
    ctx.arc(kx + sx, ky + sy, r, Math.PI, 0);
    ctx.fill();
  }
  ctx.fillStyle = iron;
  ctx.fillRect(kx - 6.6, ky + 11, 13.2, 1.4);
  ctx.fillRect(kx - 6.2, ky + 15.5, 12.4, 1.4);
  ctx.fillStyle = '#c9ccd1';
  for (const rx of [-5, 0, 5]) ctx.fillRect(kx + rx - 0.5, ky + 11.2, 1, 1);
  // Langer Wurfarm nach hinten oben links, mit Schlinge und Stein
  const ax = -30, ay = -70;
  beam(px, py, ax, ay, 2.8);
  ctx.strokeStyle = '#d8c79e';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.quadraticCurveTo(ax - 6, ay + 10, ax - 2, ay + 18);
  ctx.moveTo(ax, ay);
  ctx.quadraticCurveTo(ax + 3, ay + 10, ax + 1, ay + 18);
  ctx.stroke();
  // Geschoss: Steinkugel · Riesenkugel · Sprengbombe mit glimmender Lunte
  const pr = hasUp('t3b') ? 4.4 : 3;
  const rg = ctx.createRadialGradient(ax - 1.6, ay + 17.6, 0.4, ax - 0.5, ay + 19, pr + 0.4);
  rg.addColorStop(0, hasUp('t3a') ? '#6b7280' : '#d2cdc4');
  rg.addColorStop(1, hasUp('t3a') ? '#0f1115' : '#5f5a53');
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.arc(ax - 0.5, ay + 19.5, pr, 0, Math.PI * 2);
  ctx.fill();
  outline(ctx, 0.6);
  if (hasUp('t3a')) {
    ctx.strokeStyle = '#a16207';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(ax + 1.5, ay + 17);
    ctx.quadraticCurveTo(ax + 4, ay + 14, ax + 5, ay + 15);
    ctx.stroke();
    const sg = ctx.createRadialGradient(ax + 5, ay + 15, 0.2, ax + 5, ay + 15, 3);
    sg.addColorStop(0, 'rgba(255,255,200,1)');
    sg.addColorStop(0.5, 'rgba(255,150,40,0.8)');
    sg.addColorStop(1, 'rgba(255,80,0,0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(ax + 5, ay + 15, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Vorderes Gestell
  beam(-10, -4, 0, -46, 3.4);
  beam(12, -4, 2, -46, 3.4);
  beam(-6, -24, 8, -24, 2.4, shade(wood, -0.05));
  // Drehachse
  ctx.fillStyle = iron;
  ctx.beginPath();
  ctx.arc(px, py, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9ccd1';
  ctx.beginPath();
  ctx.arc(px - 0.6, py - 0.6, 0.8, 0, Math.PI * 2);
  ctx.fill();
  // Wimpel in Spielerfarbe
  beam(-16, -2, -16, -26, 1.2, woodD);
  ctx.fillStyle = cloth(ctx, -16, -4, col);
  ctx.beginPath();
  ctx.moveTo(-16, -26);
  ctx.lineTo(-5, -23);
  ctx.lineTo(-16, -19);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.6);
  if (crew) {
    // Auslöseseil vom Pfosten zum Bediener, der sich zurücklehnt und zieht
    ctx.strokeStyle = '#d8c79e';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-16, -12);
    ctx.quadraticCurveTo(-19, -10.6, -21.6, -11.2);
    ctx.stroke();
    siegeCrew(ctx, col, -26, crew, [[-21.4, -11.4], [-22.6, -11]], [[-22.4, -15.6], [-25.6, -12]], 1.57);
  }
}

// Burghof: Pflaster auf den 6 Burgfeldern um den Bergfried
export function drawCourt(ctx, x, y, H, seed) {
  const s = H / 40;
  const g = ctx.createLinearGradient(x - H, y - H, x + H, y + H);
  g.addColorStop(0, '#ddcfae');
  g.addColorStop(1, '#a8946c');
  ctx.fillStyle = g;
  hexPath(ctx, x, y, H - 1);
  ctx.fill();
  ctx.save();
  hexPath(ctx, x, y, H - 1);
  ctx.clip();
  // Pflastersteine in versetzten Reihen
  ctx.strokeStyle = 'rgba(95,75,45,0.35)';
  ctx.lineWidth = 0.8 * s;
  const bw = 8 * s, bh = 5 * s;
  for (let r = -6; r <= 6; r++) {
    const yy = y + r * bh;
    ctx.beginPath();
    ctx.moveTo(x - H, yy);
    ctx.lineTo(x + H, yy);
    ctx.stroke();
    for (let c = -6; c <= 6; c++) {
      const xx = x + c * bw + (r & 1) * bw * 0.5;
      ctx.beginPath();
      ctx.moveTo(xx, yy);
      ctx.lineTo(xx, yy + bh);
      ctx.stroke();
    }
  }
  for (let k = 0; k < 7; k++) {
    const px = x + (hash(seed * 13 + k) - 0.5) * H * 1.4, py = y + (hash(seed * 29 + k) - 0.5) * H * 1.4;
    ctx.fillStyle = hash(seed + k * 3) > 0.5 ? 'rgba(255,250,235,0.25)' : 'rgba(70,55,30,0.18)';
    ctx.fillRect(px, py, bw * 0.9, bh * 0.8);
  }
  ctx.restore();
}

// Große Burg über 7 Felder: Ringmauer mit sechs Ecktürmen, Torhaus und Bergfried in der Mitte
export const CASTLE_BOX = { left: 3.1, right: 3.1, top: 4.4, bottom: 2.6 }; // in Hexgrößen
export function drawCastle(ctx, city, x, y, H, col) {
  const s = H / 40;
  const R = 2.42 * H, wh = 15 * s, wt = 4 * s;
  const P = [];
  for (let k = 0; k < 6; k++) P.push([x + Math.cos((Math.PI / 3) * k) * R, y + Math.sin((Math.PI / 3) * k) * R]);
  const seg = (k, front) => {
    const [ax, ay] = P[k], [bx, by] = P[(k + 1) % 6];
    // Mauerfläche
    const g = ctx.createLinearGradient(0, Math.min(ay, by) - wh, 0, Math.max(ay, by));
    g.addColorStop(0, front ? '#e9dfc8' : '#b9ab8e');
    g.addColorStop(1, front ? '#a99a7c' : '#7f7360');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.lineTo(bx, by - wh);
    ctx.lineTo(ax, ay - wh);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(60,45,25,0.6)';
    ctx.lineWidth = 0.9 * s;
    ctx.stroke();
    // Steinlagen
    ctx.strokeStyle = 'rgba(80,65,45,0.28)';
    ctx.lineWidth = 0.6 * s;
    for (let f = 0.25; f < 1; f += 0.25) {
      ctx.beginPath();
      ctx.moveTo(ax, ay - wh * f);
      ctx.lineTo(bx, by - wh * f);
      ctx.stroke();
    }
    // Wehrgang oben
    ctx.fillStyle = front ? '#d8ccb2' : '#cfc3a8';
    ctx.beginPath();
    ctx.moveTo(ax, ay - wh);
    ctx.lineTo(bx, by - wh);
    ctx.lineTo(bx, by - wh - wt);
    ctx.lineTo(ax, ay - wh - wt);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(60,45,25,0.55)';
    ctx.stroke();
    // Zinnen auf der Außenkante
    const n = 9;
    ctx.fillStyle = '#efe6d2';
    for (let i = 0; i < n; i++) {
      const t0 = (i + 0.15) / n, t1 = (i + 0.6) / n;
      const x0 = ax + (bx - ax) * t0, y0 = ay + (by - ay) * t0 - wh - (front ? 0 : wt);
      const x1 = ax + (bx - ax) * t1, y1 = ay + (by - ay) * t1 - wh - (front ? 0 : wt);
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.lineTo(x1, y1 - 3.5 * s);
      ctx.lineTo(x0, y0 - 3.5 * s);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(60,45,25,0.5)';
      ctx.lineWidth = 0.5 * s;
      ctx.stroke();
    }
    // Schießscharten und Banner auf der Vorderseite
    if (front) {
      ctx.fillStyle = '#2b2118';
      for (const t of [0.25, 0.75]) {
        const mx = ax + (bx - ax) * t, my = ay + (by - ay) * t;
        ctx.fillRect(mx - 0.7 * s, my - wh * 0.7, 1.4 * s, 4 * s);
      }
    }
  };
  const cornerTower = (k) => {
    const [tx, ty] = P[k];
    const top = turret(ctx, tx, ty + 2 * s, 7.5 * s, 30 * s, col, s);
    flag(ctx, tx, top, 9 * s, col, s, k === 4 || k === 5);
  };
  // Rückseite: Mauern und Türme hinten
  for (const k of [3, 4, 5]) seg(k, false);
  cornerTower(4);
  cornerTower(5);
  cornerTower(3);
  cornerTower(0);
  // Bergfried in der Mitte (immer als prächtige Burg)
  // Stadt innerhalb der Burg wächst mit der Stufe (gleiche Optik wie die übrigen Siedlungen)
  const lv = Math.min(5, city.level || 1);
  const ts = (H * 1.25 * [1, 1.15, 1.3, 1.55, 1.75, 1.95][lv]) / 40;
  const perch = townStage(ctx, x, y - 8 * ts, ts, lv, col, false, true);
  // Gebäude-Details im Burghof (Stadtbild bleibt unverändert)
  cityProps(ctx, city, x, y - 4 * s, 1.35 * s, col, 76 * s, 56 * s);
  // Vorderseite mit Torhaus
  for (const k of [2, 0]) seg(k, true);
  seg(1, true);
  const gx = x, gy = y + R * Math.sin(Math.PI / 3);
  // Torhaus: zwei Tortürme und ein Bogen mit Fallgitter
  ctx.fillStyle = stone(ctx, gx - 14 * s, gx + 14 * s);
  ctx.fillRect(gx - 12 * s, gy - wh - 8 * s, 24 * s, wh + 8 * s);
  ctx.strokeStyle = 'rgba(60,45,25,0.6)';
  ctx.lineWidth = 0.9 * s;
  ctx.strokeRect(gx - 12 * s, gy - wh - 8 * s, 24 * s, wh + 8 * s);
  merlons(ctx, gx - 12 * s, gx + 12 * s, gy - wh - 8 * s, s, 5);
  ctx.fillStyle = '#2a1d12';
  ctx.beginPath();
  ctx.moveTo(gx - 6 * s, gy);
  ctx.lineTo(gx - 6 * s, gy - 9 * s);
  ctx.arc(gx, gy - 9 * s, 6 * s, Math.PI, 0);
  ctx.lineTo(gx + 6 * s, gy);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(150,150,160,0.8)';
  ctx.lineWidth = 0.7 * s;
  for (let k = -4; k <= 4; k += 2) {
    ctx.beginPath();
    ctx.moveTo(gx + k * s, gy - 1 * s);
    ctx.lineTo(gx + k * s, gy - 13 * s);
    ctx.stroke();
  }
  for (let yy = gy - 3 * s; yy > gy - 13 * s; yy -= 3 * s) {
    ctx.beginPath();
    ctx.moveTo(gx - 5.5 * s, yy);
    ctx.lineTo(gx + 5.5 * s, yy);
    ctx.stroke();
  }
  banner(ctx, gx - 9 * s, gy - wh - 4 * s, 4 * s, 11 * s, col, s);
  banner(ctx, gx + 9 * s, gy - wh - 4 * s, 4 * s, 11 * s, col, s);
  cornerTower(2);
  cornerTower(1);
}

// Schwarzer Troll: gebeugter Koloss mit Steinhammer, Stachel-Schulterpanzer, Kette und Kriegsbemalung
// Gepanzerter Schwarzer Ritter: Fußritter in tiefschwarzer Platte, Teufelshörner am Helm, glühender Sehschlitz,
// große Streitaxt beidhändig schräg vor dem Körper. Entwicklung: Dornen (2), Turmschild auf dem Rücken (3b), rote Runen (5)
function drawBlackKnight(ctx, col) {
  const st = FIGST.stage;
  const plate = (x0, x1) => grad(ctx, x0, x1, '#6a707a', '#0d0e11');
  const limb = (x0, y0, x1, y1, w) => {
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(8,8,10,0.95)';
    ctx.lineWidth = w + 1.4;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    ctx.strokeStyle = plate(Math.min(x0, x1) - 2, Math.max(x0, x1) + 2);
    ctx.lineWidth = w;
    ctx.stroke();
  };
  const ball = (x, y, r) => {
    const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, '#7a808a');
    g.addColorStop(1, '#0d0e11');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    outline(ctx, 0.6);
  };
  // Umhang in Spielerfarbe, zerfetzter Saum
  ctx.fillStyle = cloth(ctx, -12, 10, col);
  ctx.beginPath();
  ctx.moveTo(-9, -38);
  ctx.quadraticCurveTo(-15, -18, -13, 2);
  for (let k = 0; k < 6; k++) ctx.lineTo(-13 + (k + 0.5) * 4, k % 2 ? 2 : -1.5);
  ctx.lineTo(11, 2);
  ctx.quadraticCurveTo(12, -18, 7, -38);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.7);
  // Bollwerk der Finsternis: Turmschild auf dem Rücken
  if (FIGST.ups.has('x3b')) {
    ctx.fillStyle = plate(-18, -8);
    ctx.beginPath();
    ctx.roundRect(-18, -35, 9, 21, 2);
    ctx.fill();
    outline(ctx, 0.8);
    ctx.fillStyle = col.main;
    ctx.beginPath();
    ctx.moveTo(-13.5, -31); ctx.lineTo(-11.3, -25); ctx.lineTo(-13.5, -19); ctx.lineTo(-15.7, -25);
    ctx.closePath();
    ctx.fill();
  }
  // Beine: Beinschienen, Kniekacheln, spitze Eisenschuhe
  for (const x of [-4.5, 3.5]) {
    ctx.fillStyle = plate(x - 3, x + 3);
    ctx.beginPath();
    ctx.moveTo(x - 3, -16);
    ctx.lineTo(x + 3, -16);
    ctx.lineTo(x + 2.4, 1);
    ctx.lineTo(x - 2.4, 1);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.7);
    ball(x, -8, 2.2);
    ctx.fillStyle = '#0b0c0e';
    ctx.beginPath();
    ctx.moveTo(x - 3, 1);
    ctx.lineTo(x + 5, 2.5);
    ctx.lineTo(x - 3, 3.6);
    ctx.closePath();
    ctx.fill();
  }
  // Beintaschen (Plattenrock)
  ctx.fillStyle = plate(-9, 8);
  ctx.beginPath();
  ctx.moveTo(-8, -20);
  ctx.lineTo(7, -20);
  ctx.lineTo(9, -11);
  ctx.lineTo(-10, -11);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.8);
  ctx.strokeStyle = 'rgba(255,255,255,0.15)';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(-9, -15.5);
  ctx.lineTo(8, -15.5);
  ctx.moveTo(-0.5, -20);
  ctx.lineTo(-0.5, -11);
  ctx.stroke();
  // Brustpanzer: breite Schultern, schmale Taille, Mittelgrat
  ctx.fillStyle = plate(-10, 9);
  ctx.beginPath();
  ctx.moveTo(-10, -39);
  ctx.quadraticCurveTo(-0.5, -43, 9, -39);
  ctx.quadraticCurveTo(8, -28, 6, -20);
  ctx.lineTo(-7, -20);
  ctx.quadraticCurveTo(-9, -28, -10, -39);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 1);
  ctx.strokeStyle = 'rgba(255,255,255,0.2)';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(-0.5, -41);
  ctx.lineTo(-0.5, -21);
  ctx.moveTo(-7, -27);
  ctx.quadraticCurveTo(-0.5, -24.5, 6, -27);
  ctx.stroke();
  if (st >= 5) {
    ctx.strokeStyle = 'rgba(248,80,80,0.95)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-5, -37); ctx.lineTo(-3.5, -32); ctx.lineTo(-5.5, -29);
    ctx.moveTo(4, -37); ctx.lineTo(2.5, -32); ctx.lineTo(4.5, -29);
    ctx.stroke();
  }
  // Gürtel in Spielerfarbe mit Totenkopfschnalle
  ctx.fillStyle = col.main;
  ctx.fillRect(-7.5, -21.5, 14, 2.6);
  outline(ctx, 0.5);
  ctx.fillStyle = '#e7e2d3';
  ctx.beginPath();
  ctx.arc(-0.5, -20.2, 1.5, 0, Math.PI * 2);
  ctx.fill();
  // Halsberge und Helm mit Teufelshörnern
  ctx.fillStyle = plate(-5, 4);
  ctx.fillRect(-4, -43, 7, 3);
  ctx.fillStyle = plate(-6, 5);
  ctx.beginPath();
  ctx.roundRect(-5.5, -53, 10, 11, [4.5, 4.5, 1.5, 1.5]);
  ctx.fill();
  outline(ctx, 0.9);
  for (const dir of [-1, 1]) {
    const bx = -0.5 + dir * 4.6;
    ctx.fillStyle = grad(ctx, bx - 3, bx + 3, '#991b1b', '#200606');
    ctx.beginPath();
    ctx.moveTo(bx - dir * 0.4, -50.5);
    ctx.quadraticCurveTo(bx + dir * 6.5, -52, bx + dir * 5, -60.5);
    ctx.quadraticCurveTo(bx + dir * 3.2, -55, bx - dir * 0.6, -47.5);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.5);
  }
  ctx.fillStyle = 'rgba(239,68,68,0.35)';
  ctx.beginPath();
  ctx.ellipse(-0.5, -47.4, 6, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff5a4a';
  ctx.fillRect(-4.3, -48, 7.6, 1.2);
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(-0.5, -52.5);
  ctx.lineTo(-0.5, -48.6);
  ctx.stroke();
  // Streitaxt beidhändig schräg vor dem Körper: Schaft von unten links nach oben rechts, Mondsichelklinge oben
  const ax0 = -11, ay0 = -3, ax1 = 15, ay1 = -63;
  const at = (t) => [ax0 + (ax1 - ax0) * t, ay0 + (ay1 - ay0) * t];
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(10,8,6,0.95)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(ax0, ay0);
  ctx.lineTo(ax1, ay1);
  ctx.stroke();
  ctx.strokeStyle = grad(ctx, ax0, ax1, '#6b4426', '#2a180b');
  ctx.lineWidth = 1.9;
  ctx.stroke();
  // Metallbeschläge am Schaft
  for (const t of [0.05, 0.82]) {
    const [x, y] = at(t);
    ctx.fillStyle = '#8b9099';
    ctx.beginPath();
    ctx.arc(x, y, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Klinge
  const [bx, by] = at(0.88);
  ctx.save();
  ctx.translate(bx, by);
  ctx.rotate(Math.atan2(ay1 - ay0, ax1 - ax0)); // Klinge zeigt vom Körper weg nach rechts
  const bg = ctx.createLinearGradient(0, -2, 0, 13);
  bg.addColorStop(0, '#4b5058');
  bg.addColorStop(0.45, '#9aa1ab');
  bg.addColorStop(1, '#eef0f3');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(-1.5, -1);
  ctx.lineTo(-6, 3);
  ctx.quadraticCurveTo(-8, 9, -5.5, 13);
  ctx.quadraticCurveTo(0, 9.5, 5.5, 13);
  ctx.quadraticCurveTo(8, 9, 6, 3);
  ctx.lineTo(1.5, -1);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.8);
  ctx.strokeStyle = '#e5e7eb';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(-5.5, 13);
  ctx.quadraticCurveTo(0, 9.5, 5.5, 13);
  ctx.stroke();
  // eingeätzte rote Rune
  ctx.strokeStyle = 'rgba(220,38,38,0.85)';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(-2, 3.5);
  ctx.lineTo(0, 7);
  ctx.lineTo(2, 3.5);
  ctx.moveTo(0, 7);
  ctx.lineTo(0, 9.5);
  ctx.stroke();
  // Dorn auf der Rückseite
  ctx.fillStyle = '#2a2d33';
  ctx.beginPath();
  ctx.moveTo(-1.6, -1);
  ctx.lineTo(0, -6.5);
  ctx.lineTo(1.6, -1);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Arme: Oberarm, Ellbogenkachel, Unterarm, Panzerhandschuh am Schaft
  const [hLx, hLy] = at(0.22), [hRx, hRy] = at(0.5);
  for (const [sx, sy, ex, ey, hx, hy] of [[-9, -37, -12, -28, hLx, hLy], [8, -37, 10.5, -29, hRx, hRy]]) {
    limb(sx, sy, ex, ey, 3.8);
    limb(ex, ey, hx, hy, 3.4);
    ball(ex, ey, 1.9);
  }
  for (const [hx, hy] of [[hLx, hLy], [hRx, hRy]]) {
    ctx.fillStyle = plate(hx - 2.5, hx + 2.5);
    ctx.beginPath();
    ctx.roundRect(hx - 2.4, hy - 2, 4.8, 4, 1.4);
    ctx.fill();
    outline(ctx, 0.6);
  }
  // Schulterplatten, ab Dornenrüstung mit Dornen
  for (const [x, dir] of [[-10, -1], [8.5, 1]]) {
    ctx.fillStyle = plate(x - 5, x + 5);
    ctx.beginPath();
    ctx.ellipse(x, -38, 5, 3.4, dir * 0.35, 0, Math.PI * 2);
    ctx.fill();
    outline(ctx, 0.8);
    if (st >= 2) {
      ctx.fillStyle = '#16171a';
      for (const k of [-1, 0, 1]) {
        const px = x + k * 2.2, py = -40.5 + Math.abs(k) * 0.8;
        ctx.beginPath();
        ctx.moveTo(px - 0.9, py + 0.8);
        ctx.lineTo(px + dir * 0.5, py - 3.4);
        ctx.lineTo(px + 0.9, py + 0.8);
        ctx.closePath();
        ctx.fill();
      }
    }
  }
}



// Troll (neu, 1.20): gebeugter Riese mit Gelenken, Blick nach rechts. Füße auf dem Boden (y ≈ 4), Kopf bei y ≈ −60.
// Linker Arm vorn: Faust hält den Stiel, die Waffe liegt auf der linken Schulter. Rechter Arm hängt hinter dem Körper.
// v: { skin: [Grund, dunkel, hell], frost } (frost: Wikinger-Frosttroll mit Eisbart, weißer Mähne, Fell und Eiskeule)
function drawTroll2(ctx, col, v = {}) {
  const st = FIGST.stage;
  const [sk, skD, skL] = v.skin || ['#56604a', '#1f2519', '#9aa684'];
  const frost = !!v.frost, giant = !!v.giant;
  // Kopf mit Haar, Hörnern, Kiefer und Hauern (beim Riesentroll zweimal: zweiter Kopf dahinter)
  function trollHead(hx, hy) {
  // Schädel
  ctx.fillStyle = shadeG(hx, hy - 1, 8);
  ctx.beginPath();
  ctx.moveTo(hx - 5.6, hy + 2.4);
  ctx.quadraticCurveTo(hx - 7, hy - 6.4, hx, hy - 7.2);
  ctx.quadraticCurveTo(hx + 6, hy - 7, hx + 6.6, hy - 2);
  ctx.lineTo(hx + 7, hy + 2.6);
  ctx.quadraticCurveTo(hx + 1, hy + 4.4, hx - 5.6, hy + 2.4);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.9);
  // zottiges Haar auf dem Schädel (Frost: weiß)
  ctx.fillStyle = frost ? '#f8fafc' : '#2e2418';
  ctx.beginPath();
  ctx.moveTo(hx - 5.8, hy - 1);
  ctx.quadraticCurveTo(hx - 6.6, hy - 7.4, hx + 0.4, hy - 7.6);
  ctx.quadraticCurveTo(hx + 4.4, hy - 7.6, hx + 5, hy - 5.4);
  for (let k = 0; k < 6; k++) ctx.lineTo(hx + 4 - k * 1.8, hy - 5.2 + (k % 2 ? 1.6 : 0) - k * 0.1);
  ctx.lineTo(hx - 4.6, hy - 2.6);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.5);
  // Hörner wie beim bisherigen Troll, nach hinten geschwungen (Frost: mit Reif)
  ctx.save();
  // Hornansätze sitzen im Haar oben auf dem Schädel
  ctx.translate(hx - 9 + 0.6, hy + 50 + 1.6);
  ctx.fillStyle = frost ? grad(ctx, -8, 8, '#ffffff', '#93c5fd') : grad(ctx, -8, 8, '#f1eadb', '#8f846f');
  ctx.beginPath();
  ctx.moveTo(4, -56);
  ctx.quadraticCurveTo(-4, -62, -6, -70);
  ctx.quadraticCurveTo(-1, -64, 7, -58);
  ctx.closePath();
  ctx.moveTo(10, -58);
  ctx.quadraticCurveTo(6, -66, 8, -73);
  ctx.quadraticCurveTo(11, -66, 13, -58);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.6);
  ctx.restore();
  // spitzes Ohr nach hinten
  ctx.fillStyle = shadeG(hx - 5, hy - 1, 4);
  ctx.beginPath();
  ctx.moveTo(hx - 3.4, hy - 2);
  ctx.lineTo(hx - 9.4, hy - 4.6);
  ctx.lineTo(hx - 3.6, hy + 1.2);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.5);
  // schwerer Unterkiefer direkt unter dem Gesicht, mit Unterbiss
  ctx.fillStyle = grad(ctx, hx - 3, hx + 9, sk, skD);
  ctx.beginPath();
  ctx.moveTo(hx - 3.6, hy + 1.6);
  ctx.lineTo(hx + 8.4, hy + 1.8);
  ctx.quadraticCurveTo(hx + 9, hy + 5.2, hx + 6, hy + 6.2);
  ctx.quadraticCurveTo(hx + 1, hy + 7, hx - 2.6, hy + 5.4);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.8);
  // Mundspalte
  ctx.strokeStyle = 'rgba(10,6,4,0.9)';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(hx + 0.6, hy + 2);
  ctx.lineTo(hx + 8.2, hy + 2);
  ctx.stroke();
  // Hauer aus dem Unterkiefer nach oben über die Oberlippe
  ctx.fillStyle = '#f5f0e2';
  for (const tx of [hx + 2.4, hx + 6.8]) {
    ctx.beginPath();
    ctx.moveTo(tx - 0.8, hy + 2.6);
    ctx.quadraticCurveTo(tx - 0.6, hy - 0.4, tx + 0.4, hy - 1.6);
    ctx.lineTo(tx + 0.8, hy + 2.6);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.35);
  }
  // Stirnwulst, Augen darunter, breite Nase
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath();
  ctx.ellipse(hx + 2.4, hy - 3.6, 5, 1.4, -0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = frost ? '#7dd3fc' : '#fbbf24';
  ctx.shadowColor = ctx.fillStyle;
  ctx.shadowBlur = 4;
  ctx.beginPath();
  ctx.ellipse(hx + 1.2, hy - 2.4, 1, 0.65, 0, 0, Math.PI * 2);
  ctx.ellipse(hx + 4.6, hy - 2.4, 0.9, 0.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = shadeG(hx + 7, hy - 0.6, 2.6);
  ctx.beginPath();
  ctx.ellipse(hx + 7.4, hy - 0.4, 2.1, 1.7, 0.2, 0, Math.PI * 2);
  ctx.fill();
  outline(ctx, 0.5);
  if (st >= 1) {
    ctx.strokeStyle = col.main;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(hx - 0.6, hy - 1.4);
    ctx.lineTo(hx - 0.2, hy + 0.8);
    ctx.stroke();
  }
  // Frost: Eiszapfen-Bart am Kinn
  if (frost) {
    ctx.fillStyle = grad(ctx, hx - 2, hx + 8, '#ffffff', '#93c5fd');
    for (let k = 0; k < 5; k++) {
      const x = hx - 1.6 + k * 1.9, l = 4 + (k % 2) * 2.4;
      ctx.beginPath();
      ctx.moveTo(x - 0.9, hy + 5.6);
      ctx.lineTo(x, hy + 5.6 + l);
      ctx.lineTo(x + 0.9, hy + 5.6);
      ctx.closePath();
      ctx.fill();
      outline(ctx, 0.3);
    }
  }
  // Trollkönig (Stufe 5): eiserne Krone
  if (st >= 5) {
    ctx.fillStyle = frost ? '#e0f2fe' : '#facc15';
    ctx.beginPath();
    ctx.moveTo(hx - 4.6, hy - 6);
    for (let k = 0; k <= 4; k++) {
      ctx.lineTo(hx - 4.6 + k * 2.4, hy - 6 - (k % 2 ? 1 : 4));
    }
    ctx.lineTo(hx + 5, hy - 5.4);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.4);
  }
  }
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const shadeG = (x0, y0, r) => {
    const g = ctx.createRadialGradient(x0 - r * 0.35, y0 - r * 0.4, r * 0.1, x0, y0, r);
    g.addColorStop(0, skL);
    g.addColorStop(0.55, sk);
    g.addColorStop(1, skD);
    return g;
  };
  // Glied aus zwei Teilen ohne Trennstrich, sich verjüngend (pts: Schulter/Hüfte, Gelenk, Ende; ws: Breiten)
  const limb = (pts, ws, c) => {
    for (const pass of [0, 1]) {
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
        const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
        const w0 = ws[i] / 2 + (pass ? 0 : 0.8), w1 = ws[i + 1] / 2 + (pass ? 0 : 0.8);
        // Segment als Trapez plus volle Kreise an beiden Enden (keine Löcher an Knie und Ellbogen)
        ctx.fillStyle = pass ? c : 'rgb(10,8,6)';
        ctx.beginPath();
        ctx.moveTo(x0 + nx * w0, y0 + ny * w0);
        ctx.lineTo(x1 + nx * w1, y1 + ny * w1);
        ctx.lineTo(x1 - nx * w1, y1 - ny * w1);
        ctx.lineTo(x0 - nx * w0, y0 - ny * w0);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x0, y0, w0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x1, y1, w1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };
  const fist = (p, ang, wrist, sc = 2.1) => {
    ctx.save();
    ctx.translate(p[0], p[1]);
    ctx.scale(sc, sc);
    rigFist(ctx, [0, 0], ang, false, sk, [(wrist[0] - p[0]) / sc, (wrist[1] - p[1]) / sc]);
    ctx.restore();
  };
  // Waffe: Stiel von unten rechts nach oben links über die linke Schulter
  const P0 = [4.4, -14], P1 = [-21, -63];
  const at = (t) => [P0[0] + (P1[0] - P0[0]) * t, P0[1] + (P1[1] - P0[1]) * t];
  const wAng = Math.atan2(P1[1] - P0[1], P1[0] - P0[0]);

  // rechter Arm hinter dem Körper: Oberarm verdeckt, Unterarm und Faust hängen neben dem Bauch herab
  limb([[9, -44], [17, -31], [18.6, -17]], [8.4, 7, 6], grad(ctx, 12, 24, sk, skD));
  fist([19, -13.6], Math.atan2(14, 1.6), [17, -31], 2.2);
  // Beine: kräftige Oberschenkel, Knie nach vorn, breite Füße mit drei Zehen und Krallen
  const leg = (hip, knee, ankle, far) => {
    limb([hip, knee, ankle], [10, 8, 6.6], far ? grad(ctx, knee[0] - 6, knee[0] + 6, sk, skD) : grad(ctx, knee[0] - 6, knee[0] + 6, skL, skD));
    const [fx, fy] = ankle;
    ctx.fillStyle = far ? skD : grad(ctx, fx - 4, fx + 8, sk, skD);
    ctx.beginPath();
    ctx.moveTo(fx - 4.4, fy - 1.6);
    ctx.quadraticCurveTo(fx - 4.6, fy + 4.6, fx - 1, fy + 4.8);
    ctx.lineTo(fx + 7.6, fy + 4.8);
    ctx.quadraticCurveTo(fx + 8.6, fy + 1.4, fx + 3.6, fy - 0.6);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.7);
    ctx.fillStyle = '#e2d9c2';
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.moveTo(fx + 2.6 + k * 2, fy + 4.8);
      ctx.lineTo(fx + 4.4 + k * 2, fy + 5.6);
      ctx.lineTo(fx + 3.6 + k * 2, fy + 3.6);
      ctx.closePath();
      ctx.fill();
    }
  };
  // rechtes Bein hinten im Schatten (dunkel, zuerst), linkes Bein vorn hell
  leg([6, -17], [10.4, -7.6], [7.4, 0], true);
  leg([-6, -17], [-9.6, -7], [-8.2, 0], false);
  // Rumpf: Buckel hinten oben, mächtige Brust, Bauch
  const torsoP = () => {
    ctx.beginPath();
    ctx.moveTo(-11, -15);
    ctx.quadraticCurveTo(-17, -28, -15, -42);
    ctx.quadraticCurveTo(-13, -53, -2, -54);
    ctx.quadraticCurveTo(8, -54, 11, -48);
    ctx.quadraticCurveTo(17.5, -42, 16.5, -33);
    ctx.quadraticCurveTo(16.5, -22, 10, -15);
    ctx.closePath();
  };
  torsoP();
  ctx.fillStyle = shadeG(-1, -40, 26);
  ctx.fill();
  outline(ctx, 1.2);
  // Muskeln: Brust, Bauchwülste, Rippenbogen, Rückenmuskel
  ctx.save();
  torsoP();
  ctx.clip();
  fdMuscle(ctx, 8, -38, 7, 4, 0.2, 0.28);
  fdMuscle(ctx, 4, -24, 7, 5, 0, 0.18);
  fdMuscle(ctx, -12, -36, 3, 9, 0, 0.3);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(1, -44);
  ctx.quadraticCurveTo(8, -36, 16, -40);
  ctx.moveTo(2, -31);
  ctx.quadraticCurveTo(9, -28.5, 15.5, -31);
  ctx.moveTo(3, -24.5);
  ctx.quadraticCurveTo(9, -22.5, 14, -24);
  ctx.stroke();
  // Haarbüschel auf dem Rücken
  ctx.strokeStyle = frost ? 'rgba(235,245,255,0.75)' : 'rgba(20,16,10,0.55)';
  ctx.lineWidth = 0.6;
  for (let k = 0; k < 9; k++) {
    const y = -50 + k * 3.4, x = -13 + Math.sin(k) * 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 2.6, y + 1.4);
    ctx.stroke();
  }
  // Steinhaut: graue Platten
  if (hasUp('o3b')) {
    ctx.fillStyle = 'rgba(150,146,138,0.85)';
    for (const [x, y, r] of [[-9, -44, 3.4], [-6, -30, 3], [12, -36, 2.6], [8, -20, 2.4]]) {
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.75, 0.4, 0, Math.PI * 2);
      ctx.fill();
      outline(ctx, 0.4);
    }
  }
  ctx.restore();
  shine(ctx, -6, -48, 4, 2, 0.18);
  // Kriegsbemalung (Stufe 1)
  if (st >= 1) {
    ctx.strokeStyle = col.main;
    ctx.lineWidth = 1.3;
    for (const [x0, y0, x1, y1] of [[2, -35, 7, -37], [2.4, -31.6, 7.4, -33.6], [3, -28, 8, -30]]) {
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }
  }
  // Frost: Eiskristalle auf Schultern und Rücken
  if (frost) {
    for (const [x, y, h, a] of [[-11, -50, 6, -0.6], [-6, -54, 7, -0.2], [0, -54.5, 5.4, 0.15], [-14, -44, 5, -1]]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.fillStyle = grad(ctx, -1.6, 1.6, '#f0f9ff', '#7dd3fc');
      ctx.beginPath();
      ctx.moveTo(-1.6, 0.6);
      ctx.lineTo(0, -h);
      ctx.lineTo(1.6, 0.6);
      ctx.closePath();
      ctx.fill();
      outline(ctx, 0.4);
      ctx.restore();
    }
  }
  // Lendenschurz: Gürtel, Tuch in Spielerfarbe (Frost: Fell)
  ctx.fillStyle = grad(ctx, -12, 12, '#6b4a2e', '#2e1d12');
  ctx.beginPath();
  ctx.moveTo(-11.6, -18);
  ctx.quadraticCurveTo(0, -15.6, 11.4, -18.4);
  ctx.lineTo(11, -15);
  ctx.quadraticCurveTo(0, -12.6, -11.4, -14.6);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.6);
  ctx.fillStyle = frost ? grad(ctx, -11, 11, '#cbd5e1', '#64748b') : cloth(ctx, -11, 11, col);
  ctx.beginPath();
  ctx.moveTo(-10.6, -14.6);
  ctx.quadraticCurveTo(0, -12.4, 10.6, -15);
  ctx.lineTo(8.6, -5);
  ctx.lineTo(5.4, -7.4);
  ctx.lineTo(2.6, -3.6);
  ctx.lineTo(-0.6, -7);
  ctx.lineTo(-4, -3.4);
  ctx.lineTo(-6.6, -7);
  ctx.lineTo(-9.6, -4.6);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.7);
  if (frost) {
    fdFur(ctx, 0, -9, 9, 4, 'rgba(40,50,60,0.4)', 30, 1.4, 5, 1.6);
    ctx.fillStyle = col.main;
    ctx.fillRect(-10.6, -15.4, 21, 1.4);
  }
  // Eisenkette quer über die Brust
  {
    for (let k = 0; k <= 9; k++) {
      const t = k / 9;
      const cx = -11 + 26 * t, cy = -49 + 31 * t + Math.sin(t * Math.PI) * 2;
      ctx.strokeStyle = '#2c3036';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 1.5, 0.95, 0.9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#a7afb8';
      ctx.lineWidth = 0.55;
      ctx.stroke();
    }
  }
  // Hals und Kopf: kurzer dicker Nacken nach vorn, Kopf klein vor den Schultern
  // Nacken ohne Kontur, damit am Übergang zum Rumpf kein Strich entsteht
  ctx.fillStyle = sk;
  ctx.beginPath();
  ctx.moveTo(2.6, -52);
  ctx.quadraticCurveTo(8, -56, 12, -54);
  ctx.lineTo(12, -46.6);
  ctx.quadraticCurveTo(8, -45, 4, -44.4);
  ctx.closePath();
  ctx.fill();
  trollHead(14, -54);
  if (giant) {
    // zweiter Kopf links davor: wächst aus der linken Schulter und überdeckt den rechten Kopf
    ctx.fillStyle = sk;
    ctx.beginPath();
    ctx.ellipse(1.4, -53.4, 6.4, 4.6, 0, 0, Math.PI * 2);
    ctx.fill();
    trollHead(2, -58.6);
  }
  // linker Arm vor dem Körper: Oberarm hängt, Ellbogen außen, Unterarm nach vorn zur Faust am Stiel
  const F = at(0.27), E = [-19.4, -31.6];
  limb([[-10, -46], E, F], [9.4, 7.6, 6.4], grad(ctx, -24, -4, skL, sk));
  // Muskelglanz auf Oberarm und Unterarm
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-12.4, -44);
  ctx.quadraticCurveTo(-16.6, -39, -18, -34);
  ctx.moveTo(-17, -32.4);
  ctx.quadraticCurveTo(-11, -31.6, -6, -29.6);
  ctx.stroke();
  if (giant) {
    // schwere Rüstung: Bauchplatte mit Nieten und Schulterpanzer mit Dornen auf der linken Schulter
    ctx.fillStyle = frost ? grad(ctx, -2, 16, '#e0f2fe', '#475569') : steel(ctx, -2, 16, -32, -18);
    ctx.beginPath();
    ctx.moveTo(1, -32);
    ctx.quadraticCurveTo(9, -34, 15.4, -31);
    ctx.quadraticCurveTo(15.6, -23, 11, -18.6);
    ctx.quadraticCurveTo(5, -17.6, 2, -19);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.7);
    ctx.fillStyle = '#e5e7eb';
    for (const [x, y] of [[3, -30], [13.6, -29.4], [3.6, -20.4], [11, -20]]) {
      ctx.beginPath();
      ctx.arc(x, y, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = frost ? grad(ctx, -16, -4, '#f0f9ff', '#60a5fa') : steel(ctx, -16, -4, -52, -40);
    ctx.beginPath();
    ctx.ellipse(-10.6, -46.4, 7, 4.6, -0.35, Math.PI * 0.9, Math.PI * 2.1);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.8);
    for (const [x, y] of [[-15, -48], [-11, -51], [-6.6, -50.6]]) {
      ctx.fillStyle = frost ? '#f0f9ff' : steel(ctx, x - 1.5, x + 1.5);
      ctx.beginPath();
      ctx.moveTo(x - 1.4, y + 1);
      ctx.lineTo(x, y - 4.4);
      ctx.lineTo(x + 1.4, y + 1);
      ctx.closePath();
      ctx.fill();
      outline(ctx, 0.4);
    }
  }
  // Waffe über die Schulter, dann die Faust darüber
  const [x0, y0] = at(-0.08), [x1, y1] = at(0.94);
  ffLine(ctx, x0, y0, x1, y1, 3.2, frost ? '#6b5a48' : '#5a3a1e');
  if (frost) {
    // Eiskeule: Holzkeule mit Eiskruste und Eiszacken
    ctx.save();
    ctx.translate(...at(0.95));
    ctx.rotate(wAng + Math.PI / 2);
    ctx.fillStyle = grad(ctx, -6, 6, '#e0f2fe', '#60a5fa');
    ctx.beginPath();
    ctx.ellipse(0, -7, 5.4, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    outline(ctx, 0.8);
    for (const [sx, sy, a] of [[-5, -4, -1.6], [5, -6, 1.5], [-4, -12, -1], [4, -13, 1], [0, -16, 0]]) {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(a);
      ctx.fillStyle = '#f0f9ff';
      ctx.beginPath();
      ctx.moveTo(-1.2, 0);
      ctx.lineTo(0, -4);
      ctx.lineTo(1.2, 0);
      ctx.closePath();
      ctx.fill();
      outline(ctx, 0.35);
      ctx.restore();
    }
    ctx.restore();
  } else {
    // Steinhammer mit Eisenband und Dornen
    ctx.save();
    ctx.translate(...at(0.98));
    ctx.rotate(wAng + Math.PI / 2);
    ctx.fillStyle = grad(ctx, -9, 9, '#a39d93', '#4a4640');
    ctx.beginPath();
    ctx.roundRect(-9, -6, 18, 12, 3);
    ctx.fill();
    outline(ctx, 1);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(-5, -6);
    ctx.lineTo(-3, 0);
    ctx.lineTo(-6, 6);
    ctx.moveTo(4, -6);
    ctx.lineTo(2, 2);
    ctx.stroke();
    ctx.fillStyle = steel(ctx, -2.2, 2.2);
    ctx.fillRect(-2.2, -6.5, 4.4, 13);
    outline(ctx, 0.5);
    for (const [sx, sy] of [[-9, -2], [9, -2], [-9, 3], [9, 3]]) {
      ctx.fillStyle = steel(ctx, sx - 2, sx + 2);
      ctx.beginPath();
      ctx.moveTo(sx, sy - 1.4);
      ctx.lineTo(sx + Math.sign(sx) * 3, sy);
      ctx.lineTo(sx, sy + 1.4);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
  fist(F, wAng + Math.PI / 2, E, 2.2);
}
// Fluchbaum (Hexer-Titan, neu 1.20): verfluchter wandelnder Baum mit Wurzelbeinen, glühenden Runen, Astarmen und Krallenzweigen
function drawCurseTree(ctx, col, giant = false) {
  const st = FIGST.stage;
  const glow = st >= 5 ? '#fde047' : '#a3e635';
  const bark = st >= 4 ? ['#4a4038', '#16120e', '#7a6a5a'] : ['#5b4a38', '#1f160e', '#8a7458'];
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const barkG = (x0, x1) => grad(ctx, x0, x1, bark[2], bark[1]);
  // Ast als verjüngte Linie mit dunkler Kontur, ohne Strich an den Gelenken
  const branch = (pts, w0, w1, c) => {
    for (const pass of [0, 1]) {
      ctx.strokeStyle = pass ? c : 'rgba(10,8,6,0.9)';
      for (let i = 0; i < pts.length - 1; i++) {
        const t = i / Math.max(1, pts.length - 2);
        ctx.lineWidth = w0 + (w1 - w0) * t + (pass ? 0 : 1.2);
        ctx.beginPath();
        ctx.moveTo(pts[i][0], pts[i][1]);
        ctx.lineTo(pts[i + 1][0], pts[i + 1][1]);
        ctx.stroke();
      }
    }
  };
  // Irrlichter um den Baum
  for (const [x, y, r] of [[-20, -52, 2], [22, -60, 1.6], [-24, -28, 1.4], [24, -40, 1.6], [-18, -70, 1.4]].slice(0, giant ? 5 : 1 + Math.min(2, st))) ffGlow(ctx, x, y, r * 1.6, 'rgba(190,255,120,0.9)', 'rgba(20,160,60,0)');
  // hinterer Astarm (rechts, hinter dem Stamm) mit Krallenzweigen
  // Wurzelfinger: vier gekrümmte, auslaufende Wurzeln an der Hand
  const rootHand = (hx, hy, c, dir) => {
    for (const [dx, dy, bx] of [[-3.6, 7, -2], [-0.8, 8.4, -0.6], [2.2, 7.8, 1], [4.4, 5.8, 2]]) {
      branch([[hx, hy], [hx + dx * 0.5 * dir + bx * dir, hy + dy * 0.55], [hx + dx * dir, hy + dy]], 2.4, 0.7, c);
    }
  };
  // hinterer Astarm (rechts) wie ein richtiger Arm: Schulter, ein Ellbogen, gebeugt wie der linke
  branch([[8.4, -42], [16.8, -31], [16.4, -18.4]], 6.4, 4, bark[1]);
  rootHand(16.4, -18.4, bark[1], 1);
  // Wurzelbeine
  // Beine als dicke Stämme, Knie wie beim Troll nach vorn (rechts) gebeugt, unten in Wurzeln gespreizt
  for (const [x, far] of [[6, true], [-6, false]]) {
    const c = far ? bark[1] : bark[0];
    const knee = [x + 4, -7.6], foot = [x + 1.4, 0];
    branch([[x, -16], knee, foot], 9, 7.4, c);
    // Borkenrillen entlang der Stämme
    ctx.strokeStyle = 'rgba(10,6,4,0.5)';
    ctx.lineWidth = 0.45;
    for (const o of [-2, 0.4, 2.6]) {
      ctx.beginPath();
      ctx.moveTo(x + o, -15);
      ctx.lineTo(knee[0] + o, knee[1]);
      ctx.lineTo(foot[0] + o * 0.8, foot[1] - 0.4);
      ctx.stroke();
    }
    // Wurzeln: dick am Ansatz, dünn auslaufend, nach vorn und hinten gespreizt
    for (const [dx, dy, w] of [[-7, 3.4, 3.4], [-3, 5, 2.8], [3.4, 5, 3], [8, 3, 3.4]]) branch([[foot[0], foot[1] + 0.6], [foot[0] + dx * 0.55, foot[1] + 0.6 + dy * 0.7], [foot[0] + dx, foot[1] + 0.6 + dy]], w, 0.8, c);
  }
  // Stamm: gedreht, breit unten, oben in Äste verzweigt
  const trunkP = () => {
    ctx.beginPath();
    ctx.moveTo(-11, -12);
    ctx.quadraticCurveTo(-13, -30, -9, -46);
    ctx.quadraticCurveTo(-6, -56, 0, -58);
    ctx.quadraticCurveTo(7, -56, 9, -46);
    ctx.quadraticCurveTo(13, -30, 11, -12);
    ctx.quadraticCurveTo(0, -9, -11, -12);
    ctx.closePath();
  };
  trunkP();
  ctx.fillStyle = barkG(-12, 12);
  ctx.fill();
  outline(ctx, 1.1);
  ctx.save();
  trunkP();
  ctx.clip();
  // Borkenfurchen
  ctx.strokeStyle = 'rgba(10,6,4,0.55)';
  ctx.lineWidth = 0.6;
  for (let k = -4; k <= 4; k++) {
    ctx.beginPath();
    ctx.moveTo(k * 2.6, -10);
    ctx.bezierCurveTo(k * 2.6 + 2, -24, k * 2.2 - 2, -38, k * 1.6, -58);
    ctx.stroke();
  }
  // glühende Runenrisse (Stufe 1 in Spielerfarbe umrandet)
  ctx.strokeStyle = glow;
  ctx.shadowColor = glow;
  ctx.shadowBlur = 5;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-4, -22);
  ctx.lineTo(-2, -27);
  ctx.lineTo(-4.4, -31);
  ctx.moveTo(4.6, -18);
  ctx.lineTo(3, -24);
  ctx.lineTo(5.6, -28);
  ctx.stroke();
  ctx.shadowBlur = 0;
  // Steinhaut: Flechten wie Stein
  if (hasUp('o3b')) {
    ctx.fillStyle = 'rgba(160,156,146,0.7)';
    for (const [x, y] of [[-7, -36], [6, -32], [-5, -16]]) {
      ctx.beginPath();
      ctx.ellipse(x, y, 3, 2.2, 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
  // Gesicht im Stamm: hohle glühende Augen und klaffender Mund
  ctx.fillStyle = '#05030a';
  ctx.beginPath();
  // Gesicht etwas nach rechts gedreht: fernes Auge kleiner, alles zur rechten Stammseite verschoben
  ctx.ellipse(0.8, -44, 1.6, 1.3, 0.2, 0, Math.PI * 2);
  ctx.ellipse(6.6, -44, 2.2, 1.6, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ffGlow(ctx, 0.8, -44, 1.8, st >= 5 ? 'rgba(250,220,80,0.95)' : 'rgba(190,255,120,0.95)', 'rgba(20,160,60,0)');
  ffGlow(ctx, 6.6, -44, 2.4, st >= 5 ? 'rgba(250,220,80,0.95)' : 'rgba(190,255,120,0.95)', 'rgba(20,160,60,0)');
  ctx.fillStyle = '#05030a';
  ctx.beginPath();
  ctx.moveTo(-0.6, -37);
  ctx.quadraticCurveTo(4, -40, 8.6, -37);
  ctx.quadraticCurveTo(4.4, -31, -0.6, -37);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c8b89a';
  for (const tx of [1.2, 3.8, 6.6]) {
    ctx.beginPath();
    ctx.moveTo(tx - 0.6, -37.6);
    ctx.lineTo(tx, -35.4);
    ctx.lineTo(tx + 0.6, -37.6);
    ctx.fill();
  }
  if (giant) {
    // zweites, älteres Gesicht tiefer im Stamm
    ctx.fillStyle = '#05030a';
    ctx.beginPath();
    ctx.ellipse(-2.4, -27.4, 1.2, 0.9, 0.2, 0, Math.PI * 2);
    ctx.ellipse(2, -27.6, 1.4, 1, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ffGlow(ctx, -2.4, -27.4, 1.4, 'rgba(190,255,120,0.9)', 'rgba(20,160,60,0)');
    ffGlow(ctx, 2, -27.6, 1.6, 'rgba(190,255,120,0.9)', 'rgba(20,160,60,0)');
    ctx.strokeStyle = '#05030a';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-3, -24);
    ctx.quadraticCurveTo(0, -22.6, 3, -24.2);
    ctx.stroke();
  }
  // Spielerfarbe: Stofffetzen um den Stamm geknotet
  ctx.fillStyle = cloth(ctx, -11, 11, col);
  ctx.beginPath();
  ctx.moveTo(-11.4, -20);
  ctx.quadraticCurveTo(0, -17.6, 11.6, -20.4);
  ctx.lineTo(11.4, -17);
  ctx.quadraticCurveTo(0, -14.6, -11.4, -16.6);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.5);
  ctx.beginPath();
  ctx.moveTo(-9, -17);
  ctx.lineTo(-11, -9);
  ctx.lineTo(-7.4, -11);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.4);
  // Ketten um den Stamm (Stufe 2)
  if (st >= 2) {
    for (let k = 0; k <= 10; k++) {
      const t = k / 10, cx = -11 + 22 * t, cy = -28 + Math.sin(t * Math.PI) * 2.6 - t * 3;
      ctx.strokeStyle = '#2c3036';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 1.4, 0.9, 0.9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#a7afb8';
      ctx.lineWidth = 0.5;
      ctx.stroke();
    }
  }
  // Krone aus kahlen Ästen mit hängendem Moos
  const crown = [[[-4, -56], [-10, -64], [-16, -66]], [[0, -58], [1, -68], [-2, -74]], [[4, -56], [10, -64], [16, -64]], [[-10, -64], [-12, -70]], [[10, -64], [12, -71]]];
  if (giant) crown.push([[-6, -54], [-16, -58], [-22, -56]], [[6, -54], [16, -57], [22, -54]], [[-16, -66], [-20, -72]], [[16, -64], [21, -69]], [[1, -68], [6, -76]]);
  for (const pts of crown) branch(pts, giant ? 3.6 : 3, 1, bark[0]);
  ctx.fillStyle = 'rgba(74,92,48,0.85)';
  for (const [x, y, l] of [[-12, -65, 6], [12, -64, 5], [0, -66, 4]]) {
    ctx.beginPath();
    ctx.moveTo(x - 1.2, y);
    ctx.quadraticCurveTo(x - 1.8, y + l * 0.6, x - 0.4, y + l);
    ctx.lineTo(x + 0.4, y + l * 0.7);
    ctx.quadraticCurveTo(x + 1.2, y + l * 0.4, x + 1.2, y);
    ctx.closePath();
    ctx.fill();
  }
  // Fluchkönig (Stufe 5): Dornenkrone aus Leuchtranken
  if (st >= 5) {
    ctx.strokeStyle = glow;
    ctx.shadowColor = glow;
    ctx.shadowBlur = 6;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(0, -57, 8, 2.4, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }
  // Rabe auf dem Ast (ab Stufe 4)
  if (st >= 4) ffRaven(ctx, 14.6, -66.6);
  // vorderer Astarm (links) wie beim Lehmgolem: setzt seitlich an der Schulter des Stamms an und hängt bis zum Knie herab,
  // ein knorriger Astknoten deckt das Schultergelenk, unten Krallenzweige
  branch([[-8.4, -42], [-14, -31], [-13.4, -19]], 6.4, 4, bark[0]);
  rootHand(-13.4, -19, bark[0], 1);
  ctx.fillStyle = barkG(-14, -4);
  ctx.beginPath();
  ctx.ellipse(-8.4, -43, 4.6, 3.8, -0.3, 0, Math.PI * 2);
  ctx.fill();
  outline(ctx, 0.7);
  ctx.strokeStyle = 'rgba(10,6,4,0.55)';
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.ellipse(-8.4, -43, 2, 1.4, -0.3, 0, Math.PI * 2);
  ctx.stroke();
  ffGlow(ctx, -13.4, -13, 3, 'rgba(190,255,120,0.85)', 'rgba(20,160,60,0)');
}

// Drache: dunkle Schuppen, Flügelhäute in Spielerfarbe, glühendes Maul
function drawDragon(ctx, col, pal = null) {
  const [sc, scD, scL, belly] = pal || ['#4a1d1d', '#1f0b0b', '#8a3a2c', '#d8a560'];
  const memb = (x0, y0) => {
    const g = ctx.createLinearGradient(x0, y0, x0 - 30, y0 - 40);
    g.addColorStop(0, shade(col.dark, -0.2));
    g.addColorStop(1, col.main);
    return g;
  };
  // Hinterer Flügel
  const wing = (bx, by, tips, far) => {
    ctx.fillStyle = memb(bx, by);
    ctx.globalAlpha = far ? 0.8 : 1;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(tips[0][0], tips[0][1]);
    for (let k = 1; k < tips.length; k++) {
      const [px, py] = tips[k - 1], [qx, qy] = tips[k];
      ctx.quadraticCurveTo((px + qx) / 2 + 2, (py + qy) / 2 + 5, qx, qy);
    }
    ctx.quadraticCurveTo(bx - 4, by + 4, bx + 3, by + 4);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.8);
    ctx.globalAlpha = 1;
    // Flügelknochen
    ctx.strokeStyle = scD;
    ctx.lineWidth = 1;
    ctx.lineCap = 'round';
    for (const [tx, ty] of tips) {
      ctx.beginPath();
      ctx.moveTo(tips[0][0], tips[0][1]);
      ctx.lineTo(tx, ty);
      ctx.stroke();
    }
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(tips[0][0], tips[0][1]);
    ctx.stroke();
    ctx.fillStyle = '#e8e0d0';
    ctx.beginPath();
    ctx.arc(tips[0][0], tips[0][1], 1.2, 0, Math.PI * 2);
    ctx.fill();
  };
  // Haltung genau nach Wolfgangs Vorbildbild (gespiegelt, Blick nach rechts): langer flacher Körper, alle Füße am Boden,
  // S-Hals vorn mit Bauchplatten, Kopf vorn oben, Flügel am oberen Rücken nach hinten oben, Schwanz hinten am Boden
  // entlang und hinten hoch zur Pfeilspitze, Stacheln auf Rücken und Schwanz.
  wing(2, -17, [[1, -35], [-10, -43], [-22, -45], [-25, -32], [-14, -20]], true);
  // Schwanz als gleichmäßig verjüngter Strang entlang einer Mittellinie (keine Verdrehung, Kanten kreuzen sich nicht)
  const tailPts = (() => {
    const segs = [[[-7, -5.5], [-16, -2], [-24, 3.4], [-30, 2.2]], [[-30, 2.2], [-37, 1], [-36.4, -9], [-34.4, -16]]];
    const out = [];
    segs.forEach((sg, si) => {
      for (let i = si ? 1 : 0; i <= 14; i++) {
        const t = i / 14, u = 1 - t;
        out.push([0, 1].map((k) => u * u * u * sg[0][k] + 3 * u * u * t * sg[1][k] + 3 * u * t * t * sg[2][k] + t * t * t * sg[3][k]));
      }
    });
    return out;
  })();
  const tailP = () => {
    const n = tailPts.length, L = [], R = [];
    for (let i = 0; i < n; i++) {
      const a = tailPts[Math.max(0, i - 1)], b = tailPts[Math.min(n - 1, i + 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
      const w = 3.6 - 2.8 * (i / (n - 1));
      L.push([tailPts[i][0] - (dy / d) * w, tailPts[i][1] + (dx / d) * w]);
      R.push([tailPts[i][0] + (dy / d) * w, tailPts[i][1] - (dx / d) * w]);
    }
    ctx.beginPath();
    ctx.moveTo(L[0][0], L[0][1]);
    for (const [x, y] of L.slice(1)) ctx.lineTo(x, y);
    for (const [x, y] of R.reverse()) ctx.lineTo(x, y);
    ctx.closePath();
  };
  const bodyP = () => {
    ctx.beginPath();
    ctx.moveTo(-12, -5);
    ctx.quadraticCurveTo(-12, -14, -3, -17);
    ctx.quadraticCurveTo(4, -20, 9, -19);
    ctx.quadraticCurveTo(16, -16, 16, -9);
    ctx.quadraticCurveTo(14, -3, 6, -2);
    ctx.lineTo(-6, -1);
    ctx.quadraticCurveTo(-11, -1, -12, -5);
    ctx.closePath();
  };
  const neckP = () => {
    ctx.beginPath();
    ctx.moveTo(5, -18);
    ctx.quadraticCurveTo(4, -30, 10, -35);
    ctx.lineTo(14.6, -31.6);
    ctx.quadraticCurveTo(11.6, -24, 15.6, -11);
    ctx.closePath();
  };
  const dark = shade(sc, -0.45);
  // ferne Beine (dunkel, zuerst): Hinterbein und Vorderbein, beide mit dem Fuß am Boden
  limbSmooth(ctx, [[-8, -5], [-4.6, 0], [-8, 3.4], [-4, 5.6]], [6, 4.4, 3.6], dark);
  limbSmooth(ctx, [[9, -8], [10.4, -1], [10.6, 5.2]], [4.6, 3.6], dark);
  for (const [path, w] of [[tailP, 1.6], [bodyP, 2], [neckP, 1.8]]) {
    path();
    outline(ctx, w);
  }
  tailP();
  ctx.fillStyle = grad(ctx, -38, -4, scL, scD);
  ctx.fill();
  ctx.fillStyle = scD;
  ctx.beginPath();
  ctx.moveTo(-34.4, -15.4);
  ctx.lineTo(-39, -16.6);
  ctx.lineTo(-34.4, -23);
  ctx.lineTo(-30.4, -17);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.6);
  for (const [sx, sy, a] of [[-14, -5.4, -0.6], [-20, -0.6, -0.4], [-26, 1.6, -0.1], [-33.6, -2, 0.9], [-36, -7, 1.3], [-35.8, -12, 1.5]]) {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(a);
    ctx.fillStyle = scD;
    ctx.beginPath();
    ctx.moveTo(-1.4, 0.4);
    ctx.lineTo(0, -3);
    ctx.lineTo(1.4, 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  bodyP();
  const bg = ctx.createLinearGradient(-10, -20, 12, -1);
  bg.addColorStop(0, scL);
  bg.addColorStop(0.5, sc);
  bg.addColorStop(1, scD);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  for (let k = 0; k < 8; k++) {
    const px = -8 + (k % 4) * 4 + (Math.floor(k / 4) % 2) * 2, py = -13 + Math.floor(k / 4) * 4.6;
    ctx.beginPath();
    ctx.arc(px, py, 1.5, 0, Math.PI);
    ctx.fill();
  }
  neckP();
  ctx.fillStyle = grad(ctx, 3, 16, scL, scD);
  ctx.fill();
  // Bauchplatten: Kehle, Hals vorn, Brust
  ctx.fillStyle = belly;
  ctx.beginPath();
  ctx.moveTo(14.2, -32);
  ctx.quadraticCurveTo(11.4, -24, 15.2, -11);
  ctx.quadraticCurveTo(15.6, -6, 12.6, -3.4);
  ctx.lineTo(11, -4.6);
  ctx.quadraticCurveTo(12.6, -8, 12, -11.6);
  ctx.quadraticCurveTo(8.8, -23, 12.2, -33.4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,50,20,0.55)';
  ctx.lineWidth = 0.5;
  for (const [x0, y0, x1, y1] of [[12, -30, 14, -29.6], [11.2, -26, 13.2, -25.8], [11, -22, 13, -22], [11.6, -18, 13.6, -18.4], [12.4, -14, 14.6, -14.6], [12.6, -9.6, 15, -10], [11.8, -6, 13.6, -6.6]]) {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  }
  // Stacheln über Rücken und Nacken
  ctx.fillStyle = scD;
  for (const [sx, sy] of [[-10, -9], [-6, -14.4], [-1, -17.6], [4, -19.4], [5, -25], [7, -31]]) {
    ctx.beginPath();
    ctx.moveTo(sx - 1.6, sy + 0.8);
    ctx.lineTo(sx - 1.4, sy - 3.4);
    ctx.lineTo(sx + 1.6, sy + 0.4);
    ctx.closePath();
    ctx.fill();
  }
  // vorderer Flügel vor dem Körper (setzt am oberen Rücken an, wird nicht verdeckt)
  wing(-1, -17, [[-4, -36], [-16, -44], [-30, -46], [-32, -31], [-20, -16]], false);
  // Kopf vorn oben am Hals (Kopfzeichnung verschoben)
  ctx.save();
  ctx.translate(-8, 7);
  // Kopf mit offenem Maul
  ctx.fillStyle = grad(ctx, 15, 33, scL, scD);
  ctx.beginPath();
  ctx.moveTo(16, -42);
  ctx.quadraticCurveTo(20, -47, 26, -45);
  ctx.lineTo(33, -42);
  ctx.quadraticCurveTo(34, -40, 31, -39.5);
  ctx.lineTo(23, -39);
  ctx.quadraticCurveTo(19, -37, 16, -38);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.9);
  // Unterkiefer
  ctx.beginPath();
  ctx.moveTo(19, -37.5);
  ctx.lineTo(31, -35);
  ctx.quadraticCurveTo(30, -33, 27, -33.5);
  ctx.lineTo(20, -34.5);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.8);
  // Glut im Maul und Zähne
  const fg = ctx.createRadialGradient(27, -37, 0.3, 27, -37, 5);
  fg.addColorStop(0, '#fff6b0');
  fg.addColorStop(0.5, '#ff9a2e');
  fg.addColorStop(1, 'rgba(255,80,20,0)');
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.arc(28, -37, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f5f0e2';
  for (const tx of [24, 27, 30]) {
    ctx.beginPath();
    ctx.moveTo(tx, -39.4);
    ctx.lineTo(tx + 0.8, -37.8);
    ctx.lineTo(tx + 1.6, -39.3);
    ctx.fill();
  }
  // Hörner und Auge
  ctx.fillStyle = grad(ctx, 12, 22, '#efe7d6', '#9a8f78');
  ctx.beginPath();
  ctx.moveTo(19, -45);
  ctx.quadraticCurveTo(13, -50, 10, -49);
  ctx.quadraticCurveTo(14, -47, 17.5, -43);
  ctx.closePath();
  ctx.moveTo(22, -45.5);
  ctx.quadraticCurveTo(19, -52, 15, -53);
  ctx.quadraticCurveTo(19, -50, 20.5, -44.5);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.5);
  ctx.fillStyle = '#ffd23f';
  ctx.shadowColor = '#ffb000';
  ctx.shadowBlur = 4;
  ctx.beginPath();
  ctx.ellipse(23.5, -42.6, 1.4, 0.9, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#1a0a05';
  ctx.fillRect(23.3, -43.4, 0.5, 1.6);
  ctx.restore();
  // nahes Hinterbein: kräftiger Oberschenkel an der Hüfte, Knie, Sprunggelenk, Fuß flach am Boden
  // eine Keule: runder Oberschenkel, Vorderkante läuft bis zu den Zehen, Ferse unter dem Schenkel eingeknickt
  ctx.fillStyle = grad(ctx, -11, 2, scL, scD);
  ctx.beginPath();
  ctx.moveTo(-3.6, 0);
  ctx.quadraticCurveTo(-6, -0.6, -8.4, -1.6);
  ctx.bezierCurveTo(-11.8, -5, -9.4, -12, -4.6, -11.8);
  ctx.bezierCurveTo(0, -11.6, 3.6, -5.6, 3.6, -1);
  ctx.quadraticCurveTo(3.6, 1.8, 0.6, 3.2);
  ctx.quadraticCurveTo(3.4, 3.6, 6, 5.1);
  ctx.quadraticCurveTo(6.6, 5.7, 5, 5.7);
  ctx.lineTo(-2, 5.7);
  ctx.bezierCurveTo(-5, 5.6, -6.4, 3.4, -4.4, 1.4);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.8);
  // nahes Vorderbein: von der Brust gerade nach unten, Pranke am Boden
  limbSmooth(ctx, [[13.4, -8.6], [15.4, -1.6], [16.2, 3.6]], [5, 3.8], sc);
  // Pranke nach vorn, Zehen am Boden
  ctx.fillStyle = sc;
  ctx.beginPath();
  ctx.moveTo(14.2, 2.6);
  ctx.quadraticCurveTo(17, 2.6, 18.8, 4.4);
  ctx.quadraticCurveTo(19.6, 5.7, 18.2, 5.7);
  ctx.lineTo(14.4, 5.7);
  ctx.quadraticCurveTo(13.6, 4.2, 14.2, 2.6);
  ctx.fill();
  outline(ctx, 0.8);
  // Krallen vorn an den Zehenspitzen, nach vorn gebogen bis zum Boden
  ctx.fillStyle = '#efe7d6';
  const claw = (x, y) => {
    ctx.beginPath();
    ctx.moveTo(x, y - 0.8);
    ctx.quadraticCurveTo(x + 1.5, y - 0.7, x + 1.9, y + 0.6);
    ctx.lineTo(x, y + 0.6);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.4);
  };
  claw(4.2, 5.1);
  claw(5.6, 5.1);
  claw(17.2, 5.1);
  claw(18.6, 5.1);

}

// Mauerabschnitt zwischen zwei benachbarten Steinwällen (Weltkoordinaten der Feldmitten)
export function drawWallLink(ctx, ax, ay, bx, by, col, s) {
  const h = 16 * s, half = 4 * s;
  const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy);
  const nx = -dy / L * half, ny = dx / L * half * 0.6;
  // Vorderseite (die nach unten zeigende Kante)
  const fx = ny >= 0 ? 1 : -1;
  const p0 = [ax + nx * fx, ay + ny * fx], p1 = [bx + nx * fx, by + ny * fx];
  const q0 = [ax - nx * fx, ay - ny * fx], q1 = [bx - nx * fx, by - ny * fx];
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.moveTo(p0[0] + 3 * s, p0[1] + 2 * s);
  ctx.lineTo(p1[0] + 3 * s, p1[1] + 2 * s);
  ctx.lineTo(q1[0] + 3 * s, q1[1] + 2 * s);
  ctx.lineTo(q0[0] + 3 * s, q0[1] + 2 * s);
  ctx.closePath();
  ctx.fill();
  const light = -0.1 - 0.2 * Math.abs(dy / L);
  ctx.fillStyle = shade('#d6c9ad', light);
  ctx.beginPath();
  ctx.moveTo(p0[0], p0[1]);
  ctx.lineTo(p1[0], p1[1]);
  ctx.lineTo(p1[0], p1[1] - h);
  ctx.lineTo(p0[0], p0[1] - h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,45,30,0.5)';
  ctx.lineWidth = 0.7 * s;
  ctx.stroke();
  for (let r = 1; r < 4; r++) {
    ctx.beginPath();
    ctx.moveTo(p0[0], p0[1] - h * r / 4);
    ctx.lineTo(p1[0], p1[1] - h * r / 4);
    ctx.stroke();
  }
  // Wehrgang oben
  ctx.fillStyle = '#efe6d2';
  ctx.beginPath();
  ctx.moveTo(p0[0], p0[1] - h);
  ctx.lineTo(p1[0], p1[1] - h);
  ctx.lineTo(q1[0], q1[1] - h);
  ctx.lineTo(q0[0], q0[1] - h);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Wappenband und Zinnen
  ctx.strokeStyle = col.main;
  ctx.lineWidth = 2.2 * s;
  ctx.beginPath();
  ctx.moveTo(p0[0], p0[1] - h + 3.5 * s);
  ctx.lineTo(p1[0], p1[1] - h + 3.5 * s);
  ctx.stroke();
  const n = Math.max(2, Math.round(L / (7 * s)));
  for (let k = 0; k < n; k++) {
    const t = (k + 0.5) / n;
    const mx = p0[0] + (p1[0] - p0[0]) * t, my = p0[1] + (p1[1] - p0[1]) * t - h;
    ctx.fillStyle = '#e6dcc6';
    ctx.fillRect(mx - 1.8 * s, my - 4 * s, 3.6 * s, 4 * s);
    ctx.strokeStyle = 'rgba(60,45,25,0.6)';
    ctx.lineWidth = 0.5 * s;
    ctx.strokeRect(mx - 1.8 * s, my - 4 * s, 3.6 * s, 4 * s);
  }
}

// Ausdehnung der Figuren relativ zum Mittelpunkt (für Sprite-Puffer)
// ------------------------------------------------------------------ Gelenk-Figuren (1.10)
// Natürliche Gliedmaßen: Oberarm – Ellbogen – Unterarm – Faust, Oberschenkel – Knie – Unterschenkel – Fuß.
// Ellbogen und Knie werden aus Schulter/Hüfte und Hand/Fuß berechnet (zwei Glieder, inverse Kinematik).

// Gelenkpunkt zwischen a und b bei Gliedlängen l1, l2; bend = +1/−1 wählt die Seite der Beugung
function rigJoint(a, b, l1, l2, bend) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.01);
  const ang = Math.atan2(dy, dx);
  const off = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d || 1))));
  return [a[0] + Math.cos(ang + bend * off) * l1, a[1] + Math.sin(ang + bend * off) * l1];
}
// Kegelstumpf zwischen zwei Punkten (Gliedmaß), grow = zusätzliche Breite für den Umriss
function rigSeg(ctx, p0, p1, w0, w1, grow = 0) {
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L, ny = dx / L, a = Math.atan2(dy, dx);
  const r0 = w0 / 2 + grow, r1 = w1 / 2 + grow;
  ctx.beginPath();
  ctx.moveTo(p0[0] + nx * r0, p0[1] + ny * r0);
  ctx.lineTo(p1[0] + nx * r1, p1[1] + ny * r1);
  ctx.arc(p1[0], p1[1], r1, a + Math.PI / 2, a - Math.PI / 2, true);
  ctx.lineTo(p0[0] - nx * r0, p0[1] - ny * r0);
  ctx.arc(p0[0], p0[1], r0, a - Math.PI / 2, a + Math.PI / 2, true);
  ctx.closePath();
}
// Füllung quer zur Gliedrichtung: hell oben/links, dunkel unten/rechts
function rigFill(ctx, p0, p1, w, c) {
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L, ny = dx / L, mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2;
  const g = ctx.createLinearGradient(mx - nx * w, my - ny * w, mx + nx * w, my + ny * w);
  g.addColorStop(0, shade(c, 0.3));
  g.addColorStop(0.5, c);
  g.addColorStop(1, shade(c, -0.35));
  return g;
}
// Ein Glied aus zwei Teilen (Arm oder Bein): Umriss, Füllung, Gelenkkappe, Muskel-Glanz
function rigLimb(ctx, a, j, b, wa, wj, wb, cUpper, cLower, cap = null, decor = null) {
  ctx.fillStyle = 'rgba(20,14,10,0.85)';
  rigSeg(ctx, a, j, wa, wj, 0.5);
  ctx.fill();
  rigSeg(ctx, j, b, wj, wb, 0.5);
  ctx.fill();
  ctx.fillStyle = rigFill(ctx, a, j, wa, cUpper);
  rigSeg(ctx, a, j, wa, wj);
  ctx.fill();
  ctx.fillStyle = rigFill(ctx, j, b, wj, cLower);
  rigSeg(ctx, j, b, wj, wb);
  ctx.fill();
  // Muskelglanz auf beiden Gliedern
  for (const [p, q, w] of [[a, j, wa], [j, b, wj]]) {
    const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L, ny = dx / L;
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 0.45;
    ctx.beginPath();
    ctx.moveTo(p[0] + dx * 0.2 + nx * w * 0.25, p[1] + dy * 0.2 + ny * w * 0.25);
    ctx.quadraticCurveTo(p[0] + dx * 0.5 + nx * w * 0.38, p[1] + dy * 0.5 + ny * w * 0.38, p[0] + dx * 0.8 + nx * w * 0.2, p[1] + dy * 0.8 + ny * w * 0.2);
    ctx.stroke();
  }
  // Tätowierungen u. ä. auf der Haut, unter den Trennlinien
  if (decor) decor(a, j, b);
  // Trennlinie am Gelenk: Kontur des unteren Glieds, soweit sie über dem oberen liegt (Ellbogen-/Kniefalte)
  ctx.save();
  rigSeg(ctx, a, j, wa, wj);
  ctx.clip();
  rigSeg(ctx, j, b, wj, wb);
  ctx.strokeStyle = '#1c140e';
  ctx.lineWidth = 0.6;
  ctx.stroke();
  ctx.restore();
  // Bei stark gebeugtem Gelenk liegen beide Glieder nebeneinander: Kante des unteren Glieds zur Seite des oberen ganz durchziehen
  {
    const dx = b[0] - j[0], dy = b[1] - j[1], L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (nx * (a[0] - j[0]) + ny * (a[1] - j[1]) < 0) { nx = -nx; ny = -ny; }
    const ux = (a[0] - j[0]) / (Math.hypot(a[0] - j[0], a[1] - j[1]) || 1), uy = (a[1] - j[1]) / (Math.hypot(a[0] - j[0], a[1] - j[1]) || 1);
    // nur wenn das obere Glied wirklich daneben liegt (Winkel am Gelenk kleiner als ~70°)
    if ((dx / L) * ux + (dy / L) * uy > 0.35) {
      ctx.strokeStyle = '#1c140e';
      ctx.lineWidth = 0.7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(j[0] + nx * wj * 0.5, j[1] + ny * wj * 0.5);
      ctx.lineTo(b[0] + nx * wb * 0.5 - (dx / L) * 1.2, b[1] + ny * wb * 0.5 - (dy / L) * 1.2);
      ctx.stroke();
    }
  }
  if (cap) cap(j);
}
// Faust um einen Griff: ang = Griffwinkel + 90° (wie bisher), wrist = Ellbogen (bestimmt, von welcher Seite die Hand kommt).
// Handrücken zum Betrachter, Knöchelreihe, vier Finger umschließen den Griff und zeigen zur Gegenseite, Daumen liegt oben darüber.
function rigFist(ctx, p, ang, armored, skin, wrist = null) {
  ctx.save();
  ctx.translate(p[0], p[1]);
  ctx.rotate(ang);
  // Handgelenk liegt immer auf der −x-Seite: sonst spiegeln
  if (wrist) {
    const dx = wrist[0] - p[0], dy = wrist[1] - p[1];
    if (dx * Math.cos(ang) + dy * Math.sin(ang) > 0) ctx.scale(-1, 1);
  }
  const base = armored ? null : skin;
  const fill = (x0, x1) => (armored ? steel(ctx, x0, x1, -2, 2) : grad(ctx, x0, x1, shade(base, 0.25), shade(base, -0.3)));
  // Handrücken
  ctx.fillStyle = fill(-2.6, 0.6);
  ctx.beginPath();
  ctx.moveTo(-2.6, -1.4);
  ctx.quadraticCurveTo(-1.4, -2.2, 0.2, -2);
  ctx.lineTo(0.4, 2);
  ctx.quadraticCurveTo(-1.4, 2.3, -2.6, 1.4);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.4);
  // vier Finger um den Griff, Fingerspitzen auf der Gegenseite
  for (let k = 0; k < 4; k++) {
    const y = -1.9 + k * 0.97;
    ctx.fillStyle = fill(0, 1.8);
    ctx.beginPath();
    ctx.moveTo(0, y + 0.05);
    ctx.lineTo(1.2, y + 0.05);
    ctx.arc(1.2, y + 0.47, 0.42, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(0, y + 0.89);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.3);
    // Fingergelenk
    ctx.strokeStyle = armored ? 'rgba(30,30,35,0.6)' : 'rgba(120,60,30,0.45)';
    ctx.lineWidth = 0.25;
    ctx.beginPath();
    ctx.moveTo(0.75, y + 0.2);
    ctx.lineTo(0.75, y + 0.75);
    ctx.stroke();
  }
  // Knöchelreihe mit Glanz
  ctx.fillStyle = armored ? 'rgba(255,255,255,0.55)' : 'rgba(255,240,220,0.5)';
  for (let k = 0; k < 4; k++) {
    ctx.beginPath();
    ctx.arc(-0.1, -1.45 + k * 0.97, 0.32, 0, Math.PI * 2);
    ctx.fill();
  }
  // Daumen legt sich oben über den Zeigefinger
  ctx.fillStyle = fill(-2, 1);
  ctx.beginPath();
  ctx.moveTo(-2.2, -1.2);
  ctx.quadraticCurveTo(-1, -2.6, 0.9, -2.3);
  ctx.quadraticCurveTo(1.3, -1.8, 0.7, -1.5);
  ctx.quadraticCurveTo(-0.6, -1.6, -1.6, -0.6);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.3);
  if (armored) {
    // Stulpe des Panzerhandschuhs
    ctx.strokeStyle = 'rgba(30,30,35,0.55)';
    ctx.lineWidth = 0.3;
    ctx.beginPath();
    ctx.moveTo(-1.6, -1.8);
    ctx.lineTo(-1.6, 1.8);
    ctx.stroke();
  }
  ctx.restore();
}
// Arm von der Schulter s zur Hand h. o: { l1, l2, bend, sleeve, armored, skin, grip (Winkel des Griffs), bare }
function rigArm(ctx, s, h, o = {}) {
  const l1 = o.l1 ?? 5.4, l2 = o.l2 ?? 5.2;
  // Ellbogen fest vorgegeben (z. B. Lanze unter der Achsel) oder berechnet
  const e = o.elbow || rigJoint(s, h, l1, l2, o.bend ?? 1);
  const skin = o.skin || skinOf();
  const up = o.armored ? o.armorCol || '#aab2bc' : o.bare ? skin : o.sleeve, lo = o.armored ? o.armorCol || '#b9c1ca' : o.bare || o.short ? skin : o.sleeve;
  rigLimb(ctx, s, e, h, 3.2, 2.5, 2.1, up, lo, o.armored ? (j) => {
    // Ellbogenkachel (bei dunkler Rüstung dunkel)
    ctx.fillStyle = o.armorCol ? grad(ctx, j[0] - 2, j[0] + 2, '#6a707a', '#16181c') : steel(ctx, j[0] - 2, j[0] + 2, j[1] - 2, j[1] + 2);
    ctx.beginPath();
    ctx.arc(j[0], j[1], 1.5, 0, Math.PI * 2);
    ctx.fill();
    outline(ctx, 0.4);
    shine(ctx, j[0] - 0.4, j[1] - 0.5, 0.4, 0.6, 0.7);
  } : null, o.decor || null);
  if (o.cuff && !o.armored) {
    // Ärmelsaum am Unterarm
    const t = 0.55, cx = e[0] + (h[0] - e[0]) * t, cy = e[1] + (h[1] - e[1]) * t;
    ctx.strokeStyle = o.cuff;
    ctx.lineWidth = 1;
    rigSeg(ctx, [cx - (h[0] - e[0]) * 0.05, cy - (h[1] - e[1]) * 0.05], [cx + (h[0] - e[0]) * 0.05, cy + (h[1] - e[1]) * 0.05], 2.6, 2.5);
    ctx.fillStyle = o.cuff;
    ctx.fill();
  }
  rigFist(ctx, h, o.grip ?? Math.atan2(h[1] - e[1], h[0] - e[0]), o.fistArmored ?? o.armored, skin, e);
  return e;
}
// Bein von der Hüfte zur Ferse; Fuß zeigt nach rechts. o: { l1, l2, bend, trouser, armored, boot }
function rigLeg(ctx, hip, foot, o = {}) {
  const l1 = o.l1 ?? 6.8, l2 = o.l2 ?? 6.6;
  // Schienbein endet am Knöchel über der Sohle, der Schuh deckt das Ende ganz ab
  const ankle = [foot[0], foot[1] - 1.3];
  const k = rigJoint(hip, ankle, l1, l2 - 1.3, o.bend ?? -1);
  const up = o.armored ? o.armorCol || '#aab2bc' : o.trouser || '#4a3a2e';
  const lo = o.armored ? o.armorCol || '#b9c1ca' : o.boot || '#5a3a22';
  rigLimb(ctx, hip, k, ankle, 3.6, 2.9, 2.3, up, lo, o.armored ? (j) => {
    ctx.fillStyle = o.armorCol ? grad(ctx, j[0] - 2, j[0] + 2, '#6a707a', '#16181c') : steel(ctx, j[0] - 2, j[0] + 2, j[1] - 2, j[1] + 2);
    ctx.beginPath();
    ctx.arc(j[0] + 0.3, j[1], 1.7, 0, Math.PI * 2);
    ctx.fill();
    outline(ctx, 0.4);
    shine(ctx, j[0] - 0.2, j[1] - 0.5, 0.4, 0.7, 0.7);
  } : null);
  // flacher Schuh bzw. Eisenschuh nach vorn: Ferse rund, Spann niedrig, Sohle am Boden
  const fx = foot[0], fy = foot[1];
  ctx.fillStyle = o.armored ? steel(ctx, fx - 2, fx + 4, fy - 2, fy + 1) : grad(ctx, fx - 2, fx + 4, '#7a5236', '#2e1d12');
  ctx.beginPath();
  ctx.moveTo(fx - 1.9, fy + 0.8);
  ctx.lineTo(fx - 1.9, fy - 0.4);
  ctx.quadraticCurveTo(fx - 1.9, fy - 1.3, fx - 0.6, fy - 1.3);
  ctx.lineTo(fx + 0.9, fy - 1.3);
  ctx.quadraticCurveTo(fx + 3.9, fy - 0.7, fx + 3.9, fy + 0.8);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.5);
  // Sohle
  ctx.fillStyle = 'rgba(20,12,6,0.55)';
  ctx.fillRect(fx - 1.9, fy + 0.25, 5.8, 0.55);
  return k;
}
// Kopf kleiner gezeichnet (natürlichere Proportionen): Gesicht und Helm/Haare in einem Maßstab
function rigHead(ctx, x, y, s, draw) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  draw();
  ctx.restore();
}
// Hals
function rigNeck(ctx, x, y0, y1, skin) {
  ctx.fillStyle = grad(ctx, x - 1.4, x + 1.4, shade(skin, 0.1), shade(skin, -0.3));
  ctx.fillRect(x - 1.3, y0, 2.6, y1 - y0);
  outline(ctx, 0.4);
}

// Stehende Gelenk-Figur (Fußtruppen). Füße bei y ≈ 4.6, Hüfte −8, Schultern −19.8 (innen am Rumpf), Kopf −25.6 im Maßstab 0,86.
// o: { kind (Rumpf für torso()), robe (Gewand-Farbe statt Rumpf), trouser, boot, skin, sleeve, bare, armored, cape (Farbe), tail(ctx),
//      head(ctx) im Kopf-Maßstab, far: { h, elbow, grip, weapon(ctx) }, near: { h, elbow, grip, weapon(ctx) }, shield(ctx), front(ctx) }
// Hinterer Arm liegt hinter dem Rumpf (nur Faust und Waffe sichtbar), Schild und vorderer Arm davor.
function rigStand(ctx, col, o) {
  const skin = o.skin || skinOf();
  const shN = [3.9, -19.8], shF = [-3.9, -19.8];
  const armOpt = (a) => ({ sleeve: o.sleeve || col.main, bare: o.bare, armored: o.armored, skin, elbow: a.elbow, grip: a.grip });
  if (o.cape) cape(ctx, 0, 2, o.cape, 21, 8);
  if (o.tail) o.tail(ctx);
  // Beine leicht gebeugt, vorderes Knie nach vorn
  rigLeg(ctx, [-2.3, -8], [-3, 4.6], { trouser: o.trouser, boot: o.boot, armored: o.armoredLegs, l1: 6.6, l2: 6.4 });
  rigLeg(ctx, [2.3, -8], [3.3, 4.6], { trouser: o.trouser, boot: o.boot, armored: o.armoredLegs, l1: 6.6, l2: 6.4 });
  // hinterer Arm hinter dem Rumpf
  let farE = null;
  if (o.far) farE = rigArm(ctx, shF, o.far.h, armOpt(o.far));
  if (o.robe) ffRobe(ctx, 0, col, o.robe);
  else torso(ctx, 0, 0.2, col, o.kind || 'tunic');
  if (o.body) o.body(ctx);
  rigNeck(ctx, 0, -23.2, -21, o.armored ? '#9aa3ad' : skin);
  rigHead(ctx, 0, -25.6, 0.86, () => o.head(ctx));
  // Waffe der hinteren Hand und Faust darüber, dann Schild
  if (o.far) {
    if (o.far.weapon) o.far.weapon(ctx);
    if (!o.far.hidden) rigFist(ctx, o.far.h, o.far.grip ?? 0, o.armored, skin, farE);
  }
  if (o.shield) o.shield(ctx);
  // vorderer Arm: hinter der eigenen Waffe, Faust darüber
  if (o.near) {
    const e = rigArm(ctx, shN, o.near.h, armOpt(o.near));
    if (o.near.weapon) o.near.weapon(ctx);
    rigFist(ctx, o.near.h, o.near.grip ?? 0, o.armored, skin, e);
  }
  if (o.front) o.front(ctx);
}
// Schwert in der Faust bei h, Klinge in Richtung ang mit Länge len (Griff wird von der Faust umschlossen)
function rigSword(ctx, h, ang, len = 15) {
  const ux = Math.cos(ang), uy = Math.sin(ang);
  sword(ctx, h[0] - ux * 1, h[1] - uy * 1, h[0] + ux * len, h[1] + uy * len);
}

// Beidhändige Grundhaltung nach dem Berserker-Vorbild: Waffe schräg über der rechten Schulter,
// linker Arm quer vor dem Körper (oben vom Umhang verdeckt), rechter Arm hinter dem Waffenstiel, Fäuste umschließen den Stiel.
// o: { kind, robe, trouser, boot, skin, sleeve, bare, armored, armoredLegs, cape, flap (Umhangfarbe über der linken Schulter),
//      tail(ctx), body(ctx), head(ctx), back(ctx) (Schild auf dem Rücken), weapon(ctx, at, ang), decor(a, j, b) }
const TH = { x0: -1.6, y0: -6.5, x1: 11.6, y1: -40 };
function thAt(t) {
  return [TH.x0 + (TH.x1 - TH.x0) * t, TH.y0 + (TH.y1 - TH.y0) * t];
}
function rigTwoHand(ctx, col, o) {
  const skin = o.skin || skinOf();
  const ang = Math.atan2(TH.y1 - TH.y0, TH.x1 - TH.x0), gAng = ang + Math.PI / 2;
  const shN = [3.9, -19.8], shF = [-3.9, -19.8];
  const farH = thAt(0.26), farE = [-4.4, -14.2], nearH = thAt(0.47), nearE = [8.8, -15.6];
  const armOpt = (elbow, decor = null) => ({ sleeve: o.sleeve || col.main, bare: o.bare, armored: o.armored, armorCol: o.armorCol, fistArmored: o.fistArmored, skin, elbow, grip: gAng, decor });
  if (o.back) o.back(ctx);
  if (o.cape) cape(ctx, 0, 2, o.cape, 21, 8.5);
  if (o.tail) o.tail(ctx);
  rigLeg(ctx, [-2.3, -8], [-2.9, 4.6], { trouser: o.trouser, boot: o.boot, armored: o.armoredLegs, armorCol: o.armorCol, l1: 6.6, l2: 6.4 });
  rigLeg(ctx, [2.3, -8], [3.4, 4.6], { trouser: o.trouser, boot: o.boot, armored: o.armoredLegs, armorCol: o.armorCol, l1: 6.6, l2: 6.4 });
  if (o.robe) {
    ffRobe(ctx, 0, col, o.robe);
    ffBodice(ctx, col, o.robe);
  } else torso(ctx, 0, 0.2, col, o.kind || 'tunic');
  if (o.body) o.body(ctx);
  // linker Arm vor dem Körper, oben vom Umhang verdeckt
  rigArm(ctx, shF, farH, armOpt(farE));
  if (o.flap) {
    ctx.fillStyle = cloth(ctx, -8, -2.5, o.flap);
    ctx.beginPath();
    ctx.moveTo(-6.2, -21.4);
    ctx.lineTo(-2.6, -21.4);
    ctx.quadraticCurveTo(-2.4, -17, -3.4, -14.8);
    ctx.lineTo(-4.4, -13.2);
    ctx.lineTo(-5.6, -14);
    ctx.lineTo(-6.8, -12.6);
    ctx.quadraticCurveTo(-8.4, -16, -6.2, -21.4);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.6);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 0.4;
    ctx.beginPath();
    ctx.moveTo(-4.4, -20.5);
    ctx.quadraticCurveTo(-5.6, -17, -5.4, -14);
    ctx.stroke();
  }
  if (o.shoulders) o.shoulders(ctx);
  rigNeck(ctx, 0, -23.2, -21, o.armored ? '#9aa3ad' : skin);
  rigHead(ctx, 0, -25.6, 0.86, () => o.head(ctx));
  // rechter Arm hinter dem Stiel, dann Waffe, dann beide Fäuste darüber
  rigArm(ctx, shN, nearH, armOpt(nearE, o.decor));
  o.weapon(ctx, thAt, ang);
  rigFist(ctx, farH, gAng, o.fistArmored ?? o.armored, skin, farE);
  rigFist(ctx, nearH, gAng, o.fistArmored ?? o.armored, skin, nearE);
}
// Langschwert entlang der Haltelinie: langer Griff für zwei Hände, Parierstange, Klinge
function thLongsword(ctx, at, ang, big = false) {
  const [px, py] = at(0.12), [gx, gy] = at(0.56), [tx, ty] = at(big ? 1.08 : 1);
  const ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux, w = big ? 1.6 : 1.25;
  ffLine(ctx, px, py, gx, gy, 1.5, '#4a2f1a');
  ctx.fillStyle = steel(ctx, gx + nx * w, gx - nx * w, gy, ty);
  ctx.beginPath();
  ctx.moveTo(gx + nx * w, gy + ny * w);
  ctx.lineTo(tx + nx * 0.5 - ux * 2, ty + ny * 0.5 - uy * 2);
  ctx.lineTo(tx, ty);
  ctx.lineTo(tx - nx * 0.5 - ux * 2, ty - ny * 0.5 - uy * 2);
  ctx.lineTo(gx - nx * w, gy - ny * w);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.6);
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 0.45;
  ctx.beginPath();
  ctx.moveTo(gx + ux * 1.5, gy + uy * 1.5);
  ctx.lineTo(tx - ux * 4, ty - uy * 4);
  ctx.stroke();
  ctx.strokeStyle = '#d9ad3c';
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(gx + nx * 3.4, gy + ny * 3.4);
  ctx.lineTo(gx - nx * 3.4, gy - ny * 3.4);
  ctx.stroke();
  ctx.fillStyle = '#e9c45a';
  ctx.beginPath();
  ctx.arc(px - ux * 0.6, py - uy * 0.6, 1.1, 0, Math.PI * 2);
  ctx.fill();
  outline(ctx, 0.4);
}
// Hellebardenkopf am Stielende (x entlang des Stiels): Stoßspitze, Beilklinge nach außen, Haken nach hinten
function thHalberd(ctx, x, y, ang, L = 1, big = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.scale(L, L);
  const b = big ? 1.25 : 1;
  ctx.fillStyle = steel(ctx, -3, 9, -6, 4);
  // Stoßspitze
  ctx.beginPath();
  ctx.moveTo(-1, -0.9);
  ctx.lineTo(8.5, 0);
  ctx.lineTo(-1, 0.9);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.45);
  // Beilklinge (zur Außenseite, gebogene Schneide)
  ctx.beginPath();
  ctx.moveTo(-3.2, 0.6);
  ctx.lineTo(-3.6, 5.6 * b);
  ctx.quadraticCurveTo(0.4, 6.6 * b, 3.4, 5.2 * b);
  ctx.lineTo(1.2, 0.6);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.5);
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 0.4;
  ctx.beginPath();
  ctx.moveTo(-3.2, 5 * b);
  ctx.quadraticCurveTo(0.3, 5.9 * b, 2.8, 4.7 * b);
  ctx.stroke();
  // Haken auf der Gegenseite
  ctx.beginPath();
  ctx.moveTo(-2.4, -0.6);
  ctx.quadraticCurveTo(-1.6, -3.6, 1, -4.6);
  ctx.quadraticCurveTo(-0.6, -2.4, 0.4, -0.6);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.45);
  // Ringe am Übergang zum Stiel
  ctx.fillStyle = '#6b7280';
  ctx.fillRect(-4.6, -1.1, 1.2, 2.2);
  outline(ctx, 0.3);
  ctx.restore();
}
// Sense: Blatt fast quer zum Stiel, über den Kopf nach hinten geschwungen, Spitze nach unten (x entlang des Stiels)
function thScythe(ctx, x, y, ang, L = 1, dbl = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  // Stielende mit Eisenring und Zwinge, an der das Blatt sitzt
  ctx.fillStyle = '#4b4f57';
  ctx.fillRect(-2.6, -1.25, 2.2, 2.5);
  outline(ctx, 0.35);
  const blade = (sg) => {
    ctx.save();
    ctx.scale(L, sg * L);
    // Blattrücken (außen, gewölbt) und Schneide (innen, hohl) laufen in eine feine Spitze aus
    ctx.fillStyle = steel(ctx, -6, 2, -18, 0);
    ctx.beginPath();
    ctx.moveTo(1.2, -0.6);
    ctx.bezierCurveTo(3.4, -7, 1.6, -14.5, -5.5, -19.5);
    ctx.bezierCurveTo(-2.4, -14.6, -2.2, -8, -2.6, -1.4);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.5);
    // Rippe am Rücken
    ctx.strokeStyle = 'rgba(40,40,48,0.7)';
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    ctx.moveTo(0.5, -1.2);
    ctx.bezierCurveTo(2.3, -7, 0.8, -13.6, -5, -18.8);
    ctx.stroke();
    // geschliffene Schneide hell
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 0.45;
    ctx.beginPath();
    ctx.moveTo(-1.9, -2.4);
    ctx.bezierCurveTo(-1.6, -8, -1.9, -13.4, -4.7, -18.4);
    ctx.stroke();
    ctx.restore();
  };
  blade(-1);
  if (dbl) blade(1);
  ctx.restore();
}
// Speer: Tülle mit Wicklung, blattförmige Spitze mit Mittelgrat (zweifarbig für Plastizität), Quaste; dbl = Flügelspieß mit Parierhaken
function thSpear(ctx, x, y, ang, L = 1, dbl = false, col = null) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.scale(L, L);
  // Quaste unter der Tülle: hängt senkrecht nach unten (Weltkoordinaten)
  if (col) {
    ctx.save();
    ctx.scale(1 / L, 1 / L);
    ctx.rotate(-ang);
    const [qx, qy] = [Math.cos(ang) * -3.6 * L, Math.sin(ang) * -3.6 * L];
    ctx.strokeStyle = '#3a2414';
    ctx.lineWidth = 0.4;
    ctx.beginPath();
    ctx.moveTo(qx, qy);
    ctx.lineTo(qx + 0.6, qy + 1.6);
    ctx.stroke();
    ctx.fillStyle = col.dark;
    ctx.beginPath();
    ctx.moveTo(qx - 0.2, qy + 1.4);
    ctx.quadraticCurveTo(qx + 1.8, qy + 1.6, qx + 1.9, qy + 5.4);
    ctx.lineTo(qx + 1.2, qy + 4.6);
    ctx.lineTo(qx + 0.7, qy + 5.6);
    ctx.lineTo(qx + 0.2, qy + 4.6);
    ctx.lineTo(qx - 0.6, qy + 5.2);
    ctx.quadraticCurveTo(qx - 0.6, qy + 2.6, qx - 0.2, qy + 1.4);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.3);
    ctx.restore();
  }
  // Tülle: verjüngt sich zur Klinge, mit Lederwicklung
  ctx.fillStyle = steel(ctx, -4, 2, -1.4, 1.4);
  ctx.beginPath();
  ctx.moveTo(-4, -1.25);
  ctx.lineTo(1.6, -0.75);
  ctx.lineTo(1.6, 0.75);
  ctx.lineTo(-4, 1.25);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.4);
  ctx.strokeStyle = '#3a2414';
  ctx.lineWidth = 0.5;
  for (const t of [-3.2, -2.3]) {
    ctx.beginPath();
    ctx.moveTo(t, -1.25);
    ctx.lineTo(t + 0.3, 1.25);
    ctx.stroke();
  }
  // Flügel (Parierhaken) am Klingenansatz
  if (dbl) {
    ctx.fillStyle = steel(ctx, 0, 3, -4, 4);
    for (const sg of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0.6, sg * 0.6);
      ctx.quadraticCurveTo(0.2, sg * 3.2, 2.6, sg * 4.4);
      ctx.quadraticCurveTo(1.6, sg * 2.4, 2.4, sg * 0.6);
      ctx.closePath();
      ctx.fill();
      outline(ctx, 0.35);
    }
  }
  // Blattspitze: Ober- und Unterhälfte getrennt schattiert, Grat in der Mitte
  const tip = 11.5, wMax = 2.5;
  ctx.fillStyle = '#e2e6eb';
  ctx.beginPath();
  ctx.moveTo(1.4, 0);
  ctx.bezierCurveTo(2.6, -wMax * 1.1, 5.6, -wMax, tip, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8f98a3';
  ctx.beginPath();
  ctx.moveTo(1.4, 0);
  ctx.bezierCurveTo(2.6, wMax * 1.1, 5.6, wMax, tip, 0);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(1.4, 0);
  ctx.bezierCurveTo(2.6, -wMax * 1.1, 5.6, -wMax, tip, 0);
  ctx.bezierCurveTo(5.6, wMax, 2.6, wMax * 1.1, 1.4, 0);
  ctx.closePath();
  outline(ctx, 0.45);
  ctx.strokeStyle = 'rgba(60,66,76,0.8)';
  ctx.lineWidth = 0.35;
  ctx.beginPath();
  ctx.moveTo(1.6, 0);
  ctx.lineTo(tip - 0.6, 0);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 0.3;
  ctx.beginPath();
  ctx.moveTo(3, -1.3);
  ctx.quadraticCurveTo(6, -1.5, tip - 1.4, -0.3);
  ctx.stroke();
  ctx.restore();
}
// Stangenwaffe: Holzstiel entlang der Linie, Kopf am Ende
function thHaft(ctx, at, c = ffWood()) {
  const [x0, y0] = at(0.04), [x1, y1] = at(1);
  ffLine(ctx, x0, y0, x1, y1, 1.8, c);
}

// Gelenk-Grundkörper für Figuren mit frei gestellten Armen (Schützen u. a.): Rücken, Umhang, Schwanz, Beine, Rumpf/Robe.
// o: { back, cape, tail, feet: [[x, y], [x, y]], trouser, boot, armoredLegs, robe, kind, body }
function rigBody(ctx, col, o) {
  if (o.back) o.back(ctx);
  if (o.cape) cape(ctx, 0, 2, o.cape, 21, 8.5);
  if (o.tail) o.tail(ctx);
  // rechter Arm liegt hinter dem Körper
  if (o.backArm) o.backArm(ctx);
  const [fl, fr] = o.feet || [[-2.9, 4.6], [3.4, 4.6]];
  rigLeg(ctx, [-2.3, -8], fl, { trouser: o.trouser, boot: o.boot, armored: o.armoredLegs, l1: 6.6, l2: 6.4 });
  rigLeg(ctx, [2.3, -8], fr, { trouser: o.trouser, boot: o.boot, armored: o.armoredLegs, l1: 6.6, l2: 6.4 });
  if (o.robe) {
    ffRobe(ctx, 0, col, o.robe);
    ffBodice(ctx, col, o.robe);
  } else torso(ctx, 0, 0.2, col, o.kind || 'tunic');
  if (o.body) o.body(ctx);
}
function rigHeadOn(ctx, draw, neck) {
  rigNeck(ctx, 0, -23.2, -21, neck);
  rigHead(ctx, 0, -25.6, 0.86, draw);
}
// Magier mit Gelenken (Vorbild: Zauberer mit Stab): Stab senkrecht neben dem Körper in der rechten Faust (Arm hinter dem Körper),
// linker Arm angewinkelt vor der Brust, Hand erhoben mit Zauberlicht.
// o: { robe, skin, tail, body(ctx), shoulders(ctx), head(ctx), front(ctx) (im Kopf-Maßstab vor dem linken Arm), haft, staffTop(ctx, x, y), spell: [innen, außen], sleeve }
function rigMage(ctx, col, o) {
  const skin = o.skin || skinOf();
  const sleeve = o.sleeve || o.robe;
  const SX = 10.4, H = [SX, -15.6], E = [5.6, -13.8];
  rigBody(ctx, col, {
    robe: o.robe, tail: o.tail, feet: [[-2.9, 4.6], [3.6, 4.6]], body: o.body,
    backArm: () => rigArm(ctx, [3.9, -19.8], H, { sleeve, skin, elbow: E, grip: 0 }),
  });
  if (o.shoulders) o.shoulders(ctx);
  // Stab vom Boden bis über den Kopf
  ffLine(ctx, SX + 0.4, 5.6, SX, -36, 1.7, o.haft || ffWood());
  o.staffTop(ctx, SX, -36);
  rigFist(ctx, H, 0, false, skin, E);
  rigHeadOn(ctx, () => o.head(ctx), skin);
  // linker Arm: Ellbogen unten am Körper, Hand erhoben vor der Schulter, darüber das Zauberlicht
  const LH = [-6.4, -22.2];
  rigArm(ctx, [-3.9, -19.8], LH, { sleeve, skin, elbow: [-7.8, -14.8] });
  if (o.front) rigHead(ctx, 0, -25.6, 0.86, () => o.front(ctx));
  if (o.spell) {
    ffGlow(ctx, LH[0] - 0.4, LH[1] - 3.4, 3.4, o.spell[0], o.spell[1]);
    ffGlow(ctx, LH[0] - 0.4, LH[1] - 3.4, 1.1, 'rgba(255,255,255,0.95)', 'rgba(255,255,255,0)');
  }
}
// Wächter mit Gelenken: Speer senkrecht neben dem Körper (Fuß am Boden), rechter Arm hinter dem Körper, Unterarm nach vorn zur Faust;
// linker Arm trägt den Schild vor dem Körper (vom Schild verdeckt). Grundgerüst wie rigTwoHand (gleiche Schultern, Beine, Kopf).
// o: { kind, trouser, boot, skin, sleeve, bare, armored, armoredLegs, cape, tail, body, head, spearTop, spear(ctx, x, yTop), shield(ctx) }
function rigGuard(ctx, col, o) {
  const skin = o.skin || skinOf();
  const shN = [3.9, -19.8], shF = [-3.9, -19.8];
  const SX = 10.2, hand = [SX, -12.2], elbow = [5.4, -13.6];
  const armOpt = (elbow) => ({ sleeve: o.sleeve || col.main, bare: o.bare, armored: o.armored, skin, elbow, grip: 0 });
  if (o.cape) cape(ctx, 0, 2, o.cape, 21, 8.5);
  if (o.tail) o.tail(ctx);
  // rechter Arm liegt auf der abgewandten Seite: Oberarm vom Körper verdeckt, nur Unterarm und Faust sichtbar
  rigArm(ctx, shN, hand, armOpt(elbow));
  rigLeg(ctx, [-2.3, -8], [-3.4, 4.6], { trouser: o.trouser, boot: o.boot, armored: o.armoredLegs, l1: 6.6, l2: 6.4 });
  rigLeg(ctx, [2.3, -8], [3.2, 4.6], { trouser: o.trouser, boot: o.boot, armored: o.armoredLegs, l1: 6.6, l2: 6.4 });
  torso(ctx, 0, 0.2, col, o.kind || 'tunic');
  if (o.body) o.body(ctx);
  // linker Arm angewinkelt zum Schildgriff (wird vom Schild verdeckt)
  rigArm(ctx, shF, [-3.2, -10.4], { ...armOpt([-6.4, -14.4]), grip: Math.PI / 2 });
  rigNeck(ctx, 0, -23.2, -21, o.armored ? '#9aa3ad' : skin);
  rigHead(ctx, 0, -25.6, 0.86, () => o.head(ctx));
  // Speerschaft vom Boden bis zur Spitze, dann rechter Arm, Faust umschließt den Schaft
  const top = o.spearTop ?? -40;
  ffLine(ctx, SX, 5.6, SX, top, 1.8, o.haft || ffWood());
  o.spear(ctx, SX, top);
  rigFist(ctx, hand, 0, o.armored, skin, elbow);
  o.shield(ctx);
}
// Krummsäbel für Reiter: gebogene Klinge vom Griff zur Spitze, Parierstange
function riderSaber(ctx, x0, y0, x1, y1) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  ffLine(ctx, x0, y0, x0 - dx / L * 2.6, y0 - dy / L * 2.6, 1.2, '#3b2616');
  ctx.fillStyle = steel(ctx, x0, x1, y1, y0);
  ctx.beginPath();
  ctx.moveTo(x0 + nx * 0.9, y0 + ny * 0.9);
  ctx.quadraticCurveTo(x0 + dx * 0.6 + nx * 3.4, y0 + dy * 0.6 + ny * 3.4, x1, y1);
  ctx.quadraticCurveTo(x0 + dx * 0.55 + nx * 1.2, y0 + dy * 0.55 + ny * 1.2, x0 - nx * 0.7, y0 - ny * 0.7);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.45);
  ffLine(ctx, x0 + nx * 2, y0 + ny * 2, x0 - nx * 2, y0 - ny * 2, 1, '#d9ad3c');
}
// Bündel Wurfspeere auf dem Rücken des Reiters (Plänkler)
function riderJavelins(ctx, c = '#7a5530') {
  for (const d of [-1.5, 0, 1.5]) {
    ffLine(ctx, -9 + d, -20, -4 + d, -44, 0.8, c);
    ctx.fillStyle = steel(ctx, -6 + d, -2 + d, -47, -43);
    ctx.beginPath();
    ctx.moveTo(-4 + d - 0.6, -43.6);
    ctx.lineTo(-3.4 + d, -47);
    ctx.lineTo(-3.2 + d + 0.6, -43.8);
    ctx.closePath();
    ctx.fill();
  }
}
// Schwarzer Ritter (Taverne) aller Völker: großer Krieger auf dem Berserker-Gerüst (rigTwoHand, Maßstab 1,6),
// lange Stangenwaffe beidhändig über der rechten Schulter (reicht über 2 Felder). o: Optionen für rigTwoHand plus
// head(ctx), blade(c, x, y, ang) am oberen Ende, haftCol, spikes (Dornen auf den Schulterplatten)
function rigBlackKnight(ctx, col, o) {
  ctx.save();
  // so groß wie der bisherige Schwarze Ritter: etwa 1,6-mal ein Krieger, Füße auf dem Sockel
  ctx.scale(1.6, 1.6);
  ctx.translate(0, -2.6);
  const pauldron = (c, x, y, dir) => {
    c.fillStyle = o.armorCol ? grad(c, x - 3.4, x + 3.4, '#6a707a', '#0d0e11') : steel(c, x - 3.4, x + 3.4, y - 2, y + 2);
    c.beginPath();
    c.ellipse(x, y, 3.4, 2.4, dir * 0.35, 0, Math.PI * 2);
    c.fill();
    outline(c, 0.6);
    if (o.spikes) {
      c.fillStyle = '#16171a';
      for (const k of [-1, 0, 1]) {
        const px = x + k * 1.5, py = y - 1.6 + Math.abs(k) * 0.5;
        c.beginPath();
        c.moveTo(px - 0.6, py + 0.6);
        c.lineTo(px + dir * 0.4, py - 2.6);
        c.lineTo(px + 0.6, py + 0.6);
        c.closePath();
        c.fill();
      }
    }
  };
  rigTwoHand(ctx, col, {
    ...o,
    shoulders: (c) => {
      if (o.shoulders) o.shoulders(c);
      if (o.pauldrons !== false) pauldron(c, -4.6, -20.4, -1);
    },
    weapon: (c, at, ang) => {
      if (o.pauldrons !== false) pauldron(c, 4.6, -20.4, 1);
      const [x0, y0] = at(-0.18), [x1, y1] = at(1.32);
      ffLine(c, x0, y0, x1, y1, 1.9, o.haftCol || '#4a2f1a');
      for (const t of [-0.12, 1.08]) {
        const [bx, by] = at(t);
        c.fillStyle = '#8b9099';
        c.beginPath();
        c.arc(bx, by, 1.1, 0, Math.PI * 2);
        c.fill();
      }
      const [tx, ty] = at(1.22);
      o.blade(c, tx, ty, ang);
    },
  });
  ctx.restore();
}
// Reiter mit Gelenken auf einem Reittier (Pferderahmen: Sattel bei y ≈ −21).
// o: { armored, kind (Rumpf), legCol, skin, head(ctx) im Kopf-Maßstab, weapon: 'sword' | 'lance', lanceLen, lanceCol, lanceStripe,
//      lanceTip(ctx, x, y, ang), pennant, shield: [w, h, sign, col] | null, shieldDraw(ctx), sign (Waffenrock), capeCol, tattered, sleeve, scabbard,
//      weapon 'spear': spearAng, spearLen, spearCol, spearTip(ctx, x, y, ang); weapon 'sword': blade(ctx, x0, y0, x1, y1) }
function rigRider(ctx, col, o) {
  const skin = o.skin || skinOf();
  const sleeve = o.sleeve || col.main;
  if (o.capeCol !== null) fdCape(ctx, o.capeCol || col, o.tattered);
  if (o.tail) o.tail(ctx);
  // Bein im Steigbügel: Knie nach vorn
  rigLeg(ctx, [-0.6, -21.5], [1.6, -8.4], { l1: 7.4, l2: 6.6, armored: o.armored, trouser: o.legCol, boot: o.legCol });
  // hinterer Arm (Zügelhand) hinter dem Schild
  // Schulter tiefer im Rumpf, damit oben am Rücken kein Knubbel herausragt
  rigArm(ctx, [-3, -28.8], [-3, -24.6], { sleeve, armored: o.armored, skin, bend: -1 });
  torso(ctx, -1, -10.5, col, o.kind, [1]);
  if (o.scales) fdScales(ctx, -1, -27, 5, 4.5, 'rgba(20,40,5,0.35)', 0.8);
  if (o.sign) fdTabard(ctx, -1, o.tabardCol || col, o.sign);
  if (o.scabbard !== false) fdScabbard(ctx, -3.5, -21.5, 11);
  if (o.extra) o.extra(ctx);
  rigNeck(ctx, -0.6, -34.6, -32.4, o.armored ? '#9aa3ad' : skin);
  rigHead(ctx, -0.5, -36.8, 0.82, () => o.head(ctx));
  const shoulderCap = () => { if (o.armored) fdPauldron(ctx, sh0[0] + 0.4, sh0[1] - 0.2); };
  if (o.shieldDraw) o.shieldDraw(ctx);
  else if (o.shield !== null) {
    const [sw, sh, ss, sc] = o.shield || [8, 13, 'chevron', col];
    kiteShield(ctx, -7.6, -32.5, sw, sh, sc, ss);
  }
  // Schulter hinter dem Kopf (wie beim Lanzenreiter von der Seite gesehen)
  const sh0 = [-2.4, -31];
  if (o.weapon === 'spear') {
    // Leichter Reiterspeer (Vorbild leichte Reiterei): schräg nach vorn oben, Faust vor der Brust, Ellbogen hinten unten
    const h = [4.6, -30.4], ang = o.spearAng ?? -0.72, ux = Math.cos(ang), uy = Math.sin(ang);
    const L0 = 13, L1 = o.spearLen || 24;
    ffLine(ctx, h[0] - ux * L0, h[1] - uy * L0, h[0] + ux * L1, h[1] + uy * L1, 1.5, o.spearCol || '#8a6038');
    if (o.spearTip) o.spearTip(ctx, h[0] + ux * L1, h[1] + uy * L1, ang);
    else thSpear(ctx, h[0] + ux * L1, h[1] + uy * L1, ang, 0.8, false, null);
    // Faust setzt in Verlängerung des Unterarms an (Handgelenk gerade)
    rigArm(ctx, sh0, h, { sleeve, armored: o.armored, skin, elbow: [-1.2, -25.8] });
    shoulderCap();
    return;
  }
  if (o.weapon === 'sword') {
    // Schwert erhoben, Ellbogen außen unten
    const h = [6.6, -35.4];
    if (o.blade) o.blade(ctx, h[0], h[1] + 1.6, h[0] + 4.2, h[1] - 15);
    else sword(ctx, h[0], h[1] + 1.6, h[0] + 4.2, h[1] - 15);
    rigArm(ctx, sh0, h, { sleeve, armored: o.armored, skin, l1: 5.8, l2: 6, bend: 1, grip: Math.atan2(-16.6, 4.2) + Math.PI / 2 });
    shoulderCap();
    return;
  }
  // Eingelegte Lanze: unter der Achsel, flach nach vorn, Hand vor der Brust
  const ang = -0.03, L = o.lanceLen || 46;
  const x0 = -15, y0 = -27.2, lx = x0 + Math.cos(ang) * L, ly = y0 + Math.sin(ang) * L;
  ffLine(ctx, x0, y0, lx, ly, 2, o.lanceCol || '#d8c49a');
  if (o.lanceStripe) {
    ctx.strokeStyle = o.lanceStripe;
    ctx.lineWidth = 2.1;
    ctx.lineCap = 'butt';
    for (let k = 0; k < 5; k++) {
      const t0 = 0.42 + k * 0.1;
      ctx.beginPath();
      ctx.moveTo(x0 + Math.cos(ang) * L * t0, y0 + Math.sin(ang) * L * t0);
      ctx.lineTo(x0 + Math.cos(ang) * L * (t0 + 0.045), y0 + Math.sin(ang) * L * (t0 + 0.045));
      ctx.stroke();
    }
    ctx.lineCap = 'round';
  }
  if (o.lanceTip) o.lanceTip(ctx, lx, ly, ang);
  else {
    // Stahlspitze
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(ang);
    ctx.fillStyle = steel(ctx, -1, 5, -2, 2);
    ctx.beginPath();
    ctx.moveTo(-0.5, -1.3);
    ctx.lineTo(5, 0);
    ctx.lineTo(-0.5, 1.3);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.4);
    ctx.restore();
  }
  if (o.pennant) {
    // Wimpel mit zwei Zipfeln kurz hinter der Spitze
    const px = lx - Math.cos(ang) * 3, py = ly - Math.sin(ang) * 3;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(ang);
    ctx.fillStyle = cloth(ctx, -9, 0, o.pennant);
    ctx.beginPath();
    ctx.moveTo(0, 0.6);
    ctx.lineTo(-8, 1);
    ctx.quadraticCurveTo(-11, 3.2, -13, 5.6);
    ctx.lineTo(-9.4, 4.2);
    ctx.lineTo(-11, 7);
    ctx.quadraticCurveTo(-6, 4.6, 0, 3.6);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.4);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 0.4;
    ctx.beginPath();
    ctx.moveTo(-1, 2);
    ctx.quadraticCurveTo(-5, 2.4, -8, 4.4);
    ctx.stroke();
    ctx.restore();
  }
  // Lanze unter der Achsel: Oberarm drückt sie an den Körper, Unterarm liegt an der Lanze, Hand vor der Brust
  // Wie beim Lanzenritt: Oberarm hängt von der Schulter herab bis unter die Lanze, Unterarm nach vorn, Faust direkt hinter der Brechscheibe
  const h = [x0 + Math.cos(ang) * 22.4, y0 + Math.sin(ang) * 22.4 + 0.6];
  rigArm(ctx, sh0, h, { sleeve, armored: o.armored, skin, elbow: [-1.8, -24.4], grip: o.fistAlong ? undefined : ang + Math.PI / 2 });
  shoulderCap();
  fdVamplate(ctx, h[0] + 2.4, h[1] - 0.6, ang, col);
}

// ------------------------------------------------------------------ Feindetails (1.10)
// Fell, Schuppen, Muskeln, Zaumzeug und Rüstungsteile als zweite Zeichenlage über den Grundformen.
// Sichtbar vor allem beim Hineinzoomen und in den Fenstern; die Grundform bleibt klar lesbar.

// Zeichnet draw() nur innerhalb einer Ellipse
function fdClip(ctx, cx, cy, rx, ry, rot, draw) {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2);
  ctx.clip();
  draw();
  ctx.restore();
}
// Kurze Haarstriche (Fell, Mähne) in einer Ellipse
function fdFur(ctx, cx, cy, rx, ry, c, n = 40, len = 1.8, seed = 1, ang = 1.2) {
  ctx.strokeStyle = c;
  ctx.lineWidth = 0.35;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let k = 0; k < n; k++) {
    const a = hash(seed * 97 + k) * Math.PI * 2, r = Math.sqrt(hash(seed * 131 + k * 7));
    const x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r;
    const d = ang + (hash(seed + k * 3) - 0.5) * 0.6;
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(d) * len, y + Math.sin(d) * len);
  }
  ctx.stroke();
}
// Schuppenbögen in einer Ellipse
function fdScales(ctx, cx, cy, rx, ry, c, s = 1.5, rot = 0) {
  fdClip(ctx, cx, cy, rx, ry, rot, () => {
    ctx.strokeStyle = c;
    ctx.lineWidth = 0.35;
    for (let y = cy - ry, row = 0; y < cy + ry + s; y += s * 0.8, row++) {
      for (let x = cx - rx + (row % 2) * s; x < cx + rx + s; x += s * 2) {
        ctx.beginPath();
        ctx.arc(x, y, s, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }
  });
}
// Muskelschatten (weicher dunkler Bogen) und Glanzkante
function fdMuscle(ctx, x, y, rx, ry, rot = 0, a = 0.22) {
  const g = ctx.createRadialGradient(x, y, 0.2, x, y, Math.max(rx, ry));
  g.addColorStop(0, `rgba(0,0,0,${a})`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}
function fdRim(ctx, x0, y0, x1, y1, cp, a = 0.45, w = 0.6) {
  ctx.strokeStyle = `rgba(255,255,255,${a})`;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(cp[0], cp[1], x1, y1);
  ctx.stroke();
}
// Pferd: Muskeln, Fellglanz, Mähnensträhnen, Auge, Zaumzeug mit Zügeln (bis zur Reiterhand), Steigbügel
function fdHorse(ctx, coat, mane, col, armored, hand = [5, -26], studs = '#e9c45a') {
  // Muskeln an Schulter, Hinterhand, Hals
  fdMuscle(ctx, 9, -14, 4.5, 5.5, 0.3);
  fdMuscle(ctx, -10, -14, 5, 5.5, -0.2);
  fdMuscle(ctx, 12, -23, 2.5, 5, 0.5, 0.15);
  fdRim(ctx, -12, -20.5, 9, -20.6, [-1, -22.2], 0.35, 0.7);
  fdRim(ctx, 9.5, -21, 15, -30.5, [11, -27], 0.3, 0.6);
  // Fellstruktur
  if (!armored) fdClip(ctx, -0.5, -14.5, 14, 6.4, 0, () => fdFur(ctx, -0.5, -14.5, 14, 6.4, 'rgba(0,0,0,0.12)', 50, 1.4, 3, 0.4));
  // Mähnensträhnen und Stirnlocke
  const ml = shade(mane, 0.35), md = shade(mane, -0.3);
  for (let k = 0; k < 6; k++) {
    const t = k / 5;
    const x = 15.5 - 7.5 * t, y = -32 + 12.5 * t;
    ctx.strokeStyle = k % 2 ? ml : md;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x - 2.5, y + 1, x - 3.2, y + 3.5);
    ctx.stroke();
  }
  ctx.fillStyle = mane;
  ctx.beginPath();
  ctx.moveTo(16.5, -31.5);
  ctx.quadraticCurveTo(18.5, -30.5, 19.5, -28.8);
  ctx.quadraticCurveTo(17.5, -29.5, 16.2, -30);
  ctx.fill();
  // Auge mit Lid und Glanz, Nüster, Maul
  ctx.fillStyle = '#1a1210';
  ctx.beginPath();
  ctx.ellipse(18.6, -28.3, 1.05, 0.8, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.arc(18.9, -28.6, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = shade(coat, -0.45);
  ctx.lineWidth = 0.4;
  ctx.beginPath();
  ctx.arc(18.6, -28.3, 1.4, Math.PI * 1.1, Math.PI * 1.8);
  ctx.moveTo(23.4, -22.9);
  ctx.quadraticCurveTo(22.4, -22.4, 21.6, -22.7);
  ctx.stroke();
  // Zaumzeug in Spielerfarbe mit Nieten, Zügel zur Hand
  ctx.strokeStyle = col.dark;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(16.3, -31);
  ctx.lineTo(19.8, -31.6);
  ctx.moveTo(17.2, -30.2);
  ctx.lineTo(21.8, -25.3);
  ctx.moveTo(20.4, -24.4);
  ctx.lineTo(23.7, -24.6);
  ctx.stroke();
  ctx.fillStyle = studs;
  for (const [sx, sy] of [[18.1, -31.3], [19.5, -27.8], [21, -26.1], [22.2, -24.5]]) {
    ctx.beginPath();
    ctx.arc(sx, sy, 0.45, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#2a1a0e';
  ctx.lineWidth = 0.55;
  ctx.beginPath();
  ctx.moveTo(21.6, -24.2);
  ctx.quadraticCurveTo(13, -19, hand[0], hand[1]);
  ctx.stroke();
  // Hufe mit Glanz
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (const hx of [-6, 10.5]) ctx.fillRect(hx - 0.6, 2.7, 1.2, 0.5);
  // Steigbügel
  ctx.strokeStyle = '#4b5058';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(0.3, -12);
  ctx.lineTo(0.6, -6.5);
  ctx.stroke();
  ctx.fillStyle = steel(ctx, -1, 2, -7, -5);
  ctx.beginPath();
  ctx.moveTo(-0.9, -6.6);
  ctx.lineTo(2.1, -6.6);
  ctx.lineTo(1.6, -5.4);
  ctx.lineTo(-0.4, -5.4);
  ctx.closePath();
  ctx.fill();
}
// Detailliertes Schlachtross (1.10): Anatomie mit Gelenken, Muskelschatten, Mähnensträhnen, Zaumzeug.
// Gleicher Rahmen wie horse(): Rücken bei y ≈ −21, Hufe bei y ≈ +3, Kopf rechts oben.
// opts: { armored, barding (Farbe der Schabracke oder null), eyes (Leuchtfarbe), flameMane, chanfron }
function horse2(ctx, coat, mane, col, opts = {}) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const light = shade(coat, 0.3), dark = shade(coat, -0.4), far = shade(coat, -0.5);
  // Bein mit Gelenken: Oberarm/Unterschenkel, Knie/Sprunggelenk, Röhre, Fessel, Huf
  const leg = (pts, w, c) => {
    ctx.strokeStyle = 'rgba(20,14,10,0.85)';
    ctx.lineWidth = w + 1;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]);
    ctx.stroke();
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.stroke();
    // Gelenkknubbel
    ctx.fillStyle = c;
    for (const p of pts.slice(1, -1)) {
      ctx.beginPath();
      ctx.arc(p[0], p[1], w * 0.62, 0, Math.PI * 2);
      ctx.fill();
    }
    const h = pts[pts.length - 1];
    ctx.fillStyle = '#2a2420';
    ctx.beginPath();
    ctx.moveTo(h[0] - 1.5, h[1] - 0.6);
    ctx.lineTo(h[0] + 1.4, h[1] - 0.6);
    ctx.lineTo(h[0] + 2, h[1] + 1.4);
    ctx.lineTo(h[0] - 1.6, h[1] + 1.4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.fillRect(h[0] - 0.9, h[1] - 0.2, 1.6, 0.5);
  };
  // ferne Beine
  leg([[7, -11], [8, -5.5], [8.4, 0], [9.2, 2.2]], 2.6, far);
  leg([[-9, -12], [-11.5, -6], [-10, 0], [-9.6, 2.2]], 2.8, far);
  // Schweif mit Strähnen
  ctx.fillStyle = grad(ctx, -21, -13, shade(mane, 0.2), mane);
  ctx.beginPath();
  ctx.moveTo(-13.5, -19.5);
  ctx.quadraticCurveTo(-20, -18, -21, -10);
  ctx.quadraticCurveTo(-21.5, -4, -19, -1);
  ctx.quadraticCurveTo(-18.5, -7, -16.5, -11);
  ctx.quadraticCurveTo(-15, -14, -13, -16);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.6);
  ctx.strokeStyle = shade(mane, 0.45);
  ctx.lineWidth = 0.4;
  for (let k = 0; k < 4; k++) {
    ctx.beginPath();
    ctx.moveTo(-14.5 - k * 0.6, -18.5 + k * 0.6);
    ctx.quadraticCurveTo(-19.5 + k * 0.4, -14, -19.5 + k * 0.6, -3 - k);
    ctx.stroke();
  }
  // Rumpf: Widerrist, Rücken, Kruppe, Hinterhand, Bauch, Brust
  const body = () => {
    ctx.beginPath();
    ctx.moveTo(9, -21);
    ctx.quadraticCurveTo(0, -20, -6, -21);
    ctx.quadraticCurveTo(-12, -22.5, -14.5, -19);
    ctx.quadraticCurveTo(-16.5, -15, -14, -10.5);
    ctx.quadraticCurveTo(-12.5, -8.5, -9, -9);
    ctx.quadraticCurveTo(-1, -7.6, 6, -8.6);
    ctx.quadraticCurveTo(11.5, -9, 13.5, -13);
    ctx.quadraticCurveTo(14.5, -17, 12, -19.5);
    ctx.closePath();
  };
  const g = ctx.createLinearGradient(0, -23, 0, -8);
  g.addColorStop(0, light);
  g.addColorStop(0.5, coat);
  g.addColorStop(1, dark);
  ctx.fillStyle = g;
  body();
  ctx.fill();
  outline(ctx, 0.9);
  ctx.save();
  body();
  ctx.clip();
  // Muskelschatten: Schulter, Hinterhand, Bauchlinie, Rippen
  fdMuscle(ctx, 9.5, -13, 4, 5.5, 0.4, 0.28);
  fdMuscle(ctx, -11, -13.5, 5, 5.5, -0.3, 0.26);
  fdMuscle(ctx, -1, -9.5, 9, 2, 0, 0.2);
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 0.5;
  for (let k = 0; k < 3; k++) {
    ctx.beginPath();
    ctx.arc(1 + k * 2.4, -12, 4, Math.PI * 1.05, Math.PI * 1.45);
    ctx.stroke();
  }
  // Apfelschimmel: helle Flecken im Fell
  if (opts.dapple) {
    ctx.strokeStyle = 'rgba(90,90,105,0.35)';
    ctx.lineWidth = 0.35;
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (let k = 0; k < 16; k++) {
      ctx.beginPath();
      ctx.arc(-13 + hash(k * 7 + 2) * 25, -19 + hash(k * 13 + 5) * 9, 0.7 + hash(k) * 0.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
  // Glanz auf Kruppe und Schulter
  shine(ctx, -10, -18.5, 3.5, 1.4, 0.22);
  shine(ctx, 8, -17, 2, 1.2, 0.18);
  ctx.restore();
  // Hals mit Kehle und Kopf
  const neck = () => {
    ctx.beginPath();
    ctx.moveTo(6, -20.5);
    ctx.quadraticCurveTo(10, -29, 15.5, -33);
    ctx.quadraticCurveTo(17.5, -34.5, 19.2, -33);
    ctx.quadraticCurveTo(21.5, -29.5, 25.2, -25.6);
    ctx.quadraticCurveTo(26.4, -23.5, 24.6, -21.9);
    ctx.quadraticCurveTo(22.5, -21.2, 20.6, -22.8);
    ctx.quadraticCurveTo(18.6, -24.5, 17.8, -24.3);
    ctx.quadraticCurveTo(15.5, -20, 13.6, -13.5);
    ctx.closePath();
  };
  ctx.fillStyle = grad(ctx, 6, 26, light, coat);
  neck();
  ctx.fill();
  outline(ctx, 0.9);
  ctx.save();
  neck();
  ctx.clip();
  fdMuscle(ctx, 11, -22, 3, 6, 0.6, 0.22);
  fdMuscle(ctx, 18.5, -27.2, 2.6, 2.4, 0, 0.25); // Ganasche
  fdRim(ctx, 8.5, -24, 15.5, -32.5, [11, -30], 0.35, 0.7);
  fdRim(ctx, 19.6, -32, 24.6, -25.5, [22.5, -28.5], 0.4, 0.5); // Nasenrücken
  ctx.restore();
  // Ohren
  for (const [ex, a] of [[16, 1], [17.6, 0]]) {
    ctx.fillStyle = a ? dark : shade(coat, -0.15);
    ctx.beginPath();
    ctx.moveTo(ex - 0.8, -32.8);
    ctx.quadraticCurveTo(ex - 0.2, -36.5, ex + 0.8, -36.8);
    ctx.quadraticCurveTo(ex + 1.3, -34.5, ex + 1.1, -32.4);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.4);
  }
  // Auge mit Glanz, Nüster, Maul
  const eyes = opts.eyes;
  ctx.fillStyle = eyes || '#1a1210';
  ctx.beginPath();
  ctx.ellipse(19.2, -29.6, 1, 0.75, -0.5, 0, Math.PI * 2);
  ctx.fill();
  if (eyes) ffGlow(ctx, 19.2, -29.6, 2.2, eyes, 'rgba(0,0,0,0)');
  else {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.arc(19.5, -29.9, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = shade(coat, -0.5);
  ctx.lineWidth = 0.45;
  ctx.beginPath();
  ctx.arc(19.2, -29.6, 1.35, Math.PI * 1.05, Math.PI * 1.75);
  ctx.stroke();
  ctx.fillStyle = shade(coat, -0.55);
  ctx.beginPath();
  ctx.ellipse(24.6, -24.3, 0.7, 0.45, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(25.4, -22.4);
  ctx.quadraticCurveTo(24, -22, 22.6, -22.5);
  ctx.stroke();
  // Mähne in Strähnen, Stirnschopf
  const lock = (x0, y0, x1, y1, w, c) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(x0 - w, y0 + 1.5, x1, y1);
    ctx.quadraticCurveTo(x0 - w * 0.2, y0 + 1, x0 + w * 0.8, y0 + 0.4);
    ctx.closePath();
    ctx.fill();
  };
  const ml = shade(mane, 0.35);
  for (let k = 0; k < 7; k++) {
    const t = k / 6;
    const x = 16 - 9 * t, y = -33.2 + 12.5 * t;
    lock(x, y, x - 3.8, y + 4.2, 2.2, k % 2 ? mane : shade(mane, -0.2));
    ctx.strokeStyle = ml;
    ctx.lineWidth = 0.35;
    ctx.beginPath();
    ctx.moveTo(x - 0.3, y + 0.4);
    ctx.quadraticCurveTo(x - 2, y + 1.6, x - 3.2, y + 3.6);
    ctx.stroke();
  }
  lock(17.6, -33.8, 20.2, -30.5, -1.2, mane);
  if (opts.flameMane) ffFlames(ctx, [[15, -33], [12.5, -31], [10, -28], [8, -25], [-19.5, -10], [-20, -4]], opts.flameMane, 2.6);
  // nahe Beine: Vorderbein mit Knie, Hinterbein mit Sprunggelenk
  leg([[10.5, -11.5], [11.6, -5.2], [11.4, 0], [12.4, 2.2]], 3, shade(coat, -0.12));
  leg([[-10.5, -12.5], [-13, -5.8], [-11.2, 0], [-10.8, 2.2]], 3.2, shade(coat, -0.15));
  // Muskel am Unterarm und Gaskin
  fdMuscle(ctx, 11, -8.5, 1.6, 2.6, 0.1, 0.25);
  fdMuscle(ctx, -12, -9.5, 1.8, 3, -0.3, 0.25);
  // Fesselbehang (Kaltblut) oder Rauch an den Hufen
  for (const [fx, fy] of [[11.6, 1], [-11, 1]]) {
    if (opts.smoke) {
      ctx.fillStyle = 'rgba(200,180,230,0.35)';
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        ctx.arc(fx - 2 + k * 2, fy + 1.4 - k * 0.4, 1.4 + k * 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (opts.feather) {
      ctx.fillStyle = opts.feather;
      ctx.beginPath();
      ctx.moveTo(fx - 1.6, fy - 2);
      ctx.quadraticCurveTo(fx - 2.6, fy + 0.6, fx - 1.4, fy + 1.6);
      ctx.lineTo(fx + 1.4, fy + 1.6);
      ctx.quadraticCurveTo(fx + 0.6, fy, fx + 1.2, fy - 2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.25)';
      ctx.lineWidth = 0.3;
      ctx.beginPath();
      for (const d of [-1, 0, 1]) {
        ctx.moveTo(fx + d * 0.6, fy - 1.4);
        ctx.lineTo(fx + d * 0.8, fy + 1.4);
      }
      ctx.stroke();
    }
  }
  // Zaumzeug in Spielerfarbe mit Nieten
  ctx.strokeStyle = col.dark;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(16.6, -32.6);
  ctx.lineTo(20.2, -33.2);
  ctx.moveTo(17.2, -31.8);
  ctx.quadraticCurveTo(19, -27, 18.6, -24.6);
  ctx.moveTo(21.4, -27.3);
  ctx.lineTo(24.8, -25.6);
  ctx.moveTo(18.6, -24.8);
  ctx.lineTo(22.8, -23.2);
  ctx.stroke();
  ctx.fillStyle = '#e9c45a';
  for (const [sx, sy] of [[18.4, -32.9], [18.3, -28.4], [22.9, -26.5], [20.7, -24]]) {
    ctx.beginPath();
    ctx.arc(sx, sy, 0.42, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = steel(ctx, 22, 24, -24, -22);
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.arc(23.2, -22.9, 0.8, 0, Math.PI * 2);
  ctx.stroke();
  if (opts.armored) {
    // Schabracke mit Wappenrand und Fransen
    const bc = opts.barding || col;
    ctx.fillStyle = opts.mail ? steel(ctx, -16, 14, -22, -2) : cloth(ctx, -16, 14, bc);
    ctx.beginPath();
    ctx.moveTo(-15, -19);
    ctx.quadraticCurveTo(-11, -22.5, -5, -21.3);
    ctx.lineTo(9, -21.4);
    ctx.quadraticCurveTo(14.5, -19, 14.4, -13);
    ctx.lineTo(14.6, -3.8);
    // Saum: Zacken, zerfetzt (Hexer) mit unregelmäßigen Fetzen
    for (let k = 0; k <= 8; k++) ctx.lineTo(14.6 - k * 3.75, opts.tattered ? -3.8 + hash(k * 5 + 1) * 3.4 : k % 2 ? -1.6 : -3.8);
    ctx.lineTo(-16, -4.5);
    ctx.quadraticCurveTo(-16.8, -13, -15, -19);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.8);
    if (opts.mail) {
      // Kettenhemd: Ringreihen, versetzt, mit Glanz oben
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = 'rgba(30,32,38,0.38)';
      ctx.lineWidth = 0.3;
      for (let row = 0, y = -21.6; y < -1; y += 1.15, row++) {
        for (let x = -16.4 + (row % 2) * 0.75; x < 15.4; x += 1.5) {
          ctx.beginPath();
          ctx.arc(x, y, 0.62, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(-16, -21.6, 31, 4);
      ctx.restore();
      // Saum aus Leder
      ctx.strokeStyle = '#3b2616';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let k = 0; k <= 8; k++) ctx[k ? 'lineTo' : 'moveTo'](14.6 - k * 3.75, k % 2 ? -1.6 : -3.8);
      ctx.stroke();
    }
    if (!opts.mail) {
    // Faltenwurf
    ctx.strokeStyle = 'rgba(0,0,0,0.2)';
    ctx.lineWidth = 0.6;
    for (const fx of [-11, -5, 2, 8.5]) {
      ctx.beginPath();
      ctx.moveTo(fx, -18);
      ctx.quadraticCurveTo(fx - 1, -10, fx - 0.4, -4.4);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    for (const fx of [-8, -1.5, 5.5]) {
      ctx.beginPath();
      ctx.moveTo(fx, -18.5);
      ctx.quadraticCurveTo(fx - 0.8, -11, fx - 0.2, -4.6);
      ctx.stroke();
    }
    ctx.strokeStyle = '#e9c45a';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-16, -6.4);
    ctx.lineTo(14.6, -6);
    ctx.stroke();
    ctx.fillStyle = opts.tattered ? '#a3e635' : '#f2d06a';
    for (let k = 0; k <= 8; k++) {
      if (opts.tattered && k % 3) continue;
      ctx.beginPath();
      ctx.arc(14.6 - k * 3.75, opts.tattered ? -3.8 + hash(k * 5 + 1) * 3.4 : k % 2 ? -1.6 : -3.8, 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
    }
    // Rosspanzer am Hals (Kanz) und Rossstirn mit Dorn
    ctx.fillStyle = steel(ctx, 9, 18, -32, -20);
    ctx.beginPath();
    ctx.moveTo(8, -21.5);
    ctx.quadraticCurveTo(11, -29, 15.6, -32.6);
    ctx.lineTo(17.4, -31);
    ctx.quadraticCurveTo(14, -25, 13.6, -19);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.5);
    ctx.strokeStyle = 'rgba(20,20,25,0.55)';
    ctx.lineWidth = 0.4;
    for (let k = 1; k < 4; k++) {
      ctx.beginPath();
      ctx.moveTo(8.6 + k * 1.8, -22.5 - k * 2.6);
      ctx.lineTo(13.8 + k * 0.6, -20.5 - k * 2.9);
      ctx.stroke();
    }
    ctx.fillStyle = steel(ctx, 17, 25, -33, -23);
    ctx.beginPath();
    ctx.moveTo(17, -32.6);
    ctx.lineTo(20.2, -33.6);
    ctx.lineTo(25.2, -25.8);
    ctx.lineTo(23.4, -24.2);
    ctx.lineTo(19.6, -28);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.5);
    shine(ctx, 20.5, -31, 0.8, 1.6, 0.6);
    if (opts.emblem !== false) {
      // Wappenschild mit Löwe auf der Flanke
      ctx.fillStyle = '#f2d06a';
      ctx.beginPath();
      ctx.moveTo(-8.5, -17);
      ctx.lineTo(-2.5, -17);
      ctx.lineTo(-2.5, -12);
      ctx.quadraticCurveTo(-5.5, -9, -8.5, -12);
      ctx.closePath();
      ctx.fill();
      outline(ctx, 0.5);
      ctx.fillStyle = col.dark;
      ctx.beginPath();
      ctx.moveTo(-6.6, -11.6);
      ctx.lineTo(-6.2, -14);
      ctx.lineTo(-7, -15.6);
      ctx.lineTo(-5.4, -16.4);
      ctx.lineTo(-4.4, -15.2);
      ctx.lineTo(-4.8, -14.2);
      ctx.lineTo(-3.8, -13);
      ctx.lineTo(-4.4, -11.6);
      ctx.closePath();
      ctx.fill();
    }
    if (opts.chanfron) opts.chanfron(ctx);
    else {
      ctx.fillStyle = steel(ctx, 19, 22, -37, -33);
      ctx.beginPath();
      ctx.moveTo(19.4, -33.4);
      ctx.lineTo(20.6, -37.4);
      ctx.lineTo(21.2, -33);
      ctx.closePath();
      ctx.fill();
      outline(ctx, 0.4);
    }
  } else {
    // Satteldecke mit Borte und Sattel mit Gurt
    ctx.fillStyle = cloth(ctx, -9, 7, col);
    ctx.beginPath();
    ctx.moveTo(-9, -21.4);
    ctx.lineTo(7, -21.4);
    ctx.quadraticCurveTo(7.6, -16, 6.2, -11);
    ctx.lineTo(-8, -11);
    ctx.quadraticCurveTo(-9.6, -16, -9, -21.4);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.7);
    ctx.strokeStyle = '#e9c45a';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(-8.2, -12.4);
    ctx.lineTo(6.4, -12.4);
    ctx.stroke();
    ctx.fillStyle = grad(ctx, -7, 5, '#9a6a3a', '#3e2614');
    ctx.beginPath();
    ctx.moveTo(-7.4, -21.6);
    ctx.quadraticCurveTo(-8.6, -24.5, -6.8, -24.8);
    ctx.quadraticCurveTo(-1, -21.4, 3.4, -22.2);
    ctx.quadraticCurveTo(5, -25.6, 6.2, -23.4);
    ctx.quadraticCurveTo(5.4, -20.8, 4.6, -20.6);
    ctx.lineTo(-6.6, -20.6);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.5);
    ctx.fillStyle = '#3b2616';
    ctx.fillRect(-0.6, -20.6, 1.8, 10);
  }
}

// Wehender Umhang des Reiters über dem Pferderücken (zerfetzt: Hexer)
function fdCape(ctx, col, tattered = false) {
  ctx.fillStyle = cloth(ctx, -16, -2, { light: shade(col.main, 0.15), main: col.dark, dark: shade(col.dark, -0.4) });
  ctx.beginPath();
  ctx.moveTo(-2.5, -33);
  ctx.quadraticCurveTo(-9, -31, -15, -24);
  for (let k = 0; k <= 4; k++) ctx.lineTo(-15 + k * 2, -22 + (tattered ? hash(k * 3 + 1) * 3 : (k % 2) * 1.2));
  ctx.quadraticCurveTo(-5, -24, 0.5, -29);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.6);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 0.4;
  ctx.beginPath();
  ctx.moveTo(-4, -31);
  ctx.quadraticCurveTo(-9, -27, -12, -22.5);
  ctx.moveTo(-2, -30);
  ctx.quadraticCurveTo(-6, -26, -8, -22.2);
  ctx.stroke();
}
// Zügel vom Gebiss bis zur Reiterhand
function fdReins(ctx, hand, c = '#2a1a0e') {
  ctx.strokeStyle = c;
  ctx.lineWidth = 0.55;
  ctx.beginPath();
  ctx.moveTo(23, -23.2);
  ctx.quadraticCurveTo(14, -19.5, hand[0], hand[1]);
  ctx.stroke();
}
// Gepanzertes Reiterbein mit Schiene und Stiefel im Steigbügel
function fdRiderLeg(ctx, armored, cloth = '#5a4636') {
  const fill = armored ? steel(ctx, -3, 3, -22, -6) : grad(ctx, -3, 2, shade(cloth, 0.2), shade(cloth, -0.3));
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(-2.8, -22);
  ctx.quadraticCurveTo(1.6, -20.5, 2.2, -16);
  ctx.lineTo(1.6, -8.2);
  ctx.lineTo(-1, -8.2);
  ctx.lineTo(-1.6, -15.5);
  ctx.quadraticCurveTo(-3.4, -18, -2.8, -22);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.6);
  if (armored) {
    // Kniebuckel
    ctx.fillStyle = steel(ctx, -1, 3, -17, -13);
    ctx.beginPath();
    ctx.arc(0.8, -15.5, 1.7, 0, Math.PI * 2);
    ctx.fill();
    outline(ctx, 0.4);
    shine(ctx, 0.3, -16, 0.5, 0.8, 0.7);
  }
  // Stiefel/Sabaton im Bügel
  ctx.fillStyle = armored ? steel(ctx, -2, 4, -9, -5) : grad(ctx, -2, 4, '#7a5236', '#2e1d12');
  ctx.beginPath();
  ctx.moveTo(-1.2, -8.6);
  ctx.lineTo(1.8, -8.6);
  ctx.quadraticCurveTo(3.8, -7.6, 3.6, -6.2);
  ctx.lineTo(-1.2, -6.2);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.5);
}
// Waffenrock mit Wappen über dem Oberkörper des Reiters (Wappen: Löwe, Totenkopf, Drache …)
function fdTabard(ctx, x, col, sign) {
  ctx.fillStyle = cloth(ctx, x - 5, x + 5, col);
  ctx.beginPath();
  ctx.moveTo(x - 4.2, -31.5);
  ctx.lineTo(x + 4.2, -31.5);
  ctx.lineTo(x + 5, -21);
  ctx.lineTo(x + 2.5, -18.5);
  ctx.lineTo(x, -20);
  ctx.lineTo(x - 2.5, -18.5);
  ctx.lineTo(x - 5, -21);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.6);
  ctx.strokeStyle = '#e9c45a';
  ctx.lineWidth = 0.5;
  ctx.stroke();
  // gestickter Rand
  ctx.setLineDash([0.5, 0.6]);
  ctx.strokeStyle = 'rgba(255,240,180,0.8)';
  ctx.lineWidth = 0.35;
  ctx.beginPath();
  ctx.moveTo(x - 3.6, -30.8);
  ctx.lineTo(x + 3.6, -30.8);
  ctx.lineTo(x + 4.3, -21.4);
  ctx.moveTo(x - 3.6, -30.8);
  ctx.lineTo(x - 4.3, -21.4);
  ctx.stroke();
  ctx.setLineDash([]);
  // Faltenwurf
  ctx.strokeStyle = 'rgba(0,0,0,0.2)';
  ctx.lineWidth = 0.4;
  ctx.beginPath();
  ctx.moveTo(x - 2.6, -24);
  ctx.lineTo(x - 2.4, -19.5);
  ctx.moveTo(x + 2.6, -24);
  ctx.lineTo(x + 2.4, -19.5);
  ctx.stroke();
  ctx.fillStyle = '#f2d06a';
  if (sign === 'lion') {
    // steigender Löwe mit Krone, Mähne und Schwanz
    ctx.beginPath();
    ctx.moveTo(x - 1.8, -23.6);
    ctx.lineTo(x - 1.2, -26);
    ctx.lineTo(x - 2.8, -27.6);
    ctx.lineTo(x - 1.6, -28.2);
    ctx.lineTo(x - 0.4, -29.6);
    ctx.lineTo(x + 1.2, -28.8);
    ctx.lineTo(x + 0.9, -27.6);
    ctx.lineTo(x + 2.4, -26.6);
    ctx.lineTo(x + 1.6, -25.8);
    ctx.lineTo(x + 2, -23.6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#f2d06a';
    ctx.lineWidth = 0.4;
    ctx.beginPath();
    ctx.moveTo(x + 1.8, -24.4);
    ctx.quadraticCurveTo(x + 3.6, -25, x + 3, -27);
    ctx.stroke();
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(x + 0.4, -28.9, 0.6, 0.5);
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.moveTo(x - 1, -29.6);
    ctx.lineTo(x - 0.8, -30.5);
    ctx.lineTo(x - 0.3, -30);
    ctx.lineTo(x + 0.2, -30.6);
    ctx.lineTo(x + 0.5, -29.6);
    ctx.closePath();
    ctx.fill();
  } else if (sign === 'skull') ffSkull(ctx, x, -25.5, 1.8, '#a3e635');
  else if (sign === 'flame') ffFlames(ctx, [[x, -22.5]], '#fb923c', 2.6);
  // Gürtel mit Schnalle
  ctx.fillStyle = '#3b2616';
  ctx.fillRect(x - 4.4, -22.8, 8.8, 1.3);
  ctx.fillStyle = '#e9c45a';
  ctx.fillRect(x - 0.7, -23, 1.4, 1.7);
}
// Schulterstück (Pauldron) mit Rand
function fdPauldron(ctx, x, y, r = 3.4) {
  ctx.fillStyle = steel(ctx, x - r, x + r, y - r, y + r);
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.8, -0.2, Math.PI * 0.9, Math.PI * 2.1);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.5);
  ctx.strokeStyle = 'rgba(30,30,35,0.6)';
  ctx.lineWidth = 0.4;
  ctx.beginPath();
  ctx.ellipse(x, y + 0.6, r * 0.8, r * 0.55, -0.2, Math.PI, Math.PI * 2);
  ctx.stroke();
  shine(ctx, x - r * 0.4, y - r * 0.3, r * 0.3, r * 0.18, 0.7);
}
// Schwert in der Scheide am Gürtel
function fdScabbard(ctx, x, y, len = 12) {
  ffLine(ctx, x, y, x - len * 0.55, y + len * 0.8, 1.6, '#3b2616');
  ctx.fillStyle = '#e9c45a';
  ctx.fillRect(x - 0.4, y - 3, 0.8, 3);
  ctx.fillRect(x - 1.8, y - 0.6, 3.6, 0.8);
  ctx.beginPath();
  ctx.arc(x, y - 3.3, 0.7, 0, Math.PI * 2);
  ctx.fill();
}
// Brechscheibe (Vamplate) an der Lanze
function fdVamplate(ctx, x, y, ang, col) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.fillStyle = steel(ctx, -2, 3, -3, 3);
  ctx.beginPath();
  ctx.moveTo(0, -0.8);
  ctx.lineTo(3.4, -3);
  ctx.lineTo(3.4, 3);
  ctx.lineTo(0, 0.8);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.4);
  ctx.restore();
}

// ------------------------------------------------------------------ Figuren der Völker
// Wikinger, Hexer und Drachenmenschen haben dieselben Rollen wie das Königreich, aber eigene Figuren.
// Die Entwicklung ist sichtbar wie beim Königreich: Stufe 1–2 neue Ausrüstung, Stufe 3 Wahl A/B,
// Stufe 4 schwerere, dunklere Rüstung, Stufe 5 Glanz und Leuchten.

// Schaft/Stab mit Umriss (optional gebogen über Kontrollpunkt cp)
function ffLine(ctx, x0, y0, x1, y1, w, c, cp = null) {
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(20,14,10,0.85)';
  ctx.lineWidth = w + 1;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  if (cp) ctx.quadraticCurveTo(cp[0], cp[1], x1, y1);
  else ctx.lineTo(x1, y1);
  ctx.stroke();
  ctx.strokeStyle = c;
  ctx.lineWidth = w;
  ctx.stroke();
}
function ffWood() {
  return FIGST.stage >= 4 ? '#4a3626' : '#8a5a30';
}
// Leuchtende Kugel (Magie, Glut, Irrlicht)
function ffGlow(ctx, x, y, r, inner, outer) {
  const g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.3, inner);
  g.addColorStop(1, outer);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
// Bartaxt-Kopf am Schaftende (x, y); ang = Richtung des Schafts, Klinge zeigt nach links vom Schaft; two = Doppelaxt
function ffAxe(ctx, x, y, ang, s = 1, two = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.scale(s, s);
  const blade = (dir) => {
    ctx.fillStyle = steel(ctx, -5, 6, -9 * dir, 0);
    ctx.beginPath();
    ctx.moveTo(-2.2, -1.3 * dir);
    ctx.lineTo(2.2, -1.3 * dir);
    ctx.quadraticCurveTo(3, -4 * dir, 6, -8 * dir);
    ctx.quadraticCurveTo(0.5, -10 * dir, -5.5, -7.6 * dir);
    ctx.quadraticCurveTo(-3, -4 * dir, -2.2, -1.3 * dir);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.6);
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(5.2, -7.6 * dir);
    ctx.quadraticCurveTo(0.4, -9.2 * dir, -4.6, -7.2 * dir);
    ctx.stroke();
  };
  blade(1);
  if (two) blade(-1);
  ctx.fillStyle = '#3a3f45';
  ctx.fillRect(-2.4, -1.5, 4.8, 3);
  ctx.restore();
}
// Runder Wikingerschild aus Planken, Viertel in Spielerfarbe, Eisenbuckel (Stufe 5: Goldrand)
function ffVikingShield(ctx, x, y, r, col) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#9a6a3a';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = col.main;
  for (const a of [0, Math.PI]) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, r, a - Math.PI / 4, a + Math.PI / 4);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(40,24,10,0.45)';
  ctx.lineWidth = 0.5;
  for (let k = -r + 2; k < r; k += 2.4) {
    ctx.beginPath();
    ctx.moveTo(k, -Math.sqrt(Math.max(0, r * r - k * k)));
    ctx.lineTo(k, Math.sqrt(Math.max(0, r * r - k * k)));
    ctx.stroke();
  }
  ctx.strokeStyle = FIGST.stage >= 5 ? '#facc15' : FIGST.stage >= 2 ? '#6b7280' : '#5a3a1e';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(0, 0, r - 0.4, 0, Math.PI * 2);
  ctx.stroke();
  outline(ctx, 0.6);
  ctx.fillStyle = steel(ctx, -2, 2, -2, 2);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
  ctx.fill();
  outline(ctx, 0.5);
  ctx.restore();
}
// Wikingerhelm: Eisenkappe mit Nasal, Hörner (ab Stufe 5 goldene Spitzen)
function ffHornHelm(ctx, x, y, horns = true) {
  ctx.fillStyle = steel(ctx, x - 5, x + 5, y - 7, y);
  ctx.beginPath();
  ctx.moveTo(x - 4.8, y - 0.5);
  ctx.quadraticCurveTo(x - 4.8, y - 7, x, y - 7.4);
  ctx.quadraticCurveTo(x + 4.8, y - 7, x + 4.8, y - 0.5);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.7);
  ctx.fillStyle = '#8f99a4';
  ctx.fillRect(x + 1.2, y - 0.8, 1.1, 4.2);
  ctx.fillStyle = FIGST.stage >= 5 ? '#facc15' : '#a16207';
  ctx.fillRect(x - 4.8, y - 1.3, 9.6, 1);
  shine(ctx, x - 2, y - 4.6, 1, 1.8);
  if (horns) factionHorns(ctx, x, y - 1, 1.05);
}
// Geflochtene Zöpfe (Schildmaid, Walküre)
// sides: welche Zöpfe (−1 links, 1 rechts), cap: Haarkappe oben
function ffBraids(ctx, x, y, c = '#e0b04a', sides = [-1, 1], cap = true) {
  ctx.strokeStyle = c;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (const sx of sides) {
    ctx.beginPath();
    ctx.moveTo(x + sx * 3.6, y);
    ctx.quadraticCurveTo(x + sx * 4.6, y + 5, x + sx * 3.4, y + 9);
    ctx.stroke();
  }
  if (!cap) return;
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.arc(x, y - 1.5, 4.5, Math.PI, 0);
  ctx.fill();
}
// Fellumhang über den Schultern
function ffFur(ctx, x, y, w = 7.5, c = '#7a5a3a') {
  ctx.fillStyle = grad(ctx, x - w, x + w, shade(c, 0.25), shade(c, -0.3));
  ctx.beginPath();
  ctx.moveTo(x - w, y + 2);
  ctx.quadraticCurveTo(x - w, y - 3, x - 3, y - 4);
  ctx.lineTo(x + 3, y - 4);
  ctx.quadraticCurveTo(x + w, y - 3, x + w, y + 2);
  for (let k = w; k >= -w; k -= 2.5) ctx.lineTo(x + k, y + 2 + (Math.abs(k) % 5 < 2.5 ? 1.6 : 0));
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.6);
}
// Wolf von der Seite (Reittier und Fenriswolf), Maßstab wie das Pferd (Rücken bei y ≈ −21)
function ffWolf(ctx, coat, armored, eyes = '#fde047') {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const dark = shade(coat, -0.45), light = shade(coat, 0.35);
  const bodyPath = () => {
    ctx.moveTo(-14, -14);
    ctx.quadraticCurveTo(-14, -21, -6, -20.5);
    ctx.quadraticCurveTo(4, -22, 11, -21);
    ctx.quadraticCurveTo(15, -18, 13, -11);
    ctx.quadraticCurveTo(9, -7, 3, -8.5);
    ctx.lineTo(-8, -8.5);
    ctx.quadraticCurveTo(-14, -9, -14, -14);
    ctx.closePath();
  };
  // Umriss nur außerhalb des Rumpfs (Teile, die in den Körper übergehen, ohne Trennstrich)
  const outlineOutside = (path, w) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(-60, -60, 120, 120);
    bodyPath();
    ctx.clip('evenodd');
    ctx.beginPath();
    path();
    outline(ctx, w);
    ctx.restore();
  };
  // Beine nach Wolfgangs Wolf-Vorbild (blaue Linien): Vorderbein fast gerade, leicht nach vorn geneigt;
  // Hinterbein mit kräftigem Oberschenkel, Sprunggelenk spitz nach hinten, Mittelfuß senkrecht, Pfote nach vorn
  const hindLeg = (dx, c, near) => {
    ctx.save();
    ctx.translate(dx, 0);
    const path = () => {
      ctx.moveTo(-6.3, -13.2);
      ctx.quadraticCurveTo(-3.2, -9.2, -6.4, -5);
      ctx.quadraticCurveTo(-9, -2.6, -10.6, -1);
      ctx.lineTo(-10.6, 2.2);
      ctx.quadraticCurveTo(-8.4, 2.4, -7.8, 3.2);
      ctx.quadraticCurveTo(-7.6, 4, -8.8, 4);
      ctx.lineTo(-12.8, 4);
      ctx.quadraticCurveTo(-13.2, 2.6, -12.8, 0.6);
      ctx.lineTo(-13.8, -2.6);
      ctx.quadraticCurveTo(-11, -5.6, -11.6, -10);
      ctx.quadraticCurveTo(-10, -14.6, -6.3, -13.2);
      ctx.closePath();
    };
    ctx.fillStyle = c;
    ctx.beginPath();
    path();
    ctx.fill();
    if (near) outlineOutside(path, 0.7);
    else outline(ctx, 0.7);
    ctx.restore();
  };
  const foreLeg = (dx, c, near) => {
    ctx.save();
    ctx.translate(dx, 0);
    const path = () => {
      ctx.moveTo(5.6, -12);
      ctx.lineTo(7.6, -0.4);
      ctx.lineTo(7.8, 4);
      ctx.lineTo(11.4, 4);
      ctx.quadraticCurveTo(12, 3.2, 11, 2.8);
      ctx.lineTo(10, 2.6);
      ctx.lineTo(10.2, -0.4);
      ctx.lineTo(10, -12);
      ctx.quadraticCurveTo(8, -14.6, 5.6, -12);
      ctx.closePath();
    };
    ctx.fillStyle = c;
    ctx.beginPath();
    path();
    ctx.fill();
    if (near) outlineOutside(path, 0.7);
    else outline(ctx, 0.7);
    ctx.restore();
  };
  hindLeg(2.6, shade(coat, -0.5));
  foreLeg(-3, shade(coat, -0.5));
  // buschiger Schwanz: dicke Rute mit zottigen Haarspitzen, hängt im Bogen herab
  ctx.fillStyle = grad(ctx, -27, -12, light, coat);
  ctx.beginPath();
  ctx.moveTo(-13, -17.8);
  ctx.quadraticCurveTo(-20.4, -20.6, -25.6, -16);
  ctx.lineTo(-27.6, -15.4);
  ctx.lineTo(-26.4, -13.4);
  ctx.lineTo(-28.4, -11.6);
  ctx.lineTo(-26.4, -10.4);
  ctx.lineTo(-27.4, -7.6);
  ctx.lineTo(-25, -7.8);
  ctx.lineTo(-24.6, -5.2);
  ctx.lineTo(-22.8, -7.4);
  ctx.lineTo(-21, -6.4);
  ctx.quadraticCurveTo(-21, -11.4, -18.4, -13.6);
  ctx.lineTo(-16.8, -13.4);
  ctx.quadraticCurveTo(-15, -14.4, -13, -14.4);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.7);
  fdFur(ctx, -21.5, -13, 4, 4.2, shade(coat, -0.2), 22, 1.2, 7, 1.9);
  // helle Schwanzspitze
  ctx.fillStyle = shade(coat, 0.45);
  ctx.beginPath();
  ctx.moveTo(-26.4, -10.4);
  ctx.lineTo(-27.4, -7.6);
  ctx.lineTo(-25, -7.8);
  ctx.lineTo(-24.6, -5.2);
  ctx.lineTo(-23.6, -8.6);
  ctx.closePath();
  ctx.fill();
  // Rumpf
  const g = ctx.createLinearGradient(0, -22, 0, -7);
  g.addColorStop(0, light);
  g.addColorStop(0.5, coat);
  g.addColorStop(1, dark);
  ctx.fillStyle = g;
  ctx.beginPath();
  bodyPath();
  ctx.fill();
  outline(ctx, 0.9);
  // Halskrause und Kopf
  ctx.fillStyle = grad(ctx, 8, 24, light, coat);
  const headPath = () => {
    ctx.moveTo(8, -20);
    ctx.quadraticCurveTo(11, -29, 16, -30);
    ctx.lineTo(15.5, -34.5);
    ctx.lineTo(18.2, -31);
    ctx.lineTo(20, -35);
    ctx.lineTo(20.8, -30);
    ctx.quadraticCurveTo(23, -28.5, 27, -27);
    ctx.quadraticCurveTo(28, -25.5, 26.5, -24.5);
    ctx.lineTo(21, -23.5);
    ctx.quadraticCurveTo(17, -20, 14, -12);
    ctx.closePath();
  };
  ctx.beginPath();
  headPath();
  ctx.fill();
  outlineOutside(headPath, 0.8);
  // leichte Mähne: zottige Haarbüschel vom Widerrist über den Nacken bis hinter die Ohren
  ctx.fillStyle = shade(coat, -0.25);
  ctx.beginPath();
  ctx.moveTo(3, -21.2);
  const tufts = [[5, -23.6], [6.6, -21.6], [8.4, -25], [9.6, -22.6], [11.2, -27.2], [12.2, -24.6], [13.8, -29.4], [14.6, -27.4], [15.6, -31.2]];
  for (const [x, y] of tufts) ctx.lineTo(x, y);
  ctx.lineTo(16.4, -29.4);
  ctx.quadraticCurveTo(12, -25.6, 9.4, -20.6);
  ctx.quadraticCurveTo(6, -20.4, 3, -21.2);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.5);
  fdFur(ctx, 10, -24, 4.4, 2.6, shade(coat, -0.5), 18, 1.4, 11, 2.3);
  // Unterkiefer, Maul leicht geöffnet
  ctx.fillStyle = '#5a1f1a';
  ctx.beginPath();
  ctx.moveTo(21.2, -24.2);
  ctx.lineTo(26.4, -24.5);
  ctx.lineTo(25.4, -22.6);
  ctx.lineTo(21.4, -22.4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = shade(coat, -0.1);
  ctx.beginPath();
  ctx.moveTo(20.4, -22.6);
  ctx.quadraticCurveTo(23.4, -23.2, 25.8, -22.8);
  ctx.quadraticCurveTo(26.2, -21.8, 25, -21.4);
  ctx.quadraticCurveTo(22.4, -20.8, 19.6, -21.2);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.6);
  // Fang mit Zähnen
  ctx.strokeStyle = '#1c1612';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(26.5, -24.6);
  ctx.lineTo(21.5, -24.2);
  ctx.stroke();
  ctx.fillStyle = '#f5f0e2';
  for (const tx of [22.5, 24.5]) {
    ctx.beginPath();
    ctx.moveTo(tx, -24.4);
    ctx.lineTo(tx + 0.6, -22.8);
    ctx.lineTo(tx + 1.1, -24.4);
    ctx.fill();
  }
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.arc(27, -26.6, 0.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = eyes;
  ctx.beginPath();
  ctx.ellipse(20.6, -28.3, 1.2, 0.7, -0.2, 0, Math.PI * 2);
  ctx.fill();
  hindLeg(0, shade(coat, -0.2), true);
  foreLeg(0, shade(coat, -0.2), true);
  if (armored) {
    // kleines Kettenhemd auf dem Rücken: Ringreihen, unten gezackter Saum
    ctx.fillStyle = '#8a8f98';
    ctx.beginPath();
    ctx.moveTo(-6.4, -20.4);
    ctx.quadraticCurveTo(-0.6, -21.6, 5.4, -21.4);
    ctx.lineTo(5, -16);
    for (let k = 0; k <= 6; k++) ctx.lineTo(5 - k * 1.9, k % 2 ? -14.8 : -15.8);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(30,32,38,0.45)';
    ctx.lineWidth = 0.3;
    for (let row = 0, y = -21.6; y < -14.4; y += 1.1, row++) {
      for (let x = -7 + (row % 2) * 0.7; x < 6; x += 1.4) {
        ctx.beginPath();
        ctx.arc(x, y, 0.58, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fillRect(-7, -21.8, 13, 2);
    ctx.restore();
    outline(ctx, 0.6);
    // zusätzliche Mähne über den ganzen Rücken bis zur Kruppe
    ctx.fillStyle = shade(coat, -0.25);
    ctx.beginPath();
    ctx.moveTo(-11.6, -19.8);
    const back = [[-10.4, -22.4], [-9.2, -20.6], [-7.6, -23.4], [-6.4, -21], [-4.6, -23.8], [-3.4, -21.4], [-1.4, -24.2], [-0.2, -21.8], [1.8, -24.6], [3, -22.2], [4.6, -24.8]];
    for (const [x, y] of back) ctx.lineTo(x, y);
    ctx.lineTo(5.6, -21.2);
    ctx.quadraticCurveTo(-3, -20.4, -11.6, -19.8);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.5);
    fdFur(ctx, -3, -21.8, 7, 1.4, shade(coat, -0.5), 14, 1.2, 5, 2.1);
  }
}
// Reiter auf einem Reittier (Sitz wie beim Pferd): Beine, Oberkörper, Kopf
function ffRiderBody(ctx, col, kind, legCol) {
  ctx.fillStyle = grad(ctx, -3, 2, shade(legCol, 0.2), shade(legCol, -0.3));
  ctx.fillRect(-2.6, -22, 3.6, 9);
  ctx.fillStyle = '#3a2416';
  ctx.fillRect(-2.8, -14, 4, 3);
  torso(ctx, -1, -11, col, kind);
}

// ---------------------------------------------------------------- Wikinger
const VK = {
  warrior(ctx, col) {
    // Plünderer: Bartaxt beidhändig über der rechten Schulter (Grundgerüst wie der Berserker)
    const st = FIGST.stage;
    rigTwoHand(ctx, col, {
      kind: st >= 4 ? 'mail' : 'leather', trouser: '#5a4a3a', boot: '#4a3828', bare: true,
      flap: st >= 1 ? { light: '#a08060', main: '#7a5a3a', dark: '#3b2a1a' } : null,
      shoulders: st >= 1 ? (c) => ffFur(c, 0, -20.4, 7, '#7a5a3a') : null,
      head: () => {
        face(ctx, 0, 0);
        if (st >= 2) ffHornHelm(ctx, 0, -0.6);
        else hair(ctx, 0, 0, '#d6a24a');
      },
      weapon: (c, at, ang) => {
        thHaft(c, at);
        const [x, y] = at(1);
        ffAxe(c, x, y, ang, hasUp('w5') || st >= 5 ? 1.2 : 1, hasUp('w3a'));
      },
    });
  },
  archer(ctx, col) {
    // Axtwerfer beim Ausholen (Vorbild Wurfaxt-Werfer): Wurfarm hoch hinter dem Kopf, Axt nach hinten gekippt,
    // vorderer Arm zeigt zum Ziel, Schritt nach vorn
    const st = FIGST.stage;
    const skin = skinOf();
    rigBody(ctx, col, {
      feet: [[-4.6, 4.6], [4.6, 4.6]], trouser: '#4a3f2e', boot: '#4a3828', kind: st >= 4 ? 'mail' : 'leather',
      // vorderer Arm angewinkelt zum Ziel (Ellbogen unten, Faust vorn oben), Oberarm hinter dem Körper
      backArm: () => rigArm(ctx, [3.9, -19.8], [14.2, -23.4], { bare: true, skin, elbow: [10.2, -15.8] }),
      body: (c) => {
        // Gürtel mit Wurfäxten (mehr mit der Entwicklung)
        const n = Math.min(3, 1 + Math.floor(st / 2));
        for (let k = 0; k < n; k++) {
          // an der linken Hüfte, Stiel nach unten, Kopf oben am Gürtel
          ffLine(c, -6.8 + k * 1.6, -9.4, -7.6 + k * 1.6, -3.4, 1, ffWood());
          ffAxe(c, -6.8 + k * 1.6, -9.6, -1.7, 0.4);
        }
      },
    });
    ffFur(ctx, 0, -20.4, 7, '#8b7355');
    // Wurfarm: Oberarm nach hinten oben, Unterarm senkrecht, Faust hinter dem Kopf
    const S = [-3.9, -19.8], E = [-8.8, -23.6], H = [-6.4, -29.6];
    const big = hasUp('a3a') ? 1.25 : 1;
    const A = [H[0] - 5.4 * big, H[1] - 3.4 * big], ang = Math.atan2(A[1] - H[1], A[0] - H[0]);
    rigArm(ctx, S, H, { bare: true, skin, elbow: E, grip: ang + Math.PI / 2 });
    ffLine(ctx, H[0] + 1.6, H[1] + 1, A[0], A[1], 1.4, ffWood());
    ffAxe(ctx, A[0], A[1], ang, 0.85 * big);
    if (hasUp('a3b')) ffGlow(ctx, A[0], A[1] - 1, 5, 'rgba(255,170,40,0.9)', 'rgba(220,40,0,0)');
    rigFist(ctx, H, ang + Math.PI / 2, false, skin, E);
    rigHeadOn(ctx, () => {
      face(ctx, 0, 0);
      if (st >= 2) ffHornHelm(ctx, 0, -0.6, false);
      else hair(ctx, 0, 0, '#b07a2a');
    }, skin);
  },
  rider(ctx, col) {
    // Wolfsreiter mit Gelenken: Speer schräg nach vorn oben (Säbelreiter: Bartaxt erhoben), ab Stufe 2 Rundschild
    const st = FIGST.stage;
    ctx.save();
    ctx.translate(0, 6);
    ffWolf(ctx, st >= 5 ? '#e8e4dc' : st >= 4 ? '#3a3632' : '#7c7064', st >= 4, st >= 5 ? '#60a5fa' : '#fde047');
    rigRider(ctx, col, {
      kind: st >= 4 ? 'mail' : 'leather', legCol: '#5a4a3a', capeCol: st >= 2 ? col : null, scabbard: false, skin: skinOf(),
      weapon: hasUp('r3a') ? 'sword' : 'spear', spearCol: ffWood(),
      blade: (c, x0, y0, x1, y1) => {
        ffLine(c, x0, y0 + 2, x1 - 1, y1 + 3, 1.4, ffWood());
        ffAxe(c, x1 - 1, y1 + 3, Math.atan2(y1 - y0, x1 - x0), 0.9);
      },
      shield: null,
      tail: hasUp('r3b') ? () => riderJavelins(ctx) : null,
      extra: () => ffFur(ctx, -1, -31.6, 5.6, '#7a5a3a'),
      head: () => {
        face(ctx, 0, 0);
        if (st >= 2) ffHornHelm(ctx, 0, -0.5);
        else hair(ctx, 0, 0, '#d6a24a');
      },
    });
    ctx.restore();
  },
  defender(ctx, col) {
    // Schildmaid: Speer senkrecht in der rechten Faust (ab Stufe 2 mit Bartaxt-Blatt), großer Rundschild, Zöpfe
    const st = FIGST.stage;
    const pk = hasUp('d3b') ? -14 : 0;
    rigGuard(ctx, col, {
      kind: st >= 4 ? 'mail' : 'leather', trouser: '#4a3f36', boot: '#4a3828', bare: true, spearTop: -40 + pk,
      head: () => {
        // rechter Zopf beginnt hinter dem Kopf und fällt vor den Körper, linker liegt vorn
        const hc = st >= 5 ? '#fde68a' : '#e0b04a';
        ffBraids(ctx, 0, 0, hc, [1], false);
        face(ctx, 0, 0, false);
        ffBraids(ctx, 0, 0, hc, [-1], true);
        if (st >= 4) ffHornHelm(ctx, 0, -0.8, false);
      },
      spear: (c, x, y) => {
        thSpear(c, x, y, -Math.PI / 2, 1, false, null);
        if (st >= 2) ffAxe(c, x, y + 4, -Math.PI / 2, 0.55);
      },
      shield: (c) => {
        // ein großer Rundschild (ab Stufe 1 größer)
        ffVikingShield(c, -4.5, -9.6, st >= 1 ? 9.5 : 8.2, col);
      },
    });
  },
  knight(ctx, col) {
    // Berserker: zu Fuß, Bärenfell über dem Kopf; Gelenk-Figur mit natürlicher Haltung
    const st = FIGST.stage;
    const skin = skinOf();
    ctx.save();
    ctx.scale(1.12, 1.12);
    ctx.translate(0, -1);
    // Bärenfell-Umhang hinter dem Körper
    ctx.fillStyle = grad(ctx, -9, 9, '#7a5a3a', '#3b2a1a');
    ctx.beginPath();
    ctx.moveTo(-5.5, -21.5);
    ctx.quadraticCurveTo(-10, -12, -8.5, -1);
    for (let k = 0; k <= 6; k++) ctx.lineTo(-8.5 + k * 2.8, -1 + (k % 2) * 1.6);
    ctx.quadraticCurveTo(9.5, -12, 5.5, -21.5);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.7);
    fdFur(ctx, 0, -10, 8, 9, 'rgba(30,20,10,0.5)', 40, 1.4, 21, 1.6);
    // Beine mit Knie, Fellstulpen
    rigLeg(ctx, [-2.3, -8], [-2.9, 4.6], { trouser: '#4a3828', boot: '#4a3828', l1: 6.6, l2: 6.4 });
    rigLeg(ctx, [2.3, -8], [3.4, 4.6], { trouser: '#4a3828', boot: '#4a3828', l1: 6.6, l2: 6.4 });
    for (const lx of [-2.9, 3.4]) {
      ctx.fillStyle = grad(ctx, lx - 2, lx + 2, '#8a6a46', '#4a3420');
      ctx.beginPath();
      ctx.ellipse(lx + 0.6, 2.6, 2.4, 1.1, 0, 0, Math.PI * 2);
      ctx.fill();
      fdFur(ctx, lx + 0.6, 2.6, 2.2, 0.9, 'rgba(30,20,10,0.6)', 8, 0.8, 9 + lx, 1.6);
    }
    // Haltung: Schultern setzen innen am Rumpf an; der hintere Arm liegt hinter dem Körper, nur seine Faust am Griff ist sichtbar
    const shN = [3.9, -19.8], shF = [-3.9, -19.8];
    const armOpt = (bend) => ({ bare: true, armored: false, skin, bend });
    const ax0 = -1.6, ay0 = -6.5, ax1 = 11.6, ay1 = -40;
    const at = (t) => [ax0 + (ax1 - ax0) * t, ay0 + (ay1 - ay0) * t];
    const gAng = Math.atan2(ay1 - ay0, ax1 - ax0) + Math.PI / 2;
    const far = hasUp('k3b') ? { h: [-3.4, -13.4], elbow: [-5.2, -15.6], grip: 0, hidden: true }
      : { h: at(0.26), elbow: [-4.4, -14.2], grip: gAng };
    // Rumpf: breite Schultern, schmalere Hüfte
    const trunk = () => {
      ctx.beginPath();
      ctx.moveTo(-4.4, -8.4);
      ctx.lineTo(-5.8, -18.5);
      ctx.quadraticCurveTo(-5.6, -21.6, -2.2, -21.8);
      ctx.lineTo(2.2, -21.8);
      ctx.quadraticCurveTo(5.6, -21.6, 5.8, -18.5);
      ctx.lineTo(4.4, -8.4);
      ctx.closePath();
    };
    ctx.fillStyle = st >= 2 ? steel(ctx, -6, 6) : grad(ctx, -6, 6, '#f6d0a6', '#c48b5e');
    trunk();
    ctx.fill();
    outline(ctx, 0.8);
    if (st >= 2) {
      // Kettenhemd
      ctx.save();
      trunk();
      ctx.clip();
      ctx.strokeStyle = 'rgba(40,46,54,0.5)';
      ctx.lineWidth = 0.25;
      for (let yy = -21.5, row = 0; yy < -8; yy += 1.1, row++) for (let xx = -6 + (row % 2 ? 0.6 : 0); xx < 6; xx += 1.2) {
        ctx.beginPath();
        ctx.arc(xx, yy, 0.55, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    } else {
      // Brust- und Bauchmuskeln, Kriegsbemalung, Narbe
      ctx.strokeStyle = 'rgba(120,60,30,0.45)';
      ctx.lineWidth = 0.45;
      ctx.beginPath();
      ctx.moveTo(-4.6, -18.4);
      ctx.quadraticCurveTo(-2.2, -15.8, 0, -17.6);
      ctx.quadraticCurveTo(2.2, -15.8, 4.6, -18.4);
      ctx.moveTo(0, -17.4);
      ctx.lineTo(0, -9.4);
      for (const yy of [-14.4, -12.2, -10.2]) {
        ctx.moveTo(-2.2, yy);
        ctx.quadraticCurveTo(0, yy + 0.4, 2.2, yy);
      }
      ctx.stroke();
      shine(ctx, -2.6, -18.6, 1.4, 0.7, 0.4);
      shine(ctx, 2.8, -18.8, 1.4, 0.7, 0.3);
      ctx.strokeStyle = col.main;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-3.2, -17);
      ctx.lineTo(3, -11.4);
      ctx.moveTo(3, -17);
      ctx.lineTo(-3.2, -11.4);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(150,40,40,0.6)';
      ctx.lineWidth = 0.4;
      ctx.beginPath();
      ctx.moveTo(2.2, -20);
      ctx.lineTo(4.2, -16.6);
      ctx.stroke();
    }
    // Gürtel mit Schnalle, Lendenschurz in Spielerfarbe
    ctx.fillStyle = cloth(ctx, -4.6, 4.6, col);
    ctx.beginPath();
    ctx.moveTo(-4.6, -8.6);
    ctx.lineTo(4.6, -8.6);
    ctx.lineTo(4, -3);
    ctx.lineTo(0, -2.2);
    ctx.lineTo(-4, -3);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.5);
    ctx.fillStyle = '#3b2616';
    ctx.fillRect(-4.8, -9.8, 9.6, 1.6);
    ctx.fillStyle = '#d6d3d1';
    ctx.fillRect(-1, -10.1, 2, 2.2);
    // linker Arm vor dem Körper, oben vom Mantel verdeckt
    rigArm(ctx, shF, far.h, { ...armOpt(1), elbow: far.elbow, grip: far.grip });
    ctx.fillStyle = grad(ctx, -8, -2.5, '#7a5a3a', '#3b2a1a');
    ctx.beginPath();
    ctx.moveTo(-6.2, -21.4);
    ctx.lineTo(-2.6, -21.4);
    ctx.quadraticCurveTo(-2.4, -17, -3.4, -14.8);
    ctx.lineTo(-4.4, -13.2);
    ctx.lineTo(-5.6, -14);
    ctx.lineTo(-6.8, -12.6);
    ctx.quadraticCurveTo(-8.4, -16, -6.2, -21.4);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.6);
    fdFur(ctx, -5, -17, 2, 3.6, 'rgba(30,20,10,0.5)', 14, 1.1, 41, 1.7);
    // Fell über den Schultern mit Krallen
    ffFur(ctx, 0, -20.6, 7.2, '#6b4a2e');
    ctx.fillStyle = '#f5ecd5';
    for (const cx of [-6.4, -5.4, 5.4, 6.4]) {
      ctx.beginPath();
      ctx.moveTo(cx - 0.35, -18.4);
      ctx.lineTo(cx, -16.8);
      ctx.lineTo(cx + 0.35, -18.4);
      ctx.fill();
    }
    rigNeck(ctx, 0, -23.2, -21, skin);
    // Kopf mit Bärenkopf-Kapuze
    rigHead(ctx, 0, -25.6, 0.86, () => {
      face(ctx, 0, 0, st >= 5 ? '#b45309' : null);
      for (const bx of [-1, 1.4]) {
        ctx.strokeStyle = st >= 5 ? '#b45309' : '#d6a24a';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(bx, 4);
        ctx.lineTo(bx + 0.2, 6.9);
        ctx.stroke();
        ctx.fillStyle = '#c0c4cc';
        ctx.fillRect(bx - 0.5, 5.3, 1, 0.6);
      }
      // Bärenkopf liegt direkt auf dem Kopf und fällt seitlich bis über die Ohren
      ctx.fillStyle = grad(ctx, -5, 5, '#8a6a46', '#3b2a1a');
      ctx.beginPath();
      ctx.moveTo(-5, 0.6);
      ctx.quadraticCurveTo(-5.6, -3.4, -4.6, -4.8);
      ctx.ellipse(0, -3, 5.2, 3.6, 0, Math.PI * 1.1, Math.PI * 1.9);
      ctx.quadraticCurveTo(5.6, -3.4, 5, -1);
      ctx.quadraticCurveTo(0.2, -2.4, -3, -1.2);
      ctx.quadraticCurveTo(-4, -0.4, -3.6, 0.8);
      ctx.closePath();
      ctx.fill();
      outline(ctx, 0.6);
      fdFur(ctx, 0, -4.2, 4.6, 2.2, 'rgba(30,20,10,0.5)', 14, 0.9, 31, 1.2);
      for (const sx of [-3.6, 3.4]) {
        ctx.beginPath();
        ctx.arc(sx, -6.3, 1.3, 0, Math.PI * 2);
        ctx.fillStyle = '#6b4a2e';
        ctx.fill();
        outline(ctx, 0.5);
      }
      ctx.fillStyle = '#f5ecd5';
      for (const tx of [-1.6, 0.4, 2.4, 4.2]) {
        ctx.beginPath();
        ctx.moveTo(tx - 0.45, -2.2 + Math.abs(tx - 1.3) * 0.15);
        ctx.lineTo(tx, -1.3 + Math.abs(tx - 1.3) * 0.15);
        ctx.lineTo(tx + 0.45, -2.2 + Math.abs(tx - 1.3) * 0.15);
        ctx.fill();
      }
      if (st >= 2) {
        ctx.fillStyle = steel(ctx, -4, 4, -3, -1);
        ctx.fillRect(-3.8, -2.7, 8.6, 0.8);
      }
      if (st >= 5) {
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(0.2, -0.7, 3, 0.9);
      }
    });
    const haft = (x0, y0, x1, y1) => {
      ffLine(ctx, x0, y0, x1, y1, 1.9, ffWood());
      // Lederwicklung am Griff
      ctx.strokeStyle = '#3b2616';
      ctx.lineWidth = 0.6;
      for (let k = 0; k < 5; k++) {
        const t = 0.05 + k * 0.05;
        const px = x0 + (x1 - x0) * t, py = y0 + (y1 - y0) * t;
        ctx.beginPath();
        ctx.moveTo(px - 1, py - 0.2);
        ctx.lineTo(px + 1, py + 0.3);
        ctx.stroke();
      }
    };
    const rune = (x, y) => {
      ctx.strokeStyle = st >= 5 ? '#fde047' : 'rgba(30,30,35,0.7)';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 0.2, y - 3.2);
      ctx.lineTo(x + 1.2, y - 1.6);
      ctx.stroke();
    };
    // Tätowierung in der Mitte des Oberarms (unter der Trennlinie)
    const tattooOn = (a, j) => {
      ctx.strokeStyle = 'rgba(30,60,120,0.75)';
      ctx.lineWidth = 0.35;
      ctx.beginPath();
      ctx.arc((a[0] + j[0]) / 2, (a[1] + j[1]) / 2, 0.8, 0, Math.PI * 1.6);
      ctx.stroke();
    };
    if (hasUp('k3b')) {
      // Schild vor der Brust, Axt einhändig erhoben
      ffVikingShield(ctx, -5.4, -13.6, 8.5, col);
      haft(9.4, -19.4, 12, -40);
      ffAxe(ctx, 12, -40, -1.45, 1.15, st >= 1);
      rune(9.6, -40.6);
      rigArm(ctx, shN, [9.6, -25], { ...armOpt(1), elbow: [8.4, -18.4], grip: 0.12, decor: tattooOn });
    } else {
      // Große Axt mit beiden Händen schräg über der rechten Schulter, Ellbogen angewinkelt
      // rechter Arm hinter dem Axtstiel, Faust danach darüber
      const nh = at(0.47), ne = [8.8, -15.6];
      rigArm(ctx, shN, nh, { ...armOpt(1), elbow: ne, grip: gAng, decor: tattooOn });
      // Doppelaxt (Rasender: riesig, mit glühenden Runen)
      haft(ax0, ay0, ax1, ay1);
      ffAxe(ctx, ax1, ay1, Math.atan2(ay1 - ay0, ax1 - ax0), hasUp('k3a') ? 1.45 : 1.2, true);
      rune(ax1 - 3.4, ay1 - 0.6);
      if (hasUp('k3a')) ffGlow(ctx, ax1, ay1, 4, 'rgba(255,90,40,0.6)', 'rgba(255,0,0,0)');
      rigFist(ctx, far.h, far.grip, false, skin, far.elbow);
      rigFist(ctx, nh, gAng, false, skin, ne);
    }
    ctx.restore();
  },
  griffin(ctx, col) {
    // Walküre mit Gelenken auf geflügeltem Ross: Speer mit Bartaxt-Klinge schräg nach vorn, Flügelhelm, Zöpfe, Umhang
    const st = FIGST.stage;
    const hc = st >= 5 ? '#fde68a' : '#e0b04a';
    ctx.save();
    ctx.translate(0, 6);
    ffWing(ctx, 0, -24, -1, st >= 5 ? '#fde68a' : '#f4f1ea', true);
    horse2(ctx, st >= 4 ? '#c9ccd4' : '#f1f1f4', '#d9dde6', col, { armored: hasUp('f3b') || st >= 4, mail: true, emblem: false, dapple: false, feather: '#ffffff' });
    fdReins(ctx, [-2.4, -24.2]);
    ffWing(ctx, 2, -23, 1, st >= 5 ? '#fde68a' : '#ffffff', false);
    const L = hasUp('f3a') ? 1.25 : 1;
    rigRider(ctx, col, {
      kind: st >= 2 ? 'mail' : 'leather', legCol: '#5a4a3a', capeCol: null, scabbard: false, skin: skinOf(),
      weapon: 'spear', spearLen: 24 * L, spearCol: st >= 4 ? '#3b3b44' : '#d8c49a',
      spearTip: (c, x, y, ang) => {
        thSpear(c, x, y, ang, 0.7, false, null);
        ffAxe(c, x - Math.cos(ang) * 1.5, y - Math.sin(ang) * 1.5, ang, 0.45);
      },
      shield: null,
      head: () => {
        ffBraids(ctx, 0, 0, hc, [1], false);
        face(ctx, 0, 0, false);
        ffBraids(ctx, 0, 0, hc, [-1], true);
        if (st >= 1) {
          ffHornHelm(ctx, 0, -0.8, false);
          // Flügel am Helm
          for (const sx of [-1, 1]) {
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.moveTo(sx * 4, -2.6);
            ctx.quadraticCurveTo(sx * 9, -8.6, sx * 8, -12.6);
            ctx.quadraticCurveTo(sx * 6, -7.6, sx * 3.5, -5.6);
            ctx.fill();
            outline(ctx, 0.5);
          }
        }
      },
    });
    ctx.restore();
  },
  catapult(ctx, col) {
    drawCatapult(ctx, col, ['#6b4a2e', '#3a2616', '#3a3f45'], vikingCrew());
    // Schilde am Gestell und Drachenkopf vorn
    ffVikingShield(ctx, -8, -2, 4, col);
    ffVikingShield(ctx, 3, -2, 4, col);
    ffDragonHead(ctx, 13, -10, 0.6, '#6b4a2e');
  },
  trebuchet(ctx, col) {
    drawTrebuchet(ctx, col, ['#6b4a2e', '#3a2616', '#3a3f45'], vikingCrew());
    ffVikingShield(ctx, -6, 0, 4.2, col);
    ffVikingShield(ctx, 4, 0, 4.2, col);
  },
  mage(ctx, col) {
    // Runenmeister: alter Seher im Fellmantel, Runenstab, Runenlicht in der erhobenen Hand
    const st = FIGST.stage;
    const rc = hasUp('m3a') ? '#f97316' : '#38bdf8';
    const sp = hasUp('m3a') ? ['rgba(255,140,40,0.9)', 'rgba(220,60,0,0)'] : ['rgba(120,200,255,0.9)', 'rgba(0,80,200,0)'];
    if (hasUp('m3b')) {
      // Runenkreis am Boden
      ctx.strokeStyle = 'rgba(125,211,252,0.8)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.ellipse(0, 5, 13, 4, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    rigMage(ctx, col, {
      robe: '#4a3a2e', sleeve: '#5a4636', spell: sp,
      shoulders: () => ffFur(ctx, 0, -20.4, 7.5, st >= 2 ? '#d6d3d1' : '#7a5a3a'),
      staffTop: (c, x, y) => {
        for (let k = 0; k < 3; k++) {
          c.fillStyle = '#9ca3af';
          c.fillRect(x - 1.7, y + k * 4 - 2, 3.4, 3);
          outline(c, 0.4);
          c.fillStyle = rc;
          c.fillRect(x - 0.4, y + k * 4 - 1.5, 0.8, 2);
        }
        if (st >= 1) ffGlow(c, x, y - 4, st >= 5 ? 6 : 4.5, sp[0], sp[1]);
      },
      head: () => {
        face(ctx, 0, 0, '#e5e7eb');
        hair(ctx, 0, 0, '#d1d5db');
        // langer grauer Bart
        ctx.fillStyle = grad(ctx, -4, 4, '#f3f4f6', '#9ca3af');
        ctx.beginPath();
        ctx.moveTo(-3.6, 0.6);
        ctx.quadraticCurveTo(-2.6, 9, 0.4, 10.4);
        ctx.quadraticCurveTo(3, 8.6, 3.8, 0.6);
        ctx.quadraticCurveTo(0, 2.6, -3.6, 0.6);
        ctx.fill();
        outline(ctx, 0.45);
      },
    });
    if (st >= 4) ffRaven(ctx, 11.2, -27.4);
  },
  basilisk(ctx, col) {
    // Fenriswolf: riesiger Wolf mit gesprengter Kette
    const st = FIGST.stage;
    ctx.save();
    ctx.scale(1.35, 1.35);
    ctx.translate(-2, 3);
    ffWolf(ctx, st >= 5 ? '#1f1b18' : '#4b4540', hasUp('b3b') || st >= 4, hasUp('b3a') || st >= 5 ? '#ef4444' : '#fde047');
    ctx.strokeStyle = '#9ca3af';
    ctx.lineWidth = 1.1;
    // Kette um den Hals: vom Widerrist schräg hinab zur Kehle
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      ctx.ellipse(5.4 + k * 2.7, -21.2 + k * 2.3, 1.5, 0.95, 0.7, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (hasUp('b3a') || st >= 5) ffGlow(ctx, 20.6, -28.3, 3, 'rgba(255,80,60,0.9)', 'rgba(255,0,0,0)');
    ctx.restore();
  },
  blackknight(ctx, col) {
    // Jarl: Häuptling mit Kronhelm, Fellmantel und langer Bartaxt (Doppelaxt des Jarls: zweischneidig)
    const st = FIGST.stage;
    rigBlackKnight(ctx, col, {
      kind: st >= 2 ? 'plate' : 'mail', armored: st >= 2, armoredLegs: st >= 2, trouser: '#3a3028', boot: '#3a3028', bare: st < 2, cape: col, spikes: false,
      flap: { light: '#a08060', main: st >= 4 ? '#e7e5e4' : '#6b4a2e', dark: '#3b2a1a' },
      shoulders: (c) => ffFur(c, 0, -20.4, 7.6, st >= 4 ? '#e7e5e4' : '#6b4a2e'),
      pauldrons: false, haftCol: ffWood(),
      head: () => {
        face(ctx, 0, 0, st >= 5 ? '#fde68a' : '#c2410c');
        ffHornHelm(ctx, 0, -0.8, true);
        ctx.fillStyle = '#facc15';
        for (const cx of [-3, 0, 3]) {
          ctx.beginPath();
          ctx.moveTo(cx - 1.2, -6.9);
          ctx.lineTo(cx, -9.9);
          ctx.lineTo(cx + 1.2, -6.9);
          ctx.fill();
        }
      },
      blade: (c, x, y, ang) => ffAxe(c, x, y, ang, 1.15, hasUp('x3a')),
    });
  },
  troll(ctx, col) {
    // Frosttroll: wie der Troll des Königreichs, aber blaue Haut, weiße Mähne, Eisbart, Fellschurz und Eiskeule
    drawTroll2(ctx, col, { skin: ['#6e9cc4', '#1e3448', '#d4ecff'], frost: true });
  },
  giant(ctx, col) {
    ctx.save();
    ctx.scale(1.35, 1.35);
    ctx.translate(0, -1.4);
    drawTroll2(ctx, col, { skin: ['#6e9cc4', '#1e3448', '#d4ecff'], frost: true, giant: true });
    ctx.restore();
  },
  dragon(ctx, col) {
    drawDragon(ctx, col, ['#1f4a44', '#0b1f1c', '#3f8a7a', '#b8c48a']);
  },
};
// Federflügel (Walküre); dir = 1 vorn, −1 hinten
function ffWing(ctx, x, y, dir, c, far) {
  // Walkürenflügel nach Wolfgangs Vorbild: drei Reihen langer Federn wie Schindeln (jede untere Feder liegt über der oberen,
  // innere Reihen über den äußeren), Spitzen nach hinten oben, am Ansatz ein eingerollter Bogen (Flügelbug)
  const gold = c === '#fde68a';
  const light = gold ? '#fff3c4' : '#ffffff', mid = gold ? '#f6d977' : '#eceae4', dark = gold ? '#a8842a' : '#8f8a80';
  ctx.save();
  ctx.translate(x + 1, y + 1);
  ctx.rotate(-0.18);
  if (far) ctx.globalAlpha = 0.82;
  const lerp = (a, b, t) => a + (b - a) * t;
  const feather = (bx, by, ang, len, w) => {
    const ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux;
    // leichte Biegung: Spitze sinkt etwas zur Unterseite
    const tx = bx + ux * len - nx * len * 0.06, ty = by + uy * len - ny * len * 0.06;
    ctx.fillStyle = grad(ctx, bx, tx, far ? mid : light, far ? dark : mid);
    ctx.beginPath();
    ctx.moveTo(bx + nx * w * 0.5, by + ny * w * 0.5);
    ctx.quadraticCurveTo(bx + ux * len * 0.6 + nx * w * 0.75, by + uy * len * 0.6 + ny * w * 0.75, tx, ty);
    ctx.quadraticCurveTo(bx + ux * len * 0.75 - nx * w * 0.6, by + uy * len * 0.75 - ny * w * 0.6, bx - nx * w * 0.5, by - ny * w * 0.5);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.5);
    // Schraffur an der Unterkante nahe der Spitze
    ctx.strokeStyle = 'rgba(20,14,10,0.6)';
    ctx.lineWidth = 0.28;
    for (let k = 0; k < 3; k++) {
      const t = 0.55 + k * 0.1;
      const ex = bx + ux * len * t - nx * w * 0.35, ey = by + uy * len * t - ny * w * 0.35;
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(ex + nx * w * 0.35 - ux * 0.6, ey + ny * w * 0.35 - uy * 0.6);
      ctx.stroke();
    }
  };
  const row = (n, b0, b1, a0, a1, l0, l1, w) => {
    for (let j = 0; j < n; j++) {
      const t = j / (n - 1);
      feather(lerp(b0[0], b1[0], t), lerp(b0[1], b1[1], t), lerp(a0, a1, t), lerp(l0, l1, t), w);
    }
  };
  // Schwungfedern (lang), mittlere Reihe, Deckfedern (kurz)
  row(6, [-11, -19], [-4.5, -1.5], -2.2, -2.95, 26, 15, 5.2);
  row(6, [-6.5, -15], [-0.8, -0.8], -2.25, -2.95, 16.5, 10, 4.8);
  row(5, [-2.2, -10.5], [1.6, -0.4], -2.3, -2.9, 9.5, 6, 4.4);
  // eingerollter Flügelbug am Ansatz
  ctx.fillStyle = grad(ctx, -4, 5, light, mid);
  ctx.beginPath();
  ctx.moveTo(-4.2, -14.6);
  ctx.quadraticCurveTo(2.8, -13.6, 4.6, -6.6);
  ctx.quadraticCurveTo(5.4, -1.6, 2.4, 1.2);
  ctx.lineTo(0.6, -0.2);
  ctx.quadraticCurveTo(2.6, -2.6, 2, -6);
  ctx.quadraticCurveTo(0.8, -10.6, -3.6, -12);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.6);
  ctx.strokeStyle = 'rgba(20,14,10,0.55)';
  ctx.lineWidth = 0.28;
  for (let k = 0; k < 4; k++) {
    ctx.beginPath();
    ctx.moveTo(2.6 + k * 0.35, -10 + k * 1.6);
    ctx.lineTo(3.6 + k * 0.35, -10.4 + k * 1.6);
    ctx.stroke();
  }
  ctx.restore();
}
// Geschnitzter Drachenkopf (Wikinger-Kriegsgerät)
function ffDragonHead(ctx, x, y, s, wood) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = grad(ctx, -4, 12, shade(wood, 0.3), shade(wood, -0.3));
  ctx.beginPath();
  ctx.moveTo(-4, 6);
  ctx.quadraticCurveTo(-3, -6, 3, -10);
  ctx.quadraticCurveTo(10, -12, 13, -7);
  ctx.lineTo(8, -5.5);
  ctx.quadraticCurveTo(4, -3, 3, 6);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.8);
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(6, -8.4, 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
// Rabe auf der Schulter
function ffRaven(ctx, x, y) {
  ctx.fillStyle = '#111318';
  ctx.beginPath();
  ctx.ellipse(x, y, 2.6, 1.8, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 2, y - 1.8, 1.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4b5563';
  ctx.beginPath();
  ctx.moveTo(x + 3.1, y - 2);
  ctx.lineTo(x + 4.8, y - 1.6);
  ctx.lineTo(x + 3.1, y - 1.2);
  ctx.fill();
}

// ---------------------------------------------------------------- Hexer
// Langes Gewand bis zum Boden (Hexer, Priester)
function ffRobe(ctx, x, col, dark = '#1e1030') {
  ctx.fillStyle = grad(ctx, x - 8, x + 8, shade(dark, 0.35), dark);
  ctx.beginPath();
  ctx.moveTo(x - 5.4, -15.5);
  ctx.quadraticCurveTo(x - 7.5, -4, x - 8.5, 8);
  ctx.quadraticCurveTo(x, 10, x + 8.5, 8);
  ctx.quadraticCurveTo(x + 7.5, -4, x + 5.4, -15.5);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.7);
  // Saum und Schärpe in Spielerfarbe
  ctx.fillStyle = col.main;
  ctx.fillRect(x - 1.2, -15, 2.4, 22);
  ctx.strokeStyle = col.light;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(x - 8.2, 7.4);
  ctx.quadraticCurveTo(x, 9.4, x + 8.2, 7.4);
  ctx.stroke();
}
// Oberteil der Robe für Gelenk-Figuren: Schultern, Brust bis zur Taille, Kragen und Gürtel in Spielerfarbe
function ffBodice(ctx, col, dark) {
  ctx.fillStyle = grad(ctx, -7, 7, shade(dark, 0.4), dark);
  ctx.beginPath();
  ctx.moveTo(-5.6, -12.6);
  ctx.quadraticCurveTo(-6.6, -18, -5.6, -21.4);
  ctx.quadraticCurveTo(-3, -23.4, 0, -23.2);
  ctx.quadraticCurveTo(3, -23.4, 5.6, -21.4);
  ctx.quadraticCurveTo(6.6, -18, 5.6, -12.6);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.7);
  // Falten
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 0.4;
  for (const fx of [-3, 3]) {
    ctx.beginPath();
    ctx.moveTo(fx, -20.6);
    ctx.quadraticCurveTo(fx * 1.1, -17, fx * 0.9, -13.4);
    ctx.stroke();
  }
  // Kragen und Schärpe
  ctx.fillStyle = col.main;
  ctx.beginPath();
  ctx.moveTo(-2.6, -22.8);
  ctx.lineTo(0, -19.2);
  ctx.lineTo(2.6, -22.8);
  ctx.lineTo(1.2, -23.2);
  ctx.lineTo(0, -21.4);
  ctx.lineTo(-1.2, -23.2);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.35);
  ctx.fillRect(-1.2, -19.6, 2.4, 6.4);
  ctx.fillStyle = '#2a1a10';
  ctx.fillRect(-5.8, -14.4, 11.6, 1.6);
  outline(ctx, 0.35);
  ctx.fillStyle = '#d9ad3c';
  ctx.fillRect(-0.9, -14.6, 1.8, 2);
  outline(ctx, 0.3);
}
// Kapuze mit glühenden Augen (Kultist, Reiter); mask = Knochenmaske
function ffHood(ctx, x, y, col, eyes = '#a3e635', mask = false) {
  ctx.fillStyle = grad(ctx, x - 6, x + 6, '#3b2a55', '#140a20');
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 4);
  ctx.quadraticCurveTo(x - 7, y - 7, x - 0.5, y - 9);
  ctx.quadraticCurveTo(x + 7, y - 7, x + 6, y + 4);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.7);
  ctx.fillStyle = '#05030a';
  ctx.beginPath();
  ctx.ellipse(x + 0.6, y, 3.8, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();
  if (mask) {
    ctx.fillStyle = '#e7e2d3';
    ctx.beginPath();
    ctx.ellipse(x + 0.8, y + 0.2, 3, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    outline(ctx, 0.4);
  }
  ctx.fillStyle = eyes;
  ctx.shadowColor = eyes;
  ctx.shadowBlur = 3;
  ctx.fillRect(x - 0.6, y - 0.8, 1.2, 1);
  ctx.fillRect(x + 1.8, y - 0.8, 1.2, 1);
  ctx.shadowBlur = 0;
  ctx.strokeStyle = col.main;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(x - 5.6, y + 3);
  ctx.quadraticCurveTo(x, y + 5, x + 5.6, y + 3);
  ctx.stroke();
}
// Spitzer Hexenhut (Hexenmeister, Besenhexe), Band in Spielerfarbe
function ffWitchHat(ctx, x, y, col, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = grad(ctx, -8, 8, '#4c2f72', '#160a26');
  ctx.beginPath();
  ctx.ellipse(0, -2.4, 8, 1.9, 0, 0, Math.PI * 2);
  ctx.fill();
  outline(ctx, 0.6);
  ctx.beginPath();
  ctx.moveTo(-4.6, -2.8);
  ctx.quadraticCurveTo(-1.5, -10, 2, -15);
  ctx.quadraticCurveTo(5, -18, 7.5, -16);
  ctx.quadraticCurveTo(4, -15, 3.5, -10);
  ctx.lineTo(4.6, -2.8);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.6);
  ctx.fillStyle = col.main;
  ctx.fillRect(-4.4, -4.6, 8.8, 1.4);
  ctx.restore();
}
// Sichel (Kultist)
function ffSickle(ctx, x, y, s = 1) {
  ffLine(ctx, x, y, x + 2 * s, y - 9 * s, 1.4, '#3b2a1a');
  ctx.fillStyle = steel(ctx, x, x + 10 * s, y - 16 * s, y - 8 * s);
  ctx.beginPath();
  ctx.moveTo(x + 2 * s, y - 9 * s);
  ctx.quadraticCurveTo(x + 10 * s, y - 16 * s, x + 4 * s, y - 20 * s);
  ctx.quadraticCurveTo(x + 7.5 * s, y - 15 * s, x + 1.4 * s, y - 10.6 * s);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.5);
}
// Totenkopf (Stab, Gürtel, Geschoss)
function ffSkull(ctx, x, y, r = 2.4, eyes = null) {
  ctx.fillStyle = grad(ctx, x - r, x + r, '#f5f0e2', '#b9b09a');
  ctx.beginPath();
  ctx.arc(x, y, r, Math.PI * 0.9, Math.PI * 2.1);
  ctx.lineTo(x + r * 0.6, y + r * 0.9);
  ctx.lineTo(x - r * 0.6, y + r * 0.9);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.4);
  ctx.fillStyle = eyes || '#1c1917';
  ctx.beginPath();
  ctx.arc(x - r * 0.35, y + r * 0.05, r * 0.25, 0, Math.PI * 2);
  ctx.arc(x + r * 0.35, y + r * 0.05, r * 0.25, 0, Math.PI * 2);
  ctx.fill();
}
const WT = {
  warrior(ctx, col) {
    // Kultist: Sense beidhändig über der rechten Schulter (Grundgerüst wie der Berserker)
    const st = FIGST.stage;
    const robe = st >= 4 ? '#0b0612' : '#2a1838';
    rigTwoHand(ctx, col, {
      robe, sleeve: robe, flap: { light: '#4c2f72', main: robe, dark: '#05030a' },
      body: st >= 1 ? (c) => { for (const sx of [-3, 0, 3]) ffSkull(c, sx, -9, 1.1); } : null,
      head: () => ffHood(ctx, 0, 0.6, col, st >= 5 ? '#f0abfc' : '#a3e635', st >= 2),
      weapon: (c, at, ang) => {
        thHaft(c, at, '#3b2a1a');
        const [x, y] = at(1);
        thScythe(c, x, y, ang, hasUp('w5') || st >= 5 ? 1.25 : 1, hasUp('w3a'));
      },
    });
    if (st >= 5) ffGlow(ctx, 0, -6, 9, 'rgba(163,230,53,0.25)', 'rgba(60,120,0,0)');
  },
  archer(ctx, col) {
    // Irrlichtwerfer: hebt das Irrlicht auf der Hand nach vorn oben, die andere Hand ruht am Gürtel
    const st = FIGST.stage;
    const robe = st >= 4 ? '#0b0612' : '#25304a';
    const skin = skinOf();
    const big = hasUp('a3a') ? 1.35 : 1;
    const c = hasUp('a3b') ? ['rgba(240,120,255,0.95)', 'rgba(120,0,200,0)'] : ['rgba(170,255,120,0.95)', 'rgba(20,160,60,0)'];
    rigBody(ctx, col, { robe, feet: [[-2.9, 4.6], [3.6, 4.6]], backArm: () => rigArm(ctx, [3.9, -19.8], [11.2, -26.2], { sleeve: robe, skin, elbow: [9, -20.8], grip: 0 }) });
    // weitere Irrlichter schweben hinter ihr (mehr mit der Entwicklung)
    for (let k = 0; k < Math.min(3, Math.floor((st + 1) / 2)); k++) ffGlow(ctx, -9 + k * 3, -30 - k * 4, 2.2, c[0], c[1]);
    rigArm(ctx, [-3.9, -19.8], [-4.4, -10.2], { sleeve: robe, skin, elbow: [-7, -14.8], grip: 0 });
    rigHeadOn(ctx, () => {
      face(ctx, 0, 0);
      ffWitchHat(ctx, 0, -1.5, col, 0.85);
    }, skin);
    ffGlow(ctx, 12, -30.2, 5 * big, c[0], c[1]);
    ffGlow(ctx, 12, -30.2, 1.6 * big, 'rgba(255,255,255,0.95)', 'rgba(255,255,255,0)');
  },
  rider(ctx, col) {
    // Nachtmahrreiter mit Gelenken: schwarzes Ross mit violetter Flammenmähne, Kapuze, Sense schräg nach vorn (Säbelreiter: Klinge erhoben)
    const st = FIGST.stage;
    const robe = '#2a1838';
    ctx.save();
    ctx.translate(0, 6);
    horse2(ctx, '#211a2b', '#2e1065', col, { armored: st >= 4, dapple: false, feather: '#3b1d5c' });
    fdReins(ctx, [-2.4, -24.2]);
    rigRider(ctx, col, {
      kind: st >= 4 ? 'mail' : 'tunic', legCol: robe, sleeve: robe, capeCol: { light: '#4c2f72', main: robe, dark: '#05030a' }, tattered: true, scabbard: false,
      weapon: hasUp('r3a') ? 'sword' : 'spear', spearCol: '#3b2a1a', spearAng: -0.9, spearLen: 22,
      spearTip: (c, x, y, ang) => thScythe(c, x, y, ang, 0.8, false),
      blade: riderSaber,
      shield: null,
      tail: hasUp('r3b') ? () => riderJavelins(ctx, '#3b2a1a') : null,
      head: () => ffHood(ctx, 0, -0.4, col, '#e879f9', st >= 2),
    });
    ctx.restore();
  },
  defender(ctx, col) {
    // Lehmgolem: massiger Körper ohne Waffe; mit der Entwicklung andere Haut (Lehm → gebrannt → Granit → Obsidian) und Rüstung
    const st = Math.min(FIGST.stage, 5);
    const SK = [
      ['#c99060', '#7a4a26', '#4a2a14'],
      ['#b9774a', '#6e3f20', '#3f2210'],
      ['#aca59e', '#615a53', '#36312c'],
      ['#aca59e', '#615a53', '#36312c'],
      ['#8e8984', '#4c4743', '#26231f'],
      ['#56456a', '#241a30', '#0d0814'],
    ][st];
    const glow = st >= 5 ? '#fbbf24' : '#a3e635';
    const ironBand = (x0, y0, x1, y1, w) => {
      ctx.strokeStyle = '#1c1917';
      ctx.lineWidth = w + 0.9;
      ctx.lineCap = 'butt';
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
      ctx.strokeStyle = steel(ctx, x0, x1, y0 - w, y1 + w);
      ctx.lineWidth = w;
      ctx.stroke();
      ctx.fillStyle = '#d6d3d1';
      for (let t = 0.15; t < 1; t += 0.35) {
        ctx.beginPath();
        ctx.arc(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    const crack = (pts) => {
      ctx.strokeStyle = st >= 5 ? glow : SK[2];
      ctx.lineWidth = st >= 5 ? 0.55 : 0.45;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pts[0], pts[1]);
      for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
      ctx.stroke();
    };
    const fist = (x, y, r) => {
      ctx.fillStyle = grad(ctx, x - r, x + r, SK[0], SK[1]);
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.9, 0, 0, Math.PI * 2);
      ctx.fill();
      outline(ctx, 0.6);
      // grobe Fingerwülste
      ctx.strokeStyle = SK[2];
      ctx.lineWidth = 0.45;
      for (let k = -1; k <= 1; k++) {
        ctx.beginPath();
        ctx.moveTo(x + k * r * 0.45, y + r * 0.1);
        ctx.lineTo(x + k * r * 0.45, y + r * 0.8);
        ctx.stroke();
      }
      if (st >= 3) {
        ctx.fillStyle = steel(ctx, x - r, x + r, y - r, y);
        ctx.fillRect(x - r * 0.95, y - r * 0.9, r * 1.9, r * 0.55);
        outline(ctx, 0.35);
      }
    };
    // hinterer Arm (rechts) vom Rumpf verdeckt, nur Unterarm und Faust sichtbar
    rigLimb(ctx, [5.5, -19], [9.4, -12], [10, -4.4], 5, 4.6, 5, SK[1], SK[1]);
    fist(10.2, -2.6, 3.3);
    // kurze, säulenartige Beine mit Steinfüßen
    for (const [hx, fx] of [[-3.4, -4.2], [3.4, 4]]) {
      rigLimb(ctx, [hx, -8], [hx - 0.3, -2], [fx, 2.6], 5.8, 5.2, 5.4, SK[1], SK[0]);
      ctx.fillStyle = grad(ctx, fx - 3.4, fx + 3.6, SK[0], SK[2]);
      ctx.beginPath();
      ctx.moveTo(fx - 3.2, 5.4);
      ctx.lineTo(fx - 3, 2.2);
      ctx.quadraticCurveTo(fx, 1, fx + 3.6, 2.6);
      ctx.lineTo(fx + 3.8, 5.4);
      ctx.closePath();
      ctx.fill();
      outline(ctx, 0.6);
      if (st >= 4) {
        ctx.fillStyle = steel(ctx, fx - 3, fx + 3, 1, 4);
        ctx.fillRect(fx - 3, 2.2, 6.6, 1.4);
        outline(ctx, 0.35);
      }
    }
    // Rumpf: breiter Buckel oben, schmalere Hüfte, leicht nach vorn gebeugt
    ctx.fillStyle = grad(ctx, -10, 10, SK[0], SK[1]);
    ctx.beginPath();
    ctx.moveTo(-5.6, -6.5);
    ctx.quadraticCurveTo(-9.4, -12, -9.8, -18.5);
    ctx.quadraticCurveTo(-9.6, -25.6, -2, -26.6);
    ctx.quadraticCurveTo(6.8, -27.2, 9, -20.5);
    ctx.quadraticCurveTo(9.6, -12.5, 5.8, -6.5);
    ctx.quadraticCurveTo(0, -4.8, -5.6, -6.5);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.8);
    // Brustplatten-Wölbung und Bauchkante
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-7.4, -21);
    ctx.quadraticCurveTo(-3, -24.6, 3.6, -23.4);
    ctx.stroke();
    ctx.strokeStyle = SK[2];
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(-6.2, -14.6);
    ctx.quadraticCurveTo(0, -12.4, 6.6, -14.8);
    ctx.stroke();
    // Oberfläche je Stufe
    if (st === 0) {
      // nasser Lehm: Fingerstriche
      ctx.strokeStyle = 'rgba(255,230,200,0.35)';
      ctx.lineWidth = 0.5;
      for (const [x, y] of [[-6, -18], [-4.6, -10], [4.6, -19], [3.2, -10.5]]) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 1.2, y + 1.4, x + 0.6, y + 3);
        ctx.stroke();
      }
    }
    if (st === 1) {
      // eingebackene Steine
      for (const [x, y, r] of [[-6.4, -17, 1.3], [-3.2, -9.6, 1], [5.8, -18.6, 1.1], [4.4, -9.8, 1.4], [-1, -21.5, 0.9]]) {
        ctx.fillStyle = grad(ctx, x - r, x + r, '#d6d3d1', '#78716c');
        ctx.beginPath();
        ctx.ellipse(x, y, r, r * 0.8, 0.4, 0, Math.PI * 2);
        ctx.fill();
        outline(ctx, 0.3);
      }
    }
    if (st >= 2 && st < 5) {
      // Granit-Sprenkel
      ctx.fillStyle = 'rgba(30,25,20,0.35)';
      for (let k = 0; k < 18; k++) {
        const x = -8 + ((k * 37) % 16), y = -24 + ((k * 23) % 17);
        ctx.fillRect(x, y, 0.5, 0.5);
      }
    }
    crack([-8.2, -19.5, -6.4, -17.4, -6.9, -15]);
    crack([6.5, -22.5, 5.2, -19.8, 6.2, -17.6, 5.4, -15.6]);
    crack([-2.4, -8, -1.2, -9.8, -1.8, -11.2]);
    // Eisenbänder (Stufe 3) bzw. Brustpanzer (ab Stufe 4)
    if (st === 3) {
      ironBand(-9.2, -19.6, 8.8, -17.2, 1.6);
      ironBand(-6.4, -9.2, 6.4, -9.4, 1.6);
    }
    if (st >= 4) {
      ctx.fillStyle = steel(ctx, -8, 8, -25, -11);
      ctx.beginPath();
      ctx.moveTo(-7.8, -22.4);
      ctx.quadraticCurveTo(0, -26, 7.8, -22.6);
      ctx.lineTo(7, -13.2);
      ctx.quadraticCurveTo(0, -10.8, -7, -13.2);
      ctx.closePath();
      ctx.fill();
      outline(ctx, 0.6);
      ctx.strokeStyle = st >= 5 ? '#d9ad3c' : 'rgba(30,30,35,0.6)';
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(-7.4, -16.4);
      ctx.quadraticCurveTo(0, -14, 7.2, -16.4);
      ctx.stroke();
      ctx.fillStyle = '#e7e5e4';
      for (const [x, y] of [[-6.6, -21.2], [6.6, -21.4], [-6.2, -14], [6.2, -14]]) {
        ctx.beginPath();
        ctx.arc(x, y, 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      shine(ctx, -3.6, -21.4, 2.2, 0.8, 0.5);
    }
    // Rune auf der Brust (ab Stufe 2 leuchtend)
    ctx.strokeStyle = st >= 2 ? glow : SK[2];
    ctx.lineWidth = 0.9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -21);
    ctx.lineTo(0, -15.6);
    ctx.moveTo(-2.2, -20.2);
    ctx.lineTo(0, -18.4);
    ctx.lineTo(2.2, -20.2);
    ctx.stroke();
    if (st >= 2) ffGlow(ctx, 0, -18.4, st >= 5 ? 6 : 4, st >= 5 ? 'rgba(250,200,60,0.6)' : 'rgba(163,230,53,0.45)', 'rgba(0,0,0,0)');
    // Spielerfarbe als Tuch um die Hüfte
    ctx.fillStyle = col.main;
    ctx.beginPath();
    ctx.moveTo(-6, -8.6);
    ctx.quadraticCurveTo(0, -6.6, 6.2, -8.6);
    ctx.lineTo(5.8, -6.2);
    ctx.quadraticCurveTo(0, -4.4, -5.6, -6.2);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.4);
    ctx.beginPath();
    ctx.moveTo(-2.6, -6);
    ctx.lineTo(-1.2, -1.6);
    ctx.lineTo(0.6, -5.4);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.35);
    // kleiner Kopf tief zwischen den Schultern, Stirnwulst, glühende Augenschlitze
    ctx.fillStyle = grad(ctx, -2, 6, SK[0], SK[1]);
    ctx.beginPath();
    ctx.ellipse(1.6, -26.6, 3.6, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    outline(ctx, 0.6);
    ctx.fillStyle = SK[2];
    ctx.beginPath();
    ctx.moveTo(-1.8, -27.8);
    ctx.quadraticCurveTo(1.8, -29.6, 5.2, -27.6);
    ctx.lineTo(5, -26.8);
    ctx.quadraticCurveTo(1.8, -28.2, -1.8, -27);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = glow;
    ctx.fillRect(0, -26.6, 1.5, 0.75);
    ctx.fillRect(2.8, -26.6, 1.5, 0.75);
    ffGlow(ctx, 2.1, -26.2, 2.6, st >= 5 ? 'rgba(250,200,60,0.55)' : 'rgba(163,230,53,0.4)', 'rgba(0,0,0,0)');
    if (st >= 4) {
      // Eisenkappe
      ctx.fillStyle = steel(ctx, -2, 5, -30, -27);
      ctx.beginPath();
      ctx.moveTo(-2, -27.6);
      ctx.quadraticCurveTo(1.6, -31.8, 5.2, -27.6);
      ctx.quadraticCurveTo(1.6, -29, -2, -27.6);
      ctx.closePath();
      ctx.fill();
      outline(ctx, 0.4);
    }
    // vorderer Arm (links) vor dem Rumpf: Schulterbrocken, Arm hängt fast bis zum Knie
    rigLimb(ctx, [-6.6, -20.4], [-10.2, -12.6], [-10.6, -4.8], 5.6, 5, 5.4, SK[0], SK[0]);
    crack([-11.2, -16, -10, -14.4, -10.8, -12.8]);
    if (st >= 3) {
      // Armschiene
      ctx.save();
      ctx.translate(-10.4, -8.6);
      ctx.rotate(0.05);
      ctx.fillStyle = steel(ctx, -3, 3, -2, 2);
      ctx.fillRect(-3, -2.2, 6, 3.6);
      outline(ctx, 0.4);
      ctx.restore();
    }
    // Schildwall: dicke Steinplatte als Panzer auf dem Unterarm
    if (hasUp('d3a')) {
      ctx.fillStyle = st >= 4 ? steel(ctx, -15, -6, -16, 0) : grad(ctx, -15, -6, SK[0], SK[2]);
      ctx.beginPath();
      ctx.moveTo(-14.4, -15);
      ctx.lineTo(-7.2, -15.6);
      ctx.lineTo(-6.8, -3.6);
      ctx.lineTo(-14, -3);
      ctx.closePath();
      ctx.fill();
      outline(ctx, 0.6);
    }
    fist(-10.8, -2.8, 3.5);
    // Schulterbrocken (ab Stufe 4 Schulterpanzer), Pikenier: Kristalle wachsen aus den Schultern
    if (hasUp('d3b')) {
      for (const [x, y, h, a] of [[-7.4, -24, 5, -0.4], [-4.6, -25.6, 6.4, -0.1], [6.8, -24.6, 4.6, 0.4]]) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(a);
        ctx.fillStyle = grad(ctx, -1.2, 1.2, st >= 5 ? '#fde68a' : '#d9f99d', st >= 5 ? '#b45309' : '#4d7c0f');
        ctx.beginPath();
        ctx.moveTo(-1.2, 0);
        ctx.lineTo(0, -h);
        ctx.lineTo(1.2, 0);
        ctx.closePath();
        ctx.fill();
        outline(ctx, 0.35);
        ctx.restore();
      }
    }
    ctx.fillStyle = st >= 4 ? steel(ctx, -11, -3, -25, -17) : grad(ctx, -11, -3, SK[0], SK[1]);
    ctx.beginPath();
    ctx.ellipse(-7, -21, 4.2, 3.4, -0.3, 0, Math.PI * 2);
    ctx.fill();
    outline(ctx, 0.6);
    if (st >= 4) shine(ctx, -8, -22.4, 1.6, 0.6, 0.6);
    else crack([-9.6, -22, -8, -20.6, -8.4, -19.2]);
    if (st >= 5) ffGlow(ctx, 0, -14, 12, 'rgba(250,190,60,0.25)', 'rgba(0,0,0,0)');
  },
  knight(ctx, col) {
    // Hexenritter auf schwarzem Ross, spitzer Helm, Flammenlanze
    const st = FIGST.stage;
    ctx.save();
    ctx.translate(0, 6);
    horse2(ctx, '#2b2333', '#4c1d95', col, {
      armored: st >= 2, barding: { main: '#3b2a55', dark: '#140a20', light: col.main }, eyes: 'rgba(190,255,120,0.95)', flameMane: '#c084fc', emblem: false, tattered: true, smoke: true,
      chanfron: (c) => ffSkull(c, 21.2, -29.5, 1.8, '#a3e635'),
    });
    fdReins(ctx, [-2.4, -24.2], '#1c1917');
    const dark = { main: '#3b2a55', dark: '#140a20', light: col.light };
    rigRider(ctx, col, {
      armored: st >= 2, kind: st >= 2 ? 'plate' : 'mail', legCol: '#2a1838', sleeve: '#3b2a55', sign: 'skull', tabardCol: dark,
      capeCol: { main: '#2a1838', dark: '#0b0612', light: col.main }, tattered: true,
      weapon: 'lance', lanceLen: hasUp('k3a') ? 58 : 46, lanceCol: st >= 4 ? '#1f1b24' : '#4c3a5a',
      shield: [hasUp('k3b') ? 10.5 : 8, hasUp('k3b') ? 17 : 13, 'none', col],
      lanceTip: (c, x, y, ang) => {
        // Dornenspitze mit grüner Flamme
        c.save();
        c.translate(x, y);
        c.rotate(ang);
        c.fillStyle = steel(c, -1, 6, -2, 2);
        c.beginPath();
        c.moveTo(-0.5, -1.3);
        c.lineTo(5.5, 0);
        c.lineTo(-0.5, 1.3);
        c.lineTo(1.2, 0);
        c.closePath();
        c.fill();
        outline(c, 0.4);
        c.restore();
        if (st >= 1) ffGlow(c, x + Math.cos(ang) * 3, y + Math.sin(ang) * 3, 4, 'rgba(170,255,120,0.95)', 'rgba(20,160,60,0)');
      },
      extra: (c) => {
        // leuchtende Runen auf der Rüstung, Kette über der Brust, Dornen auf der Schulter
        c.strokeStyle = 'rgba(190,255,120,0.9)';
        c.lineWidth = 0.4;
        c.beginPath();
        for (const [rx, ry] of [[-4.2, -29], [3, -29]]) {
          c.moveTo(rx, ry);
          c.lineTo(rx + 0.6, ry + 2);
          c.lineTo(rx - 0.4, ry + 3);
          c.moveTo(rx + 0.2, ry + 1);
          c.lineTo(rx + 1, ry + 0.6);
        }
        c.stroke();
        c.strokeStyle = '#9ca3af';
        c.lineWidth = 0.5;
        c.setLineDash([0.8, 0.5]);
        c.beginPath();
        c.moveTo(-5, -31.5);
        c.quadraticCurveTo(-1, -26, 3.5, -31);
        c.stroke();
        c.setLineDash([]);
        if (st >= 2) {
          c.fillStyle = '#e7e5e4';
          for (const [px, py] of [[2.2, -33.6], [4.6, -33.2]]) {
            c.beginPath();
            c.moveTo(px - 0.7, py + 0.6);
            c.lineTo(px, py - 2.2);
            c.lineTo(px + 0.7, py + 0.6);
            c.fill();
          }
        }
      },
      head: () => {
        // Spitzhelm mit leuchtendem Sehschlitz
        ctx.fillStyle = steel(ctx, -5, 6, -12, 4);
        ctx.beginPath();
        ctx.moveTo(-5, 4);
        ctx.lineTo(-4.4, -2.5);
        ctx.quadraticCurveTo(-2, -8.5, 3, -12.5);
        ctx.quadraticCurveTo(1, -6.5, 5.4, -2.5);
        ctx.lineTo(5.2, 4);
        ctx.closePath();
        ctx.fill();
        outline(ctx, 0.7);
        ctx.fillStyle = '#a3e635';
        ctx.fillRect(0, -1, 4.4, 1);
        ctx.fillStyle = '#1b1d21';
        for (const hy of [1.4, 2.6]) for (const hx of [1.6, 2.8, 4]) ctx.fillRect(hx, hy, 0.5, 0.5);
        shine(ctx, -2.6, -2, 0.7, 2, 0.4);
        if (hasUp('k3a') || st >= 5) ffFlames(ctx, [[3, -12.5]], st >= 5 ? '#fde047' : '#a3e635', 3);
      },
    });
    ffSkull(ctx, -7.6, -26.8, 2);
    ctx.restore();
  },
  griffin(ctx, col) {
    // Besenhexe mit Gelenken: sitzt seitlich auf dem Besen (Beine vorn herab), hält den Stiel mit der rechten Hand
    // (Arm hinter dem Körper), die linke Hand ist zur Zaubergeste erhoben
    const st = FIGST.stage;
    const dress = '#3b2a55', skin = skinOf();
    const glow = hasUp('f3a') || st >= 5 ? ['rgba(190,255,120,0.95)', 'rgba(40,160,40,0)'] : ['rgba(216,180,254,0.95)', 'rgba(120,0,200,0)'];
    ctx.save();
    ctx.translate(0, -6);
    // Besen: Stiel schräg nach vorn oben, Reisigbündel hinten mit Bindung
    const by = (x) => -2 - (x + 14) * 12 / 34;
    ffLine(ctx, -14, -2, 20, -14, 1.6, '#7a5530');
    ctx.fillStyle = grad(ctx, -24, -12, '#e8c46a', '#9a7a2a');
    ctx.beginPath();
    ctx.moveTo(-13, -4.5);
    ctx.lineTo(-25, -4);
    ctx.lineTo(-24, 4);
    ctx.lineTo(-13, 0.5);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.6);
    ctx.strokeStyle = 'rgba(90,60,20,0.6)';
    ctx.lineWidth = 0.35;
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      ctx.moveTo(-13.5, -3.6 + k * 1.1);
      ctx.lineTo(-24.4, -3.4 + k * 2.2);
      ctx.stroke();
    }
    ctx.fillStyle = '#5a3a1e';
    ctx.fillRect(-14.2, -4.8, 1.6, 5.6);
    // grüne Flammen auf den Borsten
    if (hasUp('f3a') || st >= 5) ffFlames(ctx, [[-18.6, -3.6], [-21.6, -2.8], [-23.4, 0.4]], '#a3e635', 3.2);
    if (hasUp('f3b')) {
      ctx.fillStyle = steel(ctx, -14, -9, -6, 2);
      ctx.fillRect(-12, -5.6, 4, 5.4);
      outline(ctx, 0.5);
    }
    if (st >= 4) {
      // schwarze Katze hinten auf dem Besen
      ctx.fillStyle = '#0b0b0f';
      ctx.beginPath();
      ctx.ellipse(-9, by(-9) - 1.8, 2.6, 1.8, 0, 0, Math.PI * 2);
      ctx.arc(-7, by(-7) - 3.6, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.fillRect(-6.6, by(-7) - 4, 0.8, 0.6);
    }
    // rechter Arm hinter dem Körper, Faust am Stiel vorn
    const H = [9.4, by(9.4)], E = [7.2, -14.6], ang = Math.atan2(-12, 34);
    rigArm(ctx, [3.9, -20.1], H, { sleeve: dress, skin, elbow: E, grip: ang + Math.PI / 2 });
    // Beine seitlich vorn herab, Rock darüber
    rigLeg(ctx, [-2.2, -8.6], [3.2, -1], { trouser: '#1c1424', boot: '#140a20', l1: 6.2, l2: 6.2 });
    rigLeg(ctx, [1.6, -8.6], [6.8, -1.6], { trouser: '#1c1424', boot: '#140a20', l1: 6.2, l2: 6.2 });
    ctx.fillStyle = grad(ctx, -6, 8, shade(dress, 0.3), dress);
    ctx.beginPath();
    ctx.moveTo(-5.4, -12.6);
    ctx.lineTo(5.4, -12.6);
    ctx.quadraticCurveTo(8.6, -9.4, 9.4, -4.8);
    ctx.lineTo(6.6, -5.4);
    ctx.lineTo(5.2, -3.8);
    ctx.lineTo(3.4, -5.2);
    ctx.lineTo(1.6, -3.8);
    ctx.quadraticCurveTo(-4, -5.2, -5.8, -7.8);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.6);
    ffBodice(ctx, col, dress);
    if (st >= 2) {
      // Kettenhemd unter dem Mieder (Stufe 2)
      fdScales(ctx, 0, -17.4, 4.6, 3, 'rgba(180,190,200,0.5)', 0.7);
    }
    rigHeadOn(ctx, () => {
      // langes dunkles Haar hinter dem Gesicht
      ctx.fillStyle = '#1c1424';
      ctx.beginPath();
      ctx.moveTo(-3.8, -1);
      ctx.quadraticCurveTo(-7, 6, -4.4, 10.4);
      ctx.quadraticCurveTo(-2.4, 6, -1, 2);
      ctx.closePath();
      ctx.fill();
      face(ctx, 0, 0);
      ffWitchHat(ctx, 0, -0.4, col);
    }, skin);
    // linke Hand erhoben mit Zauberlicht
    const LH = [-6.4, -22.2];
    rigArm(ctx, [-3.9, -20.1], LH, { sleeve: dress, skin, elbow: [-7.8, -14.8] });
    ffGlow(ctx, LH[0] - 0.4, LH[1] - 3.4, 3.2, glow[0], glow[1]);
    ctx.restore();
  },
  catapult(ctx, col) {
    // Fluchkessel: Kessel auf Rädern mit brodelndem Gift und Schöpfarm
    const st = FIGST.stage;
    const wheel = (x) => {
      ctx.fillStyle = '#3b2a1a';
      ctx.beginPath();
      ctx.arc(x, 2, 5, 0, Math.PI * 2);
      ctx.fill();
      outline(ctx, 0.7);
      ctx.strokeStyle = '#7a5530';
      ctx.lineWidth = 0.8;
      for (let a = 0; a < 3; a++) {
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(a) * 4, 2 + Math.sin(a) * 4);
        ctx.lineTo(x - Math.cos(a) * 4, 2 - Math.sin(a) * 4);
        ctx.stroke();
      }
    };
    wheel(-9);
    ffLine(ctx, -14, -3, 14, -3, 2.4, '#5c3b1b');
    // Wurfarm mit Schöpfkelle
    ffLine(ctx, 8, -6, -10, -30, 2, '#5c3b1b');
    ctx.fillStyle = '#3a3f45';
    ctx.beginPath();
    ctx.arc(-11, -31, 3.2, 0, Math.PI);
    ctx.fill();
    outline(ctx, 0.5);
    ffGlow(ctx, -11, -32.5, hasUp('c3a') ? 4.6 : 3.6, 'rgba(170,255,120,0.95)', 'rgba(20,160,60,0)');
    // Kessel
    ctx.fillStyle = grad(ctx, -9, 9, '#4b5058', '#0d0e11');
    ctx.beginPath();
    ctx.moveTo(-9, -14);
    ctx.quadraticCurveTo(-10, 0, 0, 1);
    ctx.quadraticCurveTo(10, 0, 9, -14);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.8);
    if (st >= 2) {
      ctx.strokeStyle = '#9ca3af';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-9.4, -9);
      ctx.quadraticCurveTo(0, -7, 9.4, -9);
      ctx.stroke();
    }
    ctx.fillStyle = hasUp('c3b') ? '#c084fc' : '#84cc16';
    ctx.beginPath();
    ctx.ellipse(0, -14, 9, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
    for (const [bx, by, r] of [[-4, -16, 1.6], [2, -17.5, 2.2], [5, -15.5, 1.2]]) {
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ffFlames(ctx, [[-4, 3], [0, 4], [4, 3]], '#f97316', 2.4);
    wheel(9);
    ctx.fillStyle = col.main;
    ctx.fillRect(-3, -10, 6, 4);
    outline(ctx, 0.4);
    if (st >= 5) ffSkull(ctx, 0, -8, 2.2, '#a3e635');
    // Kultist rührt mit einer langen Kelle im Kessel
    ffLine(ctx, -13.6, -21, -3, -13.2, 1, '#3b2a1a');
    ctx.fillStyle = '#3a3f45';
    ctx.beginPath();
    ctx.ellipse(-2.6, -13.4, 1.8, 0.9, 0.6, 0, Math.PI * 2);
    ctx.fill();
    siegeCrew(ctx, col, -17, witchCrew(col), [[-12.8, -20.4], [-10.6, -18.8]], [[-13.6, -14.6], [-16, -14.2]], 0.64 + Math.PI / 2);
  },
  trebuchet(ctx, col) {
    drawTrebuchet(ctx, col, ['#cfc4a8', '#6f6551', '#3b2f4a'], witchCrew(col));
    ffSkull(ctx, -2, -6, 2.6, '#a3e635');
  },
  mage(ctx, col) {
    // Hexenmeister: dunkles Gewand, Hexenhut, Totenkopfstab mit grüner Flamme, Zauberlicht in der erhobenen Hand
    const st = FIGST.stage;
    const fl = hasUp('m3a') ? ['rgba(255,140,40,0.95)', 'rgba(220,40,0,0)'] : ['rgba(170,255,120,0.95)', 'rgba(20,160,60,0)'];
    if (hasUp('m3b')) {
      ctx.strokeStyle = 'rgba(216,180,254,0.85)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.ellipse(0, 5, 13, 4, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    rigMage(ctx, col, {
      robe: '#1a0f28', haft: '#3b2a1a', spell: fl,
      body: st >= 2 ? (c) => { for (const sx of [-3, 0, 3]) ffSkull(c, sx, -9.6, 1.1); } : null,
      staffTop: (c, x, y) => {
        ffSkull(c, x, y - 2, 2.8, st >= 1 ? '#a3e635' : null);
        ffGlow(c, x, y - 7, st >= 5 ? 6.5 : 4.5, fl[0], fl[1]);
      },
      head: () => {
        face(ctx, 0, 0, '#d1d5db');
        ffWitchHat(ctx, 0, -0.2, col);
      },
    });
    if (st >= 4) ffRaven(ctx, 11.2, -27.4);
  },
  basilisk(ctx, col) {
    // Riesenkröte mit Warzen und Giftzunge
    const st = FIGST.stage;
    const skin = st >= 5 ? ['#7c3aed', '#2e1065', '#c4b5fd'] : ['#5b7a2a', '#22330e', '#a3c45a'];
    ctx.save();
    ctx.translate(0, 2);
    // Hinterbein
    ctx.fillStyle = grad(ctx, -18, -4, skin[2], skin[1]);
    ctx.beginPath();
    ctx.ellipse(-11, -2, 8, 5, -0.3, 0, Math.PI * 2);
    ctx.fill();
    outline(ctx, 0.7);
    // Leib
    const g = ctx.createRadialGradient(-3, -16, 2, 0, -10, 18);
    g.addColorStop(0, skin[2]);
    g.addColorStop(0.55, skin[0]);
    g.addColorStop(1, skin[1]);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, -10, 17, 12, -0.1, 0, Math.PI * 2);
    ctx.fill();
    outline(ctx, 0.9);
    // Bauch
    ctx.fillStyle = '#e8dca0';
    ctx.beginPath();
    ctx.ellipse(6, -3, 9, 5, -0.2, 0, Math.PI);
    ctx.fill();
    // Warzen
    ctx.fillStyle = shade(skin[1], 0.1);
    for (const [wx, wy] of [[-8, -16], [-3, -19], [2, -17], [-10, -9], [-5, -12], [4, -13]]) {
      ctx.beginPath();
      ctx.arc(wx, wy, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
    // Panzerplatten (b3b) und Stacheln (Stufe 4)
    if (hasUp('b3b')) {
      ctx.fillStyle = steel(ctx, -10, 6, -24, -14);
      ctx.beginPath();
      ctx.ellipse(-3, -19, 9, 3.5, -0.1, Math.PI, 0);
      ctx.fill();
      outline(ctx, 0.5);
    }
    if (st >= 4) for (let k = 0; k < 4; k++) {
      ctx.fillStyle = '#e7e5e4';
      ctx.beginPath();
      ctx.moveTo(-10 + k * 4, -20 + Math.abs(k - 1.5));
      ctx.lineTo(-9 + k * 4, -25 + Math.abs(k - 1.5));
      ctx.lineTo(-8 + k * 4, -20 + Math.abs(k - 1.5));
      ctx.fill();
    }
    // Vorderbein
    ctx.fillStyle = grad(ctx, 8, 16, skin[2], skin[1]);
    ctx.beginPath();
    ctx.ellipse(12, 0, 4, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    outline(ctx, 0.6);
    // Maul und Glubschaugen
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(16.5, -9);
    ctx.quadraticCurveTo(10, -6, 4, -9);
    ctx.stroke();
    for (const ex of [6, 11.5]) {
      ctx.fillStyle = grad(ctx, ex - 3, ex + 3, skin[2], skin[0]);
      ctx.beginPath();
      ctx.arc(ex, -19, 3.2, 0, Math.PI * 2);
      ctx.fill();
      outline(ctx, 0.6);
      ctx.fillStyle = hasUp('b3a') ? '#ef4444' : '#fde047';
      ctx.beginPath();
      ctx.arc(ex + 0.6, -19.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#111';
      ctx.fillRect(ex - 0.2, -20.2, 1.6, 0.8);
    }
    // Giftzunge
    ffLine(ctx, 16, -8.5, 24, -14, 1.3, '#db2777', [22, -7]);
    ffGlow(ctx, 24, -14, 2.4, 'rgba(170,255,120,0.9)', 'rgba(20,160,60,0)');
    // Halsband in Spielerfarbe
    ctx.strokeStyle = col.main;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(9, -10, 8, 0.6, 1.4);
    ctx.stroke();
    ctx.restore();
  },
  blackknight(ctx, col) {
    // Todesritter: Skelett in dunkler Rüstung mit Dornenkrone und Sense (Doppelaxt: zusätzlich Axtblatt), zerfetzter Umhang
    const st = FIGST.stage;
    rigBlackKnight(ctx, col, {
      kind: 'darkplate', armored: true, armoredLegs: true, armorCol: '#2a2730', skin: '#e7e2d3', fistArmored: false,
      cape: { main: '#2a1838', dark: '#0b0612', light: col.main }, spikes: st >= 2, haftCol: '#1c1917',
      head: () => {
        ffSkull(ctx, 0.5, 0, 4.4, st >= 5 ? '#fde047' : '#a3e635');
        ffGlow(ctx, 0.5, 0, 3, 'rgba(170,255,120,0.5)', 'rgba(20,160,60,0)');
        ctx.fillStyle = '#1c1917';
        for (const cx of [-3, -1, 1, 3]) {
          ctx.beginPath();
          ctx.moveTo(cx - 0.9, -3.4);
          ctx.lineTo(cx + 0.5, -7.5);
          ctx.lineTo(cx + 1.1, -3.4);
          ctx.fill();
        }
      },
      blade: (c, x, y, ang) => {
        thScythe(c, x, y, ang, 0.9, false);
        if (hasUp('x3a')) ffAxe(c, x - Math.cos(ang) * 4, y - Math.sin(ang) * 4, ang, 0.8);
      },
    });
  },
  troll(ctx, col) {
    // Fluchbaum: verfluchter wandelnder Baum
    drawCurseTree(ctx, col);
  },
  giant(ctx, col) {
    // Ur-Raditron: uralter, riesiger Fluchbaum
    ctx.save();
    ctx.scale(1.35, 1.35);
    ctx.translate(0, -1.4);
    drawCurseTree(ctx, col, true);
    ctx.restore();
  },
  dragon(ctx, col) {
    drawDragon(ctx, col, ['#c9c1ad', '#5b5446', '#f3efe4', '#8a826e']);
  },
};
// Flammenzungen an Punkten
function ffFlames(ctx, pts, c, s = 3) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const [x, y] of pts) {
    const g = ctx.createRadialGradient(x, y, 0.2, x, y - s, s * 1.4);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.35, c);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - s * 0.7, y);
    ctx.quadraticCurveTo(x - s * 0.6, y - s, x, y - s * 2);
    ctx.quadraticCurveTo(x + s * 0.6, y - s, x + s * 0.7, y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// ---------------------------------------------------------------- Drachenmenschen
const DK_SKIN = ['#a3c45a', '#3f6212', '#d9f99d'];
// Echsenkopf von der Seite, Schnauze nach rechts: Hörner, gelbes Schlitzauge, ab Stufe 5 goldener Kamm
function dkHead(ctx, x, y, s = 1, skin = DK_SKIN) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Hörner nach hinten
  ctx.fillStyle = grad(ctx, -9, -1, '#f5ecd5', '#a8946c');
  for (const dy of [0, 2]) {
    ctx.beginPath();
    ctx.moveTo(-2.5, -3.5 + dy);
    ctx.quadraticCurveTo(-7, -6 + dy, -9.5, -3 + dy);
    ctx.quadraticCurveTo(-6.5, -4 + dy, -3, -1.5 + dy);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.5);
  }
  const g = ctx.createRadialGradient(0, -3, 0.5, 1, -1, 8);
  g.addColorStop(0, skin[2]);
  g.addColorStop(0.5, skin[0]);
  g.addColorStop(1, skin[1]);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-4.2, 1.8);
  ctx.quadraticCurveTo(-5, -5, 0, -5.4);
  ctx.quadraticCurveTo(4, -5.2, 6.4, -2.6);
  ctx.lineTo(9, -1);
  ctx.quadraticCurveTo(9.6, 1.2, 7.8, 2);
  ctx.lineTo(2.5, 3.8);
  ctx.quadraticCurveTo(-2, 4.8, -4.2, 1.8);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.7);
  ctx.strokeStyle = 'rgba(20,30,5,0.8)';
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(8.6, 0.9);
  ctx.lineTo(2.2, 2.4);
  ctx.stroke();
  ctx.fillStyle = '#f5f0e2';
  for (const tx of [3.4, 5.2, 7]) {
    ctx.beginPath();
    ctx.moveTo(tx, 1.9 - (tx - 3) * 0.2);
    ctx.lineTo(tx + 0.5, 3.1 - (tx - 3) * 0.2);
    ctx.lineTo(tx + 1, 1.7 - (tx - 3) * 0.2);
    ctx.fill();
  }
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.arc(8, -1, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.ellipse(1.8, -2.4, 1.6, 1.1, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#111';
  ctx.fillRect(1.6, -3.4, 0.5, 2);
  // Rückenkamm
  ctx.fillStyle = FIGST.stage >= 5 ? '#facc15' : shade(skin[1], -0.2);
  for (let k = 0; k < 4; k++) {
    ctx.beginPath();
    ctx.moveTo(-4 + k * 1.6, -4.6 + k * 0.2);
    ctx.lineTo(-4.6 + k * 1.6, -7.4 + k * 0.4);
    ctx.lineTo(-2.6 + k * 1.6, -4.8 + k * 0.2);
    ctx.fill();
  }
  ctx.restore();
}
// Echsenschwanz nach hinten links
function dkTail(ctx, x, y, len = 14, skin = DK_SKIN) {
  ctx.fillStyle = grad(ctx, x - len, x, skin[0], skin[1]);
  ctx.beginPath();
  ctx.moveTo(x, y - 3);
  ctx.quadraticCurveTo(x - len * 0.6, y - 1, x - len, y + 3);
  ctx.quadraticCurveTo(x - len * 0.5, y + 3, x, y + 2);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.6);
}
// Bronzehelm mit Kamm (Drachenmenschen)
function dkHelm(ctx, x, y) {
  ctx.fillStyle = steel(ctx, x - 5, x + 5, y - 7, y);
  ctx.beginPath();
  ctx.moveTo(x - 4.6, y - 1);
  ctx.quadraticCurveTo(x - 4.6, y - 7, x + 0.5, y - 7.2);
  ctx.quadraticCurveTo(x + 5.5, y - 6.5, x + 6, y - 2.2);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.6);
  dragonCrest(ctx, x, y - 0.8);
}
// Echsenkrieger-Grundgestalt (Beine, Schwanz, Körper, Kopf)
function dkBody(ctx, col, armor) {
  dkTail(ctx, -2, -1, 14);
  legs(ctx, 0, 6, DK_SKIN[1]);
  torso(ctx, 0, 6, col, armor);
}
// Raptor (Reittier): läuft auf zwei Beinen, langer Schwanz
// Glied aus mehreren Teilen ohne sichtbare Trennlinie: erst alle Umrisse, dann alle Füllungen
function limbSmooth(ctx, pts, ws, c) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const pass of [0, 1]) {
    for (let i = 0; i < pts.length - 1; i++) {
      ctx.strokeStyle = pass ? c : 'rgba(20,14,10,0.85)';
      ctx.lineWidth = ws[i] + (pass ? 0 : 1);
      ctx.beginPath();
      ctx.moveTo(pts[i][0], pts[i][1]);
      ctx.lineTo(pts[i + 1][0], pts[i + 1][1]);
      ctx.stroke();
    }
  }
}
function dkRaptor(ctx, coat, armored) {
  const dark = shade(coat, -0.45), light = shade(coat, 0.35);
  const leg = (x, far) => {
    const c = far ? shade(coat, -0.5) : shade(coat, -0.15);
    limbSmooth(ctx, [[x, -13], [x + 4, -6], [x + 1, 3]], [3.6, 2.2], c);
    ctx.fillStyle = '#2a2018';
    ctx.beginPath();
    ctx.moveTo(x - 1, 3);
    ctx.lineTo(x + 5, 3.2);
    ctx.lineTo(x + 1.5, 1);
    ctx.fill();
  };
  leg(-6, true);
  // Schwanz, Leib und Hals: erst alle Umrisse, dann alle Füllungen – so bleibt kein Strich, wo sie sich überlappen
  const tailP = () => {
    ctx.beginPath();
    ctx.moveTo(-9, -19);
    ctx.quadraticCurveTo(-22, -22, -30, -17);
    ctx.quadraticCurveTo(-20, -14, -9, -12);
    ctx.closePath();
  };
  const bodyP = () => {
    ctx.beginPath();
    ctx.ellipse(-1, -16, 12, 6.4, -0.08, 0, Math.PI * 2);
  };
  const neckP = () => {
    ctx.beginPath();
    ctx.moveTo(7, -20);
    ctx.quadraticCurveTo(12, -30, 16, -32);
    ctx.quadraticCurveTo(22, -33, 27, -30);
    ctx.quadraticCurveTo(28, -28, 26, -27);
    ctx.lineTo(19, -27);
    ctx.quadraticCurveTo(15, -22, 11, -12);
    ctx.closePath();
  };
  for (const [path, w] of [[tailP, 1.4], [bodyP, 1.8], [neckP, 1.6]]) {
    path();
    outline(ctx, w);
  }
  tailP();
  ctx.fillStyle = grad(ctx, -28, -8, light, coat);
  ctx.fill();
  const g = ctx.createLinearGradient(0, -23, 0, -9);
  g.addColorStop(0, light);
  g.addColorStop(0.5, coat);
  g.addColorStop(1, dark);
  bodyP();
  ctx.fillStyle = g;
  ctx.fill();
  neckP();
  ctx.fillStyle = grad(ctx, 6, 24, light, coat);
  ctx.fill();
  ctx.strokeStyle = '#111';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(26, -28.3);
  ctx.lineTo(19.5, -28.5);
  ctx.stroke();
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.ellipse(18.5, -30.7, 1.1, 0.8, 0, 0, Math.PI * 2);
  ctx.fill();
  // kurze Arme aus Ober- und Unterarm (ohne Strich am Gelenk) mit drei Krallen
  limbSmooth(ctx, [[8.6, -17.2], [11, -13.4], [14.2, -14.6]], [1.9, 1.4], shade(coat, -0.2));
  ctx.strokeStyle = '#2a2018';
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  for (const [dx, dy] of [[1.4, -0.9], [1.6, 0], [1.2, 0.9]]) {
    ctx.moveTo(14.4, -14.6);
    ctx.lineTo(14.4 + dx, -14.6 + dy);
  }
  ctx.stroke();
  leg(0, false);
  if (armored) {
    ctx.fillStyle = steel(ctx, -8, 6, -24, -16);
    ctx.beginPath();
    ctx.ellipse(-1, -20, 9, 3, 0, Math.PI, 0);
    ctx.fill();
    outline(ctx, 0.5);
  }
}
// Flügelloser Drache als Reittier (Drachenritter): Schuppen, Bauchplatten, Krallen, Rückenstacheln
function dkDrake(ctx, coat, armored, col) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const light = shade(coat, 0.35), dark = shade(coat, -0.45), far = shade(coat, -0.55);
  const belly = '#e3c27a';
  const leg = (pts, w, c) => {
    ffLine(ctx, pts[0][0], pts[0][1], pts[1][0], pts[1][1], w, c);
    ffLine(ctx, pts[1][0], pts[1][1], pts[2][0], pts[2][1], w * 0.8, c);
    const [fx, fy] = pts[2];
    ctx.fillStyle = '#f5ecd5';
    for (const d of [-1.6, 0, 1.6]) {
      ctx.beginPath();
      ctx.moveTo(fx + d - 0.5, fy);
      ctx.quadraticCurveTo(fx + d + 1.2, fy + 0.4, fx + d + 1.6, fy + 1.8);
      ctx.lineTo(fx + d + 0.5, fy + 0.6);
      ctx.closePath();
      ctx.fill();
    }
  };
  leg([[7, -11], [9, -5], [9.6, 1.4]], 3.2, far);
  leg([[-8, -12], [-11, -5.5], [-9.4, 1.4]], 3.4, far);
  // Schwanz mit Stacheln
  ctx.fillStyle = grad(ctx, -28, -12, light, coat);
  ctx.beginPath();
  ctx.moveTo(-12, -19);
  ctx.quadraticCurveTo(-22, -18, -28, -6);
  ctx.quadraticCurveTo(-21, -10, -12, -10.5);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.7);
  ctx.fillStyle = dark;
  for (let k = 0; k < 4; k++) {
    const x = -15 - k * 3.2, y = -18.2 + k * 2.6;
    ctx.beginPath();
    ctx.moveTo(x - 1, y + 0.6);
    ctx.lineTo(x - 0.6, y - 2.2);
    ctx.lineTo(x + 0.8, y + 0.4);
    ctx.fill();
  }
  // Rumpf
  const body = () => {
    ctx.beginPath();
    ctx.ellipse(-1, -14.2, 14, 6.6, -0.03, 0, Math.PI * 2);
  };
  const g = ctx.createLinearGradient(0, -21, 0, -7.5);
  g.addColorStop(0, light);
  g.addColorStop(0.5, coat);
  g.addColorStop(1, dark);
  ctx.fillStyle = g;
  body();
  ctx.fill();
  outline(ctx, 0.9);
  fdScales(ctx, -1, -15.5, 13.6, 5.2, 'rgba(0,0,0,0.28)', 1.3);
  // Bauchplatten
  ctx.save();
  body();
  ctx.clip();
  ctx.fillStyle = belly;
  ctx.fillRect(-14, -10, 28, 4);
  ctx.strokeStyle = 'rgba(90,60,20,0.5)';
  ctx.lineWidth = 0.4;
  for (let x = -12; x < 13; x += 2.4) {
    ctx.beginPath();
    ctx.moveTo(x, -10);
    ctx.lineTo(x + 0.4, -7);
    ctx.stroke();
  }
  fdMuscle(ctx, 9, -13, 4, 5, 0.3, 0.3);
  fdMuscle(ctx, -10, -14, 4.5, 5, -0.2, 0.28);
  ctx.restore();
  // Hals
  ctx.fillStyle = grad(ctx, 6, 20, light, coat);
  ctx.beginPath();
  ctx.moveTo(6, -19.5);
  ctx.quadraticCurveTo(11, -28, 16, -31);
  ctx.lineTo(19.5, -28.5);
  ctx.quadraticCurveTo(16, -22, 13.5, -11.5);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.8);
  fdScales(ctx, 12, -22, 4, 8, 'rgba(0,0,0,0.25)', 1.1, 0.6);
  ctx.strokeStyle = belly;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(14.5, -12.5);
  ctx.quadraticCurveTo(16.5, -21, 19, -27.5);
  ctx.stroke();
  // Rückenstacheln über Rücken und Hals
  ctx.fillStyle = shade(coat, -0.55);
  const spikes = [[-11, -20], [-7, -20.6], [-3, -20.9], [1, -21], [5, -20.6], [8.5, -22.5], [11, -25.5], [13.5, -28.6]];
  for (const [x, y] of spikes) {
    ctx.beginPath();
    ctx.moveTo(x - 1.2, y + 0.6);
    ctx.lineTo(x - 0.2, y - 2.8);
    ctx.lineTo(x + 1.2, y + 0.5);
    ctx.closePath();
    ctx.fill();
  }
  // Kopf
  dkHead(ctx, 18.5, -31, 1.45, [coat, dark, light]);
  ctx.fillStyle = 'rgba(200,200,200,0.35)';
  ctx.beginPath();
  ctx.arc(31.5, -31.5, 1.2, 0, Math.PI * 2);
  ctx.arc(33.3, -33.2, 0.9, 0, Math.PI * 2);
  ctx.fill();
  leg([[10, -11], [12.4, -4.6], [12.8, 1.6]], 3.6, shade(coat, -0.15));
  leg([[-9.5, -12.5], [-12.6, -5.4], [-10.6, 1.6]], 3.8, shade(coat, -0.18));
  if (armored) {
    // Kriegsdecke in Spielerfarbe mit Bronzeplatten
    ctx.fillStyle = cloth(ctx, -12, 9, col);
    ctx.beginPath();
    ctx.moveTo(-11, -19.5);
    ctx.lineTo(8, -20);
    ctx.lineTo(8.5, -10.5);
    for (let k = 0; k <= 6; k++) ctx.lineTo(8.5 - k * 3.3, k % 2 ? -8.5 : -10.5);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.6);
    ctx.fillStyle = steel(ctx, -10, 8, -21, -16);
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      ctx.ellipse(-7.5 + k * 4.6, -18, 2.4, 1.6, 0, Math.PI, 0);
      ctx.fill();
      outline(ctx, 0.4);
    }
  } else {
    ctx.fillStyle = grad(ctx, -7, 5, '#9a6a3a', '#3e2614');
    ctx.beginPath();
    ctx.moveTo(-7.4, -20.4);
    ctx.quadraticCurveTo(-8.6, -24, -6.8, -24);
    ctx.quadraticCurveTo(-1, -20.6, 3.4, -21.4);
    ctx.quadraticCurveTo(5, -24.6, 6.2, -22.6);
    ctx.lineTo(4.6, -19.6);
    ctx.lineTo(-6.6, -19.6);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.5);
    ctx.fillStyle = col.main;
    ctx.fillRect(-7, -19.6, 11.5, 4);
    outline(ctx, 0.4);
  }
}
// Fledermausflügel (Wyvern), in Spielerfarbe
function dkWing(ctx, x, y, col, far, s = 1) {
  ctx.save();
  ctx.globalAlpha = far ? 0.8 : 1;
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = grad(ctx, -26, 0, col.main, shade(col.dark, -0.2));
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-8, -20);
  ctx.lineTo(-26, -26);
  ctx.quadraticCurveTo(-22, -18, -24, -12);
  ctx.quadraticCurveTo(-18, -12, -16, -6);
  ctx.quadraticCurveTo(-10, -6, -8, 0);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.6);
  ctx.strokeStyle = 'rgba(20,10,5,0.7)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-8, -20);
  ctx.lineTo(-24, -12);
  ctx.moveTo(-8, -20);
  ctx.lineTo(-16, -6);
  ctx.stroke();
  ctx.restore();
}
// Erdwyrm: gewaltige, geringelte Schlange mit Drachenkopf und Felsplatten; king = Wyrmkönig mit Krone
function dkWyrm(ctx, col, king) {
  const st = FIGST.stage;
  const sk = st >= 4 ? ['#5b4636', '#1c140e', '#9a7a5a'] : ['#7a5a36', '#2e1e10', '#c49a62'];
  ctx.save();
  ctx.scale(king ? 1.35 : 1.15, king ? 1.35 : 1.15);
  const ring = (x, y, rx, ry) => {
    const g = ctx.createRadialGradient(x - rx * 0.3, y - ry * 0.5, 1, x, y, rx);
    g.addColorStop(0, sk[2]);
    g.addColorStop(0.6, sk[0]);
    g.addColorStop(1, sk[1]);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    outline(ctx, 0.9);
  };
  ring(-6, 1, 16, 6);
  ring(4, -4, 13, 5.5);
  // Hals steigt auf
  ctx.fillStyle = grad(ctx, 2, 16, sk[2], sk[0]);
  ctx.beginPath();
  ctx.moveTo(4, -6);
  ctx.quadraticCurveTo(0, -24, 8, -36);
  ctx.lineTo(16, -34);
  ctx.quadraticCurveTo(10, -22, 14, -6);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 0.9);
  // Bauchschuppen
  ctx.strokeStyle = 'rgba(240,210,150,0.6)';
  ctx.lineWidth = 0.8;
  for (let k = 0; k < 5; k++) {
    ctx.beginPath();
    ctx.moveTo(11 - k * 0.6, -10 - k * 5);
    ctx.lineTo(14 - k * 0.4, -10 - k * 5);
    ctx.stroke();
  }
  // Felsplatten auf dem Rücken
  ctx.fillStyle = grad(ctx, -14, 8, '#9ca3af', '#4b5563');
  for (const [px, py, r] of [[-12, -3, 3.4], [-5, -5, 3.8], [2, -9, 3.2], [3, -18, 3], [5, -27, 2.6]]) {
    ctx.beginPath();
    ctx.moveTo(px - r, py);
    ctx.lineTo(px - r * 0.3, py - r * 1.3);
    ctx.lineTo(px + r * 0.8, py - r * 0.6);
    ctx.lineTo(px + r, py);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.5);
  }
  // Kopf
  dkHead(ctx, 13, -38, 1.5, sk);
  if (hasUp('o3a')) ffGlow(ctx, 15.5, -41.6, 2.5, 'rgba(255,90,40,0.9)', 'rgba(255,0,0,0)');
  if (king) {
    ctx.fillStyle = '#facc15';
    for (const cx of [8, 11, 14]) {
      ctx.beginPath();
      ctx.moveTo(cx - 1.4, -44.5);
      ctx.lineTo(cx, -49);
      ctx.lineTo(cx + 1.4, -44.5);
      ctx.fill();
      outline(ctx, 0.4);
    }
  }
  // Band in Spielerfarbe
  ctx.strokeStyle = col.main;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(5, -16);
  ctx.lineTo(14.5, -18);
  ctx.stroke();
  ctx.restore();
}
const DK = {
  warrior(ctx, col) {
    // Echsenkrieger: Glefe beidhändig über der rechten Schulter (Grundgerüst wie der Berserker), Schwanz
    const st = FIGST.stage;
    rigTwoHand(ctx, col, {
      kind: st >= 4 ? 'plate' : 'leather', trouser: DK_SKIN[1], boot: DK_SKIN[1], bare: true, armored: st >= 4, skin: DK_SKIN[0],
      tail: (c) => dkTail(c, -2, -4, 14),
      head: () => {
        dkHead(ctx, 0, 0);
        if (st >= 2) dkHelm(ctx, 0, -1);
      },
      weapon: (c, at, ang) => {
        thHaft(c, at, '#5a3a1e');
        const [x, y] = at(1);
        thSpear(c, x, y, ang, hasUp('w5') || st >= 5 ? 1.2 : 1, hasUp('w3a'), col);
      },
    });
  },
  archer(ctx, col) {
    // Feuerspucker (Vorbild Feuerspucker auf dem Markt): Fackel in der vorgestreckten Hand, speit die Flamme darüber,
    // andere Faust in die Hüfte gestemmt
    const st = FIGST.stage;
    const skin = DK_SKIN[0];
    rigBody(ctx, col, {
      feet: [[-3.8, 4.6], [4.2, 4.6]], trouser: DK_SKIN[1], boot: DK_SKIN[1], kind: st >= 4 ? 'mail' : 'leather',
      tail: (c) => dkTail(c, -2, -4, 14),
      backArm: () => rigArm(ctx, [3.9, -19.8], [11, -19.6], { bare: true, skin, elbow: [7.8, -15], grip: -0.2 }),
    });
    rigArm(ctx, [-3.9, -19.8], [-4.8, -11], { bare: true, skin, elbow: [-8.4, -15.2], grip: 0 });
    rigHeadOn(ctx, () => {
      dkHead(ctx, 0, 0);
      if (st >= 2) dkHelm(ctx, 0, -1);
    }, skin);
    // Fackel
    const H = [11, -19.6];
    ffLine(ctx, H[0] - 1, H[1] + 4, H[0] + 0.6, H[1] - 3.4, 1.3, '#5a3a1e');
    ctx.fillStyle = '#3b2a1a';
    ctx.fillRect(H[0] - 0.4, H[1] - 4.6, 2, 1.8);
    rigFist(ctx, H, -0.2, false, skin, [7.8, -15]);
    const L = hasUp('a3a') ? 1.4 : 1;
    const c = hasUp('a3b') ? ['rgba(120,200,255,0.95)', 'rgba(30,60,255,0)'] : ['rgba(255,190,60,0.95)', 'rgba(230,50,0,0)'];
    ffGlow(ctx, H[0] + 0.8, H[1] - 6, 2.4, c[0], c[1]);
    // Flammenstoß vom Maul über die Fackel nach vorn
    for (let k = 0; k < 5; k++) ffGlow(ctx, 7 + k * 3.4 * L, -25.4 + k * 0.4, 1.6 + k * 1.1 * L, c[0], c[1]);
    ffGlow(ctx, 9, -25.2, 1.4, 'rgba(255,255,230,0.95)', 'rgba(255,255,255,0)');
  },
  rider(ctx, col) {
    // Raptorreiter mit Gelenken: Speer schräg nach vorn oben (Säbelreiter: Krummsäbel erhoben), ab Stufe 2 Rundschild
    const st = FIGST.stage;
    ctx.save();
    ctx.translate(0, 6);
    dkRaptor(ctx, st >= 4 ? '#7c2d12' : '#65a30d', st >= 4);
    rigRider(ctx, col, {
      kind: st >= 4 ? 'plate' : 'leather', legCol: DK_SKIN[1], skin: DK_SKIN[0], capeCol: st >= 2 ? col : null, scabbard: false, scales: st < 4,
      weapon: hasUp('r3a') ? 'sword' : 'spear', blade: riderSaber,
      shield: null,
      tail: (c) => {
        if (hasUp('r3b')) riderJavelins(c);
        // Echsenschwanz des Reiters
        c.fillStyle = grad(c, -8, -2, DK_SKIN[0], DK_SKIN[1]);
        c.beginPath();
        c.moveTo(-3, -22);
        c.quadraticCurveTo(-8, -18, -7.5, -10);
        c.quadraticCurveTo(-6, -15, -1.5, -20);
        c.closePath();
        c.fill();
        outline(c, 0.5);
      },
      head: () => {
        dkHead(ctx, 0, 0);
        if (st >= 2) dkHelm(ctx, 0, -1);
      },
    });
    ctx.restore();
  },
  defender(ctx, col) {
    // Schuppenwächter: Speer senkrecht in der rechten Faust, hoher Schuppenschild vor dem Körper, Schwanz
    const st = FIGST.stage;
    const pk = hasUp('d3b') ? -14 : 0;
    rigGuard(ctx, col, {
      kind: st >= 4 ? 'plate' : 'mail', trouser: DK_SKIN[1], boot: DK_SKIN[1], bare: true, armored: st >= 4, skin: DK_SKIN[0], spearTop: -40 + pk, haft: '#7a5530',
      tail: (c) => dkTail(c, -2, -4, 14),
      head: () => {
        dkHead(ctx, 0, 0);
        if (st >= 2) dkHelm(ctx, 0, -1);
      },
      spear: (c, x, y) => thSpear(c, x, y, -Math.PI / 2, st >= 5 ? 1.15 : 1, st >= 2, col),
      shield: (c) => {
        const w = hasUp('d3a') ? 16 : st >= 1 ? 14.5 : 13, h = hasUp('d3a') ? 31 : st >= 1 ? 28 : 26;
        kiteShield(c, -4.8, -21.6, w, h, col, 'none');
        c.fillStyle = 'rgba(20,10,0,0.25)';
        for (let r = 0; r < 4; r++) for (let k = 0; k < 2; k++) {
          c.beginPath();
          c.arc(-7.5 + k * 5 + (r % 2) * 2.5, -15 + r * 5, 2, 0, Math.PI);
          c.fill();
        }
      },
    });
  },
  knight(ctx, col) {
    // Drachenritter auf flügellosem Drachen
    const st = FIGST.stage;
    ctx.save();
    ctx.translate(0, 6);
    dkDrake(ctx, st >= 4 ? '#3f1d0e' : '#7c2d12', st >= 2, col);
    rigRider(ctx, col, {
      armored: st >= 2, kind: st >= 2 ? 'plate' : 'mail', legCol: DK_SKIN[1], skin: DK_SKIN[0], sign: 'flame', scales: st < 2,
      weapon: 'lance', lanceLen: hasUp('k3a') ? 58 : 46, lanceCol: st >= 4 ? '#3b1d0e' : '#d8b37a', pennant: col,
      shield: [hasUp('k3b') ? 10.5 : 8, hasUp('k3b') ? 17 : 13, 'chevron', col],
      tail: (c) => {
        // Echsenschwanz des Reiters hängt seitlich herab
        c.fillStyle = grad(c, -8, -2, DK_SKIN[0], DK_SKIN[1]);
        c.beginPath();
        c.moveTo(-3, -22);
        c.quadraticCurveTo(-8, -18, -7.5, -10);
        c.quadraticCurveTo(-6, -15, -1.5, -20);
        c.closePath();
        c.fill();
        outline(c, 0.5);
        fdScales(c, -5, -16, 2.6, 5, 'rgba(20,40,5,0.4)', 0.7);
      },
      lanceTip: st >= 5 ? (c, x, y) => ffFlames(c, [[x, y]], '#fb923c', 3) : null,
      head: () => {
        dkHead(ctx, 0, 0);
        if (st >= 2) dkHelm(ctx, 0, -1);
      },
    });
    ctx.restore();
  },
  griffin(ctx, col) {
    // Wyvernreiter mit Gelenken: langer Speer schräg nach vorn, Umhang, Echsenschwanz
    const st = FIGST.stage;
    ctx.save();
    ctx.translate(0, 6);
    dkWing(ctx, -2, -20, col, true, hasUp('f4') ? 1.15 : 1);
    dkRaptor(ctx, st >= 4 ? '#3f1d0e' : '#9a3412', hasUp('f3b'));
    dkWing(ctx, 2, -19, col, false, hasUp('f4') ? 1.15 : 1);
    const L = hasUp('f3a') ? 1.25 : 1;
    rigRider(ctx, col, {
      armored: st >= 2, kind: st >= 2 ? 'plate' : 'mail', legCol: DK_SKIN[1], skin: DK_SKIN[0], capeCol: null, scabbard: false, scales: st < 2,
      weapon: 'spear', spearLen: 28 * L, spearCol: st >= 4 ? '#3b1d0e' : '#d8b37a',
      shield: null,
      tail: (c) => {
        c.fillStyle = grad(c, -8, -2, DK_SKIN[0], DK_SKIN[1]);
        c.beginPath();
        c.moveTo(-3, -22);
        c.quadraticCurveTo(-8, -18, -7.5, -10);
        c.quadraticCurveTo(-6, -15, -1.5, -20);
        c.closePath();
        c.fill();
        outline(c, 0.5);
      },
      head: () => {
        dkHead(ctx, 0, 0);
        if (st >= 1) dkHelm(ctx, 0, -1);
      },
    });
    ctx.restore();
  },
  catapult(ctx, col) {
    drawCatapult(ctx, col, ['#3a302c', '#171210', '#7a2e12'], dragonCrew());
    ffGlow(ctx, -13.5, -36.5, 5, 'rgba(255,160,40,0.95)', 'rgba(220,40,0,0)');
  },
  trebuchet(ctx, col) {
    drawTrebuchet(ctx, col, ['#3a302c', '#171210', '#7a2e12'], dragonCrew());
  },
  mage(ctx, col) {
    // Drachenpriester: Robe, Drachenschädel-Kopfputz, Flammenstab, Flamme in der erhobenen Hand
    const st = FIGST.stage;
    const robe = st >= 4 ? '#3b0d0d' : '#7c2d12';
    const fl = hasUp('m3a') ? ['rgba(255,120,40,0.95)', 'rgba(220,40,0,0)'] : ['rgba(255,210,80,0.95)', 'rgba(230,120,0,0)'];
    if (hasUp('m3b')) {
      ctx.strokeStyle = 'rgba(253,186,116,0.85)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.ellipse(0, 5, 13, 4, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    rigMage(ctx, col, {
      robe, haft: '#3b2a1a', skin: DK_SKIN[0], spell: fl,
      tail: (c) => dkTail(c, -2, -4, 12),
      body: st >= 4 ? (c) => {
        // goldene Kette
        c.strokeStyle = '#facc15';
        c.lineWidth = 1.1;
        c.beginPath();
        c.arc(0, -20, 4.6, 0.3, Math.PI - 0.3);
        c.stroke();
      } : null,
      staffTop: (c, x, y) => {
        // Drachenklaue hält die Flamme
        c.strokeStyle = '#d6d3d1';
        c.lineWidth = 0.9;
        c.beginPath();
        for (const dx of [-2, 0, 2]) {
          c.moveTo(x, y + 1);
          c.quadraticCurveTo(x + dx * 1.2, y - 1.5, x + dx * 0.6, y - 3.6);
        }
        c.stroke();
        ffGlow(c, x, y - 3, st >= 5 ? 6.5 : 4.5, fl[0], fl[1]);
      },
      head: () => {
        dkHead(ctx, 0, 0);
        // Drachenschädel als Kopfputz
        ctx.fillStyle = grad(ctx, -6, 6, '#f5f0e2', '#b9b09a');
        ctx.beginPath();
        ctx.moveTo(-5, -3);
        ctx.quadraticCurveTo(-2, -9, 4, -7);
        ctx.lineTo(8, -5);
        ctx.lineTo(3, -3.5);
        ctx.closePath();
        ctx.fill();
        outline(ctx, 0.5);
        ctx.fillStyle = '#1c1917';
        ctx.beginPath();
        ctx.arc(3, -5.6, 0.7, 0, Math.PI * 2);
        ctx.fill();
      },
    });
  },
  basilisk(ctx, col) {
    // Salamander: glühende Feuerechse
    drawBasilisk(ctx, col, ['#b9381a', '#4a1206', '#f5793a', '#f8c15c']);
    ffFlames(ctx, [[-10, -18], [-5, -21], [0, -22], [5, -21]], '#fb923c', 2.6);
  },
  blackknight(ctx, col) {
    // Drachenfürst: großer gepanzerter Echsenkrieger mit Glefe, Flügelstummeln und Schwanz
    const st = FIGST.stage;
    rigBlackKnight(ctx, col, {
      kind: 'plate', armored: true, armoredLegs: true, skin: DK_SKIN[0], cape: col, spikes: st >= 2, haftCol: '#3b1d0e',
      back: (c) => dkWing(c, -2, -14, col, true, 0.55),
      tail: (c) => dkTail(c, -2, -4, 17),
      head: () => {
        dkHead(ctx, 0, 0, 1.05);
        dkHelm(ctx, 0, -1.4);
      },
      blade: (c, x, y, ang) => {
        c.save();
        c.translate(x, y);
        c.rotate(ang + Math.PI / 2);
        c.fillStyle = steel(c, -4, 4, -14, 2);
        c.beginPath();
        c.moveTo(-1, 1);
        c.quadraticCurveTo(-2, -8, 2, -14);
        c.quadraticCurveTo(5, -7, 1.6, 1.4);
        c.closePath();
        c.fill();
        outline(c, 0.6);
        c.restore();
        if (hasUp('x3a') || st >= 5) ffFlames(c, [[x + Math.cos(ang) * 12, y + Math.sin(ang) * 12]], '#fb923c', 3.2);
      },
    });
  },
  troll(ctx, col) {
    dkWyrm(ctx, col, false);
  },
  giant(ctx, col) {
    dkWyrm(ctx, col, true);
  },
  dragon(ctx, col) {
    drawDragon(ctx, col, ['#7a2a0a', '#2e0d02', '#c2541c', '#f2c14e']);
  },
};

// Figuren je Volk (Königreich: die Figuren in drawFigureInner)
const FACTION_FIGS = { vikings: VK, witches: WT, dragonkin: DK };

export const FIG_BOX = { left: 38, right: 38, top: 82, bottom: 20 };

export const SQRT3_ = SQRT3;
