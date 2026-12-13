import { hexCorners, hexToPixel, pixelToHex } from './hex.js';
import { BARRICADE_COST, BARRICADE_HP, BUILDINGS, CASUS_BELLI, DECREES, DISTRICTS, DOCTRINES, EDICTS, ERAS, ERA_PICKS, FACTIONS, FIGURES, FIGURE_LIFE, FIGURE_SLOTS, FORMATIONS, GOVERNMENTS, IMPROVEMENTS, LAWS, PLACE_ACTIONS, PROMOTIONS, RESOURCES, SIDE_TECHS, TECHS, UNIT_TYPES, WONDERS } from './data.js';
import { t } from './i18n.js';
import { EXPLOIT_COST, GRIEVANCE_TYPES, LADDER_MAX, LOBBY_BOOST, LOBBY_COST, MAX_HP, PACT_KINDS, adminCap, airRange, airSorties, armyCap, armyMaxLegions, armyMove, armyRangedStrength, armyStrength, assemblyThreshold, assemblyVoteLaw, attachCost, attachableTerritories, availableGovernments, availableLaws, availablePromotions, availableSideTechs, availableTechs, buyCost, buyPrice, canAdoptDoctrine, canAffordDistrict, canAttachTerritory, canBorrow, canBuildDistrict, canBuildLaunchSite, canDeclareFormalWar, canToggleEdict, casusBelliAvailable, cityCap, cityCivil, cityCount, cityMilitaryFactor, cityYields, civOf, cultureGain, decreeCost, diploStatus, districtCost, districtCurrency, districtMaturity, districtOptions, doctrineCost, doctrineSlots, edictActive, edictSlots, exploitableTiles, figuresOf, foodNeededToGrow, fundCost, fundReturn, fundTargets, govChangeCost, grievancesOf, hasArchives, hasDecree, hasDoctrine, haveMet, ideologicalProximity, inTruce, isArmy, isAssemblyRegime, isAtWar, isUnstable, jointResearchTargets, keystoneFaction, ladderCooldown, landArmyCount, lawCooldownLeft, legionsCount, materialsStatus, pactEffectLabel, pactInvitable, pillarsOf, placeActionState, placeActionsFor, playerArmies, prestigeGain, productionOptions, promoPointsLeft, relationOf, researchPactCost, researchPactUpkeep, score, sellPrice, techCost, techUnlocks, territoriesOfCity, tradeCapacity, tradeFlow, tradeIncome, tradeLadder, tradeNetworkGold, tradePartnersOf, tradeRoutesOf, upkeepOf, warSupport, xpLevel } from './game.js';
import { BATTLE_ROUNDS, WEATHER, pawnTargets } from './battle.js';
import { PLOTS, scheduledAudience } from './diplomacy.js';
import { drawPopDensity, drawTradeMap, tradeMapHit, tradeView } from './render.js';

// Interface : barre du haut, panneaux unité/ville/quartier, arbre
// technologique (+ études), diplomatie (lettres et audiences), batailles,
// empire (projets au prestige, décrets, guerres), files d'attente,
// notifications, fin de partie.











export const $ = (id) => document.getElementById(id);
// identité d'un empire telle que le joueur la connaît : masquée avant la rencontre
export function metName(game, p) { return (p.id === 0 || haveMet(game, 0, p.id)) ? t(civOf(p).key) : t('ui.unknownState'); }
export function metColor(game, p) { return (p.id === 0 || haveMet(game, 0, p.id)) ? civOf(p).color : '#5a6472'; }
// réactions des factions à une décision : "⚔️+8 👥−6"
export function facLabel(fac) {
  return Object.entries(fac || {})
    .map(([f, d]) => `${FACTIONS[f].icon}${d > 0 ? '+' : '−'}${Math.abs(d)}`).join(' ');
}
export const BOARD_SIZE = 27;
export const BOARD_OX = 40;
export const BOARD_OY = 34;
export const QUEUE_MAX = 5;

// nom d'une armée : baptême du joueur > caserne d'origine > garde de la ville proche
export function armyDisplayName(game, unit, fallback) {
  if (unit.name) return unit.name;
  if (unit.home) return t('ui.armyOf', { city: unit.home });
  const mine = game.cities.filter((c) => c.owner === unit.owner);
  if (mine.length) {
    const near = mine.sort((a, b) =>
      (Math.abs(a.col - unit.col) + Math.abs(a.row - unit.row)) -
      (Math.abs(b.col - unit.col) + Math.abs(b.row - unit.row)))[0];
    return t('ui.guardOf', { city: near.name });
  }
  return fallback;
}

// une donnée vitale : grosse valeur, variation discrète, infobulle
function setVital(id, value, delta, tip) {
  const box = $(id);
  if (value !== null) box.querySelector('.vVal').textContent = String(value);
  const d = box.querySelector('.vDelta');
  d.textContent = `${delta >= 0 ? '+' : ''}${delta}`;
  d.classList.toggle('neg', delta < 0);
  box.title = tip;
}

// la barre change de hauteur selon l'écran : tout ce qui vient dessous
// se place par rapport à elle plutôt qu'à une valeur devinée
export function measureTopBar() {
  const h = $('topBar').offsetHeight;
  if (h) document.documentElement.style.setProperty('--barH', h + 'px');
}

export function updateTopBar(game) {
  const player = game.players[0];
  let income = 0, sciPerTurn = 0;
  for (const c of game.cities.filter((c) => c.owner === 0)) {
    const y = cityYields(game, c);
    income += y.gold;
    sciPerTurn += y.sci;
  }
  $('topTurn').textContent = t('ui.turnOf', { t: game.turn, max: game.maxTurns });
  $('topEra').textContent = t('era.' + ERAS[player.era]);

  const net = Math.round(income + tradeNetworkGold(game, 0) - upkeepOf(game, 0));
  setVital('vGold', Math.floor(player.gold), net, `${t('ui.upkeep')} : -${upkeepOf(game, 0)}`);
  setVital('vSci', null, Math.round(sciPerTurn), t('ui.sciPerTurn'));
  setVital('vCul', Math.floor(player.culture || 0), Math.round(cultureGain(game, player)), '');
  if (player.research) {
    const cost = techCost(player.research);
    $('vSci').querySelector('.vVal').textContent =
      `${Math.floor(player.researchProgress)}/${cost}`;
  } else {
    $('vSci').querySelector('.vVal').textContent = '—';
  }

  const unstable = isUnstable(game, player);
  $('vCul').classList.toggle('unstable', unstable);
  if (unstable) $('vCul').title = t('ui.instability');

  $('topCities').textContent = `🏙️ ${cityCount(game, 0)}/${cityCap(game, player)}`;
  $('topPrestige').textContent = `✦ ${Math.floor(player.prestige)} (+${prestigeGain(game, player).toFixed(1)})`;
  $('topScore').textContent = `⭐ ${score(game, player)}${unstable ? ' ⚠️' : ''}`;
  measureTopBar();

  const btn = $('btnResearch');
  if (player.research) {
    const cost = techCost(player.research);
    const mainShare = player.sideResearch ? sciPerTurn * 0.75 : sciPerTurn;
    const remaining = Math.max(1, Math.ceil((cost - player.researchProgress) / Math.max(1, mainShare)));
    let label = `🔬 ${t('tech.' + player.research)} · ${t('ui.prodIn', { n: remaining })}`;
    if (player.sideResearch) label += ` · ${SIDE_TECHS[player.sideResearch].icon}`;
    btn.textContent = label;
    btn.classList.remove('attention');
  } else if (availableTechs(player).length) {
    btn.textContent = `🔬 ${t('ui.chooseResearch')}`;
    btn.classList.add('attention');
  } else {
    btn.textContent = `🔬 —`;
    btn.classList.remove('attention');
  }
}

export function showUnitPanel(game, unit, actions, callbacks = {}) {
  const panel = $('unitPanel');
  if (!unit) { panel.classList.add('hidden'); return; }
  panel.classList.remove('hidden');
  const def = UNIT_TYPES[unit.type];
  const army = isArmy(unit);
  $('unitIcon').textContent = def.icon;
  $('unitName').textContent = army
    ? armyDisplayName(game, unit, t(def.key)) + (unit.legions.length > 1 ? ` ×${unit.legions.length}` : '')
    : t(def.key);
  let stats = def.air
    ? `${t('ui.hp')} ${unit.hp}/${MAX_HP} · ✈️ ${t('ui.sorties')} ${unit.sorties ?? 0}/${airSorties(unit)} · ${t('ui.range')} ${airRange(unit)}`
    : `${t('ui.hp')} ${unit.hp}/${MAX_HP} · ${t('ui.moves')} ${unit.moves}/${armyMove(game, unit)}`;
  const str = armyStrength(unit);
  const rng = armyRangedStrength(unit);
  if (str) stats += ` · ${t('ui.strength')} ${str}`;
  if (rng) stats += ` · ${t('ui.rangedStrength')} ${rng}`;
  const level = xpLevel(unit);
  if (!def.civilian) stats += ` · ${t('xp.' + level)}${'★'.repeat(level)}`;
  if (unit.working && unit.working.improvement) {
    stats += ` · ${t('ui.working', { imp: t(IMPROVEMENTS[unit.working.improvement].key), n: unit.working.turnsLeft })}`;
  }
  if (unit.working && unit.working.district) {
    stats += ` · ${t('ui.underConstruction', { dist: t(DISTRICTS[unit.working.district].key), n: unit.working.turnsLeft })}`;
  }
  if (unit.working && unit.working.road) {
    stats += ` · 🛤️ ${unit.working.turnsLeft}`;
  }
  $('unitStats').textContent = stats;

  const armyBox = $('unitArmy');
  armyBox.innerHTML = '';
  if (army) {
    const max = armyMaxLegions(game, unit);
    const head = document.createElement('div');
    head.className = 'legionRow';
    head.textContent = `${t('ui.legionsMax', { n: unit.legions.length, max })} :`;
    if (callbacks.onRename) {
      const rn = document.createElement('button');
      rn.className = 'closeBtn'; rn.textContent = t('ui.rename'); rn.title = t('ui.rename');
      rn.style.marginLeft = '6px';
      rn.onclick = () => callbacks.onRename(unit);
      head.appendChild(rn);
    }
    armyBox.appendChild(head);

    // légions cliquables : sélectionner précisément une unité de l'armée
    for (let i = 0; i < unit.legions.length; i++) {
      const lt = unit.legions[i];
      const ld = UNIT_TYPES[lt];
      const row = document.createElement('div');
      row.className = 'legionEdit' + (unit.selLegion === i ? ' active' : '');
      row.innerHTML = `<span>${ld.icon} ${t(ld.key)}</span>` +
        `<span class="legStat">⚔️${ld.strength}${ld.ranged ? ' 🏹' + ld.ranged : ''} 👣${ld.move}</span>`;
      row.onclick = () => {
        unit.selLegion = unit.selLegion === i ? null : i;
        if (callbacks.onRefresh) callbacks.onRefresh();
      };
      if (unit.legions.length > 1 && callbacks.onRemoveLegion) {
        const x = document.createElement('button');
        x.className = 'closeBtn'; x.textContent = '✕'; x.title = t('ui.removeLegion');
        x.onclick = (e) => { e.stopPropagation(); callbacks.onRemoveLegion(unit, i); };
        row.appendChild(x);
      }
      armyBox.appendChild(row);
    }
    // fiche de la légion sélectionnée
    if (unit.selLegion != null && unit.legions[unit.selLegion]) {
      const ld = UNIT_TYPES[unit.legions[unit.selLegion]];
      const info = document.createElement('div');
      info.className = 'decreeDesc';
      info.textContent = `${ld.icon} ${t(ld.key)} — ⚔️ ${ld.strength}` +
        (ld.ranged ? ` · 🏹 ${ld.ranged} (${t('ui.range')} ${ld.range})` : '') +
        ` · 👣 ${ld.move} · 👁 ${ld.sight}`;
      armyBox.appendChild(info);
    }

    // 3 postures avec effet affiché
    const formRow = document.createElement('div');
    formRow.className = 'formRow';
    for (const [id, f] of Object.entries(FORMATIONS)) {
      const b = document.createElement('button');
      b.className = 'formBtn' + (unit.formation === id ? ' active' : '');
      b.textContent = `${f.icon} ${t(f.key)}`;
      b.title = t(f.key + '.desc');
      b.onclick = () => { unit.formation = id; if (callbacks.onRefresh) callbacks.onRefresh(); };
      formRow.appendChild(b);
    }
    armyBox.appendChild(formRow);

    // promotions : un choix tactique par niveau ★
    const pts = promoPointsLeft(unit);
    const picks = availablePromotions(unit);
    if (pts > 0 && picks.length && callbacks.onPromote) {
      const ph = document.createElement('div');
      ph.className = 'sectionLabel';
      ph.textContent = `🏅 ${t('ui.promoAvailable', { n: pts })} — ${t('ui.promoArmyWide')}`;
      armyBox.appendChild(ph);
      const pr = document.createElement('div');
      pr.className = 'formRow';
      for (const id of picks) {
        const b = document.createElement('button');
        b.className = 'formBtn';
        b.textContent = `${PROMOTIONS[id].icon} ${t(PROMOTIONS[id].key)}`;
        b.title = t(PROMOTIONS[id].key + '.desc');
        b.onclick = () => callbacks.onPromote(unit, id);
        pr.appendChild(b);
      }
      armyBox.appendChild(pr);
    } else if ((unit.promos || []).length) {
      const done = document.createElement('div');
      done.className = 'decreeDesc';
      done.textContent = '🏅 ' + unit.promos.map((id) => PROMOTIONS[id].icon + ' ' + t(PROMOTIONS[id].key)).join(' · ');
      armyBox.appendChild(done);
    }
  }

  const box = $('unitActions');
  box.innerHTML = '';
  for (const a of actions) {
    const btn = document.createElement('button');
    btn.textContent = a.label;
    btn.disabled = !!a.disabled;
    btn.onclick = a.onClick;
    box.appendChild(btn);
  }
}

// file d'attente affichée avec retrait possible
export function renderQueue(container, queue, nameOf, onRemove) {
  container.innerHTML = '';
  if (!queue.length) return;
  const head = document.createElement('div');
  head.className = 'queueHead';
  head.textContent = t('ui.queue');
  container.appendChild(head);
  queue.forEach((item, i) => {
    const row = document.createElement('div');
    row.className = 'queueRow' + (i === 0 ? ' current' : '');
    row.innerHTML = `<span>${i + 1}. ${nameOf(item)}</span>`;
    const x = document.createElement('button');
    x.className = 'closeBtn';
    x.textContent = '✕';
    x.onclick = () => onRemove(i);
    row.appendChild(x);
    container.appendChild(row);
  });
}

// texte d'une doléance de ville
export function demandText(game, d) {
  if (d.k === 'building') { const b = BUILDINGS[d.id]; return t('ui.demandBuilding', { b: `${b.icon} ${t(b.key)}` }); }
  if (d.k === 'peace') return t('ui.demandPeace');
  return t('ui.demandFestival');
}

export function showCityPanel(game, city, callbacks) {
  const panel = $('cityPanel');
  if (!city) { panel.classList.add('hidden'); return; }
  panel.classList.remove('hidden');
  const player = game.players[city.owner];
  const y = cityYields(game, city);
  $('cityName').textContent = `${city.capital ? '★ ' : ''}${city.name}`;
  $('cityPop').textContent = `${t('ui.population')} : ${city.pop}`;

  const surplus = y.food - city.pop * 2;
  const needed = foodNeededToGrow(city.pop);
  let growth;
  if (surplus > 0) growth = t('ui.growthIn', { n: Math.max(1, Math.ceil((needed - city.foodStore) / surplus)) });
  else if (surplus < 0) growth = t('ui.starving');
  else growth = '—';
  $('cityYields').textContent = `🍞 +${Math.round(surplus)} · ⚙️ ${y.prod} · 🪙 ${y.gold} · 🔬 ${y.sci}  (${growth})`;
  // doléance : ce que la ville réclame, et le temps qu'il reste pour l'entendre
  const dEl = $('cityDemand');
  if (city.demand && city.owner === 0) {
    dEl.classList.remove('hidden');
    dEl.innerHTML = `🗣️ ${demandText(game, city.demand)} <span class="demandLeft">⏳ ${Math.max(0, city.demand.until - game.turn)}t</span>`;
  } else dEl.classList.add('hidden');

  // production en cours + file
  const current = $('cityCurrentProd');
  if (city.queue.length) {
    const item = city.queue[0];
    const def = item.kind === 'unit' ? UNIT_TYPES[item.id] : item.kind === 'wonder' ? WONDERS[item.id] : BUILDINGS[item.id];
    const cost = item.cost ?? def.cost;
    const remaining = Math.max(1, Math.ceil((cost - city.prodStore) / Math.max(1, y.prod)));
    current.textContent = `${def.icon} ${t(def.key)} — ${t('ui.prodIn', { n: remaining })}`;
  } else {
    current.textContent = t('ui.chooseProduction');
  }
  renderQueue($('cityQueue'), city.queue, (item) => {
    const def = item.kind === 'unit' ? UNIT_TYPES[item.id] : item.kind === 'wonder' ? WONDERS[item.id] : BUILDINGS[item.id];
    return `${def.icon} ${t(def.key)}`;
  }, (i) => callbacks.onRemoveFromQueue(i));

  const list = $('cityProdList');
  list.innerHTML = '';
  // bascule auto-production : la ville se gère seule quand la file est vide
  if (city.owner === 0 && callbacks.onToggleAuto) {
    const autoBtn = document.createElement('button');
    autoBtn.className = 'autoBtn' + (city.autoBuild ? ' active' : '');
    autoBtn.textContent = (city.autoBuild ? '⚙️ ' : '○ ') + t('ui.autoBuild');
    autoBtn.title = t('ui.autoBuildDesc');
    autoBtn.onclick = () => callbacks.onToggleAuto(city);
    list.appendChild(autoBtn);
  }
  for (const opt of productionOptions(game, city)) {
    const def = opt.kind === 'unit' ? UNIT_TYPES[opt.id] : opt.kind === 'wonder' ? WONDERS[opt.id] : BUILDINGS[opt.id];
    const turns = Math.max(1, Math.ceil(opt.cost / Math.max(1, y.prod)));
    const row = document.createElement('div');
    row.className = 'prodRow' + (opt.kind === 'wonder' ? ' wonder' : '');
    const btn = document.createElement('button');
    btn.className = 'prodOption';
    btn.innerHTML = `<span>${def.icon} ${t(def.key)}</span><span class="turns">${t('ui.prodIn', { n: turns })}</span>`;
    btn.disabled = city.queue.length >= QUEUE_MAX;
    btn.onclick = () => callbacks.onChooseProduction(opt);
    row.appendChild(btn);
    if (opt.kind !== 'wonder') {
      const cost = buyCost(opt.cost);
      const buy = document.createElement('button');
      buy.className = 'buyBtn';
      buy.textContent = `${cost}🪙`;
      buy.title = t('ui.buy', { n: cost });
      buy.disabled = player.gold < cost;
      buy.onclick = () => callbacks.onBuyProduction(opt);
      row.appendChild(buy);
    }
    list.appendChild(row);
  }

  const built = [
    ...city.wonders.map((w) => `${WONDERS[w].icon} ${t(WONDERS[w].key)}`),
    ...city.buildings.map((b) => `${BUILDINGS[b].icon} ${t(BUILDINGS[b].key)}`),
  ].join(' · ');
  $('cityBuildings').textContent = built ? `${t('ui.buildings')} : ${built}` : '';

  // exploitations : les ressources de CETTE ville, case par case (survol = surbrillance)
  // provinces : ce que la cité administre, et ce qu'elle peut s'annexer
  const prBox = $('cityProvinces');
  if (prBox) {
    prBox.innerHTML = '';
    if (city.owner === 0) {
      const held = territoriesOfCity(game, city).length;
      const cap = adminCap(game, city);
      const head = document.createElement('div');
      head.className = 'sectionLabel';
      head.textContent = `🗺️ ${t('ui.provinces')} ${held}/${cap}`;
      prBox.appendChild(head);
      const free = attachableTerritories(game, city);
      if (!free.length) {
        const n = document.createElement('div');
        n.className = 'decreeDesc';
        n.textContent = t('ui.provNone');
        prBox.appendChild(n);
      } else if (held >= cap) {
        const n = document.createElement('div');
        n.className = 'decreeDesc';
        n.textContent = t('ui.provFull');
        prBox.appendChild(n);
      } else {
        const row = document.createElement('div');
        row.className = 'projectCities';
        for (const tr of free.slice(0, 6)) {
          const cost = attachCost(game, city, tr);
          const b = document.createElement('button');
          b.textContent = `🗺️ ${tr.tiles.length} 🔸 — ${cost}✦`;
          b.title = t('ui.provAttachHint');
          b.disabled = !canAttachTerritory(game, city, tr.id);
          b.onclick = () => callbacks.onAttach(city, tr.id);
          row.appendChild(b);
        }
        prBox.appendChild(row);
      }
    }
  }

  const exBox = $('cityExploit');
  exBox.innerHTML = '';
  if (city.owner === 0 && callbacks.onExploit) {
    const tiles = exploitableTiles(game, 0).filter((tl) => tl.cityId === city.id);
    if (tiles.length) {
      const head = document.createElement('div');
      head.className = 'sectionLabel';
      head.textContent = `⛏️ ${t('ui.exploitations')} — ${EXPLOIT_COST}✦`;
      exBox.appendChild(head);
      const row = document.createElement('div');
      row.className = 'projectCities';
      tiles.forEach((tl, i) => {
        const res = RESOURCES[tl.resource];
        const b = document.createElement('button');
        b.textContent = `${res.icon} ${t(res.key)} ${tiles.filter((o) => o.resource === tl.resource).length > 1 ? '#' + (tiles.slice(0, i + 1).filter((o) => o.resource === tl.resource).length) : ''}`;
        b.disabled = game.players[0].prestige < EXPLOIT_COST;
        b.onmouseenter = () => callbacks.onHintTile(tl);
        b.onmouseleave = () => callbacks.onHintTile(null);
        b.onclick = () => callbacks.onExploit(tl);
        row.appendChild(b);
      });
      exBox.appendChild(row);
    }
  }

  $('cityClose').onclick = callbacks.onClose;
}

// ---------- Panneau d'un quartier militaire ----------

export function showDistrictPanel(game, tile, callbacks) {
  const panel = $('districtPanel');
  if (!tile || !tile.district) { panel.classList.add('hidden'); return; }
  panel.classList.remove('hidden');
  const city = game.cities.find((c) => c.id === tile.cityId);
  const dist = DISTRICTS[tile.district];
  const lvl = tile.districtLevel || 1;
  const levelName = dist.levels ? t(dist.levels[lvl - 1]) : t(dist.key);
  $('districtName').textContent = `${dist.icon} ${t('ui.districtOf', { dist: levelName, city: city ? city.name : '?' })}`;

  // quartier civil : effets, maturation naturelle, actions de place
  if (dist.civil) {
    $('districtCurrentProd').textContent = t('dist.' + tile.district + '.desc', { n: lvl });
    $('districtQueueBox').innerHTML = '';
    const list0 = $('districtProdList');
    list0.innerHTML = '';
    // maturation naturelle : la place mûrit d'elle-même, sans prestige
    if (dist.levels) {
      const m = districtMaturity(game, tile);
      const box = document.createElement('div');
      box.className = 'matBox';
      if (m.done) {
        box.innerHTML = `<div class="matTop">✨ ${t(dist.levels[lvl - 1])} · ${t('ui.matMax')}</div>`;
      } else {
        const eraTxt = m.eraOk ? t('ui.matNatural') : t('ui.matEra', { era: t('era.' + ERAS[m.eraNeed]) });
        box.innerHTML = `<div class="matTop">⬆️ ${t('ui.matToward', { next: t(dist.levels[lvl]) })}</div>` +
          `<div class="matBar"><span class="matFill" style="width:${Math.round(m.ratio * 100)}%"></span></div>` +
          `<div class="matHint">${m.xp} / ${m.need} · ${eraTxt}</div>`;
      }
      list0.appendChild(box);
    }
    // actions de place (prestige) : événements culturels / opérations financières
    if (tile.owner === 0 && city) {
      const acts = placeActionsFor(game, city).filter((id) => PLACE_ACTIONS[id].place === tile.district);
      if (acts.length) {
        const head = document.createElement('div');
        head.className = 'placeHead';
        head.textContent = t('ui.placeActions');
        list0.appendChild(head);
      }
      for (const id of acts) {
        const def = PLACE_ACTIONS[id];
        const st = placeActionState(game, 0, id);
        const b = document.createElement('button');
        b.className = 'prodOption placeAct';
        const sub = st.cdLeft > 0 ? t('ui.placeCd', { n: st.cdLeft })
          : (!st.pactOk ? t('ui.placeNoPact') : `${def.cost}✦`);
        b.innerHTML = `<span>${def.icon} ${t(def.key)}</span><span class="turns">${sub}</span>`;
        b.title = t(def.key + '.desc');
        b.disabled = !st.ok;
        b.onclick = id === 'devFund'
          ? () => callbacks.onOpenFund(city)
          : () => callbacks.onPlaceAction(id, city.id);
        list0.appendChild(b);
      }
    }
    $('districtClose').onclick = callbacks.onClose;
    return;
  }
  const y = city ? cityYields(game, city) : { prod: 1 };

  const current = $('districtCurrentProd');
  if (tile.districtQueue && tile.districtQueue.length) {
    const item = tile.districtQueue[0];
    const def = UNIT_TYPES[item.id];
    const remaining = Math.max(1, Math.ceil((def.cost - (tile.districtProd || 0)) / Math.max(1, y.prod)));
    current.textContent = `${def.icon} ${t(def.key)} — ${t('ui.prodIn', { n: remaining })}`;
  } else {
    current.textContent = t('ui.chooseProduction');
  }
  renderQueue($('districtQueueBox'), tile.districtQueue || [],
    (item) => `${UNIT_TYPES[item.id].icon} ${t(UNIT_TYPES[item.id].key)}`,
    (i) => callbacks.onRemoveFromQueue(i));

  const list = $('districtProdList');
  list.innerHTML = '';
  if (city) {
    for (const opt of districtOptions(game, city, tile.district)) {
      const def = UNIT_TYPES[opt.id];
      const turns = Math.max(1, Math.ceil(opt.cost / Math.max(1, y.prod)));
      const btn = document.createElement('button');
      btn.className = 'prodOption';
      btn.innerHTML = `<span>${def.icon} ${t(def.key)}</span><span class="turns">${t('ui.prodIn', { n: turns })}</span>`;
      btn.disabled = (tile.districtQueue || []).length >= QUEUE_MAX;
      btn.onclick = () => callbacks.onChooseProduction(opt);
      list.appendChild(btn);
    }
  }
  // aile de lancement : extension nucléaire du camp (3 portées)
  if (tile.district === 'camp' && tile.owner === 0) {
    const lvl = tile.launchSite || 0;
    const lb = document.createElement('button');
    lb.className = 'prodOption';
    if (lvl >= 3) {
      lb.innerHTML = `<span>🚀 ${t('ui.launchSiteMax')}</span>`;
      lb.disabled = true;
    } else {
      lb.innerHTML = `<span>🚀 ${lvl ? t('ui.launchSiteUp', { n: lvl + 1 }) : t('ui.launchSiteBuild')}</span>` +
        `<span class="turns">60✦ · ${t('ui.range')} ${[6, 12, 20][lvl]}</span>`;
      lb.disabled = !canBuildLaunchSite(game, tile, 0);
      lb.title = t('ui.launchSiteDesc');
      lb.onclick = () => callbacks.onLaunchSite(tile);
    }
    list.appendChild(lb);
    if (lvl > 0 && (game.players[0].nukes || 0) > 0) {
      const fire = document.createElement('button');
      fire.className = 'prodOption';
      fire.innerHTML = `<span>☢️ ${t('ui.launchNuke', { n: game.players[0].nukes })}</span>` +
        `<span class="turns">${t('ui.range')} ${[6, 12, 20][lvl - 1]}</span>`;
      fire.onclick = () => callbacks.onLaunchNuke(tile);
      list.appendChild(fire);
    }
  }

  // barricades : transformer le camp en place forte (une seule fois)
  if (tile.district === 'camp' && tile.owner === 0) {
    const b = document.createElement('button');
    b.className = 'prodOption';
    if (tile.barricade) {
      b.innerHTML = `<span>🧱 ${t('ui.barricaded')}</span>`;
      b.disabled = true;
    } else {
      b.innerHTML = `<span>🧱 ${t('ui.buildBarricade')}</span><span class="turns">${BARRICADE_COST}✦</span>`;
      b.disabled = game.players[0].prestige < BARRICADE_COST;
      b.title = t('ui.barricadeDesc', { n: BARRICADE_HP });
      b.onclick = () => callbacks.onBarricade(tile);
    }
    list.appendChild(b);
  }
  $('districtClose').onclick = callbacks.onClose;
}

// ---------- Arbre technologique + études ----------

export function showTechPanel(game, onPick, onPickSide) {
  const overlay = $('techPanel');
  overlay.classList.remove('hidden');
  $('techTitle').textContent = t('ui.techTree');
  const player = game.players[0];
  const available = availableTechs(player);
  const box = $('techList');
  box.innerHTML = '';

  ERAS.forEach((eraId, eraIndex) => {
    const techs = Object.entries(TECHS).filter(([, def]) => def.era === eraIndex);
    if (!techs.length) return;
    const col = document.createElement('div');
    col.className = 'techEra';
    const h = document.createElement('h3');
    h.textContent = t('era.' + eraId);
    col.appendChild(h);
    const sideAvail = availableSideTechs(game, player);
    for (const [id, def] of techs) {
      const card = document.createElement('div');
      const done = player.researched.includes(id);
      const avail = available.includes(id);
      const current = player.research === id;
      card.className = 'techCard ' + (done ? 'done' : current ? 'current' : avail ? 'avail' : 'locked');
      const unlocks = techUnlocks(id).map((u) => u.icon).join(' ');
      const reqNames = def.req.map((r) => t('tech.' + r)).join(', ');
      card.innerHTML =
        `<div class="techName">${t('tech.' + id)}</div>` +
        `<div class="techMeta">🔬 ${techCost(id)}${unlocks ? ` · ${t('ui.unlocks')} : ${unlocks}` : ''}</div>` +
        (reqNames && !done && !avail ? `<div class="techReq">🔒 ${reqNames}</div>` : '');
      if (avail && !current) card.onclick = () => onPick(id);
      col.appendChild(card);

      // mini-chemins : les études qui pendent sous leur techno-mère
      const children = Object.entries(SIDE_TECHS).filter(([, sd]) => sd.main === id);
      for (const [sid, sd] of children) {
        const sDone = player.sideResearched.includes(sid);
        const sAvail = sideAvail.includes(sid);
        const sCur = player.sideResearch === sid;
        const node = document.createElement('div');
        node.className = 'sideNode ' + (sDone ? 'done' : sCur ? 'current' : sAvail ? 'avail' : 'locked');
        const gate = sd.building ? t(BUILDINGS[sd.building].key) : t(DISTRICTS[sd.district].key);
        node.innerHTML =
          `<span class="sideLink">└</span>` +
          `<span class="sideBody"><span class="techName">${sd.icon} ${t(sd.key)}</span>` +
          `<span class="techMeta">🔬 ${sd.cost} · ${t(sd.key + '.desc')}</span>` +
          (!sDone && !sAvail ? `<span class="techReq">🔒 ${gate}</span>` : '') + `</span>`;
        if (sAvail && !sCur) node.onclick = () => onPickSide(sid);
        col.appendChild(node);
      }
    }
    box.appendChild(col);
  });

  // rappel : une étude en cours absorbe un quart de la science
  const sideBox = $('sideTechList');
  sideBox.innerHTML = `<div class="decreeDesc">${t('ui.sideHint')}</div>`;

  $('techClose').textContent = t('ui.close');
}

export function hideTechPanel() {
  $('techPanel').classList.add('hidden');
}

// ---------- Diplomatie : liste des civilisations ----------

export const OPINION_COLORS = ['#b03a48', '#c97a3f', '#97a3b3', '#5fb8c9', '#3f9c63'];

export function opinionColor(op) {
  if (op <= -50) return OPINION_COLORS[0];
  if (op <= -15) return OPINION_COLORS[1];
  if (op < 15) return OPINION_COLORS[2];
  if (op < 50) return OPINION_COLORS[3];
  return OPINION_COLORS[4];
}

// Écran diplomatie⇄économie unifié (façon Humankind) :
// liste des nations à gauche, détail à 4 onglets à droite.
// state = { selected, tab }
export function showDiplomacyPanel(game, state, cb) {
  const overlay = $('diploPanel');
  overlay.classList.remove('hidden');
  $('diploTitle').textContent = '🕊️ ' + t('ui.diplomacy');
  const box = $('diploList');
  box.innerHTML = '';
  const layout = document.createElement('div');
  layout.className = 'diploLayout';

  // colonne de gauche : les nations
  const nations = document.createElement('div');
  nations.className = 'diploNations';
  let metCount = 0;
  for (const p of game.players) {
    if (p.id === 0 || !p.alive) continue;
    if (!haveMet(game, 0, p.id)) continue; // on ne traite qu'avec les États rencontrés
    metCount++;
    const civ = civOf(p);
    const rel = relationOf(game, 0, p.id);
    const status = diploStatus(game, 0, p.id);
    const b = document.createElement('button');
    b.className = 'nationBtn' + (state.selected === p.id ? ' active' : '');
    b.innerHTML = `<span class="nFlag" style="background:${civ.color}"></span>` +
      `<span class="nName">${t(civ.key)}</span>` +
      `<span class="nStatus ${status}">${t('status.' + status)}</span>` +
      `<span class="nOp" style="color:${opinionColor(rel.opinion)}">${Math.round(rel.opinion)}</span>`;
    b.onclick = () => cb.onSelect(p.id);
    nations.appendChild(b);
  }
  if (metCount === 0) {
    const hint = document.createElement('div');
    hint.className = 'diploNoMet';
    hint.textContent = t('ui.noMetYet');
    nations.appendChild(hint);
  }
  // le monde : pactes multilatéraux
  const wb = document.createElement('button');
  wb.className = 'nationBtn world' + (state.selected === 'world' ? ' active' : '');
  wb.innerHTML = `<span class="nFlag" style="background:#d9b13b"></span>` +
    `<span class="nName">🌍 ${t('ui.worldPacts')}</span>` +
    `<span class="nStatus">${(game.pacts || []).length} ${t('ui.pactsCount')}</span>`;
  wb.onclick = () => cb.onSelect('world');
  nations.appendChild(wb);
  layout.appendChild(nations);

  // colonne de droite : détail
  const detail = document.createElement('div');
  detail.className = 'diploDetail';
  if (state.selected == null) {
    detail.innerHTML = `<div class="decreeDesc">${t('ui.pickNation')}</div>`;
  } else if (state.selected === 'world') {
    renderPactsView(game, state, cb, detail);
  } else {
    renderNationDetail(game, state, cb, detail);
  }
  layout.appendChild(detail);
  box.appendChild(layout);

  $('diploClose').textContent = t('ui.close');
  $('diploClose').onclick = cb.onClose;
}

// pactes multilatéraux : les voir, en fonder, les quitter
export function renderPactsView(game, state, cb, detail) {
  const head = document.createElement('div');
  head.className = 'diploDetailHead';
  head.innerHTML = `<h3>🌍 ${t('ui.worldPacts')}</h3>` +
    `<div class="stats">${t('ui.pactsIntro')}</div>`;
  detail.appendChild(head);

  // pactes existants
  for (const pact of (game.pacts || [])) {
    const def = PACT_KINDS[pact.kind];
    const row = document.createElement('div');
    row.className = 'pactRow' + (pact.members.includes(0) ? ' mine' : '');
    const names = pact.members.map((m) => {
      const civ = civOf(game.players[m]);
      return `<span style="color:${civ.color}">${t(civ.key)}</span>`;
    }).join(' · ');
    let extra = '';
    if (pact.kind === 'research' && pact.tech) {
      const pct = pact.goal ? Math.min(100, Math.round(pact.progress / pact.goal * 100)) : 0;
      extra = `<div class="decreeDesc">🔬 ${t('tech.' + pact.tech)} — ${t('ui.pactResearchProg', { n: pct })}` +
        (pact.stalled > 0 ? ` ⚠️ ${t('ui.pactStalled')}` : '') + '</div>' +
        `<div class="pactProg"><div class="pactProgFill" style="width:${pct}%"></div></div>`;
    } else if (pact.kind === 'sanction' && pact.target != null) {
      extra = `<div class="decreeDesc">⛔ ${t('ui.pactSanctionOn', { civ: t(civOf(game.players[pact.target]).key) })}</div>`;
    }
    const effect = pactEffectLabel(pact);
    const info = document.createElement('div');
    info.innerHTML = `<strong>${def.icon} ${pact.name || t(def.key)}</strong>` +
      (effect ? ` <span class="pactEffect">${effect}</span>` : '') +
      `<div class="decreeDesc">${t(def.key + '.desc')}</div>` + extra +
      `<div class="pactMembers">${names}</div>`;
    row.appendChild(info);
    if (pact.members.includes(0)) {
      const acts = document.createElement('div');
      acts.className = 'pactActs';
      // convier de nouveaux membres pour étendre la coalition
      const invitable = pactInvitable(game, pact, 0);
      if (invitable.length) {
        const sel = document.createElement('select');
        sel.innerHTML = `<option value="">＋ ${t('ui.pactInvite')}</option>` +
          invitable.map((p) => `<option value="${p.id}">${t(civOf(p).key)} (${Math.round((relationOf(game, 0, p.id) || {}).opinion || 0)})</option>`).join('');
        sel.onchange = () => { if (sel.value !== '') cb.onInvitePact(pact, parseInt(sel.value, 10)); };
        acts.appendChild(sel);
      }
      const lv = document.createElement('button');
      lv.textContent = t('ui.leavePact');
      lv.onclick = () => cb.onLeavePact(pact);
      acts.appendChild(lv);
      row.appendChild(acts);
    }
    detail.appendChild(row);
  }
  if (!(game.pacts || []).length) {
    const d = document.createElement('div'); d.className = 'decreeDesc';
    d.textContent = t('ui.noPacts'); detail.appendChild(d);
  }

  // fonder un pacte : type + invités cochés
  const found = document.createElement('div');
  found.className = 'pactFound';
  found.innerHTML = `<div class="sectionLabel">${t('ui.foundPact')}</div>`;
  const kindRow = document.createElement('div');
  kindRow.className = 'formRow';
  state.pactKind = state.pactKind || 'ecoZone';
  for (const [id, def] of Object.entries(PACT_KINDS)) {
    const b = document.createElement('button');
    b.className = 'formBtn' + (state.pactKind === id ? ' active' : '');
    b.textContent = `${def.icon} ${t(def.key)}`;
    b.title = t(def.key + '.desc');
    b.onclick = () => { state.pactKind = id; cb.onSelect('world'); };
    kindRow.appendChild(b);
  }
  found.appendChild(kindRow);
  const inviteRow = document.createElement('div');
  inviteRow.className = 'projectCities';
  state.pactInvites = state.pactInvites || [];
  for (const p of game.players.filter((p2) => p2.id !== 0 && p2.alive && haveMet(game, 0, p2.id))) {
    if (isAtWar(game, 0, p.id)) continue;
    const civ = civOf(p);
    const rel = relationOf(game, 0, p.id);
    const b = document.createElement('button');
    const on = state.pactInvites.includes(p.id);
    b.className = on ? 'formBtn active' : 'formBtn';
    b.innerHTML = `<span class="nFlag" style="background:${civ.color};display:inline-block"></span> ${t(civ.key)} (${Math.round(rel ? rel.opinion : 0)})`;
    b.onclick = () => {
      state.pactInvites = on ? state.pactInvites.filter((x) => x !== p.id) : [...state.pactInvites, p.id];
      cb.onSelect('world');
    };
    inviteRow.appendChild(b);
  }
  found.appendChild(inviteRow);

  // cible : techno commune (recherche) ou nation visée (sanction)
  state.pactTarget = state.pactTarget || null;
  const kdef = PACT_KINDS[state.pactKind];
  if (kdef.needsTarget === 'tech') {
    const members = [0, ...state.pactInvites];
    const targets = jointResearchTargets(game, members);
    const tl = document.createElement('div'); tl.className = 'sectionLabel';
    tl.textContent = t('ui.pactPickTech');
    found.appendChild(tl);
    const hint = document.createElement('div'); hint.className = 'decreeDesc';
    hint.textContent = t('ui.pactResearchRule');
    found.appendChild(hint);
    const tr = document.createElement('div'); tr.className = 'projectCities';
    if (!targets.length) { const d = document.createElement('div'); d.className = 'decreeDesc'; d.textContent = t('ui.pactNoTech'); tr.appendChild(d); }
    for (const tech of targets.slice(0, 10)) {
      const b = document.createElement('button');
      b.className = 'formBtn' + (state.pactTarget === tech ? ' active' : '');
      // coût évolutif : engagement + entretien selon le coût science de la techno
      b.innerHTML = `${t('tech.' + tech)} <span class="govCost">${researchPactCost(tech)}🪙 +${researchPactUpkeep(tech)}/t</span>`;
      b.onclick = () => { state.pactTarget = tech; cb.onSelect('world'); };
      tr.appendChild(b);
    }
    found.appendChild(tr);
  } else if (kdef.needsTarget === 'player') {
    const tl = document.createElement('div'); tl.className = 'sectionLabel';
    tl.textContent = t('ui.pactPickTarget');
    found.appendChild(tl);
    const tr = document.createElement('div'); tr.className = 'projectCities';
    for (const p of game.players.filter((p2) => p2.id !== 0 && p2.alive && !state.pactInvites.includes(p2.id))) {
      const civ = civOf(p);
      const b = document.createElement('button');
      b.className = 'formBtn danger' + (state.pactTarget === p.id ? ' active' : '');
      b.innerHTML = `<span class="nFlag" style="background:${civ.color};display:inline-block"></span> ${t(civ.key)}`;
      b.onclick = () => { state.pactTarget = p.id; cb.onSelect('world'); };
      tr.appendChild(b);
    }
    found.appendChild(tr);
  }

  const go = document.createElement('button');
  go.className = 'big';
  go.textContent = kdef.icon + ' ' + t('ui.foundPactGo');
  const needTarget = kdef.needsTarget && state.pactTarget == null;
  go.disabled = !state.pactInvites.length || needTarget;
  go.onclick = () => cb.onFoundPact(state.pactKind, state.pactInvites, state.pactTarget);
  found.appendChild(go);
  detail.appendChild(found);
}

export function wsBar(pct, cls) {
  return `<div class="wsBar"><div class="wsFill ${cls}" style="width:${Math.max(0, Math.min(100, pct))}%"></div></div>`;
}

export function renderNationDetail(game, state, cb, detail) {
  const id = state.selected;
  const p = game.players[id];
  const civ = civOf(p);
  const rel = relationOf(game, 0, id);
  const status = diploStatus(game, 0, id);

  // en-tête : soutien à la guerre des deux camps + proximité idéologique
  const myWS = warSupport(game, 0, id), theirWS = warSupport(game, id, 0);
  const prox = ideologicalProximity(game, 0, id);
  const head = document.createElement('div');
  head.className = 'diploDetailHead';
  head.innerHTML =
    `<h3 style="color:${civ.color}">${t(civ.key)} — ${civ.leader}</h3>` +
    `<div class="stats">${t('ui.personality.' + p.personality)} · ${t(GOVERNMENTS[p.government].key)} · ` +
    `${t('ui.proximity')} : ${t('prox.' + prox)}</div>` +
    `<div class="wsRow"><span>${t('ui.yourWarSupport')}</span>${wsBar(myWS, 'mine')}<b>${myWS}</b></div>` +
    `<div class="wsRow"><span>${t('ui.theirWarSupport')}</span>${wsBar(theirWS, 'theirs')}<b>${theirWS}</b></div>`;
  detail.appendChild(head);

  // onglets
  const tabs = document.createElement('div');
  tabs.className = 'diploTabs';
  for (const tk of ['relations', 'trade', 'treaties', 'crisis']) {
    const b = document.createElement('button');
    b.className = 'diploTab' + (state.tab === tk ? ' active' : '');
    b.textContent = t('tab.' + tk);
    b.onclick = () => cb.onTab(tk);
    tabs.appendChild(b);
  }
  detail.appendChild(tabs);

  const body = document.createElement('div');
  body.className = 'diploTabBody';
  if (state.tab === 'relations') tabRelations(game, id, cb, body);
  else if (state.tab === 'trade') tabTrade(game, id, cb, body);
  else if (state.tab === 'treaties') tabTreaties(game, id, cb, body);
  else tabCrisis(game, id, cb, body);
  detail.appendChild(body);
}

export function tabRelations(game, id, cb, body) {
  // audience
  const pending = scheduledAudience(game, id);
  const top = document.createElement('div');
  top.className = 'diploActions';
  if (pending) {
    const b = document.createElement('button'); b.disabled = true;
    b.textContent = `📅 ${t('ui.turn')} ${pending.turn}`; top.appendChild(b);
  } else if (!isAtWar(game, 0, id)) {
    const b = document.createElement('button');
    b.textContent = t('ui.sendLetter'); b.onclick = () => cb.onRequestAudience(id); top.appendChild(b);
  }
  for (const [plotId, plot] of Object.entries(PLOTS)) {
    const b = document.createElement('button');
    b.textContent = `🗡️ ${t('plot.' + plotId)}`;
    b.disabled = game.players[0].gold < plot.cost; b.title = t(`plot.${plotId}.desc`);
    b.onclick = () => cb.onPlot(id, plotId); top.appendChild(b);
  }
  body.appendChild(top);

  // griefs que JE détiens contre eux
  const mine = grievancesOf(game, 0, id);
  const gh = document.createElement('div'); gh.className = 'sectionLabel'; gh.textContent = t('ui.myGrievances');
  body.appendChild(gh);
  if (!mine.length) { const d = document.createElement('div'); d.className = 'decreeDesc'; d.textContent = t('ui.noGrievance'); body.appendChild(d); }
  for (const g of mine) {
    const row = document.createElement('div'); row.className = 'grievRow';
    row.innerHTML = `<span>⚑ ${t(GRIEVANCE_TYPES[g.type].key)} <span class="decreeDesc">(${game.turn - g.turn}/10)</span></span>`;
    const dem = document.createElement('button'); dem.textContent = t('ui.pressDemand');
    dem.disabled = g.demanded; dem.onclick = () => cb.onDemand(g);
    const ren = document.createElement('button'); ren.textContent = t('ui.renounce');
    ren.onclick = () => cb.onRenounce(g);
    row.append(dem, ren); body.appendChild(row);
  }
  // griefs qu'ILS détiennent contre moi (info)
  const theirs = grievancesOf(game, id, 0);
  if (theirs.length) {
    const th = document.createElement('div'); th.className = 'sectionLabel'; th.textContent = t('ui.theirGrievances');
    body.appendChild(th);
    for (const g of theirs) {
      const row = document.createElement('div'); row.className = 'decreeDesc';
      row.textContent = `⚑ ${t(GRIEVANCE_TYPES[g.type].key)}`;
      body.appendChild(row);
    }
  }
}

export function tabTrade(game, id, cb, body) {
  const level = tradeLadder(game, 0, id);
  const routes = document.createElement('div'); routes.className = 'sectionLabel';
  routes.textContent = `🪙 ${Math.floor(game.players[0].gold)} · ` + t('ui.tradeRoutes', { n: tradeNetworkGold(game, 0) });
  body.appendChild(routes);
  // emprunt d'État : réservé aux détenteurs d'un centre financier
  const loanRow = document.createElement('div');
  loanRow.className = 'diploActions';
  const existing = (game.loans || []).find((l) => l.to === 0 && l.from === id);
  if (existing) {
    const info = document.createElement('div'); info.className = 'decreeDesc';
    info.textContent = t('ui.loanOngoing', { n: existing.remaining, p: existing.perTurn });
    body.appendChild(info);
  } else {
    for (const amount of [200, 500]) {
      const b = document.createElement('button');
      b.textContent = `🏦 ${t('ui.borrow', { n: amount })}`;
      b.title = canBorrow(game, 0) ? t('ui.borrowDesc') : t('ui.needFinCenter');
      b.disabled = !canBorrow(game, 0) || game.players[id].gold < amount || isAtWar(game, 0, id);
      b.onclick = () => cb.onLoan(id, amount);
      loanRow.appendChild(b);
    }
    body.appendChild(loanRow);
  }
  const info = document.createElement('div'); info.className = 'decreeDesc';
  info.textContent = level >= 2 ? t('ui.tradeAll') : level === 1 ? t('ui.tradeLux') : t('ui.tradeNone');
  body.appendChild(info);
  const stock = game.players[0].stock || {};
  for (const rid of Object.keys(RESOURCES)) {
    const res = RESOURCES[rid];
    const canTrade = level >= 2 || (level === 1 && res.cat === 'luxury');
    const have = stock[rid] || 0;
    const row = document.createElement('div'); row.className = 'ecoRow';
    row.innerHTML = `<span class="ecoName">${res.icon} ${t(res.key)}</span>` +
      `<span class="ecoHave">×${have}</span>` +
      `<span class="ecoPrice">${t('ui.sellPrice', { n: sellPrice(game, 0, rid) })} · ${t('ui.buyPrice', { n: buyPrice(game, 0, rid) })}</span>`;
    const sell = document.createElement('button'); sell.textContent = t('ui.mktSell');
    sell.disabled = !canTrade || have <= 0; sell.onclick = () => cb.onSell(id, rid, 1);
    const sellAll = document.createElement('button'); sellAll.textContent = t('ui.sellAll');
    sellAll.disabled = !canTrade || have <= 0; sellAll.onclick = () => cb.onSell(id, rid, have);
    const buy = document.createElement('button'); buy.textContent = t('ui.mktBuy');
    buy.disabled = !canTrade || game.players[0].gold < buyPrice(game, 0, rid); buy.onclick = () => cb.onBuy(id, rid, 1);
    row.append(sell, sellAll, buy); body.appendChild(row);
  }
}

export const LADDER_LABELS = {
  trade: ['ladder.trade0', 'ladder.trade1', 'ladder.trade2'],
  info: ['ladder.info0', 'ladder.info1', 'ladder.info2'],
  border: ['ladder.border0', 'ladder.border1'],
  mil: ['ladder.mil0', 'ladder.mil1', 'ladder.mil2', 'ladder.mil3'],
};

export function tabTreaties(game, id, cb, body) {
  const rel = relationOf(game, 0, id);
  const cols = document.createElement('div'); cols.className = 'treatyCols';
  for (const cat of ['trade', 'info', 'border', 'mil']) {
    const col = document.createElement('div'); col.className = 'treatyCol';
    col.innerHTML = `<h4>${t('ladderCat.' + cat)}</h4>`;
    const max = LADDER_MAX[cat];
    const cur = rel.ladders[cat];
    for (let lvl = 0; lvl <= max; lvl++) {
      const step = document.createElement('div');
      step.className = 'treatyStep' + (lvl === cur ? ' current' : lvl < cur ? ' done' : '');
      step.textContent = t(LADDER_LABELS[cat][lvl]);
      col.appendChild(step);
    }
    const ctr = document.createElement('div'); ctr.className = 'treatyCtl';
    const cd = ladderCooldown(game, 0, id, cat);
    const up = document.createElement('button');
    up.textContent = cd > 0 ? `⏳${cd}` : '▲';
    up.disabled = cur >= max || isAtWar(game, 0, id) || cd > 0;
    up.title = cd > 0 ? t('ui.ladderCd', { n: cd }) : '';
    up.onclick = () => cb.onLadder(id, cat, 1);
    const dn = document.createElement('button'); dn.textContent = '▼';
    dn.disabled = cur <= 0; dn.onclick = () => cb.onLadder(id, cat, -1);
    ctr.append(up, dn); col.appendChild(ctr);
    cols.appendChild(col);
  }
  body.appendChild(cols);
}

export function tabCrisis(game, id, cb, body) {
  const atWar = isAtWar(game, 0, id);
  const wrap = document.createElement('div'); wrap.className = 'diploActions';
  if (atWar) {
    const pk = document.createElement('button'); pk.className = 'big';
    pk.textContent = '🕊️ ' + t('ui.proposePeace'); pk.onclick = () => cb.onPeace(id);
    wrap.appendChild(pk);
  } else {
    const truce = inTruce(game, 0, id);
    const rel = relationOf(game, 0, id);
    const truceLeft = truce ? rel.truceUntil - game.turn : 0;
    const formal = canDeclareFormalWar(game, 0, id);
    const w = document.createElement('button'); w.className = 'big danger';
    w.textContent = (formal ? '⚔️ ' + t('ui.formalWar') : '💥 ' + t('ui.surpriseWar'));
    w.title = formal ? t('ui.formalWarDesc') : t('ui.surpriseWarDesc');
    w.disabled = truce; // trêve : on ne rappelle pas la guerre
    w.onclick = () => cb.onDeclareWar(id);
    wrap.appendChild(w);
    const u = document.createElement('button');
    u.textContent = '📯 ' + t('ui.ultimatum'); u.onclick = () => cb.onUltimatum(id);
    wrap.appendChild(u);
  }
  body.appendChild(wrap);
  const truce = !atWar && inTruce(game, 0, id);
  const note = document.createElement('div'); note.className = 'decreeDesc';
  note.textContent = atWar ? t('ui.warOngoing')
    : truce ? t('ui.truceActive', { n: relationOf(game, 0, id).truceUntil - game.turn })
    : (canDeclareFormalWar(game, 0, id) ? t('ui.formalReady') : t('ui.needSupport'));
  body.appendChild(note);
}

export function hideDiplomacyPanel() { $('diploPanel').classList.add('hidden'); }

// ---------- Audience : cour, négociation, facteurs ----------

// remarque de circonstance : la plus forte tension ou le plus fort lien du moment
export function audienceContextKey(game, withId, rel) {
  if (isAtWar(game, 0, withId)) return 'audience.ctx.war';
  if (rel && rel.union) return 'audience.ctx.union';
  if (rel && rel.alliance) return 'audience.ctx.alliance';
  if (grievancesOf(game, withId, 0).length) return 'audience.ctx.grievedByThem';
  if (grievancesOf(game, 0, withId).length) return 'audience.ctx.grievedByMe';
  if (warSupport(game, withId, 0) > 40) return 'audience.ctx.tension';
  if (inTruce(game, 0, withId)) return 'audience.ctx.truce';
  if (rel && rel.ladders && rel.ladders.trade >= 2) return 'audience.ctx.trade';
  return null;
}

export function showAudiencePanel(game, state, handlers) {
  const overlay = $('audiencePanel');
  overlay.classList.remove('hidden');
  const other = game.players[state.withPlayer];
  const civ = civOf(other);
  const gov = GOVERNMENTS[other.government];
  $('audienceTitle').textContent = t('ui.audienceWith', { civ: t(civ.key), gov: t(gov.key) });
  $('audiencePatience').textContent = t('ui.patience', { n: '❤️'.repeat(Math.max(0, state.patience)) });

  const courtBox = $('audienceCourt');
  // réplique d'accueil : le dirigeant nous reçoit selon son humeur
  const rel0 = relationOf(game, 0, state.withPlayer);
  const mood = rel0 ? (rel0.opinion > 30 ? 'warm' : rel0.opinion < -30 ? 'cold' : 'neutral') : 'neutral';
  const greeting = t(`audience.greet.${other.personality}.${mood}`, { civ: t(civOf(game.players[0]).key), leader: civ.leader });
  // remarque contextuelle : le dirigeant évoque la tension ou le lien du moment
  const ctxKey = audienceContextKey(game, state.withPlayer, rel0);
  const ctxLine = ctxKey ? `<div class="agCtx">${t(ctxKey, { civ: t(civOf(game.players[0]).key) })}</div>` : '';
  courtBox.innerHTML = `<div class="audienceGreeting"><span class="agLeader">${civ.leader}</span>` +
    `<span class="agText">« ${greeting} »</span>${ctxLine}</div>` +
    `<div class="sectionLabel">${t('ui.chooseRep')}</div>`;
  const courtRow = document.createElement('div');
  courtRow.className = 'courtRow';
  gov.court.forEach((rep, i) => {
    const b = document.createElement('button');
    b.className = 'repBtn' + (state.rep === i ? ' active' : '');
    const name = rep.domain === 'all' ? civ.leader : t('role.' + rep.role);
    b.innerHTML = `<span class="repIcon">${rep.icon}</span><span class="repName">${name}</span>` +
      `<span class="repDomain">${t('ui.repDomain.' + rep.domain)}</span>`;
    b.onclick = () => handlers.onPickRep(i);
    courtRow.appendChild(b);
  });
  courtBox.appendChild(courtRow);

  const dealsBox = $('audienceDeals');
  dealsBox.innerHTML = '';
  if (state.rep !== null) {
    dealsBox.innerHTML = `<div class="sectionLabel">${t('ui.chooseDeal')}</div>`;
    const dealRow = document.createElement('div');
    dealRow.className = 'dealRow';
    const rel = relationOf(game, 0, state.withPlayer);
    const atWar = isAtWar(game, 0, state.withPlayer);
    const deals = [];
    const treatyKinds = ['eco', 'sci', 'mil', 'defense', 'alliance', 'union'];
    const signedMax = (state.dealsSigned || 0) >= 3; // 3 traités par audience, pas plus
    if (atWar) deals.push(['peace', '🕊️ ' + t('ui.deal.peace')]);
    else {
      for (const k of ['eco', 'sci', 'mil', 'defense']) {
        if (!rel.treaties[k]) deals.push([k, t('treaty.' + k)]);
      }
      if (!rel.alliance) deals.push(['alliance', '🤝 ' + t('ui.alliance')]);
      else if (!rel.union) deals.push(['union', '👑 ' + t('ui.union')]);
      deals.push(['buyArmy', '🛒 ' + t('ui.deal.buyArmy')]);
      deals.push(['ultimatum', '📯 ' + t('ui.ultimatum')]);
    }
    for (const [id, label] of deals) {
      const b = document.createElement('button');
      b.className = 'dealBtn' + (state.dealType === id ? ' active' : '');
      b.textContent = label;
      if (['eco', 'sci', 'mil', 'defense'].includes(id)) b.title = t(`treaty.${id}.desc`);
      // limite : une fois 3 traités signés, la cour n'en veut plus ce jour-là
      if (signedMax && treatyKinds.includes(id)) { b.disabled = true; b.title = t('ui.treatyLimit'); }
      b.onclick = () => handlers.onPickDeal(id);
      dealRow.appendChild(b);
    }
    dealsBox.appendChild(dealRow);
    if (signedMax) {
      const note = document.createElement('div');
      note.className = 'decreeDesc'; note.textContent = t('ui.treatyLimit');
      dealsBox.appendChild(note);
    }
  }

  const offerBox = $('audienceOffer');
  offerBox.innerHTML = '';
  if (state.offer) {
    const o = state.offer;
    const cfg = document.createElement('div');
    cfg.className = 'offerCfg';
    if (o.type === 'buyArmy') {
      cfg.innerHTML =
        `<div>${t('ui.armies')} : ` +
        `<button class="miniBtn" data-armies="1">1</button>` +
        `<button class="miniBtn" data-armies="2">2</button>` +
        ` <strong>${o.armies}</strong></div>` +
        `<div>${t('ui.composition')} : ${o.composition.map((l) => UNIT_TYPES[l].icon + ' ' + t(UNIT_TYPES[l].key)).join(', ')}</div>` +
        `<div>${t('ui.price')} : <strong>${o.price} 🪙</strong> · ${t('ui.delivery')} : <strong>${t('ui.deliveryTurns', { t: o.dueTurn, n: o.delivery })}</strong></div>`;
      cfg.querySelectorAll('.miniBtn').forEach((b) => {
        b.onclick = () => handlers.onSetArmies(parseInt(b.dataset.armies, 10));
      });
    } else if (o.type === 'peace') {
      const civName = t(civOf(game.players[state.withPlayer]).key);
      const goldLine = o.gold > 0 ? t('ui.theyPay', { civ: civName, n: o.gold })
        : o.gold < 0 ? t('ui.wePay', { n: -o.gold }) : t('ui.whitePeace');
      const inst = o.installments || 1;
      const instLine = inst > 1 ? t('ui.reparStaged', { n: Math.abs(o.gold), t: inst, per: Math.ceil(Math.abs(o.gold) / inst) })
        : t('ui.reparLump');
      cfg.innerHTML =
        `<div>${t('ui.warScore')} : <strong>${o.leverage > 0 ? '+' : ''}${o.leverage}</strong></div>` +
        `<div>${t('ui.peaceGold')} : <button class="miniBtn" data-g="-50">−50</button> ` +
        `<strong>${goldLine}</strong> <button class="miniBtn" data-g="50">+50</button></div>` +
        (o.gold !== 0 ? `<div>${t('ui.reparTerms')} : <button class="miniBtn" id="instCycle">${instLine}</button></div>` : '') +
        (o.captures > 0 ? `<div><button class="miniBtn" id="toggleCities">${o.returnCities ? t('ui.peaceReturnCities') : t('ui.peaceKeepCities')}</button></div>` : '');
      cfg.querySelectorAll('.miniBtn[data-g]').forEach((b) => {
        b.onclick = () => handlers.onAdjustGold(parseInt(b.dataset.g, 10));
      });
      const inc = cfg.querySelector('#instCycle');
      if (inc) inc.onclick = () => handlers.onCycleInstallments();
      const tog = cfg.querySelector('#toggleCities');
      if (tog) tog.onclick = () => handlers.onToggleCities();
    } else if (o.type === 'ultimatum') {
      cfg.innerHTML =
        `<div>${t('ui.ultimatumDemand', { n: o.amount })} ` +
        `<button class="miniBtn" data-g="-50">−50</button><button class="miniBtn" data-g="50">+50</button></div>`;
      cfg.querySelectorAll('.miniBtn').forEach((b) => {
        b.onclick = () => handlers.onAdjustGold(parseInt(b.dataset.g, 10));
      });
    } else {
      const descKey = `treaty.${o.type}.desc`;
      const desc = t(descKey);
      cfg.innerHTML = `<div>${desc !== descKey ? desc : ''}</div>`;
    }
    offerBox.appendChild(cfg);

    if (state.evaluation) {
      const fbox = document.createElement('div');
      fbox.className = 'factorBox';
      fbox.innerHTML = `<div class="sectionLabel">${t('ui.factors')}</div>`;
      for (const f of state.evaluation.factors) {
        const line = document.createElement('div');
        line.className = 'factorLine';
        const label = t(f.key, { civ: t(civOf(game.players[state.withPlayer]).key) });
        line.innerHTML = `<span>${label}</span><span class="${f.value >= 0 ? 'pos' : 'neg'}">${f.value >= 0 ? '+' : ''}${f.value}</span>`;
        fbox.appendChild(line);
      }
      offerBox.appendChild(fbox);
    }

    const btnRow = document.createElement('div');
    btnRow.className = 'proposalButtons';
    const propose = document.createElement('button');
    propose.className = 'big primary';
    propose.textContent = t('ui.negotiate');
    propose.onclick = handlers.onPropose;
    btnRow.appendChild(propose);
    if (state.counter) {
      const acceptCounter = document.createElement('button');
      acceptCounter.className = 'big';
      acceptCounter.textContent = t('ui.acceptCounter');
      acceptCounter.onclick = handlers.onAcceptCounter;
      btnRow.appendChild(acceptCounter);
    }
    offerBox.appendChild(btnRow);
  }

  $('audienceMessage').textContent = state.message || '';
  $('audienceClose').textContent = t('ui.close');
  $('audienceClose').onclick = handlers.onClose;
}

export function hideAudiencePanel() { $('audiencePanel').classList.add('hidden'); }

// ---------- Bataille tactique (plateau hexagonal) ----------

// pixel du centre d'une case du plateau
// géométrie courante du plateau (recalculée à chaque bataille pour tenir dans le cadre)
export let bSize = BOARD_SIZE, bOX = BOARD_OX, bOY = BOARD_OY;

export function fitBoardGeom(board, canvas) {
  const SQ = Math.sqrt(3);
  const sizeW = (canvas.width - 40) / (SQ * (board.w + 0.5));
  const sizeH = (canvas.height - 36) / (1.5 * board.h + 0.8);
  bSize = Math.max(11, Math.min(BOARD_SIZE, sizeW, sizeH));
  const gridW = SQ * bSize * (board.w + 0.5);
  const gridH = 1.5 * bSize * (board.h - 1) + bSize * 2;
  bOX = (canvas.width - gridW) / 2 + bSize * SQ / 2;
  bOY = (canvas.height - gridH) / 2 + bSize;
}

export function boardCenter(col, row) {
  const [x, y] = hexToPixel(col, row, bSize);
  return [x + bOX, y + bOY];
}

// case cliquée sur le plateau
export function boardHexAt(sx, sy) {
  return pixelToHex(sx - bOX, sy - bOY, bSize);
}

export const TERR_COL = { grassland: '#7fae5a', plains: '#b5a95c', desert: '#d9c07e', tundra: '#9aa48c', snow: '#dfe6e8', coast: '#5f9ec7', ocean: '#3d6f9c' };

export function drawBoardHex(ctx, x, y, size) {
  const pts = hexCorners(x, y, size);
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < 6; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
}

export function hexDistB(c1, r1, c2, r2) {
  const ax = c1 - (r1 - (r1 & 1)) / 2, az = r1;
  const bx = c2 - (r2 - (r2 & 1)) / 2, bz = r2;
  const ay = -ax - az, by = -bx - bz;
  return Math.max(Math.abs(ax - bx), Math.abs(ay - by), Math.abs(az - bz));
}

export function drawBattleBoard(game, battle) {
  const canvas = $('battleCanvas');
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const b = battle.board;
  fitBoardGeom(b, canvas);
  const sc = bSize / BOARD_SIZE; // facteur d'échelle pour les pions
  // cases
  for (const tile of b.tiles) {
    const [x, y] = boardCenter(tile.col, tile.row);
    drawBoardHex(ctx, x, y, bSize + 0.5);
    ctx.fillStyle = TERR_COL[tile.terrain] || '#7fae5a';
    ctx.fill();
    if (tile.relief === 'hills') { ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fill(); }
    if (tile.feature === 'forest') {
      ctx.fillStyle = '#3e6b3a';
      ctx.beginPath(); ctx.moveTo(x - 5 * sc, y + 5 * sc); ctx.lineTo(x, y - 6 * sc); ctx.lineTo(x + 5 * sc, y + 5 * sc); ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 1; drawBoardHex(ctx, x, y, bSize + 0.5); ctx.stroke();
  }
  // surbrillance sélection + cases atteignables
  if (battle.selected && battle.selected.hp > 0) {
    const sel = battle.selected;
    if (battle.reach) for (const [c, r] of battle.reach) {
      const [x, y] = boardCenter(c, r);
      drawBoardHex(ctx, x, y, bSize - 2); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fill();
    }
    // tireurs : montrer la PORTÉE (cases à distance de tir, halo bleu)
    const selDef = UNIT_TYPES[sel.type];
    if (selDef && selDef.ranged > 0 && selDef.range > 0) {
      for (const tile of battle.board.tiles) {
        const d = hexDistB(sel.col, sel.row, tile.col, tile.row);
        if (d > 0 && d <= selDef.range) {
          const [x, y] = boardCenter(tile.col, tile.row);
          drawBoardHex(ctx, x, y, bSize - 4);
          ctx.strokeStyle = 'rgba(95,184,201,0.55)'; ctx.lineWidth = 1.5; ctx.stroke();
        }
      }
    }
    for (const tgt of pawnTargets(battle, sel)) {
      const [x, y] = boardCenter(tgt.col, tgt.row);
      drawBoardHex(ctx, x, y, bSize - 2); ctx.strokeStyle = '#d94b3b'; ctx.lineWidth = 2.5; ctx.stroke();
    }
  }
  // pions
  const R = 13 * sc;
  for (const p of battle.pawns) {
    if (p.hp <= 0) continue;
    const [x, y] = boardCenter(p.col, p.row);
    const color = civOf(game.players[p.side === 0 ? battle.aOwner : battle.bOwner]).color;
    if (p.isCity) {
      ctx.fillStyle = '#d8d3c8'; ctx.fillRect(x - 10 * sc, y - 8 * sc, 20 * sc, 16 * sc);
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.strokeRect(x - 10 * sc, y - 8 * sc, 20 * sc, 16 * sc);
      ctx.fillStyle = '#141a22'; ctx.font = `${Math.round(13 * sc)}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🏙️', x, y);
    } else {
      ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();
      ctx.strokeStyle = battle.selected === p ? '#fff' : 'rgba(0,0,0,0.4)';
      ctx.lineWidth = battle.selected === p ? 3 : 1.5; ctx.stroke();
      ctx.font = `${Math.round(13 * sc)}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(UNIT_TYPES[p.type].icon, x, y);
      // badge de portée des tireurs (🏹2 = tire à 2 cases)
      if (UNIT_TYPES[p.type].ranged > 0) {
        ctx.fillStyle = 'rgba(20,26,34,0.9)';
        ctx.beginPath(); ctx.arc(x + 11 * sc, y + 9 * sc, 6.5 * sc, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#5fb8c9'; ctx.font = `bold ${Math.round(8 * sc)}px system-ui, sans-serif`;
        ctx.fillText('🏹' + UNIT_TYPES[p.type].range, x + 11 * sc, y + 9.5 * sc);
      }
    }
    // barre de vie
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x - 12 * sc, y - 20 * sc, 24 * sc, 4 * sc);
    const rr = Math.max(0, p.hp) / MAX_HP;
    ctx.fillStyle = rr > 0.6 ? '#5fc964' : rr > 0.3 ? '#d9b13b' : '#d94b3b';
    ctx.fillRect(x - 12 * sc, y - 20 * sc, 24 * sc * rr, 4 * sc);
  }
  // météo : voile coloré + gouttes/flocons dessinés par-dessus le champ
  if (battle.weather) drawWeather(ctx, canvas, battle.weather);
}

// voile atmosphérique de la météo de bataille
export function drawWeather(ctx, canvas, weather) {
  const W = canvas.width, H = canvas.height;
  if (weather === 'rain' || weather === 'storm') {
    ctx.fillStyle = weather === 'storm' ? 'rgba(30,40,60,0.28)' : 'rgba(60,80,110,0.16)';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(180,200,230,0.5)'; ctx.lineWidth = 1;
    const n = weather === 'storm' ? 90 : 55;
    for (let i = 0; i < n; i++) {
      const rx = (i * 97 + (Date.now() / 6)) % W;
      const ry = (i * 53 + (Date.now() / 3)) % H;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 2, ry + 9); ctx.stroke();
    }
    if (weather === 'storm' && Math.random() < 0.03) { ctx.fillStyle = 'rgba(255,255,240,0.25)'; ctx.fillRect(0, 0, W, H); }
  } else if (weather === 'snow') {
    ctx.fillStyle = 'rgba(220,230,240,0.12)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 60; i++) {
      const sx = (i * 89 + Date.now() / 30) % W;
      const sy = (i * 61 + Date.now() / 12) % H;
      ctx.beginPath(); ctx.arc(sx, sy, 1.5, 0, Math.PI * 2); ctx.fill();
    }
  }
}

export function showBattlePanel(game, battle, handlers) {
  $('battlePanel').classList.remove('hidden');
  const wx = battle.weather ? ` · ${WEATHER[battle.weather].icon} ${t(WEATHER[battle.weather].key)}` : '';
  $('battleTitle').textContent = `⚔️ ${t('ui.battle')} — ${t('ui.battleRound', { n: Math.min(battle.round, BATTLE_ROUNDS) })}/${BATTLE_ROUNDS}` +
    ` · ${alive(battle, 0).length} 🆚 ${alive(battle, 1).length}${wx}`;

  // formations du joueur (agissent sur toute son armée)
  const forms = $('battleForms');
  forms.innerHTML = '';
  if (battle.humanSide >= 0 && !battle.over) {
    for (const [id, f] of Object.entries(FORMATIONS)) {
      const btn = document.createElement('button');
      btn.className = 'formBtn' + (battle.formation[battle.humanSide] === id ? ' active' : '');
      btn.textContent = f.icon;
      btn.title = `${t(f.key)} — ${t(f.key + '.desc')}`;
      btn.onclick = () => handlers.onFormation(id);
      forms.appendChild(btn);
    }
  }

  drawBattleBoard(game, battle);

  const log = $('battleLog');
  log.innerHTML = battle.log.slice(-6).map((l) => `<div>${l}</div>`).join('');
  log.scrollTop = log.scrollHeight;

  const actions = $('battleActions');
  actions.innerHTML = '';
  if (!battle.over) {
    const next = document.createElement('button');
    next.className = 'big primary';
    next.textContent = t('ui.battleNextRound');
    next.onclick = handlers.onNextRound;
    actions.appendChild(next);
    const auto = document.createElement('button');
    auto.className = 'big';
    auto.textContent = t('ui.battleAuto');
    auto.onclick = handlers.onAuto;
    actions.appendChild(auto);
  } else {
    const b = document.createElement('button');
    b.className = 'big primary';
    b.textContent = t('ui.close');
    b.onclick = handlers.onClose;
    actions.appendChild(b);
  }
}

export function hideBattlePanel() { $('battlePanel').classList.add('hidden'); }

// ---------- Onglet Armées ----------

export function showArmiesPanel(game, callbacks) {
  $('armiesPanel').classList.remove('hidden');
  $('armiesTitle').textContent = '⚔️ ' + t('ui.armiesTab') +
    ` — ${landArmyCount(game, 0)}/${armyCap(game, 0)} ${t('ui.armyCapHint')}`;
  const box = $('armiesList');
  box.innerHTML = '';
  const armies = playerArmies(game, 0);
  if (!armies.length) { box.innerHTML = `<div class="decreeDesc">${t('ui.noArmies')}</div>`; return; }
  const color = civOf(game.players[0]).color;
  for (const { unit, n } of armies) {
    const row = document.createElement('div');
    row.className = 'armyRow';
    const name = armyDisplayName(game, unit, t('ui.armyN', { n })) +
      ' ' + '★'.repeat(xpLevel(unit)) +
      ((unit.promos || []).length ? ' ' + unit.promos.map((id) => PROMOTIONS[id].icon).join('') : '') +
      (promoPointsLeft(unit) > 0 ? ' 🏅' : '');
    const legs = (unit.legions || [unit.type]).map((l) => UNIT_TYPES[l].icon).join(' ');
    const posture = FORMATIONS[unit.formation] ? t(FORMATIONS[unit.formation].key) : '';
    row.innerHTML =
      `<span class="armyFlag" style="background:${color}">⚑</span>` +
      `<span class="armyName">${name}</span>` +
      `<span class="armyLegs">${legs}</span>` +
      `<span class="armyMeta">${t('ui.hp')} ${unit.hp} · ${posture} · ${'★'.repeat(xpLevel(unit))}</span>`;
    const go = document.createElement('button');
    go.textContent = '📍';
    go.onclick = () => callbacks.onSelect(unit);
    row.appendChild(go);
    box.appendChild(row);
  }
  $('armiesClose').textContent = t('ui.close');
  $('armiesClose').onclick = callbacks.onClose;
}

export function hideArmiesPanel() { $('armiesPanel').classList.add('hidden'); }

// ---------- La fenêtre des Ambassades : nos relations, sous les colonnes ----------

export function showEmbassyPanel(game) {
  $('embassyPanel').classList.remove('hidden');
  $('embassyTitle').textContent = '🏛️ ' + t('ui.embassies');
  const box = $('embassyList');
  box.innerHTML = `<div class="decreeDesc embassyIntro">${t('ui.embassiesIntro')}</div>`;
  const others = game.players.filter((p) => p.id !== 0 && p.alive);
  for (const p of others) {
    const civ = civOf(p);
    const rel = relationOf(game, 0, p.id);
    const st = diploStatus(game, 0, p.id);
    const hasEmb = rel && rel.ladders.info >= 1;
    const card = document.createElement('div');
    card.className = 'embassyCard' + (hasEmb ? '' : ' none');
    const ladders = rel ? ['trade', 'info', 'border', 'mil']
      .filter((c) => rel.ladders[c] > 0)
      .map((c) => `${t('ladderCat.' + c)} ${'●'.repeat(rel.ladders[c])}`)
      .join(' · ') : '';
    const grievMine = grievancesOf(game, 0, p.id).length;
    const grievTheirs = grievancesOf(game, p.id, 0).length;
    card.innerHTML =
      `<div class="embHead"><span class="nFlag" style="background:${civ.color}"></span>` +
      `<b style="color:${civ.color}">${t(civ.key)}</b> — ${civ.leader}` +
      `<span class="nStatus ${st}">${t('status.' + st)}</span>` +
      `<span class="nOp" style="color:${opinionColor(rel ? rel.opinion : 0)}">${Math.round(rel ? rel.opinion : 0)}</span></div>` +
      `<div class="embBody">` +
      (hasEmb ? `<span class="embTag">🏛️ ${t('ui.embassyOpen')}</span>` : `<span class="embTag off">${t('ui.noEmbassy')}</span>`) +
      (ladders ? `<span class="embTag">${ladders}</span>` : '') +
      ((grievMine || grievTheirs) ? `<span class="embTag warn">⚑ ${grievMine} / ${grievTheirs}</span>` : '') +
      `</div>`;
    box.appendChild(card);
  }
  $('embassyClose').textContent = t('ui.close');
  $('embassyClose').onclick = () => $('embassyPanel').classList.add('hidden');
}

export function hideEmbassyPanel() { $('embassyPanel').classList.add('hidden'); }

// ---------- Statistiques : empire, villes, monde diplomatique ----------

export let statsTab = 'empire';
export let empireTab = 'pol';

// Les visages du pouvoir : qui siège, ce qu'il apporte, depuis quand.
export function renderFigureSection(game, player, callbacks) {
  const box = $('figureList');
  if (!box) return;
  const figs = figuresOf(player);
  box.innerHTML = `<h3>${t('ui.figures')}<span class="edictSlots">◆ ` +
    `${t('ui.figureSlots', { n: figs.length, tot: FIGURE_SLOTS })}</span></h3>` +
    `<div class="archHint">${t('ui.figuresHint')}</div>`;
  if (!figs.length) {
    const none = document.createElement('div');
    none.className = 'workNone';
    none.textContent = t('ui.figureNone');
    box.appendChild(none);
    return;
  }
  const grid = document.createElement('div');
  grid.className = 'edictGrid';
  for (const f of figs) {
    const def = FIGURES[f.key];
    if (!def) continue;
    const fac = FACTIONS[def.fac];
    const fx = Object.entries(def.fx || {})
      .map(([k, v]) => t('fx.' + k, { n: v })).join(' · ');
    const age = game.turn - f.since;
    const old2 = age > FIGURE_LIFE * 0.75;
    const card = document.createElement('div');
    card.className = 'edictCard active';
    card.innerHTML = `<div class="edictHead"><span class="edictIcon">${def.icon}</span>` +
      `<strong>${t(def.key)}</strong>` +
      `<span class="edictCtx">${fac.icon} ${t(fac.key)}</span></div>` +
      `<div class="edictFx">${fx}</div>` +
      `<div class="edictMeta${old2 ? ' figAged' : ''}">${t('ui.figureAge', { n: age })}` +
      `${old2 ? ' 🕯️' : ''}</div>`;
    const b = document.createElement('button');
    b.className = 'edictBtn off';
    b.textContent = t('ui.figureDismiss');
    b.onclick = () => callbacks.onDismissFigure(f.key);
    card.appendChild(b);
    grid.appendChild(card);
  }
  box.appendChild(grid);
}

// Les grands desseins : ce que la civilisation décide d'être, payé en culture.
export function renderDoctrineSection(game, player, callbacks) {
  const box = $('doctrineList');
  if (!box) return;
  const taken = (player.doctrines || []).length;
  const slots = doctrineSlots(player);
  box.innerHTML = `<h3>${t('ui.doctrines')}<span class="edictSlots">◆ ${taken}/${slots}</span></h3>` +
    `<div class="archHint">${t('ui.doctrineHint')}</div>`;
  const grid = document.createElement('div');
  grid.className = 'edictGrid';
  for (const [id, def] of Object.entries(DOCTRINES)) {
    const has = hasDoctrine(player, id);
    const cost = doctrineCost(player, id);
    const locked = (player.era || 0) < def.era;
    const can = canAdoptDoctrine(player, id);
    const card = document.createElement('div');
    card.className = 'edictCard' + (has ? ' active' : locked ? ' locked' : '');
    card.innerHTML = `<div class="edictHead"><span class="edictIcon">${def.icon}</span>` +
      `<strong>${t(def.key)}</strong>` +
      (locked ? `<span class="edictCtx">${t('ui.eraNeeded', { n: def.era })}</span>` : '') + `</div>` +
      `<div class="edictFx">${t(def.fx)}</div>` +
      `<div class="edictMeta">${has ? t('ui.doctrineSworn') : t('ui.cultureCost', { n: cost })}</div>`;
    if (!has) {
      const b = document.createElement('button');
      b.className = 'edictBtn on';
      b.textContent = t('ui.doctrineSwear');
      b.disabled = !can;
      b.onclick = () => callbacks.onDoctrine(id);
      card.appendChild(b);
    }
    grid.appendChild(card);
  }
  box.appendChild(grid);
}

// Le réseau intérieur en clair : ce qui circule, ce qui dort, ce qui est coupé.
export function renderTradeRoutes(game) {
  const box = $('tradeRoutes');
  if (!box) return;
  const routes = tradeRoutesOf(game, 0);
  const cap = tradeCapacity(game, 0);
  if (!routes.length) {
    box.innerHTML = `<h3>🛤️ ${t('ui.tradeNet')}</h3><div class="workNone">${t('ui.tradeNoRoute')}</div>`;
    return;
  }
  const rows = routes.slice(0, 12).map((r) => {
    const cls = !r.served ? 'idle' : r.active ? 'on' : 'cut';
    const state = !r.served ? t('ui.routeIdle')
      : r.active ? `+${r.value} 💰`
      : `🚧 ${t('ui.routeCut')} — ${metName(game, game.players[r.cutBy])}`;
    return `<div class="routeRow ${cls}"><span class="routeName">${r.aName} ⇄ ${r.bName}</span>` +
      `<span class="routeWay">${r.rail ? '🚂' : '🛤️'} ${r.length}</span>` +
      `<span class="routeVal">${state}</span></div>`;
  }).join('');
  box.innerHTML = `<h3>🛤️ ${t('ui.tradeNet')} — ${t('ui.tradeBerths', { n: cap.served, tot: cap.total })}</h3>` +
    `<div class="routeList">${rows}</div>`;
}

// Carte du commerce : molette pour zoomer, glisser pour déplacer, survol pour lire.
export let tradeMapBound = false;
export function bindTradeMap(game) {
  const cv = $('tradeMapCanvas');
  if (tradeMapBound) return;
  tradeMapBound = true;
  const tip = $('tradeTip');
  const local = (e) => {
    const b = cv.getBoundingClientRect();
    return [(e.clientX - b.left) * (cv.width / b.width), (e.clientY - b.top) * (cv.height / b.height)];
  };
  cv.addEventListener('wheel', (e) => {
    e.preventDefault();
    const [mx, my] = local(e);
    const before = tradeView.zoom;
    const next = Math.max(1, Math.min(6, before * (e.deltaY < 0 ? 1.15 : 1 / 1.15)));
    if (next === before) return;
    // on garde le point sous le curseur immobile
    tradeView.ox = mx - (mx - tradeView.ox) * (next / before);
    tradeView.oy = my - (my - tradeView.oy) * (next / before);
    tradeView.zoom = next;
    if (next === 1) { tradeView.ox = 0; tradeView.oy = 0; }
    drawTradeMap(game, cv);
  }, { passive: false });
  cv.addEventListener('dblclick', () => { // revenir à la vue d'ensemble
    tradeView.zoom = 1; tradeView.ox = 0; tradeView.oy = 0;
    drawTradeMap(game, cv);
  });
  let drag = null;
  cv.addEventListener('mousedown', (e) => { drag = { ...local(e), ox: tradeView.ox, oy: tradeView.oy }; });
  window.addEventListener('mouseup', () => { drag = null; });
  cv.addEventListener('mouseleave', () => {
    drag = null; tradeView.hover = null;
    if (tip) tip.classList.add('hidden');
    if (!$('statsPaneTrade').classList.contains('hidden')) drawTradeMap(game, cv);
  });
  cv.addEventListener('mousemove', (e) => {
    const [mx, my] = local(e);
    if (drag) {
      tradeView.ox = drag.ox + (mx - drag[0]);
      tradeView.oy = drag.oy + (my - drag[1]);
      drawTradeMap(game, cv);
      return;
    }
    const hit = tradeMapHit(game, cv, mx, my);
    const changed = JSON.stringify(hit && (hit.city ? hit.city.id : hit.route.a + '-' + hit.route.b)) !==
      JSON.stringify(tradeView.hover && (tradeView.hover.city ? tradeView.hover.city.id
        : tradeView.hover.route.a + '-' + tradeView.hover.route.b));
    tradeView.hover = hit;
    if (tip) {
      if (!hit) tip.classList.add('hidden');
      else {
        tip.innerHTML = hit.kind === 'city' ? tradeCityTip(game, hit.city) : tradeRouteTip(game, hit.route);
        tip.classList.remove('hidden');
        const b = cv.getBoundingClientRect();
        tip.style.left = (b.left + (mx / cv.width) * b.width + 14) + 'px';
        tip.style.top = (b.top + (my / cv.height) * b.height + 12) + 'px';
      }
    }
    if (changed) drawTradeMap(game, cv);
  });
}

export function tradeCityTip(game, city) {
  const civ = cityCivil(game, city);
  const y = cityYields(game, city);
  const owner = metName(game, game.players[city.owner]);
  const routes = city.owner === 0
    ? tradeRoutesOf(game, 0).filter((r) => r.a === city.id || r.b === city.id) : [];
  const open = routes.filter((r) => r.active);
  const carried = Math.round(open.reduce((s, r) => s + r.value, 0) * 10) / 10;
  let h = `<b>${city.name}</b> — ${owner}<br>`;
  h += `👥 ${city.pop} · 💰 ${y.gold} · 🔬 ${y.sci}<br>`;
  if (civ.trade >= 1) h += `🛒 ${t('dist.tradePlace')} ${'★'.repeat(civ.trade)}<br>`;
  if (city.owner === 0) {
    h += `🛤️ ${open.length}/${routes.length} ${t('ui.tradeNet').toLowerCase()} · +${carried} 💰`;
  }
  return h;
}

export function tradeRouteTip(game, route) {
  let h = `<b>${route.aName} ⇄ ${route.bName}</b><br>`;
  h += `${route.rail ? '🚂 ' + t('ui.routeRail') : '🛤️ ' + t('ui.routeRoad')} · ${route.length} 🔸<br>`;
  h += route.active
    ? `💰 +${route.value} / ${t('ui.turn').toLowerCase()}`
    : `🚧 <span style="color:#e88">${t('ui.routeCut')}</span> — ${metName(game, game.players[route.cutBy])}`;
  return h;
}

export function showStatsPanel(game) {
  $('statsPanel').classList.remove('hidden');
  const player = game.players[0];
  const alive2 = game.players.filter((p) => p.alive);
  const myCities = game.cities.filter((c) => c.owner === 0);

  // rendements de l'empire (par tour)
  let income = 0, sciPT = 0, prodPT = 0;
  for (const c of myCities) {
    const y = cityYields(game, c);
    income += y.gold; sciPT += y.sci; prodPT += y.prod;
  }
  const tradeExt = tradeIncome(game, 0);
  const mat = materialsStatus(game, 0);
  const matCost = mat.allyCost + mat.importCost;
  const matSold = Math.round(game.players[0].matSold || 0);
  const net = Math.round(income + tradeNetworkGold(game, 0) + tradeExt + matSold - upkeepOf(game, 0) - matCost);

  // en-tête : civ, ère, score et rang mondial
  const myCiv = civOf(player);
  const scoreRank = [...alive2].sort((a, b) => score(game, b) - score(game, a)).findIndex((p) => p.id === 0) + 1;
  $('statsTitle').innerHTML = `📊 ${t('ui.statsTitle')} — ` +
    `<span style="color:${myCiv.color}">${t(myCiv.key)}</span> · ${t('era.' + ERAS[player.era])} · ` +
    `⭐ ${score(game, player)} <span class="statsRank">${t('ui.statsRankWorld', { n: scoreRank, tot: alive2.length })}</span>`;

  // ============ ONGLET EMPIRE : finances, densité, villes, constructions ============
  const debts = (game.loans || []).filter((l) => l.to === 0);
  const credits = (game.loans || []).filter((l) => l.from === 0);
  const reps = (game.reparations || []).filter((r) => r.from === 0 || r.to === 0);
  const emp = $('statsEmpire');
  emp.innerHTML = '';
  const fin = document.createElement('div');
  fin.className = 'statsGrid finGrid';
  fin.innerHTML =
    `<span>🪙 ${t('ui.statsIncomeNet')}</span><b class="${net >= 0 ? 'pos' : 'neg'}">${net >= 0 ? '+' : ''}${net}/t</b>` +
    `<span>🏙️ ${t('ui.statsFromCities')}</span><b>+${Math.round(income)}</b>` +
    `<span>🛣️ ${t('ui.tradeRoutes', { n: tradeNetworkGold(game, 0) })}</span><b>+${tradeNetworkGold(game, 0)}</b>` +
    `<span>🌐 ${t('ui.tabTrade')}</span><b class="${tradeExt >= 0 ? 'pos' : 'neg'}">+${tradeExt}</b>` +
    `<span>💸 ${t('ui.upkeep')}</span><b class="neg">-${upkeepOf(game, 0)}</b>` +
    `<span>🛠️ ${t('ui.statsMaterials')}</span><b class="${matCost > 0 ? 'neg' : 'pos'}">${matCost > 0 ? '-' + matCost + (mat.fromAlly ? ' ' + t('ui.matFromAlly', { n: mat.fromAlly }) : '') + (mat.short ? ' ' + t('ui.matFromMarket', { n: mat.short }) : '') : t('ui.statsSupplied')}</b>` +
    (matSold > 0 ? `<span>🚚 ${t('ui.matSold')}</span><b class="pos">+${matSold}</b>` : '') +
    `<span>⚒️ ${t('ui.statsProd')}</span><b>+${Math.round(prodPT)}/t</b>` +
    `<span>🔬 ${t('ui.rankSci')}</span><b>+${Math.round(sciPT)}/t</b>` +
    `<span>🎭 ${t('ui.rankCulture')}</span><b>+${cultureGain(game, player).toFixed(1)}/t</b>` +
    `<span>✦ ${t('ui.prestige')}</span><b>+${prestigeGain(game, player).toFixed(1)}/t</b>`;
  emp.appendChild(fin);
  if (debts.length || credits.length || reps.length) {
    const dc = document.createElement('div');
    dc.className = 'decreeDesc statsFin';
    const parts = [];
    for (const l of debts) parts.push(`🏦 ${t('ui.statsOwe', { n: l.remaining, civ: t(civOf(game.players[l.from]).key) })}`);
    for (const l of credits) parts.push(`🏦 ${t('ui.statsOwed', { n: l.remaining, civ: t(civOf(game.players[l.to]).key) })}`);
    for (const r of reps) parts.push(r.to === 0 ? `⚖️ +${r.remaining}🪙` : `⚖️ -${r.remaining}🪙`);
    dc.innerHTML = parts.join(' &nbsp;·&nbsp; ');
    emp.appendChild(dc);
  }
  $('statsPopTitle').textContent = t('ui.statsPopDensity');
  $('statsPopHint').textContent = t('ui.statsPopHint');

  // villes, avec ligne de totaux
  const cbox = $('statsCities');
  let tp = 0, tf = 0, tpr = 0, tg = 0, ts = 0;
  const rows = myCities.map((c) => {
    const y = cityYields(game, c);
    const fs = Math.round(y.food - c.pop * 2);
    tp += c.pop; tf += fs; tpr += y.prod; tg += y.gold; ts += y.sci;
    const cv = cityCivil(game, c);
    const tag = cv.trade >= 3 ? ' 🏦' : cv.trade >= 1 ? ' ⚓' : '';
    return `<tr><td>${c.capital ? '★ ' : ''}${c.name}${tag}</td><td>${c.pop}</td>` +
      `<td class="${fs < 0 ? 'neg' : ''}">${fs}</td><td>${Math.round(y.prod)}</td><td>${Math.round(y.gold)}</td><td>${Math.round(y.sci)}</td></tr>`;
  }).join('');
  const totals = `<tr class="totRow"><td>${t('ui.statsTotal')}</td><td>${tp}</td><td>${Math.round(tf)}</td><td>${Math.round(tpr)}</td><td>${Math.round(tg)}</td><td>${Math.round(ts)}</td></tr>`;
  cbox.innerHTML = `<h3>${t('ui.statsCities')} (${myCities.length})</h3>` +
    `<div class="statsTableWrap"><table class="statsTable"><tr><th>${t('ui.statsCity')}</th><th title="${t('ui.population')}">👥</th><th>🍞</th><th>⚒️</th><th>🪙</th><th>🔬</th></tr>${rows}${totals}</table></div>`;

  // constructions & merveilles
  const wbox = $('statsWorks');
  const nBuild = myCities.reduce((s2, c) => s2 + c.buildings.length, 0);
  const nDist = game.map.tiles.filter((tl) => tl.district && tl.owner === 0).length;
  const wonderIds = [];
  for (const c of myCities) for (const w of c.wonders) wonderIds.push(w);
  const wonderHtml = wonderIds.length
    ? wonderIds.map((w) => `<span class="workTag">${WONDERS[w].icon} ${t(WONDERS[w].key)}</span>`).join('')
    : `<span class="workNone">${t('ui.statsNoWonder')}</span>`;
  wbox.innerHTML = `<h3>${t('ui.statsWorks')}</h3>` +
    `<div class="worksLine">🏛️ ${t('ui.statsBuildingsN', { n: nBuild })} · 🏗️ ${nDist} ${t('ui.districts')} · ✦ ${t('ui.statsWondersN', { n: wonderIds.length })}</div>` +
    `<div class="worksWrap">${wonderHtml}</div>`;

  // ============ ONGLET COMPARAISON : puissance + matrice diplo ============
  const metrics = [
    ['⭐', 'ui.rankScore', (p) => score(game, p)],
    ['🪙', 'ui.rankGold', (p) => Math.floor(p.gold)],
    ['🔬', 'ui.rankSci', (p) => p.researched.length],
    ['🎭', 'ui.rankCulture', (p) => Math.floor(p.culture || 0)],
    ['⚔️', 'ui.statsMilitary', (p) => game.units.filter((u) => u.owner === p.id && !UNIT_TYPES[u.type].civilian).reduce((s2, u) => s2 + legionsCount(u), 0)],
    ['🏙️', 'ui.rankCities', (p) => cityCount(game, p.id)],
  ];
  const pw = $('statsPower');
  pw.innerHTML = `<h3>${t('ui.statsPower')}</h3>`;
  const pgrid = document.createElement('div');
  pgrid.className = 'powerGrid';
  for (const [icon, key, fn] of metrics) {
    const vals = alive2.map((p) => ({ id: p.id, v: fn(p) }));
    const max = Math.max(1, ...vals.map((x) => x.v));
    const mine = fn(player);
    const rank = [...vals].sort((a, b) => b.v - a.v).findIndex((x) => x.id === 0) + 1;
    const leaderId = vals.reduce((a, b) => (b.v > a.v ? b : a)).id;
    const isLeader = leaderId === 0;
    const row = document.createElement('div');
    row.className = 'powerRow';
    row.innerHTML =
      `<span class="pmIcon">${icon}</span>` +
      `<span class="pmName">${t(key)}</span>` +
      `<span class="pmBar"><span class="pmFill${isLeader ? ' lead' : ''}" style="width:${Math.round(mine / max * 100)}%"></span></span>` +
      `<span class="pmVal">${mine}</span>` +
      `<span class="pmRank ${rank === 1 ? 'first' : ''}">${rank}/${alive2.length}</span>`;
    pgrid.appendChild(row);
  }
  pw.appendChild(pgrid);

  const dbox = $('statsDiplo');
  const order = [player, ...alive2.filter((p) => p.id !== 0)];
  const head = '<tr><th></th>' + order.map((p) => {
    return `<th title="${metName(game, p)}"><span class="rankFlag" style="background:${metColor(game, p)};display:inline-block"></span></th>`;
  }).join('') + '</tr>';
  const cell = (a, b) => {
    if (a.id === b.id) return '<td class="dm-self">—</td>';
    const st = diploStatus(game, a.id, b.id);
    const sym = st === 'war' ? '⚔️' : st === 'alliance' ? '🤝' : st === 'union' ? '👑' : st === 'truce' ? '🕊️' : '·';
    return `<td class="dm-${st}" title="${metName(game, a)} ↔ ${metName(game, b)} : ${t('status.' + st)}">${sym}</td>`;
  };
  const body = order.map((a) => {
    return `<tr><th style="color:${metColor(game, a)}${a.id === 0 ? ';font-weight:800' : ''}">${metName(game, a)}</th>` + order.map((b) => cell(a, b)).join('') + '</tr>';
  }).join('');
  const legend = `<div class="dmLegend">⚔️ ${t('status.war')} · 🤝 ${t('status.alliance')} · 👑 ${t('status.union')} · 🕊️ ${t('status.truce')} · · ${t('status.peace')}</div>`;
  dbox.innerHTML = `<h3>${t('ui.statsWorld')}</h3>` + legend +
    `<div class="statsTableWrap"><table class="diploMatrix">${head}${body}</table></div>`;

  // ============ ONGLET COMMERCE : carte, balance, ressources ============
  const global = player.researched.includes('satellites');
  $('statsTradeTitle').textContent = t('ui.tradeMap');
  $('statsTradeHint').textContent = t('ui.tradeRouteHint') + ' · ' +
    (global ? t('ui.tradeGlobalYes') : t('ui.tradeGlobalNo'));

  const partners = tradePartnersOf(game, 0);
  const fbox = $('statsTradeFlows');
  if (!partners.length) {
    fbox.innerHTML = `<h3>${t('ui.tradeFlows')}</h3><div class="workNone">${t('ui.tradeNoPartner')}</div>`;
  } else {
    let tExp = 0, tImp = 0;
    const frows = partners.map((pid) => {
      const f = tradeFlow(game, 0, pid);
      tExp += f.exportVal; tImp += f.importVal;
      const civ = civOf(game.players[pid]);
      const balCls = f.balance > 0 ? 'pos' : f.balance < 0 ? 'neg' : '';
      return `<tr><td><span class="rankFlag" style="background:${civ.color};display:inline-block"></span> ${t(civ.key)}</td>` +
        `<td>+${f.exportVal}</td><td>-${f.importVal}</td>` +
        `<td class="${balCls}"><b>${f.balance > 0 ? '+' : ''}${f.balance}</b></td></tr>`;
    }).join('');
    const totBal = tExp - tImp;
    const totRow = `<tr class="totRow"><td>${t('ui.tradeTotalBal')}</td><td>+${tExp}</td><td>-${tImp}</td>` +
      `<td class="${totBal >= 0 ? 'pos' : 'neg'}"><b>${totBal >= 0 ? '+' : ''}${totBal}</b></td></tr>`;
    fbox.innerHTML = `<h3>${t('ui.tradeFlows')}</h3>` +
      `<div class="statsTableWrap"><table class="statsTable"><tr><th></th><th>${t('ui.tradeExport')}</th><th>${t('ui.tradeImport')}</th><th>${t('ui.tradeBalanceCol')}</th></tr>${frows}${totRow}</table></div>`;
  }

  const rbox = $('statsTradeRes');
  const stock = player.stock || {};
  const resIds = Object.keys(stock).filter((r) => (stock[r] || 0) > 0)
    .sort((a, b) => (stock[b] * RESOURCES[b].price) - (stock[a] * RESOURCES[a].price));
  const resHtml = resIds.length
    ? resIds.map((r) => `<span class="resChip">${RESOURCES[r].icon} ${t(RESOURCES[r].key)} <b>×${stock[r]}</b></span>`).join('')
    : `<span class="workNone">${t('ui.tradeNoStock')}</span>`;
  rbox.innerHTML = `<h3>${t('ui.tradeResources')}</h3><div class="resWrap">${resHtml}</div>`;

  // ---- onglets ----
  const tabs = [['empire', 'ui.tabEmpire'], ['compare', 'ui.tabCompare'], ['trade', 'ui.tabTrade']];
  const panes = { empire: 'statsPaneEmpire', compare: 'statsPaneCompare', trade: 'statsPaneTrade' };
  const tbar = $('statsTabs');
  tbar.innerHTML = '';
  const selectTab = (id) => {
    statsTab = id;
    for (const [tid] of tabs) $(panes[tid]).classList.toggle('hidden', tid !== id);
    [...tbar.children].forEach((b) => b.classList.toggle('active', b.dataset.tab === id));
    if (id === 'empire') drawPopDensity(game, $('popDensityCanvas'));
    if (id === 'trade') { bindTradeMap(game); drawTradeMap(game, $('tradeMapCanvas')); renderTradeRoutes(game); }
  };
  for (const [id, key] of tabs) {
    const b = document.createElement('button');
    b.className = 'statsTab';
    b.dataset.tab = id;
    b.textContent = t(key);
    b.onclick = () => selectTab(id);
    tbar.appendChild(b);
  }
  selectTab(statsTab);

  $('statsClose').textContent = t('ui.close');
  $('statsClose').onclick = () => $('statsPanel').classList.add('hidden');
}

export function hideStatsPanel() { $('statsPanel').classList.add('hidden'); }

// ---------- Point d'attribution d'ère ----------

export function showEraPickModal(game, onPick) {
  const overlay = $('eraPickModal');
  overlay.classList.remove('hidden');
  const player = game.players[0];
  $('eraPickTitle').textContent = '✨ ' + t('ui.eraPickTitle', { era: t('era.' + ERAS[player.era]) });
  $('eraPickDesc').textContent = t('ui.eraPickDesc');
  const box = $('eraPickList');
  box.innerHTML = '';
  const details = {
    sci: () => t('ui.pickCap', { n: 1 + (player.eraPicks?.sci || 0), dist: t('dist.academy') }),
    eco: () => t('ui.pickCap', { n: 1 + (player.eraPicks?.eco || 0), dist: t('dist.tradePlace') }),
    cul: () => t('ui.pickCap', { n: 1 + (player.eraPicks?.cul || 0), dist: t('dist.culturePlace') }),
    mil: () => t('ui.pickMil'),
    exp: () => t('ui.pickExp'),
  };
  for (const [id, def] of Object.entries(ERA_PICKS)) {
    const b = document.createElement('button');
    b.className = 'eraPickBtn';
    b.innerHTML = `<span class="epIcon">${def.icon}</span><span class="epName">${t(def.key)}</span>` +
      `<span class="epDesc">${details[id]()}</span>`;
    b.onclick = () => { overlay.classList.add('hidden'); onPick(id); };
    box.appendChild(b);
  }
}

// ---------- Casus belli ----------

export function showCasusBelliModal(game, targetId, onPick) {
  const overlay = $('cbModal');
  overlay.classList.remove('hidden');
  $('cbTitle').textContent = t('ui.chooseCasusBelli');
  const box = $('cbList');
  box.innerHTML = '';
  for (const [id, def] of Object.entries(CASUS_BELLI)) {
    const available = casusBelliAvailable(game, 0, targetId, id);
    const b = document.createElement('button');
    b.className = 'cbBtn';
    b.disabled = !available;
    b.innerHTML = `<strong>${def.icon} ${t(def.key)}</strong>` +
      `<div class="cbDesc">${t(def.key + '.desc')}${available ? '' : ' ' + t('cb.unavailable')}</div>`;
    b.onclick = () => { overlay.classList.add('hidden'); onPick(id); };
    box.appendChild(b);
  }
  $('cbCancel').textContent = t('ui.close');
  $('cbCancel').onclick = () => overlay.classList.add('hidden');
}

// ---------- Empire : projets (prestige) + décrets + archives des guerres ----------

// Classements du monde connu : qui domine quoi, d'un coup d'œil
export function renderRankings(game) {
  const box = $('rankList');
  box.innerHTML = `<h3>${t('ui.rankings')}</h3>`;
  const alive = game.players.filter((p) => p.alive);
  const cats = [
    ['⭐', 'ui.rankScore', (p) => score(game, p)],
    ['⚔️', 'ui.rankArmies', (p) => game.units.filter((u) => u.owner === p.id && !UNIT_TYPES[u.type].civilian).reduce((s2, u) => s2 + legionsCount(u), 0)],
    ['🪙', 'ui.rankGold', (p) => Math.floor(p.gold)],
    ['🔬', 'ui.rankSci', (p) => p.researched.length],
    ['🎭', 'ui.rankCulture', (p) => Math.floor(p.culture || 0)],
    ['🏙️', 'ui.rankCities', (p) => cityCount(game, p.id)],
  ];
  const grid = document.createElement('div');
  grid.className = 'rankGrid';
  for (const [icon, key, fn] of cats) {
    const sorted = [...alive].sort((a, b) => fn(b) - fn(a));
    const col = document.createElement('div');
    col.className = 'rankCol';
    col.innerHTML = `<h4>${icon} ${t(key)}</h4>`;
    sorted.forEach((p, i) => {
      const row = document.createElement('div');
      row.className = 'rankRow' + (p.id === 0 ? ' me' : '');
      row.innerHTML = `<span class="rankPos">${i + 1}.</span>` +
        `<span class="rankFlag" style="background:${metColor(game, p)}"></span>` +
        `<span class="rankName">${metName(game, p)}</span><span class="rankVal">${fn(p)}</span>`;
      col.appendChild(row);
    });
    grid.appendChild(col);
  }
  box.appendChild(grid);
}

// résumé lisible des modificateurs d'un régime ou d'une loi
export function modsLabel(mods) {
  if (!mods) return '';
  const parts = [];
  const M = { goldPct: '🪙', sciPct: '🔬', prodPct: '⚒️', culPct: '🎭', unitCostPct: '🎖️', warSupport: '⚔️', healBonus: '➕', sciPerCity: '🔬/🏙️' };
  for (const [k, v] of Object.entries(mods)) {
    if (typeof v !== 'number' || !M[k]) continue;
    const pct = k.endsWith('Pct') ? '%' : '';
    parts.push(`${M[k]} ${v > 0 ? '+' : ''}${v}${pct}`);
  }
  if (mods.unstable) parts.push('🎲');
  return parts.join(' · ');
}

// Régime : celui en place, et ceux que l'ère permet d'instaurer
export function renderGovSection(game, player, callbacks) {
  const box = $('govList');
  const cur = GOVERNMENTS[player.government];
  box.innerHTML = `<h3>${t('ui.regime')}</h3>`;
  const head = document.createElement('div');
  head.className = 'decreeRow govHead';
  const assembly = isAssemblyRegime(player);
  const sup = Math.round(player.support ?? 55);
  const moodKey = sup >= 66 ? 'high' : sup >= 40 ? 'mid' : sup >= 22 ? 'low' : 'crisis';
  const moodTxt = t((assembly ? 'ui.assemblyMood.' : 'ui.peopleMood.') + moodKey);
  head.innerHTML = `<div style="flex:1">` +
    `<strong>${cur.icon} ${t(cur.key)}</strong> ${modsLabel(cur.mods)}` +
    `<div class="decreeDesc">${t('regimeDesc.' + player.government)}</div>` +
    `<div class="supportBar"><span class="supportFill ${moodKey}" style="width:${sup}%"></span></div>` +
    `<div class="decreeDesc supportMood">${assembly ? '🏛️' : '👑'} ${t('ui.support')} ${sup}% — ${moodTxt}` +
      (assembly ? ` · ${t('ui.assemblyNote', { n: assemblyThreshold(player) })}` : '') + `</div></div>`;
  box.appendChild(head);
  // les quatre factions : qui vous soutient, qui vous en veut
  const facs = document.createElement('div');
  facs.className = 'facRow';
  const pill = pillarsOf(player);
  const keystone = keystoneFaction(player);
  for (const [fid, fdef] of Object.entries(FACTIONS)) {
    const sat = Math.round((player.factions || {})[fid] ?? 55);
    const cls = sat >= 66 ? 'high' : sat >= 40 ? 'mid' : sat >= 22 ? 'low' : 'crisis';
    const weight = Math.round((pill[fid] || 0) * 100);
    const cell = document.createElement('div');
    cell.className = 'facCell' + (fid === keystone ? ' keystone' : '');
    cell.title = `${t(fdef.key)} — ${t('ui.facMood.' + cls)} · ${t('ui.pillarWeight', { n: weight })}`;
    cell.innerHTML = `<span class="facIcon">${fdef.icon}</span>` +
      `<span class="facName">${t(fdef.key)}${fid === keystone ? ' ⚑' : ''}</span>` +
      `<span class="facBar"><span class="supportFill ${cls}" style="width:${sat}%"></span></span>` +
      `<span class="facVal">${weight}%</span>`;
    facs.appendChild(cell);
  }
  box.appendChild(facs);
  const pillNote = document.createElement('div');
  pillNote.className = 'decreeDesc';
  pillNote.innerHTML = t('ui.pillarNote', { f: t(FACTIONS[keystone].key) });
  box.appendChild(pillNote);
  const row = document.createElement('div');
  row.className = 'govRow';
  for (const id of availableGovernments(game, player)) {
    const def = GOVERNMENTS[id];
    const cost = govChangeCost(id);
    const b = document.createElement('button');
    b.innerHTML = `${def.icon} ${t(def.key)}<span class="govCost">🎭 ${cost}</span>`;
    b.title = modsLabel(def.mods) + ` — ${t('ui.govChangeWarn')}`;
    b.disabled = (player.culture || 0) < cost || isUnstable(game, player);
    b.onclick = () => callbacks.onChangeGov(id);
    row.appendChild(b);
  }
  box.appendChild(row);
}

// Lois : une par catégorie, votées à l'assemblée
export function renderLawSection(game, player, callbacks) {
  const box = $('lawList');
  box.innerHTML = `<h3>${t('ui.laws')}</h3>`;
  for (const cat of Object.keys(LAWS)) {
    const row = document.createElement('div');
    row.className = 'decreeRow';
    const curId = (player.laws || {})[cat];
    const curDef = curId ? LAWS[cat][curId] : null;
    const cd = lawCooldownLeft(game, player, cat);
    row.innerHTML = `<div><strong>${t('lawCat.' + cat)}</strong>` +
      `<div class="decreeDesc">${curDef ? `${curDef.icon} ${t(curDef.key)} — ${modsLabel(curDef.mods)}` : t('ui.noLaw')}</div>` +
      (curDef ? `<div class="decreeDesc lawFlavor">${t(curDef.key + '.desc')}</div>` : '') + `</div>`;
    const opts = document.createElement('div');
    opts.className = 'projectCities';
    const assemblyReg = isAssemblyRegime(player);
    for (const id of availableLaws(player, cat)) {
      const def = LAWS[cat][id];
      const b = document.createElement('button');
      const affordable = (player.culture || 0) >= def.cost && cd === 0;
      const vote = assemblyVoteLaw(game, player, cat);
      if (assemblyReg && !vote.passed) {
        // l'assemblée refuserait en l'état : on peut faire pression (or)
        const canLobby = assemblyVoteLaw(game, player, cat, LOBBY_BOOST).passed && player.gold >= LOBBY_COST;
        b.className = 'lawAgainst';
        b.innerHTML = `${def.icon} ${t(def.key)}<span class="govCost">🎭 ${def.cost}${canLobby ? ` · ⚖️ ${LOBBY_COST}🪙` : ''}</span>`;
        b.title = `${t(def.key + '.desc')}\n${modsLabel(def.mods)}${def.fac ? ' · ' + facLabel(def.fac) : ''} — ${t('ui.assemblyAgainst', { s: vote.score, n: vote.threshold })}`;
        b.disabled = !affordable || !canLobby;
        b.onclick = () => callbacks.onLaw(cat, id, true);
      } else {
        b.innerHTML = `${def.icon} ${t(def.key)}<span class="govCost">🎭 ${def.cost}</span>`;
        b.title = `${t(def.key + '.desc')}\n${modsLabel(def.mods)}${def.fac ? ' · ' + facLabel(def.fac) : ''}` + (assemblyReg ? ` — ${t('ui.assemblyFavor', { s: vote.score, n: vote.threshold })}` : '');
        b.disabled = !affordable;
        b.onclick = () => callbacks.onLaw(cat, id, false);
      }
      opts.appendChild(b);
    }
    if (cd > 0) {
      const s = document.createElement('span');
      s.className = 'decreeDesc';
      s.textContent = `⏳ ${cd}`;
      opts.appendChild(s);
    }
    row.appendChild(opts);
    box.appendChild(row);
  }
}

// ---------- Édits du gouvernement : cartes stylisées, slots, contexte ----------
export function renderEdictSection(game, player, callbacks) {
  const box = $('edictList');
  const used = (player.edicts || []).length;
  const slots = edictSlots(player);
  box.innerHTML = `<h3>${t('ui.edicts')} <span class="edictSlots">◆ ${used}/${slots}</span></h3>` +
    `<div class="decreeDesc">${t('ui.edictsHint')}</div>`;
  const grid = document.createElement('div');
  grid.className = 'edictGrid';
  for (const [id, def] of Object.entries(EDICTS)) {
    const active = edictActive(player, id);
    const st = canToggleEdict(game, player, id);
    const locked = !active && !st.ok;
    const card = document.createElement('div');
    card.className = 'edictCard' + (active ? ' active' : locked ? ' locked' : '');
    // raison du verrou, en toutes lettres
    let lockTxt = '';
    if (locked) {
      if (st.era != null) lockTxt = t('ui.edictEra', { era: t('era.' + ERAS[st.era]) });
      else if (st.ctx) lockTxt = t('ui.edictCtx.' + st.ctx);
      else if (st.full) lockTxt = t('ui.edictFull');
      else if (st.poor != null) lockTxt = t('ui.edictPoor', { n: st.poor });
    }
    const supTxt = def.support ? `${def.support > 0 ? '+' : ''}${def.support} ${t('ui.support').toLowerCase()}` : '';
    const meta = [def.upkeep ? `${def.upkeep}🪙/t` : t('ui.edictFree'), supTxt].filter(Boolean).join(' · ');
    card.innerHTML =
      `<div class="edictHead"><span class="edictIcon">${def.icon}</span><strong>${t(def.key)}</strong>` +
      (def.ctx ? `<span class="edictCtx">${t('ui.edictCtxTag.' + def.ctx)}</span>` : '') + `</div>` +
      `<div class="edictFlavor">${t(def.key + '.desc')}</div>` +
      `<div class="edictFx">${t(def.key + '.fx')}</div>` +
      `<div class="edictMeta">${meta}${def.fac ? ' · ' + facLabel(def.fac) : ''}</div>`;
    const btn = document.createElement('button');
    if (active) { btn.textContent = t('ui.edictSuspend'); btn.className = 'edictBtn off'; }
    else if (locked) { btn.textContent = lockTxt; btn.disabled = true; btn.className = 'edictBtn'; }
    else { btn.textContent = t('ui.edictEnact', { n: st.cost }); btn.className = 'edictBtn on'; }
    btn.onclick = () => callbacks.onToggleEdict(id);
    card.appendChild(btn);
    grid.appendChild(card);
  }
  box.appendChild(grid);
}

// ---------- Fonds de développement : projets étalés & investissables ----------
export function renderFunds(game, callbacks) {
  const box = $('fundList');
  const funds = game.funds || [];
  if (!funds.length) { box.innerHTML = ''; return; }
  box.innerHTML = `<h3>${t('ui.fundsTitle')}</h3><div class="decreeDesc">${t('ui.fundsHint')}</div>`;
  for (const f of funds) {
    const founderCiv = civOf(game.players[f.founder]);
    const city = game.cities.find((c) => c.id === f.cityId);
    const bdef = BUILDINGS[f.target.id];
    const pct = Math.round(f.raised / f.cost * 100);
    const mine = f.founder === 0;
    const myStake = f.investors[0] || 0;
    const canInvest = game.turn <= f.openUntil && f.raised < f.cost && game.players[0].gold > 0;
    const row = document.createElement('div');
    row.className = 'fundRow';
    row.innerHTML =
      `<div class="fundHead"><strong>${bdef ? bdef.icon : '🏗️'} ${bdef ? t(bdef.key) : f.target.id}</strong>` +
      `<span class="fundCiv" style="color:${founderCiv.color}">${mine ? '★ ' + t('ui.fundMine') : t(founderCiv.key)}</span></div>` +
      `<div class="fundMeta">📍 ${city ? city.name : '?'} · ${t('ui.fundDeliver', { n: Math.max(0, f.deliverTurn - game.turn) })}` +
        (myStake ? ` · 💰 ${t('ui.fundStake', { n: myStake, ret: fundReturn(myStake) })}` : '') + `</div>` +
      `<div class="fundBar"><span class="fundFill" style="width:${pct}%"></span></div>` +
      `<div class="fundNums">${f.raised} / ${f.cost} 🪙 (${pct}%)</div>`;
    if (canInvest) {
      const acts = document.createElement('div');
      acts.className = 'fundActs';
      const gap = f.cost - f.raised;
      const step = Math.min(gap, 40);
      const b1 = document.createElement('button');
      b1.textContent = t('ui.fundInvest', { n: step, ret: fundReturn(step) });
      b1.disabled = game.players[0].gold < step;
      b1.onclick = () => callbacks.onInvestFund(f.id, step);
      acts.appendChild(b1);
      if (gap > step) {
        const b2 = document.createElement('button');
        b2.textContent = t('ui.fundComplete', { n: gap });
        b2.disabled = game.players[0].gold < gap;
        b2.onclick = () => callbacks.onInvestFund(f.id, gap);
        acts.appendChild(b2);
      }
      row.appendChild(acts);
    }
    box.appendChild(row);
  }
}

export function showFundModal(game, city, onPick) {
  const overlay = $('fundModal');
  overlay.classList.remove('hidden');
  $('fundModalTitle').textContent = `💹 ${t('ui.fundNew', { city: city.name })}`;
  $('fundModalDesc').textContent = t('ui.fundNewDesc');
  const box = $('fundModalList');
  box.innerHTML = '';
  const targets = fundTargets(game, city);
  if (!targets.length) box.innerHTML = `<div class="workNone">${t('ui.fundNoTarget')}</div>`;
  for (const tg of targets) {
    const bdef = BUILDINGS[tg.id];
    const b = document.createElement('button');
    b.className = 'prodOption';
    b.innerHTML = `<span>${bdef.icon} ${t(bdef.key)}</span><span class="turns">${fundCost(tg)}🪙 · ${t('ui.fundDeliver', { n: 5 })}</span>`;
    b.onclick = () => { overlay.classList.add('hidden'); onPick(tg); };
    box.appendChild(b);
  }
  $('fundModalCancel').textContent = t('ui.close');
  $('fundModalCancel').onclick = () => overlay.classList.add('hidden');
}

export function showEmpirePanel(game, callbacks) {
  const overlay = $('empirePanel');
  overlay.classList.remove('hidden');
  const player = game.players[0];
  $('empireTitle').textContent = t('ui.empire');
  $('empireStats').textContent =
    `🏙️ ${t('ui.cities')} ${cityCount(game, 0)}/${cityCap(game, player)} · ` +
    `✦ ${t('ui.prestige')} ${Math.floor(player.prestige)} · ` +
    `🎭 ${t('ui.culture')} ${Math.floor(player.culture || 0)} · ` +
    `⚔️ ${t('ui.cityMilitaryPenalty', { n: cityMilitaryFactor(player) })}` +
    (isUnstable(game, player) ? ` · ⚠️ ${t('ui.instability')}` : '');

  // trois onglets : le panneau Empire ne défile plus sur trois écrans
  const eTabs = [['pol', 'ui.empTabPol', 'empPanePol'], ['dev', 'ui.empTabDev', 'empPaneDev'], ['arch', 'ui.empTabArch', 'empPaneArch']];
  const ebar = $('empireTabs');
  ebar.innerHTML = '';
  const selectEmpTab = (id) => {
    empireTab = id;
    for (const [tid, , pane] of eTabs) $(pane).classList.toggle('hidden', tid !== id);
    [...ebar.children].forEach((b) => b.classList.toggle('active', b.dataset.tab === id));
  };
  for (const [id, key] of eTabs) {
    const b = document.createElement('button');
    b.className = 'statsTab';
    b.dataset.tab = id;
    b.textContent = t(key);
    b.onclick = () => selectEmpTab(id);
    ebar.appendChild(b);
  }
  selectEmpTab(empireTab);

  renderRankings(game);
  renderGovSection(game, player, callbacks);
  renderLawSection(game, player, callbacks);
  renderEdictSection(game, player, callbacks);
  renderDoctrineSection(game, player, callbacks);
  renderFigureSection(game, player, callbacks);

  const pbox = $('projectList');
  pbox.innerHTML = `<h3>${t('ui.projects')}</h3>`;
  for (const [id, def] of Object.entries(DISTRICTS)) {
    const cities = game.cities.filter((c) => c.owner === 0 && canBuildDistrict(game, c, id));
    const cur = districtCurrency(id);
    const cost = districtCost(game, player, id);
    const affordable = canAffordDistrict(game, player, id);
    const row = document.createElement('div');
    row.className = 'decreeRow';
    const costLabel = t(cur === 'culture' ? 'ui.cultureCost' : 'ui.prestigeCost', { n: cost });
    row.innerHTML = `<div><strong>${def.icon} ${t(def.key)} — ${costLabel}</strong>` +
      `<div class="decreeDesc">${t('ui.buildTurnsHint', { n: (id === 'camp' ? 4 : id === 'nuclearSite' ? 7 : 5) })}</div></div>`;
    if (!cities.length) {
      const span = document.createElement('span');
      span.className = 'decreeDesc';
      span.textContent = t('ui.noCityAvailable');
      row.appendChild(span);
    } else {
      const cityBox = document.createElement('div');
      cityBox.className = 'projectCities';
      for (const c of cities) {
        const b = document.createElement('button');
        b.textContent = `📍 ${c.name}`;
        b.disabled = !affordable;
        b.title = affordable ? '' : t('ui.notEnoughPrestige', { n: cost });
        b.onclick = () => callbacks.onProject(id, c);
        cityBox.appendChild(b);
      }
      row.appendChild(cityBox);
    }
    pbox.appendChild(row);
  }

  renderFunds(game, callbacks);

  const dbox = $('decreeList');
  dbox.innerHTML = `<h3>${t('ui.decrees')}</h3>`;
  for (const [id, def] of Object.entries(DECREES)) {
    const row = document.createElement('div');
    row.className = 'decreeRow';
    const done = !def.repeatable && hasDecree(player, id);
    const cost = decreeCost(player, id);
    const times = player.decrees.filter((d) => d === id).length;
    row.innerHTML = `<div><strong>${def.icon} ${t(def.key)}${times && def.repeatable ? ' ×' + times : ''}</strong>` +
      `<div class="decreeDesc">${t(def.key + '.desc')}</div></div>`;
    const btn = document.createElement('button');
    btn.textContent = done ? t('ui.enacted') : t('ui.enact', { n: cost });
    btn.disabled = done || player.gold < cost;
    btn.onclick = () => callbacks.onEnact(id);
    row.appendChild(btn);
    dbox.appendChild(row);
  }

  renderArchives(game);

  $('empireClose').textContent = t('ui.close');
  $('empireClose').onclick = callbacks.onClose;
}

// ---------- Recueil d'archives : la mémoire de l'empire, dans la capitale ----------

// une ligne de chronique, rendue avec les identités telles qu'on les connaît
export function chronicleLine(game, e) {
  const nm = (id) => metName(game, game.players[id]);
  switch (e.k) {
    case 'war': return `⚔️ ${t('chr.war', { a: nm(e.a), b: nm(e.b) })}`;
    case 'peace': return `🕊️ ${t('chr.peace', { a: nm(e.a), b: nm(e.b) })}`;
    case 'meet': return `🤝 ${t('chr.meet', { a: nm(e.a), b: nm(e.b) })}`;
    case 'wonder': return `✨ ${t('chr.wonder', { civ: nm(e.p), w: WONDERS[e.id] ? t(WONDERS[e.id].key) : e.id, city: e.city })}`;
    case 'era': return `🌅 ${t('chr.era', { civ: nm(e.p), era: t('era.' + ERAS[e.era]) })}`;
    case 'capture': return `🔥 ${t('chr.capture', { civ: nm(e.p), city: e.city, from: nm(e.from) })}`;
    case 'city': return `🏙️ ${t('chr.city', { civ: nm(e.p), city: e.city })}`;
    case 'secession': return `💔 ${t('chr.secession', { from: nm(e.from), city: e.city, to: nm(e.p) })}`;
    default: return '';
  }
}

export function renderArchives(game) {
  const wbox = $('warList');
  const player = game.players[0];
  if (!hasArchives(game, 0)) {
    wbox.innerHTML = `<h3>${t('ui.archives')}</h3><div class="archHint">📚 ${t('ui.archivesHint')}</div>`;
    return;
  }
  const alive = game.players.filter((p) => p.alive);
  let html = `<h3>${t('ui.archives')}</h3>`;
  // le monde connu
  const met = alive.filter((p) => p.id !== 0 && haveMet(game, 0, p.id));
  html += `<div class="archBlock"><h4>🌍 ${t('ui.archWorld')}</h4><div class="archLine">` +
    (met.length ? met.map((p) => `<span style="color:${civOf(p).color}">${t(civOf(p).key)}</span>`).join(' · ') : t('ui.noMetYet')) +
    ` <span class="archDim">(${met.length}/${alive.length - 1})</span></div></div>`;
  // nos réalisations
  const myWonders = [];
  for (const c of game.cities.filter((c2) => c2.owner === 0)) for (const w of c.wonders) myWonders.push(w);
  html += `<div class="archBlock"><h4>🏛️ ${t('ui.archDeeds')}</h4><div class="archLine">` +
    `${t('era.' + ERAS[player.era])} · 🔬 ${player.researched.length} ${t('ui.rankSci').toLowerCase()} · ` +
    `🏙️ ${cityCount(game, 0)} ${t('ui.rankCities').toLowerCase()} · ` +
    (myWonders.length ? myWonders.map((w) => `${WONDERS[w].icon} ${t(WONDERS[w].key)}`).join(' · ') : t('ui.statsNoWonder')) +
    `</div></div>`;
  // guerres, en une ligne chacune
  const wars = game.wars.filter((w) => haveMet(game, 0, w.a) || haveMet(game, 0, w.b) || w.a === 0 || w.b === 0);
  html += `<div class="archBlock"><h4>⚔️ ${t('ui.wars')}</h4>`;
  if (!wars.length) html += `<div class="archLine archDim">${t('ui.noWars')}</div>`;
  for (const w of wars.slice(-8).reverse()) {
    const period = w.endTurn === null ? t('ui.warSince', { t: w.startTurn }) : t('ui.warPeriod', { a: w.startTurn, b: w.endTurn });
    html += `<div class="archLine${w.endTurn === null ? ' ongoing' : ''}">` +
      `${metName(game, game.players[w.a])} ⚔ ${metName(game, game.players[w.b])} ` +
      `<span class="archDim">· ${period} · ${t('ui.battles', { n: w.battles })}</span></div>`;
  }
  html += `</div>`;
  // la chronique du monde
  const entries = (game.chronicle || []).slice(-14).reverse();
  html += `<div class="archBlock"><h4>📜 ${t('ui.archChronicle')}</h4>`;
  if (!entries.length) html += `<div class="archLine archDim">—</div>`;
  for (const e of entries) {
    const line = chronicleLine(game, e);
    if (line) html += `<div class="archLine"><span class="archTurn">T${e.t}</span> ${line}</div>`;
  }
  html += `</div>`;
  wbox.innerHTML = html;
}

export function hideEmpirePanel() { $('empirePanel').classList.add('hidden'); }

// ---------- Propositions diplomatiques reçues ----------

// humeur d'après l'opinion, pour colorer les répliques
export function opinionBucket(op) {
  return op < -30 ? 'hostile' : op < -8 ? 'cold' : op < 15 ? 'neutral' : op < 40 ? 'warm' : 'friendly';
}

// résout une clé i18n avec repli : prop.x.kind.pers → prop.x.kind → ''
export function ctxKey(base, kind, pers, params) {
  const k1 = `${base}.${kind}.${pers}`;
  let s = t(k1, params);
  if (s !== k1) return s;
  const k2 = `${base}.${kind}`;
  s = t(k2, params);
  return s !== k2 ? s : '';
}

// l'intitulé de la demande (ce que l'empire propose), en une ligne claire
export function proposalAsk(game, proposal) {
  const civ = civOf(game.players[proposal.from]);
  switch (proposal.kind) {
    case 'peace': return `🕊️ ${t('ui.proposePeace')}`;
    case 'ladder': return `📜 ${t('ladderCat.' + proposal.cat)} → ${t(`ladder.${proposal.cat}${proposal.level}`)}`;
    case 'joinWar': return `📯 ${t('ui.joinWarAsk', { civ: t(civOf(game.players[proposal.vs]).key) })}`;
    case 'joinSummit': {
      const su = (game.summits || []).find((x) => x.id === proposal.summitId);
      if (!su) return '';
      const def = PACT_KINDS[su.kind];
      const names = (ids) => ids.map((id) => metName(game, game.players[id])).join(', ');
      const others = su.invitees.filter((id) => id !== 0 && !su.joined.includes(id) && !su.refused.includes(id));
      return `🏛️ ${t('ui.joinSummitAsk', { pact: def.icon + ' ' + t(def.key) })}` +
        `<div class="propCtx">📋 ${t('ui.summitWho', { in: names(su.joined), inv: others.length ? names(others) : '—' })}</div>` +
        `<div class="propCtx">⏳ ${t('ui.summitCloses', { n: Math.max(1, su.closes - game.turn) })}</div>`;
    }
    case 'joinPact': {
      const pact = (game.pacts || []).find((p) => p.id === proposal.pactId);
      const def = pact ? PACT_KINDS[pact.kind] : null;
      return pact ? `🌍 ${t('ui.joinPactAsk', { pact: def.icon + ' ' + t(def.key) })}` : '';
    }
    case 'treaty': return `📜 ${t('treaty.' + proposal.treaty)} — ${t(`treaty.${proposal.treaty}.desc`)}`;
    case 'alliance': return `🤝 ${t('ui.alliance')}`;
    case 'union': return `👑 ${t('ui.union')}`;
    case 'ultimatum': return `📯 ${t('ui.ultimatumReceived', { civ: t(civ.key), n: proposal.amount })}`;
    default: return '';
  }
}

export function showProposal(game, proposal, onAnswer) {
  const overlay = $('proposalModal');
  overlay.classList.remove('hidden');
  const from = game.players[proposal.from];
  const civ = civOf(from);
  const pers = from.personality || 'loyal';
  const rel = relationOf(game, 0, proposal.from);
  const op = rel ? Math.round(rel.opinion) : 0;
  const st = diploStatus(game, 0, proposal.from);
  $('proposalTitle').textContent = t('ui.proposalFrom', { civ: t(civ.key) });

  // 1. l'humeur de la cour : qui parle, et dans quel état sont les relations
  const relLine = t('prop.rel.' + opinionBucket(op),
    { civ: t(civ.key), op: (op >= 0 ? '+' : '') + op, status: t('status.' + st) });
  // 2. la motivation, colorée par la personnalité du dirigeant
  const motive = ctxKey('prop.motive', proposal.kind, pers,
    { civ: t(civ.key), vs: proposal.vs != null ? t(civOf(game.players[proposal.vs]).key) : '' });
  // 3. l'enjeu : ce que l'accord change, et ce que coûte un refus
  const stakes = ctxKey('prop.stakes', proposal.kind, pers);

  $('proposalBody').innerHTML =
    `<div class="propAsk">${proposalAsk(game, proposal)}</div>` +
    `<div class="propCtx">🎭 ${relLine}</div>` +
    (motive ? `<div class="propCtx">💬 «&nbsp;${motive}&nbsp;»</div>` : '') +
    (stakes ? `<div class="propStakes">⚖️ ${stakes}</div>` : '');

  $('proposalAccept').textContent = t('ui.accept');
  $('proposalRefuse').textContent = t('ui.refuse');
  $('proposalAccept').onclick = () => { overlay.classList.add('hidden'); onAnswer(true); };
  $('proposalRefuse').onclick = () => { overlay.classList.add('hidden'); onAnswer(false); };
}

// ---------- Notifications ----------

// ---------- Journal d'événements ----------

// 2 = toast + journal, 1 = journal seul. Les types absents valent 2 par défaut :
// un événement nouveau se fait entendre jusqu'à ce qu'on le range ici.
const NOTIF_MINOR = new Set([
  'prodDone', 'cityGrew', 'unitKilled', 'promoReady', 'districtEvolved',
  'attach', 'deed', 'place', 'fundDelivered', 'fundPaid', 'loanRepaid',
  'sideDone', 'demandMet', 'summitJoined', 'govChangedOther',
]);

export const journal = [];
let journalUnread = 0;
let journalFilter = 'all';
let notifType = '';
let notifTurn = 0;

export function setNotifyCtx(type, turn) { notifType = type; notifTurn = turn; }

export function notify(text, kind = '') {
  const minor = NOTIF_MINOR.has(notifType);
  const last = journal[0];
  // deux fois la même ligne dans le même tour : on compte au lieu d'empiler
  if (last && last.text === text && last.turn === notifTurn) {
    last.n = (last.n || 1) + 1;
  } else {
    journal.unshift({ text, kind, turn: notifTurn, minor, n: 1 });
    if (journal.length > 300) journal.pop();
  }
  journalUnread++;
  if (!minor) toast(text, kind);
  if (!$('journalPanel').classList.contains('hidden')) renderJournal();
  $('btnJournal').classList.add('unread');
  updateJournalButton();
}

function toast(text, kind) {
  const box = $('notifications');
  const div = document.createElement('div');
  div.className = 'toast' + (kind ? ' ' + kind : '');
  div.textContent = text;
  box.appendChild(div);
  while (box.children.length > 3) box.firstChild.remove();
  setTimeout(() => div.classList.add('fade'), 4600);
  setTimeout(() => div.remove(), 5400);
}

export function updateJournalButton() {
  const btn = $('btnJournal');
  btn.textContent = journalUnread ? `📜 ${journalUnread}` : '📜';
  btn.title = t('ui.journal');
  btn.classList.toggle('unread', journalUnread > 0);
}

export function renderJournal() {
  const list = $('journalList');
  list.innerHTML = '';
  $('journalTitle').textContent = t('ui.journal');
  const fb = $('journalFilter');
  fb.textContent = t(journalFilter === 'all' ? 'ui.jAll' : 'ui.jKey');
  fb.classList.toggle('on', journalFilter === 'key');
  const rows = journal.filter((e) => journalFilter === 'all' || !e.minor);
  if (!rows.length) {
    list.innerHTML = `<div class="jEmpty">${t('ui.jEmpty')}</div>`;
    return;
  }
  let turn = null;
  for (const e of rows.slice(0, 160)) {
    if (e.turn !== turn) {
      turn = e.turn;
      const h = document.createElement('div');
      h.className = 'jTurn';
      h.textContent = t('ui.jTurn', { t: turn });
      list.appendChild(h);
    }
    const div = document.createElement('div');
    div.className = 'jItem' + (e.kind ? ' ' + e.kind : '') + (e.minor ? ' minor' : '');
    div.textContent = e.text;
    if (e.n > 1) {
      const c = document.createElement('span');
      c.className = 'jCount';
      c.textContent = `×${e.n}`;
      div.appendChild(document.createTextNode(' '));
      div.appendChild(c);
    }
    list.appendChild(div);
  }
}

export function bindJournal() {
  $('btnJournal').onclick = () => toggleJournal();
  $('journalClose').onclick = () => toggleJournal(false);
  $('journalFilter').onclick = () => {
    journalFilter = journalFilter === 'all' ? 'key' : 'all';
    renderJournal();
  };
  updateJournalButton();
}

export function toggleJournal(force) {
  const panel = $('journalPanel');
  const show = force === undefined ? panel.classList.contains('hidden') : force;
  panel.classList.toggle('hidden', !show);
  if (show) { journalUnread = 0; renderJournal(); }
  updateJournalButton();
}

// ---------- Cartes d'attention ----------

let attDismissedTurn = -1;

export function renderAttention(items, turn = 0) {
  const box = $('attention');
  box.innerHTML = '';
  if (!items.length || turn === attDismissedTurn) { box.classList.add('hidden'); return; }
  box.classList.remove('hidden');
  for (const it of items) {
    const card = document.createElement('div');
    card.className = 'attCard' + (it.tone ? ' ' + it.tone : '');
    card.innerHTML = `<span class="attIcon">${it.icon}</span><span><span class="attTitle"></span><span class="attDesc"></span></span>`;
    card.querySelector('.attTitle').textContent = it.title;
    card.querySelector('.attDesc').textContent = it.desc;
    card.onclick = it.act;
    box.appendChild(card);
  }
  const close = document.createElement('button');
  close.id = 'attDismiss';
  close.textContent = '✕';
  close.title = t('ui.attDismiss');
  close.onclick = () => { attDismissedTurn = turn; box.classList.add('hidden'); };
  box.appendChild(close);
}

// ---------- Fin de partie ----------

export function showGameOver(game, result, onBackToMenu) {
  const overlay = $('gameOver');
  overlay.classList.remove('hidden');
  $('gameOverTitle').textContent = result === 'victory' ? t('ui.victory') : t('ui.defeat');
  const table = $('gameOverScores');
  table.innerHTML = `<tr><th colspan="2">${t('ui.finalScores')}</th></tr>`;
  const ranked = game.players
    .map((p) => ({ p, s: p.alive ? score(game, p) : 0 }))
    .sort((a, b) => b.s - a.s);
  for (const { p, s } of ranked) {
    const civ = civOf(p);
    const tr = document.createElement('tr');
    tr.innerHTML = `<td style="color:${civ.color}">${p.alive ? '' : '💀 '}${t(civ.key)}${p.isHuman ? ' (vous)' : ''}</td><td>${s}</td>`;
    table.appendChild(tr);
  }
  $('gameOverBack').textContent = t('ui.backToMenu');
  $('gameOverBack').onclick = onBackToMenu;
}
