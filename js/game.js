import { hexDistance, neighbors, tilesInRange } from './hex.js';
import { BARRICADE_COST, BARRICADE_HP, BUILDINGS, CASUS_BELLI, CITY_CAP_BASE, CITY_CAP_TECHS, CIVS, CULTURE_BUILDINGS, DECREES, DEFAULT_FORMATION, DISTRICTS, DISTRICT_BUILD_TURNS, DISTRICT_MAX_HP, DISTRICT_PRESTIGE, DOCTRINES, DOCTRINE_SLOTS_PER_ERA, EDICTS, ERA_PICKS, FACTIONS, FEATURES, FIGURES, FIGURE_EMERGE_MOOD, FIGURE_LIFE, FIGURE_SLOTS, FORMATIONS, GAME_DEFAULTS, GAME_SPEEDS, GOVERNMENTS, GOV_CHANGE_COST_BASE, GOV_CHANGE_COST_PER_ERA, GOV_INSTABILITY_TURNS, GROWTH_MULT, IMPROVEMENTS, LAUNCH_COST, LAUNCH_ERAS, LAUNCH_RANGES, LAWS, LAW_COOLDOWN, LAW_REJECT_COOLDOWN, LOAN_INTEREST, LOAN_TURNS, MAP_SIZES, NATURAL_WONDERS, PLACE_ACTIONS, PRESTIGE_BASE, PRESTIGE_PER_CITY, PRESTIGE_PER_ERA, PROMOTIONS, RAIL_MOVE_COST, RELIEFS, RESOURCES, ROAD_AUTO_THRESHOLD, ROAD_MOVE_COST, SIDE_TECHS, TECHS, TECH_COST_MULT, TERRAINS, UNIT_TYPES, UPGRADES, UPKEEP_PER_BUILDING, UPKEEP_PER_LEGION, WONDERS, XP_MAX_LEVEL, XP_PER_KILL, XP_PER_LEVEL, XP_PER_ROUND, XP_STRENGTH_BONUS } from './data.js';
import { findStartPositions, generateMap, makeRng } from './mapgen.js';

// Cœur du jeu : état, recherche (+ études via bâtiments), ères, villes,
// armées et légions, combat (formations + terrain + expérience), batailles
// en manches, quartiers militaires (chantiers, PV, prestige), routes
// organiques, merveilles placées sur la carte, diplomatie (données),
// décrets, limite de villes, casus belli, archives, audiences, livraisons.




export const MAX_HP = 100;

// effets visuels éphémères (nombres de dégâts qui flottent sur la carte)
export function pushFx(game, col, row, text, color = '#fff') {
  if (!game.fx) game.fx = [];
  game.fx.push({ col, row, text, color, born: Date.now() });
  if (game.fx.length > 30) game.fx.shift();
}
export const CITY_MAX_HP = 200;
export const PERSONALITIES = ['aggressive', 'commercial', 'scholar', 'loyal'];
export const AI_MULT = { chieftain: 0.75, prince: 1, emperor: 1.3 };

export function createGame(settings) {
  const size = MAP_SIZES[settings.mapSize];
  const seed = settings.seed ?? Math.floor(Math.random() * 2 ** 31);
  const rng = makeRng(seed ^ 0x9e3779b9);
  const map = generateMap({
    width: size.width, height: size.height, type: settings.mapType,
    resourceLevel: settings.resources, seed,
  });

  const aiPool = CIVS.filter((c) => c.id !== settings.playerCiv).sort(() => rng() - 0.5);
  // pas plus d'IA que la carte ne peut en loger confortablement
  const aiMax = Math.min(size.players - 1, CIVS.length - 1);
  const civIds = [settings.playerCiv, ...aiPool.slice(0, Math.min(settings.aiCount, aiMax)).map((c) => c.id)];

  const game = {
    map, seed, turn: 1, maxTurns: settings.maxTurns ?? GAME_DEFAULTS.maxTurns,
    difficulty: settings.difficulty ?? 'prince',
    speed: settings.speed ?? 'normal',
    players: civIds.map((civId, i) => ({
      id: i, civId, isHuman: i === 0, alive: true,
      gold: 10, science: 0, cityNameIndex: 0, prestige: 15, stock: {},
      era: 0, research: null, researchProgress: 0, researched: [],
      sideResearch: null, sideProgress: 0, sideResearched: [],
      nwDiscovered: [], decrees: [],
      personality: PERSONALITIES[Math.floor(rng() * PERSONALITIES.length)],
      government: 'chiefdom', culture: 0, laws: {}, lawCd: {}, instabilityUntil: 0, eraPicks: {}, nukes: 0,
      placeCd: {}, materialsShort: 0, met: [], support: 55, edicts: [],
      lowSupportTurns: 0,
      factions: { mil: 55, eco: 55, sci: 55, pop: 55 },
      atWar: [],
      explored: new Uint8Array(map.width * map.height),
      visible: new Uint8Array(map.width * map.height),
    })),
    units: [], cities: [], nextId: 1, loans: [], reparations: [], pacts: [], funds: [], chronicle: [], summits: [],
    relations: {}, wars: [], pendingProposals: [], pendingBattles: [],
    audiences: [], deliveries: [],
    over: false, notifications: [],
  };

  for (let a = 0; a < game.players.length; a++) {
    for (let b = a + 1; b < game.players.length; b++) {
      game.relations[pairKey(a, b)] = newRelation();
    }
  }
  game.grievances = [];

  const starts = findStartPositions(map, civIds.length, rng);
  starts.forEach(([col, row], i) => {
    spawnUnit(game, i, 'settler', col, row);
    const spots = neighbors(col, row).filter(([c, r]) => {
      const t = tileAt(game, c, r);
      return t && !TERRAINS[t.terrain].water && t.relief !== 'mountain' && !t.naturalWonder;
    });
    const wIdx = spots.length ? Math.floor(rng() * spots.length) : -1;
    const [wc, wr] = wIdx >= 0 ? spots[wIdx] : [col, row];
    spawnUnit(game, i, 'warrior', wc, wr); // l'armée de départ (1 légion)
    // Un éclaireur, et il part de lui-même. Sans lui la carte reste noire :
    // mesuré, un empire ne découvrait que 5 % du monde en quarante tours et ne
    // rencontrait personne avant le tour 69 — la moitié du jeu jouée à l'aveugle.
    const free = spots.filter((_, k) => k !== wIdx);
    const [sc, sr] = free.length ? free[Math.floor(rng() * free.length)] : [col, row];
    const scout = spawnUnit(game, i, 'scout', sc, sr);
    if (scout) scout.auto = true;
  });

  for (const p of game.players) computeVisibility(game, p);
  return game;
}

// ---------- Accès ----------

export function tileAt(game, col, row) {
  const { width, height, tiles } = game.map;
  return (col >= 0 && col < width && row >= 0 && row < height) ? tiles[row * width + col] : null;
}

export function unitAt(game, col, row) {
  return game.units.find((u) => u.col === col && u.row === row) || null;
}

export function cityAt(game, col, row) {
  return game.cities.find((c) => c.col === col && c.row === row) || null;
}

export function civOf(player) { return CIVS.find((c) => c.id === player.civId); }

// ---------- Diplomatie : données (modèle façon Humankind) ----------

export function pairKey(a, b) { return a < b ? `${a}-${b}` : `${b}-${a}`; }

// Échelles de traités (Humankind) : chaque catégorie monte par crans.
// trade  0 interdit · 1 luxe seulement · 2 tout commercer
// info   0 fermé · 1 révéler capitale · 2 partager cartes
// border 0 fermées · 1 ouvertes
// mil    0 tolérer escarmouches · 1 non-agression · 2 pacte de défense · 3 alliance
export function newRelation() {
  return {
    opinion: 0,
    ladders: { trade: 0, info: 0, border: 0, mil: 0 },
    treaties: { eco: false, sci: false, mil: false, defense: false }, // couche d'effets (dérivée)
    alliance: false, union: false, truceUntil: 0,
    ws: {}, // soutien à la guerre de chaque camp contre l'autre (0-100)
    ladderCd: {}, // par catégorie : tour avant lequel on ne peut pas re-signer
    anyCd: 0,     // délai global : une seule signature à la fois, ça se négocie
  };
}

export const LADDER_MAX = { trade: 2, info: 2, border: 1, mil: 3 };

// Applique les effets d'une échelle sur la couche de compatibilité (traités booléens).
export function syncTreaties(rel) {
  rel.treaties.eco = rel.ladders.trade >= 2;
  rel.treaties.sci = rel.ladders.info >= 2;
  rel.treaties.defense = rel.ladders.mil >= 2;
  rel.treaties.mil = rel.ladders.mil >= 1;
  rel.alliance = rel.ladders.mil >= 3;
}

export function relationOf(game, a, b) {
  return game.relations[pairKey(a, b)];
}

export function isAtWar(game, a, b) {
  return a !== b && game.players[a].atWar.includes(b);
}

export function inTruce(game, a, b) {
  const rel = relationOf(game, a, b);
  return rel && game.turn < rel.truceUntil;
}

export function diploStatus(game, a, b) {
  if (isAtWar(game, a, b)) return 'war';
  const rel = relationOf(game, a, b);
  if (!rel) return 'peace';
  if (rel.union) return 'union';
  if (rel.alliance) return 'alliance';
  if (game.turn < rel.truceUntil) return 'truce';
  return 'peace';
}

// ---------- Soutien à la guerre ----------

export function warSupport(game, ofPlayer, vsPlayer) {
  const rel = relationOf(game, ofPlayer, vsPlayer);
  if (!rel) return 0;
  const base = (rel.ws && rel.ws[ofPlayer]) || 0;
  // le régime chauffe ou refroidit le peuple (autocratie belliqueuse, parlement pacifiste)
  const bonus = govMods(game.players[ofPlayer]).warSupport || 0;
  return Math.round(Math.max(0, Math.min(100, base + bonus)));
}

export function addWarSupport(game, ofPlayer, vsPlayer, delta) {
  const rel = relationOf(game, ofPlayer, vsPlayer);
  if (!rel) return;
  if (!rel.ws) rel.ws = {};
  rel.ws[ofPlayer] = Math.max(0, Math.min(100, (rel.ws[ofPlayer] || 0) + delta));
}

// guerre formelle possible si le soutien du peuple atteint le seuil
export const FORMAL_WAR_SUPPORT = 50;
export function canDeclareFormalWar(game, a, b) {
  // dans un régime à assemblée, une guerre offensive doit aussi être approuvée
  return warSupport(game, a, b) >= FORMAL_WAR_SUPPORT && assemblyApprovesWar(game, game.players[a]);
}

// ---------- Griefs et demandes ----------

export const GRIEVANCE_TYPES = {
  territorial: { key: 'griev.territorial', ws: 12, demand: 'money' },
  aggression:  { key: 'griev.aggression',  ws: 18, demand: 'money' },
  intervention:{ key: 'griev.intervention',ws: 15, demand: 'relation' },
  ideological: { key: 'griev.ideological',  ws: 10, demand: 'civic' },
  broken:      { key: 'griev.broken',       ws: 14, demand: 'money' },
  blockade:    { key: 'griev.blockade',     ws: 16, demand: 'money' },
};
export const GRIEVANCE_TTL = 10; // renoncé par défaut au bout de 10 tours

// `vs` a lésé `by` : `by` gagne du soutien à la guerre contre `vs`.
export function addGrievance(game, by, vs, type) {
  if (by === vs || !GRIEVANCE_TYPES[type]) return;
  if (!game.grievances) game.grievances = [];
  if (!game.loans) game.loans = [];
  if (!game.pacts) game.pacts = [];
  game.grievances.push({ id: game.nextId++, by, vs, type, turn: game.turn, demanded: false });
  addWarSupport(game, by, vs, GRIEVANCE_TYPES[type].ws);
  shiftOpinion(game, by, vs, -6);
}

export function grievancesOf(game, by, vs) {
  return (game.grievances || []).filter((g) => g.by === by && g.vs === vs);
}

export function renounceGrievance(game, g) {
  game.grievances = (game.grievances || []).filter((x) => x !== g);
  addWarSupport(game, g.by, g.vs, -GRIEVANCE_TYPES[g.type].ws * 0.5);
  shiftOpinion(game, g.by, g.vs, 6);
}

// transforme un grief en demande ; l'autre accepte ou refuse (refus = +soutien guerre)
export function pressDemand(game, g) {
  const def = GRIEVANCE_TYPES[g.type];
  const target = game.players[g.vs];
  g.demanded = true;
  let accepted = false;
  if (def.demand === 'money') {
    const amount = 60 + game.turn;
    if (!target.isHuman) accepted = target.gold >= amount && warSupport(game, g.by, g.vs) > 30;
    if (accepted) { target.gold -= amount; game.players[g.by].gold += amount; }
  } else {
    if (!target.isHuman) accepted = warSupport(game, g.by, g.vs) > 45 && Math.random() < 0.3;
  }
  if (accepted) {
    game.grievances = game.grievances.filter((x) => x !== g);
    addWarSupport(game, g.by, g.vs, -def.ws);
    shiftOpinion(game, g.by, g.vs, 4);
  } else {
    addWarSupport(game, g.by, g.vs, def.ws * 0.8); // demande refusée : le peuple s'échauffe
    shiftOpinion(game, g.by, g.vs, -8);
  }
  return accepted;
}

// proximité idéologique : deux régimes proches se tolèrent
export function ideologicalProximity(game, a, b) {
  const ga = game.players[a].government, gb = game.players[b].government;
  return ga === gb ? 'kinship' : 'tolerance';
}

// entretien par tour : griefs périmés renoncés, soutien qui retombe lentement
export function decayDiplomacy(game) {
  game.grievances = (game.grievances || []).filter((g) => {
    if (game.turn - g.turn >= GRIEVANCE_TTL) {
      addWarSupport(game, g.by, g.vs, -GRIEVANCE_TYPES[g.type].ws * 0.4);
      return false;
    }
    return true;
  });
  for (const [pk, rel] of Object.entries(game.relations)) {
    if (!rel.ws) continue;
    const [pa, pb] = pk.split('-').map(Number);
    for (const k of Object.keys(rel.ws)) {
      const me = Number(k), other = me === pa ? pb : pa;
      // en guerre, le soutien se maintient un peu ; en paix, il retombe
      const drop = isAtWar(game, me, other) ? 0.4 : 1.5;
      rel.ws[k] = Math.max(0, rel.ws[k] - drop);
    }
  }
}

// Négocier un cran de traité. Monter demande l'accord de l'autre ;
// descendre est unilatéral mais crée un grief chez l'autre (rupture).
export const LADDER_NEED = { trade: 10, info: 8, border: 15, mil: 25 };
export function rng01() { return Math.random(); }

// rythme de partie : accélère ou ralentit production et science
export function speedMult(game) {
  return (GAME_SPEEDS[game.speed] || GAME_SPEEDS.normal).mult;
}

// ---------- Pactes multilatéraux : à plusieurs, on pèse plus lourd ----------
// entente  : alliance à plusieurs (défense mutuelle, paix interne obligatoire)
// ecoZone  : zone économique (or partagé, routes commerciales gratuites, science)
// research : programme de recherche commun (chacun paie, la techno tombe pour tous)
// sanction : coalition de sanctions contre une nation ciblée (embargo)
export const PACT_KINDS = {
  entente:  { key: 'pact.entente',  icon: '🤝', unique: true,  needsTarget: false },
  ecoZone:  { key: 'pact.ecoZone',  icon: '🌐', unique: true,  needsTarget: false },
  research: { key: 'pact.research', icon: '🔬', unique: false, needsTarget: 'tech' },
  sanction: { key: 'pact.sanction', icon: '⛔', unique: false, needsTarget: 'player' },
};

// engagement initial et contribution par tour : proportionnels au coût
// science de la techno visée — les recherches tardives coûtent vraiment cher
export function researchPactCost(tech) {
  return Math.round((TECHS[tech] ? TECHS[tech].cost : 100) * 0.5);
}
export function researchPactUpkeep(tech) {
  return Math.max(2, Math.round((TECHS[tech] ? TECHS[tech].cost : 100) * 0.05));
}
// compat : un ordre de grandeur pour l'IA (coût d'un programme moyen)
export const RESEARCH_PACT_COST = 80;

// ---------- Sommets : la diplomatie multilatérale se délibère sur plusieurs tours ----------
// Convoquer un pacte ouvre un SOMMET : les invités délibèrent, chacun rejoint
// (ou pas) au fil des tours, et le pacte se conclut à l'échéance — 1 à 3 tours
// selon l'enjeu. Une sanction est urgente ; un programme de recherche se négocie.
export const SUMMIT_DURATION = { entente: 2, ecoZone: 2, research: 3, sanction: 1 };

export function openSummit(game, founder, kind, opts = {}) {
  if (!game.summits) game.summits = [];
  const invitees = (opts.invitees || []).filter((id) => id !== founder && id !== opts.target);
  const summit = {
    id: game.nextId++, kind, founder, target: opts.target ?? null,
    invitees, joined: [founder], refused: [],
    closes: game.turn + Math.max(1, (SUMMIT_DURATION[kind] || 2) -
      (hasDoctrine(game.players[founder], 'concord') ? 1 : 0)),
  };
  game.summits.push(summit);
  // le joueur convié reçoit une vraie convocation (qui, quoi, quand)
  if (founder !== 0 && invitees.includes(0)) {
    game.pendingProposals.push({ from: founder, kind: 'joinSummit', summitId: summit.id });
  }
  if (founder === 0 || invitees.includes(0)) {
    game.notifications.push({ type: 'summitOpened', summitId: summit.id, founder, kind });
  }
  return summit;
}

export function processSummits(game) {
  if (!game.summits) return;
  for (const su of [...game.summits]) {
    // les IA conviées se décident au fil de la délibération
    for (const id of su.invitees) {
      if (id === 0 || su.joined.includes(id) || su.refused.includes(id)) continue;
      if (!game.players[id].alive) { su.refused.push(id); continue; }
      if (Math.random() < 0.5 || game.turn >= su.closes) {
        const rel = relationOf(game, id, su.founder);
        if (pactAccepts(game, id, su.founder, su.kind, { target: su.target }) || (rel && rel.opinion > 12)) {
          su.joined.push(id);
          if (su.joined.includes(0)) game.notifications.push({ type: 'summitJoined', who: id, kind: su.kind });
        } else su.refused.push(id);
      }
    }
    if (game.turn < su.closes) continue;
    // clôture : le pacte naît si au moins deux chaises sont occupées
    game.summits = game.summits.filter((x) => x !== su);
    const involved = su.founder === 0 || su.joined.includes(0);
    if (su.joined.length >= 2) {
      const res = foundPact(game, su.founder, su.kind, {
        invitees: su.joined.filter((id) => id !== su.founder), target: su.target, forced: true,
      });
      for (const m of su.joined) awardPrestige(game, m, 'summit', su.kind);
      if (involved) game.notifications.push({ type: 'summitDone', ok: !!res.ok, kind: su.kind, n: su.joined.length });
    } else if (involved) {
      game.notifications.push({ type: 'summitDone', ok: false, kind: su.kind, n: su.joined.length });
    }
  }
}

export function pactsOf(game, playerId) {
  return (game.pacts || []).filter((p) => p.members.includes(playerId));
}

export function inSamePact(game, a, b, kind = null) {
  return (game.pacts || []).some((p) => p.members.includes(a) && p.members.includes(b) &&
    (!kind || p.kind === kind));
}

// technos qu'un programme commun peut viser : un membre au moins y a accès,
// mais tous ne l'ont pas encore
export function jointResearchTargets(game, members) {
  const out = [];
  for (const id of Object.keys(TECHS)) {
    const someoneCan = members.some((m) => availableTechs(game.players[m]).includes(id));
    const someoneMisses = members.some((m) => !game.players[m].researched.includes(id));
    if (someoneCan && someoneMisses) out.push(id);
  }
  return out;
}

// fonder un pacte : le fondateur + au moins un invité qui accepte
export function foundPact(game, founder, kind, opts = {}) {
  const def = PACT_KINDS[kind];
  if (!def) return { ok: false };
  if (!game.pacts) game.pacts = [];
  const invitees = opts.invitees || [];
  // unicité : on ne cumule pas deux ententes ni deux zones économiques
  if (def.unique && pactsOf(game, founder).some((p) => p.kind === kind)) {
    return { ok: false, duplicate: true };
  }
  const members = [founder];
  const refused = [];
  for (const id of invitees) {
    if (id === opts.target) continue;
    if (def.unique && pactsOf(game, id).some((p) => p.kind === kind)) { refused.push(id); continue; }
    if (opts.forced || pactAccepts(game, id, founder, kind, opts)) members.push(id);
    else refused.push(id);
  }
  if (members.length < 2) return { ok: false, refused };
  const pact = {
    id: game.nextId++, kind, name: opts.name || null, founder, members,
    turn: game.turn, target: opts.target ?? null,
    tech: kind === 'research' ? opts.target : null,
    // programme de recherche : progrès accumulé jusqu'au coût science de la techno
    progress: 0,
    goal: kind === 'research' && opts.target ? (TECHS[opts.target] ? TECHS[opts.target].cost : 100) : 0,
    stalled: 0, // tours consécutifs sans financement (menace de dissolution)
  };
  // programme de recherche : chacun règle son engagement initial
  if (kind === 'research' && opts.target) {
    const upfront = researchPactCost(opts.target);
    for (const m of members) game.players[m].gold = Math.max(0, game.players[m].gold - upfront);
  }
  game.pacts.push(pact);
  for (const m of members) for (const n of members) if (m !== n) shiftOpinion(game, m, n, 6);
  // les sanctions fâchent la cible
  if (kind === 'sanction' && opts.target != null) {
    for (const m of members) { shiftOpinion(game, opts.target, m, -20); addGrievance(game, opts.target, m, 'intervention'); }
  }
  game.notifications.push({ type: 'pactFounded', pactId: pact.id, kind, name: pact.name, members: [...members], target: pact.target });
  return { ok: true, pact, refused };
}

// une IA rejoint-elle ? opinion, guerre, personnalité
export function pactAccepts(game, id, founder, kind, opts = {}) {
  const p = game.players[id];
  if (!p.alive || isAtWar(game, id, founder)) return false;
  if (id === opts.target) return false;
  if (p.isHuman) return true; // l'humain décide via la proposition
  const rel = relationOf(game, id, founder);
  if (!rel) return false;
  let need = 12;
  if (kind === 'entente') need = 25;
  if (kind === 'research') need = 15;
  if (kind === 'sanction') {
    // on ne sanctionne un tiers que si on ne l'aime pas
    const relT = relationOf(game, id, opts.target);
    return rel.opinion >= 10 && relT && relT.opinion < -10;
  }
  if (p.personality === 'commercial' && kind === 'ecoZone') need -= 10;
  if (p.personality === 'loyal' && kind === 'entente') need -= 10;
  if (p.personality === 'scholar' && kind === 'research') need -= 8;
  return rel.opinion >= need;
}

export function leavePact(game, pact, playerId) {
  pact.members = pact.members.filter((m) => m !== playerId);
  for (const m of pact.members) shiftOpinion(game, m, playerId, -12);
  if (pact.members.length < 2) game.pacts = game.pacts.filter((p) => p !== pact);
}

// nations qu'un membre peut convier dans un pacte existant (pour l'étendre)
export function pactInvitable(game, pact, inviterId) {
  return game.players.filter((p) => p.alive && p.id !== inviterId &&
    !pact.members.includes(p.id) && p.id !== pact.target &&
    !isAtWar(game, inviterId, p.id));
}

// convier une nouvelle nation dans un pacte déjà formé
export function inviteToPact(game, pact, inviterId, inviteeId) {
  if (pact.members.includes(inviteeId) || inviteeId === pact.target) return { ok: false };
  if (!pactAccepts(game, inviteeId, inviterId, pact.kind, { target: pact.target })) return { ok: false, refused: true };
  if (pact.kind === 'research' && pact.tech) {
    game.players[inviteeId].gold = Math.max(0, game.players[inviteeId].gold - researchPactCost(pact.tech));
  }
  pact.members.push(inviteeId);
  for (const m of pact.members) if (m !== inviteeId) shiftOpinion(game, m, inviteeId, 4);
  if (pact.kind === 'sanction' && pact.target != null) {
    shiftOpinion(game, pact.target, inviteeId, -15);
  }
  game.notifications.push({ type: 'pactJoined', kind: pact.kind, who: inviteeId, name: pact.name, members: [...pact.members] });
  return { ok: true };
}

// résumé des effets par tour d'un pacte (pour l'affichage)
export function pactEffectLabel(pact) {
  const n = pact.members.length - 1;
  if (pact.kind === 'ecoZone') return `+${n * 3} 🪙 · +${n} 🔬/t`;
  if (pact.kind === 'entente') return '🛡️ · +0.3 🎭/t';
  if (pact.kind === 'sanction') return `⛔ -${(pact.members.length) * 2} 🪙/t`;
  if (pact.kind === 'research') return pact.tech ? `+${researchPactUpkeep(pact.tech)}/t → 🔬` : '';
  return '';
}

// deux membres d'une entente sont alliés : ils ne se font pas la guerre
export function ententeAllies(game, a, b) {
  return inSamePact(game, a, b, 'entente');
}

// une nation est-elle sous sanctions d'une coalition ?
export function sanctionsAgainst(game, targetId) {
  return (game.pacts || []).filter((p) => p.kind === 'sanction' && p.target === targetId);
}

// entretien des pactes : effets par tour, échéances, dissolutions
export function processPacts(game) {
  if (!game.pacts) return;
  for (const pact of [...game.pacts]) {
    // la guerre entre membres brise le pacte
    let broken = false;
    for (const a of pact.members) for (const b of pact.members) {
      if (a < b && isAtWar(game, a, b)) broken = true;
    }
    if (broken) {
      game.notifications.push({ type: 'pactBroken', name: pact.name, kind: pact.kind, members: [...pact.members] });
      game.pacts = game.pacts.filter((p) => p !== pact);
      continue;
    }
    // effets par tour
    for (const m of pact.members) {
      const player = game.players[m];
      if (!player.alive) { pact.members = pact.members.filter((x) => x !== m); continue; }
      if (pact.kind === 'ecoZone') {
        player.gold += (pact.members.length - 1) * 3;     // le commerce circule
        addScience(game, player, pact.members.length - 1); // et le savoir aussi
      } else if (pact.kind === 'entente') {
        player.culture = (player.culture || 0) + 0.3;     // le prestige de l'alliance
      }
    }
    // sanctions : la cible saigne (or, opinion) tant que la coalition tient
    if (pact.kind === 'sanction' && pact.target != null && game.players[pact.target].alive) {
      const target = game.players[pact.target];
      target.gold = Math.max(0, target.gold - pact.members.length * 2);
      if (game.turn % 3 === 0) for (const m of pact.members) addWarSupport(game, m, pact.target, 2);
    }
    // programme de recherche commun : il faut FINANCER chaque tour ; le progrès
    // s'accumule jusqu'au coût science de la techno, qui tombe alors pour tous.
    // Un membre à sec ne contribue pas ; sans financement, le programme cale.
    if (pact.kind === 'research' && pact.tech && pact.goal > 0) {
      const upkeep = researchPactUpkeep(pact.tech);
      let contributors = 0;
      for (const m of pact.members) {
        const pl = game.players[m];
        if (pl.alive && pl.researched.includes(pact.tech)) continue; // déjà acquise
        if (pl.alive && pl.gold >= upkeep) {
          pl.gold -= upkeep;
          pact.progress += upkeep; // chaque écu financé fait avancer la science
          contributors++;
        }
      }
      pact.stalled = contributors > 0 ? 0 : pact.stalled + 1;
      if (pact.stalled >= 5) { // 5 tours sans le moindre financement : abandon
        game.notifications.push({ type: 'pactBroken', name: pact.name, kind: 'research', members: [...pact.members] });
        game.pacts = game.pacts.filter((p) => p !== pact);
        continue;
      }
      if (pact.progress >= pact.goal) {
        for (const m of pact.members) {
          const pl = game.players[m];
          if (pl.alive && !pl.researched.includes(pact.tech)) {
            pl.researched.push(pact.tech);
            if (pl.research === pact.tech) { pl.research = null; pl.researchProgress = 0; }
            game.notifications.push({ type: 'jointTechDone', playerId: m, techId: pact.tech });
          }
        }
        game.pacts = game.pacts.filter((p) => p !== pact);
        continue;
      }
    }
    if (pact.members.length < 2) game.pacts = game.pacts.filter((p) => p !== pact);
  }
}

// le quartier des ambassades : un bâtiment blanc près de la capitale,
// qui recense les relations de l'empire (cliquer dessus ouvre la fenêtre)
export function placeEmbassy(game, playerId) {
  if (game.map.tiles.some((t) => t.embassy && t.owner === playerId)) return;
  const capital = game.cities.find((c) => c.owner === playerId && c.capital) ||
    game.cities.find((c) => c.owner === playerId);
  if (!capital) return;
  const spot = neighbors(capital.col, capital.row)
    .map(([c, r]) => tileAt(game, c, r))
    .find((t) => t && t.owner === playerId && !t.district && !t.wonder &&
      !t.naturalWonder && !TERRAINS[t.terrain].water && t.relief !== 'mountain');
  if (spot) {
    spot.embassy = true;
    if (playerId === 0) game.notifications.push({ type: 'embassyBuilt' });
  }
}

// tours de négociation : monter un cran prend du temps, on ne signe pas tout d'un coup
export const LADDER_SIGN_COOLDOWN = 6;   // même catégorie : attendre avant le cran suivant
export const LADDER_REFUSE_COOLDOWN = 4; // refus : revenir plus tard
export const LADDER_GLOBAL_COOLDOWN = 2; // toute signature occupe les chancelleries

// tours restants avant de pouvoir proposer un cran dans cette catégorie
export function ladderCooldown(game, a, b, cat) {
  const rel = relationOf(game, a, b);
  if (!rel) return 0;
  const catCd = (rel.ladderCd && rel.ladderCd[cat]) || 0;
  return Math.max(0, Math.max(catCd, rel.anyCd || 0) - game.turn);
}

// L'IA pèse la proposition : opinion, affinités, griefs, méfiance, réciprocité.
export function ladderAcceptScore(game, from, to, cat, level) {
  const rel = relationOf(game, from, to);
  const target = game.players[to];
  let score = rel.opinion;
  if (ideologicalProximity(game, from, to) === 'kinship') score += 10;
  score -= grievancesOf(game, to, from).length * 8;       // ils nous en veulent
  score -= warSupport(game, to, from) * 0.4;               // leur peuple gronde
  // personnalité : chacun a son traité de cœur
  const likes = { commercial: 'trade', scholar: 'info', loyal: 'mil', aggressive: null };
  if (likes[target.personality] === cat) score += 8;
  if (target.personality === 'aggressive' && (cat === 'border' || cat === 'mil')) score -= 6;
  // réciprocité : une relation déjà tissée facilite le cran suivant
  score += (rel.ladders.trade + rel.ladders.info + rel.ladders.border + rel.ladders.mil) * 3;
  // humeur du jour
  score += (rng01(game) - 0.5) * 12;
  return score - LADDER_NEED[cat] * level;
}

export function setLadder(game, from, to, cat, level, opts = {}) {
  const rel = relationOf(game, from, to);
  if (!rel || isAtWar(game, from, to)) return { ok: false };
  if (!rel.ladderCd) rel.ladderCd = {};
  level = Math.max(0, Math.min(LADDER_MAX[cat], level));
  const cur = rel.ladders[cat];
  if (level === cur) return { ok: false };
  if (level > cur) {
    if (level > cur + 1) return { ok: false }; // un cran à la fois
    if (!opts.force && ladderCooldown(game, from, to, cat) > 0) {
      return { ok: false, cooldown: ladderCooldown(game, from, to, cat) };
    }
    const target = game.players[to];
    const accepted = opts.force || target.isHuman || ladderAcceptScore(game, from, to, cat, level) >= 0;
    if (!accepted) {
      shiftOpinion(game, from, to, -3);
      rel.ladderCd[cat] = game.turn + LADDER_REFUSE_COOLDOWN;
      return { ok: false, refused: true };
    }
    rel.ladders[cat] = level;
    syncTreaties(rel);
    shiftOpinion(game, from, to, 6);
    addWarSupport(game, from, to, -8); syncWsBoth(game, from, to, -8);
    rel.ladderCd[cat] = game.turn + LADDER_SIGN_COOLDOWN;
    rel.anyCd = game.turn + LADDER_GLOBAL_COOLDOWN;
    // première ambassade : le bâtiment blanc s'élève près des capitales
    if (cat === 'info' && level >= 1) {
      placeEmbassy(game, from);
      placeEmbassy(game, to);
    }
    if (cat === 'mil' && level >= 3) game.notifications.push({ type: 'allianceSigned', a: from, b: to });
    else game.notifications.push({ type: 'ladderSigned', a: from, b: to, cat, level });
    return { ok: true };
  }
  // descente : rupture
  rel.ladders[cat] = level;
  syncTreaties(rel);
  shiftOpinion(game, from, to, -10);
  addGrievance(game, to, from, 'broken');
  rel.ladderCd[cat] = game.turn + LADDER_SIGN_COOLDOWN; // on ne re-signe pas le lendemain d'une rupture
  return { ok: true, downgraded: true };
}

export function syncWsBoth(game, a, b, delta) {
  addWarSupport(game, b, a, delta); // apaise aussi l'autre camp
}

export function tradeLadder(game, a, b) {
  const rel = relationOf(game, a, b);
  return rel ? rel.ladders.trade : 0;
}

export function shiftOpinion(game, a, b, delta) {
  const rel = relationOf(game, a, b);
  if (rel) rel.opinion = Math.max(-100, Math.min(100, rel.opinion + delta));
}

export function unionPartners(game, playerId) {
  const out = [];
  for (const p of game.players) {
    if (p.id === playerId || !p.alive) continue;
    const rel = relationOf(game, playerId, p.id);
    if (rel && rel.union) out.push(p.id);
  }
  return out;
}

export function casusBelliAvailable(game, a, b, cb) {
  const def = CASUS_BELLI[cb];
  if (!def) return false;
  const rel = relationOf(game, a, b);
  if (def.needsGrievance) return rel && rel.opinion <= -20;
  if (def.needsOccupation) {
    return game.wars.some((w) => w.cities.some((c) => c.to === b));
  }
  return true;
}

// durée de la trêve imposée après une paix : on ne peut pas rappeler la guerre
export const TRUCE_TURNS = 7;

export function declareWar(game, a, b, { quiet = false, cb = 'conquest', force = false } = {}) {
  if (a === b || isAtWar(game, a, b)) return false;
  // trêve dure : impossible de redéclarer avant la fin du délai
  if (!force && inTruce(game, a, b)) return false;
  // entente : on ne fait pas la guerre à un membre de sa propre alliance
  if (!force && ententeAllies(game, a, b)) return false;
  const cbDef = CASUS_BELLI[cb] || CASUS_BELLI.conquest;
  // guerre surprise : le soutien du peuple n'était pas prêt → pénalité mondiale doublée
  const surprise = !canDeclareFormalWar(game, a, b);
  const worldPenalty = surprise ? cbDef.worldOpinion * 2 : cbDef.worldOpinion;
  for (const p of game.players) {
    if (!p.alive || p.id === a || p.id === b) continue;
    shiftOpinion(game, a, p.id, worldPenalty);
    if (surprise) addWarSupport(game, p.id, a, 6); // le monde se méfie de l'agresseur
  }
  shiftOpinion(game, a, b, cbDef.targetOpinion);
  // l'agression donne au défenseur un grief + du soutien à la guerre
  addGrievance(game, b, a, 'aggression');
  addWarSupport(game, b, a, surprise ? 30 : 15);
  const rel = relationOf(game, a, b);
  const defenders = [b];
  if (rel) {
    rel.treaties = { eco: false, sci: false, mil: false, defense: false };
    rel.ladders = { trade: 0, info: 0, border: 0, mil: 0 };
    const wasAllied = rel.alliance || rel.union;
    rel.alliance = false; rel.union = false;
    rel.opinion = Math.max(-100, rel.opinion - (wasAllied ? 60 : 35));
    for (const p of game.players) {
      if (p.id === a || p.id === b || !p.alive) continue;
      const rb = relationOf(game, b, p.id);
      if (rb && (rb.alliance || rb.union || rb.treaties.defense)) defenders.push(p.id);
      else if (inSamePact(game, b, p.id, 'entente')) defenders.push(p.id); // entente : on se défend
    }
  }
  for (const d of defenders) {
    if (d === a || isAtWar(game, a, d)) continue;
    // le joueur n'est plus traîné d'office dans les guerres de ses alliés :
    // l'allié attaqué lui adresse un appel à la guerre (accepter ou refuser)
    if (d === 0 && a !== 0 && d !== b) {
      game.pendingProposals.push({ from: b, kind: 'joinWar', vs: a });
      continue;
    }
    enterWar(game, a, d, cb, quiet);
  }
  return true;
}

// entrée en guerre effective : la relation est brisée des deux côtés
export function enterWar(game, a, d, cb = 'conquest', quiet = false) {
  if (a === d || isAtWar(game, a, d)) return;
  const rel = relationOf(game, a, d);
  if (rel) {
    rel.treaties = { eco: false, sci: false, mil: false, defense: false };
    rel.ladders = { trade: 0, info: 0, border: 0, mil: 0 };
    rel.alliance = false; rel.union = false;
    rel.opinion = Math.min(rel.opinion, -20);
  }
  game.players[a].atWar.push(d);
  game.players[d].atWar.push(a);
  game.wars.push({
    id: game.nextId++, a, b: d, startTurn: game.turn, endTurn: null, cb,
    lossesA: 0, lossesB: 0, battles: 0, cities: [],
  });
  chronicle(game, { k: 'war', a, b: d, cb });
  shiftFaction(game.players[a], { mil: 8, eco: -6, pop: -8 });
  if (!quiet) game.notifications.push({ type: 'war', a, b: d });
}

// ---------- Chronique : la mémoire du monde (à lire au Recueil d'archives) ----------

export function chronicle(game, entry) {
  if (!game.chronicle) game.chronicle = [];
  game.chronicle.push({ t: game.turn, ...entry });
  if (game.chronicle.length > 250) game.chronicle.shift();
}

export function hasArchives(game, playerId) {
  return game.cities.some((c) => c.owner === playerId && c.buildings.includes('archives'));
}

export function makePeace(game, a, b) {
  if (!isAtWar(game, a, b)) return;
  game.players[a].atWar = game.players[a].atWar.filter((x) => x !== b);
  game.players[b].atWar = game.players[b].atWar.filter((x) => x !== a);
  const rel = relationOf(game, a, b);
  if (rel) { rel.truceUntil = game.turn + TRUCE_TURNS; rel.opinion = Math.min(100, rel.opinion + 10); }
  const war = activeWar(game, a, b);
  if (war) war.endTurn = game.turn;
  chronicle(game, { k: 'peace', a, b });
  shiftFaction(game.players[a], { mil: -4, eco: 6, pop: 8 });
  shiftFaction(game.players[b], { mil: -4, eco: 6, pop: 8 });
  game.notifications.push({ type: 'peace', a, b });
}

export function activeWar(game, a, b) {
  return game.wars.find((w) => w.endTurn === null &&
    ((w.a === a && w.b === b) || (w.a === b && w.b === a)));
}

export function recordBattle(game, ownerA, ownerB) {
  const war = activeWar(game, ownerA, ownerB);
  if (war) war.battles++;
}

export function recordLoss(game, victimOwner, killerOwner, count) {
  const war = activeWar(game, victimOwner, killerOwner);
  if (!war) return;
  if (war.a === victimOwner) war.lossesA += count;
  else war.lossesB += count;
}

// ---------- Recherche, études et ères ----------

// coût réel d'une technologie (rythme ralenti)
export function techCost(techId) {
  return Math.round(TECHS[techId].cost * TECH_COST_MULT);
}

export function hasTech(player, techId) {
  return !techId || player.researched.includes(techId);
}

export function availableTechs(player) {
  return Object.keys(TECHS).filter((id) =>
    !player.researched.includes(id) &&
    TECHS[id].req.every((r) => player.researched.includes(r)));
}

export function setResearch(game, player, techId) {
  player.research = techId;
}

export function setSideResearch(game, player, sideId) {
  player.sideResearch = sideId;
}

// somme d'un effet d'études sur tout ce que le joueur a achevé
export function sideEffect(player, key) {
  let v = 0;
  for (const id of player.sideResearched || []) {
    const e = SIDE_TECHS[id] && SIDE_TECHS[id].effect;
    if (e && e[key]) v += e[key];
  }
  return v;
}

// l'empire possède-t-il ce bâtiment (ou quartier) quelque part ?
export function empireHas(game, playerId, { building, district }) {
  if (building) return game.cities.some((c) => c.owner === playerId && c.buildings.includes(building));
  if (district) return game.map.tiles.some((t) => t.owner === playerId && t.district === district);
  return false;
}

// études ouvertes : tech principale sue + bâtiment présent dans l'empire
export function availableSideTechs(game, player) {
  return Object.keys(SIDE_TECHS).filter((id) => {
    if (player.sideResearched.includes(id)) return false;
    const def = SIDE_TECHS[id];
    if (!player.researched.includes(def.main)) return false;
    return empireHas(game, player.id, def);
  });
}

export function addScience(game, player, amount) {
  player.science += amount;
  // l'étude en parallèle absorbe un quart de la science
  let sideShare = 0;
  if (player.sideResearch) {
    sideShare = player.research ? amount * 0.25 : amount;
    player.sideProgress += sideShare;
    const def = SIDE_TECHS[player.sideResearch];
    if (def && player.sideProgress >= def.cost) {
      player.sideProgress -= def.cost;
      player.sideResearched.push(player.sideResearch);
      game.notifications.push({ type: 'sideDone', playerId: player.id, techId: player.sideResearch });
      player.sideResearch = null;
    }
  }
  if (!player.research) return;
  player.researchProgress += amount - sideShare;
  const cost = techCost(player.research);
  if (player.researchProgress >= cost) {
    player.researchProgress -= cost;
    player.researched.push(player.research);
    game.notifications.push({ type: 'techDone', playerId: player.id, techId: player.research });
    player.research = null;
    const era = Math.max(...player.researched.map((id) => TECHS[id].era));
    if (era > player.era) {
      player.era = era;
      chronicle(game, { k: 'era', p: player.id, era });
      // premier à ouvrir cette ère : le monde entier le remarque
      if (!game.players.some((o) => o.alive && o.id !== player.id && o.era >= era)) {
        awardPrestige(game, player.id, 'eraLead', era);
      }
      game.notifications.push({ type: 'newEra', playerId: player.id, era });
      // point d'attribution : l'IA choisit selon sa personnalité, le joueur via une fenêtre
      if (player.isHuman) {
        game.notifications.push({ type: 'eraPick', playerId: player.id });
      } else {
        // l'IA suit sa pente deux fois, puis varie (pas d'empire à 8 académies)
        const pref = { aggressive: 'mil', commercial: 'eco', scholar: 'sci', loyal: 'cul' }[player.personality] || 'exp';
        const keys = Object.keys(ERA_PICKS);
        const pick = ((player.eraPicks || {})[pref] || 0) < 2 ? pref
          : keys[Math.floor(Math.random() * keys.length)];
        applyEraPick(game, player, pick);
      }
    }
  }
}

export function techUnlocks(techId) {
  const out = [];
  for (const [id, def] of Object.entries(UNIT_TYPES)) if (def.tech === techId) out.push({ kind: 'unit', id, icon: def.icon, key: def.key });
  for (const [id, def] of Object.entries(BUILDINGS)) if (def.tech === techId) out.push({ kind: 'building', id, icon: def.icon, key: def.key });
  for (const [id, def] of Object.entries(WONDERS)) if (def.tech === techId) out.push({ kind: 'wonder', id, icon: def.icon, key: def.key });
  for (const [id, def] of Object.entries(IMPROVEMENTS)) if (def.tech === techId) out.push({ kind: 'improvement', id, icon: def.icon, key: def.key });
  for (const [id, def] of Object.entries(DISTRICTS)) if (def.tech === techId) out.push({ kind: 'district', id, icon: def.icon, key: def.key });
  return out;
}

// ---------- Décrets et limite de villes ----------

export function hasDecree(player, id) { return player.decrees.includes(id); }

export function decreeCost(player, id) {
  const def = DECREES[id];
  if (!def.repeatable) return def.cost;
  const times = player.decrees.filter((d) => d === id).length;
  return Math.round(def.cost * (1 + times * 0.75));
}

export function enactDecree(game, player, id) {
  const def = DECREES[id];
  if (!def) return false;
  if (!def.repeatable && hasDecree(player, id)) return false;
  const cost = decreeCost(player, id);
  if (player.gold < cost) return false;
  player.gold -= cost;
  if (def.oneShot) { applyDecreeEffect(game, player, id); return true; }
  player.decrees.push(id);
  return true;
}

// décrets à effet immédiat : festival, propagande, amnistie
export function applyDecreeEffect(game, player, id) {
  if (id === 'festival') {
    player.culture = (player.culture || 0) + 40 + cityCount(game, player.id) * 15;
    for (const c of game.cities) {
      if (c.owner === player.id && c.demand && c.demand.k === 'festival') c.demand.granted = true;
    }
  } else if (id === 'propaganda') {
    for (const p of game.players) {
      if (p.id === player.id || !p.alive) continue;
      addWarSupport(game, player.id, p.id, 12);
    }
  } else if (id === 'amnesty') {
    // efface les griefs que les autres tiennent contre nous, apaise les opinions
    game.grievances = (game.grievances || []).filter((g) => g.vs !== player.id);
    for (const p of game.players) {
      if (p.id === player.id || !p.alive) continue;
      shiftOpinion(game, p.id, player.id, 8);
      addWarSupport(game, p.id, player.id, -15);
    }
  }
}

// ---------- Édits du gouvernement : politiques permanentes à slots ----------

export function edictSlots(player) {
  return 1 + Math.floor((player.era || 0) / 3); // 1 puis 2 (ère 3) puis 3 (ère 6)
}

export function edictActive(player, id) {
  return (player.edicts || []).includes(id);
}

export function edictActivationCost(id) {
  return 20 + (EDICTS[id].upkeep || 0) * 4; // mise en place : bureaucratie + budget
}

// la situation autorise-t-elle cet édit ? (les édits de crise vivent avec la crise)
export function edictCtxOk(game, player, id) {
  const ctx = EDICTS[id].ctx;
  if (!ctx) return true;
  const wars = game.players.some((p) => p.id !== player.id && p.alive && isAtWar(game, player.id, p.id));
  if (ctx === 'war') return wars;
  if (ctx === 'crisis') return wars || isUnstable(game, player);
  if (ctx === 'lowSupport') return (player.support ?? 55) < 45 || isUnstable(game, player);
  return true;
}

export function canToggleEdict(game, player, id) {
  const def = EDICTS[id];
  if (!def) return { ok: false };
  if (edictActive(player, id)) return { ok: true, off: true }; // suspendre est toujours permis
  if ((def.era || 0) > player.era) return { ok: false, era: def.era };
  if (!edictCtxOk(game, player, id)) return { ok: false, ctx: def.ctx };
  if ((player.edicts || []).length >= edictSlots(player)) return { ok: false, full: true };
  const cost = edictActivationCost(id);
  if (player.gold < cost) return { ok: false, poor: cost };
  return { ok: true, cost };
}

export function toggleEdict(game, player, id) {
  const st = canToggleEdict(game, player, id);
  if (!st.ok) return st;
  if (!player.edicts) player.edicts = [];
  if (st.off) {
    player.edicts = player.edicts.filter((e) => e !== id);
  } else {
    player.gold -= st.cost;
    player.edicts.push(id);
    shiftFaction(player, EDICTS[id].fac); // la promulgation fait réagir les factions
  }
  return st;
}

// chaque tour : entretien des édits ; un édit qu'on ne peut plus payer, ou dont
// le contexte a disparu, se suspend de lui-même
export function processEdicts(game, playerId) {
  const player = game.players[playerId];
  for (const id of [...(player.edicts || [])]) {
    const def = EDICTS[id];
    if (!def) { player.edicts = player.edicts.filter((e) => e !== id); continue; }
    if (!edictCtxOk(game, player, id)) {
      player.edicts = player.edicts.filter((e) => e !== id);
      if (playerId === 0) game.notifications.push({ type: 'edictLapsed', edict: id, why: 'ctx' });
      continue;
    }
    if (def.upkeep) {
      if (player.gold < def.upkeep) {
        player.edicts = player.edicts.filter((e) => e !== id);
        if (playerId === 0) game.notifications.push({ type: 'edictLapsed', edict: id, why: 'gold' });
        continue;
      }
      player.gold -= def.upkeep;
    }
  }
}

// ---------- Régimes, assemblée et lois ----------

export function isUnstable(game, player) {
  return game.turn < (player.instabilityUntil || 0);
}

// tous les modificateurs actifs : régime + lois (additionnés)
export function govMods(player) {
  const out = {};
  const add = (mods) => {
    if (!mods) return;
    for (const [k, v] of Object.entries(mods)) {
      if (typeof v === 'number') out[k] = (out[k] || 0) + v;
    }
  };
  add((GOVERNMENTS[player.government] || {}).mods);
  add(civOf(player).trait); // le caractère propre de la nation
  for (const id of player.edicts || []) add((EDICTS[id] || {}).mods);
  for (const lawId of Object.values(player.laws || {})) {
    if (!lawId) continue;
    for (const cat of Object.values(LAWS)) {
      if (cat[lawId]) add(cat[lawId].mods);
    }
  }
  return out;
}

// ---------- Factions internes : militaires, marchands, lettrés, peuple ----------
// Chaque faction a une satisfaction (0-100) qui dérive vers un idéal dicté par
// ta politique : lois, édits, guerres, commerce. Contenter tout le monde est
// impossible — gouverner, c'est choisir qui l'on fâche.

export function shiftFaction(player, deltas) {
  if (!deltas) return;
  if (!player.factions) player.factions = { mil: 55, eco: 55, sci: 55, pop: 55 };
  for (const [f, d] of Object.entries(deltas)) {
    player.factions[f] = Math.max(0, Math.min(100, (player.factions[f] ?? 55) + d));
  }
}

export function factionBaseline(game, player, fid) {
  let b = 50;
  const wars = Math.min(2, game.players.filter((p) => p.id !== player.id && p.alive && isAtWar(game, player.id, p.id)).length);
  const laws = Object.values(player.laws || {});
  const has = (l) => laws.includes(l);
  const ed = (e) => edictActive(player, e);
  if (fid === 'mil') {
    b += wars * 8;
    if (militaryLegions(game, player.id) < 3) b -= 8; // une armée squelettique humilie les soldats
    if (has('levee') || has('profArmy') || has('draft')) b += 6;
    if (ed('conscription') || ed('martialLaw')) b += 6;
    if (has('freePress')) b -= 5;
  } else if (fid === 'eco') {
    b += Math.min(12, tradePartnersOf(game, player.id).length * 4);
    if (has('guilds') || has('freeTrade')) b += 6;
    if (has('planned')) b -= 8;
    b -= wars * 4;
    if (ed('rationing') || ed('warBonds')) b -= 6;
    if (player.gold > 300) b += 4;
  } else if (fid === 'sci') {
    if (has('patronage') || has('academies') || has('grants') || has('publicEdu') || has('freePress')) b += 8;
    if (pactsOf(game, player.id).some((pa) => pa.kind === 'research')) b += 6;
    if (ed('martialLaw')) b -= 12;
    if (has('draft')) b -= 5;
  } else if (fid === 'pop') {
    b -= wars * 5;
    if (ed('grandGames')) b += 8;
    if (ed('rationing') || ed('conscription')) b -= 6;
    if (has('stateCult') || has('publicEdu')) b += 4;
    if (player.gold < 0) b -= 10;
  }
  return Math.max(0, Math.min(100, b));
}

// ---------- Figures : les visages du corps politique ----------
export function figuresOf(player) { return player.figures || []; }

export function hasFigure(player, key) {
  return figuresOf(player).some((f) => f.key === key);
}

// Somme des effets des figures en service pour un levier donné.
export function figureBonus(player, fx) {
  let n = 0;
  for (const f of figuresOf(player)) {
    const def = FIGURES[f.key];
    if (def && def.fx && def.fx[fx]) n += def.fx[fx];
  }
  return n;
}

// Une faction contente et bien représentée finit par donner une figure.
export function maybeEmergeFigure(game, player) {
  if (figuresOf(player).length >= FIGURE_SLOTS) return null;
  const pool = Object.entries(FIGURES).filter(([key, def]) =>
    (def.era || 0) <= (player.era || 0) &&
    !hasFigure(player, key) &&
    ((player.factions || {})[def.fac] ?? 55) >= FIGURE_EMERGE_MOOD);
  if (!pool.length) return null;
  if (Math.random() > 0.05) return null;
  const [key, def] = pool[Math.floor(Math.random() * pool.length)];
  if (!player.figures) player.figures = [];
  player.figures.push({ key, since: game.turn });
  // les siens se savent écoutés à la cour
  shiftFaction(player, { [def.fac]: 8 });
  chronicle(game, { k: 'figure', p: player.id, figure: key });
  if (player.id === 0) game.notifications.push({ type: 'figureRise', key });
  return key;
}

// Le temps fait son œuvre : une figure sert, vieillit, puis s'éteint.
export function ageFigures(game, player) {
  for (const f of [...figuresOf(player)]) {
    if (game.turn - f.since < FIGURE_LIFE) continue;
    const def = FIGURES[f.key];
    player.figures = player.figures.filter((x) => x !== f);
    // le deuil : sa faction perd la voix qu'elle avait
    if (def) shiftFaction(player, { [def.fac]: -10 });
    chronicle(game, { k: 'figureDeath', p: player.id, figure: f.key });
    if (player.id === 0) game.notifications.push({ type: 'figureDeath', key: f.key });
  }
}

// Congédier une figure : on s'en libère, les siens ne l'oublient pas.
export function dismissFigure(game, player, key) {
  const f = figuresOf(player).find((x) => x.key === key);
  if (!f) return { ok: false };
  const def = FIGURES[key];
  player.figures = player.figures.filter((x) => x !== f);
  if (def) shiftFaction(player, { [def.fac]: -18 });
  chronicle(game, { k: 'figureDismiss', p: player.id, figure: key });
  return { ok: true };
}

// Le pilier du régime s'effondre : le pouvoir lui-même est en cause.
export function regimeCrisis(game, player, fid) {
  const kind = fid;
  let detail = null;
  if (fid === 'mil') {
    // COUP D'ÉTAT : l'armée reprend la main, le régime bascule vers la force
    const target = player.era >= 3 ? 'autocracy' : 'monarchy';
    if (player.government !== target && GOVERNMENTS[target] &&
        (GOVERNMENTS[target].era || 0) <= player.era) {
      player.government = target;
      detail = target;
    }
    player.instabilityUntil = game.turn + 5;
    player.support = Math.max(0, (player.support ?? 55) - 10);
  } else if (fid === 'eco') {
    // FUITE DES CAPITAUX : les fortunes passent la frontière, le crédit se ferme
    player.gold = Math.round(player.gold * 0.55);
    player.capitalFlightUntil = game.turn + 8;
    shiftFaction(player, { pop: -6 });
  } else if (fid === 'sci') {
    // EXODE DES SAVANTS : les ateliers se vident, une génération est perdue
    player.researchProgress = 0;
    player.brainDrainUntil = game.turn + 10;
  } else if (fid === 'pop') {
    // JACQUERIE : la province la plus lointaine se soulève et cesse d'obéir
    const rebel = secessionCandidate(game, player);
    if (rebel) {
      rebel.unrestUntil = game.turn + 8;
      rebel.queue = [];
      detail = rebel.name;
    }
    player.instabilityUntil = game.turn + 4;
    player.support = Math.max(0, (player.support ?? 55) - 8);
  }
  chronicle(game, { k: 'regimeCrisis', p: player.id, f: fid, detail });
  game.notifications.push({ type: 'regimeCrisis', playerId: player.id, f: kind, detail });
}

export function updateFactions(game, playerId) {
  const player = game.players[playerId];
  if (!player.factions) player.factions = { mil: 55, eco: 55, sci: 55, pop: 55 };
  let crisisDone = false;
  for (const fid of Object.keys(FACTIONS)) {
    const base = factionBaseline(game, player, fid);
    const cur = player.factions[fid] ?? 55;
    player.factions[fid] = Math.round((cur + (base - cur) * 0.2) * 10) / 10;
    // Une faction furieuse finit par frapper. Si c'est le PILIER du régime —
    // celui dont le pouvoir tient — le coup est d'une tout autre nature : ce
    // n'est plus une secousse, c'est une crise de régime.
    const keystone = keystoneFaction(player);
    const isKeystone = fid === keystone;
    const chance = isKeystone ? 0.14 : 0.08;
    const floor = isKeystone ? 28 : 20; // on tolère mal la colère de ceux dont on dépend
    if (!crisisDone && player.factions[fid] < floor && Math.random() < chance) {
      crisisDone = true;
      if (isKeystone) regimeCrisis(game, player, fid);
      else if (fid === 'mil' || fid === 'pop') {
        if (!isUnstable(game, player)) {
          player.instabilityUntil = game.turn + 3;
          game.notifications.push({ type: 'facCrisis', playerId, f: fid });
        }
      } else if (fid === 'eco') {
        player.gold = Math.round(player.gold * 0.85);
        game.notifications.push({ type: 'facCrisis', playerId, f: fid });
      } else {
        player.researchProgress = Math.round((player.researchProgress || 0) * 0.5);
        game.notifications.push({ type: 'facCrisis', playerId, f: fid });
      }
      shiftFaction(player, { [fid]: 12 }); // la colère retombe une fois le coup porté
    }
  }
}

// bonus/malus de rendement d'une faction : ±10 % selon sa satisfaction
export function factionYield(player, fid) {
  const sat = (player.factions || {})[fid] ?? 55;
  return 1 + ((sat - 50) / 50) * 0.10;
}

// ---------- Soutien politique & assemblée ----------
// Chaque régime a un poids d'assemblée. Fort → l'assemblée VOTE lois et guerres
// (il faut du soutien). Faible → le chef décide, mais un soutien effondré = troubles.
export const SUPPORT_START = 55;
export const LOBBY_COST = 60;   // or dépensé pour faire pression sur un vote
export const LOBBY_BOOST = 14;  // points de vote gagnés par la pression

export function assemblyWeight(player) { return (GOVERNMENTS[player.government] || {}).assembly || 0; }
export function isAssemblyRegime(player) { return assemblyWeight(player) >= 0.3; }
export function assemblyThreshold(player) { return Math.round(45 + assemblyWeight(player) * 30); }

export function activeWarCount(game, playerId) {
  let n = 0;
  for (const p of game.players) if (p.id !== playerId && p.alive && isAtWar(game, playerId, p.id)) n++;
  return n;
}

// soutien visé : prospérité et paix soutiennent ; guerre et banqueroute minent.
// L'assemblée déteste la guerre ; l'autocrate s'en accommode, voire s'en légitime.
// ---------- Le corps politique : cause → effet → conséquence ----------
// Les FACTIONS sont la cause : tout ce que fait l'empire (guerres, lois, édits,
// or, commerce, blocus) ne touche qu'elles. Le SOUTIEN est l'effet : il n'a plus
// d'entrées propres, il se déduit des factions — pondérées par les PILIERS du
// régime. Un autocrate tient par ses baïonnettes et peut gouverner un peuple
// furieux ; un régime parlementaire tombe si l'opinion se retourne, ses généraux
// fussent-ils ravis. Changer de régime, c'est changer de qui l'on dépend.
export function pillarsOf(player) {
  return (GOVERNMENTS[player.government] || {}).pillars ||
    { mil: 0.25, eco: 0.25, sci: 0.25, pop: 0.25 };
}

// Le pilier dont le pouvoir dépend le plus : celui qu'il ne peut pas se fâcher.
export function keystoneFaction(player) {
  const w = pillarsOf(player);
  return Object.keys(w).sort((a, b) => w[b] - w[a])[0];
}

export function supportBaseline(game, player) {
  const w = pillarsOf(player);
  const fac = player.factions || { mil: 55, eco: 55, sci: 55, pop: 55 };
  let b = 0;
  for (const fid of Object.keys(w)) b += (fac[fid] ?? 55) * w[fid];
  // seuls les états du pouvoir lui-même pèsent encore en propre : une
  // transition inachevée fragilise, un régime rayonnant rassemble
  if (isUnstable(game, player)) b -= 15;
  b += ((govMods(player).culPct || 0) * 0.1);
  for (const id of player.doctrines || []) b += 2; // un dessein juré rassemble
  b += figureBonus(player, 'support');               // un tribun porte le pouvoir
  return Math.max(0, Math.min(100, Math.round(b)));
}

// ---------- Doctrines : le grand dessein d'une civilisation ----------
export function hasDoctrine(player, id) {
  return (player.doctrines || []).includes(id);
}

export function doctrineSlots(player) {
  return 1 + Math.floor((player.era || 0) / DOCTRINE_SLOTS_PER_ERA);
}

export function doctrineCost(player, id) {
  const def = DOCTRINES[id];
  if (!def) return Infinity;
  // chaque doctrine déjà jurée renchérit la suivante
  return Math.round(def.cost * (1 + (player.doctrines || []).length * 0.6));
}

export function canAdoptDoctrine(player, id) {
  const def = DOCTRINES[id];
  if (!def || hasDoctrine(player, id)) return false;
  if ((player.era || 0) < def.era) return false;
  if ((player.doctrines || []).length >= doctrineSlots(player)) return false;
  return (player.culture || 0) >= doctrineCost(player, id);
}

export function adoptDoctrine(game, player, id) {
  if (!canAdoptDoctrine(player, id)) return { ok: false };
  player.culture -= doctrineCost(player, id);
  player.doctrines = player.doctrines || [];
  player.doctrines.push(id);
  chronicle(game, { k: 'doctrine', p: player.id, doctrine: id });
  if (player.id === 0) game.notifications.push({ type: 'doctrine', id });
  // jurer un grand dessein rassemble : le pays se sait une direction
  player.support = Math.min(100, (player.support ?? 55) + 6);
  shiftFaction(player, { pop: 4 });
  return { ok: true };
}

// ---------- Légitimité : un pouvoir durablement conteste perd des provinces ----------
export const SECESSION_SUPPORT = 20; // sous ce soutien, la légitimité s'érode
export const SECESSION_WARN = 12;    // tours consécutifs avant l'avertissement
export const SECESSION_TURNS = 18;   // tours consécutifs avant la sécession

// la ville la plus susceptible de faire sécession : la plus lointaine de la capitale
export function secessionCandidate(game, player) {
  const mine = game.cities.filter((c) => c.owner === player.id);
  if (mine.length < 2) return null;
  const cap = mine.find((c) => c.capital) || mine[0];
  let best = null, bestD = -1;
  for (const c of mine) {
    if (c === cap || c.capital) continue;
    const d = hexDistance(c.col, c.row, cap.col, cap.row);
    if (d > bestD) { bestD = d; best = c; }
  }
  return best;
}

export function doSecession(game, player, city) {
  // la ville fait défection vers la puissance voisine la plus proche
  let newOwner = null, bestD = Infinity;
  for (const p of game.players) {
    if (p.id === player.id || !p.alive) continue;
    const cap = game.cities.find((c) => c.owner === p.id && c.capital) ||
      game.cities.find((c) => c.owner === p.id);
    if (!cap) continue;
    const d = hexDistance(city.col, city.row, cap.col, cap.row);
    if (d < bestD) { bestD = d; newOwner = p.id; }
  }
  if (newOwner == null) return false;
  city.owner = newOwner;
  city.queue = [];
  city.demand = null;
  for (const tile of game.map.tiles) if (tile.cityId === city.id) tile.owner = newOwner;
  releaseTerritories(game, city, newOwner);
  chronicle(game, { k: 'secession', from: player.id, p: newOwner, city: city.name });
  game.notifications.push({ type: 'secession', from: player.id, to: newOwner, city: city.name });
  // la pression retombe : les mécontents sont partis
  player.lowSupportTurns = 0;
  player.support = Math.min(100, (player.support ?? 55) + 12);
  shiftFaction(player, { pop: 8 });
  computeVisibility(game, game.players[newOwner]);
  checkElimination(game, player.id);
  return true;
}

export function updateSupport(game, playerId) {
  const player = game.players[playerId];
  if (player.support == null) player.support = SUPPORT_START;
  const base = supportBaseline(game, player);
  player.support = Math.max(0, Math.min(100,
    Math.round((player.support + (base - player.support) * 0.25) * 10) / 10));
  // légitimité : un soutien durablement effondré finit en sécession
  if (player.support < SECESSION_SUPPORT) player.lowSupportTurns = (player.lowSupportTurns || 0) + 1;
  else player.lowSupportTurns = 0;
  if (player.lowSupportTurns === SECESSION_WARN) {
    const cand = secessionCandidate(game, player);
    if (cand && playerId === 0) game.notifications.push({ type: 'secessionWarn', city: cand.name, left: SECESSION_TURNS - SECESSION_WARN });
  } else if (player.lowSupportTurns >= SECESSION_TURNS) {
    const cand = secessionCandidate(game, player);
    if (cand) doSecession(game, player, cand);
    else { // pas de province à perdre : le pays s'enfonce dans les troubles
      player.lowSupportTurns = 0;
      if (!isUnstable(game, player)) { player.instabilityUntil = game.turn + 3; game.notifications.push({ type: 'unrest', playerId }); }
    }
  }
  // soutien effondré : troubles (coup d'État / motion de censure) —
  // sauf loi martiale, qui verrouille la rue au prix des sciences et des arts
  if (player.support < 22 && !edictActive(player, 'martialLaw') &&
      !isUnstable(game, player) && Math.random() < 0.08) {
    player.instabilityUntil = game.turn + 3;
    game.notifications.push({ type: 'unrest', playerId });
  }
}

export function lawAppeal(player, cat) {
  return { eco: 6, sci: 8, soc: 6, mil: -8 }[cat] || 0; // l'assemblée goûte peu le militarisme
}

// vote d'une loi par l'assemblée : soutien + adhésion vs seuil (nul si le chef décide)
export function assemblyVoteLaw(game, player, cat, lobby = 0) {
  if (!isAssemblyRegime(player)) return { passed: true, ruler: true };
  const score = Math.round(player.support + lawAppeal(player, cat)) + lobby;
  const threshold = assemblyThreshold(player);
  return { passed: score >= threshold, score, threshold };
}

// l'assemblée approuve-t-elle une guerre offensive ? (un peu plus facile qu'une loi)
export function assemblyApprovesWar(game, player) {
  if (!isAssemblyRegime(player)) return true;
  return player.support >= assemblyThreshold(player) - 10;
}

// multiplicateur de rendement (goldPct / sciPct / prodPct / culPct)
export function yieldMult(game, player, key) {
  // les figures en service servent leur domaine
  let m = 1 + ((govMods(player)[key] || 0) + figureBonus(player, key)) / 100;
  // l'humeur des factions se ressent : marchands (or), lettrés (science), peuple (culture)
  if (key === 'goldPct') {
    m *= factionYield(player, 'eco');
    // frais d'empire : au-delà de 4 villes, chaque ville rogne l'or (plafond −30 %)
    const relief = hasDoctrine(player, 'imperial') ? 0.5 : 1;
    m *= 1 - Math.min(0.3, Math.max(0, cityCount(game, player.id) - 4) * 0.03) * relief;
    // fuite des capitaux : les fortunes ont passé la frontière, elles ne rentrent pas vite
    if (game.turn < (player.capitalFlightUntil || 0)) m *= 0.6;
  }
  else if (key === 'sciPct') {
    m *= factionYield(player, 'sci');
    // exode des savants : les ateliers sont vides, une génération manque
    if (game.turn < (player.brainDrainUntil || 0)) m *= 0.55;
  }
  else if (key === 'culPct') m *= factionYield(player, 'pop');
  if (isUnstable(game, player)) m *= 0.7; // le pays retient son souffle
  else if (game.turn < (player.boomUntil || 0)) m *= 1.15; // nouvel élan post-révolution
  return m;
}

// culture par tour : villes, population, bâtiments qui rayonnent, merveilles
export function cultureGain(game, player) {
  let cul = 2;
  for (const city of game.cities.filter((c) => c.owner === player.id)) {
    let cityCul = 1 + city.pop * 0.2;
    for (const b of city.buildings) cityCul += CULTURE_BUILDINGS[b] || 0;
    cityCul += city.wonders.length * 3;
    const civ3 = cityCivil(game, city);
    if (civ3.cul) cityCul *= 1 + 0.2 * civ3.cul; // la place culturelle rayonne
    cul += cityCul;
  }
  cul *= yieldMult(game, player, 'culPct');
  return Math.round(cul * 10) / 10;
}

export function govChangeCost(govId) {
  return GOV_CHANGE_COST_BASE + (GOVERNMENTS[govId].era || 0) * GOV_CHANGE_COST_PER_ERA;
}

export function availableGovernments(game, player) {
  return Object.keys(GOVERNMENTS).filter((id) =>
    id !== player.government && (GOVERNMENTS[id].era || 0) <= player.era);
}

// révolution de palais : coûte de la culture, secoue le pays quelques tours
export function changeGovernment(game, player, govId) {
  const def = GOVERNMENTS[govId];
  if (!def || govId === player.government) return false;
  if ((def.era || 0) > player.era) return false;
  const cost = govChangeCost(govId);
  if ((player.culture || 0) < cost) return false;
  player.culture -= cost;
  player.government = govId;
  player.instabilityUntil = game.turn + GOV_INSTABILITY_TURNS;
  // le nouvel ordre balaie une institution : une loi est abrogée dans la tourmente
  const lawCats = Object.keys(player.laws || {}).filter((c) => player.laws[c]);
  if (lawCats.length) {
    const cat = lawCats[Math.floor(Math.random() * lawCats.length)];
    game.notifications.push({ type: 'lawRepealed', playerId: player.id, cat, law: player.laws[cat] });
    player.laws[cat] = null;
  }
  // une fois la transition digérée : nouvel élan (+15% de rendements, 5 tours)
  player.boomUntil = game.turn + GOV_INSTABILITY_TURNS + 5;
  game.notifications.push({ type: 'govChanged', playerId: player.id, gov: govId });
  return true;
}

export function lawCooldownLeft(game, player, cat) {
  return Math.max(0, ((player.lawCd || {})[cat] || 0) - game.turn);
}

export function availableLaws(player, cat) {
  return Object.entries(LAWS[cat])
    .filter(([id, def]) => def.era <= player.era && (player.laws || {})[cat] !== id)
    .map(([id]) => id);
}

// L'assemblée vote. Plus son poids est grand, plus elle peut dire non ;
// une république bavarde rejette parfois, l'autocrate impose toujours.
export function enactLaw(game, player, cat, lawId, lobby = false) {
  const def = LAWS[cat] && LAWS[cat][lawId];
  if (!def || def.era > player.era) return { ok: false };
  if ((player.laws || {})[cat] === lawId) return { ok: false };
  if (lawCooldownLeft(game, player, cat) > 0) return { ok: false, cooldown: lawCooldownLeft(game, player, cat) };
  const lawCost = Math.round(def.cost * (hasDoctrine(player, 'parliament') ? 0.67 : 1));
  if ((player.culture || 0) < lawCost) return { ok: false, poor: true };
  if (!player.laws) player.laws = {};
  if (!player.lawCd) player.lawCd = {};
  // l'assemblée vote : le soutien fait la loi. La pression (or) n'est engagée que
  // si elle emporte réellement le vote — sinon on ne dépense rien pour rien.
  const canLobby = lobby && isAssemblyRegime(player) && player.gold >= LOBBY_COST &&
    assemblyVoteLaw(game, player, cat, LOBBY_BOOST).passed;
  const vote = assemblyVoteLaw(game, player, cat, canLobby ? LOBBY_BOOST : 0);
  if (!vote.passed) {
    player.lawCd[cat] = game.turn + LAW_REJECT_COOLDOWN;
    game.notifications.push({ type: 'lawVoted', playerId: player.id, cat, law: lawId, passed: false, score: vote.score, threshold: vote.threshold });
    return { ok: false, rejected: true, vote };
  }
  if (canLobby) player.gold -= LOBBY_COST;
  player.culture -= lawCost;
  shiftFaction(player, def.fac); // chaque loi contente les uns, fâche les autres
  player.laws[cat] = lawId;
  player.lawCd[cat] = game.turn + LAW_COOLDOWN;
  // suivre le processus légitime renforce le soutien
  player.support = Math.min(100, (player.support || SUPPORT_START) + 2);
  game.notifications.push({ type: 'lawVoted', playerId: player.id, cat, law: lawId, passed: true });
  return { ok: true };
}

export function cityCap(game, player) {
  let cap = CITY_CAP_BASE;
  for (const t of CITY_CAP_TECHS) if (player.researched.includes(t)) cap++;
  cap += player.decrees.filter((d) => d === 'charter').length;
  cap += sideEffect(player, 'cityCap');
  cap += eraPick(player, 'exp');
  return cap;
}

export function cityCount(game, playerId) {
  return game.cities.filter((c) => c.owner === playerId).length;
}

export function cityMilitaryFactor(player) {
  return edictActive(player, 'conscription') ? 1.5 : 2;
}

// ---------- Armées et légions ----------

export function isLandMilitary(def) {
  return !def.civilian && !def.naval && !def.air;
}

export function isNavalMilitary(def) {
  return !def.civilian && def.naval && !def.oneShot;
}

export function isAirMilitary(def) {
  return !def.civilian && def.air && !def.oneShot;
}

// une pile peut porter des légions : armée de terre, flotte, escadrille
export function isStackable(def) {
  // L'éclaireur est un corps de reconnaissance : il ne se fond pas dans une
  // armée. Il le faisait, et une armée qui passait sur lui l'absorbait sans
  // un mot — un empire perdait sa vue dès le premier tour sans savoir pourquoi.
  if (def.recon) return false;
  return isLandMilitary(def) || isNavalMilitary(def) || isAirMilitary(def);
}

export function isArmy(unit) {
  return Array.isArray(unit.legions) && unit.legions.length > 0;
}

export function maxLegions(game, playerId) {
  let camps = 0;
  for (const t of game.map.tiles) if (t.district === 'camp' && t.owner === playerId) camps++;
  return 2 + Math.min(3, camps);
}

export function armyStrength(unit) {
  const base = !isArmy(unit) ? UNIT_TYPES[unit.type].strength
    : unit.legions.reduce((s, l) => s + UNIT_TYPES[l].strength, 0);
  return base * (1 + promoCount(unit, 'strike') * 0.15);
}

export function armyRangedStrength(unit) {
  const base = !isArmy(unit) ? UNIT_TYPES[unit.type].ranged
    : unit.legions.reduce((s, l) => s + UNIT_TYPES[l].ranged, 0);
  return base * (1 + promoCount(unit, 'volley') * 0.25);
}

export function armyRange(unit) {
  const base = !isArmy(unit) ? UNIT_TYPES[unit.type].range
    : Math.max(...unit.legions.map((l) => UNIT_TYPES[l].range));
  return base + (base > 0 ? promoCount(unit, 'range') : 0);
}

export function armyMove(game, unit) {
  const def = UNIT_TYPES[unit.type];
  let move = isArmy(unit)
    ? Math.min(...unit.legions.map((l) => UNIT_TYPES[l].move))
    : def.move;
  if (def.naval) move += sideEffect(game.players[unit.owner], 'navalMove');
  // plus une armée porte de légions, plus elle est lente — progressivement
  // (≈ 3/4 de point par corps au-delà du premier, arrondi)
  if (isArmy(unit) && unit.legions.length > 1) move -= Math.round((unit.legions.length - 1) * 0.75);
  // posture de marche : +1 déplacement
  if (isArmy(unit)) move += (FORMATIONS[unit.formation] || FORMATIONS[DEFAULT_FORMATION]).move || 0;
  // promotion 👢 et cavaliers-nés (trait de nation)
  move += promoCount(unit, 'march');
  if (isArmy(unit)) move += govMods(game.players[unit.owner]).moveBonus || 0;
  return Math.max(1, move);
}

export function armyCityBonus(unit) {
  if (!isArmy(unit)) return UNIT_TYPES[unit.type].cityBonus || 1;
  return Math.max(...unit.legions.map((l) => UNIT_TYPES[l].cityBonus || 1));
}

// visage de l'armée : la meilleure légion de MÊLÉE si elle en a une —
// une armée mixte reste une armée de choc, pas un corps d'archers
export function strongestLegion(legions) {
  const melee = legions.filter((l) => !UNIT_TYPES[l].ranged);
  const pool = melee.length ? melee : legions;
  return [...pool].sort((a, b) =>
    (UNIT_TYPES[b].strength + UNIT_TYPES[b].ranged) - (UNIT_TYPES[a].strength + UNIT_TYPES[a].ranged))[0];
}

export function mergeArmies(game, moving, target) {
  target.legions.push(...moving.legions);
  target.type = strongestLegion(target.legions);
  target.hp = Math.min(MAX_HP, Math.round((target.hp + moving.hp) / 2) + 10);
  target.xp = Math.max(target.xp || 0, moving.xp || 0);
  removeUnit(game, moving);
}

export function loseLegions(game, unit, damage, enemyOwner) {
  if (!isArmy(unit) || unit.legions.length <= 1) return;
  const toLose = Math.min(unit.legions.length - 1, Math.floor(damage / 35));
  for (let i = 0; i < toLose; i++) {
    unit.legions.sort((a, b) =>
      (UNIT_TYPES[a].strength + UNIT_TYPES[a].ranged) - (UNIT_TYPES[b].strength + UNIT_TYPES[b].ranged));
    unit.legions.shift();
    recordLoss(game, unit.owner, enemyOwner, 1);
  }
  if (toLose > 0) unit.type = strongestLegion(unit.legions);
}

export function legionsCount(unit) {
  return isArmy(unit) ? unit.legions.length : 1;
}

// ---------- Expérience ----------

export function xpLevel(unit) {
  return Math.min(XP_MAX_LEVEL, Math.floor((unit.xp || 0) / XP_PER_LEVEL));
}

export function addXp(unit, amount) {
  unit.xp = (unit.xp || 0) + amount;
}

// ---------- Promotions : chaque niveau ★ offre un choix tactique ----------

export function promoCount(unit, id) {
  return (unit.promos || []).filter((p) => p === id).length;
}

// points de promotion gagnés (niveaux) moins ceux déjà dépensés
export function promoPointsLeft(unit) {
  return Math.max(0, xpLevel(unit) - (unit.promos || []).length);
}

export function availablePromotions(unit) {
  if (!isArmy(unit) || promoPointsLeft(unit) <= 0) return [];
  return Object.keys(PROMOTIONS).filter((id) => {
    if (PROMOTIONS[id].needsRanged && armyRangedStrength(unit) <= 0) return false;
    return promoCount(unit, id) < 2; // deux fois la même au maximum
  });
}

export function applyPromotion(game, unit, id) {
  if (!availablePromotions(unit).includes(id)) return false;
  if (!unit.promos) unit.promos = [];
  unit.promos.push(id);
  computeVisibility(game, game.players[unit.owner]); // l'œil d'aigle voit tout de suite
  return true;
}

// plafond de légions PROPRE à une armée : national + promotions 🎖️
export function armyMaxLegions(game, unit) {
  return maxLegions(game, unit.owner) + promoCount(unit, 'legion');
}

// ---------- Déplacement (les routes accélèrent tout) ----------

export function moveCost(game, unit, col, row) {
  const tile = tileAt(game, col, row);
  if (!tile) return Infinity;
  const def = UNIT_TYPES[unit.type];
  const other = unitAt(game, col, row);
  if (other && other.owner === unit.owner) {
    if (isArmy(unit) && isArmy(other) &&
        UNIT_TYPES[unit.type].naval === UNIT_TYPES[other.type].naval &&
        unit.legions.length + other.legions.length <= armyMaxLegions(game, unit)) {
      // fusion autorisée (terre avec terre, mer avec mer)
    } else {
      return Infinity;
    }
  }
  if (other && other.owner !== unit.owner && !isAtWar(game, unit.owner, other.owner)) return Infinity;
  const city = cityAt(game, col, row);
  if (city && city.owner !== unit.owner && !isAtWar(game, unit.owner, city.owner)) return Infinity;
  if (def.air) return 1;
  const water = TERRAINS[tile.terrain].water;
  if (def.naval ? !water : water) return Infinity;
  if (tile.relief === 'mountain' || tile.naturalWonder) return Infinity;
  if (!def.naval && tile.road) return tile.road === 2 ? RAIL_MOVE_COST : ROAD_MOVE_COST;
  return TERRAINS[tile.terrain].moveCost + RELIEFS[tile.relief].moveCost + FEATURES[tile.feature].moveCost;
}

export function findPath(game, unit, targetCol, targetRow, maxCost = 60) {
  const { width } = game.map;
  const startKey = unit.row * width + unit.col;
  const targetKey = targetRow * width + targetCol;
  if (startKey === targetKey) return [];
  const dist = new Map([[startKey, 0]]);
  const prev = new Map();
  const frontier = [[0, unit.col, unit.row]];
  while (frontier.length) {
    let bi = 0;
    for (let i = 1; i < frontier.length; i++) if (frontier[i][0] < frontier[bi][0]) bi = i;
    const [d, c, r] = frontier.splice(bi, 1)[0];
    const key = r * width + c;
    if (key === targetKey) break;
    if (d > (dist.get(key) ?? Infinity) || d > maxCost) continue;
    for (const [nc, nr] of neighbors(c, r)) {
      const nKey = nr * width + nc;
      let cost = moveCost(game, unit, nc, nr);
      if (nKey === targetKey && cost === Infinity) {
        const tile = tileAt(game, nc, nr);
        if (tile) {
          const def = UNIT_TYPES[unit.type];
          const water = TERRAINS[tile.terrain].water;
          const passable = def.air ||
            (tile.relief !== 'mountain' && !tile.naturalWonder && (def.naval ? water : !water));
          if (passable) cost = 1;
        }
      }
      if (cost === Infinity) continue;
      const nd = d + cost;
      if (nd < (dist.get(nKey) ?? Infinity)) {
        dist.set(nKey, nd);
        prev.set(nKey, key);
        frontier.push([nd, nc, nr]);
      }
    }
  }
  if (!prev.has(targetKey)) return null;
  const path = [];
  let k = targetKey;
  while (k !== startKey) {
    path.unshift([k % width, Math.floor(k / width)]);
    k = prev.get(k);
  }
  return path;
}

export function advanceAlongPath(game, unit) {
  while (unit.path && unit.path.length && unit.moves > 0) {
    const [c, r] = unit.path[0];
    const otherUnit = unitAt(game, c, r);
    const enemyCity = cityAt(game, c, r);
    const def = UNIT_TYPES[unit.type];
    if (otherUnit && otherUnit.owner === unit.owner) {
      if (isArmy(unit) && isArmy(otherUnit) &&
          UNIT_TYPES[unit.type].naval === UNIT_TYPES[otherUnit.type].naval &&
          unit.legions.length + otherUnit.legions.length <= armyMaxLegions(game, unit)) {
        unit.moves = Math.max(0, unit.moves - 1);
        mergeArmies(game, unit, otherUnit);
        computeVisibility(game, game.players[otherUnit.owner]);
      }
      unit.path = null;
      return;
    }
    if (otherUnit && otherUnit.owner !== unit.owner) {
      if (def.oneShot) { unit.path = null; return; }
      if (!def.civilian && armyStrength(unit) > 0) {
        declareWar(game, unit.owner, otherUnit.owner);
        // la bataille tactique se déclenche TOUJOURS entre deux piles du joueur/ennemi
        if (unit.owner === 0 && isArmy(unit) && isArmy(otherUnit)) {
          unit.moves = 0;
          (game.pendingBattles || (game.pendingBattles = [])).push({ attackerId: unit.id, defenderId: otherUnit.id, playerAttacks: true });
        } else {
          meleeAttack(game, unit, otherUnit);
        }
      }
      unit.path = null;
      return;
    }
    if (enemyCity && enemyCity.owner !== unit.owner) {
      if (def.oneShot) {
        declareWar(game, unit.owner, enemyCity.owner);
        nukeStrike(game, unit, enemyCity);
      } else if (!def.civilian && armyStrength(unit) > 0 && !def.naval && !def.air) {
        declareWar(game, unit.owner, enemyCity.owner);
        attackCity(game, unit, enemyCity);
      }
      unit.path = null;
      return;
    }
    const nextTile = tileAt(game, c, r);
    if (nextTile && nextTile.district && nextTile.owner !== -1 &&
        nextTile.owner !== unit.owner && isAtWar(game, unit.owner, nextTile.owner)) {
      if (!def.civilian && armyStrength(unit) > 0 && !def.naval && !def.air) {
        attackDistrictTile(game, unit, nextTile);
        if (nextTile.district) { unit.path = null; return; }
        continue;
      }
      unit.path = null;
      return;
    }
    const cost = moveCost(game, unit, c, r);
    if (cost === Infinity) { unit.path = null; return; }
    if (cost > unit.moves && unit.moves < armyMove(game, unit)) return;
    unit.moves = Math.max(0, unit.moves - cost);
    unit.col = c; unit.row = r;
    unit.path.shift();
    unit.fortified = false;
    unit.working = null;
    computeVisibility(game, game.players[unit.owner]);
  }
  if (unit.path && !unit.path.length) unit.path = null;
}

// ---------- Combat : formations + terrain (Clausewitz) + vétérance ----------

export function combatDamage(strA, strD, rng01) {
  if (strA <= 0) return 0;
  const diff = strA - strD;
  return Math.round(30 * Math.exp(0.04 * diff) * (0.8 + rng01 * 0.4));
}

export function effectiveStrength(game, unit, mode, context = {}) {
  const base = mode === 'attack'
    ? (context.useRanged ? armyRangedStrength(unit) : armyStrength(unit))
    : armyStrength(unit);
  if (base <= 0) return 0;
  let mult = 1;
  // le moral des militaires : une caste choyée se bat mieux (±5 %)
  const milSat = ((game.players[unit.owner] || {}).factions || {}).mil ?? 55;
  mult *= 1 + ((milSat - 50) / 50) * 0.05;
  const tile = tileAt(game, unit.col, unit.row);
  const form = isArmy(unit) ? (FORMATIONS[unit.formation] || FORMATIONS[DEFAULT_FORMATION]) : null;
  if (form) mult *= (mode === 'attack' ? form.atk : form.def);

  if (mode === 'defense' && tile) {
    if (tile.relief === 'hills') mult *= 1.15;
    if (tile.feature === 'forest') mult *= 1.1;
    if (tile.owner === unit.owner) mult *= 1.1;
    if (unit.fortified) mult *= 1.15;
    if (tile.greatWall && tile.owner === unit.owner) mult *= 1.25; // le rempart porte ses soldats
  }
  if (mode === 'attack' && context.enemy) {
    const enemyTile = tileAt(game, context.enemy.col, context.enemy.row);
    if (tile && enemyTile && enemyTile.relief === 'hills' && tile.relief !== 'hills') mult *= 0.9;
  }
  if (context.enemy) {
    for (const p of game.players) {
      if (p.id === unit.owner || !p.alive) continue;
      const rel = relationOf(game, unit.owner, p.id);
      if (rel && (rel.treaties.mil || rel.alliance || rel.union) &&
          isAtWar(game, p.id, context.enemy.owner)) { mult *= 1.15; break; }
    }
  }
  // études : exercices militaires, balistique
  const player = game.players[unit.owner];
  if (isArmy(unit)) mult *= 1 + sideEffect(player, 'armyStr');
  if (mode === 'attack' && context.useRanged) mult *= 1 + sideEffect(player, 'rangedStr');
  // vétérance
  mult *= 1 + xpLevel(unit) * XP_STRENGTH_BONUS;
  return base * mult * (unit.hp / MAX_HP / 2 + 0.5);
}

export function rangedDamageFactor(defender) {
  return 1;
}

// ---------- Batailles en manches (système Humankind, version légère) ----------

export const BATTLE_ACTIONS = {
  charge:  { atk: 1.2, def: 0.9 },
  hold:    { atk: 0.85, def: 1.2 },
  retreat: { atk: 0.5, def: 0.8 },
};

export function resolveBattleRound(game, atk, def, atkAction, defAction) {
  const aAct = BATTLE_ACTIONS[atkAction] || BATTLE_ACTIONS.hold;
  const dAct = BATTLE_ACTIONS[defAction] || BATTLE_ACTIONS.hold;
  recordBattle(game, atk.owner, def.owner);
  const strA = effectiveStrength(game, atk, 'attack', { enemy: def }) * aAct.atk;
  const strD = effectiveStrength(game, def, 'defense', { enemy: atk }) * dAct.def;
  const dmgToDef = combatDamage(strA, strD, Math.random());
  const strDA = effectiveStrength(game, def, 'attack', { enemy: atk }) * dAct.atk;
  const strAD = effectiveStrength(game, atk, 'defense', { enemy: def }) * aAct.def;
  const dmgToAtk = combatDamage(strDA, strAD, Math.random());

  def.hp -= dmgToDef;
  atk.hp -= dmgToAtk;
  const report = {
    dmgToDef, dmgToAtk, atkDied: false, defDied: false,
    atkRetreated: false, defRetreated: false, legionLostAtk: 0, legionLostDef: 0,
  };
  if (def.hp <= 0 && atk.hp <= 0) atk.hp = 5;

  const legA = legionsCount(atk), legD = legionsCount(def);
  if (def.hp > 0) { loseLegions(game, def, dmgToDef, atk.owner); report.legionLostDef = legD - legionsCount(def); }
  if (atk.hp > 0) { loseLegions(game, atk, dmgToAtk, def.owner); report.legionLostAtk = legA - legionsCount(atk); }

  addXp(atk, XP_PER_ROUND);
  addXp(def, XP_PER_ROUND);

  if (def.hp <= 0) {
    report.defDied = true;
    addXp(atk, XP_PER_KILL);
    notifyKill(game, def, atk.owner);
    recordLoss(game, def.owner, atk.owner, legionsCount(def));
    const [c, r] = [def.col, def.row];
    removeUnit(game, def);
    if (atk.hp > 0 && !UNIT_TYPES[atk.type].air) { atk.col = c; atk.row = r; }
    computeVisibility(game, game.players[atk.owner]);
  }
  if (atk.hp <= 0) {
    report.atkDied = true;
    addXp(def, XP_PER_KILL);
    notifyKill(game, atk, def.owner);
    recordLoss(game, atk.owner, def.owner, legionsCount(atk));
    removeUnit(game, atk);
  }
  if (!report.defDied && defAction === 'retreat') report.defRetreated = retreatUnit(game, def, atk);
  if (!report.atkDied && atkAction === 'retreat') report.atkRetreated = retreatUnit(game, atk, def);
  return report;
}

export function retreatUnit(game, unit, enemy) {
  let best = null, bestDist = hexDistance(unit.col, unit.row, enemy.col, enemy.row);
  for (const [c, r] of neighbors(unit.col, unit.row)) {
    if (moveCost(game, unit, c, r) === Infinity) continue;
    if (unitAt(game, c, r) || cityAt(game, c, r)) continue;
    const d = hexDistance(c, r, enemy.col, enemy.row);
    if (d > bestDist) { bestDist = d; best = [c, r]; }
  }
  if (!best) return false;
  unit.col = best[0]; unit.row = best[1];
  unit.moves = 0;
  unit.retreatMalus = true;
  unit.fortified = false;
  computeVisibility(game, game.players[unit.owner]);
  return true;
}

export function autoBattle(game, atk, def) {
  for (let round = 1; round <= 3; round++) {
    if (!game.units.includes(atk) || !game.units.includes(def)) break;
    const pick = (u, other) => {
      if (u.hp < 30 && Math.random() < 0.5) return 'retreat';
      return game.players[u.owner].personality === 'aggressive' || u.hp > other.hp ? 'charge' : 'hold';
    };
    const report = resolveBattleRound(game, atk, def, pick(atk, def), pick(def, atk));
    if (report.atkDied || report.defDied || report.atkRetreated || report.defRetreated) break;
  }
  if (game.units.includes(atk)) atk.moves = 0;
}

export function aiBattleAction(game, unit, enemy) {
  if (unit.hp < 30 && Math.random() < 0.5) return 'retreat';
  return game.players[unit.owner].personality === 'aggressive' || unit.hp > enemy.hp ? 'charge' : 'hold';
}

export function meleeAttack(game, attacker, defender) {
  const defDef = UNIT_TYPES[defender.type];
  attacker.moves = 0;
  attacker.fortified = false;
  recordBattle(game, attacker.owner, defender.owner);
  if (defDef.civilian) {
    notifyKill(game, defender, attacker.owner);
    recordLoss(game, defender.owner, attacker.owner, 1);
    const [c, r] = [defender.col, defender.row];
    removeUnit(game, defender);
    attacker.col = c; attacker.row = r;
    computeVisibility(game, game.players[attacker.owner]);
    return;
  }
  const strA = effectiveStrength(game, attacker, 'attack', { enemy: defender });
  const strD = effectiveStrength(game, defender, 'defense', { enemy: attacker });
  const dmgToDef = combatDamage(strA, strD, Math.random());
  const dmgToAtk = combatDamage(strD, strA, Math.random());
  defender.hp -= dmgToDef;
  attacker.hp -= dmgToAtk;
  pushFx(game, defender.col, defender.row, '-' + dmgToDef, '#e88');
  pushFx(game, attacker.col, attacker.row, '-' + dmgToAtk, '#f0b060');
  if (defender.hp <= 0 && attacker.hp <= 0) attacker.hp = 5;
  if (defender.hp > 0) loseLegions(game, defender, dmgToDef, attacker.owner);
  if (attacker.hp > 0) loseLegions(game, attacker, dmgToAtk, defender.owner);
  addXp(attacker, XP_PER_ROUND);
  addXp(defender, XP_PER_ROUND);
  if (defender.hp <= 0) {
    addXp(attacker, XP_PER_KILL);
    notifyKill(game, defender, attacker.owner);
    recordLoss(game, defender.owner, attacker.owner, legionsCount(defender));
    const [c, r] = [defender.col, defender.row];
    removeUnit(game, defender);
    if (!UNIT_TYPES[attacker.type].air) { attacker.col = c; attacker.row = r; }
    computeVisibility(game, game.players[attacker.owner]);
  }
  if (attacker.hp <= 0) {
    notifyKill(game, attacker, defender.owner);
    recordLoss(game, attacker.owner, defender.owner, legionsCount(attacker));
    removeUnit(game, attacker);
  }
  // bataille sans mort : le perdant (le plus amoché) est repoussé d'une case, ce
  // qui empêche d'attaquer/ré-attaquer en boucle la même pile sur place. Une
  // garnison ne quitte pas sa ville.
  if (defender.hp > 0 && attacker.hp > 0) {
    const loser = defender.hp <= attacker.hp ? defender : attacker;
    const other = loser === defender ? attacker : defender;
    if (!cityAt(game, loser.col, loser.row) && retreatUnit(game, loser, other)) {
      computeVisibility(game, game.players[loser.owner]);
    }
  }
}

export function rangedAttack(game, attacker, defender) {
  attacker.moves = 0;
  attacker.fortified = false;
  declareWar(game, attacker.owner, defender.owner);
  recordBattle(game, attacker.owner, defender.owner);
  const strA = effectiveStrength(game, attacker, 'attack', { enemy: defender, useRanged: true });
  const strD = effectiveStrength(game, defender, 'defense', { enemy: attacker });
  const dmg = Math.round(combatDamage(strA, strD, Math.random()) * rangedDamageFactor(defender));
  defender.hp -= dmg;
  pushFx(game, defender.col, defender.row, '-' + dmg, '#e88');
  addXp(attacker, XP_PER_ROUND);
  if (defender.hp > 0) loseLegions(game, defender, dmg, attacker.owner);
  if (defender.hp <= 0) {
    addXp(attacker, XP_PER_KILL);
    notifyKill(game, defender, attacker.owner);
    recordLoss(game, defender.owner, attacker.owner, legionsCount(defender));
    removeUnit(game, defender);
  }
}

export function cityStrength(game, city) {
  let s = 14 + city.pop + game.players[city.owner].era * 3;
  for (const b of city.buildings) s += BUILDINGS[b].defense || 0;
  for (const w of city.wonders) s += WONDERS[w].defense || 0;
  return s;
}

export function attackCity(game, attacker, city) {
  attacker.moves = 0;
  attacker.fortified = false;
  recordBattle(game, attacker.owner, city.owner);
  const strA = effectiveStrength(game, attacker, 'attack', {}) * armyCityBonus(attacker);
  const strD = cityStrength(game, city) * (city.hp / CITY_MAX_HP / 2 + 0.5);
  const dmgCity = combatDamage(strA, strD, Math.random());
  city.hp -= dmgCity;
  pushFx(game, city.col, city.row, '-' + dmgCity, '#e88');
  const dmgBack = Math.round(combatDamage(strD, strA, Math.random()) * 0.5);
  attacker.hp -= dmgBack;
  pushFx(game, attacker.col, attacker.row, '-' + dmgBack, '#f0b060');
  addXp(attacker, XP_PER_ROUND);
  if (attacker.hp > 0) loseLegions(game, attacker, dmgBack, city.owner);
  if (attacker.hp <= 0) {
    notifyKill(game, attacker, city.owner);
    recordLoss(game, attacker.owner, city.owner, legionsCount(attacker));
    removeUnit(game, attacker);
    return;
  }
  if (city.hp <= 0) captureCity(game, city, attacker);
}

export function rangedAttackCity(game, attacker, city) {
  attacker.moves = 0;
  attacker.fortified = false;
  declareWar(game, attacker.owner, city.owner);
  recordBattle(game, attacker.owner, city.owner);
  const strA = effectiveStrength(game, attacker, 'attack', { useRanged: true }) * armyCityBonus(attacker);
  const strD = cityStrength(game, city) * (city.hp / CITY_MAX_HP / 2 + 0.5);
  const dmgCity2 = combatDamage(strA, strD, Math.random());
  city.hp = Math.max(1, city.hp - dmgCity2);
  pushFx(game, city.col, city.row, '-' + dmgCity2, '#e88');
  addXp(attacker, XP_PER_ROUND);
}

// ---------- Attaquer un quartier ----------

export function attackDistrictTile(game, attacker, tile) {
  attacker.moves = 0;
  attacker.fortified = false;
  recordBattle(game, attacker.owner, tile.owner);
  const strA = effectiveStrength(game, attacker, 'attack', {});
  const strD = 22 + game.players[tile.owner].era * 2 + (tile.barricade ? 8 : 0);
  const dmg = combatDamage(strA, strD, Math.random());
  tile.districtHp = (tile.districtHp ?? DISTRICT_MAX_HP) - dmg;
  pushFx(game, tile.col, tile.row, '-' + dmg, '#e88');
  game.notifications.push({ type: 'districtAttacked', owner: tile.owner, district: tile.district });
  if (tile.districtHp <= 0) destroyDistrict(game, tile);
}

export function rangedAttackDistrictTile(game, attacker, tile) {
  attacker.moves = 0;
  attacker.fortified = false;
  declareWar(game, attacker.owner, tile.owner);
  recordBattle(game, attacker.owner, tile.owner);
  const strA = effectiveStrength(game, attacker, 'attack', { useRanged: true });
  const strD = 22 + game.players[tile.owner].era * 2 + (tile.barricade ? 8 : 0);
  const dmg = combatDamage(strA, strD, Math.random());
  tile.districtHp = (tile.districtHp ?? DISTRICT_MAX_HP) - dmg;
  pushFx(game, tile.col, tile.row, '-' + dmg, '#e88');
  game.notifications.push({ type: 'districtAttacked', owner: tile.owner, district: tile.district });
  if (tile.districtHp <= 0) destroyDistrict(game, tile);
}

export function destroyDistrict(game, tile) {
  game.notifications.push({ type: 'districtDestroyed', owner: tile.owner, district: tile.district });
  tile.district = null;
  tile.districtHp = 0;
  tile.districtQueue = [];
  tile.districtProd = 0;
}

// ---------- Frappe nucléaire ----------

export function nukeStrike(game, missile, city) {
  city.hp = 1;
  city.pop = Math.max(1, Math.floor(city.pop / 2));
  for (let i = 0; i < 2 && city.buildings.length; i++) {
    city.buildings.splice(Math.floor(Math.random() * city.buildings.length), 1);
  }
  for (const u of [...game.units]) {
    if (u.id === missile.id) continue;
    if (hexDistance(u.col, u.row, city.col, city.row) <= 1) {
      u.hp -= 80;
      if (u.hp <= 0) {
        notifyKill(game, u);
        recordLoss(game, u.owner, missile.owner, legionsCount(u));
        removeUnit(game, u);
      }
    }
  }
  recordBattle(game, missile.owner, city.owner);
  removeUnit(game, missile);
  game.notifications.push({ type: 'nukeStrike', cityId: city.id, owner: missile.owner, victim: city.owner });
  for (const p of game.players) {
    if (p.id !== missile.owner && p.alive) shiftOpinion(game, missile.owner, p.id, -40);
  }
}

export function captureCity(game, city, attacker) {
  const oldOwner = city.owner;
  city.owner = attacker.owner;
  city.hp = Math.round(CITY_MAX_HP * 0.4);
  city.pop = Math.max(1, city.pop - 1);
  city.queue = [];
  for (const tile of game.map.tiles) if (tile.cityId === city.id) tile.owner = attacker.owner;
  releaseTerritories(game, city, attacker.owner); // les provinces suivent leur cité
  attacker.col = city.col; attacker.row = city.row;
  const war = activeWar(game, attacker.owner, oldOwner);
  if (war) war.cities.push({ name: city.name, from: oldOwner, to: attacker.owner, turn: game.turn });
  chronicle(game, { k: 'capture', from: oldOwner, p: attacker.owner, city: city.name });
  game.notifications.push({ type: 'cityCaptured', cityId: city.id, from: oldOwner, to: attacker.owner });
  computeVisibility(game, game.players[attacker.owner]);
  checkElimination(game, oldOwner);
}

export function notifyKill(game, unit, victor) {
  game.notifications.push({ type: 'unitKilled', owner: unit.owner, unitType: unit.type });
  // détruire une armée constituée est un fait d'armes ; pas une escarmouche
  if (victor != null && victor !== unit.owner && isArmy(unit)) {
    awardPrestige(game, victor, 'battle', unit.type);
  }
}

export function checkElimination(game, playerId) {
  const p = game.players[playerId];
  if (!p.alive) return;
  const hasCity = game.cities.some((c) => c.owner === playerId);
  const hasSettler = game.units.some((u) => u.owner === playerId && u.type === 'settler');
  if (!hasCity && !hasSettler) {
    p.alive = false;
    game.units = game.units.filter((u) => u.owner !== playerId);
    for (const w of game.wars) {
      if (w.endTurn === null && (w.a === playerId || w.b === playerId)) w.endTurn = game.turn;
    }
    game.notifications.push({ type: 'civDestroyed', playerId });
  }
}

// ---------- Villes ----------

export function canFoundCity(game, col, row, ownerId = null) {
  const tile = tileAt(game, col, row);
  if (!tile || TERRAINS[tile.terrain].water || tile.relief === 'mountain' || tile.naturalWonder) return false;
  if (game.cities.some((c) => hexDistance(c.col, c.row, col, row) < 3)) return false;
  if (ownerId !== null) {
    const player = game.players[ownerId];
    if (cityCount(game, ownerId) >= cityCap(game, player)) return false;
  }
  return true;
}

export function foundCity(game, settler) {
  if (!canFoundCity(game, settler.col, settler.row, settler.owner)) return null;
  const player = game.players[settler.owner];
  const civ = civOf(player);
  const name = civ.cities[player.cityNameIndex % civ.cities.length] +
    (player.cityNameIndex >= civ.cities.length ? ' ' + (Math.floor(player.cityNameIndex / civ.cities.length) + 1) : '');
  player.cityNameIndex++;
  const city = {
    id: game.nextId++, owner: settler.owner, name,
    col: settler.col, row: settler.row,
    pop: 1, foodStore: 0, prodStore: 0, queue: [],
    buildings: [], wonders: [], hp: CITY_MAX_HP,
    capital: !game.cities.some((c) => c.owner === settler.owner),
  };
  game.cities.push(city);
  claimTile(game, city, city.col, city.row);
  // on ne fonde pas sur une case : on prend un territoire
  const home = territoryOf(game, city.col, city.row);
  if (home && home.cityId === -1) attachTerritory(game, city, home.id, true);
  else {
    for (const [c, r] of neighbors(city.col, city.row)) {
      const t = tileAt(game, c, r);
      if (t && t.owner === -1) claimTile(game, city, c, r);
    }
  }
  removeUnit(game, settler);
  computeVisibility(game, player);
  chronicle(game, { k: 'city', p: city.owner, city: name });
  game.notifications.push({ type: 'newCity', cityId: city.id, owner: city.owner });
  // coloniser près d'une autre puissance : grief territorial pour le voisin
  for (const p of game.players) {
    if (p.id === city.owner || !p.alive) continue;
    if (game.cities.some((c) => c.owner === p.id && hexDistance(c.col, c.row, city.col, city.row) <= 4)) {
      addGrievance(game, p.id, city.owner, 'territorial');
    }
  }
  return city;
}

// ---------- Provinces : une cité administre des territoires ----------
// Fonder une cité, c'est prendre un TERRITOIRE entier. Ensuite, on rattache les
// territoires voisins : ils deviennent les provinces de cette cité, qui les
// administre. Le nombre de cités reste plafonné — c'est en s'annexant des
// provinces qu'un empire s'étend, pas en semant des villes partout.
export function territoriesOf(game) { return (game.map && game.map.territories) || []; }

export function territoryOf(game, col, row) {
  const tile = tileAt(game, col, row);
  if (!tile || tile.territoryId == null || tile.territoryId < 0) return null;
  return territoriesOf(game)[tile.territoryId] || null;
}

export function territoriesOfCity(game, city) {
  return territoriesOf(game).filter((tr) => tr.cityId === city.id);
}

// Ce qu'une cité peut administrer : sa propre terre, plus ce que l'époque permet.
export function adminCap(game, city) {
  const player = game.players[city.owner];
  let cap = 2 + Math.floor((player.era || 0) / 2);
  if (city.capital) cap += 1;                       // la capitale porte plus loin
  for (const t of game.map.tiles) {
    if (t.cityId === city.id && t.district === 'tradePlace') cap += 1; // les marchés relient
  }
  return cap;
}

// Prix d'un rattachement : le rayonnement se paie, et l'éloignement le renchérit.
export function attachCost(game, city, terr) {
  const d = hexDistance(city.col, city.row, terr.col, terr.row);
  const owned = territoriesOfCity(game, city).length;
  return Math.round(25 + d * 4 + owned * 12 + (game.players[city.owner].era || 0) * 5);
}

// Deux territoires se touchent-ils ?
export function territoryTouches(game, terr, cityTerrIds) {
  const { width } = game.map;
  for (const idx of terr.tiles) {
    const c = idx % width, r = Math.floor(idx / width);
    for (const [nc, nr] of neighbors(c, r)) {
      const n = tileAt(game, nc, nr);
      if (n && cityTerrIds.has(n.territoryId)) return true;
    }
  }
  return false;
}

// Les territoires qu'une cité pourrait s'annexer : libres et contigus aux siens.
export function attachableTerritories(game, city) {
  const mine = territoriesOfCity(game, city);
  if (!mine.length) return [];
  const ids = new Set(mine.map((tr) => tr.id));
  return territoriesOf(game).filter((tr) =>
    tr.cityId === -1 && tr.tiles.length > 0 && territoryTouches(game, tr, ids));
}

export function canAttachTerritory(game, city, terrId) {
  const terr = territoriesOf(game)[terrId];
  if (!terr || terr.cityId !== -1) return false;
  if (territoriesOfCity(game, city).length >= adminCap(game, city)) return false;
  if (game.players[city.owner].prestige < attachCost(game, city, terr)) return false;
  return attachableTerritories(game, city).some((tr) => tr.id === terrId);
}

// Rattacher : tout le territoire passe sous l'administration de la cité.
export function attachTerritory(game, city, terrId, free = false) {
  const terr = territoriesOf(game)[terrId];
  if (!terr) return { ok: false };
  if (!free && !canAttachTerritory(game, city, terrId)) return { ok: false };
  if (!free) game.players[city.owner].prestige -= attachCost(game, city, terr);
  terr.cityId = city.id;
  terr.owner = city.owner;
  const { width } = game.map;
  for (const idx of terr.tiles) {
    const tile = game.map.tiles[idx];
    tile.owner = city.owner;
    tile.cityId = city.id;
  }
  computeVisibility(game, game.players[city.owner]);
  chronicle(game, { k: 'attach', p: city.owner, city: city.name });
  if (city.owner === 0) game.notifications.push({ type: 'attach', city: city.name, n: terr.tiles.length });
  return { ok: true };
}

// Une cité perdue ou détruite rend ses provinces au monde.
export function releaseTerritories(game, city, newOwner) {
  for (const tr of territoriesOfCity(game, city)) {
    if (newOwner == null) { tr.cityId = -1; tr.owner = -1; }
    else tr.owner = newOwner;
  }
}

export function claimTile(game, city, col, row) {
  const tile = tileAt(game, col, row);
  if (tile) { tile.owner = city.owner; tile.cityId = city.id; }
}

export function expandBorders(game, city) {
  let best = null, bestScore = -1;
  for (const [c, r] of tilesInRange(city.col, city.row, 3, game.map.width, game.map.height)) {
    const tile = tileAt(game, c, r);
    if (!tile || tile.owner !== -1 || tile.relief === 'mountain') continue;
    const touching = neighbors(c, r).some(([nc, nr]) => {
      const n = tileAt(game, nc, nr);
      return n && n.cityId === city.id;
    });
    if (!touching) continue;
    const y = tileYields(tile);
    const score = y.food * 1.2 + y.prod + y.gold * 0.6 +
      (tile.resource ? 2 : 0) + (tile.naturalWonder ? 12 : 0);
    if (score > bestScore) { bestScore = score; best = tile; }
  }
  if (best) claimTile(game, city, best.col, best.row);
}

export function tileYields(tile) {
  const t = TERRAINS[tile.terrain];
  const rel = RELIEFS[tile.relief];
  const feat = FEATURES[tile.feature];
  let food = t.food + rel.food + feat.food;
  let prod = t.prod + rel.prod + feat.prod;
  let gold = t.gold;
  if (tile.resource) {
    const res = RESOURCES[tile.resource];
    food += res.food; prod += res.prod; gold += res.gold;
  }
  if (tile.improvement) {
    const imp = IMPROVEMENTS[tile.improvement];
    food += imp.food; prod += imp.prod;
    if (tile.resource) {
      if (tile.improvement === 'mine' && ['iron', 'stone', 'gold'].includes(tile.resource)) prod += 1;
      if (tile.improvement === 'pasture' && ['cattle', 'horses'].includes(tile.resource)) prod += 1;
      if (tile.improvement === 'farm' && tile.resource === 'wheat') food += 1;
    }
  }
  // un fleuve : l'eau douce, les moulins, le limon
  if (tile.river) { food += 1; gold += 1; }
  if (tile.district) prod += 1;
  if (tile.wonder) gold += 2; // une merveille attire les foules
  if (tile.road) gold += tile.road === 2 ? 1 : 0.5; // le commerce suit les routes
  return { food, prod, gold };
}

// Une ville soulevée cesse d'obéir : elle nourrit les siens et rien de plus.
export function cityInUnrest(game, city) {
  return game.turn < (city.unrestUntil || 0);
}

export function cityYields(game, city) {
  const player = game.players[city.owner];
  const center = tileAt(game, city.col, city.row);
  const centerY = tileYields(center);
  let food = Math.max(2, centerY.food), prod = Math.max(1, centerY.prod) + 1, gold = centerY.gold + 1;
  let sci = 1 + Math.round(city.pop * 0.6);
  const ownedTiles = game.map.tiles.filter((t) => t.cityId === city.id && !(t.col === city.col && t.row === city.row));
  const workable = ownedTiles
    .filter((t) => !t.naturalWonder)
    .map((t) => tileYields(t))
    .sort((a, b) => (b.food * 1.2 + b.prod + b.gold * 0.5) - (a.food * 1.2 + a.prod + a.gold * 0.5));
  for (let i = 0; i < Math.min(city.pop, workable.length); i++) {
    food += workable[i].food; prod += workable[i].prod; gold += workable[i].gold;
  }
  for (const t of ownedTiles) {
    if (t.naturalWonder) {
      const nw = NATURAL_WONDERS[t.naturalWonder];
      food += nw.food; prod += nw.prod; gold += nw.gold; sci += nw.sci;
    }
    if (t.district && DISTRICTS[t.district].prodBonus) prod += DISTRICTS[t.district].prodBonus;
  }
  for (const b of city.buildings) {
    const def = BUILDINGS[b];
    food += def.food; prod += def.prod; gold += def.gold; sci += def.sci;
  }
  for (const w of city.wonders) {
    const def = WONDERS[w];
    food += def.food; prod += def.prod; gold += def.gold; sci += def.sci;
  }
  // études d'empire
  food += sideEffect(player, 'foodPerCity');
  prod += sideEffect(player, 'prodPerCity');
  gold += sideEffect(player, 'goldPerCity');
  sci += sideEffect(player, 'sciPerCity') + (govMods(player).sciPerCity || 0);
  // spécialisation : l'académie fait rayonner la science de SA ville,
  // la place commerciale enrichit la sienne (davantage à chaque niveau)
  const civ2 = cityCivil(game, city);
  if (civ2.academy) sci = sci * 1.5 + 2;
  if (civ2.trade) gold *= 1 + 0.15 * civ2.trade;
  if (cityInUnrest(game, city)) { prod *= 0.25; gold = 0; sci *= 0.3; } // jacquerie
  return { food: Math.round(food * 10) / 10, prod: Math.round(prod * 10) / 10, gold: Math.round(gold * 10) / 10, sci: Math.round(sci) };
}

export function foodNeededToGrow(pop) {
  return Math.round((15 + 8 * (pop - 1) + Math.pow(pop - 1, 1.5)) * GROWTH_MULT);
}

export function wonderBuiltAnywhere(game, wonderId) {
  return game.cities.some((c) => c.wonders.includes(wonderId));
}

export function cityDistricts(game, city) {
  return game.map.tiles.filter((t) => t.cityId === city.id && t.district);
}

export function productionOptions(game, city) {
  const player = game.players[city.owner];
  const opts = [];
  const factor = cityMilitaryFactor(player);
  for (const [id, def] of Object.entries(UNIT_TYPES)) {
    if (!hasTech(player, def.tech)) continue;
    if (def.naval || def.air || def.oneShot) continue;
    if (id === 'settler' && cityCount(game, city.owner) >= cityCap(game, player)) continue;
    const lawFactor = 1 + (govMods(player).unitCostPct || 0) / 100;
    const cost = def.civilian ? def.cost : Math.round(def.cost * factor * lawFactor);
    opts.push({ kind: 'unit', id, cost });
  }
  for (const [id, def] of Object.entries(BUILDINGS)) {
    if (!hasTech(player, def.tech)) continue;
    if (city.buildings.includes(id) || city.queue.some((q) => q.kind === 'building' && q.id === id)) continue;
    if (def.capitalOnly && !city.capital) continue;
    if (def.uniqueEmpire && game.cities.some((c) => c.owner === city.owner &&
      (c.buildings.includes(id) || c.queue.some((q) => q.kind === 'building' && q.id === id)))) continue;
    opts.push({ kind: 'building', id, cost: def.cost });
  }
  for (const [id, def] of Object.entries(WONDERS)) {
    if (!hasTech(player, def.tech)) continue;
    if (wonderBuiltAnywhere(game, id)) continue;
    if (city.queue.some((q) => q.kind === 'wonder' && q.id === id)) continue;
    opts.push({ kind: 'wonder', id, cost: def.cost });
  }
  return opts;
}

// gestion automatique : la ville choisit un bâtiment utile, sinon une unité
export function autoQueueCity(game, city) {
  const opts = productionOptions(game, city);
  // une doléance de bâtiment passe devant tout : le peuple attend
  if (city.demand && city.demand.k === 'building') {
    const want = opts.find((o) => o.kind === 'building' && o.id === city.demand.id);
    if (want) { city.queue.push(want); return; }
  }
  // priorité aux bâtiments non encore construits (les moins chers d'abord)
  const buildings = opts.filter((o) => o.kind === 'building').sort((a, b) => a.cost - b.cost);
  if (buildings.length) { city.queue.push(buildings[0]); return; }
  // sinon un colon si on peut s'étendre, sinon un défenseur
  const player = game.players[city.owner];
  const settler = opts.find((o) => o.id === 'settler');
  if (settler && cityCount(game, city.owner) < cityCap(game, player) &&
      !game.units.some((u) => u.owner === city.owner && u.type === 'settler')) {
    city.queue.push(settler); return;
  }
  const soldier = opts.filter((o) => o.kind === 'unit' && !UNIT_TYPES[o.id].civilian)
    .sort((a, b) => (UNIT_TYPES[b.id].strength + UNIT_TYPES[b.id].ranged) - (UNIT_TYPES[a.id].strength + UNIT_TYPES[a.id].ranged))[0];
  if (soldier) city.queue.push(soldier);
}

export function districtOptions(game, city, districtId) {
  const player = game.players[city.owner];
  const produces = DISTRICTS[districtId].produces;
  const opts = [];
  for (const [id, def] of Object.entries(UNIT_TYPES)) {
    if (!hasTech(player, def.tech) || def.civilian) continue;
    const cat = def.oneShot ? 'nuke' : def.air ? 'air' : def.naval ? 'naval' : 'land';
    if (cat !== produces) continue;
    opts.push({ kind: 'unit', id, cost: def.cost });
  }
  return opts;
}

export function buyCost(prodCost) { return prodCost * 3; }

export function buyProduction(game, city, opt) {
  const player = game.players[city.owner];
  const cost = buyCost(opt.cost);
  if (opt.kind === 'wonder' || player.gold < cost) return false;
  player.gold -= cost;
  if (opt.kind === 'building') city.buildings.push(opt.id);
  else placeProducedUnit(game, city, opt.id, city.col, city.row);
  game.notifications.push({ type: 'prodDone', cityId: city.id, owner: city.owner, kind: opt.kind, id: opt.id });
  return true;
}

// ---------- Merveilles sur la carte ----------

// cases où une merveille peut s'élever
export function validWonderTiles(game, city) {
  return game.map.tiles.filter((t) =>
    t.cityId === city.id && !t.district && !t.districtBuild && !t.wonder &&
    !t.naturalWonder && !(t.col === city.col && t.row === city.row) &&
    !TERRAINS[t.terrain].water && t.relief !== 'mountain');
}

export function placeWonderOnMap(game, city, wonderId, site) {
  let tile = site ? tileAt(game, site.col, site.row) : null;
  if (!tile || tile.wonder || tile.district || tile.naturalWonder) {
    const candidates = validWonderTiles(game, city);
    candidates.sort((a, b) => hexDistance(a.col, a.row, city.col, city.row) - hexDistance(b.col, b.row, city.col, city.row));
    tile = candidates[0] || null;
  }
  if (tile) {
    tile.wonder = wonderId;
    tile.improvement = null;
    // la Grande Muraille s'érige sur la frontière de l'empire à l'instant T
    if (wonderId === 'greatWall') {
      const frontier = game.map.tiles.filter((t2) =>
        t2.owner === city.owner && t2.relief !== 'mountain' && !TERRAINS[t2.terrain].water &&
        neighbors(t2.col, t2.row).some(([nc, nr]) => {
          const n = tileAt(game, nc, nr);
          return n && n.owner !== city.owner && !TERRAINS[n.terrain].water;
        }));
      frontier
        .sort((a, b) => hexDistance(a.col, a.row, tile.col, tile.row) - hexDistance(b.col, b.row, tile.col, tile.row))
        .slice(0, 14)
        .forEach((t2) => { t2.greatWall = true; });
    }
  }
}

// ---------- Prestige et chantiers de quartiers ----------

// Le prestige ne coule plus : il se mérite. Le filet de base reste maigre,
// l'essentiel vient des HAUTS FAITS — une merveille achevée, une ère ouverte
// avant les autres, une bataille remportée, un sommet mené à son terme.
// La culture bâtit ce qui dure ; le prestige récompense ce qui frappe.
export function prestigeGain(game, player) {
  return PRESTIGE_BASE + cityCount(game, player.id) * PRESTIGE_PER_CITY +
    player.era * PRESTIGE_PER_ERA + sideEffect(player, 'prestige');
}

// le moteur ne traduit pas : il transmet la clé, l'interface l'affiche
export function t2n(key) { return key; }

export const DEEDS = {
  wonder:  14, // une merveille achevée
  eraLead: 16, // le premier à ouvrir une ère
  battle:   3, // une bataille remportée
  summit:   7, // un sommet mené à son terme
  firstTech: 2, // une technologie découverte avant tout le monde
};

// Un haut fait : le monde le remarque, et la Chronique le retient.
export function awardPrestige(game, playerId, deed, detail) {
  const player = game.players[playerId];
  if (!player || !player.alive) return 0;
  let amount = DEEDS[deed] || 0;
  if (!amount) return 0;
  if (deed === 'battle' && hasDoctrine(player, 'martial')) amount *= 2;
  player.prestige = Math.round((player.prestige + amount) * 10) / 10;
  player.deeds = player.deeds || {};
  player.deeds[deed] = (player.deeds[deed] || 0) + 1;
  if (playerId === 0) {
    game.notifications.push({ type: 'deed', deed, amount, detail });
  }
  return amount;
}

export function districtPrestigeCost(districtId) {
  return DISTRICT_PRESTIGE[districtId] ?? 20;
}

// Ce qu'un quartier coûte, et dans quelle monnaie : les quartiers civils sont
// des INSTITUTIONS, payées en culture ; les quartiers militaires restent au
// prestige, qui est le nerf du rayonnement.
export function districtCurrency(districtId) {
  return DISTRICTS[districtId] && DISTRICTS[districtId].civil ? 'culture' : 'prestige';
}

// Une institution coûte ce que coûte son époque : plus l'empire est avancé,
// plus fonder une académie ou un marché mobilise de culture. Et chaque
// institution déjà debout renchérit la suivante — on ne bâtit pas une
// civilisation en empilant les mêmes fondations.
export function districtCost(game, player, districtId) {
  const base = districtPrestigeCost(districtId);
  if (districtCurrency(districtId) !== 'culture') return base;
  let owned = 0;
  for (const t of game.map.tiles) {
    if (t.owner === player.id && DISTRICTS[t.district] && DISTRICTS[t.district].civil) owned++;
  }
  const disc = hasDoctrine(player, 'builders') ? 0.67 : 1;
  return Math.round(base * (2 + (player.era || 0) * 1.4) * (1 + owned * 0.35) * disc);
}

export function canAffordDistrict(game, player, districtId) {
  return (player[districtCurrency(districtId)] || 0) >= districtCost(game, player, districtId);
}

export function payDistrict(game, player, districtId) {
  const cost = districtCost(game, player, districtId);
  player[districtCurrency(districtId)] -= cost;
  return cost;
}

export function validDistrictTiles(game, city, districtId) {
  const def = DISTRICTS[districtId];
  const out = [];
  for (const tile of game.map.tiles) {
    if (tile.cityId !== city.id || tile.district || tile.districtBuild || tile.naturalWonder || tile.wonder) continue;
    if (tile.col === city.col && tile.row === city.row) continue;
    // camps et quartiers civils : hors du premier anneau de la ville
    if ((districtId === 'camp' || def.civil) && hexDistance(tile.col, tile.row, city.col, city.row) < 2) continue;
    if (TERRAINS[tile.terrain].water || tile.relief === 'mountain') continue;
    if (tile.resource) continue;
    if (def.coastal) {
      const nearWater = neighbors(tile.col, tile.row).some(([c, r]) => {
        const t = tileAt(game, c, r);
        return t && TERRAINS[t.terrain].water;
      });
      if (!nearWater) continue;
    }
    out.push(tile);
  }
  return out;
}

// ---------- Modernisation des légions obsolètes ----------

// légions modernisables : la tech du successeur est connue
export function upgradableLegions(game, unit) {
  if (!isArmy(unit)) return [];
  const player = game.players[unit.owner];
  return unit.legions
    .map((l, i) => ({ i, from: l, to: UPGRADES[l] }))
    .filter((u) => u.to && hasTech(player, UNIT_TYPES[u.to].tech));
}

export function upgradeCost(game, unit) {
  return upgradableLegions(game, unit).reduce((s2, u) =>
    s2 + Math.round((UNIT_TYPES[u.to].cost - UNIT_TYPES[u.from].cost) * 1.2), 0);
}

// moderniser toute l'armée : en territoire ami, contre de l'or, fin du tour
export function upgradeArmy(game, unit) {
  const tile = tileAt(game, unit.col, unit.row);
  if (!tile || tile.owner !== unit.owner) return false;
  const ups = upgradableLegions(game, unit);
  if (!ups.length) return false;
  const player = game.players[unit.owner];
  const cost = upgradeCost(game, unit);
  if (player.gold < cost) return false;
  player.gold -= cost;
  for (const u of ups) unit.legions[u.i] = u.to;
  unit.type = unit.legions.includes(unit.type) ? unit.type : unit.legions[0];
  unit.moves = 0;
  unit.acted = true;
  return true;
}

// ---------- Aérien (à la Humankind) : escadrilles basées, sorties, frappes ----------

// rayon de mission d'une escadrille (depuis sa base) + promotion 🏹
export function airRange(unit) {
  const def = UNIT_TYPES[unit.type];
  if (!def.air) return 0;
  const base = isArmy(unit)
    ? Math.max(...unit.legions.map((l) => UNIT_TYPES[l].airRange || 4))
    : (def.airRange || 4);
  return base + promoCount(unit, 'range') * 2;
}

// sorties par tour : 1, +1 par promotion 👢
export function airSorties(unit) {
  return 1 + promoCount(unit, 'march');
}

export function canAirStrike(game, unit, col, row) {
  const def = UNIT_TYPES[unit.type];
  if (!def.air || (unit.sorties || 0) <= 0) return false;
  return hexDistance(unit.col, unit.row, col, row) <= airRange(unit);
}

// frappe aérienne : unités, villes, quartiers — bombarder les civils crée un grief
export function airStrike(game, unit, col, row) {
  if (!canAirStrike(game, unit, col, row)) return false;
  const targetUnit = unitAt(game, col, row);
  const city = cityAt(game, col, row);
  const tile = tileAt(game, col, row);
  unit.sorties -= 1;
  unit.fortified = false;
  if (targetUnit && targetUnit.owner !== unit.owner) {
    rangedAttack(game, unit, targetUnit);
    unit.moves = 1; // rangedAttack met moves à 0 ; l'escadrille vit au rythme des sorties
    return true;
  }
  if (city && city.owner !== unit.owner) {
    declareWar(game, unit.owner, city.owner);
    rangedAttackCity(game, unit, city);
    unit.moves = 1;
    addGrievance(game, city.owner, unit.owner, 'aggression'); // bombarder les civils
    return true;
  }
  if (tile && tile.district && tile.owner !== -1 && tile.owner !== unit.owner) {
    rangedAttackDistrictTile(game, unit, tile);
    unit.moves = 1;
    addGrievance(game, tile.owner, unit.owner, 'aggression');
    return true;
  }
  unit.sorties += 1; // rien à frapper : la sortie n'est pas consommée
  return false;
}

// redéploiement : rejoindre un autre aérodrome ou une de ses villes
export function canRebase(game, unit, col, row) {
  const def = UNIT_TYPES[unit.type];
  if (!def.air || (unit.sorties || 0) <= 0) return false;
  if (hexDistance(unit.col, unit.row, col, row) > airRange(unit) * 2) return false;
  const tile = tileAt(game, col, row);
  const city = cityAt(game, col, row);
  if (unitAt(game, col, row)) return false;
  return (tile && tile.district === 'airfield' && tile.owner === unit.owner) ||
    (city && city.owner === unit.owner);
}

export function rebaseAir(game, unit, col, row) {
  if (!canRebase(game, unit, col, row)) return false;
  unit.col = col; unit.row = row;
  unit.sorties -= 1;
  computeVisibility(game, game.players[unit.owner]);
  return true;
}

// ---------- Bombes atomiques : un STOCK, pas des unités ----------

export function nukeAt(game, attackerId, city) {
  city.hp = 1;
  city.pop = Math.max(1, Math.floor(city.pop / 2));
  for (let i = 0; i < 2 && city.buildings.length; i++) {
    city.buildings.splice(Math.floor(Math.random() * city.buildings.length), 1);
  }
  for (const u of [...game.units]) {
    if (hexDistance(u.col, u.row, city.col, city.row) <= 1 && u.owner !== attackerId) {
      u.hp -= 80;
      if (u.hp <= 0) {
        notifyKill(game, u);
        recordLoss(game, u.owner, attackerId, legionsCount(u));
        removeUnit(game, u);
      }
    }
  }
  recordBattle(game, attackerId, city.owner);
  game.notifications.push({ type: 'nukeStrike', cityId: city.id, owner: attackerId, victim: city.owner });
  for (const p of game.players) {
    if (p.id !== attackerId && p.alive) shiftOpinion(game, attackerId, p.id, -40);
  }
  addGrievance(game, city.owner, attackerId, 'aggression');
}

// largage par bombardier (dans son rayon) ou tir depuis une aile de lancement
export function dropNuke(game, unit, city) {
  const player = game.players[unit.owner];
  if ((player.nukes || 0) <= 0 || !canAirStrike(game, unit, city.col, city.row)) return false;
  if (!unit.legions || !unit.legions.includes('bomber')) return false;
  declareWar(game, unit.owner, city.owner);
  player.nukes -= 1;
  unit.sorties -= 1;
  nukeAt(game, unit.owner, city);
  return true;
}

export function launchNuke(game, tile, playerId, city) {
  const player = game.players[playerId];
  if ((player.nukes || 0) <= 0 || !tile.launchSite) return false;
  const range = LAUNCH_RANGES[(tile.launchSite || 1) - 1];
  if (hexDistance(tile.col, tile.row, city.col, city.row) > range) return false;
  declareWar(game, playerId, city.owner);
  player.nukes -= 1;
  nukeAt(game, playerId, city);
  return true;
}

// aile de lancement : extension du camp, 3 portées évolutives
export function canBuildLaunchSite(game, tile, playerId) {
  const player = game.players[playerId];
  const lvl = tile.launchSite || 0;
  return tile.district === 'camp' && tile.owner === playerId && lvl < 3 &&
    player.era >= LAUNCH_ERAS[lvl] && hasTech(player, 'rocketry') &&
    player.prestige >= LAUNCH_COST;
}

export function buildLaunchSite(game, tile, playerId) {
  if (!canBuildLaunchSite(game, tile, playerId)) return false;
  game.players[playerId].prestige -= LAUNCH_COST;
  tile.launchSite = (tile.launchSite || 0) + 1;
  return true;
}

// ---------- Quartiers civils et points d'attribution d'ère ----------

export function eraPick(player, key) {
  return (player.eraPicks || {})[key] || 0;
}

// plafond d'un quartier civil pour l'empire (relevé par les points d'ère)
export function civilDistrictCap(game, player, districtId) {
  const def = DISTRICTS[districtId];
  if (!def.civil) return Infinity;
  return (def.maxPerEmpire || 1) + eraPick(player, def.civil);
}

export function civilDistrictCount(game, playerId, districtId) {
  let n = 0;
  for (const t of game.map.tiles) {
    if (t.owner !== playerId) continue;
    if (t.district === districtId) n++;
    else if (t.districtBuild && t.districtBuild.id === districtId) n++;
  }
  return n;
}

// la spécialisation de la ville : académie, place commerciale, place culturelle
export function cityCivil(game, city) {
  const out = { academy: false, trade: 0, cul: 0 };
  for (const t of game.map.tiles) {
    if (t.cityId !== city.id || !t.district) continue;
    if (t.district === 'academy') out.academy = true;
    else if (t.district === 'tradePlace') out.trade = t.districtLevel || 1;
    else if (t.district === 'culturePlace') out.cul = t.districtLevel || 1;
  }
  return out;
}

// ---------- Évolution naturelle des places ----------
// Une place mûrit d'elle-même : elle accumule de la maturité au fil des tours
// (selon la vitalité de sa cité) et monte de niveau une fois l'ère atteinte —
// plus besoin de dépenser du prestige. Comptoir → marché couvert → centre financier.
export const DISTRICT_MATURITY = [0, 100, 220]; // maturité requise : L1→L2, L2→L3

export function districtMaturity(game, tile) {
  const def = DISTRICTS[tile.district];
  if (!def || !def.levels) return null;
  const lvl = tile.districtLevel || 1;
  const max = def.levels.length;
  if (lvl >= max) return { lvl, max, done: true };
  const owner = game.players[tile.owner];
  const eraNeed = def.levelEras[lvl];
  const need = DISTRICT_MATURITY[lvl] || 150;
  const xp = tile.districtXp || 0;
  return { lvl, max, xp, need, ratio: Math.min(1, xp / need),
    eraOk: !!owner && owner.era >= eraNeed, eraNeed, done: false };
}

export function matureCivilDistricts(game, playerId) {
  const player = game.players[playerId];
  for (const tile of game.map.tiles) {
    if (tile.owner !== playerId || !tile.district) continue;
    const def = DISTRICTS[tile.district];
    if (!def || !def.levels) continue;
    const lvl = tile.districtLevel || 1;
    if (lvl >= def.levels.length) continue;
    const city = game.cities.find((c) => c.id === tile.cityId);
    tile.districtXp = (tile.districtXp || 0) + 4 + (city ? city.pop : 3); // mûrit avec la cité
    const need = DISTRICT_MATURITY[lvl] || 150;
    if (player.era >= def.levelEras[lvl] && tile.districtXp >= need) {
      tile.districtLevel = lvl + 1;
      tile.districtXp = 0;
      game.notifications.push({ type: 'districtEvolved', owner: playerId, district: tile.district, level: lvl + 1 });
    }
  }
}

// ---------- Actions de place (prestige) ----------
// événements culturels et opérations financières lancés depuis une place mûre
export function placeActionsFor(game, city) {
  const cv = cityCivil(game, city);
  const out = [];
  for (const [id, def] of Object.entries(PLACE_ACTIONS)) {
    const lvl = def.place === 'tradePlace' ? cv.trade : def.place === 'culturePlace' ? cv.cul : 0;
    if (lvl >= def.minLvl) out.push(id);
  }
  return out;
}

export function placeActionState(game, playerId, id) {
  const def = PLACE_ACTIONS[id];
  const player = game.players[playerId];
  const cdLeft = Math.max(0, ((player.placeCd || {})[id] || 0) - game.turn);
  const affordable = player.prestige >= def.cost;
  const pactOk = !def.needsPact || pactsOf(game, playerId).some((p) => p.kind === 'research');
  return { cdLeft, affordable, pactOk, ok: cdLeft === 0 && affordable && pactOk };
}

export function doPlaceAction(game, playerId, id, cityId) {
  // le fonds de développement n'est pas instantané : il ouvre un projet étalé
  // et investissable (voir openFund) — géré à part, pas ici.
  if (id === 'devFund') return { ok: false, isFund: true };
  const st = placeActionState(game, playerId, id);
  if (!st.ok) return { ok: false };
  const def = PLACE_ACTIONS[id];
  const player = game.players[playerId];
  player.prestige -= def.cost;
  if (!player.placeCd) player.placeCd = {};
  player.placeCd[id] = game.turn + def.cd;
  const nCities = cityCount(game, playerId);
  const city = game.cities.find((c) => c.id === cityId);
  const pop = city ? city.pop : 5;
  const bumpOpinion = (ids, d) => {
    for (const pid of ids) { const r = relationOf(game, playerId, pid); if (r) r.opinion = Math.min(100, r.opinion + d); }
  };
  const others = game.players.filter((p) => p.id !== playerId && p.alive).map((p) => p.id);
  let extra = null;
  switch (id) {
    case 'concert': player.culture = (player.culture || 0) + 20 + 3 * pop; break;
    case 'expo': // exposition universelle : rayonnement + visibilité internationale
      player.culture = (player.culture || 0) + 60 + 12 * nCities;
      bumpOpinion(others, 6); break;
    case 'devFund': player.gold += 60 + 6 * pop; break; // fonds de développement
    case 'fundRnd': { // levée de fonds pour le programme commun de recherche
      const pact = pactsOf(game, playerId).find((p) => p.kind === 'research');
      if (pact) { pact.progress = Math.min(pact.goal, pact.progress + Math.round(pact.goal * 0.25)); pact.stalled = 0; extra = pact.id; }
      break;
    }
    case 'summit': // sommet financier : attire les investissements étrangers (IDE)
      player.gold += 140 + 10 * nCities;
      bumpOpinion(tradePartnersOf(game, playerId), 5); break;
  }
  game.notifications.push({ type: 'placeAction', owner: playerId, action: id, extra });
  return { ok: true };
}

// L'IA lance ses actions de place quand le prestige déborde
export function aiPlaceActions(game, ai) {
  for (const city of game.cities.filter((c) => c.owner === ai.id)) {
    for (const id of placeActionsFor(game, city)) {
      const def = PLACE_ACTIONS[id];
      const st = placeActionState(game, ai.id, id);
      if (!st.ok || ai.prestige < def.cost + 30) continue;
      if (id === 'devFund') { if (aiOpenFund(game, ai, city)) return; continue; }
      doPlaceAction(game, ai.id, id, city.id); return;
    }
  }
}

// ---------- Fonds de développement : projet étalé, ouvert à l'investissement ----------
export const FUND_DURATION = 5;      // tours avant livraison possible (étalé dans le temps)
export const FUND_INVEST_WINDOW = 4; // tours pendant lesquels on peut encore investir
export const FUND_ROI = 0.3;         // prime versée aux investisseurs extérieurs (30%)
export const FUND_ABANDON = 5;       // tours de grâce après l'échéance avant abandon

// cibles d'un fonds : un bâtiment débloqué et non encore bâti dans la ville
export function fundTargets(game, city) {
  const player = game.players[city.owner];
  const out = [];
  for (const [id, def] of Object.entries(BUILDINGS)) {
    if (city.buildings.includes(id)) continue;
    if (def.tech && !player.researched.includes(def.tech)) continue;
    out.push({ kind: 'building', id, cost: def.cost });
  }
  return out;
}

export function fundCost(target) {
  return Math.round((target.cost || 100) * 1.5); // en or : plus cher que la production seule
}

// rendement attendu pour un investisseur qui met `amount` dans ce fonds
export function fundReturn(amount) {
  return Math.round(amount * (1 + FUND_ROI));
}

export function openFund(game, founderId, cityId, target) {
  const founder = game.players[founderId];
  const def = PLACE_ACTIONS.devFund;
  if (founder.prestige < def.cost) return { ok: false };
  const city = game.cities.find((c) => c.id === cityId);
  if (!city || city.owner !== founderId) return { ok: false };
  founder.prestige -= def.cost;
  if (!founder.placeCd) founder.placeCd = {};
  founder.placeCd.devFund = game.turn + def.cd;
  const cost = fundCost(target);
  const seed = Math.min(Math.max(0, founder.gold), Math.round(cost * 0.3)); // mise d'amorçage
  founder.gold -= seed;
  if (!game.funds) game.funds = [];
  const fund = {
    id: game.nextId++, founder: founderId, cityId, target,
    cost, raised: seed, investors: { [founderId]: seed },
    openUntil: game.turn + FUND_INVEST_WINDOW,
    deliverTurn: game.turn + FUND_DURATION,
    done: false,
  };
  game.funds.push(fund);
  // le joueur est prévenu qu'un fonds étranger s'ouvre : il peut investir
  if (founderId !== 0) game.notifications.push({ type: 'fundOpened', fundId: fund.id, owner: founderId });
  return { ok: true, fund };
}

// fonds où `playerId` peut encore investir (le sien ou ceux des autres)
export function investableFunds(game, playerId) {
  return (game.funds || []).filter((f) => !f.done && game.turn <= f.openUntil && f.raised < f.cost);
}

export function investInFund(game, playerId, fundId, amount) {
  const fund = (game.funds || []).find((f) => f.id === fundId);
  if (!fund || fund.done || game.turn > fund.openUntil) return { ok: false };
  const player = game.players[playerId];
  amount = Math.min(Math.floor(amount), Math.floor(player.gold), fund.cost - fund.raised);
  if (amount <= 0) return { ok: false };
  player.gold -= amount;
  fund.raised += amount;
  fund.investors[playerId] = (fund.investors[playerId] || 0) + amount;
  return { ok: true, amount };
}

export function processFunds(game) {
  if (!game.funds) return;
  for (const fund of [...game.funds]) {
    if (fund.done) continue;
    if (game.turn < fund.deliverTurn) continue;
    // échéance atteinte : le fondateur complète le manque s'il le peut, puis on livre
    if (fund.raised < fund.cost) {
      const founder = game.players[fund.founder];
      const put = Math.min(fund.cost - fund.raised, Math.max(0, founder.gold));
      founder.gold -= put; fund.raised += put;
      fund.investors[fund.founder] = (fund.investors[fund.founder] || 0) + put;
    }
    if (fund.raised >= fund.cost) deliverFund(game, fund);
    else if (game.turn >= fund.deliverTurn + FUND_ABANDON) refundFund(game, fund);
  }
}

export function deliverFund(game, fund) {
  const city = game.cities.find((c) => c.id === fund.cityId);
  const founder = game.players[fund.founder];
  // l'aménagement est livré à la ville (si elle existe encore et appartient au fondateur)
  if (city && city.owner === fund.founder && fund.target.kind === 'building' &&
      !city.buildings.includes(fund.target.id)) {
    city.buildings.push(fund.target.id);
  }
  // les investisseurs extérieurs récupèrent leur mise + la prime, payée par le fondateur
  for (const [pid, amt] of Object.entries(fund.investors)) {
    const id = Number(pid);
    if (id === fund.founder) continue;
    const owed = fundReturn(amt);
    const pay = Math.min(owed, Math.max(0, founder.gold));
    founder.gold -= pay;
    game.players[id].gold += pay;
    if (id === 0) game.notifications.push({ type: 'fundPaid', amount: pay, invested: amt });
  }
  fund.done = true;
  if (fund.founder === 0 || fund.investors[0]) {
    game.notifications.push({ type: 'fundDelivered', owner: fund.founder, target: fund.target.id, city: city ? city.name : '' });
  }
  game.funds = game.funds.filter((f) => f !== fund);
}

export function refundFund(game, fund) {
  for (const [pid, amt] of Object.entries(fund.investors)) {
    game.players[Number(pid)].gold += amt; // remboursé sans prime : le projet a échoué
    if (Number(pid) === 0) game.notifications.push({ type: 'fundRefunded', invested: amt });
  }
  fund.done = true;
  game.funds = game.funds.filter((f) => f !== fund);
}

// l'IA ouvre un fonds pour développer une de ses villes
export function aiOpenFund(game, ai, city) {
  if ((game.funds || []).some((f) => f.founder === ai.id && !f.done)) return false; // un seul à la fois
  const targets = fundTargets(game, city);
  if (!targets.length) return false;
  const target = targets[Math.floor(Math.random() * targets.length)];
  if (ai.gold < fundCost(target) * 0.3 + 20) return false;
  return openFund(game, ai.id, city.id, target).ok;
}

// le centre financier (place commerciale au dernier niveau) ouvre l'emprunt
export function hasFinancialCenter(game, playerId) {
  return game.map.tiles.some((t) => t.owner === playerId &&
    t.district === 'tradePlace' && (t.districtLevel || 1) >= 3);
}

// choix d'orientation à chaque ère
export function applyEraPick(game, player, key) {
  if (!ERA_PICKS[key]) return false;
  if (!player.eraPicks) player.eraPicks = {};
  player.eraPicks[key] = (player.eraPicks[key] || 0) + 1;
  return true;
}

// ---------- Emprunts d'État ----------

export function canBorrow(game, borrowerId) {
  return hasFinancialCenter(game, borrowerId);
}

export function loanOffer(game, lenderId, amount) {
  const lender = game.players[lenderId];
  return lender.alive && lender.gold >= amount;
}

// contracter un emprunt : l'or passe de main, le remboursement court
export function takeLoan(game, borrowerId, lenderId, amount) {
  if (!canBorrow(game, borrowerId)) return { ok: false, noCenter: true };
  const lender = game.players[lenderId];
  const rel = relationOf(game, borrowerId, lenderId);
  if (!loanOffer(game, lenderId, amount)) return { ok: false, poor: true };
  if (!lender.isHuman && (!rel || rel.opinion < 5 || isAtWar(game, borrowerId, lenderId))) {
    return { ok: false, refused: true };
  }
  if (!game.loans) game.loans = []; if (!game.reparations) game.reparations = [];
  if (game.loans.some((l) => l.to === borrowerId && l.from === lenderId)) return { ok: false, existing: true };
  lender.gold -= amount;
  game.players[borrowerId].gold += amount;
  game.loans.push({
    from: lenderId, to: borrowerId,
    remaining: Math.round(amount * LOAN_INTEREST),
    perTurn: Math.max(1, Math.round(amount * LOAN_INTEREST / LOAN_TURNS)),
  });
  shiftOpinion(game, lenderId, borrowerId, 4);
  return { ok: true };
}

// échéances : payer, ou faire défaut (grief, réputation en berne)
export function processLoans(game, playerId) {
  if (!game.loans) return;
  const player = game.players[playerId];
  for (const loan of [...game.loans]) {
    if (loan.to !== playerId) continue;
    const due = Math.min(loan.perTurn, loan.remaining);
    if (player.gold >= due) {
      player.gold -= due;
      game.players[loan.from].gold += due;
      loan.remaining -= due;
      if (loan.remaining <= 0) {
        game.loans = game.loans.filter((l) => l !== loan);
        game.notifications.push({ type: 'loanRepaid', from: loan.from, to: playerId });
        shiftOpinion(game, loan.from, playerId, 8);
      }
    } else {
      // défaut de paiement : le créancier enrage
      game.loans = game.loans.filter((l) => l !== loan);
      addGrievance(game, loan.from, playerId, 'broken');
      shiftOpinion(game, loan.from, playerId, -25);
      game.notifications.push({ type: 'loanDefault', from: loan.from, to: playerId });
    }
  }
}

// réparations de guerre étalées : le payeur verse sa traite chaque tour
export function processReparations(game, playerId) {
  if (!game.reparations) return;
  for (const rep of [...game.reparations]) {
    if (rep.from !== playerId) continue;
    const due = Math.min(rep.perTurn, rep.remaining);
    const paid = Math.min(game.players[playerId].gold, due);
    game.players[playerId].gold -= paid;
    game.players[rep.to].gold += paid;
    rep.remaining -= paid;
    if (rep.remaining <= 0) game.reparations = game.reparations.filter((r) => r !== rep);
  }
}

// ---------- Entretien : les armées et les bâtiments coûtent ----------

export function upkeepOf(game, playerId) {
  let up = 0;
  for (const u of game.units) {
    if (u.owner !== playerId || UNIT_TYPES[u.type].civilian) continue;
    up += legionsCount(u) * UPKEEP_PER_LEGION;
  }
  for (const c of game.cities.filter((c2) => c2.owner === playerId)) {
    up += c.buildings.length * UPKEEP_PER_BUILDING;
  }
  // un empire moderne coûte cher : l'entretien enfle avec les ères
  up *= 1 + (game.players[playerId].era || 0) * 0.12;
  // rationnement : l'État serre la ceinture de tout le monde
  if (edictActive(game.players[playerId], 'rationing')) up *= 0.7;
  return Math.round(up * 10) / 10;
}

// ---------- Exploitations : la ressource devient un projet ----------
// Payer du prestige pour exploiter une case ressource sans attendre un ouvrier.
export const EXPLOIT_COST = 18;

export function exploitableTiles(game, playerId) {
  return game.map.tiles.filter((tl) =>
    tl.owner === playerId && tl.resource && !tl.improvement &&
    !tl.district && !tl.districtBuild && !tl.wonder && tl.relief !== 'mountain');
}

export function exploitResource(game, tile, playerId) {
  const player = game.players[playerId];
  if (player.prestige < EXPLOIT_COST || tile.owner !== playerId || tile.improvement) return false;
  // l'aménagement qui répond à la ressource (mine pour le fer, ferme pour le blé…)
  const RES_IMP = {
    iron: 'mine', stone: 'mine', gold: 'mine',
    cattle: 'pasture', horses: 'pasture',
    wheat: 'farm', furs: 'pasture', fish: 'farm', pearls: 'farm',
  };
  const t2 = { ...tile, water: TERRAINS[tile.terrain].water };
  const wanted = RES_IMP[tile.resource];
  let impId = wanted && IMPROVEMENTS[wanted] && hasTech(player, IMPROVEMENTS[wanted].tech) &&
    IMPROVEMENTS[wanted].valid(t2) ? wanted : null;
  if (!impId) {
    const alt = Object.entries(IMPROVEMENTS)
      .filter(([, def]) => hasTech(player, def.tech) && def.valid(t2))
      .sort((a, b) => (b[1].food + b[1].prod) - (a[1].food + a[1].prod))[0];
    impId = alt ? alt[0] : null;
  }
  if (!impId) return false;
  player.prestige -= EXPLOIT_COST;
  tile.improvement = impId;
  return true;
}

// ---------- Barricades : le camp devient une place forte ----------

export function canBarricade(game, tile, playerId) {
  return tile && tile.district === 'camp' && tile.owner === playerId &&
    !tile.barricade && game.players[playerId].prestige >= BARRICADE_COST;
}

export function buildBarricade(game, tile, playerId) {
  if (!canBarricade(game, tile, playerId)) return false;
  game.players[playerId].prestige -= BARRICADE_COST;
  tile.barricade = true;
  tile.districtHp = (tile.districtHp ?? DISTRICT_MAX_HP) + BARRICADE_HP;
  return true;
}

export function districtMaxHp(tile) {
  return DISTRICT_MAX_HP + (tile.barricade ? BARRICADE_HP : 0);
}

export function districtBuildTurns(game, city, tile, districtId) {
  let turns = DISTRICT_BUILD_TURNS[districtId] ?? 4;
  if (city.capital) turns -= 1;
  if (tile && (tile.relief === 'hills' || tile.feature === 'forest')) turns += 1;
  return Math.max(2, turns);
}

export function canBuildDistrict(game, city, districtId) {
  const player = game.players[city.owner];
  const def = DISTRICTS[districtId];
  if (!hasTech(player, def.tech)) return false;
  if (def.civil && civilDistrictCount(game, city.owner, districtId) >= civilDistrictCap(game, player, districtId)) return false;
  if (cityDistricts(game, city).some((t) => t.district === districtId)) return false;
  if (game.map.tiles.some((t) => t.cityId === city.id && t.districtBuild && t.districtBuild.id === districtId)) return false;
  return validDistrictTiles(game, city, districtId).length > 0;
}

// lance un chantier : coûte du prestige
export function startDistrictConstruction(game, city, tile, districtId) {
  if (tile.district || tile.districtBuild) return false;
  const player = game.players[city.owner];
  const def2 = DISTRICTS[districtId];
  if (def2.civil && civilDistrictCount(game, city.owner, districtId) >= civilDistrictCap(game, player, districtId)) return false;
  if (!canAffordDistrict(game, player, districtId)) return false;
  payDistrict(game, player, districtId);
  tile.districtBuild = {
    id: districtId,
    turnsLeft: districtBuildTurns(game, city, tile, districtId),
  };
  return true;
}

export function activateDistrict(game, tile, districtId) {
  tile.district = districtId;
  tile.districtHp = DISTRICT_MAX_HP;
  if (DISTRICTS[districtId].levels) tile.districtLevel = 1;
  tile.improvement = null;
  tile.districtBuild = null;
  tile.districtQueue = [];
  tile.districtProd = 0;
  for (const [c, r] of neighbors(tile.col, tile.row)) {
    const n = tileAt(game, c, r);
    if (n && n.owner === -1 && n.relief !== 'mountain') {
      n.owner = tile.owner;
      n.cityId = tile.cityId;
    }
  }
}

// ---------- Doléances des villes : le peuple prend la parole ----------
// Dans un régime à assemblée, la voix du peuple porte : les villes formulent
// souvent des exigences. Sous l'autocrate, elles se taisent — mais une doléance
// ignorée y laisse une rancune plus profonde.
export const DEMAND_TURNS = 12;

export function maybeCityDemand(game, city) {
  if (city.demand) return;
  const player = game.players[city.owner];
  const rate = isAssemblyRegime(player) ? 0.04 : 0.015;
  if (Math.random() > rate) return;
  const atWarNow = (player.atWar || []).length > 0;
  let demand = null;
  // en guerre : la ville peut réclamer la paix
  if (atWarNow && Math.random() < 0.35) demand = { k: 'peace' };
  if (!demand) {
    // sinon : un bâtiment qui manque (le plus utile d'abord), sinon des festivités
    const wish = ['granary', 'walls', 'market', 'monument']
      .find((b) => BUILDINGS[b] && hasTech(player, BUILDINGS[b].tech) && !city.buildings.includes(b));
    demand = wish && Math.random() < 0.7 ? { k: 'building', id: wish } : { k: 'festival' };
  }
  city.demand = { ...demand, until: game.turn + DEMAND_TURNS };
  if (city.owner === 0) game.notifications.push({ type: 'demandNew', cityId: city.id, demand: city.demand });
}

export function processCityDemand(game, city) {
  const d = city.demand;
  if (!d) return;
  const player = game.players[city.owner];
  const met =
    (d.k === 'building' && city.buildings.includes(d.id)) ||
    (d.k === 'peace' && (player.atWar || []).length === 0) ||
    (d.k === 'festival' && (edictActive(player, 'grandGames') || d.granted));
  if (met) {
    city.demand = null;
    shiftFaction(player, { pop: 6 });
    player.support = Math.min(100, (player.support ?? 55) + 3);
    if (city.owner === 0) game.notifications.push({ type: 'demandMet', cityId: city.id, demand: d });
    return;
  }
  if (game.turn >= d.until) {
    city.demand = null;
    // l'autocrate qui ignore la rue paie plus cher que le régime qui écoute
    const sting = isAssemblyRegime(player) ? 1 : 1.5;
    shiftFaction(player, { pop: Math.round(-8 * sting) });
    player.support = Math.max(0, (player.support ?? 55) - Math.round(5 * sting));
    if (city.owner === 0) game.notifications.push({ type: 'demandFail', cityId: city.id, demand: d });
  }
}

export function processCityTurn(game, city) {
  maybeCityDemand(game, city);
  processCityDemand(game, city);
  const player = game.players[city.owner];
  const mult = player.isHuman ? 1 : (AI_MULT[game.difficulty] ?? 1);
  const y = cityYields(game, city);
  player.gold += y.gold * mult * yieldMult(game, player, 'goldPct');
  addScience(game, player, Math.round(y.sci * mult * yieldMult(game, player, 'sciPct') * speedMult(game)));

  city.foodStore += y.food - city.pop * 2;
  const needed = foodNeededToGrow(city.pop);
  if (city.foodStore >= needed) {
    city.pop++;
    city.foodStore -= needed;
    expandBorders(game, city);
    game.notifications.push({ type: 'cityGrew', cityId: city.id, owner: city.owner, pop: city.pop });
  } else if (city.foodStore < 0) {
    if (city.pop > 1) city.pop--;
    city.foodStore = 0;
  }

  const prodPerTurn = y.prod * mult * yieldMult(game, player, 'prodPct') * speedMult(game);

  // gestion automatique de la ville : si la file est vide et l'auto activé
  if (!city.queue.length && city.autoBuild) autoQueueCity(game, city);

  if (city.queue.length) {
    city.prodStore += prodPerTurn;
    const item = city.queue[0];
    const baseDef = item.kind === 'unit' ? UNIT_TYPES[item.id]
      : item.kind === 'wonder' ? WONDERS[item.id]
      : BUILDINGS[item.id];
    const cost = item.cost ?? baseDef.cost;
    if (city.prodStore >= cost) {
      city.queue.shift();
      if (item.kind === 'wonder') {
        if (wonderBuiltAnywhere(game, item.id)) {
          player.gold += Math.round(city.prodStore * 0.5);
          city.prodStore = 0;
          game.notifications.push({ type: 'wonderTaken', cityId: city.id, owner: city.owner, id: item.id });
        } else {
          city.prodStore -= cost;
          city.wonders.push(item.id);
          awardPrestige(game, city.owner, 'wonder', t2n(WONDERS[item.id].key));
          placeWonderOnMap(game, city, item.id, item.site);
          chronicle(game, { k: 'wonder', p: city.owner, id: item.id, city: city.name });
          game.notifications.push({ type: 'wonderBuilt', cityId: city.id, owner: city.owner, id: item.id });
        }
      } else {
        city.prodStore -= cost;
        if (item.kind === 'building') city.buildings.push(item.id);
        else { consumeBuildMaterials(game, city.owner, item.id); placeProducedUnit(game, city, item.id, city.col, city.row); }
        game.notifications.push({ type: 'prodDone', cityId: city.id, owner: city.owner, kind: item.kind, id: item.id });
      }
    }
  }

  const districtMult = edictActive(player, 'warEconomy') ? 1.25 : 1;
  for (const tile of cityDistricts(game, city)) {
    if (!tile.districtQueue || !tile.districtQueue.length) continue;
    tile.districtProd = (tile.districtProd || 0) + prodPerTurn * districtMult;
    const item = tile.districtQueue[0];
    const def = UNIT_TYPES[item.id];
    if (tile.districtProd >= def.cost) {
      tile.districtProd -= def.cost;
      tile.districtQueue.shift();
      if (item.id === 'nuke') {
        // les bombes vont au STOCK national, pas sur la carte
        const owner2 = game.players[city.owner];
        owner2.nukes = (owner2.nukes || 0) + 1;
        game.notifications.push({ type: 'nukeReady', owner: city.owner });
      } else {
        placeProducedUnit(game, city, item.id, tile.col, tile.row);
        game.notifications.push({ type: 'prodDone', cityId: city.id, owner: city.owner, kind: 'unit', id: item.id, district: tile.district });
      }
    }
  }

  if (city.hp < CITY_MAX_HP) city.hp = Math.min(CITY_MAX_HP, city.hp + 8);
}

// Nombre d'armées terrestres d'un joueur, et plafond : ce sont les camps
// d'entraînement qui casernent les armées. 1 garde nationale de base,
// +2 par camp, +1 si la ville du camp dépasse 8 habitants (grande garnison).
export function landArmyCount(game, playerId) {
  return game.units.filter((u) => u.owner === playerId && isLandMilitary(UNIT_TYPES[u.type])).length;
}
export function armyCap(game, playerId) {
  let cap = 1 + eraPick(game.players[playerId], 'mil');
  for (const t of game.map.tiles) {
    if (t.district !== 'camp' || t.owner !== playerId) continue;
    cap += 2;
    const city = game.cities.find((c) => c.id === t.cityId);
    if (city && city.pop >= 8) cap += 1;
  }
  return cap;
}

export function placeProducedUnit(game, city, type, atCol, atRow) {
  const def = UNIT_TYPES[type];
  const land = isLandMilitary(def);
  const naval = isNavalMilitary(def);
  const air = isAirMilitary(def);
  const atCap = land && landArmyCount(game, city.owner) >= armyCap(game, city.owner);
  const spots = [[atCol, atRow], ...neighbors(atCol, atRow), ...neighbors(city.col, city.row)];
  for (const [c, r] of spots) {
    const tile = tileAt(game, c, r);
    if (!tile || tile.relief === 'mountain' || tile.naturalWonder) continue;
    const water = TERRAINS[tile.terrain].water;
    if (!def.air && (def.naval ? !water : water)) continue;
    const occupant = unitAt(game, c, r);
    if (occupant) {
      if (occupant.owner === city.owner && (land || naval || air) && isArmy(occupant) &&
          isNavalMilitary(UNIT_TYPES[occupant.type]) === naval &&
          isAirMilitary(UNIT_TYPES[occupant.type]) === air &&
          occupant.legions.length < armyMaxLegions(game, occupant)) {
        occupant.legions.push(type);
        occupant.type = strongestLegion(occupant.legions);
        return;
      }
      continue;
    }
    if (atCap) continue; // plafond atteint : on ne crée pas de nouvelle armée ici
    spawnUnit(game, city.owner, type, c, r, city.name);
    computeVisibility(game, game.players[city.owner]);
    return;
  }
  // plafond atteint et pas de case pour fusionner : verser dans l'armée la plus proche
  if (atCap && land) {
    const army = game.units
      .filter((u) => u.owner === city.owner && isArmy(u) && u.legions.length < armyMaxLegions(game, u))
      .sort((a, b) => hexDistance(a.col, a.row, city.col, city.row) - hexDistance(b.col, b.row, city.col, city.row))[0];
    if (army) { army.legions.push(type); army.type = strongestLegion(army.legions); }
  }
}

export function spawnUnit(game, owner, type, col, row, home = null) {
  const def = UNIT_TYPES[type];
  const unit = {
    id: game.nextId++, owner, type, col, row,
    hp: MAX_HP, moves: def.move, fortified: false, path: null, acted: false,
    working: null, xp: 0, retreatMalus: false, auto: false, name: null,
    home, // la caserne (ville) d'où sort l'armée
    legions: isStackable(def) ? [type] : null,
    formation: isStackable(def) ? DEFAULT_FORMATION : null,
  };
  game.units.push(unit);
  return unit;
}

// Toutes les armées terrestres d'un joueur, avec leur numéro d'affichage.
export function playerArmies(game, playerId) {
  return game.units
    .filter((u) => u.owner === playerId && isLandMilitary(UNIT_TYPES[u.type]))
    .map((u, i) => ({ unit: u, n: i + 1 }));
}

// Retire une légion d'une armée (garde au moins 1 corps).
// Détache une légion : elle sort de l'armée et forme sa propre armée sur une
// case libre adjacente (ou rejoint une armée alliée voisine ayant de la place).
export function removeLegion(game, unit, index) {
  if (!isArmy(unit) || unit.legions.length <= 1) return false;
  const type = unit.legions[index];
  // case libre adjacente ?
  let spot = null;
  for (const [c, r] of neighbors(unit.col, unit.row)) {
    const tile = tileAt(game, c, r);
    if (!tile || TERRAINS[tile.terrain].water || tile.relief === 'mountain' || tile.naturalWonder) continue;
    if (unitAt(game, c, r) || cityAt(game, c, r)) continue;
    spot = [c, r]; break;
  }
  // sinon une armée alliée voisine avec de la place
  let host = null;
  if (!spot) {
    host = game.units.find((u) => u.id !== unit.id && u.owner === unit.owner && isArmy(u) &&
      hexDistance(u.col, u.row, unit.col, unit.row) <= 1 &&
      u.legions.length < armyMaxLegions(game, u));
  }
  if (!spot && !host) return false; // nulle part où aller : on n'ampute pas
  unit.legions.splice(index, 1);
  unit.type = strongestLegion(unit.legions);
  if (spot) {
    const nu = spawnUnit(game, unit.owner, type, spot[0], spot[1]);
    nu.hp = unit.hp; nu.xp = unit.xp; nu.formation = unit.formation;
    computeVisibility(game, game.players[unit.owner]);
  } else {
    host.legions.push(type);
    host.type = strongestLegion(host.legions);
  }
  return true;
}

export function removeUnit(game, unit) {
  game.units = game.units.filter((u) => u.id !== unit.id);
}

// ---------- Ouvrier ----------

export function improvementOptions(game, unit) {
  const player = game.players[unit.owner];
  const tile = tileAt(game, unit.col, unit.row);
  if (!tile || tile.owner !== unit.owner || cityAt(game, unit.col, unit.row) || tile.district || tile.districtBuild || tile.wonder) return [];
  return Object.entries(IMPROVEMENTS)
    .filter(([id, def]) => hasTech(player, def.tech) && def.valid(tileForCheck(tile)) && tile.improvement !== id)
    .map(([id]) => id);
}

export function tileForCheck(tile) {
  return { ...tile, water: TERRAINS[tile.terrain].water };
}

export function startImprovement(game, unit, impId) {
  unit.working = { improvement: impId, turnsLeft: IMPROVEMENTS[impId].turns };
  unit.moves = 0;
  unit.acted = true;
}

export function workerDistrictOptions(game, unit) {
  const tile = tileAt(game, unit.col, unit.row);
  if (!tile || tile.owner !== unit.owner || tile.district || tile.districtBuild || tile.wonder) return [];
  const city = game.cities.find((c) => c.id === tile.cityId);
  if (!city) return [];
  return Object.keys(DISTRICTS).filter((id) =>
    canBuildDistrict(game, city, id) &&
    canAffordDistrict(game, game.players[unit.owner], id) &&
    validDistrictTiles(game, city, id).includes(tile));
}

export function startDistrictWork(game, unit, districtId) {
  const tile = tileAt(game, unit.col, unit.row);
  const city = game.cities.find((c) => c.id === tile.cityId);
  const player = game.players[unit.owner];
  if (!canAffordDistrict(game, player, districtId)) return false;
  payDistrict(game, player, districtId);
  unit.working = { district: districtId, turnsLeft: districtBuildTurns(game, city, tile, districtId) };
  unit.moves = 0;
  unit.acted = true;
  return true;
}

// routes construites par l'ouvrier
export function workerRoadOptions(game, unit) {
  const player = game.players[unit.owner];
  const tile = tileAt(game, unit.col, unit.row);
  if (!tile || TERRAINS[tile.terrain].water || tile.relief === 'mountain' || tile.naturalWonder) return [];
  const out = [];
  if (!tile.road && hasTech(player, 'currency')) out.push('road');
  if (tile.road === 1 && hasTech(player, 'steamPower')) out.push('rail');
  return out;
}

export function startRoadWork(game, unit, kind) {
  unit.working = { road: kind === 'rail' ? 2 : 1, turnsLeft: 2 };
  unit.moves = 0;
  unit.acted = true;
}

// ---------- Routes organiques ----------
// Le commerce et les migrations tracent peu à peu des pistes entre les villes.

export function growRoads(game, playerId) {
  const player = game.players[playerId];
  const myCities = game.cities.filter((c) => c.owner === playerId);
  if (myCities.length < 2) return;
  const a = myCities[Math.floor(Math.random() * myCities.length)];
  let b = null, bestD = Infinity;
  for (const c of myCities) {
    if (c.id === a.id) continue;
    const d = hexDistance(a.col, a.row, c.col, c.row);
    if (d < bestD && d <= 12) { bestD = d; b = c; }
  }
  if (!b) return;
  // un marcheur fictif trace le chemin le plus praticable
  const walker = { type: 'worker', owner: playerId, col: a.col, row: a.row, legions: null };
  const path = findPath(game, walker, b.col, b.row, 30);
  if (!path) return;
  const speed = 1 + sideEffect(player, 'roadSpeed');
  for (const [c, r] of path) {
    const tile = tileAt(game, c, r);
    if (!tile || tile.road || TERRAINS[tile.terrain].water || tile.relief === 'mountain') continue;
    tile.roadProgress = (tile.roadProgress || 0) + speed;
    if (tile.roadProgress >= ROAD_AUTO_THRESHOLD) tile.road = 1;
  }
  // LES GARES POSENT LES RAILS : deux villes à gare reliées par route
  // voient leur liaison passer au chemin de fer, 3 cases par tour
  const stations = myCities.filter((c) => c.buildings.includes('station'));
  if (stations.length >= 2) {
    const s1 = stations[Math.floor(Math.random() * stations.length)];
    const s2 = stations.find((c) => c.id !== s1.id &&
      hexDistance(c.col, c.row, s1.col, s1.row) <= 20);
    if (s2) {
      const railWalker = { type: 'worker', owner: playerId, col: s1.col, row: s1.row, legions: null };
      const railPath = findPath(game, railWalker, s2.col, s2.row, 40);
      if (railPath) {
        let laid = 0;
        for (const [c, r] of railPath) {
          if (laid >= 3) break;
          const tile = tileAt(game, c, r);
          if (!tile || TERRAINS[tile.terrain].water || tile.relief === 'mountain') continue;
          if (tile.road === 2) continue;
          tile.road = 2; // le rail remplace (ou précède) la route
          laid++;
        }
      }
    }
  }
}

// ---------- Première rencontre entre États ----------
// On ne peut voir ni traiter avec un empire qu'on n'a jamais croisé.

export function haveMet(game, a, b) {
  if (a === b) return true;
  const pa = game.players[a];
  return !!(pa && pa.met && pa.met.includes(b));
}

// enregistre une rencontre mutuelle (et prévient le joueur)
export function meet(game, a, b) {
  const pa = game.players[a], pb = game.players[b];
  if (!pa.met) pa.met = [];
  if (!pb.met) pb.met = [];
  if (!pa.met.includes(b)) {
    pa.met.push(b);
    chronicle(game, { k: 'meet', a, b });
    if (a === 0) game.notifications.push({ type: 'firstContact', who: b });
  }
  if (!pb.met.includes(a)) { pb.met.push(a); if (b === 0) game.notifications.push({ type: 'firstContact', who: a }); }
}

// détecte les nouveaux contacts : voir une unité ou une ville d'un autre empire
export function checkFirstContact(game, player) {
  const { width } = game.map;
  for (const u of game.units) {
    if (u.owner === player.id || haveMet(game, player.id, u.owner)) continue;
    if (player.visible[u.row * width + u.col]) meet(game, player.id, u.owner);
  }
  for (const c of game.cities) {
    if (c.owner === player.id || haveMet(game, player.id, c.owner)) continue;
    if (player.visible[c.row * width + c.col]) meet(game, player.id, c.owner);
  }
}

// ---------- Visibilité ----------

// vision directe partagée : réservée à l'UNION (nations fusionnées). Les autres
// traités ne donnent que l'emplacement (carte explorée), pas le temps réel.
export function visionPartners(game, playerId) {
  return unionPartners(game, playerId);
}

// empires dont on connaît la carte (emplacements), sans voir leurs unités ni
// l'intérieur des villes : alliance et entente commune.
export function mapSharePartners(game, playerId) {
  const out = new Set();
  for (const p of game.players) {
    if (p.id === playerId || !p.alive) continue;
    const rel = relationOf(game, playerId, p.id);
    if (rel && rel.alliance) out.add(p.id);
    if (ententeAllies(game, playerId, p.id)) out.add(p.id);
  }
  return [...out];
}

export function computeVisibility(game, player) {
  const { width, height } = game.map;
  player.visible = new Uint8Array(width * height);
  const reveal = (col, row, radius) => {
    for (const [c, r] of tilesInRange(col, row, radius, width, height)) {
      const idx = r * width + c;
      player.visible[idx] = 1;
      player.explored[idx] = 1;
    }
  };
  for (const u of game.units) {
    if (u.owner !== player.id) continue;
    const tile = tileAt(game, u.col, u.row);
    const bonus = (tile && tile.relief === 'hills' ? 1 : 0) + promoCount(u, 'eagle');
    reveal(u.col, u.row, UNIT_TYPES[u.type].sight + bonus);
  }
  for (const c of game.cities) if (c.owner === player.id) reveal(c.col, c.row, 2);
  // union : nations fusionnées → vision totale partagée (temps réel)
  for (const partnerId of visionPartners(game, player.id)) {
    const partner = game.players[partnerId];
    for (let i = 0; i < player.visible.length; i++) {
      if (partner.visible[i]) { player.visible[i] = 1; player.explored[i] = 1; }
      if (partner.explored[i]) player.explored[i] = 1;
    }
  }
  // alliance / entente : on connaît l'emplacement de leur territoire (exploré),
  // mais on ne voit ni leurs unités ni l'intérieur de leurs villes en direct.
  for (const partnerId of mapSharePartners(game, player.id)) {
    const partner = game.players[partnerId];
    for (let i = 0; i < player.explored.length; i++) {
      if (partner.explored[i]) player.explored[i] = 1;
    }
  }
  // ambassade / renseignement (échange d'informations) : on repère seulement
  // l'EMPLACEMENT de la capitale (exploré), pas ce qui s'y passe.
  for (const p of game.players) {
    if (p.id === player.id || !p.alive) continue;
    const rel = relationOf(game, player.id, p.id);
    if (rel && rel.ladders && rel.ladders.info >= 1) {
      const cap = game.cities.find((c) => c.owner === p.id && c.capital) ||
        game.cities.find((c) => c.owner === p.id);
      if (cap) {
        for (const [c, r] of tilesInRange(cap.col, cap.row, 1, width, height)) {
          player.explored[r * width + c] = 1;
        }
      }
    }
  }
  checkFirstContact(game, player);
}

export function isVisible(game, player, col, row) {
  return player.visible[row * game.map.width + col] === 1;
}

export function isExplored(game, player, col, row) {
  return player.explored[row * game.map.width + col] === 1;
}

// ---------- Tours ----------

export function processPlayerEndTurn(game, playerId) {
  const player = game.players[playerId];
  for (const unit of game.units.filter((u) => u.owner === playerId)) {
    if (unit.path) advanceAlongPath(game, unit);
    if (unit.working) {
      unit.working.turnsLeft--;
      if (unit.working.turnsLeft <= 0) {
        const tile = tileAt(game, unit.col, unit.row);
        if (tile && unit.working.district && !tile.district) {
          activateDistrict(game, tile, unit.working.district);
          game.notifications.push({ type: 'districtReady', owner: unit.owner, district: unit.working.district, cityId: tile.cityId });
        } else if (tile && unit.working.road) {
          tile.road = Math.max(tile.road || 0, unit.working.road);
        } else if (tile && unit.working.improvement && !tile.district) {
          tile.improvement = unit.working.improvement;
        }
        unit.working = null;
      }
    } else if (unit.moves === armyMove(game, unit) && unit.hp < MAX_HP && unit.hp > 0) {
      const tile = tileAt(game, unit.col, unit.row);
      const heal = (tile.owner === playerId ? 12 : 6) + sideEffect(player, 'healBonus') +
        (govMods(player).healBonus || 0);
      unit.hp = Math.min(MAX_HP, unit.hp + heal);
    }
  }
  for (const tile of game.map.tiles) {
    if (!tile.districtBuild || tile.owner !== playerId) continue;
    tile.districtBuild.turnsLeft--;
    if (tile.districtBuild.turnsLeft <= 0) {
      const id = tile.districtBuild.id;
      activateDistrict(game, tile, id);
      game.notifications.push({ type: 'districtReady', owner: playerId, district: id, cityId: tile.cityId });
    }
  }
  for (const city of game.cities.filter((c) => c.owner === playerId)) {
    processCityTurn(game, city);
  }
  // les places culturelles et financières mûrissent d'elles-mêmes
  matureCivilDistricts(game, playerId);
  // les factions jugent la politique du moment, puis le soutien en découle
  updateFactions(game, playerId);
  ageFigures(game, game.players[playerId]);
  maybeEmergeFigure(game, game.players[playerId]);
  // le soutien politique dérive selon la prospérité, la paix et le régime
  updateSupport(game, playerId);
  // entretien des édits ; ceux qu'on ne peut plus tenir se suspendent
  processEdicts(game, playerId);
  // les routes se tissent, le prestige et la culture s'accumulent
  growRoads(game, playerId);
  player.prestige = Math.round((player.prestige + prestigeGain(game, player)) * 10) / 10;
  player.culture = Math.round(((player.culture || 0) + cultureGain(game, player)) * 10) / 10;
  // une république bananière vacille d'elle-même de temps à autre
  const govDef = GOVERNMENTS[player.government];
  if (govDef && govDef.mods && govDef.mods.unstable && Math.random() < 0.04 && !isUnstable(game, player)) {
    player.instabilityUntil = game.turn + 3;
    game.notifications.push({ type: 'coup', playerId });
  }
  // exploitation des ressources : chaque case ressource aménagée alimente le stock
  if (!player.stock) player.stock = {};
  for (const tile of game.map.tiles) {
    if (tile.owner !== playerId || !tile.resource || !tile.improvement) continue;
    player.stock[tile.resource] = (player.stock[tile.resource] || 0) + 1;
  }
  // ravitaillement de l'armée : elle consomme du matériel stratégique ; le manque
  // est importé à prix fort (offre & demande : une armée doit être approvisionnée)
  const wasShort = player.materialsShort > 0;
  const matCost = payMaterials(game, playerId);
  player.gold -= matCost;
  if (playerId === 0 && player.materialsShort > 0 && !wasShort) {
    game.notifications.push({ type: 'materialsShort', n: player.materialsShort });
  }
  // routes commerciales : or passif pour chaque ville reliée par route à une autre
  player.gold += tradeNetworkGold(game, playerId);
  checkBlockades(game, playerId);
  // commerce extérieur : les traités font circuler les ressources, la balance rapporte
  player.gold += tradeIncome(game, playerId);
  // entretien des armées et des bâtiments — puis les traites des emprunts
  player.gold -= upkeepOf(game, playerId);
  processLoans(game, playerId);
  processReparations(game, playerId);
  if (player.gold < 0) {
    // banqueroute : la troupe déserte à petit feu
    player.gold = 0;
    const armies2 = game.units.filter((u) => u.owner === playerId && isArmy(u));
    if (armies2.length && Math.random() < 0.5) {
      const a2 = armies2[Math.floor(Math.random() * armies2.length)];
      a2.hp = Math.max(1, a2.hp - 12);
      if (playerId === 0) game.notifications.push({ type: 'bankruptcy' });
    }
  }
  // revenus des accords
  for (const p of game.players) {
    if (p.id === playerId || !p.alive) continue;
    const rel = relationOf(game, playerId, p.id);
    if (!rel) continue;
    if (rel.treaties.eco || rel.alliance || rel.union) player.gold += 3;
    if (rel.treaties.sci || rel.alliance || rel.union) addScience(game, player, 3);
  }
  player.gold = Math.max(0, player.gold);
}

// ---------- Économie : routes commerciales et marché ----------

// Or des routes commerciales : +3 par ville reliée par route/rail à une autre ville.
export function tradeRouteGold(game, playerId) {
  const cities = game.cities.filter((c) => c.owner === playerId);
  if (cities.length < 2) return 0;
  let connected = 0;
  for (const city of cities) {
    if (roadReachesOtherCity(game, city, playerId)) connected++;
  }
  return connected * 3;
}

// ---------- Réseau commercial : la géographie fait l'économie ----------
// Deux villes reliées par la route commercent. La valeur d'une route tient à la
// taille des deux villes, à la complémentarité de ce qu'elles produisent, et à la
// qualité de la voie — le rail porte bien plus qu'un chemin de terre. Une armée
// ennemie postée sur le tracé COUPE la route : une guerre se gagne aussi sur les
// convois, sans prendre une seule ville.

// Tracé routier entre deux villes : BFS sur les cases route, renvoie le chemin.
export function roadPathBetween(game, a, b) {
  const key = (c, r) => c + ',' + r;
  const start = [];
  for (const [c, r] of neighbors(a.col, a.row)) {
    const t = tileAt(game, c, r);
    if (t && t.road) start.push([c, r]);
  }
  if (!start.length) return null;
  const goal = new Set();
  for (const [c, r] of neighbors(b.col, b.row)) goal.add(key(c, r));
  const prev = new Map();
  const queue = [];
  for (const [c, r] of start) { prev.set(key(c, r), null); queue.push([c, r]); }
  let head = 0, end = null;
  while (head < queue.length) {
    const [c, r] = queue[head++];
    if (goal.has(key(c, r))) { end = [c, r]; break; }
    for (const [nc, nr] of neighbors(c, r)) {
      const t = tileAt(game, nc, nr);
      if (!t || !t.road || prev.has(key(nc, nr))) continue;
      prev.set(key(nc, nr), [c, r]);
      queue.push([nc, nr]);
    }
  }
  if (!end) return null;
  const path = [];
  let cur = end;
  while (cur) { path.push(cur); cur = prev.get(key(cur[0], cur[1])); }
  return path.reverse();
}

// Une route coupée : une armée étrangère hostile campe sur le tracé.
export function routeBlockedBy(game, path, playerId) {
  for (const [c, r] of path) {
    for (const u of game.units) {
      if (u.owner === playerId || u.civilian) continue;
      if (u.col !== c || u.row !== r) continue;
      if (isAtWar(game, playerId, u.owner)) return u.owner;
    }
  }
  return null;
}

// Ce que porte une route : les deux villes, leur complémentarité, la voie.
export function routeValue(game, city, other, path) {
  const rail = path.every(([c, r]) => (tileAt(game, c, r) || {}).road === 2);
  let v = (city.pop + other.pop) * 0.1 + 0.5;
  // complémentarité : chaque ville apporte ce que l'autre n'a pas
  const ra = new Set(), rb = new Set();
  for (const t of game.map.tiles) {
    if (!t.resource) continue;
    if (t.cityId === city.id) ra.add(t.resource);
    else if (t.cityId === other.id) rb.add(t.resource);
  }
  let complement = 0;
  for (const r of ra) if (!rb.has(r)) complement++;
  for (const r of rb) if (!ra.has(r)) complement++;
  v += Math.min(6, complement) * 0.3;
  // une place marchande fait carrefour : elle draine le trafic de sa ville
  const hasMarket = (cy) => game.map.tiles.some((t) =>
    t.cityId === cy.id && t.district === 'tradePlace');
  if (hasMarket(city)) v *= 1.15;
  if (hasMarket(other)) v *= 1.15;
  v *= rail ? 1.5 : 1;                       // le rail porte bien plus
  v *= 1 / (1 + path.length * 0.03);         // les longues routes coûtent à tenir
  v *= 1 + figureBonus(game.players[city.owner], 'tradePct') / 100; // un grand navigateur ouvre les routes
  return { value: Math.round(v * 10) / 10, rail };
}

// Toutes les routes d'un empire, recalculées une fois par tour.
export function tradeRoutesOf(game, playerId) {
  if (!game._routes || game._routes.turn !== game.turn) {
    game._routes = { turn: game.turn, by: {} };
  }
  const cache = game._routes.by;
  if (cache[playerId]) return cache[playerId];
  const cities = game.cities.filter((c) => c.owner === playerId);
  const routes = [];
  for (let i = 0; i < cities.length; i++) {
    for (let j = i + 1; j < cities.length; j++) {
      const path = roadPathBetween(game, cities[i], cities[j]);
      if (!path) continue;
      const { value, rail } = routeValue(game, cities[i], cities[j], path);
      const cutBy = routeBlockedBy(game, path, playerId);
      routes.push({
        a: cities[i].id, b: cities[j].id, aName: cities[i].name, bName: cities[j].name,
        path, length: path.length, rail, value, cutBy,
        active: cutBy == null,
      });
    }
  }
  // Postes de convois : une ville n'a qu'un nombre limité de quais. Une place
  // marchande en ajoute. Les meilleures liaisons prennent les places libres, le
  // reste attend — un empire ne peut pas tout desservir, il doit choisir où
  // bâtir ses marchés et par où passent ses routes.
  const berths = new Map();
  const berthBase = 2 + (hasDoctrine(game.players[playerId], 'mercantile') ? 1 : 0);
  for (const c of cities) berths.set(c.id, berthBase);
  for (const t of game.map.tiles) {
    if (t.district !== 'tradePlace' || t.owner !== playerId || !berths.has(t.cityId)) continue;
    berths.set(t.cityId, berths.get(t.cityId) + (t.districtLevel || 1));
  }
  routes.sort((a, b) => b.value - a.value);
  for (const r of routes) {
    r.served = berths.get(r.a) > 0 && berths.get(r.b) > 0;
    if (r.served) { berths.set(r.a, berths.get(r.a) - 1); berths.set(r.b, berths.get(r.b) - 1); }
    r.active = r.served && r.cutBy == null;
  }
  cache[playerId] = routes;
  return routes;
}

// Ce que l'empire peut entretenir de liaisons, et ce qu'il en dessert.
export function tradeCapacity(game, playerId) {
  const routes = tradeRoutesOf(game, playerId);
  return { served: routes.filter((r) => r.served).length, total: routes.length };
}

// L'or du réseau intérieur : seules les routes ouvertes rapportent.
export function tradeNetworkGold(game, playerId) {
  let g = 0;
  for (const r of tradeRoutesOf(game, playerId)) if (r.active) g += r.value;
  return Math.round(g * 10) / 10;
}

// Le blocus se constate en fin de tour : il fâche les marchands et fournit un grief.
export function checkBlockades(game, playerId) {
  const player = game.players[playerId];
  const routes = tradeRoutesOf(game, playerId);
  const cut = routes.filter((r) => r.served && r.cutBy != null);
  const lost = Math.round(cut.reduce((s, r) => s + r.value, 0) * 10) / 10;
  if (!cut.length) { player.blockadeTurns = 0; return; }
  player.blockadeTurns = (player.blockadeTurns || 0) + 1;
  // les marchands grondent tant que les convois n'passent pas
  shiftFaction(player, { eco: -Math.min(4, cut.length * 1.5) });
  if (player.blockadeTurns === 1 || player.blockadeTurns % 5 === 0) {
    game.notifications.push({ type: 'blockade', n: cut.length, lost, by: cut[0].cutBy, playerId });
    for (const r of cut) {
      if (r.cutBy != null) addGrievance(game, playerId, r.cutBy, 'blockade');
    }
  }
}

// ---------- Économie : offre, demande et commerce ----------

// ressources stratégiques : le nerf de la guerre (métal, montures, pierre)
export const STRATEGIC_RES = ['iron', 'horses', 'stone'];
export const MATERIAL_PRICE = 8;      // import sur le marché mondial (cher)
export const MATERIAL_ALLY_PRICE = 5; // acheter le surplus d'un partenaire (avantageux)

// surplus stratégique d'un empire : ce qu'il produit au-delà de ses propres besoins
export function strategicSurplus(game, playerId) {
  const player = game.players[playerId];
  const reserve = materialsNeed(game, playerId);
  let s = 0;
  for (const r of STRATEGIC_RES) s += Math.max(0, ((player.stock && player.stock[r]) || 0) - reserve);
  return s;
}

// production courante d'une ressource : chaque gisement aménagé en donne 1/tour
export function resourceProduction(game, playerId, resId) {
  let n = 0;
  for (const tile of game.map.tiles) {
    if (tile.owner === playerId && tile.resource === resId && tile.improvement) n++;
  }
  return n;
}

// légions militaires (hors civils et aérien) : ce qui doit être ravitaillé
export function militaryLegions(game, playerId) {
  let n = 0;
  for (const u of game.units) {
    if (u.owner === playerId && !UNIT_TYPES[u.type].civilian && !UNIT_TYPES[u.type].air) n += legionsCount(u);
  }
  return n;
}

// besoin en matériel stratégique par tour : une petite armée se ravitaille sur le
// pays (franchise), mais une grande armée permanente réclame un flux constant.
export const MATERIALS_FREE = 6;
export function materialsNeed(game, playerId) {
  return Math.max(0, Math.ceil((militaryLegions(game, playerId) - MATERIALS_FREE) / 4));
}

// état du ravitaillement, sans effet de bord (pour l'affichage).
// Chaîne d'approvisionnement : gisements propres → surplus des partenaires → marché mondial.
export function materialsStatus(game, playerId) {
  const player = game.players[playerId];
  let need = materialsNeed(game, playerId);
  let own = 0;
  for (const r of STRATEGIC_RES) own += (player.stock && player.stock[r]) || 0;
  need -= Math.min(need, own);
  let allyAvail = 0;
  for (const pid of tradePartnersOf(game, playerId)) allyAvail += strategicSurplus(game, pid);
  const fromAlly = Math.min(need, allyAvail);
  need -= fromAlly;
  return { need, short: need, fromAlly,
    allyCost: fromAlly * MATERIAL_ALLY_PRICE, importCost: need * MATERIAL_PRICE };
}

// prélève le matériel : d'abord ses gisements, puis — vraie livraison — le surplus
// des partenaires commerciaux (qui encaissent), enfin le marché mondial au prix fort.
// Renvoie l'or total dépensé pour se ravitailler.
export function payMaterials(game, playerId) {
  const player = game.players[playerId];
  if (!player.stock) player.stock = {};
  let need = materialsNeed(game, playerId);
  // 1. ses propres gisements
  for (const r of STRATEGIC_RES) {
    if (need <= 0) break;
    const use = Math.min(need, player.stock[r] || 0);
    player.stock[r] = (player.stock[r] || 0) - use;
    need -= use;
  }
  let spent = 0;
  // 2. le surplus des partenaires : ils livrent réellement et encaissent
  if (need > 0) {
    for (const pid of tradePartnersOf(game, playerId)) {
      if (need <= 0) break;
      const partner = game.players[pid];
      if (!partner.alive || !partner.stock) continue;
      const reserve = materialsNeed(game, pid);
      for (const r of STRATEGIC_RES) {
        if (need <= 0) break;
        const surplus = Math.max(0, (partner.stock[r] || 0) - reserve);
        const buy = Math.min(need, surplus);
        if (buy <= 0) continue;
        const price = buy * MATERIAL_ALLY_PRICE;
        partner.stock[r] -= buy;
        partner.gold += price;                         // le fournisseur est payé (commerce réel)
        partner.matSold = (partner.matSold || 0) + price;
        spent += price; need -= buy;
      }
    }
  }
  // 3. le reste : marché mondial, cher
  spent += need * MATERIAL_PRICE;
  player.materialsShort = need;
  return spent;
}

// assembler une unité militaire consomme du matériel (importé si le stock manque)
export function consumeBuildMaterials(game, owner, unitId) {
  const def = UNIT_TYPES[unitId];
  if (def.civilian || def.air) return;
  const player = game.players[owner];
  if (!player.stock) player.stock = {};
  let need = 2;
  for (const r of STRATEGIC_RES) {
    if (need <= 0) break;
    const use = Math.min(need, player.stock[r] || 0);
    player.stock[r] = (player.stock[r] || 0) - use;
    need -= use;
  }
  if (need > 0) player.gold = Math.max(0, player.gold - need * MATERIAL_PRICE);
}

// empires avec qui le commerce circule : traité éco, alliance, union, ou même zone
export function tradePartnersOf(game, playerId) {
  const out = new Set();
  for (const p of game.players) {
    if (p.id === playerId || !p.alive) continue;
    const rel = relationOf(game, playerId, p.id);
    if (rel && (rel.treaties.eco || rel.alliance || rel.union)) out.add(p.id);
  }
  for (const pact of (game.pacts || [])) {
    if (pact.kind === 'ecoZone' && pact.members.includes(playerId)) {
      for (const m of pact.members) if (m !== playerId && game.players[m].alive) out.add(m);
    }
  }
  return [...out];
}

// flux réel entre deux partenaires : fondé sur la PRODUCTION (pas le stock accumulé),
// donc honnête et borné. J'exporte ce que je produis et que l'autre n'a pas, j'importe l'inverse.
export function tradeFlow(game, a, b) {
  let exp = 0, imp = 0;
  for (const resId of Object.keys(RESOURCES)) {
    const pa = resourceProduction(game, a, resId), pb = resourceProduction(game, b, resId);
    const unit = RESOURCES[resId].price;
    if (pa > 0 && pb === 0) exp += Math.min(pa, 3) * unit;
    else if (pb > 0 && pa === 0) imp += Math.min(pb, 3) * unit;
  }
  return { exportVal: Math.round(exp), importVal: Math.round(imp), balance: Math.round(exp - imp) };
}

// or du commerce extérieur : l'exportateur net gagne, tous profitent d'une marge modeste.
// Plus jamais un pactole passif : les valeurs sont petites et adossées à la production.
export function tradeIncome(game, playerId) {
  let g = 0;
  for (const pid of tradePartnersOf(game, playerId)) {
    const f = tradeFlow(game, playerId, pid);
    g += Math.max(0, f.balance) * 0.15 + Math.min(f.exportVal, f.importVal) * 0.05;
  }
  return Math.round(g);
}

export function roadReachesOtherCity(game, city, playerId) {
  // BFS sur les cases route à partir des voisines de la ville
  const { width } = game.map;
  const seen = new Set();
  const stack = [];
  for (const [c, r] of neighbors(city.col, city.row)) {
    const t = tileAt(game, c, r);
    if (t && t.road) stack.push([c, r]);
  }
  while (stack.length) {
    const [c, r] = stack.pop();
    const k = r * width + c;
    if (seen.has(k)) continue;
    seen.add(k);
    const other = cityAt(game, c, r);
    if (other && other.owner === playerId && other.id !== city.id) return true;
    for (const [nc, nr] of neighbors(c, r)) {
      const nt = tileAt(game, nc, nr);
      if (nt && (nt.road || cityAt(game, nc, nr))) stack.push([nc, nr]);
    }
  }
  return false;
}

// un accord économique avec quiconque ouvre de meilleurs débouchés
export function hasAnyEcoTreaty(game, playerId) {
  return game.players.some((p) => {
    if (p.id === playerId || !p.alive) return false;
    const rel = relationOf(game, playerId, p.id);
    return rel && (rel.treaties.eco || rel.alliance || rel.union);
  });
}

// total des échelles de commerce signées : plus on a d'accords, mieux on vend
export function tradeLadderTotal(game, playerId) {
  let total = 0;
  for (const p of game.players) {
    if (p.id === playerId || !p.alive) continue;
    const rel = relationOf(game, playerId, p.id);
    if (rel) total += rel.ladders.trade;
  }
  return total;
}

export function sellPrice(game, playerId, resId) {
  const base = RESOURCES[resId].price;
  // 50% de base, +7% par cran de commerce signé (plafond 85%)
  // ; une zone économique fluidifie tout (+3% par partenaire de zone)
  const zonePartners = (game.pacts || [])
    .filter((p) => p.kind === 'ecoZone' && p.members.includes(playerId))
    .reduce((s2, p) => s2 + p.members.length - 1, 0);
  let bonus = Math.min(0.9, 0.5 + tradeLadderTotal(game, playerId) * 0.07 + zonePartners * 0.03);
  if (hasAnyEcoTreaty(game, playerId)) bonus = Math.max(bonus, 0.75);
  // inonder le marché fait chuter le cours (reprend au tour suivant)
  const fatigue = (game.players[playerId].marketFatigue || {})[resId] || 0;
  const drop = Math.max(0.4, 1 - fatigue * 0.08);
  return Math.max(1, Math.round(base * bonus * drop));
}
export function buyPrice(game, playerId, resId) {
  // acheter en masse renchérit aussi
  const fatigue = (game.players[playerId].marketFatigue || {})['buy_' + resId] || 0;
  return Math.round(RESOURCES[resId].price * (1 + fatigue * 0.08));
}

export function sellGood(game, playerId, resId, qty = 1) {
  const p = game.players[playerId];
  const have = (p.stock && p.stock[resId]) || 0;
  qty = Math.min(qty, have);
  if (qty <= 0) return 0;
  if (!p.marketFatigue) p.marketFatigue = {};
  let gain = 0;
  for (let i = 0; i < qty; i++) {
    gain += sellPrice(game, playerId, resId);
    p.marketFatigue[resId] = (p.marketFatigue[resId] || 0) + 1;
  }
  p.stock[resId] -= qty;
  p.gold += gain;
  return gain;
}

export function buyGood(game, playerId, resId, qty = 1) {
  const p = game.players[playerId];
  if (!p.marketFatigue) p.marketFatigue = {};
  let cost = 0;
  for (let i = 0; i < qty; i++) {
    const unit = buyPrice(game, playerId, resId);
    if (p.gold < cost + unit) break;
    cost += unit;
    p.marketFatigue['buy_' + resId] = (p.marketFatigue['buy_' + resId] || 0) + 1;
    if (!p.stock) p.stock = {};
    p.stock[resId] = (p.stock[resId] || 0) + 1;
  }
  if (cost === 0) return 0;
  p.gold -= cost;
  return cost;
}

export function startPlayerTurn(game, playerId) {
  const player = game.players[playerId];
  player.marketFatigue = {}; // les cours se rétablissent chaque tour
  player.matSold = 0;        // matériel vendu aux alliés ce tour (affichage)
  // les escadrilles rechargent leurs sorties
  for (const u of game.units) {
    if (u.owner === playerId && UNIT_TYPES[u.type].air) u.sorties = airSorties(u);
  }
  // signaler clairement les armées qui ont une promotion à choisir
  if (playerId === 0) {
    for (const u of game.units) {
      if (u.owner !== 0 || !isArmy(u)) continue;
      if (promoPointsLeft(u) > 0 && u.promoNotified !== xpLevel(u)) {
        u.promoNotified = xpLevel(u);
        game.notifications.push({ type: 'promoReady', unitId: u.id, name: u.name || null, unitType: u.type });
      }
    }
  }
  for (const unit of game.units) {
    if (unit.owner !== playerId) continue;
    if (unit.working) { unit.moves = 0; unit.acted = true; continue; }
    unit.moves = armyMove(game, unit);
    if (unit.retreatMalus) {
      unit.moves = Math.max(1, unit.moves - 1);
      unit.retreatMalus = false;
    }
    unit.acted = false;
    if (unit.path) advanceAlongPath(game, unit);
  }
  computeVisibility(game, player);
  for (const nw of game.map.naturalWonderTiles || []) {
    if (player.nwDiscovered.includes(nw.id)) continue;
    if (player.explored[nw.row * game.map.width + nw.col]) {
      player.nwDiscovered.push(nw.id);
      game.notifications.push({ type: 'nwFound', playerId, id: nw.id });
    }
  }
  for (const delivery of [...(game.deliveries || [])]) {
    if (delivery.to !== playerId || game.turn < delivery.dueTurn) continue;
    const capital = game.cities.find((c) => c.owner === playerId && c.capital) ||
      game.cities.find((c) => c.owner === playerId);
    if (capital) {
      for (const composition of delivery.armies) {
        const spot = [[capital.col, capital.row], ...tilesInRange(capital.col, capital.row, 2, game.map.width, game.map.height)]
          .find(([c, r]) => {
            const t = tileAt(game, c, r);
            return t && !TERRAINS[t.terrain].water && t.relief !== 'mountain' &&
              !t.naturalWonder && !unitAt(game, c, r) && !cityAt(game, c, r);
          });
        if (spot) {
          const unit = spawnUnit(game, playerId, composition[0], spot[0], spot[1]);
          unit.legions = [...composition];
          unit.type = composition[0];
        }
      }
      game.notifications.push({ type: 'armiesDelivered', to: playerId, from: delivery.from });
    }
    game.deliveries = game.deliveries.filter((d) => d !== delivery);
  }
  for (const audience of game.audiences || []) {
    if (audience.a === playerId && audience.turn === game.turn && !audience.done) {
      game.notifications.push({ type: 'audienceToday', withPlayer: audience.b });
    }
  }
}

export function score(game, player) {
  let s = 0;
  for (const c of game.cities.filter((c) => c.owner === player.id)) {
    s += 50 + c.pop * 10 + c.buildings.length * 15;
    for (const w of c.wonders) s += WONDERS[w].score;
  }
  for (const u of game.units.filter((u) => u.owner === player.id)) s += legionsCount(u) * 5;
  s += player.researched.length * 25 + (player.sideResearched || []).length * 15;
  s += Math.round(player.gold * 0.1 + player.science * 0.1);
  return s;
}

export function checkGameOver(game) {
  const human = game.players[0];
  if (!human.alive) { game.over = true; return 'defeat'; }
  const aliveAIs = game.players.filter((p) => !p.isHuman && p.alive);
  if (!aliveAIs.length) { game.over = true; return 'victory'; }
  if (game.turn > game.maxTurns) {
    game.over = true;
    const ranked = game.players.filter((p) => p.alive).sort((a, b) => score(game, b) - score(game, a));
    if (ranked[0].id === 0 || unionPartners(game, ranked[0].id).includes(0)) return 'victory';
    return 'defeat';
  }
  return null;
}

// ---------- Sauvegarde ----------

export function serialize(game) {
  return JSON.stringify({
    ...game,
    players: game.players.map((p) => ({ ...p, explored: Array.from(p.explored), visible: [] })),
  });
}

export function deserialize(json) {
  const game = JSON.parse(json);
  game.players = game.players.map((p) => ({
    era: 0, research: null, researchProgress: 0, researched: [], nwDiscovered: [],
    decrees: [], personality: 'loyal', government: 'monarchy', prestige: 15, stock: {},
    sideResearch: null, sideProgress: 0, sideResearched: [],
    culture: 0, laws: {}, lawCd: {}, instabilityUntil: 0, boomUntil: 0, eraPicks: {}, nukes: 0,
    placeCd: {}, materialsShort: 0, met: [], support: 55, edicts: [],
    lowSupportTurns: 0,
    factions: { mil: 55, eco: 55, sci: 55, pop: 55 },
    ...p,
    explored: Uint8Array.from(p.explored),
    visible: new Uint8Array(game.map.width * game.map.height),
  }));
  if (!game.relations) game.relations = {};
  for (let a = 0; a < game.players.length; a++) {
    for (let b = a + 1; b < game.players.length; b++) {
      const rel = game.relations[pairKey(a, b)];
      if (!rel) { game.relations[pairKey(a, b)] = newRelation(); continue; }
      if (!rel.ladders) rel.ladders = { trade: 0, info: 0, border: 0, mil: 0 };
      if (!rel.ws) rel.ws = {};
      if (!rel.treaties) rel.treaties = { eco: false, sci: false, mil: false, defense: false };
      if (!rel.ladderCd) rel.ladderCd = {};
      if (rel.anyCd === undefined) rel.anyCd = 0;
    }
  }
  // anciens décrets permanents → édits (actifs, déjà payés à l'époque)
  for (const p of game.players) {
    for (const old of ['conscription', 'warEconomy']) {
      if ((p.decrees || []).includes(old)) {
        p.decrees = p.decrees.filter((d) => d !== old);
        if (!p.edicts.includes(old)) p.edicts.push(old);
      }
    }
  }
  if (!game.grievances) game.grievances = [];
  if (!game.wars) game.wars = [];
  if (!game.funds) game.funds = [];
  if (!game.chronicle) game.chronicle = [];
  if (!game.summits) game.summits = [];
  if (!game.pendingProposals) game.pendingProposals = [];
  if (!game.pendingBattles) game.pendingBattles = [];
  if (!game.audiences) game.audiences = [];
  if (!game.deliveries) game.deliveries = [];
  for (const c of game.cities) { if (!c.wonders) c.wonders = []; if (c.autoBuild === undefined) c.autoBuild = false; if (c.demand === undefined) c.demand = null; }
  for (const t of game.map.tiles) {
    if (t.improvement === undefined) t.improvement = null;
    if (t.naturalWonder === undefined) t.naturalWonder = null;
    if (t.district === undefined) t.district = null;
    if (t.district && t.districtHp === undefined) t.districtHp = DISTRICT_MAX_HP;
    if (t.districtBuild === undefined) t.districtBuild = null;
    if (t.road === undefined) t.road = 0;
    if (t.wonder === undefined) t.wonder = null;
    if (t.barricade === undefined) t.barricade = false;
    if (t.greatWall === undefined) t.greatWall = false;
    if (t.launchSite === undefined) t.launchSite = 0;
    if (t.embassy === undefined) t.embassy = false;
    if (t.districtXp === undefined) t.districtXp = 0;
  }
  if (!game.map.naturalWonderTiles) game.map.naturalWonderTiles = [];
  for (const u of game.units) {
    if (u.legions === undefined || (u.legions === null && isStackable(UNIT_TYPES[u.type]))) {
      const def = UNIT_TYPES[u.type];
      u.legions = isStackable(def) ? [u.type] : null;
      u.formation = u.formation || (isStackable(def) ? DEFAULT_FORMATION : null);
    }
    if (u.sorties === undefined && UNIT_TYPES[u.type].air) u.sorties = 1;
    if (u.xp === undefined) u.xp = 0;
    if (u.promos === undefined) u.promos = [];
    if (u.home === undefined) u.home = null;
    if (u.retreatMalus === undefined) u.retreatMalus = false;
    if (u.auto === undefined) u.auto = false;
    if (u.legions && !FORMATIONS[u.formation]) u.formation = DEFAULT_FORMATION; // anciennes postures
    if (u.name === undefined) u.name = null;
  }
  for (const p of game.players) computeVisibility(game, p);
  return game;
}
