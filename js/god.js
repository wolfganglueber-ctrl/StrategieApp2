// Schutzgott „Lichtritter“ (Freies Spiel, Schalter): steht nicht auf der Karte und kämpft nicht, wirkt aber höchstens ein Wunder
// je Runde. Wunder kosten nichts, jedes hat seine eigene Abklingzeit. Computergegner haben ihn ab Stufe 4.
import { RES, UNITS } from './data.js';
import {
  godHooks, geoOf, statsOf, isStructure, canPetrify, visibility, computeTerritory, cityYield, castleOf, snapshotUnit,
} from './game.js';

export const GOD = { name: 'Lichtritter', aiLevel: 4, reach: 3, heal: 8, song: 20, bolt: 10 };
// cd: Runden, bis das Wunder nach dem Wirken wieder bereit ist; way: Segen (eigene), Fluch (Gegner), Schöpfung (Land und Wirtschaft)
export const WONDERS = {
  light: { name: 'Heiliges Licht', icon: '✨', way: 'Segen', cd: 4, desc: `Eine eigene Einheit und ihre Nachbarn bekommen ${GOD.heal} Leben zurück`, pick: 'Tippe eine markierte eigene Einheit an. Sie und ihre Nachbarn werden geheilt.' },
  song: { name: 'Kampfeslied', icon: '🎺', way: 'Segen', cd: 6, desc: `Eine eigene Einheit und ihre Nachbarn: +${GOD.song} % Angriff bis zum Ende deines Zuges`, pick: 'Tippe eine markierte eigene Einheit an. Sie und ihre Nachbarn greifen in diesem Zug stärker an.' },
  bolt: { name: 'Blitzschlag', icon: '⚡', way: 'Fluch', cd: 5, desc: `${GOD.bolt} Schaden an einer gegnerischen Einheit, Verteidigung zählt nicht`, pick: 'Tippe einen markierten Gegner an.' },
  stun: { name: 'Lähmung', icon: '⛓️', way: 'Fluch', cd: 8, desc: 'Ein Gegner setzt seinen nächsten Zug aus (nicht Trolle, Riesentrolle, Drachen)', pick: 'Tippe einen markierten Gegner an. Er setzt seinen nächsten Zug aus.' },
  harvest: { name: 'Reiche Ernte', icon: '🌾', way: 'Schöpfung', cd: 4, desc: 'Eine eigene Stadt liefert ihren Ertrag sofort noch einmal', pick: 'Tippe eine markierte eigene Stadt an.' },
  land: { name: 'Landwandel', icon: '⛰️', way: 'Schöpfung', cd: 5, desc: 'Ein Feld in deinem Stadtgebiet wird sofort Wiese, Wald oder Hügel', pick: 'Wähle das neue Gelände und tippe ein markiertes Feld in deinem Gebiet an.' },
};
export const WONDER_ORDER = ['light', 'song', 'bolt', 'stun', 'harvest', 'land'];
export const LAND_KINDS = ['plain', 'forest', 'hill'];

// Hat dieser Spieler einen Schutzgott?
export function hasGod(state, pid) {
  const p = state.players[pid];
  return !!state.god && !!p && (p.human || p.ai >= GOD.aiLevel);
}
// Runden, bis ein Wunder wieder bereit ist (nur seine eigene Abklingzeit)
export function godWait(state, pid, w) {
  return Math.max(0, (state.god?.ready[pid]?.[w] ?? 0) - state.turn);
}
// In dieser Runde schon ein Wunder gewirkt?
export function godUsed(state, pid) {
  return state.god?.last[pid] === state.turn;
}
// Runden, bis überhaupt wieder ein Wunder möglich ist (0 = jetzt)
export function godNext(state, pid) {
  return Math.max(godUsed(state, pid) ? 1 : 0, Math.min(...WONDER_ORDER.map((w) => godWait(state, pid, w))));
}

// Einheit samt eigenen Nachbarn, auf die ein Segen wirkt (keine Bauwerke)
export function blessed(state, pid, idx) {
  const geo = geoOf(state);
  return state.units.filter((u) => u.owner === pid && !isStructure(u) && geo.dist(u.idx, idx) <= 1);
}

// Mögliche Ziele eines Wunders als Feldnummern (to = neues Gelände beim Landwandel)
export function godTargets(state, pid, w, to = 'plain') {
  const geo = geoOf(state);
  const own = state.units.filter((u) => u.owner === pid && !isStructure(u));
  if (w === 'light') return own.filter((u) => blessed(state, pid, u.idx).some((x) => x.hp < statsOf(state, x).hp)).map((u) => u.idx);
  if (w === 'song') return own.filter((u) => blessed(state, pid, u.idx).some((x) => !x.attacked && UNITS[x.type].atk > 0)).map((u) => u.idx);
  if (w === 'bolt' || w === 'stun') {
    // nur sichtbare Gegner in der Nähe eigener Einheiten oder Städte
    const vis = state.fog ? visibility(state, pid) : null;
    const from = [...own.map((u) => u.idx), ...state.cities.filter((c) => c.owner === pid).map((c) => c.idx)];
    return state.units.filter((t) => t.owner !== pid && !isStructure(t) && (!vis || vis[t.idx]) && (w === 'bolt' || canPetrify(t) && !t.stoneNow)
      && from.some((i) => geo.dist(i, t.idx) <= GOD.reach)).map((t) => t.idx);
  }
  const territory = computeTerritory(state);
  if (w === 'harvest') return state.cities.filter((c, ci) => c.owner === pid && RES.some((k) => cityYield(state, ci, territory)[k] > 0)).map((c) => c.idx);
  if (w === 'land') {
    const out = [];
    territory.forEach((ci, i) => {
      if (ci < 0 || state.cities[ci].owner !== pid || state.cityAt[i] >= 0 || castleOf(state, i) || state.terrain[i] === to) return;
      if (state.grapes?.includes(i) || state.pits?.includes(i) || state.plants?.some((p) => p.idx === i)) return;
      out.push(i);
    });
    return out;
  }
  return [];
}

// Aktion { type: 'god', wonder, idx, to? }
godHooks.action = (state, a) => {
  const pid = state.current, W = WONDERS[a.wonder], to = a.to || 'plain';
  if (!W || !hasGod(state, pid) || godUsed(state, pid) || godWait(state, pid, a.wonder) > 0) return null;
  if (a.wonder === 'land' && !LAND_KINDS.includes(to)) return null;
  if (!godTargets(state, pid, a.wonder, to).includes(a.idx)) return null;
  const e = { k: 'god', wonder: a.wonder, idx: a.idx, pid };
  const ev = [e];
  const t = state.units.find((u) => u.idx === a.idx);
  if (a.wonder === 'light') {
    for (const u of blessed(state, pid, a.idx)) {
      const h = Math.min(statsOf(state, u).hp - u.hp, GOD.heal);
      if (h > 0) { u.hp += h; ev.push({ k: 'heal', id: u.id, idx: u.idx, amount: h }); }
    }
  } else if (a.wonder === 'song') {
    e.tiles = blessed(state, pid, a.idx).map((u) => { u.song = true; return u.idx; });
  } else if (a.wonder === 'bolt') {
    Object.assign(e, { id: t.id, dmg: GOD.bolt, to: t.owner, killed: t.hp <= GOD.bolt, snap: snapshotUnit(t) });
    t.hp -= GOD.bolt;
    if (e.killed) {
      state.units = state.units.filter((x) => x !== t);
      state.stats.kills[pid]++;
      state.stats.losses[t.owner]++;
    }
  } else if (a.wonder === 'stun') {
    t.stone = 1;
    Object.assign(e, { id: t.id, to: t.owner });
  } else if (a.wonder === 'harvest') {
    e.got = cityYield(state, state.cityAt[a.idx]);
    for (const k of RES) state.players[pid].res[k] = (state.players[pid].res[k] || 0) + e.got[k];
  } else {
    state.terrain[a.idx] = to;
    e.terrain = to;
  }
  state.god.last[pid] = state.turn;
  (state.god.ready[pid] ||= {})[a.wonder] = state.turn + W.cd;
  return ev;
};
// Zugende: das Kampfeslied verklingt
godHooks.endTurn = (state, pid) => {
  for (const u of state.units) if (u.owner === pid) delete u.song;
};
