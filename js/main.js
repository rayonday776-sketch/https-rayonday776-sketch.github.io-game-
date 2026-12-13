import { hexDistance } from './hex.js';
import { BUILDINGS, CIVS, DISTRICTS, DOCTRINES, EDICTS, ERAS, FACTIONS, FIGURES, GAME_SPEEDS, GOVERNMENTS, IMPROVEMENTS, MAP_SIZES, MAP_TYPES, NATURAL_WONDERS, RESOURCES, RESOURCE_LEVELS, SIDE_TECHS, UNIT_TYPES, WONDERS } from './data.js';
import { getLang, setLang } from './i18n.js';
import { PACT_KINDS, adoptDoctrine, attachableTerritories, cityYields, tradeNetworkGold, canAdoptDoctrine, canAttachTerritory, cityInUnrest, upkeepOf, advanceAlongPath, airStrike, applyEraPick, applyPromotion, armyRange, armyRangedStrength, attachTerritory, availableTechs, buildBarricade, buildLaunchSite, buyGood, buyProduction, canAirStrike, canFoundCity, canRebase, changeGovernment, checkElimination, checkGameOver, cityAt, cityCap, civOf, createGame, declareWar, deserialize, diploStatus, dismissFigure, districtBuildTurns, districtPrestigeCost, doPlaceAction, dropNuke, enactDecree, enactLaw, exploitResource, findPath, foundCity, improvementOptions, investInFund, inviteToPact, isArmy, isAtWar, isVisible, launchNuke, leavePact, openFund, openSummit, pressDemand, processPlayerEndTurn, rangedAttack, rangedAttackCity, rangedAttackDistrictTile, rebaseAir, relationOf, removeLegion, renounceGrievance, sellGood, serialize, setLadder, setResearch, setSideResearch, startDistrictConstruction, startDistrictWork, startImprovement, startPlayerTurn, startRoadWork, takeLoan, tileAt, toggleEdict, unitAt, upgradableLegions, upgradeArmy, upgradeCost, validDistrictTiles, validWonderTiles, workerDistrictOptions, workerRoadOptions } from './game.js';
import { alive, applyBattleResult, createBattle, endBattleRound, pawnAttack, pawnCanReach, pawnMove, pawnTargets, runBattleAI } from './battle.js';
import { applyDeal, audienceDueNow, buildArmyOffer, buildPeaceTerms, closeAudience, diploTurn, doPlot, evaluateDeal, requestAudience, resolveProposal } from './diplomacy.js';
import { runAutomation, takeAITurn } from './ai.js';
import { invalidateFogCache, resetMapCache } from './terrain.js';
import { centerCameraOn, createCamera, drawMinimap, minimapToHex, render, screenToHex } from './render.js';
import { $, bindJournal, measureTopBar, boardHexAt, demandText, renderAttention, setNotifyCtx, toggleJournal, hideArmiesPanel, hideAudiencePanel, hideBattlePanel, hideDiplomacyPanel, hideEmbassyPanel, hideEmpirePanel, hideStatsPanel, hideTechPanel, notify, showArmiesPanel, showAudiencePanel, showBattlePanel, showCasusBelliModal, showCityPanel, showDiplomacyPanel, showDistrictPanel, showEmbassyPanel, showEmpirePanel, showEraPickModal, showFundModal, showGameOver, showProposal, showStatsPanel, showTechPanel, showUnitPanel, updateTopBar } from './ui.js';

// Point d'entrée : menus, boucle de jeu, entrées, audiences, batailles,
// placement de quartiers ET de merveilles, files d'attente, automatisation.











export const SAVE_KEY = 'imperium.save';

export let game = null;
export let camera = null;
export let view = { selectedUnit: null, selectedCity: null, selectedDistrict: null, placingTiles: null };
export let placing = null;   // { kind: 'district'|'wonder', id, city, opt }
export let audience = null;
export let battle = null;
export let canvas, ctx;

// ---------- Menus ----------

export function applyStaticTexts() {
  $('menuTitle').textContent = t('game.title');
  $('menuSubtitle').textContent = t('game.subtitle');
  $('btnNewGame').textContent = t('menu.newGame');
  $('btnLoad').textContent = t('menu.load');
  $('langLabel').textContent = t('menu.language');
  $('setupTitle').textContent = t('setup.title');
  $('labelCiv').textContent = t('setup.civ');
  $('labelSize').textContent = t('setup.mapSize');
  $('labelType').textContent = t('setup.mapType');
  $('labelAI').textContent = t('setup.aiCount');
  $('labelRes').textContent = t('setup.resources');
  $('labelDiff').textContent = t('setup.difficulty');
  $('labelSpeed').textContent = t('setup.speed');
  $('diffNote').textContent = t('diff.note');
  $('btnStart').textContent = t('setup.start');
  $('btnBack').textContent = t('setup.back');
  $('btnEndTurn').textContent = t('ui.endTurn');
  $('btnGameMenu').textContent = '☰';
  $('helpBar').textContent = t('ui.help');
  $('btnResume').textContent = t('ui.resume');
  $('btnSave').textContent = t('ui.save');
  $('btnQuit').textContent = t('ui.quitToMenu');
  $('techClose').textContent = t('ui.close');
  $('btnDiplo').textContent = '🕊️ ' + t('ui.diplomacy');
  $('btnEmpire').textContent = '🏛️ ' + t('ui.empire');
  $('btnArmies').textContent = '⚔️ ' + t('ui.armiesTab');
  $('btnStats').textContent = '📊';
  $('btnStats').title = t('ui.statsTitle');
}

// petit résumé du trait d'une nation (affiché dans le sélecteur)
export function traitLabel(civ) {
  if (!civ.trait) return '';
  const M = { goldPct: '🪙', sciPct: '🔬', prodPct: '⚒️', culPct: '🎭', unitCostPct: '🎖️', warSupport: '⚔️', healBonus: '➕', moveBonus: '🐎' };
  const parts = Object.entries(civ.trait)
    .filter(([k, v]) => typeof v === 'number' && M[k])
    .map(([k, v]) => `${M[k]}${v > 0 ? '+' : ''}${v}${k.endsWith('Pct') ? '%' : ''}`);
  return parts.length ? ` (${parts.join(' ')})` : '';
}

export function fillSetupOptions() {
  const civSel = $('selCiv');
  civSel.innerHTML = '';
  for (const civ of CIVS) {
    const o = document.createElement('option');
    o.value = civ.id;
    o.textContent = `${t(civ.key)} — ${civ.leader}${traitLabel(civ)}`;
    civSel.appendChild(o);
  }
  const fill = (sel, entries) => {
    sel.innerHTML = '';
    for (const [value, label] of entries) {
      const o = document.createElement('option');
      o.value = value; o.textContent = label;
      sel.appendChild(o);
    }
  };
  fill($('selSize'), Object.entries(MAP_SIZES).map(([k, v]) => [k, t(v.key)]));
  $('selSize').value = 'medium';
  fill($('selType'), MAP_TYPES.map((m) => [m, t('map.' + m)]));
  fill($('selAI'), Array.from({ length: 15 }, (_, i) => [i + 1, String(i + 1)]));
  $('selAI').value = '3';
  fill($('selRes'), Object.keys(RESOURCE_LEVELS).map((k) => [k, t('res.' + k)]));
  $('selRes').value = 'normal';
  fill($('selDiff'), [['chieftain', t('diff.chieftain')], ['prince', t('diff.prince')], ['emperor', t('diff.emperor')]]);
  $('selDiff').value = 'prince';
  fill($('selSpeed'), Object.entries(GAME_SPEEDS).map(([k, v]) => [k, t(v.key)]));
  $('selSpeed').value = 'normal';
}

export function showScreen(id) {
  for (const s of ['mainMenu', 'setupScreen', 'gameScreen']) {
    $(s).classList.toggle('hidden', s !== id);
  }
}

// ---------- Partie ----------

export function startNewGame() {
  game = createGame({
    playerCiv: $('selCiv').value,
    mapSize: $('selSize').value,
    mapType: $('selType').value,
    aiCount: parseInt($('selAI').value, 10),
    resources: $('selRes').value,
    difficulty: $('selDiff').value,
    speed: $('selSpeed').value,
  });
  enterGame();
}

export function enterGame() {
  resetMapCache(); // nouvelle carte : le cache du monde repart de zéro
  showScreen('gameScreen');
  for (const id of ['gameOver', 'pauseMenu', 'proposalModal', 'audiencePanel', 'battlePanel', 'cbModal', 'armiesPanel']) {
    $(id).classList.add('hidden');
  }
  hideTechPanel();
  hideDiplomacyPanel();
  hideEmpirePanel();
  view = { selectedUnit: null, selectedCity: null, selectedDistrict: null, placingTiles: null };
  placing = null; audience = null; battle = null;
  resizeCanvas();
  camera = createCamera(canvas);
  const firstUnit = game.units.find((u) => u.owner === 0);
  if (firstUnit) centerCameraOn(camera, firstUnit.col, firstUnit.row);
  camera.zoom = 1.1;
  refreshUI();
  selectNextIdleUnit();
}

export function endTurn() {
  if (game.over || battle) return;
  view.selectedUnit = null;
  cancelPlacement();
  game.pendingBattles = [];
  processPlayerEndTurn(game, 0);
  for (const p of game.players) {
    if (p.isHuman || !p.alive) continue;
    startPlayerTurn(game, p.id);
    takeAITurn(game, p);
    processPlayerEndTurn(game, p.id);
  }
  for (const p of game.players) checkElimination(game, p.id);
  diploTurn(game);
  game.turn++;
  startPlayerTurn(game, 0);
  runAutomation(game); // éclaireurs et ouvriers en ⚙️ Auto
  flushNotifications();
  const result = checkGameOver(game);
  refreshUI();
  if (result) {
    showGameOver(game, result, () => { showScreen('mainMenu'); game = null; });
    return;
  }
  // je me fais attaquer : une bataille tactique s'ouvre pour la défense
  if (openPendingBattle()) return;
  finishEndTurn();
}

// suite du tour, après une éventuelle bataille défensive ou audience
export function finishEndTurn() {
  autoSave();
  if (openPendingBattle()) return;
  const due = audienceDueNow(game, 0);
  if (due) { openAudience(due); return; }
  showNextProposal();
  const human = game.players[0];
  if (!human.research && availableTechs(human).length && game.cities.some((c) => c.owner === 0)) {
    openTechPanel();
  }
  selectNextIdleUnit();
}

export function showNextProposal() {
  if (!game || !game.pendingProposals.length) return;
  const proposal = game.pendingProposals.shift();
  if (!game.players[proposal.from].alive) { showNextProposal(); return; }
  showProposal(game, proposal, (accepted) => {
    resolveProposal(game, proposal, accepted);
    flushNotifications();
    refreshUI();
    showNextProposal();
  });
}

export function itemName(kind, id) {
  const def = kind === 'unit' ? UNIT_TYPES[id] : kind === 'wonder' ? WONDERS[id] : kind === 'district' ? DISTRICTS[id] : BUILDINGS[id];
  return `${def.icon} ${t(def.key)}`;
}

export function cityName(cityId) {
  const city = game.cities.find((c) => c.id === cityId);
  return city ? city.name : '?';
}

export function flushNotifications() {
  for (const n of game.notifications) {
    setNotifyCtx(n.type, game.turn);
    if (n.type === 'war' && (n.a === 0 || n.b === 0)) {
      notify(t('ui.warDeclared', { a: t(civOf(game.players[n.a]).key), b: t(civOf(game.players[n.b]).key) }), 'bad');
    } else if (n.type === 'unitKilled' && n.owner === 0) {
      notify(t('ui.unitKilled', { unit: t(UNIT_TYPES[n.unitType].key) }), 'bad');
    } else if (n.type === 'cityCaptured') {
      if (n.from === 0) notify(t('ui.cityLost', { city: cityName(n.cityId) }), 'bad');
      else if (n.to === 0) notify(t('ui.cityCaptured', { city: cityName(n.cityId) }), 'good');
    } else if (n.type === 'civDestroyed') {
      notify(t('ui.civDestroyed', { civ: t(civOf(game.players[n.playerId]).key) }), 'bad');
    } else if (n.type === 'newCity' && n.owner === 0) {
      notify(t('ui.newCity', { city: cityName(n.cityId) }), 'good');
    } else if (n.type === 'prodDone' && n.owner === 0) {
      notify(t('ui.prodDone', { city: cityName(n.cityId), item: itemName(n.kind, n.id) }), 'good');
    } else if (n.type === 'cityGrew' && n.owner === 0) {
      notify(t('ui.cityGrew', { city: cityName(n.cityId), n: n.pop }));
    } else if (n.type === 'techDone' && n.playerId === 0) {
      notify(t('ui.techDone', { tech: t('tech.' + n.techId) }), 'good');
    } else if (n.type === 'sideDone' && n.playerId === 0) {
      notify(t('ui.sideDone', { tech: t(SIDE_TECHS[n.techId].key) }), 'good');
    } else if (n.type === 'newEra' && n.playerId === 0) {
      notify(t('ui.newEra', { era: t('era.' + ERAS[n.era]) }), 'good');
    } else if (n.type === 'wonderBuilt') {
      notify(t('ui.wonderBuilt', {
        civ: t(civOf(game.players[n.owner]).key),
        wonder: itemName('wonder', n.id),
      }), n.owner === 0 ? 'good' : '');
    } else if (n.type === 'wonderTaken' && n.owner === 0) {
      notify(t('ui.wonderTaken', { wonder: itemName('wonder', n.id) }), 'bad');
    } else if (n.type === 'nwFound' && n.playerId === 0) {
      notify(t('ui.nwFound', { wonder: `${NATURAL_WONDERS[n.id].icon} ${t(NATURAL_WONDERS[n.id].key)}` }), 'good');
    } else if (n.type === 'peace' && (n.a === 0 || n.b === 0)) {
      notify(t('ui.peaceSigned', { a: t(civOf(game.players[n.a]).key), b: t(civOf(game.players[n.b]).key) }), 'good');
    } else if (n.type === 'treatySigned' && (n.a === 0 || n.b === 0)) {
      const other = n.a === 0 ? n.b : n.a;
      notify(t('ui.treatySigned', { treaty: t('treaty.' + n.kind), civ: t(civOf(game.players[other]).key) }), 'good');
    } else if (n.type === 'promoReady') {
      notify(t('ui.promoReady', { name: n.name || t(UNIT_TYPES[n.unitType].key) }), 'good');
    } else if (n.type === 'eraPick' && n.playerId === 0) {
      showEraPickModal(game, (pick) => { applyEraPick(game, game.players[0], pick); refreshUI(); });
    } else if (n.type === 'districtEvolved' && n.owner === 0) {
      notify(t('ui.districtEvolved', { dist: t(DISTRICTS[n.district].key), n: n.level }), 'good');
    } else if (n.type === 'placeAction' && n.owner === 0) {
      notify(t('place.' + n.action + '.done'), 'good');
    } else if (n.type === 'firstContact') {
      notify(t('ui.firstContact', { civ: t(civOf(game.players[n.who]).key) }), 'good');
    } else if (n.type === 'materialsShort') {
      notify(t('ui.materialsShort', { n: n.n }), 'bad');
    } else if (n.type === 'fundOpened') {
      notify(t('ui.fundOpened', { civ: t(civOf(game.players[n.owner]).key) }), 'good');
    } else if (n.type === 'fundDelivered') {
      notify(t('ui.fundDelivered', { city: n.city }), 'good');
    } else if (n.type === 'fundPaid') {
      notify(t('ui.fundPaid', { n: n.amount, inv: n.invested }), 'good');
    } else if (n.type === 'fundRefunded') {
      notify(t('ui.fundRefunded', { n: n.invested }), 'bad');
    } else if (n.type === 'loanRepaid' && (n.to === 0 || n.from === 0)) {
      notify(t('ui.loanRepaid'), 'good');
    } else if (n.type === 'loanDefault' && n.from === 0) {
      notify(t('ui.loanDefaultThem', { civ: t(civOf(game.players[n.to]).key) }), 'bad');
    } else if (n.type === 'loanDefault' && n.to === 0) {
      notify(t('ui.loanDefaultYou'), 'bad');
    } else if (n.type === 'bankruptcy') {
      notify(t('ui.bankruptcy'), 'bad');
    } else if (n.type === 'lawRepealed' && n.playerId === 0) {
      notify(t('ui.lawRepealed', { law: t('law.' + n.law) }), 'bad');
    } else if (n.type === 'lawVoted' && n.playerId === 0) {
      const lawKey = 'law.' + n.law;
      if (n.passed) notify(t('ui.lawPassed', { law: t(lawKey) }), 'good');
      else notify(t('ui.lawRejected', { law: t(lawKey) }) + (n.score != null ? ` (${n.score}/${n.threshold})` : ''), 'bad');
    } else if (n.type === 'unrest' && n.playerId === 0) {
      notify(t('ui.unrest'), 'bad');
    } else if (n.type === 'edictLapsed') {
      notify(t('ui.edictLapsed.' + n.why, { e: t(EDICTS[n.edict].key) }), 'bad');
    } else if (n.type === 'facCrisis' && n.playerId === 0) {
      notify(t('ui.facCrisis.' + n.f), 'bad');
    } else if (n.type === 'demandNew') {
      const c = game.cities.find((c2) => c2.id === n.cityId);
      if (c) notify(t('ui.demandNew', { city: c.name, d: demandText(game, n.demand) }), '');
    } else if (n.type === 'demandMet') {
      const c = game.cities.find((c2) => c2.id === n.cityId);
      if (c) notify(t('ui.demandMet', { city: c.name }), 'good');
    } else if (n.type === 'attach') {
      notify(t('ui.attach', { city: n.city, n: n.n }), 'good');
    } else if (n.type === 'figureRise' || n.type === 'figureDeath') {
      const def = FIGURES[n.key];
      notify(t(n.type === 'figureRise' ? 'ui.figureRise' : 'ui.figureDeath',
        { name: t(def.key), fac: t(FACTIONS[def.fac].key) }), n.type === 'figureRise' ? 'good' : 'bad');
    } else if (n.type === 'regimeCrisis') {
      if (n.playerId !== 0) continue;
      const key = n.f === 'pop' ? (n.detail ? 'ui.crisis.pop' : 'ui.crisis.popPlain')
        : n.f === 'mil' ? (n.detail ? 'ui.crisis.mil' : 'ui.crisis.milPlain')
        : 'ui.crisis.' + n.f;
      notify(t(key, { city: n.detail }), 'bad');
    } else if (n.type === 'doctrine') {
      notify(t('ui.doctrine', { name: t(DOCTRINES[n.id].key) }), 'good');
    } else if (n.type === 'deed') {
      notify(t('ui.deed.' + n.deed, { n: n.amount }), 'good');
    } else if (n.type === 'blockade') {
      if (n.playerId !== 0) continue;
      notify(t('ui.blockade', { n: n.n, civ: t(civOf(game.players[n.by]).key), lost: n.lost }), 'bad');
    } else if (n.type === 'summitOpened') {
      const def = PACT_KINDS[n.kind];
      notify(t('ui.summitOpened', { civ: t(civOf(game.players[n.founder]).key), pact: def.icon + ' ' + t(def.key) }), 'good');
    } else if (n.type === 'summitJoined') {
      notify(t('ui.summitJoined', { civ: t(civOf(game.players[n.who]).key) }), 'good');
    } else if (n.type === 'summitDone') {
      const def = PACT_KINDS[n.kind];
      notify(t(n.ok ? 'ui.summitOk' : 'ui.summitFail', { pact: t(def.key), n: n.n }), n.ok ? 'good' : 'bad');
    } else if (n.type === 'secessionWarn') {
      notify(t('ui.secessionWarn', { city: n.city, n: n.left }), 'bad');
    } else if (n.type === 'secession' && n.from === 0) {
      notify(t('ui.secessionLost', { city: n.city, civ: t(civOf(game.players[n.to]).key) }), 'bad');
    } else if (n.type === 'secession' && n.to === 0) {
      notify(t('ui.secessionGain', { city: n.city, civ: t(civOf(game.players[n.from]).key) }), 'good');
    } else if (n.type === 'demandFail') {
      const c = game.cities.find((c2) => c2.id === n.cityId);
      if (c) notify(t('ui.demandFail', { city: c.name }), 'bad');
    } else if (n.type === 'govChanged' && n.playerId === 0) {
      notify(t('ui.govChanged', { gov: t('gov.' + n.gov) }), 'good');
    } else if (n.type === 'govChanged') {
      notify(t('ui.govChangedOther', { civ: t(civOf(game.players[n.playerId]).key), gov: t('gov.' + n.gov) }));
    } else if (n.type === 'coup' && n.playerId === 0) {
      notify(t('ui.coup'), 'bad');
    } else if (n.type === 'ladderSigned' && (n.a === 0 || n.b === 0)) {
      const other = n.a === 0 ? n.b : n.a;
      notify(t('ui.ladderSigned', { res: t('ladderCat.' + n.cat), civ: t(civOf(game.players[other]).key) }), 'good');
    } else if (n.type === 'allianceSigned' && (n.a === 0 || n.b === 0)) {
      const other = n.a === 0 ? n.b : n.a;
      notify(t('ui.allianceSigned', { civ: t(civOf(game.players[other]).key) }), 'good');
    } else if (n.type === 'unionSigned' && (n.a === 0 || n.b === 0)) {
      const other = n.a === 0 ? n.b : n.a;
      notify(t('ui.unionSigned', { civ: t(civOf(game.players[other]).key) }), 'good');
    } else if (n.type === 'plotDone' && n.visibleTo === 0) {
      notify(t('ui.plotDone', { civ: t(civOf(game.players[n.to]).key), plot: t('plot.' + n.plotId) }), 'good');
    } else if (n.type === 'plotDiscovered' && n.from === 0) {
      notify(t('ui.plotDiscovered', { civ: t(civOf(game.players[n.to]).key) }), 'bad');
    } else if (n.type === 'plotDiscovered' && n.to === 0) {
      notify(t('ui.plotSuffered', { civ: t(civOf(game.players[n.from]).key), plot: t('plot.' + n.plotId) }), 'bad');
    } else if (n.type === 'pactFounded' && (n.members.includes(0) || n.target === 0)) {
      if (n.target === 0) notify(t('ui.pactSanctionedYou', { pact: t(PACT_KINDS[n.kind].key) }), 'bad');
      else notify(t('ui.pactFounded', { pact: t(PACT_KINDS[n.kind].key) }), 'good');
    } else if (n.type === 'pactJoined' && n.members.includes(0)) {
      notify(t('ui.pactJoined', { civ: t(civOf(game.players[n.who]).key), pact: t(PACT_KINDS[n.kind].key) }), 'good');
    } else if (n.type === 'pactBroken' && n.members.includes(0)) {
      notify(t('ui.pactBroken'), 'bad');
    } else if (n.type === 'jointTechDone' && n.playerId === 0) {
      notify(t('ui.jointTechDone', { tech: t('tech.' + n.techId) }), 'good');
    } else if (n.type === 'embassyBuilt') {
      notify(t('ui.embassyBuilt'), 'good');
    } else if (n.type === 'nukeReady' && n.owner === 0) {
      notify(t('ui.nukeReady', { n: game.players[0].nukes || 0 }), 'good');
    } else if (n.type === 'nukeStrike') {
      notify(t('ui.nukeStrike', { city: cityName(n.cityId) }), n.victim === 0 ? 'bad' : '');
    } else if (n.type === 'districtReady' && n.owner === 0) {
      notify(t('ui.districtReady', { dist: itemName('district', n.district), city: cityName(n.cityId) }), 'good');
    } else if (n.type === 'districtDestroyed' && n.owner === 0) {
      notify(t('ui.districtDestroyed', { dist: itemName('district', n.district) }), 'bad');
    } else if (n.type === 'districtAttacked' && n.owner === 0) {
      notify(t('ui.attackDistrict', { dist: t(DISTRICTS[n.district].key) }), 'bad');
    } else if (n.type === 'armiesDelivered' && n.to === 0) {
      notify(t('ui.armiesDelivered', { civ: t(civOf(game.players[n.from]).key) }), 'good');
    } else if (n.type === 'audienceToday') {
      notify(t('ui.audienceToday', { civ: t(civOf(game.players[n.withPlayer]).key) }), 'good');
    }
  }
  game.notifications = [];
}

export function selectNextIdleUnit() {
  const idle = game.units.find((u) => u.owner === 0 && u.moves > 0 && !u.path && !u.fortified && !u.acted && !u.auto);
  if (idle) {
    view.selectedUnit = idle;
    view.selectedCity = null;
    view.selectedDistrict = null;
    centerCameraOn(camera, idle.col, idle.row);
  }
  refreshUI();
}

// ---------- Ce qui demande votre attention ----------

// Au plus trois cartes, triées par urgence. Chacune mène directement
// à l'endroit où l'on décide : une carte = un clic = un geste.
export function attentionItems() {
  const out = [];
  const player = game.players[0];
  const mine = game.cities.filter((c) => c.owner === 0);

  // 1. une ville se révolte : les rendements s'effondrent
  const revolt = mine.find((c) => cityInUnrest(game, c));
  if (revolt) {
    out.push({
      icon: '🔥', tone: 'bad',
      title: t('ui.att.unrest', { city: revolt.name }),
      desc: t('ui.att.unrestD'),
      act: () => focusCity(revolt),
    });
  }

  // 2. le trésor se vide
  let income = 0;
  for (const c of mine) income += cityYields(game, c).gold;
  const net = Math.round(income + tradeNetworkGold(game, 0) - upkeepOf(game, 0));
  if (net < 0 && player.gold < -net * 10) {
    out.push({
      icon: '🪙', tone: 'bad',
      title: t('ui.att.deficit', { n: net }),
      desc: t('ui.att.deficitD'),
      act: () => openEmpire(),
    });
  }

  // 3. les savants attendent
  if (!player.research && availableTechs(player).length && mine.length) {
    out.push({
      icon: '🔬', tone: 'warn',
      title: t('ui.att.research'),
      desc: t('ui.att.researchD'),
      act: () => openTechPanel(),
    });
  }

  // 4. villes sans production
  const idleCities = mine.filter((c) => !c.production && !(c.queue || []).length);
  if (idleCities.length === 1) {
    out.push({
      icon: '🏙️', tone: 'warn',
      title: t('ui.att.city', { city: idleCities[0].name }),
      desc: t('ui.att.cityD'),
      act: () => focusCity(idleCities[0]),
    });
  } else if (idleCities.length > 1) {
    out.push({
      icon: '🏙️', tone: 'warn',
      title: t('ui.att.cities', { n: idleCities.length }),
      desc: t('ui.att.citiesD'),
      act: () => focusCity(idleCities[0]),
    });
  }

  // 5. un colon sans but : l'empire n'attend pas
  const settler = game.units.find((u) =>
    u.owner === 0 && u.type === 'settler' && u.moves > 0 && !u.path);
  if (settler) {
    out.push({
      icon: '⛺',
      title: t('ui.att.settler'),
      desc: t('ui.att.settlerD'),
      act: () => focusUnit(settler),
    });
  }

  // 6. une doctrine est à portée
  const doctrine = Object.keys(DOCTRINES).find((id) => canAdoptDoctrine(player, id));
  if (doctrine) {
    out.push({
      icon: '📜',
      title: t('ui.att.culture', { n: Math.floor(player.culture || 0) }),
      desc: t('ui.att.cultureD'),
      act: () => openEmpire(),
    });
  }

  // 7. une province attend d'être rattachée
  for (const c of mine) {
    const free = attachableTerritories(game, c).filter((tr) => canAttachTerritory(game, c, tr.id));
    if (free.length) {
      out.push({
        icon: '🗺️',
        title: t('ui.att.province', { city: c.name }),
        desc: t('ui.att.provinceD'),
        act: () => focusCity(c),
      });
      break;
    }
  }

  // 8. unités sans ordre
  const idleUnits = game.units.filter((u) =>
    u.owner === 0 && u.moves > 0 && !u.path && !u.fortified && !u.acted && !u.auto);
  if (idleUnits.length) {
    out.push({
      icon: '⚔️',
      title: idleUnits.length === 1 ? t('ui.att.unit') : t('ui.att.units', { n: idleUnits.length }),
      desc: t('ui.att.unitsD'),
      act: () => selectNextIdleUnit(),
    });
  }

  return out.slice(0, 3);
}

function focusCity(city) {
  view.selectedUnit = null;
  view.selectedDistrict = null;
  view.selectedCity = city;
  centerCameraOn(camera, city.col, city.row);
  refreshUI();
}

function focusUnit(unit) {
  view.selectedCity = null;
  view.selectedDistrict = null;
  view.selectedUnit = unit;
  centerCameraOn(camera, unit.col, unit.row);
  refreshUI();
}

// ---------- Interface ----------

export function refreshUI() {
  if (!game) return;
  invalidateFogCache();
  updateTopBar(game);
  renderAttention(attentionItems(), game.turn);
  // un fonds étranger est ouvert à l'investissement : le bouton Empire pulse
  $('btnEmpire').classList.toggle('attention', (game.funds || []).some((f) =>
    f.founder !== 0 && !f.done && game.turn <= f.openUntil && f.raised < f.cost));
  const unit = view.selectedUnit;
  if (unit && !game.units.includes(unit)) view.selectedUnit = null;
  showUnitPanel(game, view.selectedUnit, view.selectedUnit ? unitActions(view.selectedUnit) : [], {
    onRefresh: refreshUI,
    onRemoveLegion: (u, i) => { removeLegion(game, u, i); refreshUI(); },
    onRename: (u) => {
      const name = prompt(t('ui.renamePrompt'), u.name || '');
      if (name !== null) { u.name = name.trim() || null; refreshUI(); }
    },
    onPromote: (u, id) => { if (applyPromotion(game, u, id)) refreshUI(); },
  });
  showCityPanel(game, view.selectedCity, {
    onAttach: (city, terrId) => { attachTerritory(game, city, terrId); refreshUI(); },
    onChooseProduction: (opt) => {
      if (opt.kind === 'wonder') { startWonderPlacement(opt, view.selectedCity); return; }
      view.selectedCity.queue.push(opt);
      refreshUI();
    },
    onBuyProduction: (opt) => {
      if (buyProduction(game, view.selectedCity, opt)) flushNotifications();
      refreshUI();
    },
    onRemoveFromQueue: (i) => {
      view.selectedCity.queue.splice(i, 1);
      if (i === 0) view.selectedCity.prodStore = Math.round(view.selectedCity.prodStore * 0.5);
      refreshUI();
    },
    onExploit: (tile) => {
      if (exploitResource(game, tile, 0)) notify(t('ui.exploited', { res: t(RESOURCES[tile.resource].key) }), 'good');
      view.hintTile = null;
      refreshUI();
    },
    onHintTile: (tile) => { view.hintTile = tile ? [tile.col, tile.row] : null; },
    onToggleAuto: (city) => { city.autoBuild = !city.autoBuild; refreshUI(); },
    onClose: () => { view.selectedCity = null; view.hintTile = null; refreshUI(); },
  });
  if (view.selectedDistrict && !view.selectedDistrict.district) view.selectedDistrict = null;
  showDistrictPanel(game, view.selectedDistrict, {
    onChooseProduction: (opt) => {
      view.selectedDistrict.districtQueue.push(opt);
      refreshUI();
    },
    onRemoveFromQueue: (i) => {
      view.selectedDistrict.districtQueue.splice(i, 1);
      if (i === 0) view.selectedDistrict.districtProd = Math.round((view.selectedDistrict.districtProd || 0) * 0.5);
      refreshUI();
    },
    onBarricade: (tile) => {
      if (buildBarricade(game, tile, 0)) notify(t('ui.barricadeBuilt'), 'good');
      refreshUI();
    },
    onPlaceAction: (id, cityId) => {
      if (doPlaceAction(game, 0, id, cityId).ok) flushNotifications();
      refreshUI();
    },
    onOpenFund: (city) => {
      showFundModal(game, city, (target) => {
        if (openFund(game, 0, city.id, target).ok) {
          notify(t('ui.fundStarted', { b: t(BUILDINGS[target.id].key), city: city.name }), 'good');
          view.selectedDistrict = null;
        }
        refreshUI();
      });
    },
    onLaunchSite: (tile) => {
      if (buildLaunchSite(game, tile, 0)) notify(t('ui.launchSiteBuilt', { n: tile.launchSite }), 'good');
      refreshUI();
    },
    onLaunchNuke: (tile) => {
      const range = [6, 12, 20][(tile.launchSite || 1) - 1];
      const targets = game.cities.filter((c) => c.owner !== 0 &&
        hexDistance(tile.col, tile.row, c.col, c.row) <= range);
      if (!targets.length) { notify(t('ui.noNukeTarget'), 'bad'); return; }
      placing = { kind: 'nukeLaunch', tile };
      view.placingTiles = targets.map((c) => [c.col, c.row]);
      notify(t('ui.pickNukeTarget'));
      refreshUI();
    },
    onClose: () => { view.selectedDistrict = null; refreshUI(); },
  });
}

export function openTechPanel() {
  showTechPanel(game,
    (techId) => {
      setResearch(game, game.players[0], techId);
      hideTechPanel();
      refreshUI();
    },
    (sideId) => {
      setSideResearch(game, game.players[0], sideId);
      hideTechPanel();
      refreshUI();
    });
}

// ---------- Diplomatie ----------

export let diploState = { selected: null, tab: 'relations' };

export function openDiplomacy() {
  const refresh = () => showDiplomacyPanel(game, diploState, callbacks);
  const civName = (id) => t(civOf(game.players[id]).key);
  const callbacks = {
    onClose: () => hideDiplomacyPanel(),
    onSelect: (id) => { diploState.selected = id; refresh(); },
    onTab: (tab) => { diploState.tab = tab; refresh(); },
    onRequestAudience: (target) => {
      const result = requestAudience(game, 0, target);
      if (result.type === 'refused') notify(t('ui.audienceRefusedLetter', { civ: civName(target) }), 'bad');
      else if (result.type === 'now') {
        notify(t('ui.audienceNow', { civ: civName(target) }), 'good');
        hideDiplomacyPanel();
        const due = audienceDueNow(game, 0);
        if (due) { openAudience(due); return; }
      } else {
        notify(t('ui.audienceScheduled', { civ: civName(target), t: result.turn }), 'good');
      }
      refresh();
    },
    onDeclareWar: (target) => {
      showCasusBelliModal(game, target, (cb) => {
        declareWar(game, 0, target, { cb });
        flushNotifications(); refreshUI(); refresh();
      });
    },
    onPlot: (target, plotId) => {
      const res = doPlot(game, 0, target, plotId);
      if (res.done) flushNotifications();
      refreshUI(); refresh();
    },
    // --- griefs (soutien à la guerre) ---
    onDemand: (g) => {
      const ok = pressDemand(game, g);
      notify(t(ok ? 'ui.demandAccepted' : 'ui.demandRefused', { civ: civName(g.vs) }), ok ? 'good' : 'bad');
      refreshUI(); refresh();
    },
    onRenounce: (g) => { renounceGrievance(game, g); refreshUI(); refresh(); },
    // --- commerce (marché fusionné) ---
    onLoan: (id, amount) => {
      const res = takeLoan(game, 0, id, amount);
      if (res.ok) notify(t('ui.loanTaken', { n: amount, civ: t(civOf(game.players[id]).key) }), 'good');
      else if (res.refused) notify(t('ui.loanRefused'), 'bad');
      else if (res.noCenter) notify(t('ui.needFinCenter'), 'bad');
      else if (res.poor) notify(t('ui.lenderPoor'), 'bad');
      else if (res.existing) notify(t('ui.loanExisting'), 'bad');
      refreshUI(); refresh();
    },
    onSell: (id, rid, qty) => { sellGood(game, 0, rid, qty); refreshUI(); refresh(); },
    onBuy: (id, rid, qty) => { buyGood(game, 0, rid, qty); refreshUI(); refresh(); },
    // --- traités : échelles ---
    onLadder: (id, cat, delta) => {
      const level = ladderLevel(game, id, cat) + delta;
      const res = setLadder(game, 0, id, cat, level);
      if (res && res.refused) notify(t('ui.dealRefused', { civ: civName(id) }), 'bad');
      flushNotifications(); refreshUI(); refresh();
    },
    // --- crise ---
    onPeace: (id) => {
      requestAudience(game, 0, id);
      const due = audienceDueNow(game, 0);
      if (due) { hideDiplomacyPanel(); openAudience(due); return; }
      notify(t('ui.audienceScheduled', { civ: civName(id), t: game.turn + 1 }), 'good');
      refresh();
    },
    // --- pactes multilatéraux ---
    onFoundPact: (kind, invitees, target) => {
      openSummit(game, 0, kind, { invitees, target });
      const res = { ok: false, summit: true };
      if (res && res.ok) { flushNotifications(); diploState.pactInvites = []; diploState.pactTarget = null; }
      else if (res && res.duplicate) notify(t('ui.pactDuplicate'), 'bad');
      else notify(t('ui.pactRefusedAll'), 'bad');
      refreshUI(); refresh();
    },
    onLeavePact: (pact) => {
      leavePact(game, pact, 0);
      refreshUI(); refresh();
    },
    onInvitePact: (pact, inviteeId) => {
      const res = inviteToPact(game, pact, 0, inviteeId);
      if (res.ok) { flushNotifications(); }
      else notify(t('ui.pactInviteRefused', { civ: t(civOf(game.players[inviteeId]).key) }), 'bad');
      refreshUI(); refresh();
    },
    onUltimatum: (id) => {
      requestAudience(game, 0, id);
      const due = audienceDueNow(game, 0);
      if (due) { hideDiplomacyPanel(); openAudience(due); return; }
      refresh();
    },
  };
  refresh();
}

export function ladderLevel(game, id, cat) {
  const rel = relationOf(game, 0, id);
  return rel.ladders ? rel.ladders[cat] : 0;
}

// ---------- Audience ----------

export function openAudience(audienceRecord) {
  hideDiplomacyPanel();
  audience = {
    record: audienceRecord,
    withPlayer: audienceRecord.b,
    patience: 3,
    rep: null,
    dealType: null,
    dealsSigned: 0,
    offer: null,
    counter: null,
    evaluation: null,
    message: '',
  };
  renderAudience();
}

export function repDomain() {
  if (audience.rep === null) return 'all';
  const gov = GOVERNMENTS[game.players[audience.withPlayer].government];
  return gov.court[audience.rep].domain;
}

export function buildOffer(dealType) {
  const to = audience.withPlayer;
  if (dealType === 'buyArmy') return buildArmyOffer(game, 0, to, 1);
  if (dealType === 'peace') return buildPeaceTerms(game, 0, to);
  if (dealType === 'ultimatum') return { type: 'ultimatum', amount: 100 + game.turn };
  return { type: dealType };
}

export function renderAudience() {
  if (!audience) return;
  audience.evaluation = audience.offer
    ? evaluateDeal(game, 0, audience.withPlayer, audience.offer, repDomain())
    : null;
  showAudiencePanel(game, audience, {
    onPickRep: (i) => { audience.rep = i; renderAudience(); },
    onPickDeal: (dealType) => {
      audience.dealType = dealType;
      audience.offer = buildOffer(dealType);
      audience.counter = null;
      audience.message = '';
      renderAudience();
    },
    onSetArmies: (n) => {
      if (audience.offer && audience.offer.type === 'buyArmy') {
        audience.offer = buildArmyOffer(game, 0, audience.withPlayer, n, audience.offer.priceFactor);
      }
      renderAudience();
    },
    onAdjustGold: (delta) => {
      const o = audience.offer;
      if (!o) return;
      if (o.type === 'peace') o.gold = Math.max(-2000, Math.min(2000, o.gold + delta));
      if (o.type === 'ultimatum') o.amount = Math.max(50, o.amount + delta);
      renderAudience();
    },
    onToggleCities: () => {
      if (audience.offer && audience.offer.type === 'peace') {
        audience.offer.returnCities = !audience.offer.returnCities;
      }
      renderAudience();
    },
    onCycleInstallments: () => {
      const o = audience.offer;
      if (o && o.type === 'peace') {
        const cycle = [1, 3, 5, 10];
        o.installments = cycle[(cycle.indexOf(o.installments || 1) + 1) % cycle.length];
      }
      renderAudience();
    },
    onPropose: () => acceptOrNegotiate(false),
    onAcceptCounter: () => acceptOrNegotiate(true),
    onClose: endAudience,
  });
}

// réplique contextuelle du dirigeant selon sa personnalité et le verdict
export function leaderLine(verdict) {
  const other = game.players[audience.withPlayer];
  const key = `audience.say.${other.personality}.${verdict}`;
  const line = t(key, { civ: t(civOf(game.players[0]).key) });
  return line === key ? '' : ` « ${line} »`;
}

export const TREATY_DEALS = ['eco', 'sci', 'mil', 'defense', 'alliance', 'union'];

export function acceptOrNegotiate(isCounter) {
  const civName = t(civOf(game.players[audience.withPlayer]).key);
  const dealType = audience.dealType;
  const result = isCounter
    ? { verdict: 'accept' }
    : evaluateDeal(game, 0, audience.withPlayer, audience.offer, repDomain());
  if (result.verdict === 'accept') {
    const ok = applyDeal(game, 0, audience.withPlayer, audience.offer);
    if (ok && TREATY_DEALS.includes(dealType)) audience.dealsSigned = (audience.dealsSigned || 0) + 1;
    audience.message = (ok ? t('ui.dealAccepted', { civ: civName }) : t('ui.dealRefused', { civ: civName })) + leaderLine('accept');
    audience.offer = null; audience.dealType = null; audience.counter = null;
    flushNotifications();
  } else if (result.verdict === 'counter' && result.counter) {
    audience.counter = result.counter;
    audience.offer = result.counter;
    audience.patience -= 1;
    audience.message = t('ui.dealCountered', { civ: civName }) + leaderLine('counter');
  } else {
    audience.patience -= 1;
    audience.message = t('ui.dealRefused', { civ: civName }) + leaderLine('refuse');
  }
  if (audience.patience <= 0) {
    audience.message = t('ui.audienceOver');
    endAudience();
    return;
  }
  renderAudience();
  refreshUI();
}

export function endAudience() {
  if (audience) closeAudience(game, audience.record);
  audience = null;
  hideAudiencePanel();
  refreshUI();
  // d'autres audiences prévues ce tour ? on les enchaîne au lieu de les repousser
  const due = audienceDueNow(game, 0);
  if (due) { openAudience(due); return; }
  showNextProposal();
}

// ---------- Bataille tactique (plateau hexagonal) ----------

export function openBattle(attacker, target, fromDefense = false) {
  battle = createBattle(game, attacker, target);
  if (!battle) return;
  battle.fromDefense = fromDefense;
  battle.selected = null; battle.reach = null;
  battle.log.push(t('ui.battleHint'));
  renderBattle();
}

// ouvre la prochaine bataille où le joueur est attaqué (défense). true si ouverte.
export function openPendingBattle() {
  const list = game.pendingBattles || [];
  while (list.length) {
    const b = list.shift();
    const atk = game.units.find((u) => u.id === b.attackerId);
    const def = game.units.find((u) => u.id === b.defenderId);
    if (atk && def && isArmy(atk) && isArmy(def)) {
      centerCameraOn(camera, def.col, def.row);
      openBattle(atk, def, true);
      return true;
    }
  }
  return false;
}

// avance d'une manche : IA adverse puis fin de manche
export function battleNextRound() {
  battle.selected = null; battle.reach = null;
  const enemySide = battle.humanSide === 0 ? 1 : 0;
  runBattleAI(battle, enemySide);
  endBattleRound(battle);
  if (battle.over) finishBattle();
  else renderBattle();
}

export function battleAuto() {
  while (!battle.over) {
    runBattleAI(battle, 0);
    runBattleAI(battle, 1);
    endBattleRound(battle);
  }
  finishBattle();
}

export function finishBattle() {
  applyBattleResult(game, battle);
  const aWon = alive(battle, 0).length > 0;
  battle.log.push(aWon ? t('ui.battleWon') : t('ui.battleLost'));
  battle.selected = null; battle.reach = null;
  flushNotifications();
  renderBattle();
  refreshUI();
}

export function computeReach(pawn) {
  const out = [];
  for (let r = 0; r < battle.board.h; r++) for (let c = 0; c < battle.board.w; c++) {
    if (pawnCanReach(battle, pawn, c, r)) out.push([c, r]);
  }
  return out;
}

// clic sur le plateau : sélection / déplacement / attaque
export function handleBattleClick(sx, sy) {
  if (!battle || battle.over) return;
  const [col, row] = boardHexAt(sx, sy);
  const clicked = battle.pawns.find((p) => p.hp > 0 && p.col === col && p.row === row);

  // clic sur un pion ennemi à portée du pion sélectionné → attaque
  if (battle.selected && clicked && clicked.side !== battle.humanSide) {
    if (pawnTargets(battle, battle.selected).includes(clicked)) {
      pawnAttack(battle, battle.selected, clicked);
      battle.selected = null; battle.reach = null;
      renderBattle();
      return;
    }
  }
  // clic sur un de nos pions → sélection
  if (clicked && clicked.side === battle.humanSide && !clicked.isCity && !clicked.acted) {
    battle.selected = clicked;
    battle.reach = computeReach(clicked);
    renderBattle();
    return;
  }
  // clic sur case atteignable → déplacement
  if (battle.selected && battle.reach && battle.reach.some(([c, r]) => c === col && r === row)) {
    pawnMove(battle, battle.selected, col, row);
    battle.selected = null; battle.reach = null;
    renderBattle();
    return;
  }
  battle.selected = null; battle.reach = null;
  renderBattle();
}

export function renderBattle() {
  if (!battle) return;
  showBattlePanel(game, battle, {
    onFormation: (id) => { battle.formation[battle.humanSide] = id; renderBattle(); },
    onNextRound: battleNextRound,
    onAuto: battleAuto,
    onClose: () => {
      const wasDefense = battle.fromDefense;
      battle = null;
      hideBattlePanel();
      refreshUI();
      const result = checkGameOver(game);
      if (result) { showGameOver(game, result, () => { showScreen('mainMenu'); game = null; }); return; }
      if (wasDefense) finishEndTurn(); // reprendre la fin du tour
    },
  });
}

// ---------- Onglet Armées ----------

export function openArmies() {
  showArmiesPanel(game, {
    onClose: () => hideArmiesPanel(),
    onSelect: (unit) => {
      hideArmiesPanel();
      view.selectedUnit = unit; view.selectedCity = null; view.selectedDistrict = null;
      centerCameraOn(camera, unit.col, unit.row);
      refreshUI();
    },
  });
}

// ---------- Empire (projets, décrets, guerres) ----------

export function openEmpire() {
  const refresh = () => showEmpirePanel(game, callbacks);
  const callbacks = {
    onClose: () => hideEmpirePanel(),
    onEnact: (id) => {
      if (enactDecree(game, game.players[0], id)) refreshUI();
      refresh();
    },
    onInvestFund: (fundId, amount) => {
      const r = investInFund(game, 0, fundId, amount);
      if (r.ok) notify(t('ui.fundInvested', { n: r.amount }), 'good');
      refreshUI(); refresh();
    },
    onProject: (districtId, city) => {
      hideEmpirePanel();
      startPlacement(districtId, city);
    },
    onChangeGov: (govId) => {
      if (changeGovernment(game, game.players[0], govId)) flushNotifications();
      refreshUI(); refresh();
    },
    onLaw: (cat, lawId, lobby) => {
      const res = enactLaw(game, game.players[0], cat, lawId, lobby);
      if (res.ok || res.rejected) flushNotifications();
      refreshUI(); refresh();
    },
    onDismissFigure: (key) => {
      const def = FIGURES[key];
      if (dismissFigure(game, game.players[0], key).ok) {
        notify(t('ui.figureDismissed', { name: t(def.key), fac: t(FACTIONS[def.fac].key) }), 'bad');
      }
      refreshUI(); refresh();
    },
    onDoctrine: (id) => {
      const res = adoptDoctrine(game, game.players[0], id);
      if (res.ok) notify(t('ui.doctrine', { name: t(DOCTRINES[id].key) }), 'good');
      refreshUI(); refresh();
    },
    onToggleEdict: (id) => {
      const st = toggleEdict(game, game.players[0], id);
      if (st.ok) notify(t(st.off ? 'ui.edictOff' : 'ui.edictOn', { e: t(EDICTS[id].key) }), st.off ? '' : 'good');
      refreshUI(); refresh();
    },
  };
  refresh();
}

// mode placement : quartiers (projets) et merveilles (choix de la case)
export function startPlacement(districtId, city) {
  const tiles = validDistrictTiles(game, city, districtId);
  if (!tiles.length) { notify(t('ui.noCityAvailable')); return; }
  placing = { kind: 'district', id: districtId, city };
  view.placingTiles = tiles.map((tl) => [tl.col, tl.row]);
  view.selectedUnit = null; view.selectedCity = null; view.selectedDistrict = null;
  centerCameraOn(camera, city.col, city.row);
  notify(t('ui.placementMode', { dist: t(DISTRICTS[districtId].key) }));
  refreshUI();
}

export function startWonderPlacement(opt, city) {
  const tiles = validWonderTiles(game, city);
  if (!tiles.length) { // pas de case libre : file quand même, placement auto
    city.queue.push(opt);
    refreshUI();
    return;
  }
  placing = { kind: 'wonder', id: opt.id, city, opt };
  view.placingTiles = tiles.map((tl) => [tl.col, tl.row]);
  view.selectedUnit = null; view.selectedDistrict = null;
  centerCameraOn(camera, city.col, city.row);
  notify(t('ui.placeWonder', { wonder: t(WONDERS[opt.id].key) }));
  refreshUI();
}

export function cancelPlacement() {
  placing = null;
  view.placingTiles = null;
}

export function tryPlaceAt(col, row) {
  if (!placing) return false;
  const valid = view.placingTiles.some(([c, r]) => c === col && r === row);
  if (!valid) { cancelPlacement(); refreshUI(); return true; }
  const tile = tileAt(game, col, row);
  if (placing.kind === 'nukeDrop') {
    const city = cityAt(game, col, row);
    if (city && dropNuke(game, placing.unit, city)) flushNotifications();
    cancelPlacement(); refreshUI(); return true;
  }
  if (placing.kind === 'nukeLaunch') {
    const city = cityAt(game, col, row);
    if (city && launchNuke(game, placing.tile, 0, city)) flushNotifications();
    cancelPlacement(); refreshUI(); return true;
  }
  if (placing.kind === 'district') {
    const turns = districtBuildTurns(game, placing.city, tile, placing.id);
    if (startDistrictConstruction(game, placing.city, tile, placing.id)) {
      notify(t('ui.districtPlaced', { dist: t(DISTRICTS[placing.id].key), n: turns }), 'good');
    } else {
      notify(t('ui.notEnoughPrestige', { n: districtPrestigeCost(placing.id) }), 'bad');
    }
  } else if (placing.kind === 'wonder') {
    placing.city.queue.push({ ...placing.opt, site: { col, row } });
    view.selectedCity = placing.city;
  }
  cancelPlacement();
  refreshUI();
  return true;
}

// ---------- Actions d'unité ----------

export function unitActions(unit) {
  const actions = [];
  if (unit.type === 'settler') {
    actions.push({
      label: '🏛️ ' + t('ui.foundCity'),
      disabled: !canFoundCity(game, unit.col, unit.row, unit.owner) || unit.moves <= 0,
      onClick: () => {
        const city = foundCity(game, unit);
        if (city) {
          view.selectedUnit = null;
          flushNotifications();
          selectNextIdleUnit();
        } else if (!canFoundCity(game, unit.col, unit.row)) {
          notify(t('ui.cannotSettleHere'));
        } else {
          notify(t('ui.cityCapReached', { n: cityCap(game, game.players[0]) }), 'bad');
        }
        refreshUI();
      },
    });
  }
  if (unit.type === 'worker' && !unit.working) {
    for (const impId of improvementOptions(game, unit)) {
      const imp = IMPROVEMENTS[impId];
      actions.push({
        label: `${imp.icon} ${t(imp.key)} (${imp.turns})`,
        disabled: unit.moves <= 0,
        onClick: () => {
          startImprovement(game, unit, impId);
          view.selectedUnit = null;
          selectNextIdleUnit();
        },
      });
    }
    for (const kind of workerRoadOptions(game, unit)) {
      actions.push({
        label: kind === 'rail' ? '🛤️ ' + t('ui.buildRail') : '🛣️ ' + t('ui.buildRoad'),
        disabled: unit.moves <= 0,
        onClick: () => {
          startRoadWork(game, unit, kind);
          view.selectedUnit = null;
          selectNextIdleUnit();
        },
      });
    }
    for (const distId of workerDistrictOptions(game, unit)) {
      const dist = DISTRICTS[distId];
      actions.push({
        label: `🏗️ ${dist.icon} ${t(dist.key)} (${districtPrestigeCost(distId)}✦)`,
        disabled: unit.moves <= 0,
        onClick: () => {
          if (startDistrictWork(game, unit, distId)) {
            view.selectedUnit = null;
            selectNextIdleUnit();
          } else {
            notify(t('ui.notEnoughPrestige', { n: districtPrestigeCost(distId) }), 'bad');
          }
        },
      });
    }
  }
  // automatisation : éclaireurs et ouvriers
  if (unit.type === 'worker' || unit.type === 'scout') {
    actions.push({
      label: (unit.auto ? '✓ ' : '') + '⚙️ ' + t('ui.auto'),
      onClick: () => {
        unit.auto = !unit.auto;
        if (unit.auto) { view.selectedUnit = null; selectNextIdleUnit(); }
        else refreshUI();
      },
    });
  }
  // moderniser les légions obsolètes (en territoire ami)
  if (isArmy(unit)) {
    const ups = upgradableLegions(game, unit);
    if (ups.length) {
      const cost = upgradeCost(game, unit);
      const tile0 = tileAt(game, unit.col, unit.row);
      actions.push({
        label: `⬆️ ${t('ui.upgradeArmy', { n: cost })}`,
        disabled: game.players[0].gold < cost || !tile0 || tile0.owner !== 0 || unit.moves <= 0,
        onClick: () => {
          if (upgradeArmy(game, unit)) notify(t('ui.upgraded'), 'good');
          refreshUI();
        },
      });
    }
  }
  // bombardiers : larguer une bombe du stock sur une ville dans le rayon
  if (isArmy(unit) && unit.legions.includes('bomber') && (game.players[0].nukes || 0) > 0) {
    actions.push({
      label: `☢️ ${t('ui.dropNuke', { n: game.players[0].nukes })}`,
      disabled: (unit.sorties || 0) <= 0,
      onClick: () => {
        const targets = game.cities.filter((c) => c.owner !== 0 &&
          canAirStrike(game, unit, c.col, c.row));
        if (!targets.length) { notify(t('ui.noNukeTarget'), 'bad'); return; }
        placing = { kind: 'nukeDrop', unit };
        view.placingTiles = targets.map((c) => [c.col, c.row]);
        notify(t('ui.pickNukeTarget'));
        refreshUI();
      },
    });
  }
  const def = UNIT_TYPES[unit.type];
  if (!def.civilian) {
    actions.push({
      label: '🛡️ ' + t('ui.fortify'),
      disabled: unit.fortified,
      onClick: () => { unit.fortified = true; unit.acted = true; view.selectedUnit = null; selectNextIdleUnit(); },
    });
  }
  actions.push({
    label: '⏭️ ' + t('ui.skip'),
    onClick: () => { unit.acted = true; view.selectedUnit = null; selectNextIdleUnit(); },
  });
  actions.push({
    label: '🗑️ ' + t('ui.disband'),
    onClick: () => {
      game.units = game.units.filter((u) => u.id !== unit.id);
      view.selectedUnit = null;
      refreshUI();
    },
  });
  return actions;
}

// Ordre de déplacement / d'attaque vers une case.
export function issueOrder(unit, col, row) {
  if (unit.moves <= 0 && !unit.path) return;
  const targetUnit = unitAt(game, col, row);
  const targetCity = cityAt(game, col, row);
  const targetTile = tileAt(game, col, row);
  const visible = isVisible(game, game.players[0], col, row);

  // escadrilles : frappe dans le rayon, redéploiement sur base/ville — pas de marche
  if (UNIT_TYPES[unit.type].air) {
    if (placing && placing.kind === 'nukeDrop') return; // le ciblage gère le clic
    if (canAirStrike(game, unit, col, row) && visible &&
        ((targetUnit && targetUnit.owner !== 0) || (targetCity && targetCity.owner !== 0) ||
         (targetTile && targetTile.district && targetTile.owner > 0 && targetTile.owner !== 0))) {
      if (targetUnit && targetUnit.owner !== 0) declareWar(game, 0, targetUnit.owner);
      airStrike(game, unit, col, row);
      flushNotifications(); refreshUI();
      return;
    }
    if (canRebase(game, unit, col, row)) {
      rebaseAir(game, unit, col, row);
      refreshUI();
      return;
    }
    return; // une escadrille ne marche pas
  }

  // bataille en manches D'ABORD : deux armées adjacentes croisent le fer,
  // même si l'armée compte des archers (sinon le tir court-circuitait tout)
  if (targetUnit && targetUnit.owner !== 0 && visible &&
      isArmy(unit) && isArmy(targetUnit) &&
      hexDistance(unit.col, unit.row, col, row) === 1 && unit.moves > 0) {
    declareWar(game, 0, targetUnit.owner);
    flushNotifications();
    unit.acted = true;
    openBattle(unit, targetUnit);
    return;
  }

  const range = armyRange(unit);
  if (armyRangedStrength(unit) > 0 && range > 0 && visible && unit.moves > 0) {
    if (targetUnit && targetUnit.owner !== 0 && hexDistance(unit.col, unit.row, col, row) <= range) {
      rangedAttack(game, unit, targetUnit);
      flushNotifications();
      refreshUI();
      return;
    }
    if (targetCity && targetCity.owner !== 0 && hexDistance(unit.col, unit.row, col, row) <= range) {
      rangedAttackCity(game, unit, targetCity);
      flushNotifications();
      refreshUI();
      return;
    }
    if (targetTile && targetTile.district && targetTile.owner > 0 &&
        isAtWar(game, 0, targetTile.owner) &&
        hexDistance(unit.col, unit.row, col, row) <= range) {
      rangedAttackDistrictTile(game, unit, targetTile);
      flushNotifications();
      refreshUI();
      return;
    }
  }

  const path = findPath(game, unit, col, row);
  if (!path) return;
  unit.path = path;
  unit.acted = true;
  advanceAlongPath(game, unit);
  flushNotifications();
  // l'attaque du joueur au bout du chemin ouvre le plateau tactique sur-le-champ
  const pb = (game.pendingBattles || []).findIndex((b) => b.playerAttacks);
  if (pb !== -1) {
    const b = game.pendingBattles.splice(pb, 1)[0];
    const atk = game.units.find((u) => u.id === b.attackerId);
    const dfd = game.units.find((u) => u.id === b.defenderId);
    if (atk && dfd) { openBattle(atk, dfd); return; }
  }
  const result = checkGameOver(game);
  refreshUI();
  if (result) showGameOver(game, result, () => { showScreen('mainMenu'); game = null; });
}

// ---------- Entrées ----------

export let dragging = false, dragMoved = false, lastMouse = [0, 0];

export function setupInput() {
  // mini-carte : cliquer/glisser recentre la vue principale
  const mm = $('minimap');
  const mmJump = (e) => {
    if (!game || !camera) return;
    const rect = mm.getBoundingClientRect();
    const [col, row] = minimapToHex(game, mm, e.clientX - rect.left, e.clientY - rect.top);
    centerCameraOn(camera, col, row);
  };
  mm.addEventListener('mousedown', (e) => { e.stopPropagation(); mmJump(e); });
  mm.addEventListener('mousemove', (e) => { if (e.buttons === 1) mmJump(e); });

  canvas.addEventListener('mousedown', (e) => {
    dragging = true; dragMoved = false;
    lastMouse = [e.clientX, e.clientY];
  });
  canvas.addEventListener('mousemove', (e) => {
    if (dragging || !game || battle) { $('mapTip').classList.add('hidden'); return; }
    updateMapTip(e.clientX, e.clientY);
  });
  canvas.addEventListener('mouseleave', () => { $('mapTip').classList.add('hidden'); view.previewZone = null; });
  window.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastMouse[0], dy = e.clientY - lastMouse[1];
    if (Math.abs(dx) + Math.abs(dy) > 3) dragMoved = true;
    if (dragMoved) {
      camera.x -= dx / camera.zoom;
      camera.y -= dy / camera.zoom;
      lastMouse = [e.clientX, e.clientY];
    }
  });
  window.addEventListener('mouseup', (e) => {
    if (!dragging) return;
    dragging = false;
    if (dragMoved || !game || game.over || battle) return;
    handleClick(e.clientX, e.clientY, e.button === 2);
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  // ---------- Tactile : un doigt déplace, deux doigts pincent, une tape choisit ----------
  // Le téléphone n'a ni souris ni molette : on rejoue les mêmes gestes au doigt.
  // Un appui prolongé tient lieu de clic droit (l'ordre de déplacement).
  let touchStart = null, pinchDist = 0, touchMoved = false, longPress = null;
  const touchXY = (t) => [t.clientX, t.clientY];
  const dist2 = (a, b) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);

  canvas.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) {
      touchStart = touchXY(e.touches[0]);
      lastMouse = [...touchStart];
      touchMoved = false;
      clearTimeout(longPress);
      const [lx, ly] = touchStart;
      longPress = setTimeout(() => {                 // appui prolongé = ordre
        if (!touchMoved && game && !game.over && !battle) {
          handleClick(lx, ly, true);
          touchStart = null;
        }
      }, 480);
    } else if (e.touches.length === 2) {
      clearTimeout(longPress);
      pinchDist = dist2(e.touches[0], e.touches[1]);
      touchMoved = true;
    }
  }, { passive: true });

  canvas.addEventListener('touchmove', (e) => {
    if (e.touches.length === 2 && pinchDist) {       // pincer pour zoomer
      e.preventDefault();
      const d = dist2(e.touches[0], e.touches[1]);
      const mx = (e.touches[0].clientX + e.touches[1].clientX) / 2;
      const my = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      const wx = mx / camera.zoom + camera.x, wy = my / camera.zoom + camera.y;
      camera.zoom = Math.min(2.5, Math.max(0.35, camera.zoom * (d / pinchDist)));
      camera.x = wx - mx / camera.zoom;
      camera.y = wy - my / camera.zoom;
      pinchDist = d;
      return;
    }
    if (e.touches.length !== 1 || !touchStart) return;
    const [x, y] = touchXY(e.touches[0]);
    const dx = x - lastMouse[0], dy = y - lastMouse[1];
    if (Math.abs(x - touchStart[0]) + Math.abs(y - touchStart[1]) > 8) {
      touchMoved = true;
      clearTimeout(longPress);
    }
    if (touchMoved) {
      e.preventDefault();
      camera.x -= dx / camera.zoom;
      camera.y -= dy / camera.zoom;
      lastMouse = [x, y];
    }
  }, { passive: false });

  canvas.addEventListener('touchend', (e) => {
    clearTimeout(longPress);
    if (e.touches.length === 0) pinchDist = 0;
    if (!touchStart || touchMoved) { touchStart = null; return; }
    const [x, y] = touchStart;
    touchStart = null;
    if (!game || game.over || battle) return;
    handleClick(x, y, false);                        // une tape choisit
  }, { passive: true });

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
    const [mx, my] = [e.clientX, e.clientY];
    const wx = mx / camera.zoom + camera.x, wy = my / camera.zoom + camera.y;
    camera.zoom = Math.min(2.5, Math.max(0.35, camera.zoom * factor));
    camera.x = wx - mx / camera.zoom;
    camera.y = wy - my / camera.zoom;
  }, { passive: false });

  window.addEventListener('keydown', (e) => {
    if (!game || $('gameScreen').classList.contains('hidden')) return;
    if (e.key === 'Enter') endTurn();
    if (e.key === ' ' && !e.repeat) { e.preventDefault(); endTurn(); }
    if (e.key === 't' || e.key === 'T') openTechPanel();
    if (e.key === 'd' || e.key === 'D') openDiplomacy();
    if (e.key === 'e' || e.key === 'E') openEmpire();
    if (e.key === 'a' || e.key === 'A') openArmies();
    if (e.key === 's' || e.key === 'S') showStatsPanel(game);
    if (e.key === 'j' || e.key === 'J') toggleJournal();
    if (e.key === 'Escape') {
      if (placing) { cancelPlacement(); refreshUI(); }
      else if (!$('techPanel').classList.contains('hidden')) hideTechPanel();
      else if (!$('diploPanel').classList.contains('hidden')) hideDiplomacyPanel();
      else if (!$('empirePanel').classList.contains('hidden')) hideEmpirePanel();
      else if (!$('armiesPanel').classList.contains('hidden')) hideArmiesPanel();
      else if (!$('statsPanel').classList.contains('hidden')) hideStatsPanel();
      else if (!$('embassyPanel').classList.contains('hidden')) hideEmbassyPanel();
      else if (!$('journalPanel').classList.contains('hidden')) toggleJournal(false);
      else if (!$('pauseMenu').classList.contains('hidden')) $('pauseMenu').classList.add('hidden');
      else if (view.selectedUnit || view.selectedCity || view.selectedDistrict) {
        view.selectedUnit = null; view.selectedCity = null; view.selectedDistrict = null; refreshUI();
      }
      else $('pauseMenu').classList.remove('hidden');
    }
    if (e.key === ' ') { e.preventDefault(); selectNextIdleUnit(); }
  });
  window.addEventListener('resize', resizeCanvas);
}

// infobulle : identifier ce qu'on survole sans cliquer (ni attaquer par erreur)
export function updateMapTip(sx, sy) {
  const tip = $('mapTip');
  const [col, row] = screenToHex(camera, sx, sy);
  const tile = tileAt(game, col, row);
  const player = game.players[0];
  if (!tile || !player.explored[row * game.map.width + col]) { tip.classList.add('hidden'); return; }
  const lines = [];
  const unit = isVisible(game, player, col, row) ? unitAt(game, col, row) : null;
  const city = cityAt(game, col, row);
  const who = (ownerId) => {
    const civ = civOf(game.players[ownerId]);
    const st = diploStatus(game, 0, ownerId);
    return `<b style="color:${civ.color}">${t(civ.key)}</b> — <span class="tipSt ${st}">${t('status.' + st)}</span>`;
  };
  if (unit) {
    const def = UNIT_TYPES[unit.type];
    const legs = isArmy(unit) ? ` ×${unit.legions.length}` : '';
    lines.push(`${def.icon} ${unit.name || t(def.key)}${legs}`);
    lines.push(unit.owner === 0 ? t('ui.yourUnit') : who(unit.owner));
  }
  // prévisualisation de bataille : mon armée sélectionnée + armée ennemie survolée
  view.previewZone = null;
  const sel = view.selectedUnit;
  if (sel && unit && unit.owner !== 0 && isArmy(sel) && isArmy(unit) &&
      !UNIT_TYPES[sel.type].air && !UNIT_TYPES[unit.type].air &&
      UNIT_TYPES[sel.type].naval === UNIT_TYPES[unit.type].naval &&
      hexDistance(sel.col, sel.row, col, row) <= 3) {
    const mid = [Math.round((sel.col + col) / 2), Math.round((sel.row + row) / 2)];
    const naval = !!UNIT_TYPES[sel.type].naval;
    const fits = (u) => isArmy(u) && !UNIT_TYPES[u.type].air && !!UNIT_TYPES[u.type].naval === naval;
    const near = (u) => hexDistance(u.col, u.row, mid[0], mid[1]) <= 2;
    const mine = game.units.filter((u) => u.owner === 0 && fits(u) && (u === sel || near(u)));
    const theirs = game.units.filter((u) => u.owner === unit.owner && fits(u) && (u === unit || near(u)));
    const legsOf = (arr) => arr.reduce((s2, u) => s2 + u.legions.length, 0);
    lines.push(`⚔️ ${t('ui.battlePreview', { a: legsOf(mine), b: legsOf(theirs) })}`);
    lines.push(`<span class="tipSt">${t('ui.battleArmies', { a: mine.length, b: theirs.length })}</span>`);
    const zone = [];
    for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) {
      const zt = tileAt(game, mid[0] + dc, mid[1] + dr);
      if (zt && hexDistance(zt.col, zt.row, mid[0], mid[1]) <= 2) zone.push([zt.col, zt.row]);
    }
    view.previewZone = zone;
  }
  if (city) {
    lines.push(`🏙️ ${city.name}`);
    if (!unit) lines.push(city.owner === 0 ? t('ui.yourCity') : who(city.owner));
  }
  if (!unit && !city && tile.owner !== -1 && tile.owner !== 0) lines.push(who(tile.owner));
  if (!lines.length) { tip.classList.add('hidden'); return; }
  tip.innerHTML = lines.join('<br>');
  tip.style.left = (sx + 14) + 'px';
  tip.style.top = (sy + 14) + 'px';
  tip.classList.remove('hidden');
}

export function handleClick(sx, sy, rightClick) {
  const [col, row] = screenToHex(camera, sx, sy);
  const tile = tileAt(game, col, row);
  if (!tile) return;

  if (placing && !rightClick) {
    if (tryPlaceAt(col, row)) return;
  }

  const player = game.players[0];
  if (!player.explored[row * game.map.width + col]) {
    if (!rightClick) { view.selectedUnit = null; view.selectedCity = null; view.selectedDistrict = null; refreshUI(); }
    return;
  }

  const clickedUnit = isVisible(game, player, col, row) ? unitAt(game, col, row) : null;
  const clickedCity = cityAt(game, col, row);

  if (rightClick) {
    if (view.selectedUnit) issueOrder(view.selectedUnit, col, row);
    return;
  }

  if (view.selectedUnit && (!clickedUnit || clickedUnit.owner !== 0) && (!clickedCity || clickedCity.owner !== 0)) {
    issueOrder(view.selectedUnit, col, row);
    return;
  }
  // l'ambassade s'ouvre d'un clic
  if (tile.embassy && tile.owner === 0) {
    showEmbassyPanel(game);
    return;
  }
  // tout ce qui est sélectionnable sur cette case (unité, ville, quartier)
  const picks = [];
  if (clickedUnit && clickedUnit.owner === 0) picks.push({ kind: 'unit', v: clickedUnit });
  if (clickedCity && clickedCity.owner === 0) picks.push({ kind: 'city', v: clickedCity });
  if (tile.district && tile.owner === 0) picks.push({ kind: 'district', v: tile });

  view.selectedUnit = null; view.selectedCity = null; view.selectedDistrict = null;
  if (picks.length) {
    // cycle : re-cliquer la même case passe à l'élément suivant (unité → ville → …)
    const key = col * 10000 + row;
    const cur = view.lastPickTile === key ? (view.lastPickIdx ?? -1) : -1;
    const idx = (cur + 1) % picks.length;
    const next = picks[idx];
    view.lastPickTile = key; view.lastPickIdx = idx;
    if (next.kind === 'unit') view.selectedUnit = next.v;
    else if (next.kind === 'city') view.selectedCity = next.v;
    else view.selectedDistrict = next.v;
  } else {
    view.lastPickTile = null; view.lastPickIdx = -1;
  }
  refreshUI();
}

// ---------- Sauvegarde ----------

export function saveGame() {
  if (!game) return;
  localStorage.setItem(SAVE_KEY, serialize(game));
  notify(t('ui.saved'));
}

// filet de sécurité : une sauvegarde automatique tous les 5 tours
export function autoSave() {
  if (!game || game.over) return;
  if (game.turn % 5 === 0) {
    try { localStorage.setItem('imperium.autosave', serialize(game)); } catch (e) { /* stockage plein : tant pis */ }
  }
}

export function loadGame() {
  // on charge la plus avancée des deux : sauvegarde manuelle ou automatique
  const manual = localStorage.getItem(SAVE_KEY);
  const auto = localStorage.getItem('imperium.autosave');
  let json = manual;
  if (auto) {
    try {
      if (!manual || (JSON.parse(auto).turn || 0) > (JSON.parse(manual).turn || 0)) json = auto;
    } catch (e) { /* autosave corrompue : on garde la manuelle */ }
  }
  if (!json) { alert(t('ui.noSave')); return; }
  game = deserialize(json);
  enterGame();
}

// ---------- Boucle de rendu ----------

export function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  measureTopBar();
}

export function loop() {
  if (game && camera && !$('gameScreen').classList.contains('hidden')) {
    render(game, camera, ctx, view);
    drawMinimap(game, camera, $('minimap'), view);
  }
  requestAnimationFrame(loop);
}

// ---------- Démarrage ----------

export function init() {
  canvas = $('canvas');
  ctx = canvas.getContext('2d');
  resizeCanvas();

  $('selLang').value = getLang();
  $('selLang').onchange = () => { setLang($('selLang').value); applyStaticTexts(); fillSetupOptions(); };

  $('btnNewGame').onclick = () => { fillSetupOptions(); showScreen('setupScreen'); };
  $('btnLoad').onclick = loadGame;
  $('btnStart').onclick = startNewGame;
  $('btnBack').onclick = () => showScreen('mainMenu');
  $('btnEndTurn').onclick = endTurn;
  $('btnResearch').onclick = openTechPanel;
  $('techClose').onclick = hideTechPanel;
  $('btnDiplo').onclick = openDiplomacy;
  $('btnEmpire').onclick = openEmpire;
  $('btnArmies').onclick = openArmies;
  $('btnStats').onclick = () => showStatsPanel(game);
  bindJournal();
  $('btnGameMenu').onclick = () => $('pauseMenu').classList.toggle('hidden');
  $('btnResume').onclick = () => $('pauseMenu').classList.add('hidden');
  $('btnSave').onclick = () => { saveGame(); $('pauseMenu').classList.add('hidden'); };
  $('btnQuit').onclick = () => {
    if (confirm(t('ui.confirmQuit'))) { game = null; showScreen('mainMenu'); }
  };

  const bc = $('battleCanvas');
  bc.addEventListener('click', (e) => {
    const rect = bc.getBoundingClientRect();
    handleBattleClick((e.clientX - rect.left) * bc.width / rect.width,
      (e.clientY - rect.top) * bc.height / rect.height);
  });

  applyStaticTexts();
  fillSetupOptions();
  setupInput();
  showScreen('mainMenu');
  loop();
}

init();
