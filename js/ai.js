import { hexDistance, neighbors, tilesInRange } from './hex.js';
import { BUILDINGS, DISTRICTS, RESOURCES, SIDE_TECHS, TERRAINS, UNIT_TYPES, WONDERS } from './data.js';
import { advanceAlongPath, airRange, airStrike, applyPromotion, armyRange, armyRangedStrength, attachCost, attachTerritory, attachableTerritories, attackCity, autoBattle, availablePromotions, availableSideTechs, availableTechs, canAttachTerritory, canBuildDistrict, canFoundCity, canToggleEdict, cityAt, cityCap, cityCount, cityDistricts, decreeCost, dropNuke, edictActive, enactDecree, findPath, foundCity, hasTech, improvementOptions, isArmy, isAtWar, legionsCount, materialsNeed, maxLegions, meleeAttack, productionOptions, promoPointsLeft, rangedAttack, rangedAttackCity, sellGood, setResearch, setSideResearch, startDistrictConstruction, startImprovement, startRoadWork, techCost, tileAt, tileYields, toggleEdict, unitAt, validDistrictTiles, wonderBuiltAnywhere, workerRoadOptions } from './game.js';

// IA : recherche (+ études), expansion (sous limite de villes), quartiers
// (projets payés en prestige), armées de légions, batailles automatiques,
// aménagement, défense. Sert aussi à l'automatisation des unités du joueur.





export function takeAITurn(game, player) {
  // une IA étend ses provinces quand son rayonnement le permet
  if (Math.random() < 0.3) {
    for (const city of game.cities.filter((c) => c.owner === player.id)) {
      const opts = attachableTerritories(game, city)
        .filter((tr) => canAttachTerritory(game, city, tr.id));
      if (!opts.length) continue;
      opts.sort((a, b) => attachCost(game, city, a) - attachCost(game, city, b));
      attachTerritory(game, city, opts[0].id);
      break;
    }
  }

  // les armées vétéranes choisissent leurs promotions (selon la personnalité)
  for (const u of game.units.filter((u) => u.owner === player.id && isArmy(u))) {
    while (promoPointsLeft(u) > 0) {
      const picks = availablePromotions(u);
      if (!picks.length) break;
      const pref = player.personality === 'aggressive' ? 'strike' : 'legion';
      applyPromotion(game, u, picks.includes(pref) ? pref : picks[Math.floor(Math.random() * picks.length)]);
    }
  }
  // l'IA écoule son surplus, mais garde une réserve de matériel stratégique pour
  // ravitailler son armée (elle ne brade plus tout : elle a de quoi commercer)
  if (player.stock) {
    const reserve = materialsNeed(game, player.id) * 3;
    for (const id of Object.keys(RESOURCES)) {
      let sellable = player.stock[id] || 0;
      if (RESOURCES[id].cat === 'strategic') sellable = Math.max(0, sellable - reserve);
      if (sellable > 0) sellGood(game, player.id, id, sellable);
    }
  }
  // recherche : la technologie disponible la moins chère
  if (!player.research) {
    const options = availableTechs(player);
    if (options.length) {
      options.sort((a, b) => techCost(a) - techCost(b));
      setResearch(game, player, options[0]);
    }
  }
  // étude en parallèle si un bâtiment l'ouvre
  if (!player.sideResearch) {
    const sides = availableSideTechs(game, player);
    if (sides.length) {
      sides.sort((a, b) => SIDE_TECHS[a].cost - SIDE_TECHS[b].cost);
      setSideResearch(game, player, sides[0]);
    }
  }
  // décrets : une Charte quand la limite bloque, la Conscription en guerre
  if (cityCount(game, player.id) >= cityCap(game, player) &&
      player.gold > decreeCost(player, 'charter') + 200 && Math.random() < 0.3) {
    enactDecree(game, player, 'charter');
  }
  // édits : l'IA arme son gouvernement selon la situation
  if (Math.random() < 0.3) {
    const wish = player.atWar.length
      ? ['warEconomy', 'conscription', 'warBonds']
      : ((player.support ?? 55) < 45 ? ['grandGames', 'martialLaw'] : ['grandGames']);
    for (const id of wish) {
      if (edictActive(player, id)) continue;
      const st = canToggleEdict(game, player, id);
      if (st.ok && player.gold > (st.cost || 0) + 150) { toggleEdict(game, player, id); break; }
    }
  }

  for (const city of game.cities.filter((c) => c.owner === player.id)) {
    manageDistrictProjects(game, player, city);
    manageCityProduction(game, player, city);
    manageDistrictQueues(game, player, city);
  }
  for (const unit of game.units.filter((u) => u.owner === player.id)) {
    manageUnit(game, player, unit);
  }
}

// Automatisation des unités du joueur (éclaireurs, ouvriers en ⚙️ Auto)
export function runAutomation(game) {
  for (const unit of game.units.filter((u) => u.owner === 0 && u.auto)) {
    if (unit.working || unit.moves <= 0) continue;
    if (unit.type === 'worker') aiManageWorker(game, game.players[0], unit);
    else aiExplore(game, game.players[0], unit);
    unit.acted = true;
  }
}

export function bestUnitOf(player, category) {
  let best = null, bestPower = -1;
  for (const [id, def] of Object.entries(UNIT_TYPES)) {
    if (def.civilian || def.oneShot) continue;
    const cat = def.air ? 'air' : def.naval ? 'naval' : 'land';
    if (cat !== category) continue;
    if (!hasTech(player, def.tech)) continue;
    const power = def.strength + def.ranged;
    if (power > bestPower) { bestPower = power; best = id; }
  }
  return best;
}

// L'IA lance ses chantiers de quartiers en tant que projets (le camp d'abord,
// puis les quartiers civils selon la personnalité)
export function manageDistrictProjects(game, player, city) {
  const civilPref = player.personality === 'scholar' ? 'academy'
    : player.personality === 'commercial' ? 'tradePlace' : 'culturePlace';
  // la place commerciale est utile à tous (commerce, emprunts, fonds de développement)
  const priorities = ['camp', 'harbor', 'tradePlace', civilPref, 'airfield', 'nuclearSite'];
  for (const id of priorities) {
    if (id !== 'camp' && Math.random() > 0.3) continue;
    if (!canBuildDistrict(game, city, id)) continue;
    const tiles = validDistrictTiles(game, city, id);
    if (!tiles.length) continue;
    tiles.sort((a, b) => hexDistance(a.col, a.row, city.col, city.row) - hexDistance(b.col, b.row, city.col, city.row));
    if (startDistrictConstruction(game, city, tiles[0], id)) return; // un chantier à la fois
  }
}

export function manageCityProduction(game, player, city) {
  if (city.queue.length) return;
  // l'IA écoute ses villes : la doléance de bâtiment d'abord
  if (city.demand && city.demand.k === 'building') {
    const want = productionOptions(game, city).find((o) => o.kind === 'building' && o.id === city.demand.id);
    if (want) { city.queue.push(want); return; }
  }
  const myCities = game.cities.filter((c) => c.owner === player.id);
  const myMilitary = game.units.filter((u) => u.owner === player.id && !UNIT_TYPES[u.type].civilian);
  const myLegions = myMilitary.reduce((s, u) => s + legionsCount(u), 0);
  const mySettlers = game.units.filter((u) => u.owner === player.id && u.type === 'settler').length;
  const myWorkers = game.units.filter((u) => u.owner === player.id && u.type === 'worker').length;
  const hasCamp = cityDistricts(game, city).some((t) => t.district === 'camp');
  const capLeft = cityCount(game, player.id) + mySettlers < cityCap(game, player);

  let choice;
  if (myLegions < myCities.length + 1 && !hasCamp) {
    const id = bestUnitOf(player, 'land');
    choice = { kind: 'unit', id, cost: Math.round(UNIT_TYPES[id].cost * 2) };
  } else if (capLeft && myCities.length + mySettlers < 4 && game.turn < game.maxTurns * 0.6 && mySettlers === 0) {
    choice = { kind: 'unit', id: 'settler', cost: UNIT_TYPES.settler.cost };
  } else if (myWorkers < Math.ceil(myCities.length / 2) && game.turn > 12) {
    choice = { kind: 'unit', id: 'worker', cost: UNIT_TYPES.worker.cost };
  } else {
    const missing = Object.entries(BUILDINGS)
      .filter(([id, def]) => hasTech(player, def.tech) && !city.buildings.includes(id))
      .sort((a, b) => a[1].cost - b[1].cost);
    const wonder = city.capital && Math.random() < 0.25
      ? Object.entries(WONDERS).find(([id, def]) => hasTech(player, def.tech) && !wonderBuiltAnywhere(game, id))
      : null;
    if (wonder) choice = { kind: 'wonder', id: wonder[0] };
    else if (missing.length) choice = { kind: 'building', id: missing[0][0] };
    else {
      const id = bestUnitOf(player, 'land');
      choice = { kind: 'unit', id, cost: Math.round(UNIT_TYPES[id].cost * 2) };
    }
  }
  city.queue.push(choice);
}

// Remplir les files des quartiers militaires
export function manageDistrictQueues(game, player, city) {
  const myLegions = game.units
    .filter((u) => u.owner === player.id && !UNIT_TYPES[u.type].civilian)
    .reduce((s, u) => s + legionsCount(u), 0);
  const wanted = game.cities.filter((c) => c.owner === player.id).length * 2 + player.atWar.length * 3;
  for (const tile of cityDistricts(game, city)) {
    if (tile.districtQueue === undefined) { tile.districtQueue = []; tile.districtProd = 0; }
    if (tile.districtQueue.length) continue;
    const produces = DISTRICTS[tile.district].produces;
    if (produces === 'land' && myLegions < wanted) {
      const id = bestUnitOf(player, 'land');
      if (id) tile.districtQueue.push({ kind: 'unit', id });
    } else if (produces === 'naval' && Math.random() < 0.25) {
      const id = bestUnitOf(player, 'naval');
      if (id) tile.districtQueue.push({ kind: 'unit', id });
    } else if (produces === 'air' && Math.random() < 0.3) {
      const id = bestUnitOf(player, 'air');
      if (id) tile.districtQueue.push({ kind: 'unit', id });
    } else if (produces === 'nuke' && player.atWar.length && Math.random() < 0.1) {
      if (hasTech(player, 'rocketry')) tile.districtQueue.push({ kind: 'unit', id: 'nuke' });
    }
  }
}

export function manageUnit(game, player, unit) {
  const def = UNIT_TYPES[unit.type];
  if (unit.type === 'settler') return manageSettler(game, player, unit);
  if (unit.type === 'worker') return aiManageWorker(game, player, unit);
  if (def.civilian) return;
  if (def.oneShot) return manageNuke(game, player, unit);

  const enemies = game.units.filter((u) => isAtWar(game, player.id, u.owner));
  const enemyCities = game.cities.filter((c) => isAtWar(game, player.id, c.owner));

  // formations : offensif en campagne, défensif chez soi
  if (isArmy(unit)) {
    const tile = tileAt(game, unit.col, unit.row);
    if (enemies.length && tile && tile.owner !== player.id) unit.formation = 'assault';
    else if (unit.fortified || (tile && tile.owner === player.id)) unit.formation = 'guard';
    else unit.formation = 'march';
  }

  // fusionner les petites armées en temps de paix
  if (isArmy(unit) && !player.atWar.length && unit.legions.length < maxLegions(game, player.id)) {
    const partner = game.units.find((u) => u.id !== unit.id && u.owner === player.id &&
      isArmy(u) && u.legions.length + unit.legions.length <= maxLegions(game, player.id) &&
      hexDistance(u.col, u.row, unit.col, unit.row) <= 3);
    if (partner) {
      const path = findPath(game, unit, partner.col, partner.row, 10);
      if (path) { unit.path = path; advanceAlongPath(game, unit); return; }
    }
  }

  const range = armyRange(unit);
  if (armyRangedStrength(unit) > 0 && range > 0) {
    const target = enemies.find((e) => hexDistance(unit.col, unit.row, e.col, e.row) <= range);
    if (target && unit.moves > 0) return rangedAttack(game, unit, target);
    const cityTarget = enemyCities.find((c) => hexDistance(unit.col, unit.row, c.col, c.row) <= range);
    if (cityTarget && unit.moves > 0) return rangedAttackCity(game, unit, cityTarget);
  }
  // escadrilles IA : frapper la meilleure cible du rayon, rester à la base
  if (def.air) {
    if ((unit.sorties || 0) <= 0) return;
    const rng2 = airRange(unit);
    const t2 = enemies.find((e) => hexDistance(unit.col, unit.row, e.col, e.row) <= rng2);
    if (t2) return airStrike(game, unit, t2.col, t2.row);
    const c2 = enemyCities.find((c) => hexDistance(unit.col, unit.row, c.col, c.row) <= rng2);
    if (c2) {
      // avec une bombe en stock et un bombardier : frappe nucléaire (rare)
      if ((player.nukes || 0) > 0 && unit.legions && unit.legions.includes('bomber') && Math.random() < 0.25) {
        return dropNuke(game, unit, c2);
      }
      return airStrike(game, unit, c2.col, c2.row);
    }
    return;
  }
  const adj = enemies.find((e) => hexDistance(unit.col, unit.row, e.col, e.row) === 1);
  if (adj && unit.moves > 0 && !def.air) {
    // attaque contre le joueur : on diffère au plateau tactique (défense jouable)
    if (adj.owner === 0 && isArmy(unit) && isArmy(adj)) {
      unit.moves = 0;
      (game.pendingBattles || (game.pendingBattles = [])).push({ attackerId: unit.id, defenderId: adj.id });
      return;
    }
    if (isArmy(unit) && isArmy(adj)) return autoBattle(game, unit, adj);
    return meleeAttack(game, unit, adj);
  }
  const adjCity = enemyCities.find((c) => hexDistance(unit.col, unit.row, c.col, c.row) === 1);
  if (adjCity && unit.moves > 0 && !def.naval && !def.air) return attackCity(game, unit, adjCity);

  // en guerre : converger vers la menace ou la ville ennemie la plus proche
  if (enemies.length || enemyCities.length) {
    const targets = [
      ...enemies.map((e) => ({ col: e.col, row: e.row })),
      ...enemyCities.map((c) => ({ col: c.col, row: c.row })),
    ].sort((a, b) => hexDistance(unit.col, unit.row, a.col, a.row) - hexDistance(unit.col, unit.row, b.col, b.row));
    if (targets.length && hexDistance(unit.col, unit.row, targets[0].col, targets[0].row) <= 12) {
      const path = findPath(game, unit, targets[0].col, targets[0].row, 25);
      if (path) { unit.path = path; advanceAlongPath(game, unit); return; }
    }
  }

  // garnison ou exploration
  const myCities = game.cities.filter((c) => c.owner === player.id);
  const guarded = myCities.filter((c) =>
    game.units.some((u) => u.id !== unit.id && u.owner === player.id &&
      !UNIT_TYPES[u.type].civilian && hexDistance(u.col, u.row, c.col, c.row) <= 1));
  const unguarded = myCities.filter((c) => !guarded.includes(c));
  if (unguarded.length && !def.naval && !def.air) {
    unguarded.sort((a, b) => hexDistance(unit.col, unit.row, a.col, a.row) - hexDistance(unit.col, unit.row, b.col, b.row));
    const c = unguarded[0];
    if (hexDistance(unit.col, unit.row, c.col, c.row) <= 1) {
      unit.fortified = true;
      if (isArmy(unit)) unit.formation = 'guard';
      return;
    }
    const path = findPath(game, unit, c.col, c.row, 30);
    if (path) { unit.path = path; advanceAlongPath(game, unit); return; }
  }
  aiExplore(game, player, unit);
}

// Le missile file vers la plus grosse ville ennemie à portée
export function manageNuke(game, player, unit) {
  if (!player.atWar.length || unit.path) return;
  const targets = game.cities
    .filter((c) => isAtWar(game, player.id, c.owner))
    .sort((a, b) => b.pop - a.pop);
  if (targets.length) {
    const path = findPath(game, unit, targets[0].col, targets[0].row, 40);
    if (path) { unit.path = path; advanceAlongPath(game, unit); }
  }
}

export function manageSettler(game, player, unit) {
  if (cityCount(game, player.id) >= cityCap(game, player)) {
    const home = game.cities.find((c) => c.owner === player.id);
    if (home && hexDistance(unit.col, unit.row, home.col, home.row) > 1 && !unit.path) {
      const path = findPath(game, unit, home.col, home.row, 30);
      if (path) { unit.path = path; advanceAlongPath(game, unit); }
    }
    return;
  }
  if (canFoundCity(game, unit.col, unit.row, player.id) && isGoodCitySpot(game, unit.col, unit.row)) {
    foundCity(game, unit);
    return;
  }
  if (unit.path) return;
  let best = null, bestScore = -1;
  for (const [c, r] of tilesInRange(unit.col, unit.row, 8, game.map.width, game.map.height)) {
    if (!canFoundCity(game, c, r, player.id)) continue;
    const s = citySpotScore(game, c, r) - hexDistance(unit.col, unit.row, c, r) * 0.5;
    if (s > bestScore) { bestScore = s; best = [c, r]; }
  }
  if (best) {
    if (best[0] === unit.col && best[1] === unit.row) { foundCity(game, unit); return; }
    const path = findPath(game, unit, best[0], best[1], 40);
    if (path) { unit.path = path; advanceAlongPath(game, unit); return; }
  }
  aiExplore(game, player, unit);
}

// Ouvrier (IA et automatisation) : aménager, puis construire des routes.
export function aiManageWorker(game, player, unit) {
  if (unit.working || unit.path) return;
  const here = improvementOptions(game, unit);
  if (here.length) { startImprovement(game, unit, here[0]); return; }
  const roadsHere = workerRoadOptions(game, unit);
  const hereTile = tileAt(game, unit.col, unit.row);
  if (roadsHere.length && hereTile && hereTile.owner === player.id &&
      (hereTile.roadProgress || 0) > 2) {
    startRoadWork(game, unit, roadsHere[roadsHere.length - 1]);
    return;
  }
  let best = null, bestScore = -1;
  for (const tile of game.map.tiles) {
    if (tile.owner !== player.id || tile.improvement || tile.naturalWonder || tile.district || tile.districtBuild || tile.wonder) continue;
    if (cityAt(game, tile.col, tile.row) || TERRAINS[tile.terrain].water || tile.relief === 'mountain') continue;
    const fake = { ...unit, col: tile.col, row: tile.row };
    if (!improvementOptions(game, fake).length) continue;
    const y = tileYields(tile);
    const d = hexDistance(unit.col, unit.row, tile.col, tile.row);
    const s = y.food + y.prod + (tile.resource ? 2 : 0) - d * 0.7;
    if (s > bestScore) { bestScore = s; best = tile; }
  }
  if (best) {
    const path = findPath(game, unit, best.col, best.row, 25);
    if (path) { unit.path = path; advanceAlongPath(game, unit); return; }
  }
}

export function citySpotScore(game, col, row) {
  let s = 0;
  for (const [c, r] of tilesInRange(col, row, 2, game.map.width, game.map.height)) {
    const t = tileAt(game, c, r);
    if (!t) continue;
    const y = tileYields(t);
    s += y.food * 1.2 + y.prod + y.gold * 0.5 + (t.resource ? 1.5 : 0);
  }
  return s;
}

export function isGoodCitySpot(game, col, row) {
  return citySpotScore(game, col, row) > 18;
}

// Aller vers la case inexplorée la plus proche ; à défaut, errer.
export function aiExplore(game, player, unit) {
  if (unit.path) return;
  const { width, height } = game.map;
  const def = UNIT_TYPES[unit.type];
  let best = null, bestDist = Infinity;
  for (let i = 0; i < 200; i++) {
    const c = Math.floor(Math.random() * width);
    const r = Math.floor(Math.random() * height);
    if (player.explored[r * width + c]) continue;
    const t = tileAt(game, c, r);
    if (!t || t.relief === 'mountain' || t.naturalWonder) continue;
    if (!def.air && TERRAINS[t.terrain].water !== !!def.naval) continue;
    const d = hexDistance(unit.col, unit.row, c, r);
    if (d < bestDist) { bestDist = d; best = [c, r]; }
  }
  if (best) {
    const path = findPath(game, unit, best[0], best[1], 25);
    if (path) { unit.path = path; advanceAlongPath(game, unit); return; }
  }
  const options = neighbors(unit.col, unit.row).filter(([c, r]) => {
    const t = tileAt(game, c, r);
    if (!t || unitAt(game, c, r) || cityAt(game, c, r)) return false;
    if (def.air) return true;
    return t.relief !== 'mountain' && !t.naturalWonder && TERRAINS[t.terrain].water === !!def.naval;
  });
  if (options.length && unit.moves > 0) {
    const [c, r] = options[Math.floor(Math.random() * options.length)];
    const path = findPath(game, unit, c, r, 5);
    if (path) { unit.path = path; advanceAlongPath(game, unit); }
  }
}
