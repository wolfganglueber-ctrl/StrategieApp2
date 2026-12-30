// Spielregeln und Spielzustand. Komplett ohne DOM, damit auch Simulationen in Node laufen.
import { getGeo, hexCenter, pixelToIndex, SQRT3 } from './hex.js';
import {
  TERRAIN, UNITS, RES, START_RES, upgradeCost, cityDefense, CITY_MAX_LEVEL, PLAYER_COLORS, citySupply, upkeepOf,
  cityRadius, canAfford, BUILDINGS, citySlots, hasBuilding, TRADE_RATE, TRADE_RATE_GUILD, TECHS, TOWER_LEVELS,
  TOWER_UPGRADE, TOWERS_PER_CITY, STRUCTURE_LIMIT, structureLimit, CASTLE_DEF, MELEE, FOOT, moveCap, AURA, HEAL, RANK_XP, RANK_BONUS, MAX_RANK, PERKS, PERK_CHOICES,
  PERK_RANKS, CAVALRY, buildingYield, plantCost, START_BUILDINGS, slotsUsed, usesSlot, PLANT_KINDS, PLANT_ROUNDS, CLEAR_WOOD, UNIT_UPS, UP_INDEX, unitUpCost, BOOST_ADD, ATK_TYPE, DEF_TABLE, DEF_MAX, SKILLS, skillsFor, boostCost, skillCost,
  BASE_RES, MANA, ECO_TECH, ECO_TECH_PCT, ARCHER_MAX_RANGE, counterMax, FUSE, TOWER_BOOST_ADD, TOWER_KINDS, START_BONUS,
  FACTIONS, factionKey, UNIT_ORDER, FOUND_COST, FOUND_GAP,
} from './data.js';
import { generateMap } from './mapgen.js';

export const STATE_VERSION = 6;
// Rohstoffbonus der Computergegner je Stufe
export const AI_INCOME_BONUS = { 4: 0.1, 5: 0.25, 6: 0.45 }; // per Spieler-Bot-Simulation abgestimmt

// Spielmodus-Erweiterungen: die Burgverteidigung (defense.js) hängt sich hier ein, wenn state.defense gesetzt ist
export const modeHooks = {};
// Dasselbe für den Bosskampf (boss.js, wenn state.boss gesetzt ist)
export const bossHooks = {};
// Schutzgott (god.js, wenn state.god gesetzt ist)
export const godHooks = {};
function hooksOf(state) {
  return state.defense ? modeHooks : state.boss ? bossHooks : null;
}
// Höchste Stufe der Einzel-Verbesserungen (Burgverteidigung: 5)
export function boostMax(state) {
  return state.defense ? 5 : 3;
}

/*
 config: { seed, cols, rows, biome, players: [{ human: bool, ai: 1..6, name? }], levelId?, villageDensity?, density?, fog? }
*/
export function createGame(config) {
  const n = config.players.length;
  const map = generateMap({ seed: config.seed, cols: config.cols, rows: config.rows, players: config.mapPlayers ?? n, biome: config.biome, villageDensity: config.villageDensity, density: config.density ?? 1, capsOnly: !!config.manualCities });
  const geo = getGeo(map.cols, map.rows);
  const state = {
    v: STATE_VERSION,
    gameId: Math.floor(Math.random() * 1e9),
    config,
    cols: map.cols,
    rows: map.rows,
    terrain: map.terrain,
    cities: map.cities,
    cityAt: new Array(geo.n).fill(-1),
    players: config.players.map((p, i) => ({
      id: i,
      name: p.name || (p.human ? 'Du' : PLAYER_COLORS[i].name),
      human: !!p.human,
      ai: p.ai || 3,
      faction: factionKey(p.faction),
      res: { ...START_RES, ...startBonus(config, p) },
      incomeBonus: p.incomeBonus ?? (!p.human ? AI_INCOME_BONUS[p.ai] || 0 : 0),
      alive: true,
      tech: [],
    })),
    units: [],
    nextUnitId: 1,
    current: 0,
    turn: 1,
    over: null,
    stats: { kills: new Array(n).fill(0), losses: new Array(n).fill(0) },
    fog: !!config.fog,
    explored: {},
  };
  if (config.god) state.god = { ready: {}, last: {} }; // je Spieler: Runde, ab der ein Wunder bereit ist, und Runde des letzten Wunders
  if (state.fog) {
    state.players.forEach((p) => { if (p.human) state.explored[p.id] = new Array(geo.n).fill(0); });
  }
  // Hauptstädte zuweisen (Reihenfolge der Spieler gemischt durch Seed)
  const caps = state.cities.filter((c) => c.capital);
  caps.forEach((c, i) => { c.owner = i; c.level = 1; c.castle = true; });
  for (const c of state.cities) c.buildings = c.capital ? [...START_BUILDINGS] : [];
  state.cities.forEach((c, i) => (state.cityAt[c.idx] = i));
  state.grapes = []; // Traubenhaine (angelegt von den Spielern)
  state.pits = []; // Erzgruben (gegraben von den Spielern)
  // Starteinheiten neben der Hauptstadt: ein Reiter (zum Erkunden und Dörfer besetzen) und ein Wächter
  for (const c of caps) {
    const free = geo.nb[c.idx].filter((j) => TERRAIN[state.terrain[j]].pass && state.cityAt[j] === -1);
    const plain = free.filter((j) => state.terrain[j] === 'plain');
    const spots = [...plain, ...free.filter((j) => !plain.includes(j))];
    spawnUnit(state, 'rider', c.owner, spots[0] ?? c.idx, true);
    if (spots[1] != null) spawnUnit(state, 'defender', c.owner, spots[1], true);
  }
  startTurn(state);
  return state;
}

export function cloneState(s) {
  return JSON.parse(JSON.stringify(s));
}

export function geoOf(state) {
  return getGeo(state.cols, state.rows);
}

// Gegen Anfänger und Leicht bekommt der Mensch ein Startguthaben (maßgeblich ist der stärkste Gegner)
function startBonus(config, p) {
  if (!p.human) return {};
  const ais = config.players.filter((x) => !x.human).map((x) => x.ai || 3);
  const b = ais.length ? START_BONUS[Math.max(...ais)] : null;
  if (!b) return {};
  const out = {};
  for (const [k, v] of Object.entries(b)) out[k] = (START_RES[k] || 0) + v;
  return out;
}

export function spawnUnit(state, type, owner, idx, ready) {
  const u = { id: state.nextUnitId++, type, owner, idx, hp: 1, moved: !ready, attacked: !ready, acted: false, rank: 1, xp: 0 };
  if (type === 'tower') u.level = 1;
  const ups = upPerks(state, owner, type);
  if (ups.length) u.ups = ups;
  u.hp = statsOf(state, u).hp;
  state.units.push(u);
  return u;
}

export function hasTech(state, pid, t) {
  return !!state.players[pid]?.tech?.includes(t);
}

// Volk eines Spielers (alte Spielstände und neutrale Einheiten: Königreich)
export function factionOf(state, pid) {
  return FACTIONS[factionKey(state.players[pid]?.faction)];
}
// Rolle einer Einheit für die Volkswerte: Belagerung (Katapult, Tribok), Fernkampf, Magie, sonst Nahkampf (auch Titanen)
export function roleOf(type) {
  if (type === 'catapult' || type === 'trebuchet') return 'siege';
  if (type === 'archer') return 'ranged';
  if (type === 'mage' || type === 'basilisk' || type === 'dragon' || type === 'boss') return 'magic';
  return 'melee';
}
// Name einer Einheit im Volk ihres Besitzers
export function unitName(state, pid, type, short = false) {
  const n = factionOf(state, pid).names[type];
  return n || (short && UNITS[type].short) || UNITS[type].name;
}
// Preis einer Einheit, eines Turms oder Steinwalls für dieses Volk
export function unitCost(state, pid, type) {
  const T = UNITS[type], F = factionOf(state, pid);
  const out = {};
  let sum = 0;
  for (const [k, v] of Object.entries(T.cost)) {
    const m = T.structure ? F.structCost ?? 1 : F.cost?.[k] ?? 1;
    out[k] = Math.round(v * m);
    sum += v;
  }
  // Hexer: Mana-Zuschlag erst ab dem Ritter (manaFrom) aufwärts
  const manaUnit = !F.manaFrom || UNIT_ORDER.indexOf(type) >= UNIT_ORDER.indexOf(F.manaFrom);
  if (!T.structure && F.manaCost && manaUnit) out.mana = (out.mana || 0) + Math.max(1, Math.round(sum * F.manaCost));
  return out;
}

// Werte einer Einheit inkl. Turmstufe und Forschung
export function statsOf(state, u) {
  const T = UNITS[u.type];
  // def = Zuschlag auf die Verteidigung in Prozentpunkten (Grundwerte je Angriffsart in DEF_TABLE), pen = Durchschlag
  const st = { hp: T.hp, atk: T.atk, def: T.def || 0, pen: T.pen || 0, move: T.move, range: T.range };
  if (u.type === 'tower') {
    Object.assign(st, TOWER_LEVELS[u.level || 1]);
    if (hasTech(state, u.owner, 'stonework')) st.hp += 6;
    if (u.kind === 'cannon') st.atk += 2;
    if (u.kind === 'ballista') st.range += 1;
    if (u.kind === 'bulwark') { st.hp += 10; st.def += 15; }
  }
  if (u.type === 'barrier' && hasTech(state, u.owner, 'battlements')) st.hp += 12;
  // Volk: Faktoren auf die Grundwerte (Türme/Wälle nur Leben)
  const F = factionOf(state, u.owner);
  if (UNITS[u.type].structure) {
    if (F.structHp) st.hp = Math.round(st.hp * F.structHp);
  } else {
    const am = (F.atk?.all ?? 1) * (F.atk?.[roleOf(u.type)] ?? 1), hm = (F.hp?.all ?? 1) * (F.hp?.[roleOf(u.type)] ?? 1);
    if (am !== 1 && st.atk > 0) st.atk = Math.max(1, Math.round(st.atk * am));
    if (hm !== 1) st.hp = Math.round(st.hp * hm);
  }
  const techs = state.players[u.owner]?.tech;
  if (techs) {
    for (const t of techs) {
      const mod = TECHS[t].mod;
      if (!mod) continue;
      for (const [grp, m] of Object.entries(mod)) {
        const hit = grp === u.type || grp === 'all' && !UNITS[u.type].structure || grp === 'melee' && MELEE.includes(u.type) || grp === 'foot' && FOOT.includes(u.type);
        if (!hit) continue;
        for (const [k, v] of Object.entries(m)) st[k] += v;
      }
    }
  }
  // Einheiten-Entwicklung des Reichs (vor dem Rang, damit Ränge sie mit verstärken)
  for (const id of unitUpList(state, u.owner, u.type)) {
    for (const [k, v] of Object.entries(UP_INDEX[id]?.mod || {})) if (k in st) st[k] += v;
  }
  // Rang und Fähigkeiten: feste Zuschläge je Rangstufe
  const r = (u.rank || 1) - 1;
  if (r > 0) {
    st.hp += RANK_BONUS.hp * r;
    st.atk += RANK_BONUS.atk * r;
    st.def += RANK_BONUS.def * r;
    if (r >= 1 && CAVALRY.includes(u.type)) st.move++;
    if (r >= 3) st.move++;
  }
  if (hasPerk(u, 'tough')) st.hp = ceilMul(st.hp, 1.25);
  if (hasPerk(u, 'shieldwall')) st.def += 15;
  if (hasPerk(u, 'swift')) st.move++;
  hooksOf(state)?.mods?.(state, u, st); // Karten der Burgverteidigung, Werte des Bosses
  st.move = Math.min(st.move, moveCap(u.type));
  // Einzel-Verbesserungen dieser einen Einheit
  if (u.boost) {
    const add = u.type === 'tower' ? TOWER_BOOST_ADD : BOOST_ADD;
    for (const k of ['atk', 'def', 'hp', 'pen']) if (u.boost[k] && add[k]) st[k] += add[k][u.boost[k]];
  }
  st.range += F.range?.[u.type] || 0; // Hexer: Hexenmeister +1 Reichweite
  if (hasSkill(u, 'range1')) st.range++;
  if (hasSkill(u, 'range2')) st.range++;
  if (u.type === 'archer') st.range = Math.min(st.range, ARCHER_MAX_RANGE); // Schützen höchstens 4 Felder weit
  // Wikinger (Berserker): unter halbem Leben stärker
  if (F.berserk && !UNITS[u.type].structure && u.hp * 2 < st.hp) st.atk += F.berserk;
  if (u.song) st.atk *= 1.2; // Kampfeslied des Schutzgotts (GOD.song)
  st.atk = Math.ceil(st.atk - 1e-9);
  st.def = Math.ceil(st.def - 1e-9);
  st.hp = Math.ceil(st.hp - 1e-9);
  return st;
}

function ceilMul(v, f) {
  return Math.ceil(v * f - 1e-9);
}

export function hasSkill(u, k) {
  return !!u.skills?.includes(k);
}

export function canPetrify(t) {
  return !isStructure(t) && t.type !== 'troll' && t.type !== 'giant' && t.type !== 'dragon' && t.type !== 'boss' && !t.stone;
}

export function hasPerk(u, p) {
  return !!u.perks?.includes(p) || !!u.ups?.includes(p);
}

// Einheiten-Entwicklung: gewählte Stufen eines Spielers für einen Einheitentyp
export function unitUpList(state, pid, type) {
  if (type === 'giant') type = 'troll'; // der Riesentroll trägt die Entwicklung der Trolle
  return state.players[pid]?.unitUps?.[type] || [];
}
// Mögliche nächste Stufe (eine oder zwei Optionen)
export function unitUpOptions(state, pid, type) {
  const tiers = UNIT_UPS[type];
  if (!tiers) return [];
  const n = unitUpList(state, pid, type).length;
  if (n >= tiers.length) return [];
  return Array.isArray(tiers[n]) ? tiers[n] : [tiers[n]];
}
// Sonderfähigkeiten aus der Entwicklung, die alle Einheiten dieses Typs tragen
function upPerks(state, pid, type) {
  return unitUpList(state, pid, type).map((id) => UP_INDEX[id]?.perk).filter(Boolean);
}
function upMod(state, u, k) {
  let v = 0;
  for (const id of unitUpList(state, u.owner, u.type)) v += UP_INDEX[id]?.mod?.[k] || 0;
  return v;
}

// Kampf ohne verborgene Formel: Schaden = Angriff × (100 % − Verteidigung), gerundet, mindestens 1.
// Angriff = fester Wert + Entwicklung/Rang/Verbesserung + Sturmangriff (kein Flankenbonus mehr).
// Verteidigung = Grundwert gegen die Angriffsart des Angreifers + Zuschläge + Gelände (+ Schutzaura) − Durchschlag (0–80 %).
export function attackValue(state, att, def, fromIdx = att.idx) {
  const A = statsOf(state, att);
  let v = A.atk;
  if (hasPerk(att, 'charge') && (att.moved || fromIdx !== att.idx)) v += 2;
  return v;
}
// Geländezuschlag in Prozentpunkten: Stadt 20, mit Mauer 40 (Steinmetz 50), Burgfelder 30 (Burgausbau 40)
export function terrainDefense(state, idx) {
  const c = cityOn(state, idx) || castleOf(state, idx);
  if (!c) return 0;
  const d = cityDefense(c, c.owner >= 0 && hasTech(state, c.owner, 'stonework'));
  if (!c.castle) return d;
  return Math.max(d, CASTLE_DEF + (c.owner >= 0 && hasTech(state, c.owner, 'keep') ? 10 : 0));
}
// Durchschlag des Angreifers gegen dieses Ziel (Verbesserung, Belagerer gegen Städte/Bauwerke, Jäger gegen Reiterei/Titanen)
export function penetration(state, att, def, defIdx = def.idx) {
  let p = statsOf(state, att).pen;
  if (hasPerk(att, 'siege') && (cityOn(state, defIdx) || castleOf(state, defIdx) || isStructure(def))) p += 20;
  if ((hasPerk(att, 'hunter') || att.kind === 'ballista') && (CAVALRY.includes(def.type) || def.type === 'troll' || def.type === 'giant' || def.type === 'dragon')) p += 20;
  return p;
}
// Angriffsart einer Einheit (Kanonenturm: Wucht, Feuerturm: Feuer/Magie)
export function atkKind(u, state) {
  if (u.type === 'tower' && u.kind === 'cannon') return 'siege';
  if (u.type === 'tower' && u.kind === 'fire') return 'magic';
  // Hexer: alle Einheiten außer Belagerung und Bauwerken greifen mit Feuer/Magie an
  if (state && factionOf(state, u.owner).magic && !UNITS[u.type].structure && roleOf(u.type) !== 'siege') return 'magic';
  return ATK_TYPE[u.type] || 'melee';
}
// Verteidigung des Ziels gegen diesen Angreifer, aufgeschlüsselt
export function defenseVs(state, att, def, defIdx = def.idx) {
  const kind = atkKind(att, state);
  // Drachenmenschen (Feuerhaut): robuster gegen Feuer/Magie
  const base = (DEF_TABLE[def.type]?.[kind] ?? 0) + (kind === 'magic' && !isStructure(def) ? factionOf(state, def.owner).magicDef || 0 : 0);
  // Fluch der Hexer: Verteidigung gesenkt
  const bonus = statsOf(state, def).def - (def.curse != null ? factionOf(state, def.curse).curse || 0 : 0);
  const t = terrainDefense(state, defIdx);
  const terrain = kind === 'siege' ? Math.round(t / 2) : t; // Wucht: Mauern und Burg zählen nur halb
  const aura = inAura(state, def, defIdx) ? AURA.def : 0;
  const pen = penetration(state, att, def, defIdx);
  const pct = Math.max(0, Math.min(DEF_MAX, base + bonus + terrain + aura - pen));
  return { kind, base, bonus, terrain, aura, pen, pct };
}
export function hitDamage(atk, pct) {
  return atk > 0 ? Math.max(1, Math.round((atk * (100 - pct)) / 100)) : 0;
}

// Aufschlüsselung eines Angriffs für die Anzeige (gleiche Regeln wie computeCombat)
export function combatInfo(state, att, def, fromIdx = att.idx) {
  const r = computeCombat(state, att, def, fromIdx);
  const A = statsOf(state, att);
  const atkNotes = [], defNotes = [];
  if (hasPerk(att, 'charge') && (att.moved || fromIdx !== att.idx)) atkNotes.push('Sturmangriff +2');
  const dv = defenseVs(state, att, def);
  defNotes.push(`gegen ${ATK_LABEL[dv.kind]} ${dv.base} %`);
  if (dv.bonus) defNotes.push(`Zuschläge +${dv.bonus} %`);
  if (dv.terrain) defNotes.push(`${castleOf(state, def.idx) && !cityOn(state, def.idx) ? 'Burgfeld' : 'Stadt/Burg'} +${dv.terrain} %${dv.kind === 'siege' ? ' (Wucht: halb)' : ''}`);
  if (dv.aura) defNotes.push(`Schutzaura +${dv.aura} %`);
  if (dv.pen) defNotes.push(`Durchschlag −${dv.pen}`);
  let extra = (splashOf(att) || UNITS[att.type].line) ? splashDamage(state, att, def.idx, r.dmg, fromIdx) : [];
  // Rundumschlag: alle Gegner daneben mit eigenem Schaden und Gegenschlag
  let sweepCounter = 0;
  if (UNITS[att.type].sweep) {
    extra = sweepTargets(state, att, def, fromIdx).map((o) => {
      const ro = computeCombat(state, att, o, fromIdx);
      sweepCounter += ro.counter;
      return { unit: o, dmg: ro.dmg };
    });
  }
  const noCounter = !r.kill && (def.cnt || 0) >= counterMax(def.type);
  return { ...r, atk: A.atk, atkValue: attackValue(state, att, def, fromIdx), atkNotes, defPct: dv.pct, defNotes, extra, sweepCounter, noCounter, lance: hasPerk(att, 'lance') && unitRange(state, def) <= 1 };
}
const ATK_LABEL = { melee: 'Nahkampf', ranged: 'Fernkampf', siege: 'Wucht', magic: 'Feuer/Magie' };

export function splashOf(u) {
  if (hasPerk(u, 'precise')) return 0;
  const base = Math.max(UNITS[u.type].splash || 0, hasPerk(u, 'blast') ? 0.4 : 0, u.kind === 'cannon' ? 0.3 : 0);
  const fire = (hasPerk(u, 'fire') ? 0.25 : 0) + (hasSkill(u, 'firearrow') ? 0.25 : 0);
  if (fire) return base + fire;
  if (hasPerk(u, 'rampage')) return Math.max(base, 0.3);
  return base;
}

// Erfahrung sammeln; bei Rangaufstieg wachsen die Lebenspunkte mit
export function gainXp(state, u, n, ev) {
  if (isStructure(u) || u.type === 'boss' || !state.units.includes(u)) return;
  u.xp = (u.xp || 0) + n;
  while ((u.rank || 1) < MAX_RANK && u.xp >= rankXpNeed(state, (u.rank || 1) + 1)) rankUp(state, u, ev);
}
// Siege bis zur Rangstufe r (Burgverteidigung: schneller, 60 %)
export function rankXpNeed(state, r) {
  return state.defense ? Math.ceil(RANK_XP[r] * 0.6) : RANK_XP[r];
}

function rankUp(state, u, ev) {
  const before = statsOf(state, u).hp;
  u.rank = (u.rank || 1) + 1;
  u.hp += statsOf(state, u).hp - before;
  if (PERK_RANKS.includes(u.rank) && PERK_CHOICES[u.type]) u.pick = u.rank;
  ev.push({ k: 'rank', id: u.id, idx: u.idx, rank: u.rank });
}

export function perkOptions(u) {
  if (!u.pick || !PERK_CHOICES[u.type]) return [];
  const tiers = PERK_CHOICES[u.type];
  // Dritte Stufe: Auswahl aus allen Spezialisierungen dieser Einheit, die sie noch nicht hat
  const opts = tiers[PERK_RANKS.indexOf(u.pick)] || [...new Set(tiers.flat())];
  return opts.filter((p) => !u.perks?.includes(p));
}

export function isStructure(u) {
  return !!UNITS[u.type].structure;
}

// Sichtbarkeit für Kartennebel
export function visibility(state, pid) {
  const geo = geoOf(state);
  const vis = new Uint8Array(geo.n);
  for (const u of state.units) {
    if (u.owner !== pid) continue;
    const r = Math.max(2, statsOf(state, u).range) + (u.type === 'rider' || u.type === 'knight' || u.type === 'griffin' ? 1 : 0);
    for (const j of geo.within(u.idx, r)) vis[j] = 1;
  }
  for (const c of state.cities) {
    if (c.owner !== pid) continue;
    for (const j of geo.within(c.idx, cityRadius(c) + 1)) vis[j] = 1;
  }
  return vis;
}

export function updateExplored(state) {
  if (!state.fog) return;
  for (const key of Object.keys(state.explored)) {
    const vis = visibility(state, +key);
    const ex = state.explored[key];
    for (let i = 0; i < vis.length; i++) if (vis[i]) ex[i] = 1;
  }
}

// Bauwerke einer Stadt: alle dieses Typs im Umkreis von 2 Feldern
export function towersOfCity(state, ci, territory = computeTerritory(state), type = 'tower') {
  const c = state.cities[ci], geo = geoOf(state);
  return state.units.filter((u) => u.type === type && u.owner === c.owner && geo.dist(u.idx, c.idx) <= cityRadius(c)).length;
}

// Turm oder Steinwall auf ein Feld im eigenen Stadtgebiet setzen
export function canBuildTower(state, pid, idx, territory = computeTerritory(state), type = 'tower', ci = territory[idx]) {
  // Erlaubt im ganzen Umkreis der Stadt (2 Felder), solange das Feld nicht zu einem fremden Reich gehört
  const c = state.cities[ci];
  if (!c || c.owner !== pid || geoOf(state).dist(c.idx, idx) > cityRadius(c)) return 'territory';
  if (territory[idx] >= 0 && state.cities[territory[idx]].owner !== pid) return 'territory';
  if (state.cityAt[idx] >= 0 || !TERRAIN[state.terrain[idx]].pass) return 'tile';
  if (state.units.some((u) => u.idx === idx)) return 'occupied';
  if (towersOfCity(state, ci, territory, type) >= structureLimit(c, type)) return 'limit';
  if (!canAfford(state.players[pid].res, unitCost(state, pid, type))) return 'cost';
  return null;
}

export function upgradeCostOf(state, city) {
  const base = upgradeCost(city);
  if (!base || !hasTech(state, city.owner, 'masonry')) return base;
  const c = {};
  for (const k of Object.keys(base)) c[k] = Math.ceil(base[k] * 0.75);
  return c;
}

export function techAvailable(state, pid, t) {
  const T = TECHS[t];
  if (!T || hasTech(state, pid, t)) return false;
  return T.req.every((r) => hasTech(state, pid, r));
}

export function unitById(state, id) {
  return state.units.find((u) => u.id === id) || null;
}

export function buildOcc(state) {
  const occ = new Array(state.cols * state.rows).fill(null);
  for (const u of state.units) occ[u.idx] = u;
  return occ;
}

export function cityOn(state, idx) {
  const ci = state.cityAt[idx];
  return ci >= 0 ? state.cities[ci] : null;
}

export function canMove(u) {
  return !u.moved && !u.attacked && !UNITS[u.type].structure;
}
export function canAttack(u) {
  return !u.attacked; // alle Einheiten dürfen nach dem Ziehen angreifen oder handeln
}
export function canAct(state, u) {
  if (canMove(u)) return true;
  if (!canAttack(u)) return false;
  return getTargets(state, u, u.idx, buildOcc(state)).length > 0 || getHealTargets(state, u).length > 0;
}

export function unitRange(state, u) {
  return statsOf(state, u).range;
}

// Nur Städte (und alle 7 Burgfelder) geben Verteidigungsbonus, Gelände nicht

// Burg: die Hauptstadt belegt ihr Feld und die 6 Nachbarfelder
export function castleOf(state, idx) {
  const c = cityOn(state, idx);
  if (c) return c.castle ? c : null;
  for (const j of geoOf(state).nb[idx]) {
    const d = cityOn(state, j);
    if (d?.castle) return d;
  }
  return null;
}

// Der Burgfried lässt sich erst betreten, wenn kein Verteidiger mehr auf den Burgfeldern steht
export function castleBlocked(state, idx, pid, occ = buildOcc(state)) {
  const c = cityOn(state, idx);
  if (!c?.castle || c.owner < 0 || c.owner === pid) return false;
  return geoOf(state).nb[idx].some((j) => occ[j] && occ[j].owner === c.owner);
}

// Erreichbare Zielfelder: Map ziel -> vorgänger (für Pfade).
// Eigene Einheiten können durchquert werden, gegnerische nicht. Felder mit eigenen Einheiten kosten
// keine Bewegung (man springt darüber), zählen aber für die Zugweite (moveCap). Wald kostet 2.
export function getMoves(state, u, occ = buildOcc(state), moveOverride) {
  const geo = geoOf(state);
  const res = new Map();
  if (!canMove(u) && moveOverride === undefined) return res;
  const maxSteps = moveOverride ?? statsOf(state, u).move;
  if (UNITS[u.type].flying) return flyMoves(state, u, occ, maxSteps);
  const maxLen = Math.max(maxSteps, moveCap(u.type));
  // Breitensuche über (Feld, verbrauchte Bewegung), geordnet nach Weglänge
  const K = maxSteps + 1;
  const parent = new Map([[u.idx * K, -1]]);
  let layer = [u.idx * K];
  for (let len = 1; len <= maxLen && layer.length; len++) {
    const next = [];
    for (const key of layer) {
      const i = Math.floor(key / K), s = key % K;
      for (const j of geo.nb[i]) {
        if (j === u.idx || !TERRAIN[state.terrain[j]].pass) continue;
        const o = occ[j];
        if (o && o.owner !== u.owner) continue;
        if (!o && castleBlocked(state, j, u.owner, occ)) continue;
        // Wald kostet 1 Bewegung mehr; ein erster Schritt ist aber immer möglich
        let ns = s + (o ? 0 : state.terrain[j] === 'forest' ? 2 : 1);
        if (ns > maxSteps && s === 0 && !o) ns = maxSteps;
        if (ns > maxSteps || (o && ns >= maxSteps)) continue;
        const nk = j * K + ns;
        if (parent.has(nk)) continue;
        parent.set(nk, key);
        next.push(nk);
        if (!o && !res.has(j)) res.set(j, nk);
      }
    }
    layer = next;
  }
  // Pfad zu einem Ziel (inkl. übersprungener Felder)
  res.pathOf = (to) => {
    const path = [];
    for (let k = res.get(to); k !== -1 && k !== undefined; k = parent.get(k)) path.push(Math.floor(k / K));
    return path.reverse();
  };
  return res;
}

// Fliegende Einheiten überqueren Berge, Wasser und eigene Einheiten, aber keine Gegner; sie landen nur auf freien, begehbaren Feldern
function flyMoves(state, u, occ, maxSteps) {
  const geo = geoOf(state);
  const res = new Map();
  const parent = new Map([[u.idx, -1]]);
  let layer = [u.idx];
  for (let len = 1; len <= maxSteps && layer.length; len++) {
    const next = [];
    for (const i of layer) {
      for (const j of geo.nb[i]) {
        if (parent.has(j) || (occ[j] && occ[j].owner !== u.owner)) continue;
        parent.set(j, i);
        next.push(j);
        if (!occ[j] && TERRAIN[state.terrain[j]].pass && !castleBlocked(state, j, u.owner, occ)) res.set(j, i);
      }
    }
    layer = next;
  }
  res.pathOf = (to) => {
    const path = [];
    for (let k = to; k !== -1 && k !== undefined; k = parent.get(k)) path.push(k);
    return path.reverse();
  };
  return res;
}

export function pathTo(moves, from, to) {
  return moves.pathOf(to);
}

export function getTargets(state, u, fromIdx, occ = buildOcc(state)) {
  const geo = geoOf(state);
  const rng = unitRange(state, u);
  const minR = UNITS[u.type].minRange || 1;
  const res = [];
  for (const j of geo.within(fromIdx, rng)) {
    const o = occ[j];
    if (o && o.owner !== u.owner && j !== fromIdx && (minR <= 1 || geo.dist(fromIdx, j) >= minR)) res.push(o);
  }
  return res;
}

// Schaden und Gegenschlag hängen nicht vom aktuellen Leben ab: was die Vorschau zeigt, gilt immer
export function computeCombat(state, att, def, fromIdx = att.idx, attHp = att.hp) {
  const dmg = hitDamage(attackValue(state, att, def, fromIdx), defenseVs(state, att, def).pct);
  const kill = dmg >= def.hp;
  let counter = 0;
  const geo = geoOf(state);
  // Chevalier mit langer Lanze: Nahkämpfer kommen nicht zum Gegenschlag
  const lance = hasPerk(att, 'lance') && unitRange(state, def) <= 1;
  // Jede Einheit schlägt bis zu ihrem nächsten Zug nur 2-mal zurück (Trolle 3-mal)
  if (!kill && !lance && !def.stone && !def.stoneNow && (def.cnt || 0) < counterMax(def.type) && geo.dist(fromIdx, def.idx) <= unitRange(state, def)) {
    counter = hitDamage(statsOf(state, def).atk, defenseVs(state, def, att, fromIdx).pct);
  }
  return { dmg, counter, kill, die: counter >= attHp };
}

// Gebiet: jedes Feld gehört der nächstgelegenen Stadt in Reichweite (Gleichstand: höhere Stufe).
// Hauptstädte haben Vorrang: ihre beiden Ringe gehören immer ganz ihnen; das Stadtfeld selbst gehört immer der Stadt.
// Siedlungen selbst gründen: Kosten steigen mit jeder eigenen Siedlung (außer der Hauptstadt) um 1 je Rohstoff
export function foundCost(state, pid) {
  const n = state.cities.filter((c) => c.owner === pid && !c.capital).length;
  const cost = {};
  for (const k of Object.keys(FOUND_COST)) cost[k] = FOUND_COST[k] + n;
  return cost;
}
// Mögliche Felder einer neuen Siedlung: jedes Feld im Kreis mit Abstand FOUND_GAP um eine eigene Stadt. Nutzbar: begehbar
// (kein Berg, kein Wasser), niemandes Gebiet, keiner eigenen Stadt näher als FOUND_GAP, kein fremder Trupp darauf.
// Fremde Städte dürfen näher sein: Die neue Siedlung bekommt dann nur die Felder, die noch niemandem gehören
// (computeTerritory: ältere Gebiete bleiben). Höchstens eine Gründung je Spieler und Runde.
export function foundSpots(state, pid, territory = computeTerritory(state), occ = buildOcc(state)) {
  if (!state.config?.manualCities || state.players[pid].foundTurn === state.turn) return [];
  const geo = geoOf(state);
  const out = new Set();
  for (const c of state.cities) {
    if (c.owner !== pid) continue;
    for (const j of geo.within(c.idx, FOUND_GAP)) {
      if (out.has(j) || geo.dist(c.idx, j) !== FOUND_GAP) continue;
      const t = state.terrain[j];
      if (!TERRAIN[t].pass || t === 'mountain' || territory[j] !== -1 || state.cityAt[j] !== -1) continue;
      if (occ[j] && occ[j].owner !== pid) continue;
      if (state.cities.some((x) => x.owner === pid && geo.dist(x.idx, j) < FOUND_GAP)) continue;
      out.add(j);
    }
  }
  return [...out];
}

export function computeTerritory(state) {
  const geo = geoOf(state);
  const owner = new Int16Array(geo.n).fill(-1);
  const best = new Float32Array(geo.n).fill(1e9);
  state.cities.forEach((c, ci) => {
    if (c.founded) return; // selbst gegründete Siedlungen: siehe unten
    for (const j of geo.within(c.idx, cityRadius(c))) {
      const d = j === c.idx ? -10 : geo.dist(c.idx, j) - c.level * 0.01 - (c.capital ? 3 : 0);
      if (d < best[j]) { best[j] = d; owner[j] = ci; }
    }
  });
  // Selbst gegründete Siedlungen nehmen in Gründungsreihenfolge nur Felder, die noch niemandem gehören:
  // ein bestehendes Gebiet wird von einer neueren Siedlung nie verkleinert
  const later = state.cities.map((c, ci) => [c, ci]).filter(([c]) => c.founded).sort((a, b) => a[0].founded - b[0].founded);
  for (const [c, ci] of later) {
    for (const j of geo.within(c.idx, cityRadius(c))) if (owner[j] === -1 || j === c.idx) owner[j] = ci;
  }
  return owner;
}

// Ertrag eines Wirtschaftsgebäudes inklusive Forschung (Pflug, Sägewerk, Bergbau: +50 %, aufgerundet)
export function boostedYield(state, pid, k, base) {
  return pid >= 0 && ECO_TECH[k] && hasTech(state, pid, ECO_TECH[k]) ? base + Math.ceil(base * ECO_TECH_PCT) : base;
}

// Ertrag des ganzen Reichs pro Runde vor Unterhalt: Summe aller Städte (inkl. Forschung), Kaiser-KI +50 %
export function realmYield(state, pid, territory = computeTerritory(state)) {
  const inc = { food: 0, wood: 0, ore: 0, mana: 0 };
  state.cities.forEach((c, ci) => {
    if (c.owner !== pid) return;
    const y = cityYield(state, ci, territory);
    for (const k of RES) inc[k] += y[k];
  });
  // Hexer: mehr Mana, jede Stadt liefert zusätzlich Mana
  const F = factionOf(state, pid);
  if (F.manaMul) inc.mana = Math.round(inc.mana * F.manaMul);
  if (F.manaPerCity) inc.mana += F.manaPerCity * cityCount(state, pid);
  const bonus = state.players[pid].incomeBonus || 0;
  if (bonus) for (const k of RES) inc[k] = Math.round(inc[k] * (1 + bonus));
  // Burgverteidigung: Ertrags-Karten kommen zum Stadtertrag dazu
  if (state.defense && modeHooks.incomeAdd) { const add = modeHooks.incomeAdd(state, pid); for (const k of RES) inc[k] += add[k] || 0; }
  return inc;
}

// Rohstoffertrag pro Runde nach Abzug des Unterhalts
export function incomeOf(state, pid, territory = computeTerritory(state)) {
  const inc = realmYield(state, pid, territory);
  // Unterhalt der Armee wird vom Ertrag abgezogen (kann negativ werden)
  const up = upkeepTotal(state, pid);
  for (const k of RES) inc[k] -= up[k];
  return inc;
}

// Unterhalt: bis zur Versorgung der Städte einfach, darüber doppelt, über dem 1,5-Fachen dreifach
// (älteste Einheiten zuerst, Versorgungspunkte wie beim Truppenzähler)
export function upkeepTotal(state, pid) {
  const up = { food: 0, wood: 0, ore: 0, mana: 0 };
  if (state.defense) return up; // Burgverteidigung: kein Unterhalt
  const cap = unitCap(state, pid);
  let used = 0;
  for (const u of state.units) {
    if (u.owner !== pid || isStructure(u)) continue;
    used += UNITS[u.type].supply || 1;
    const mult = used <= cap ? 1 : used <= cap * 1.5 ? 2 : 3;
    const c = upkeepOf(u.type);
    for (const k in c) up[k] += k === 'mana' ? c[k] : c[k] * mult; // Mana-Unterhalt steigt nicht mit
  }
  if (hasTech(state, pid, 'granary')) up.food = Math.ceil(up.food * 0.75);
  return up;
}

// Gebäude, das den äußeren Ring für einen Rohstoff erschließt
export const ECO_FOR = { food: 'farm', wood: 'lumber', ore: 'mine', mana: 'press' };

// Grundertrag einer Stadt ohne Forschung: der innere Ring (1 Feld um die Stadt) liefert immer,
// der äußere Ring (2. Feld) je Rohstoff nur mit Bauernhof/Holzfäller/Mine/Kelterei; alles × Stadtstufe
export function cityBaseYield(state, ci, territory = computeTerritory(state), level = state.cities[ci].level) {
  const c = state.cities[ci];
  const inner = cityTiles(state, ci, territory, 'inner'), outer = cityTiles(state, ci, territory, 'outer');
  const inc = { food: 0, wood: 0, ore: 0, mana: 0 };
  for (const k of Object.keys(inc)) inc[k] = buildingYield(inner[k] + (hasBuilding(c, ECO_FOR[k]) ? outer[k] : 0), level);
  return inc;
}

// Ertrag einer Stadt: Grundertrag + Pflug/Sägewerk/Bergbau (+50 %) + Turm der Weisen (+1 Mana)
export function cityYield(state, ci, territory = computeTerritory(state), level) {
  const c = state.cities[ci];
  const base = cityBaseYield(state, ci, territory, level);
  const inc = { food: 0, wood: 0, ore: 0, mana: 0 };
  for (const k of Object.keys(inc)) inc[k] = boostedYield(state, c.owner, k, base[k]);
  if (hasBuilding(c, 'sanctum')) inc.mana += MANA.sanctum;
  return inc;
}

// Rohstoff eines Feldes: Traubenhain → Mana, Grube → Erz, Schonung/Baustelle und See → nichts, sonst das Gelände (Gebirge zählt 2)
export function tileRes(state, i) {
  if (state.grapes?.includes(i)) return { res: 'mana', n: 1 };
  if (state.pits?.includes(i)) return { res: 'ore', n: 1 };
  if (state.plants?.some((p) => p.idx === i)) return null;
  const T = TERRAIN[state.terrain[i]];
  if (!T.res) return null; // Seen liefern nichts
  return { res: T.res, n: T.n || 1 };
}

// Felder im Stadtkreis je Rohstoff (ohne das Stadtzentrum, Gebirge zählt doppelt);
// ring: 'inner' = direkt um die Stadt, 'outer' = zweiter Ring, sonst beide
export function cityTiles(state, ci, territory = computeTerritory(state), ring) {
  const c = state.cities[ci];
  const geo = geoOf(state);
  const n = { food: 0, wood: 0, ore: 0, mana: 0 };
  for (let i = 0; i < territory.length; i++) {
    if (territory[i] !== ci || i === c.idx) continue;
    if (ring && (geo.dist(i, c.idx) <= 1) !== (ring === 'inner')) continue;
    const t = tileRes(state, i);
    if (t) n[t.res] += t.n;
  }
  return n;
}

// Freie Felder, auf denen eine Stadt neue Einheiten aufstellen kann (Zentrum zuerst)
export function spawnSpots(state, ci, occ = buildOcc(state), territory = computeTerritory(state)) {
  const c = state.cities[ci];
  const geo = geoOf(state);
  const spots = [];
  for (const j of geo.within(c.idx, cityRadius(c))) {
    if (territory[j] !== ci || occ[j] || !TERRAIN[state.terrain[j]].pass) continue;
    if (state.cityAt[j] >= 0 && j !== c.idx) continue;
    spots.push(j);
  }
  spots.sort((a, b) => geo.dist(c.idx, a) - geo.dist(c.idx, b) || a - b);
  return spots;
}

// Bauen möglich? null oder Grund: 'built', 'slots', 'level', 'realm', 'cost'
export function canBuild(state, pid, c, b) {
  const B = BUILDINGS[b];
  if (hasBuilding(c, b)) return 'built';
  if (B.tech && !hasTech(state, pid, B.tech)) return 'tech';
  if (c.level < (B.minLevel || 0)) return 'level';
  if (B.perRealm && state.cities.filter((x) => x.owner === pid && hasBuilding(x, b)).length >= B.perRealm) return 'realm';
  if (usesSlot(b) && slotsUsed(c) >= citySlots(c)) return 'slots';
  if (!canAfford(state.players[pid].res, B.cost)) return 'cost';
  return null;
}

// Handeln geht nur mit einem Markt (3:1); die Handelsgilde verbessert den Kurs auf 2:1. Ohne Markt: 0
// Preis für n Stück zum Kurs rate (bei 3:2 aufgerundet)
export function tradeCost(rate, n) {
  return Math.ceil(rate * n - 1e-9);
}

export function tradeRate(state, pid) {
  if (!state.cities.some((c) => c.owner === pid && hasBuilding(c, 'market'))) return 0;
  return hasTech(state, pid, 'guild') ? TRADE_RATE_GUILD : TRADE_RATE;
}

// Einheiten mit Höchstzahl pro Reich (perRealm): seit 1.46 nur noch der Drache
function realmCount(state, pid, type) {
  return state.units.filter((u) => u.owner === pid && u.type === type).length;
}

export function canRecruit(state, pid, ci, type) {
  const c = state.cities[ci];
  const T = UNITS[type];
  if (!T || !c || c.owner !== pid) return 'invalid';
  if (T.tech && !hasTech(state, pid, T.tech)) return 'tech';
  if (T.needs && !hasBuilding(c, T.needs)) return 'needs';
  if (T.perRealm && realmCount(state, pid, type) >= T.perRealm) return 'unique';
  if (!canAfford(state.players[pid].res, unitCost(state, pid, type))) return 'cost';
  if (!spawnSpots(state, ci).length) return 'space';
  return null;
}

// Versorgung: kein Limit für Spieler mehr, nur Richtmaß für die Armeegröße der KI
export function unitCap(state, pid) {
  let sum = 0;
  for (const c of state.cities) if (c.owner === pid) sum += citySupply(c);
  return sum;
}

export function unitCount(state, pid) {
  let n = 0;
  for (const u of state.units) if (u.owner === pid && !UNITS[u.type].structure) n += UNITS[u.type].supply || 1;
  return n;
}

export function cityCount(state, pid) {
  let n = 0;
  for (const c of state.cities) if (c.owner === pid) n++;
  return n;
}

function eliminate(state, pid, ev) {
  const p = state.players[pid];
  if (!p.alive) return;
  p.alive = false;
  state.units = state.units.filter((u) => u.owner !== pid);
  ev.push({ k: 'eliminated', pid });
}

function checkOver(state) {
  const alive = state.players.filter((p) => p.alive);
  const humans = state.players.filter((p) => p.human);
  if (alive.length === 1) {
    state.over = { winner: alive[0].id };
  } else if (humans.length > 0 && humans.every((p) => !p.alive)) {
    state.over = { winner: -1, humanLost: true };
  }
}

export function startTurn(state) {
  const ev = [];
  const pid = state.current;
  const geo = geoOf(state);
  if (hooksOf(state)?.turnStart) ev.push(...hooksOf(state).turnStart(state, pid));
  // Fluch dieses Spielers endet
  for (const u of state.units) if (u.curse === pid) delete u.curse;
  // Eroberung: Einheiten, die eine gegnerische Runde auf fremden Städten überstanden haben
  for (const u of state.units) {
    if (u.owner !== pid) continue;
    const c = cityOn(state, u.idx);
    if (c && c.owner !== pid) {
      if (hooksOf(state)?.capture?.(state, c, pid, ev)) continue;
      const old = c.owner;
      c.owner = pid;
      ev.push({ k: 'capture', idx: c.idx, pid, from: old });
      // Wikinger: Plünderung bringt Beute je Stadtstufe
      const pl = factionOf(state, pid).plunder;
      if (pl) {
        const loot = { food: pl.food * c.level, wood: pl.wood * c.level, ore: pl.ore * c.level };
        for (const [k, v] of Object.entries(loot)) state.players[pid].res[k] = (state.players[pid].res[k] || 0) + v;
        ev.push({ k: 'plunder', idx: c.idx, pid, loot });
      }
      // Türme und Steinwälle im Gebiet der Stadt wechseln mit die Seite
      if (old >= 0) {
        const territory = computeTerritory(state), ci = state.cityAt[c.idx];
        for (const s of state.units) {
          if (s.owner === old && isStructure(s) && territory[s.idx] === ci) {
            s.owner = pid;
            s.attacked = true;
            ev.push({ k: 'defect', id: s.id, idx: s.idx, pid });
          }
        }
      }
      if (old >= 0 && cityCount(state, old) === 0) eliminate(state, old, ev);
    }
  }
  // Aufforstung: Schonungen dieses Spielers werden zu Wald
  if (state.plants?.length) {
    for (const p of state.plants.filter((x) => x.pid === pid && x.done <= state.turn)) {
      const to = p.to || 'forest';
      if (to === 'forest') state.terrain[p.idx] = 'forest';
      else if (to === 'pit') state.pits = [...(state.pits || []), p.idx];
      else state.grapes = [...(state.grapes || []), p.idx];
      ev.push({ k: 'grown', idx: p.idx, pid, to });
    }
    state.plants = state.plants.filter((x) => !(x.pid === pid && x.done <= state.turn));
  }
  // Flächenbrand: der eigene Brand erlischt, fremde Brände verletzen eigene Einheiten darin
  if (state.burns?.length) {
    state.burns = state.burns.filter((b) => b.owner !== pid);
    for (const b of state.burns) {
      for (const u of state.units.filter((x) => x.owner === pid && b.tiles.includes(x.idx))) {
        const dmg = STORM.burnBase + Math.ceil((u.type === 'boss' ? UNITS.dragon.hp : statsOf(state, u).hp) * STORM.burnPct);
        const snap = snapshotUnit(u);
        u.hp -= dmg;
        const killed = u.hp <= 0;
        if (killed) {
          state.units = state.units.filter((x) => x !== u);
          state.stats.kills[b.owner]++;
          state.stats.losses[pid]++;
        }
        ev.push({ k: 'burn', id: u.id, idx: u.idx, dmg, killed, snap });
      }
    }
  }
  // Vom Feuerturm in Brand gesetzt: Schaden zu Beginn des eigenen Zuges
  for (const u of state.units.filter((x) => x.owner === pid && x.fire)) {
    const dmg = u.fire;
    delete u.fire;
    const snap = snapshotUnit(u);
    u.hp -= dmg;
    const killed = u.hp <= 0;
    if (killed) {
      state.units = state.units.filter((x) => x !== u);
      state.stats.losses[pid]++;
    }
    ev.push({ k: 'burn', id: u.id, idx: u.idx, dmg, killed, snap });
  }
  // Heilung von selbst nur noch durch einzeln gekaufte Verbesserungen (Selbstheilung, Spezialisierung Zäh);
  // sonst heilen nur Zauberer – kein Ausruhen, keine Stadtheilung mehr
  for (const u of state.units) {
    if (u.owner !== pid) continue;
    const max = statsOf(state, u).hp;
    const always = (hasPerk(u, 'tough') ? 2 : 0) + (hasSkill(u, 'regen') ? Math.ceil(max / 10) : 0) + (u.kind === 'bulwark' ? 2 : 0)
      + (!isStructure(u) && u.type !== 'boss' ? factionOf(state, pid).regen || 0 : 0); // Drachenmenschen: Feuerhaut
    if (always && u.hp < max) {
      const h = Math.min(max - u.hp, always);
      u.hp += h;
      ev.push({ k: 'heal', id: u.id, idx: u.idx, amount: h });
    }
    // Wache halten endet, sobald ein Gegner in der Nähe ist
    if (u.sentry && state.units.some((e) => e.owner !== pid && geo.dist(e.idx, u.idx) <= 3)) {
      u.sentry = false;
      ev.push({ k: 'wake', id: u.id, idx: u.idx });
    }
    u.moved = false;
    u.walked = false;
    u.attacked = false;
    u.acted = false;
    u.ice = false;
    u.cnt = 0; // Gegenschläge wieder voll
    // Versteinert: diesen Zug aussetzen, danach wieder frei
    if (u.stone) {
      u.stone = 0;
      u.moved = u.attacked = true;
      u.acted = true;
      u.stoneNow = true;
      if (u.iced) { u.ice = true; delete u.iced; }
      ev.push({ k: 'stone', id: u.id, idx: u.idx, ice: u.ice });
    } else u.stoneNow = false;
  }
  const inc = incomeOf(state, pid);
  const p = state.players[pid];
  for (const k of RES) p.res[k] = Math.max(0, (p.res[k] || 0) + inc[k]);
  ev.push({ k: 'income', pid, amount: inc });
  checkOver(state);
  updateExplored(state);
  return ev;
}

export function endTurn(state) {
  const n = state.players.length;
  let guard = 0;
  do {
    state.current = (state.current + 1) % n;
    if (state.current === 0) state.turn++;
  } while (!state.players[state.current].alive && guard++ < n);
  const ev = [{ k: 'turn', pid: state.current }];
  return ev.concat(startTurn(state));
}

export function snapshotUnit(u) {
  return { ...u };
}

// Schutzaura: steht ein eigener Zauberer in der Nähe (nicht die Einheit selbst)?
export function auraRadius(state, pid) {
  return hasTech(state, pid, 'enlight') ? AURA.radius2 : AURA.radius;
}
export function inAura(state, u, idx = u.idx) {
  if (isStructure(u)) return false;
  const geo = geoOf(state);
  const r = auraRadius(state, u.owner);
  for (const m of state.units) {
    if (m.owner === u.owner && m !== u && UNITS[m.type].healer && geo.dist(m.idx, idx) <= r + (hasPerk(m, 'wideaura') ? 1 : 0)) return true;
  }
  return false;
}

// Heilen: Zauberer heilt eine eigene Einheit bis 3 Felder entfernt (statt anzugreifen)
export function healAmount(state, u) {
  return HEAL.base + (hasTech(state, u.owner, 'medic') ? HEAL.medic : 0) + (hasTech(state, u.owner, 'blessing') ? HEAL.blessing : 0) + (hasPerk(u, 'greatheal') ? HEAL.great : 0);
}
export function needsHeal(state, healer, t) {
  return t.hp < statsOf(state, t).hp;
}
export function getHealTargets(state, u, fromIdx = u.idx) {
  if (!UNITS[u.type].healer) return [];
  const geo = geoOf(state);
  return state.units.filter((t) => t.owner === u.owner && t !== u && !isStructure(t) && geo.dist(fromIdx, t.idx) <= HEAL.range && needsHeal(state, u, t));
}

// Flächenschaden (Katapult): gegnerische Einheiten neben dem Ziel bekommen einen Teil des Schadens.
// Feueratem in Linie (Drache), lange Axt (Schwarzer Ritter): die Felder hinter dem Ziel in Angriffsrichtung werden mitgetroffen.
export function splashDamage(state, att, idx, dmg, from = att.idx) {
  const geo = geoOf(state);
  const res = [];
  const line = UNITS[att.type].line;
  const inLine = new Set();
  if (line && from !== idx) {
    const a = hexCenter(from, state.cols, 1), b = hexCenter(idx, state.cols, 1);
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1, dx = ((b.x - a.x) / len) * SQRT3, dy = ((b.y - a.y) / len) * SQRT3;
    line.forEach((f, k) => {
      const j = pixelToIndex(b.x + dx * (k + 1), b.y + dy * (k + 1), 1, state.cols, state.rows);
      if (j < 0) return;
      inLine.add(j);
      const o = state.units.find((x) => x.idx === j);
      if (o && o.owner !== att.owner) res.push({ unit: o, dmg: Math.ceil(dmg * f * (inAura(state, o) ? AURA.splash : 1) - 1e-9) });
    });
  }
  if (!splashOf(att)) return res.filter((h) => h.dmg > 0);
  for (const j of geo.nb[idx]) {
    if (inLine.has(j)) continue;
    const o = state.units.find((x) => x.idx === j);
    if (!o || o.owner === att.owner) continue;
    const d = Math.ceil(dmg * splashOf(att) * (inAura(state, o) ? AURA.splash : 1) - 1e-9);
    if (d > 0) res.push({ unit: o, dmg: d });
  }
  return res;
}

// Rundumschlag: alle Gegner neben dem Angreifer außer dem Hauptziel; gibt Treffer und Summe der Gegenschläge zurück
export function sweepTargets(state, u, main, fromIdx = u.idx) {
  const geo = geoOf(state);
  return state.units.filter((o) => o !== main && o.owner !== u.owner && geo.dist(o.idx, fromIdx) === 1);
}
function sweepHits(state, u, main) {
  const hits = [];
  let counter = 0;
  for (const o of sweepTargets(state, u, main)) {
    const r = computeCombat(state, u, o);
    const hit = { id: o.id, idx: o.idx, dmg: r.dmg, killed: false, snap: snapshotUnit(o) };
    o.hp -= r.dmg;
    if (o.hp <= 0) {
      hit.killed = true;
      state.units = state.units.filter((x) => x !== o);
      state.stats.kills[u.owner]++;
      state.stats.losses[o.owner]++;
    } else if (r.counter > 0) {
      o.cnt = (o.cnt || 0) + 1;
      counter += r.counter;
    }
    hits.push(hit);
  }
  return { hits, counter };
}

// Riesentroll: ein Troll verschmilzt mit 4 weiteren eigenen Trollen in der Nähe (höchstens 2 Felder entfernt)
export function fuseGroup(state, u) {
  if (!u || u.type !== 'troll') return null;
  const geo = geoOf(state);
  const others = state.units.filter((o) => o !== u && o.owner === u.owner && o.type === 'troll' && geo.dist(o.idx, u.idx) <= FUSE.dist)
    .sort((a, b) => geo.dist(a.idx, u.idx) - geo.dist(b.idx, u.idx) || a.id - b.id);
  return others.length >= FUSE.count - 1 ? others.slice(0, FUSE.count - 1) : null;
}
export function canFuse(state, u) {
  return !!u && u.type === 'troll' && canMove(u) && canAttack(u) && !!fuseGroup(state, u) && hasMana(state, u.owner, MANA.fuse);
}

function applySplash(state, att, idx, dmg, from) {
  const out = [];
  for (const { unit, dmg: d } of splashDamage(state, att, idx, dmg, from)) {
    const hit = { id: unit.id, idx: unit.idx, dmg: d, killed: false, snap: snapshotUnit(unit) };
    unit.hp -= d;
    if (unit.hp <= 0) {
      hit.killed = true;
      state.units = state.units.filter((x) => x !== unit);
      state.stats.kills[att.owner]++;
      state.stats.losses[unit.owner]++;
    }
    out.push(hit);
  }
  return out;
}

// Führt eine Aktion aus und gibt Ereignisse für Animationen zurück. Ungültige Aktionen → null.
export function applyAction(state, a) {
  const ev = applyActionCore(state, a);
  if (ev && hooksOf(state)?.afterAction) ev.push(...hooksOf(state).afterAction(state, ev));
  return ev;
}

export function applyActionCore(state, a) {
  if (state.over) return null;
  const pid = state.current;
  const player = state.players[pid];
  const ev = [];
  switch (a.type) {
    case 'move': {
      const u = unitById(state, a.unitId);
      if (!u || u.owner !== pid || !canMove(u)) return null;
      const moves = getMoves(state, u);
      if (!moves.has(a.to)) return null;
      const path = pathTo(moves, u.idx, a.to);
      u.idx = a.to;
      u.moved = true;
      u.walked = true;
      u.acted = true;
      u.sentry = false;
      ev.push({ k: 'move', id: u.id, path });
      break;
    }
    case 'attack': {
      const u = unitById(state, a.unitId);
      const t = unitById(state, a.targetId);
      if (!u || !t || u.owner !== pid || t.owner === pid || !canAttack(u)) return null;
      if (geoOf(state).dist(u.idx, t.idx) > unitRange(state, u)) return null;
      const r = computeCombat(state, u, t);
      const attSnap = snapshotUnit(u), defSnap = snapshotUnit(t);
      // Rundumschlag (Riesentroll): alle anderen Gegner daneben werden gleichzeitig getroffen und schlagen einzeln zurück
      const sweep = UNITS[u.type].sweep ? sweepHits(state, u, t) : null;
      t.hp -= r.dmg;
      u.attacked = true;
      u.moved = true;
      u.acted = true;
      const e = { k: 'attack', att: attSnap, def: defSnap, dmg: r.dmg, counter: 0, killed: false, died: false, advance: null };
      if (t.hp <= 0) {
        e.killed = true;
        state.units = state.units.filter((x) => x !== t);
        state.stats.kills[pid]++;
        state.stats.losses[t.owner]++;
        // Nahkämpfer rücken nach – außer sie stehen in einer Stadt (dann halten sie sie)
        if (UNITS[u.type].range === 1 && !sweep && !isStructure(u) && u.type !== 'boss' && !cityOn(state, u.idx) && !castleBlocked(state, t.idx, pid)) {
          e.advance = t.idx;
          u.idx = t.idx;
          u.walked = true;
        }
      } else {
        // Basilisk versteinert: das Ziel setzt seinen nächsten Zug aus (Titanen und Bauwerke sind immun)
        if (UNITS[u.type].petrify && canPetrify(t)) { t.stone = 1; e.stone = true; }
      }
      if (!e.killed && r.counter > 0) t.cnt = (t.cnt || 0) + 1;
      let counter = e.killed ? 0 : r.counter;
      if (sweep) {
        e.splash = sweep.hits;
        counter += sweep.counter;
      }
      if (counter > 0) {
        u.hp -= counter;
        e.counter = counter;
        if (u.hp <= 0) {
          e.died = true;
          state.units = state.units.filter((x) => x !== u);
          state.stats.kills[t.owner]++;
          state.stats.losses[pid]++;
        }
      }
      if (!sweep && (splashOf(u) || UNITS[u.type].line)) e.splash = applySplash(state, u, defSnap.idx, r.dmg, attSnap.idx);
      if (u.kind === 'fire' && !e.killed && state.units.includes(t)) { t.fire = 2; e.fire = true; } // Feuerturm: Ziel brennt
      // Hexer: Fluch auf das Ziel bis zum nächsten eigenen Zug
      if (factionOf(state, pid).curse && !isStructure(u) && !e.killed && !e.died && state.units.includes(t)) { t.curse = pid; e.curse = true; }
      ev.push(e);
      // Erfahrung: Angreifer +1 (+1 für einen Sieg), überlebender Verteidiger +1
      // Erfahrung = besiegte Gegner (auch durch Flächenschaden oder Gegenschlag)
      const kills = (e.killed ? 1 : 0) + (e.splash || []).filter((h) => h.killed).length;
      if (!e.died && kills) gainXp(state, u, kills, ev);
      if (e.died && !e.killed) gainXp(state, t, 1, ev);
      break;
    }
    case 'heal': {
      const u = unitById(state, a.unitId);
      const t = unitById(state, a.targetId);
      if (!u || !t || u.owner !== pid || !canAttack(u) || !getHealTargets(state, u).includes(t)) return null;
      const h = Math.min(statsOf(state, t).hp - t.hp, healAmount(state, u));
      t.hp += h;
      u.attacked = true;
      u.moved = true;
      u.acted = true;
      ev.push({ k: 'heal', id: t.id, idx: t.idx, amount: h, by: u.id, from: u.idx });
      // Flächenheilung: eigene Nachbarn des Ziels bekommen 50 % ihres Lebens zurück
      if (hasSkill(u, 'areaheal') && (player.res.mana || 0) >= MANA.areaheal) {
        player.res.mana -= MANA.areaheal;
        const geo = geoOf(state);
        for (const o of state.units) {
          if (o === t || o.owner !== pid || isStructure(o) || geo.dist(o.idx, t.idx) !== 1) continue;
          const max = statsOf(state, o).hp, hh = Math.min(max - o.hp, Math.ceil(max * HEAL.area));
          if (hh > 0) { o.hp += hh; ev.push({ k: 'heal', id: o.id, idx: o.idx, amount: hh }); }
        }
      }
      if (h > 0) gainXp(state, u, 1, ev); // Zauberer steigen durch Heilen auf
      break;
    }
    case 'freeze': {
      // Zauberer mit „Vereisen“: Gegner bis 3 Felder weit setzt seinen nächsten Zug aus
      const u = unitById(state, a.unitId);
      const t = unitById(state, a.targetId);
      if (!u || !t || u.owner !== pid || !canAttack(u) || !getFreezeTargets(state, u).includes(t)) return null;
      player.res.mana -= MANA.freeze;
      t.stone = 1;
      t.iced = true;
      u.attacked = u.moved = u.acted = true;
      ev.push({ k: 'freeze', id: t.id, idx: t.idx, by: u.id, from: u.idx });
      break;
    }
    case 'bomb': {
      // Zauberer mit „Bergsprengung“: Gebirge bis 3 Felder weit wird zu Lehm
      const u = unitById(state, a.unitId);
      if (!u || u.owner !== pid || !canAttack(u) || !getBombTargets(state, u).includes(a.idx)) return null;
      player.res.mana -= MANA.bomb;
      state.terrain[a.idx] = 'clay';
      u.attacked = u.moved = u.acted = true;
      ev.push({ k: 'bomb', idx: a.idx, by: u.id, from: u.idx });
      break;
    }
    case 'boost': {
      // Einzel-Verbesserung (Angriff, Verteidigung, Leben, Durchschlag) für genau diese Einheit
      const u = unitById(state, a.unitId);
      if (!u || u.owner !== pid || !canBoost(u) || !boostStats(u).includes(a.stat)) return null;
      const lvl = u.boost?.[a.stat] || 0;
      if (lvl >= boostMax(state)) return null;
      const cost = boostCost(u.type, lvl);
      if (!canAfford(player.res, cost)) return null;
      for (const k of RES) player.res[k] -= cost[k] || 0;
      const before = statsOf(state, u).hp;
      u.boost = { ...(u.boost || {}), [a.stat]: lvl + 1 };
      u.hp += statsOf(state, u).hp - before;
      ev.push({ k: 'boost', id: u.id, idx: u.idx, stat: a.stat, level: lvl + 1, type: u.type });
      break;
    }
    case 'boostAll': {
      // Alle Werte dieser Einheit auf einmal auf die höchste Stufe
      const u = unitById(state, a.unitId);
      if (!u || u.owner !== pid || !canBoost(u)) return null;
      const cost = boostAllCost(state, u);
      if (!cost || !canAfford(player.res, cost)) return null;
      for (const k of RES) player.res[k] -= cost[k] || 0;
      const before = statsOf(state, u).hp;
      u.boost = { ...(u.boost || {}) };
      for (const k of boostStats(u)) u.boost[k] = boostMax(state);
      u.hp += statsOf(state, u).hp - before;
      ev.push({ k: 'boost', id: u.id, idx: u.idx, stat: 'all', level: boostMax(state), type: u.type });
      break;
    }
    case 'skill': {
      const u = unitById(state, a.unitId);
      if (!u || u.owner !== pid || !skillOptions(u).includes(a.skill)) return null;
      const cost = skillCost(u.type);
      if (!canAfford(player.res, cost)) return null;
      for (const k of RES) player.res[k] -= cost[k] || 0;
      u.skills = [...(u.skills || []), a.skill];
      ev.push({ k: 'skill', id: u.id, idx: u.idx, skill: a.skill });
      break;
    }
    case 'unitUp': {
      // Entwicklung eines Einheitentyps erforschen (gilt sofort für alle Einheiten dieses Typs)
      const opt = unitUpOptions(state, pid, a.unit).find((o) => o.id === a.id);
      if (!opt) return null;
      const tier = unitUpList(state, pid, a.unit).length;
      const cost = unitUpCost(a.unit, tier);
      if (!canAfford(player.res, cost)) return null;
      for (const k of RES) player.res[k] -= cost[k] || 0;
      const mine = state.units.filter((u) => u.owner === pid && u.type === a.unit);
      const before = new Map(mine.map((u) => [u, statsOf(state, u).hp]));
      player.unitUps = { ...(player.unitUps || {}), [a.unit]: [...unitUpList(state, pid, a.unit), opt.id] };
      const ups = upPerks(state, pid, a.unit);
      for (const u of mine) {
        u.ups = ups;
        // Mehr Lebenspunkte kommen sofort dazu
        u.hp = Math.min(statsOf(state, u).hp, u.hp + Math.max(0, statsOf(state, u).hp - before.get(u)));
      }
      ev.push({ k: 'unitUp', pid, unit: a.unit, id: opt.id });
      break;
    }
    case 'perk': {
      const u = unitById(state, a.unitId);
      if (!u || u.owner !== pid || !perkOptions(u).includes(a.perk)) return null;
      const before = statsOf(state, u).hp;
      u.perks = [...(u.perks || []), a.perk];
      u.pick = 0;
      u.hp += statsOf(state, u).hp - before;
      ev.push({ k: 'perk', id: u.id, idx: u.idx, perk: a.perk });
      break;
    }
    case 'sentry': {
      const u = unitById(state, a.unitId);
      if (!u || u.owner !== pid || isStructure(u)) return null;
      u.sentry = !u.sentry;
      ev.push({ k: 'sentry', id: u.id, on: u.sentry });
    }
    case 'recruit': {
      const ci = state.cityAt[a.idx];
      if (ci < 0 || canRecruit(state, pid, ci, a.unitType)) return null;
      const T = UNITS[a.unitType];
      const c = state.cities[ci];
      const spot = spawnSpots(state, ci)[0];
      const cost = unitCost(state, pid, a.unitType);
      for (const k of RES) player.res[k] -= cost[k] || 0;
      const u = spawnUnit(state, a.unitType, pid, spot, hasBuilding(c, 'barracks'));
      ev.push({ k: 'recruit', id: u.id, idx: spot });
      break;
    }
    case 'build': {
      const c = cityOn(state, a.idx);
      const B = BUILDINGS[a.building];
      if (!c || !B || c.owner !== pid || canBuild(state, pid, c, a.building)) return null;
      for (const k of RES) player.res[k] -= B.cost[k] || 0;
      c.buildings.push(a.building);
      ev.push({ k: 'build', idx: a.idx, building: a.building });
      break;
    }
    case 'trade': {
      const rate = tradeRate(state, pid);
      const n = Math.max(1, Math.floor(a.count || 1));
      if (!rate || !BASE_RES.includes(a.give) || !BASE_RES.includes(a.get) || a.give === a.get || player.res[a.give] < tradeCost(rate, n)) return null;
      player.res[a.give] -= tradeCost(rate, n);
      player.res[a.get] += n;
      ev.push({ k: 'trade', give: a.give, get: a.get, count: n });
      break;
    }
    case 'upgrade': {
      const c = cityOn(state, a.idx);
      if (!c || c.owner !== pid || c.level >= CITY_MAX_LEVEL) return null;
      const cost = upgradeCostOf(state, c);
      if (!canAfford(player.res, cost)) return null;
      for (const k of RES) player.res[k] -= cost[k] || 0;
      c.level++;
      ev.push({ k: 'upgrade', idx: a.idx, level: c.level });
      break;
    }
    case 'found': {
      // neue Siedlung: Stufe 1, ohne Gebäude (wie ein freies Dorf), gehört gleich dem Gründer
      const cost = foundCost(state, pid);
      if (!canAfford(player.res, cost) || !foundSpots(state, pid).includes(a.idx)) return null;
      for (const k of RES) player.res[k] -= cost[k] || 0;
      state.plants = (state.plants || []).filter((x) => x.idx !== a.idx);
      state.terrain[a.idx] = 'plain';
      state.foundSeq = (state.foundSeq || 0) + 1;
      state.cities.push({ idx: a.idx, owner: pid, level: 1, capital: false, buildings: [], founded: state.foundSeq });
      state.cityAt[a.idx] = state.cities.length - 1;
      player.foundTurn = state.turn;
      ev.push({ k: 'found', idx: a.idx, pid });
      break;
    }
    case 'tower': {
      const type = a.unitType === 'barrier' ? 'barrier' : 'tower';
      const territory = computeTerritory(state);
      const ci = a.city != null ? state.cityAt[a.city] : territory[a.idx];
      if (ci == null || ci < 0 || canBuildTower(state, pid, a.idx, territory, type, ci)) return null;
      const cost = unitCost(state, pid, type);
      for (const k of RES) player.res[k] -= cost[k] || 0;
      const u = spawnUnit(state, type, pid, a.idx, false);
      ev.push({ k: 'recruit', id: u.id, idx: a.idx });
      break;
    }
    case 'towerKind': {
      const u = unitById(state, a.unitId);
      if (!u || u.owner !== pid || !canTowerKind(state, u, a.kind)) return null;
      const cost = TOWER_KINDS[a.kind].cost;
      for (const k of RES) player.res[k] -= cost[k] || 0;
      const before = statsOf(state, u).hp;
      u.kind = a.kind;
      u.hp += statsOf(state, u).hp - before;
      ev.push({ k: 'towerKind', id: u.id, idx: u.idx, kind: a.kind });
      break;
    }
    case 'towerUp': {
      const u = unitById(state, a.unitId);
      if (!u || u.type !== 'tower' || u.owner !== pid || u.level >= 3) return null;
      const cost = TOWER_UPGRADE[u.level];
      if (!canAfford(player.res, cost)) return null;
      for (const k of RES) player.res[k] -= cost[k] || 0;
      const before = statsOf(state, u).hp;
      u.level++;
      u.hp += statsOf(state, u).hp - before;
      ev.push({ k: 'upgrade', idx: u.idx, level: u.level, tower: true });
      break;
    }
    case 'research': {
      const T = TECHS[a.tech];
      if (!techAvailable(state, pid, a.tech) || !canAfford(player.res, T.cost)) return null;
      for (const k of RES) player.res[k] -= T.cost[k] || 0;
      const hpBefore = new Map(state.units.filter((u) => u.owner === pid).map((u) => [u.id, statsOf(state, u).hp]));
      player.tech.push(a.tech);
      for (const u of state.units) if (hpBefore.has(u.id)) u.hp += statsOf(state, u).hp - hpBefore.get(u.id);
      ev.push({ k: 'research', tech: a.tech, pid });
      break;
    }
    case 'demolish': {
      // Gebäude abreißen: Bauplatz wird frei, halbe Kosten zurück
      const c = cityOn(state, a.idx);
      const B = BUILDINGS[a.building];
      if (!c || !B || c.owner !== pid || !hasBuilding(c, a.building)) return null;
      c.buildings = c.buildings.filter((b) => b !== a.building);
      for (const k of RES) player.res[k] += Math.floor((B.cost[k] || 0) / 2);
      ev.push({ k: 'demolish', idx: a.idx, building: a.building });
      break;
    }
    case 'raze': {
      // Eigenen Turm oder Steinwall abreißen
      const u = unitById(state, a.unitId);
      if (!u || u.owner !== pid || !isStructure(u)) return null;
      state.units = state.units.filter((x) => x !== u);
      const cost = unitCost(state, pid, u.type);
      for (const k of RES) player.res[k] += Math.floor((cost[k] || 0) / 2);
      ev.push({ k: 'demolish', idx: u.idx, unit: u.type, snap: snapshotUnit(u) });
      break;
    }
    case 'disband': {
      // Eigene Einheit entlassen: keine Rückerstattung
      const u = unitById(state, a.unitId);
      if (!u || u.owner !== pid || isStructure(u)) return null;
      state.units = state.units.filter((x) => x !== u);
      ev.push({ k: 'demolish', idx: u.idx, unit: u.type, snap: snapshotUnit(u), disband: true });
      break;
    }
    case 'plant': {
      // Wiese im eigenen Stadtgebiet bearbeiten: aufforsten (Wald), Grube graben (Erz) oder Traubenhain anlegen (Mana)
      const to = a.to || 'forest';
      if (!PLANT_KINDS[to] || canTerraform(state, pid, a.idx) !== 'plant' || !canAfford(player.res, plantCost(to))) return null;
      for (const k of RES) player.res[k] -= plantCost(to)[k] || 0;
      state.plants = [...(state.plants || []), { idx: a.idx, pid, ci: computeTerritory(state)[a.idx], done: state.turn + PLANT_ROUNDS, to }];
      ev.push({ k: 'plant', idx: a.idx, to });
      break;
    }
    case 'clear': {
      // Wald im eigenen Stadtgebiet roden: sofort Holz, das Feld wird Wiese
      if (canTerraform(state, pid, a.idx) !== 'clear') return null;
      state.terrain[a.idx] = 'plain';
      player.res.wood += CLEAR_WOOD;
      ev.push({ k: 'clear', idx: a.idx, wood: CLEAR_WOOD });
      break;
    }
    case 'fuse': {
      const u = unitById(state, a.unitId);
      if (!u || u.owner !== pid || !canFuse(state, u)) return null;
      const group = fuseGroup(state, u);
      const all = [u, ...group];
      const hp = all.reduce((t, x) => t + x.hp, 0);
      state.units = state.units.filter((x) => !group.includes(x));
      player.res.mana -= MANA.fuse;
      u.type = 'giant';
      u.rank = Math.max(...all.map((x) => x.rank || 1));
      u.xp = Math.max(...all.map((x) => x.xp || 0));
      delete u.boost;
      delete u.skills;
      const ups = upPerks(state, pid, 'giant');
      if (ups.length) u.ups = ups; else delete u.ups;
      u.hp = Math.min(hp, statsOf(state, u).hp);
      u.moved = u.attacked = u.acted = true;
      u.sentry = false;
      ev.push({ k: 'fuse', id: u.id, idx: u.idx, from: group.map((x) => x.idx), ids: group.map((x) => x.id) });
      break;
    }
    case 'storm': {
      const u = unitById(state, a.unitId);
      if (!u || u.owner !== pid || !canStorm(state, u) || geoOf(state).dist(u.idx, a.toward) !== 1) return null;
      const { line, area } = stormArea(state, u.idx, a.toward);
      const hits = [];
      for (const t of state.units.filter((x) => x.owner !== pid && area.includes(x.idx))) {
        const dmg = stormDamage(state, u, t);
        const hit = { id: t.id, idx: t.idx, dmg, killed: false, snap: snapshotUnit(t) };
        t.hp -= dmg;
        if (t.hp <= 0) {
          hit.killed = true;
          state.units = state.units.filter((x) => x !== t);
          state.stats.kills[pid]++;
          state.stats.losses[t.owner]++;
        }
        hits.push(hit);
      }
      player.res.mana -= MANA.storm;
      u.moved = u.attacked = u.acted = true;
      u.stormTurn = state.turn;
      // Flächenbrand bis zum nächsten eigenen Zug
      state.burns = [...(state.burns || []).filter((b) => b.owner !== pid), { owner: pid, tiles: area }];
      ev.push({ k: 'storm', id: u.id, from: u.idx, line, area, hits });
      const kills = hits.filter((h) => h.killed).length;
      if (kills) gainXp(state, u, kills, ev);
      break;
    }
    case 'end': {
      // Türme, die noch nicht geschossen haben, feuern am Zugende selbst
      const pre = a.volley === false ? [] : towerVolley(state, pid);
      // Ausgesetzter Zug ist vorbei: die Versteinerung löst sich
      for (const u of state.units) if (u.owner === pid) { u.stoneNow = false; u.ice = false; }
      if (state.god) godHooks.endTurn?.(state, pid);
      return pre.concat(endTurn(state));
    }
    case 'card':
      return state.defense && modeHooks.card ? modeHooks.card(state, a) : null;
    case 'boss':
      return state.boss && bossHooks.action ? bossHooks.action(state, a) : null;
    case 'god': {
      const e = state.god && godHooks.action ? godHooks.action(state, a) : null;
      if (!e) return null;
      ev.push(...e);
      break;
    }
    default:
      return null;
  }
  updateExplored(state);
  return ev;
}

// Feuersturm des Drachen: er überfliegt eine Schneise von 4 Feldern samt Nachbarn (3/4/3 = 10 Felder),
// verbrennt alle Gegner darin und kehrt auf sein Feld zurück. Alle 3 Runden, verbraucht den ganzen Zug.
export const STORM = { cooldown: 3, len: 4, dmg: 0.6, burnBase: 2, burnPct: 0.1 };
export function canStorm(state, u) {
  return !!u && u.type === 'dragon' && canMove(u) && canAttack(u) && stormWait(state, u) === 0 && hasMana(state, u.owner, MANA.storm);
}
// Runden bis zum nächsten Feuersturm
export function stormWait(state, u) {
  return u.stormTurn == null ? 0 : Math.max(0, u.stormTurn + STORM.cooldown - state.turn);
}
// Fläche in Richtung des Nachbarfelds toward: line = die 4 überflogenen Felder, area = alle 10 Felder
export function stormArea(state, from, toward) {
  const geo = geoOf(state);
  const dq = geo.cq[toward] - geo.cq[from], dr = geo.cr[toward] - geo.cr[from];
  const at = (q, r) => {
    if (r < 0 || r >= state.rows) return -1;
    const c = q + ((r - (r & 1)) >> 1);
    return c < 0 || c >= state.cols ? -1 : r * state.cols + c;
  };
  const q0 = geo.cq[from], r0 = geo.cr[from];
  const line = [], area = [];
  for (let k = 1; k <= STORM.len; k++) {
    const q = q0 + k * dq, r = r0 + k * dr;
    const j = at(q, r);
    line.push(j);
    if (j >= 0) area.push(j);
    if (k < STORM.len) {
      // Seitenfelder zwischen zwei Schneisenfeldern (60° gedreht nach links und rechts)
      for (const [sq, sr] of [[-dr, dq + dr], [dq + dr, -dq]]) {
        const s2 = at(q + sq, r + sr);
        if (s2 >= 0) area.push(s2);
      }
    }
  }
  return { line, area };
}
// Schaden des Feuersturms an einem Ziel
export function stormDamage(state, u, t) {
  return Math.max(1, Math.ceil(computeCombat(state, u, t, u.idx).dmg * STORM.dmg - 1e-9));
}

// Genug Mana für einen Zauber?
export function hasMana(state, pid, n) {
  return (state.players[pid]?.res.mana || 0) >= n;
}

// Gelände umgestalten: 'plant' (Wiese bearbeiten: Wald, Grube oder Traubenhain), 'clear' (Wald roden) oder null.
// Nur im eigenen Stadtgebiet, nicht auf Städten, Burgfeldern, Gruben oder Traubenhainen; ohne Begrenzung je Stadt.
export function canTerraform(state, pid, idx, territory = computeTerritory(state)) {
  const c = state.cities[territory[idx]];
  if (!c || c.owner !== pid || state.cityAt[idx] >= 0 || castleOf(state, idx)) return null;
  if (state.plants?.some((p) => p.idx === idx) || state.grapes?.includes(idx) || state.pits?.includes(idx)) return null;
  const t = state.terrain[idx];
  if (t === 'plain') return 'plant';
  if (t === 'forest') return 'clear';
  return null;
}

// Einzel-Verbesserungen: alle Einheiten und Türme (keine Steinwälle); Türme ohne Durchschlag
export function canBoost(u) {
  return !!u && (!isStructure(u) || u.type === 'tower');
}
export function boostStats(u) {
  return u.type === 'tower' ? ['atk', 'def', 'hp'] : ['atk', 'def', 'hp', 'pen'];
}
// Preis, um alle Werte auf die höchste Stufe zu bringen (null, wenn schon alles voll)
export function boostAllCost(state, u) {
  const cost = {};
  let any = false;
  for (const k of boostStats(u)) {
    for (let lvl = u.boost?.[k] || 0; lvl < boostMax(state); lvl++) {
      any = true;
      for (const [r, v] of Object.entries(boostCost(u.type, lvl))) cost[r] = (cost[r] || 0) + v;
    }
  }
  return any ? cost : null;
}
// Bauart für einen Turm wählbar (ab Stufe 2, einmalig)
export function canTowerKind(state, u, kind) {
  return !!u && u.type === 'tower' && (u.level || 1) >= 2 && !u.kind && !!TOWER_KINDS[kind] && canAfford(state.players[u.owner].res, TOWER_KINDS[kind].cost);
}
// Fähigkeiten, die diese Einheit noch lernen kann
export function skillOptions(u) {
  if (!canBoost(u)) return [];
  return skillsFor(u.type).filter((k) => !hasSkill(u, k) && (!SKILLS[k].req || hasSkill(u, SKILLS[k].req)));
}
// Zauberer: vereisbare Gegner und sprengbare Berge im Heilradius
export function getFreezeTargets(state, u, fromIdx = u.idx) {
  if (!hasSkill(u, 'freeze') || !hasMana(state, u.owner, MANA.freeze)) return [];
  const geo = geoOf(state);
  return state.units.filter((t) => t.owner !== u.owner && canPetrify(t) && !t.stoneNow && geo.dist(fromIdx, t.idx) <= HEAL.range);
}
export function getBombTargets(state, u, fromIdx = u.idx) {
  if (!hasSkill(u, 'bomb') || !hasMana(state, u.owner, MANA.bomb)) return [];
  return geoOf(state).within(fromIdx, HEAL.range).filter((j) => state.terrain[j] === 'mountain' && state.cityAt[j] < 0);
}

// Alte Spielstände (bis 0.56) übernehmen: Fusionseinheiten und Verbände gibt es nicht mehr
const LEGACY_TYPES = { horsearcher: 'knight', shieldbreaker: 'warrior', firemage: 'mage', gorgon: 'basilisk', rocktroll: 'troll', stormdragon: 'dragon', ram: 'knight', chimera: 'warrior' };
export function migrateState(s) {
  if (!s || (s.v !== STATE_VERSION && s.v !== 5)) return null;
  if (s.v === 5) {
    for (const u of s.units) {
      if (u.mix) { u.type = u.mix.parents?.[0] || 'warrior'; delete u.mix; }
      if (!UNITS[u.type]) u.type = LEGACY_TYPES[u.type] || 'warrior';
      delete u.count;
    }
    for (const c of s.cities) c.buildings = (c.buildings || []).filter((b) => BUILDINGS[b]);
    for (const p of s.players) { p.tech = (p.tech || []).filter((t) => TECHS[t]); delete p.fusedTurn; }
    delete s.fusion;
    s.v = STATE_VERSION;
    for (const u of s.units) u.hp = Math.max(1, Math.min(u.hp, statsOf(s, u).hp));
  }
  // Höchstens CITY_MAX_LEVEL Stadtstufen; Dreifelderwirtschaft und Erzschmelze entfallen (0.73)
  for (const c of s.cities) c.level = Math.min(c.level, CITY_MAX_LEVEL);
  for (const u of s.units) { delete u.shaken; delete u.hitKey; delete u.hitBy; u.hp = Math.max(1, Math.min(u.hp, statsOf(s, u).hp)); }
  for (const p of s.players) p.tech = (p.tech || []).filter((t) => TECHS[t]);
  return s;
}

// Automatisches Turmfeuer am Zugende: lohnendstes Ziel (erst Siege, dann meister Schaden)
function towerVolley(state, pid) {
  const ev = [];
  for (const tw of state.units.filter((u) => u.owner === pid && u.type === 'tower')) {
    if (!state.units.includes(tw) || !canAttack(tw)) continue;
    const vis = state.fog ? visibility(state, pid) : null;
    let best = null;
    for (const t of getTargets(state, tw, tw.idx)) {
      if (vis && !vis[t.idx]) continue;
      const r = computeCombat(state, tw, t);
      const score = (r.kill ? 1000 : 0) + (Math.min(r.dmg, t.hp) / statsOf(state, t).hp) * (UNITS[t.type].value || 1);
      if (!best || score > best.score) best = { t, score };
    }
    if (!best) continue;
    const e = applyAction(state, { type: 'attack', unitId: tw.id, targetId: best.t.id });
    if (e) { for (const x of e) x.auto = true; ev.push(...e); }
    if (state.over) break;
  }
  return ev;
}

export function playerHasActions(state, pid) {
  const occ = buildOcc(state);
  return state.units.some((u) => u.owner === pid && !u.sentry && (canMove(u) || (canAttack(u) && (getTargets(state, u, u.idx, occ).length > 0 || getHealTargets(state, u).length > 0))));
}
