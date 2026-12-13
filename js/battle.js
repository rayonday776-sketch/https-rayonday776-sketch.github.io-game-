import { hexDistance, neighbors } from './hex.js';
import { FORMATIONS, TERRAINS, UNIT_TYPES, XP_STRENGTH_BONUS } from './data.js';
import { MAX_HP, cityAt, declareWar, isArmy, isLandMilitary, isNavalMilitary, tileAt } from './game.js';

// Bataille tactique façon Humankind (version condensée).
// Quand deux armées s'engagent, on rassemble les forces autour du choc
// (zone automatique) et on rejoue le combat sur un petit PLATEAU hexagonal
// dédié : chaque légion devient un pion qui bouge et frappe seul, sur
// 5 manches. Le résultat est ensuite reporté sur la vraie carte.




export const BOARD_W = 8;
export const BOARD_H = 6;
export const BATTLE_ROUNDS = 5;

// ---------- Rassemblement de la zone ----------

// Rassemble les combattants autour du choc entre `attacker` et `target`
// (unité ou ville). Renvoie l'état de bataille, ou null si rien à faire.
export function createBattle(game, attacker, target) {
  const aOwner = attacker.owner;
  const bOwner = target.owner;
  declareWar(game, aOwner, bOwner);

  const mid = [Math.round((attacker.col + target.col) / 2), Math.round((attacker.row + target.row) / 2)];

  // bataille NAVALE si l'attaquant est une flotte : seuls les navires participent
  const naval = isNavalMilitary(UNIT_TYPES[attacker.type]);
  const fits = (u) => naval ? isNavalMilitary(UNIT_TYPES[u.type]) : isLandMilitary(UNIT_TYPES[u.type]);
  const near = (u) => hexDistance(u.col, u.row, mid[0], mid[1]) <= 2;
  const sideA = game.units.filter((u) => u.owner === aOwner && fits(u) && (u === attacker || near(u)));
  const sideB = game.units.filter((u) => u.owner === bOwner && fits(u) && near(u));
  if (!sideB.includes(target) && isArmy(target) && fits(target)) sideB.push(target);

  const targetCity = cityAt(game, target.col, target.row) && target.owner !== undefined
    ? null : null;
  const city = game.cities.find((c) => c.owner === bOwner && hexDistance(c.col, c.row, mid[0], mid[1]) <= 1) || null;

  // échantillon de terrain de la zone (pour rejouer sur le plateau)
  const zone = [];
  for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) {
    const tl = tileAt(game, mid[0] + dc, mid[1] + dr);
    if (tl && TERRAINS[tl.terrain].water === naval) zone.push(tl);
  }
  // pions : une légion = un pion
  const pawns = [];
  let pid = 1;
  const explode = (army, side) => {
    const legs = isArmy(army) ? army.legions : [army.type];
    legs.forEach((type) => {
      pawns.push({
        id: pid++, side, type, ref: army,
        hp: army.hp, xp: army.xp || 0,
        col: -1, row: -1, acted: false,
      });
    });
  };
  for (const u of sideA) explode(u, 0);
  for (const u of sideB) explode(u, 1);
  if (city) {
    pawns.push({ id: pid++, side: 1, type: 'city', ref: city, isCity: true, hp: Math.round(city.hp / 2), xp: 0, col: -1, row: -1, acted: false });
  }

  // le plateau s'agrandit quand la bataille est nombreuse (place à la manœuvre)
  const [bw, bh] = boardSizeFor(pawns.length);
  const board = buildBoard(zone, naval, bw, bh);

  placePawns(pawns, board);

  // météo rare : elle colore le champ de bataille et pèse sur le combat
  const weather = rollWeather(board, naval);

  const humanSide = aOwner === 0 ? 0 : (bOwner === 0 ? 1 : -1);
  return {
    board, pawns, round: 1, aOwner, bOwner, city, weather,
    sideA, sideB, humanSide, formation: [attacker.formation || 'guard', 'guard'],
    log: [], over: false, selected: null,
  };
}

// dimensions du plateau selon le nombre de pions engagés
export function boardSizeFor(n) {
  if (n <= 8) return [BOARD_W, BOARD_H];
  if (n <= 16) return [11, 7];
  if (n <= 26) return [13, 8];
  return [15, 9];
}

// météo : ~20% pluie/tempête/neige (pas de neige en mer, tempête possible)
export const WEATHER = {
  rain:  { key: 'weather.rain',  icon: '🌧️', ranged: 0.75, move: 0 },
  storm: { key: 'weather.storm', icon: '⛈️', ranged: 0.6,  move: -1, atk: 0.9 },
  snow:  { key: 'weather.snow',  icon: '❄️', ranged: 0.85, move: -1 },
};
export function rollWeather(board, naval) {
  if (Math.random() > 0.2) return null;
  const pool = naval ? ['rain', 'storm'] : ['rain', 'storm', 'snow'];
  const w = pool[Math.floor(Math.random() * pool.length)];
  board.weather = w;
  return w;
}

export function buildBoard(zone, naval = false, w = BOARD_W, h = BOARD_H) {
  const tiles = [];
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    const src = zone.length ? zone[(r * w + c) % zone.length] : null;
    tiles.push({
      col: c, row: r,
      terrain: src ? src.terrain : (naval ? 'coast' : 'plains'),
      relief: src ? src.relief : 'flat',
      feature: src ? src.feature : 'none',
    });
  }
  return { w, h, tiles };
}

export function boardTile(board, col, row) {
  if (col < 0 || col >= board.w || row < 0 || row >= board.h) return null;
  return board.tiles[row * board.w + col];
}

export function pawnAt(pawns, col, row) {
  return pawns.find((p) => p.hp > 0 && p.col === col && p.row === row) || null;
}

// côté 0 en bas, côté 1 en haut ; ville au centre haut
export function placePawns(pawns, board) {
  const rowsA = [board.h - 1, board.h - 2];
  const rowsB = [0, 1];
  let ai = 0, bi = 0;
  // colonnes réparties du centre vers les bords, sur toute la largeur du plateau
  const mid = Math.floor(board.w / 2);
  const cols = [];
  for (let off = 0; cols.length < board.w; off++) {
    if (mid + off < board.w) cols.push(mid + off);
    if (off > 0 && mid - off >= 0) cols.push(mid - off);
  }
  for (const p of pawns) {
    if (p.isCity) { p.col = mid; p.row = 0; continue; }
    if (p.side === 0) { p.col = cols[ai % cols.length]; p.row = rowsA[Math.floor(ai / cols.length) % 2]; ai++; }
    else { p.col = cols[bi % cols.length]; p.row = rowsB[Math.floor(bi / cols.length) % 2]; bi++; }
  }
  // évite les superpositions
  for (const p of pawns) {
    while (pawns.some((q) => q !== p && q.col === p.col && q.row === p.row)) {
      p.col = (p.col + 1) % board.w;
    }
  }
}

// ---------- Combat sur le plateau ----------

export function boardStrength(battle, pawn, mode) {
  const def = UNIT_TYPES[pawn.type];
  if (pawn.isCity) return 26 + pawn.hp / 4;
  let base = mode === 'ranged' ? def.ranged : def.strength;
  if (base <= 0) base = def.strength;
  const form = FORMATIONS[battle.formation[pawn.side]] || FORMATIONS.bloc;
  let mult = mode === 'defense' ? form.def : form.atk;
  const tile = boardTile(battle.board, pawn.col, pawn.row);
  if (mode === 'defense' && tile) {
    if (tile.relief === 'hills') mult *= 1.2;
    if (tile.feature === 'forest') mult *= 1.15;
  }
  // la météo pèse sur le combat : la pluie noie les tirs, la tempête tout
  const w = battle.weather ? WEATHER[battle.weather] : null;
  if (w) {
    if (mode === 'ranged' && w.ranged) mult *= w.ranged;
    if (mode === 'attack' && w.atk) mult *= w.atk;
  }
  mult *= 1 + xpLevelOf(pawn) * XP_STRENGTH_BONUS;
  return base * mult * (pawn.hp / MAX_HP / 2 + 0.5);
}

export function xpLevelOf(pawn) {
  return Math.min(3, Math.floor((pawn.xp || 0) / 30));
}

export function boardDamage(strA, strD) {
  if (strA <= 0) return 0;
  return Math.round(26 * Math.exp(0.03 * (strA - strD)) * (0.8 + Math.random() * 0.4));
}

// un pion attaque une cible (mêlée si adjacent, tir si à portée)
export function pawnAttack(battle, atk, def) {
  const d = hexDistance(atk.col, atk.row, def.col, def.row);
  const aDef = UNIT_TYPES[atk.type];
  const ranged = aDef.ranged > 0 && d > 1 && d <= aDef.range;
  const strA = boardStrength(battle, atk, ranged ? 'ranged' : 'attack');
  const strD = boardStrength(battle, def, 'defense');
  def.hp -= boardDamage(strA, strD);
  if (!ranged && !def.isCity && def.hp > 0) {
    // riposte au corps à corps
    atk.hp -= boardDamage(boardStrength(battle, def, 'attack'), boardStrength(battle, atk, 'defense'));
  }
  atk.xp = (atk.xp || 0) + 8;
  atk.acted = true;
  if (def.hp <= 0) {
    atk.xp += 15;
    if (!def.isCity && !ranged) { const [c, r] = [def.col, def.row]; def.col = -1; def.row = -1; atk.col = c; atk.row = r; }
    else { def.col = -1; def.row = -1; }
    battle.log.push(`💥 ${battle.humanSide === atk.side ? '' : '↯ '}${labelOf(def)} tombe`);
  }
  if (atk.hp <= 0) { atk.col = -1; atk.row = -1; }
}

export function labelOf(pawn) {
  return pawn.isCity ? '🏙️' : UNIT_TYPES[pawn.type].icon;
}

// déplacement d'un pion (petit plateau : distance directe, cases libres)
export function pawnCanReach(battle, pawn, col, row) {
  const tile = boardTile(battle.board, col, row);
  if (!tile || tile.relief === 'mountain') return false;
  if (pawnAt(battle.pawns, col, row)) return false;
  const w = battle.weather ? WEATHER[battle.weather] : null;
  const mv = Math.max(1, UNIT_TYPES[pawn.type].move + (w ? (w.move || 0) : 0));
  return hexDistance(pawn.col, pawn.row, col, row) <= mv;
}

export function pawnMove(battle, pawn, col, row) {
  pawn.col = col; pawn.row = row; pawn.acted = true;
}

// cibles attaquables par un pion
export function pawnTargets(battle, pawn) {
  const def = UNIT_TYPES[pawn.type];
  const range = Math.max(1, def.ranged > 0 ? def.range : 1);
  return battle.pawns.filter((p) => p.hp > 0 && p.side !== pawn.side &&
    hexDistance(pawn.col, pawn.row, p.col, p.row) <= range);
}

export function alive(battle, side) {
  return battle.pawns.filter((p) => p.hp > 0 && p.side === side && !p.isCity);
}

// ---------- IA du plateau ----------

export function runBattleAI(battle, side) {
  for (const pawn of battle.pawns.filter((p) => p.hp > 0 && p.side === side && !p.isCity && !p.acted)) {
    const targets = pawnTargets(battle, pawn);
    if (targets.length) {
      targets.sort((a, b) => a.hp - b.hp);
      pawnAttack(battle, pawn, targets[0]);
      continue;
    }
    // avancer vers l'ennemi le plus proche
    const enemies = battle.pawns.filter((p) => p.hp > 0 && p.side !== pawn.side);
    if (!enemies.length) continue;
    enemies.sort((a, b) => hexDistance(pawn.col, pawn.row, a.col, a.row) - hexDistance(pawn.col, pawn.row, b.col, b.row));
    const tgt = enemies[0];
    let best = null, bestD = hexDistance(pawn.col, pawn.row, tgt.col, tgt.row);
    for (const [c, r] of neighbors(pawn.col, pawn.row)) {
      if (!pawnCanReach(battle, pawn, c, r)) continue;
      const dd = hexDistance(c, r, tgt.col, tgt.row);
      if (dd < bestD) { bestD = dd; best = [c, r]; }
    }
    if (best) pawnMove(battle, pawn, best[0], best[1]);
    pawn.acted = true;
  }
}

// fin de manche : reset des actions, test de fin
export function endBattleRound(battle) {
  for (const p of battle.pawns) p.acted = false;
  battle.round++;
  const aAlive = alive(battle, 0).length;
  const bAlive = alive(battle, 1).length;
  if (aAlive === 0 || bAlive === 0 || battle.round > BATTLE_ROUNDS) battle.over = true;
}

// ---------- Report du résultat sur la vraie carte ----------

export function applyBattleResult(game, battle) {
  const refs = new Set(battle.pawns.map((p) => p.ref));
  for (const ref of refs) {
    if (!ref || ref.pop !== undefined) continue; // ville traitée à part
    const survivors = battle.pawns.filter((p) => p.ref === ref && p.hp > 0 && !p.isCity);
    if (!survivors.length) {
      game.units = game.units.filter((u) => u !== ref);
      continue;
    }
    ref.legions = survivors.map((p) => p.type);
    ref.hp = Math.max(5, Math.round(survivors.reduce((s, p) => s + p.hp, 0) / survivors.length));
    ref.xp = Math.max(ref.xp || 0, ...survivors.map((p) => p.xp || 0));
    ref.type = ref.legions.slice().sort((a, b) =>
      (UNIT_TYPES[b].strength + UNIT_TYPES[b].ranged) - (UNIT_TYPES[a].strength + UNIT_TYPES[a].ranged))[0];
  }
  // ville
  const cityPawn = battle.pawns.find((p) => p.isCity);
  if (cityPawn) {
    const city = cityPawn.ref;
    if (cityPawn.hp <= 0) city.hp = 1; // à l'agonie : prenable au tour suivant
    else city.hp = Math.min(city.hp, cityPawn.hp * 2);
  }
  // le vainqueur au sol occupe le terrain : on rapproche les armées survivantes
  return { winner: alive(battle, 0).length > 0 && alive(battle, 1).length === 0 ? battle.aOwner
    : alive(battle, 1).length > 0 && alive(battle, 0).length === 0 ? battle.bOwner : null };
}
