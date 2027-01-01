import sys
q,p=sys.argv[1:3]; s=open(q).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a); s=s.replace(a,b)
r("function outline(ctx, w = 1) {\n","""// Weiche Darstellung ohne Umrandung: jedes Teil bekommt Licht von oben links, Schatten unten rechts,
// einen zarten Schatten auf das Teil dahinter und eine feine Oberflächenstruktur.
let SOFT = null;
const soft = { on: false };
export const setSoft = (v) => { soft.on = v; };
const FAR = 30000;
const devScale = (m) => Math.sqrt(Math.abs(m.a * m.d - m.b * m.c));
let grainTile = null;
function grain() {
  if (grainTile) return grainTile;
  const n = 96, c = document.createElement('canvas');
  c.width = c.height = n;
  const g = c.getContext('2d'), im = g.createImageData(n, n);
  for (let i = 0; i < n * n; i++) {
    const x = i % n, y = (i / n) | 0;
    const v = 128 + (hash(i * 7 + 3) - 0.5) * 120 + (hash(((x >> 2) + (y >> 2) * 24) * 13 + 5) - 0.5) * 70;
    im.data.set([v, v, v, 255], i * 4);
  }
  g.putImageData(im, 0, 0);
  return (grainTile = c);
}
// Nur der Schatten einer Form (die Form selbst liegt weit außerhalb)
function shadowOnly(ctx, color, blur, ox, oy, draw) {
  const m = ctx.getTransform(), k = devScale(m);
  ctx.save();
  ctx.setTransform(m.a, m.b, m.c, m.d, m.e - FAR, m.f);
  ctx.shadowColor = color;
  ctx.shadowBlur = blur * k;
  ctx.shadowOffsetX = FAR + ox * k;
  ctx.shadowOffsetY = oy * k;
  draw();
  ctx.restore();
}
function softEdge(ctx, w) {
  const path = ctx.softPath, style = ctx.softStyle;
  if (!path || !style) return;
  ctx.softStyle = null;
  const b = Math.min(1, 0.3 + w * 0.8), a = Math.min(1, 0.35 + w * 0.75);
  const fill = (...x) => SOFT.fill.apply(ctx, x);
  ctx.save();
  ctx.fillStyle = '#000';
  shadowOnly(ctx, `rgba(15,8,4,${0.42 * a})`, 1.1 * b, 0.22 * b, 0.35 * b, () => fill(path));
  ctx.fillStyle = style;
  fill(path);
  ctx.clip(path);
  const inv = new Path2D(path);
  inv.rect(-300, -300, 600, 600);
  ctx.fillStyle = '#000';
  for (const [c, o, bl] of [[`rgba(28,12,6,${0.6 * a})`, -1, 2.8], [`rgba(28,12,6,${0.3 * a})`, -0.2, 0.7], [`rgba(255,238,205,${0.24 * a})`, 0.5, 1.2]]) shadowOnly(ctx, c, bl * b, o * 0.8 * b, o * b, () => fill(inv, 'evenodd'));
  ctx.globalCompositeOperation = 'overlay';
  ctx.globalAlpha = 0.2;
  const pat = ctx.createPattern(grain(), 'repeat');
  pat.setTransform(new DOMMatrix([0.13, 0, 0, 0.13, 0, 0]));
  ctx.fillStyle = pat;
  fill(path);
  ctx.restore();
}
// Weiche Falten: pts = Liste von [x0,y0,cx,cy,x1,y1], dunkle Mulde mit hellem Grat daneben, begrenzt auf clip
function softFolds(ctx, clip, pts, w = 0.9, a = 0.5) {
  if (!SOFT) return;
  ctx.save();
  ctx.clip(clip);
  for (const [x0, y0, cx, cy, x1, y1] of pts) {
    const p = new Path2D();
    p.moveTo(x0, y0);
    p.quadraticCurveTo(cx, cy, x1, y1);
    ctx.strokeStyle = '#000';
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    shadowOnly(ctx, `rgba(20,8,10,${a})`, w * 1.3, 0, 0, () => SOFT.stroke.call(ctx, p));
    shadowOnly(ctx, `rgba(255,248,235,${a * 0.5})`, w * 1.2, -w * 1.1, -w * 0.2, () => SOFT.stroke.call(ctx, p));
  }
  ctx.restore();
}
function softCtx(ctx, draw) {
  const C = CanvasRenderingContext2D.prototype, prev = SOFT;
  SOFT = { fill: C.fill, stroke: C.stroke };
  const num = (c) => (typeof c !== 'string' ? null : c[0] === '#' ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : c.match(/[\\d.]+/g).map(Number));
  const dark = (c) => { const v = num(c); return !!v && v[0] < 45 && v[1] < 42 && v[2] < 42 && (v[3] ?? 1) > 0.5; };
  const thin = (x) => x.lineWidth < 0.62;
  ctx.stroke = function (...a) {
    const v = num(this.strokeStyle);
    if (dark(this.strokeStyle)) {
      // breite dunkle Linie lag als Umriss unter einem Teil: nur noch ihr Schatten
      if (this.lineWidth > 0.95) { shadowOnly(this, 'rgba(15,8,4,0.36)', 0.8, 0.15, 0.28, () => { this.strokeStyle = '#000'; C.stroke.call(this, a[0] || this.softPath); }); return; }
      this.save();
      this.strokeStyle = 'rgba(40,20,10,0.28)';
      C.stroke.apply(this, a);
      this.restore();
      return;
    }
    if (v && v[3] < 0.5 && v[0] > 240 && v[2] > 220 && thin(this)) {
      // Glanzstrich wird zu weichem Licht
      shadowOnly(this, 'rgba(255,250,238,0.32)', this.lineWidth * 2.4, 0, 0, () => { this.lineWidth *= 1.8; this.strokeStyle = '#000'; C.stroke.call(this, a[0] || this.softPath); });
      return;
    }
    C.stroke.apply(this, a);
    if (this.softPath && !a.length && (!v || v[3] === undefined) && this.lineWidth > 0.75 && this.lineWidth < 2.6 && this.softRound) {
      // runder Stab: Lichtkante oben, Schatten unten
      const lw = this.lineWidth;
      for (const [c, f, o] of [['rgba(20,8,4,0.38)', 0.42, 0.27], ['rgba(255,244,220,0.42)', 0.28, -0.2]]) {
        this.save();
        this.translate(o * lw, o * lw);
        this.strokeStyle = c;
        this.lineWidth = lw * f;
        C.stroke.call(this, this.softPath);
        this.restore();
      }
    }
  };
  ctx.fill = function (...a) {
    if (this.fillStyle === 'rgba(20, 14, 10, 0.85)') { shadowOnly(this, 'rgba(15,8,4,0.4)', 0.8, 0.15, 0.28, () => { this.fillStyle = '#000'; C.fill.call(this, a[0] || this.softPath); }); return; }
    C.fill.apply(this, a);
    this.softStyle = a.length ? null : this.fillStyle;
  };
  ctx.fillRect = function (x, y, w, h) {
    C.fillRect.call(this, x, y, w, h);
    this.softPath = new Path2D();
    this.softPath.rect(x, y, w, h);
    const v = num(this.fillStyle);
    this.softStyle = this.fillStyle;
    if (Math.min(w, h) > 0.9 && (!v || v[3] === undefined)) softEdge(this, 0.4);
  };
  // aktuellen Pfad mitschreiben, damit softEdge ihn samt Gegenform benutzen kann
  const ops = ['moveTo', 'lineTo', 'quadraticCurveTo', 'bezierCurveTo', 'arc', 'arcTo', 'ellipse', 'rect', 'roundRect', 'closePath'];
  ctx.beginPath = function () { this.softPath = new Path2D(); this.softStyle = null; C.beginPath.call(this); };
  for (const o of ops) ctx[o] = function (...a) { this.softPath?.[o](...a); C[o].apply(this, a); };
  ctx.softRound = true;
  try { draw(); } finally { for (const o of ['stroke', 'fill', 'fillRect', 'beginPath', 'softPath', 'softStyle', 'softRound', ...ops]) delete ctx[o]; SOFT = prev; }
}
function outline(ctx, w = 1) {
  if (SOFT) { softEdge(ctx, w); return; }
""")
r("  try { drawFigureInner(ctx, type, col, level, noPedestal); } finally","  try { if (soft.on) softCtx(ctx, () => drawFigureInner(ctx, type, col, level, noPedestal)); else drawFigureInner(ctx, type, col, level, noPedestal); } finally")
# Sockelrand nicht als Stab zeichnen
r("    pedestal(ctx, col, type ===","    if (SOFT) ctx.softRound = false;\n    pedestal(ctx, col, type ===")
r("    stageMarks(ctx, type === 'troll' || type === 'giant' || type === 'dragon' ? 18 : 15);\n","    stageMarks(ctx, type === 'troll' || type === 'giant' || type === 'dragon' ? 18 : 15);\n    if (SOFT) ctx.softRound = true;\n")
# Gliedmaßen: gleiche Rundung und Struktur wie die übrigen Teile, Falten am Gelenk
r("  // Tätowierungen u. ä. auf der Haut, unter den Trennlinien\n","""  if (SOFT) {
    for (const [q, t, wa0, wb0, c] of [[a, j, wa, wj, cUpper], [j, b, wj, wb, cLower]]) {
      ctx.fillStyle = rigFill(ctx, q, t, wa0, c);
      rigSeg(ctx, q, t, wa0, wb0);
      ctx.fill();
      softEdge(ctx, 0.45);
      const clip = ctx.softPath;
      const ex = (t[0] - q[0]), ey = (t[1] - q[1]), l = Math.hypot(ex, ey) || 1, nx = -ey / l, ny = ex / l;
      softFolds(ctx, clip, [0.3, 0.58, 0.8].map((f, i) => { const s = i % 2 ? -1 : 1, mx = q[0] + ex * f, my = q[1] + ey * f, h = wa0 * 0.5; return [mx + nx * h * s, my + ny * h * s, mx + nx * h * 0.3 * s + ex / l * 0.5, my + ny * h * 0.3 * s + ey / l * 0.5, mx - nx * h * 0.35 * s + ex / l * 1.1, my - ny * h * 0.35 * s + ey / l * 1.1]; }), 0.5, 0.3);
    }
  }
  // Tätowierungen u. ä. auf der Haut, unter den Trennlinien
""")
# Gesicht: kleinere Augen ohne Comic-Weiß, Augenhöhlen und Nase als Schatten
a=s.index("  // Augen mit Weiß, Pupille und Brauen"); 
s=s[:a]+"""  if (SOFT && FIGST.faction !== 'dragonkin') {
    const clip = new Path2D();
    clip.arc(x, y, 4.2, 0, Math.PI * 2);
    softFolds(ctx, clip, [[x - 0.4, y - 0.7, x + 0.5, y - 1, x + 1.3, y - 0.7], [x + 2.1, y - 0.7, x + 2.8, y - 1, x + 3.6, y - 0.7], [x + 1.9, y - 0.4, x + 2.5, y + 0.6, x + 2.1, y + 1], [x + 0.6, y + 2.6, x + 1.6, y + 3, x + 2.6, y + 2.5]], 0.55, 0.42);
    for (const ex of [0.55, 2.75]) {
      ctx.fillStyle = 'rgba(244,236,226,0.85)';
      ctx.beginPath();
      ctx.ellipse(x + ex, y - 0.35, 0.55, 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = FIGST.faction === 'witches' ? '#7e3fc0' : '#3a2415';
      ctx.beginPath();
      ctx.arc(x + ex + 0.15, y - 0.37, 0.29, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(70,38,20,0.7)';
    ctx.lineWidth = 0.42;
    ctx.beginPath();
    ctx.moveTo(x - 0.25, y - 1.25);
    ctx.quadraticCurveTo(x + 0.5, y - 1.65, x + 1.3, y - 1.3);
    ctx.moveTo(x + 2.1, y - 1.3);
    ctx.quadraticCurveTo(x + 2.8, y - 1.65, x + 3.45, y - 1.2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(140,60,45,0.75)';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(x + 1, y + 2);
    ctx.quadraticCurveTo(x + 1.8, y + 2.2, x + 2.5, y + 1.95);
    ctx.stroke();
    factionHead(ctx, x, y, false);
    return;
  }
"""+s[a:]
# Kapuze mit Falten und Schatten im Gesicht
r("""    ctx.quadraticCurveTo(x - 3, y - 2.4, x - 5.6, y + 3.5);
    ctx.fill();
    outline(ctx, 0.7);
  }
}
""","""    ctx.quadraticCurveTo(x - 3, y - 2.4, x - 5.6, y + 3.5);
    ctx.fill();
    outline(ctx, 0.7);
    softFolds(ctx, ctx.softPath, [[x - 1.5, y - 7.2, x - 4.6, y - 4.5, x - 5, y + 2.5], [x + 0.2, y - 7.4, x - 1.8, y - 5.6, x - 3.2, y - 1.8], [x + 1.6, y - 7, x + 4.6, y - 5, x + 4.9, y + 1.5]], 0.8, 0.42);
  }
}
""")
# Wams und Rockschoß: Falten
r("""  if (kind === 'mail' || kind === 'plate') {
    // Wappenrock in""","""  if (SOFT && kind !== 'mail' && kind !== 'plate' && kind !== 'darkplate') {
    const p = new Path2D();
    p.rect(x - 5.4, top, 10.8, waist + 1 - top);
    softFolds(ctx, p, [[x - 4.6, top + 2, x - 2.6, top + 5, x - 3.8, waist + 1], [x + 4.4, top + 2.5, x + 2.6, top + 6, x + 3.4, waist + 1], [x - 4.8, waist - 0.6, x - 2.6, waist - 2.4, x - 1, waist - 2.8], [x + 4.8, waist - 1, x + 3, waist - 2.6, x + 1.4, waist - 3]], 0.9, 0.38);
  }
  if (kind === 'mail' || kind === 'plate') {
    // Wappenrock in""")
r("""    ctx.lineTo(x - 6.2, y - 6);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.6);
""","""    ctx.lineTo(x - 6.2, y - 6);
    ctx.closePath();
    ctx.fill();
    outline(ctx, 0.6);
    softFolds(ctx, ctx.softPath, [-4.4, -2.2, 0.2, 2.5, 4.6].map((f, i) => [x + f * 0.9, waist + 0.5, x + f + (i % 2 ? 0.3 : -0.3), y - 8.5, x + f * 1.08, y - 5.8]), 0.85, 0.5);
""")
s+="\nif (typeof location !== 'undefined' && location.search.includes('weich')) soft.on = true;\n"
open(p,'w').write(s)
