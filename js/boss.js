// Spielmodus „Bosskampf“: ein Mensch gegen den Urdrachen. Er bleibt in seiner Höhle, bis er angegriffen wird oder Runde 20
// beginnt, dann zieht er langsam los und zerstört Städte. Flächenangriffe kündigt er eine Runde vorher mit roten Feldern an.
// Sieg: Boss tot. Niederlage: Hauptstadt zerstört. Nachschub: zwei Portalsteine nahe der Höhle.
import { UNITS, MAP_SIZES, TERRAIN } from './data.js';
import {
  createGame, bossHooks, spawnUnit, geoOf, buildOcc, statsOf, applyActionCore, computeCombat, defenseVs, hitDamage, snapshotUnit, getMoves, pathTo, canMove, updateExplored,
} from './game.js';
import { bfsDistances } from './mapgen.js';

export const BOSS = {
  wakeTurn: 20, // spätestens dann zieht er los
  heal: 0.05, // Anteil vom vollen Leben nach einer ganzen Runde ohne Kampf
  jumps: 2, // Portalsprünge je Runde
  quake: { radius: 2, mult: 0.7 },
  fire: { len: 6, mult: 0.9 },
  rage: 1.35, // Angriff in Phase 3
  callEvery: 4, // Ruf in Phase 3: alle 4 Runden
};
export const BOSS_DIFFS = [
  { name: 'Leicht', hp: 800, atk: 22, minions: ['warrior', 'archer'], desc: '800 Leben – zum Kennenlernen.' },
  { name: 'Normal', hp: 1500, atk: 28, minions: ['warrior', 'knight', 'archer'], desc: '1500 Leben, schlägt härter zu.' },
  { name: 'Schwer', hp: 2500, atk: 34, minions: ['knight', 'knight', 'griffin', 'archer'], desc: '2500 Leben, ruft starke Diener.' },
];
export const BOSS_PHASES = [null, 'Erdbeben', 'Feuerwalze', 'Ruf und Wut'];

export function createBossGame({ seed, diff = 1, faction, fog = false }) {
  const size = MAP_SIZES.XL;
  const D = BOSS_DIFFS[diff] || BOSS_DIFFS[1];
  const state = createGame({
    seed, cols: size.cols, rows: size.rows, biome: 'mixed', villageDensity: 0, density: 0.8, fog,
    players: [{ human: true, faction }, { ai: 3, name: 'Urdrache', faction: 'dragonkin' }],
  });
  // Die zweite Hauptstadt des Kartengenerators wird zur Höhle: weit weg vom Spieler und auf dem Landweg erreichbar
  const geo = geoOf(state);
  const lair = state.cities.find((c) => c.capital && c.owner === 1).idx;
  state.cities = state.cities.filter((c) => c.idx !== lair && !(c.owner < 0 && geo.dist(c.idx, lair) <= 3));
  state.cityAt.fill(-1);
  state.cities.forEach((c, i) => (state.cityAt[c.idx] = i));
  state.units = state.units.filter((u) => u.owner === 0);
  state.players[1].res = { food: 0, wood: 0, ore: 0, mana: 0 };
  state.boss = {
    diff, max: D.hp, last: D.hp, phase: 1, lair, portals: [], awake: false, hit: false, done: 0, warn: null, casts: 0, callTurn: 0,
    jumped: { turn: 0, n: 0 }, total: 0, dealt: {}, lost: {},
  };
  const u = spawnUnit(state, 'boss', 1, lair, true);
  state.boss.id = u.id;
  state.boss.portals = findPortals(state, lair);
  return state;
}

export function bossUnit(state) {
  return state.units.find((u) => u.type === 'boss') || null;
}

// Zwei Portalsteine 5–6 Felder vor der Höhle (eher auf der Seite des Spielers), auf dem Landweg erreichbar und möglichst weit auseinander
function findPortals(state, lair) {
  const geo = geoOf(state);
  const cap = state.cities.find((c) => c.capital && c.owner === 0).idx;
  const dist = bfsDistances(geo, state.terrain, [cap]);
  const far = geo.dist(cap, lair);
  const free = (j) => TERRAIN[state.terrain[j]].pass && state.cityAt[j] < 0;
  for (const [lo, hi] of [[5, 6], [4, 7], [3, 9]]) {
    const list = [];
    for (let i = 0; i < geo.n; i++) {
      const d = geo.dist(i, lair);
      if (d < lo || d > hi || !free(i) || dist[i] <= 0 || geo.dist(i, cap) > far + 1) continue;
      if (geo.nb[i].filter(free).length < 4) continue;
      list.push(i);
    }
    let best = null, bd = 3;
    for (const a of list) for (const b of list) if (a < b && geo.dist(a, b) > bd) { bd = geo.dist(a, b); best = [a, b]; }
    if (best) return best;
  }
  return [];
}

// ---------------------------------------------------------------- Portal
const heldPortal = (state, i) => state.units.some((u) => u.idx === i && u.owner === 0);
export function jumpsLeft(state) {
  const j = state.boss.jumped;
  return BOSS.jumps - (j.turn === state.turn ? j.n : 0);
}
// Landefeld neben dem Portalstein, möglichst außerhalb der roten Felder
function portalSpot(state, i, occ = buildOcc(state)) {
  const geo = geoOf(state);
  const red = new Set(state.boss.warn?.area || []);
  return geo.within(i, 2).filter((j) => !occ[j] && TERRAIN[state.terrain[j]].pass && state.cityAt[j] < 0 && !state.boss.portals.includes(j))
    .sort((a, b) => red.has(a) - red.has(b) || geo.dist(a, i) - geo.dist(b, i) || a - b)[0] ?? null;
}
// Steht die Einheit bei der Hauptstadt (höchstens 2 Felder) und darf noch ziehen?
export function atGate(state, u) {
  const cap = state.cities.find((c) => c.capital && c.owner === 0);
  return !!state.boss && !!u && u.owner === 0 && !!cap && canMove(u) && geoOf(state).dist(cap.idx, u.idx) <= 2;
}
// Portale, durch die diese Einheit jetzt springen kann (Nummern 0/1)
export function openPortals(state, u) {
  if (!atGate(state, u) || jumpsLeft(state) <= 0) return [];
  const occ = buildOcc(state);
  return state.boss.portals.map((_, k) => k).filter((k) => heldPortal(state, state.boss.portals[k]) && portalSpot(state, state.boss.portals[k], occ) != null);
}
export function portalsHeld(state) {
  return state.boss.portals.filter((i) => heldPortal(state, i)).length;
}
function jump(state, a) {
  const u = state.units.find((x) => x.id === a.unitId);
  if (state.current !== 0 || !u || !openPortals(state, u).includes(a.portal)) return null;
  const from = u.idx, b = state.boss;
  u.idx = portalSpot(state, b.portals[a.portal]);
  u.moved = u.walked = u.acted = true;
  u.sentry = false;
  b.jumped = { turn: state.turn, n: b.jumped.turn === state.turn ? b.jumped.n + 1 : 1 };
  updateExplored(state);
  return [{ k: 'portal', id: u.id, from, idx: u.idx }];
}

// ---------------------------------------------------------------- Zug des Bosses
// Feuerwalze: gerade Reihe von 6 Feldern samt den Feldern links und rechts davon
export function fireArea(state, from, toward) {
  const geo = geoOf(state);
  const dq = geo.cq[toward] - geo.cq[from], dr = geo.cr[toward] - geo.cr[from];
  const area = [], line = [];
  const add = (q, r, list) => {
    const c = q + ((r - (r & 1)) >> 1);
    if (r >= 0 && r < state.rows && c >= 0 && c < state.cols) list.push(r * state.cols + c);
  };
  for (let k = 1; k <= BOSS.fire.len; k++) {
    const q = geo.cq[from] + k * dq, r = geo.cr[from] + k * dr;
    add(q, r, line);
    if (k < BOSS.fire.len) for (const [sq, sr] of [[-dr, dq + dr], [dq + dr, -dq]]) add(q + sq, r + sr, area);
  }
  return { line, area: [...line, ...area] };
}

function strikeDamage(state, u, t, mult) {
  return Math.max(1, hitDamage(statsOf(state, u).atk * mult, defenseVs(state, u, t).pct));
}

function resolveWarn(state, u, ev) {
  const b = state.boss, w = b.warn;
  b.warn = null;
  const hits = [];
  for (const t of state.units.filter((x) => x.owner === 0 && w.area.includes(x.idx))) {
    const dmg = strikeDamage(state, u, t, BOSS[w.kind].mult);
    const hit = { id: t.id, idx: t.idx, dmg, killed: t.hp <= dmg, snap: snapshotUnit(t) };
    t.hp -= dmg;
    if (hit.killed) {
      state.units = state.units.filter((x) => x !== t);
      state.stats.kills[1]++;
      state.stats.losses[0]++;
    }
    hits.push(hit);
  }
  ev.push({ k: 'bossStrike', kind: w.kind, id: u.id, idx: u.idx, from: u.idx, area: w.area, line: w.line || null, hits });
}

// Nächsten Flächenangriff ankündigen (trifft erst in seinem nächsten Zug, der Spieler hat eine Runde zum Ausweichen)
function announce(state, u, foes, ev) {
  const b = state.boss, geo = geoOf(state);
  let pick = null;
  if (b.phase >= 2) {
    for (const n of geo.nb[u.idx]) {
      const a = fireArea(state, u.idx, n);
      const v = foes.filter((f) => a.area.includes(f.idx)).length;
      if (v && (!pick || v > pick.v)) pick = { v, kind: 'fire', ...a };
    }
  }
  const area = geo.within(u.idx, BOSS.quake.radius).filter((j) => j !== u.idx);
  const near = foes.filter((f) => geo.dist(f.idx, u.idx) <= BOSS.quake.radius + 1).length;
  if (near && (!pick || b.casts % 2)) pick = { kind: 'quake', area };
  if (!pick) return;
  b.casts++;
  b.warn = { kind: pick.kind, area: pick.area, line: pick.line };
  ev.push({ k: 'bossWarn', kind: pick.kind, idx: u.idx });
}

// Eine Stadt verliert jede Runde eine Stufe, solange er daneben steht; danach ist sie zerstört (Hauptstadt: Niederlage)
const cityReach = (c) => (c.castle ? 2 : 1);
function burnCity(state, u, ev) {
  const geo = geoOf(state);
  const c = state.cities.filter((x) => x.owner === 0 && geo.dist(x.idx, u.idx) <= cityReach(x)).sort((a, b) => !!b.capital - !!a.capital || a.level - b.level)[0];
  if (!c) return false;
  const fallen = c.level <= 1;
  if (!fallen) c.level--;
  else if (c.capital) state.over = { winner: 1, humanLost: true };
  else { c.owner = -1; c.buildings = []; }
  ev.push({ k: 'bossCity', idx: c.idx, level: c.level, fallen, capital: !!c.capital });
  return true;
}

function stepTo(state, u, goal, reach, ev) {
  const geo = geoOf(state);
  const moves = getMoves(state, u);
  let best = null, bs = Math.max(reach, geo.dist(u.idx, goal));
  for (const j of moves.keys()) {
    if (state.cityAt[j] >= 0 || state.boss.portals.includes(j)) continue;
    const s = Math.max(reach, geo.dist(j, goal));
    if (s < bs) { bs = s; best = j; }
  }
  if (best == null) return;
  const path = pathTo(moves, u.idx, best);
  u.idx = best;
  ev.push({ k: 'move', id: u.id, path });
}

function bossTurn(state) {
  const b = state.boss, u = bossUnit(state);
  if (state.current !== 1 || !u || b.done === state.turn) return null;
  const ev = [], geo = geoOf(state);
  b.done = state.turn;
  const hit = b.hit;
  b.hit = false;
  const foesIn = (d) => state.units.filter((x) => x.owner === 0 && geo.dist(x.idx, u.idx) <= d);
  const struck = !!b.warn;
  // Heilung nur nach einer ganzen Runde ohne Kampf, nie zurück in die vorige Phase
  if (!hit && !struck && u.hp < b.max) {
    const cap = b.phase === 3 ? Math.floor(b.max / 3) : b.phase === 2 ? Math.floor((b.max * 2) / 3) : b.max;
    const h = Math.min(cap - u.hp, Math.ceil(b.max * BOSS.heal));
    if (h > 0) { u.hp += h; ev.push({ k: 'heal', id: u.id, idx: u.idx, amount: h }); }
  }
  if (!b.awake && (hit || state.turn >= BOSS.wakeTurn)) { b.awake = true; ev.push({ k: 'bossWake', idx: u.idx, angry: hit }); }
  if (struck) resolveWarn(state, u, ev);
  // Ziehen: wer ihn beschossen hat, wird verfolgt, sonst geht es zur nächsten Stadt. Stehen Gegner bei ihm, kämpft er
  const cities = state.cities.filter((c) => c.owner === 0);
  if (b.awake && !cities.some((c) => geo.dist(c.idx, u.idx) <= cityReach(c)) && !foesIn(1).length) {
    const byDist = (list) => list.sort((x, y) => geo.dist(x.idx, u.idx) - geo.dist(y.idx, u.idx))[0];
    const prey = hit || foesIn(2).length ? byDist(foesIn(6)) : null;
    const city = byDist(cities.slice());
    if (prey) stepTo(state, u, prey.idx, 1, ev);
    else if (city) stepTo(state, u, city.idx, cityReach(city), ev);
  }
  if (b.awake) burnCity(state, u, ev);
  if (state.over) return ev;
  // Biss: das Ziel daneben, bei dem er am meisten anrichtet
  let best = null;
  for (const t of foesIn(1)) {
    const r = computeCombat(state, u, t);
    const v = (r.kill ? 2 : 1) * Math.min(r.dmg, t.hp) * (UNITS[t.type].structure ? 0.5 : 1);
    if (!best || v > best.v) best = { t, v };
  }
  if (best) ev.push(...(applyActionCore(state, { type: 'attack', unitId: u.id, targetId: best.t.id }) || []));
  if (!state.units.includes(u)) return ev; // am Gegenschlag gestorben
  // Ruf (Phase 3): Diener erscheinen neben ihm
  if (b.phase === 3 && state.turn >= b.callTurn) {
    b.callTurn = state.turn + BOSS.callEvery;
    const occ = buildOcc(state);
    const spots = geo.within(u.idx, 3).filter((j) => !occ[j] && TERRAIN[state.terrain[j]].pass && state.cityAt[j] < 0 && !b.portals.includes(j))
      .sort((x, y) => geo.dist(x, u.idx) - geo.dist(y, u.idx));
    ev.push({ k: 'bossCall', idx: u.idx });
    for (const type of BOSS_DIFFS[b.diff].minions) {
      const j = spots.shift();
      if (j != null) ev.push({ k: 'spawn', id: spawnUnit(state, type, 1, j, false).id, idx: j });
    }
  }
  if (!struck) announce(state, u, foesIn(BOSS.fire.len), ev);
  u.moved = u.attacked = true;
  return ev;
}

// ---------------------------------------------------------------- Einhängen in die Spielregeln
bossHooks.mods = (state, u, st) => {
  if (u.type !== 'boss') return;
  st.hp = state.boss.max;
  st.atk = Math.round(BOSS_DIFFS[state.boss.diff].atk * (state.boss.phase === 3 ? BOSS.rage : 1));
};

bossHooks.action = (state, a) => (a.type === 'boss' ? bossTurn(state) : a.type === 'portal' ? jump(state, a) : null);

// Diener plündern Städte nur (werden neutral); die Hauptstadt kann nur der Boss selbst zerstören
bossHooks.capture = (state, c, pid, ev) => {
  if (pid !== 1) return false;
  if (c.capital || c.owner === -1) return true;
  ev.push({ k: 'capture', idx: c.idx, pid: -1, from: c.owner });
  c.owner = -1;
  return true;
};

// Nach jeder Aktion: Statistik, Phasenwechsel und Sieg
bossHooks.afterAction = (state, events) => {
  const b = state.boss, ev = [];
  const deal = (type, n) => { b.total += n; b.dealt[type] = (b.dealt[type] || 0) + n; };
  const lose = (s) => { if (s.owner === 0) b.lost[s.type] = (b.lost[s.type] || 0) + 1; };
  for (const e of events) {
    if (e.seen) continue; // Turmfeuer am Zugende kommt zweimal vorbei
    e.seen = true;
    if (e.k === 'attack') {
      if (e.def.type === 'boss') deal(e.att.type, Math.min(e.dmg, e.def.hp));
      if (e.att.type === 'boss' && e.counter) deal(e.def.type, Math.min(e.counter, e.att.hp));
      if (e.killed) lose(e.def);
      if (e.died) lose(e.att);
    }
    for (const h of [...(e.splash || []), ...(e.hits || [])]) {
      if (h.snap.type === 'boss') deal(e.att?.type || 'dragon', Math.min(h.dmg, h.snap.hp));
      if (h.killed) lose(h.snap);
    }
    if (e.k === 'burn') {
      if (e.snap.type === 'boss') deal('dragon', Math.min(e.dmg, e.snap.hp));
      if (e.killed) lose(e.snap);
    }
  }
  const u = bossUnit(state);
  if (!u) {
    b.last = 0;
    if (!state.over) state.over = { winner: 0 };
    return ev;
  }
  if (u.hp < b.last) b.hit = true;
  b.last = u.hp;
  const phase = u.hp * 3 <= b.max ? 3 : u.hp * 3 <= b.max * 2 ? 2 : 1;
  if (phase > b.phase) {
    b.phase = phase;
    ev.push({ k: 'bossPhase', phase, idx: u.idx });
  }
  return ev;
};
