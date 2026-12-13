// Données du jeu : terrains, ressources, technologies, unités, bâtiments,
// merveilles, civilisations. Les libellés sont des clés de traduction (i18n.js).

export const TERRAINS = {
  grassland: { key: 'terrain.grassland', color: '#b9c288', food: 2, prod: 0, gold: 0, moveCost: 1, water: false },
  plains:    { key: 'terrain.plains',    color: '#d4c68e', food: 1, prod: 1, gold: 0, moveCost: 1, water: false },
  desert:    { key: 'terrain.desert',    color: '#e3d29f', food: 0, prod: 0, gold: 0, moveCost: 1, water: false },
  tundra:    { key: 'terrain.tundra',    color: '#c4c4ae', food: 1, prod: 0, gold: 0, moveCost: 1, water: false },
  snow:      { key: 'terrain.snow',      color: '#ece8de', food: 0, prod: 0, gold: 0, moveCost: 1, water: false },
  lake:      { key: 'terrain.lake',      color: '#a7c8d6', food: 2, prod: 0, gold: 1, moveCost: 1, water: true, fresh: true },
  coast:     { key: 'terrain.coast',     color: '#b2cacb', food: 1, prod: 0, gold: 1, moveCost: 1, water: true },
  ocean:     { key: 'terrain.ocean',     color: '#9ab8be', food: 1, prod: 0, gold: 0, moveCost: 1, water: true },
};

export const RELIEFS = {
  flat:     { key: 'relief.flat',     food: 0, prod: 0, moveCost: 0, defense: 0 },
  hills:    { key: 'relief.hills',    food: 0, prod: 1, moveCost: 1, defense: 3 },
  mountain: { key: 'relief.mountain', food: 0, prod: 0, moveCost: Infinity, defense: 0 },
};

export const FEATURES = {
  none:   { key: '',               food: 0, prod: 0, moveCost: 0, defense: 0 },
  forest: { key: 'feature.forest', food: 0, prod: 1, moveCost: 1, defense: 3 },
};

// price : valeur marchande de base · cat : 'food' | 'strategic' | 'luxury'
export const RESOURCES = {
  wheat:  { key: 'res.wheat',  icon: '🌾', food: 2, prod: 0, gold: 0, on: ['grassland', 'plains'], relief: ['flat'], price: 4, cat: 'food' },
  cattle: { key: 'res.cattle', icon: '🐄', food: 1, prod: 1, gold: 0, on: ['grassland'], relief: ['flat'], price: 5, cat: 'food' },
  horses: { key: 'res.horses', icon: '🐎', food: 0, prod: 2, gold: 0, on: ['grassland', 'plains'], relief: ['flat'], price: 8, cat: 'strategic' },
  iron:   { key: 'res.iron',   icon: '⚒️', food: 0, prod: 2, gold: 0, on: ['grassland', 'plains', 'desert', 'tundra'], relief: ['flat', 'hills'], price: 9, cat: 'strategic' },
  stone:  { key: 'res.stone',  icon: '🪨', food: 0, prod: 2, gold: 0, on: ['grassland', 'plains', 'tundra'], relief: ['flat', 'hills'], price: 6, cat: 'strategic' },
  gold:   { key: 'res.gold',   icon: '💎', food: 0, prod: 0, gold: 3, on: ['desert', 'plains'], relief: ['flat', 'hills'], price: 14, cat: 'luxury' },
  furs:   { key: 'res.furs',   icon: '🦫', food: 1, prod: 0, gold: 1, on: ['tundra', 'snow'], relief: ['flat', 'hills'], price: 10, cat: 'luxury' },
  fish:   { key: 'res.fish',   icon: '🐟', food: 2, prod: 0, gold: 0, on: ['coast'], relief: ['flat'], price: 4, cat: 'food' },
  pearls: { key: 'res.pearls', icon: '🦪', food: 0, prod: 0, gold: 3, on: ['coast'], relief: ['flat'], price: 14, cat: 'luxury' },
};

// ---------- Ères et technologies (inspiration Civ 6) ----------

export const ERAS = ['ancient', 'classical', 'medieval', 'renaissance', 'industrial', 'modern', 'atomic', 'information'];

// era : indice dans ERAS · cost : points de science · req : prérequis
export const TECHS = {
  // Antiquité
  pottery:     { era: 0, cost: 25, req: [] },
  mining:      { era: 0, cost: 25, req: [] },
  archery:     { era: 0, cost: 25, req: [] },
  sailing:     { era: 0, cost: 25, req: [] },
  masonry:     { era: 0, cost: 30, req: [] },
  writing:     { era: 0, cost: 30, req: [] },
  // Classique
  ironWorking: { era: 1, cost: 55, req: ['mining'] },
  horseback:   { era: 1, cost: 55, req: ['archery'] },
  currency:    { era: 1, cost: 50, req: ['pottery'] },
  mathematics: { era: 1, cost: 55, req: ['writing'] },
  construction:{ era: 1, cost: 60, req: ['masonry'] },
  // Médiéval
  education:   { era: 2, cost: 100, req: ['mathematics'] },
  machinery:   { era: 2, cost: 100, req: ['construction'] },
  stirrups:    { era: 2, cost: 95,  req: ['horseback'] },
  castles:     { era: 2, cost: 95,  req: ['construction'] },
  // Renaissance
  gunpowder:   { era: 3, cost: 170, req: ['education'] },
  printing:    { era: 3, cost: 160, req: ['education'] },
  banking:     { era: 3, cost: 160, req: ['currency', 'education'] },
  astronomy:   { era: 3, cost: 170, req: ['education', 'sailing'] },
  // Industriel
  industrialization: { era: 4, cost: 250, req: ['gunpowder', 'banking'] },
  steamPower:  { era: 4, cost: 250, req: ['astronomy'] },
  economics:   { era: 4, cost: 240, req: ['banking'] },
  sanitation:  { era: 4, cost: 240, req: ['printing'] },
  // Moderne
  electricity: { era: 5, cost: 350, req: ['industrialization'] },
  flight:      { era: 5, cost: 360, req: ['steamPower', 'industrialization'] },
  combustion:  { era: 5, cost: 360, req: ['industrialization'] },
  replaceableParts: { era: 5, cost: 340, req: ['sanitation', 'industrialization'] },
  // Atomique
  computers:   { era: 6, cost: 470, req: ['electricity'] },
  rocketry:    { era: 6, cost: 470, req: ['combustion'] },
  advancedFlight: { era: 6, cost: 460, req: ['flight'] },
  // Information
  robotics:    { era: 7, cost: 600, req: ['computers'] },
  satellites:  { era: 7, cost: 600, req: ['rocketry'] },
  internet:    { era: 7, cost: 620, req: ['computers'] },
};

// ---------- Unités (lignées terrestres / maritimes / aériennes, façon Humankind) ----------
// tech : technologie requise (null = disponible dès le début)

export const UNIT_TYPES = {
  // civiles
  settler: { key: 'unit.settler', icon: '🏕️', cost: 60, move: 2, strength: 0, ranged: 0, range: 0, sight: 2, civilian: true, tech: null },
  worker:  { key: 'unit.worker',  icon: '🛠️', cost: 40, move: 2, strength: 0, ranged: 0, range: 0, sight: 2, civilian: true, tech: null },
  scout:   { key: 'unit.scout',   icon: '👁️', cost: 25, move: 3, strength: 8,  ranged: 0, range: 0, sight: 3, civilian: false, recon: true, tech: null },
  // terrestres — mêlée
  warrior:   { key: 'unit.warrior',   icon: '🗡️', cost: 35,  move: 2, strength: 18, ranged: 0, range: 0, sight: 2, civilian: false, tech: null },
  swordsman: { key: 'unit.swordsman', icon: '⚔️', cost: 65,  move: 2, strength: 35, ranged: 0, range: 0, sight: 2, civilian: false, tech: 'ironWorking' },
  musketman: { key: 'unit.musketman', icon: '🔫', cost: 130, move: 2, strength: 55, ranged: 0, range: 0, sight: 2, civilian: false, tech: 'gunpowder' },
  rifleman:  { key: 'unit.rifleman',  icon: '🎖️', cost: 170, move: 2, strength: 65, ranged: 0, range: 0, sight: 2, civilian: false, tech: 'industrialization' },
  infantry:  { key: 'unit.infantry',  icon: '🪖', cost: 220, move: 2, strength: 75, ranged: 0, range: 0, sight: 2, civilian: false, tech: 'replaceableParts' },
  mechInfantry: { key: 'unit.mechInfantry', icon: '🤖', cost: 350, move: 3, strength: 100, ranged: 0, range: 0, sight: 2, civilian: false, tech: 'robotics' },
  // terrestres — tir
  archer:      { key: 'unit.archer',      icon: '🏹', cost: 45,  move: 2, strength: 12, ranged: 18, range: 2, sight: 2, civilian: false, tech: 'archery' },
  crossbowman: { key: 'unit.crossbowman', icon: '🎯', cost: 90,  move: 2, strength: 20, ranged: 35, range: 2, sight: 2, civilian: false, tech: 'machinery' },
  // terrestres — cavalerie
  horseman: { key: 'unit.horseman', icon: '🐎', cost: 70,  move: 4, strength: 33, ranged: 0, range: 0, sight: 2, civilian: false, tech: 'horseback' },
  knight:   { key: 'unit.knight',   icon: '🛡️', cost: 110, move: 4, strength: 48, ranged: 0, range: 0, sight: 2, civilian: false, tech: 'stirrups' },
  tank:     { key: 'unit.tank',     icon: '🚜', cost: 260, move: 4, strength: 85, ranged: 0, range: 0, sight: 2, civilian: false, tech: 'combustion' },
  // terrestres — siège (bonus contre les villes)
  catapult:        { key: 'unit.catapult',        icon: '🪨', cost: 75,  move: 2, strength: 15, ranged: 28, range: 2, sight: 2, civilian: false, tech: 'mathematics', cityBonus: 1.6 },
  rocketArtillery: { key: 'unit.rocketArtillery', icon: '🚀', cost: 300, move: 3, strength: 45, ranged: 90, range: 3, sight: 2, civilian: false, tech: 'rocketry', cityBonus: 1.6 },
  // maritimes
  galley:    { key: 'unit.galley',    icon: '⛵', cost: 50,  move: 4, strength: 15, ranged: 0,  range: 0, sight: 2, civilian: false, naval: true, tech: 'sailing' },
  caravel:   { key: 'unit.caravel',   icon: '🚢', cost: 120, move: 5, strength: 40, ranged: 30, range: 2, sight: 3, civilian: false, naval: true, tech: 'astronomy' },
  steamship: { key: 'unit.steamship', icon: '🛳️', cost: 180, move: 6, strength: 55, ranged: 55, range: 2, sight: 3, civilian: false, naval: true, tech: 'steamPower' },
  // aériennes (survolent tout)
  fighter: { key: 'unit.fighter', icon: '✈️', cost: 240, move: 8,  strength: 45, ranged: 60, range: 3, sight: 4, civilian: false, air: true, airRange: 5, tech: 'flight' },
  bomber:  { key: 'unit.bomber',  icon: '🛩️', cost: 320, move: 10, strength: 40, ranged: 95, range: 4, sight: 4, civilian: false, air: true, airRange: 8, tech: 'advancedFlight', cityBonus: 1.5 },
  nuke:    { key: 'unit.nuke',    icon: '☢️', cost: 500, move: 12, strength: 0,  ranged: 0,  range: 0, sight: 2, civilian: false, air: true, tech: 'rocketry', oneShot: true },
};

// ---------- Postures d'armée (3 : frapper / défendre / marcher) ----------
// atk/def : multiplicateurs de force · move : bonus de déplacement sur la carte

export const FORMATIONS = {
  assault:   { key: 'form.assault',   icon: '⚔️', atk: 1.30, def: 0.85, move: 0 },
  guard:     { key: 'form.guard',     icon: '🛡️', atk: 0.85, def: 1.30, move: 0 },
  march:     { key: 'form.march',     icon: '🏇', atk: 0.90, def: 0.90, move: 1 },
};
export const DEFAULT_FORMATION = 'guard';

// ---------- Quartiers militaires (façon Old World) ----------
// produces : catégorie d'unités produites à plein rendement

export const DISTRICTS = {
  camp:        { key: 'dist.camp',        icon: '⚔️', cost: 60,  tech: null,       produces: 'land' },
  harbor:      { key: 'dist.harbor',      icon: '⚓', cost: 70,  tech: 'sailing',  produces: 'naval', coastal: true },
  airfield:    { key: 'dist.airfield',    icon: '🛫', cost: 220, tech: 'flight',   produces: 'air' },
  nuclearSite: { key: 'dist.nuclearSite', icon: '☢️', cost: 320, tech: 'rocketry', produces: 'nuke', prodBonus: 6 },
  // quartiers civils : une ville se spécialise (plafond par empire,
  // relevé par les points d'attribution d'ère)
  academy:      { key: 'dist.academy',      icon: '🎓', cost: 90,  tech: 'writing',  civil: 'sci', maxPerEmpire: 1 },
  tradePlace:   { key: 'dist.tradePlace',   icon: '🛒', cost: 70,  tech: 'currency', civil: 'eco', maxPerEmpire: 1,
    levels: ['dist.tradePlace.l1', 'dist.tradePlace.l2', 'dist.tradePlace.l3'], levelEras: [1, 3, 5] },
  culturePlace: { key: 'dist.culturePlace', icon: '🎭', cost: 70,  tech: null,       civil: 'cul', maxPerEmpire: 1,
    levels: ['dist.culturePlace.l1', 'dist.culturePlace.l2', 'dist.culturePlace.l3'], levelEras: [1, 3, 5] },
};

// ---------- Figures : les visages du corps politique ----------
// Une faction contente finit par donner à l'empire un homme ou une femme
// d'exception. Tant qu'il siège, il sert son domaine ET représente les siens à
// la cour — sa faction s'en trouve flattée. Il vieillit, puis meurt : le deuil
// se paie, et sa faction perd la voix qu'elle avait. Le pouvoir a des visages.
export const FIGURES = {
  strategist: { key: 'fig.strategist', icon: '🎖️', fac: 'mil', era: 0, fx: { warSupport: 8 } },
  admiral:    { key: 'fig.admiral',    icon: '⚓', fac: 'mil', era: 2, fx: { navalPct: 15 } },
  marshal:    { key: 'fig.marshal',    icon: '🗡️', fac: 'mil', era: 4, fx: { armyPct: 10 } },
  banker:     { key: 'fig.banker',     icon: '🏦', fac: 'eco', era: 1, fx: { goldPct: 12 } },
  navigator:  { key: 'fig.navigator',  icon: '🧭', fac: 'eco', era: 2, fx: { tradePct: 25 } },
  magnate:    { key: 'fig.magnate',    icon: '💎', fac: 'eco', era: 4, fx: { goldPct: 18 } },
  astronomer: { key: 'fig.astronomer', icon: '🔭', fac: 'sci', era: 1, fx: { sciPct: 12 } },
  physician:  { key: 'fig.physician',  icon: '⚕️', fac: 'sci', era: 3, fx: { growthPct: 15 } },
  engineer:   { key: 'fig.engineer',   icon: '⚙️', fac: 'sci', era: 4, fx: { prodPct: 12 } },
  poet:       { key: 'fig.poet',       icon: '🖋️', fac: 'pop', era: 0, fx: { culPct: 15 } },
  tribune:    { key: 'fig.tribune',    icon: '📣', fac: 'pop', era: 2, fx: { support: 6 } },
  architect:  { key: 'fig.architect',  icon: '🏛️', fac: 'pop', era: 3, fx: { culPct: 20 } },
};
export const FIGURE_LIFE = 45;        // tours de service avant que l'âge l'emporte
export const FIGURE_EMERGE_MOOD = 55; // une faction doit être contente pour donner une figure
export const FIGURE_SLOTS = 3;        // la cour ne peut pas tout accueillir

// ---------- Doctrines : ce qu'une civilisation décide d'être ----------
// Une doctrine est un engagement PERMANENT, payé en culture — le débouché de
// tout ce qu'un peuple accumule de savoir et d'art. Aucune n'ajoute un système
// de plus : chacune infléchit une mécanique qui existe déjà. Les places sont
// comptées, alors une civilisation doit choisir ce qu'elle est.
export const DOCTRINES = {
  mercantile: { key: 'doct.mercantile', icon: '⚖️', era: 1, cost: 760,
    fx: 'doct.fx.mercantile' },   // +1 quai de convois dans chaque ville
  martial:    { key: 'doct.martial',    icon: '🛡️', era: 1, cost: 760,
    fx: 'doct.fx.martial' },      // les faits d'armes rapportent double
  parliament: { key: 'doct.parliament', icon: '🏛️', era: 2, cost: 1150,
    fx: 'doct.fx.parliament' },   // les lois coûtent un tiers de moins
  builders:   { key: 'doct.builders',   icon: '🏗️', era: 3, cost: 1480,
    fx: 'doct.fx.builders' },     // les institutions coûtent un tiers de moins
  imperial:   { key: 'doct.imperial',   icon: '👑', era: 4, cost: 1850,
    fx: 'doct.fx.imperial' },     // les frais d'empire sont moitié moindres
  concord:    { key: 'doct.concord',    icon: '🕊️', era: 5, cost: 2200,
    fx: 'doct.fx.concord' },      // les sommets aboutissent plus vite
};
// une place de doctrine par tranche de deux ères : on ne devient pas tout à la fois
export const DOCTRINE_SLOTS_PER_ERA = 2;

// ---------- Décrets impériaux (achetés à l'or) ----------

// Ordonnances : effets immédiats achetés à l'or (la charte reste un acquis)
export const DECREES = {
  charter:      { key: 'decree.charter',      icon: '📜', cost: 200, repeatable: true },  // +1 à la limite de villes
  festival:     { key: 'decree.festival',     icon: '🎆', cost: 150, repeatable: true,  oneShot: true }, // culture immédiate
  propaganda:   { key: 'decree.propaganda',   icon: '📢', cost: 180, repeatable: true,  oneShot: true }, // soutien à la guerre contre tous
  amnesty:      { key: 'decree.amnesty',      icon: '🕊️', cost: 220, repeatable: true,  oneShot: true }, // efface les griefs contre nous
};

// Édits du gouvernement : politiques permanentes que l'on active/suspend.
// Slots limités (il faut choisir), entretien par tour, effet sur le soutien,
// et édits contextuels qui n'existent que dans certaines situations.
// ctx : 'war' = seulement en guerre · 'crisis' = guerre ou instabilité ·
//       'lowSupport' = soutien bas ou instabilité.
export const EDICTS = {
  conscription: { key: 'edict.conscription', icon: '🎺', era: 1, upkeep: 5,  support: -1, fac: { mil: 8, pop: -6 } },
  grandGames:   { key: 'edict.grandGames',   icon: '🎪', era: 2, upkeep: 12, support: 2,  mods: { culPct: 10 }, fac: { pop: 10, eco: -3 } },
  warEconomy:   { key: 'edict.warEconomy',   icon: '🏭', era: 3, upkeep: 8,  support: -1, fac: { mil: 6, eco: -4, pop: -4 } },
  warBonds:     { key: 'edict.warBonds',     icon: '💵', era: 2, upkeep: 0,  support: -2, ctx: 'war',        mods: { goldPct: 20 }, fac: { eco: -8, mil: 4 } },
  rationing:    { key: 'edict.rationing',    icon: '🍞', era: 1, upkeep: 0,  support: -2, ctx: 'crisis',     mods: { culPct: -10 }, fac: { pop: -8, eco: -6, mil: 3 } },
  martialLaw:   { key: 'edict.martialLaw',   icon: '🚨', era: 3, upkeep: 10, support: 0,  ctx: 'lowSupport', mods: { sciPct: -15, culPct: -15, warSupport: 10 }, fac: { mil: 10, sci: -8, pop: -8 } },
};

// Actions de place (financées au prestige) : les places culturelles et
// financières mûrissent seules ; le prestige sert désormais à organiser des
// événements et opérations depuis ces places. place = quartier concerné.
export const PLACE_ACTIONS = {
  concert: { place: 'culturePlace', minLvl: 1, key: 'place.concert', icon: '🎶', cost: 20, cd: 8 },
  expo:    { place: 'culturePlace', minLvl: 3, key: 'place.expo',    icon: '🎡', cost: 60, cd: 16 },
  devFund: { place: 'tradePlace',   minLvl: 1, key: 'place.devFund', icon: '💹', cost: 30, cd: 10 },
  fundRnd: { place: 'tradePlace',   minLvl: 2, key: 'place.fundRnd', icon: '🎓', cost: 40, cd: 12, needsPact: true },
  summit:  { place: 'tradePlace',   minLvl: 3, key: 'place.summit',  icon: '🏦', cost: 70, cd: 18 },
};

// Limite de villes (système Humankind) : base + techs + Chartes
export const CITY_CAP_BASE = 3;
export const CITY_CAP_TECHS = ['currency', 'education', 'banking', 'economics', 'robotics'];

// ---------- Régimes et cours (les audiences diplomatiques s'y tiennent) ----------
// Chaque représentant a un domaine : traiter avec le bon facilite l'accord.
// era : ère minimale · assembly : poids de l'assemblée (0 = l'autocrate impose,
// haut = les lois peuvent être rejetées) · mods : rendements (en %) et bonus

export const GOVERNMENTS = {
  chiefdom: {
    key: 'gov.chiefdom', icon: '🪶', era: 0, assembly: 0.1,
    pillars: { mil: 0.35, eco: 0.10, sci: 0.05, pop: 0.50 },
    mods: { warSupport: 5 },
    court: [
      { role: 'chief',    icon: '🪶', domain: 'all' },
      { role: 'elder',    icon: '🧓', domain: 'diplomatic' },
      { role: 'warChief', icon: '🪓', domain: 'military' },
    ],
  },
  monarchy: {
    key: 'gov.monarchy', icon: '👑', era: 1, assembly: 0.15,
    pillars: { mil: 0.40, eco: 0.20, sci: 0.05, pop: 0.35 },
    mods: { prodPct: 10, warSupport: 10 },
    court: [
      { role: 'monarch',    icon: '👑', domain: 'all' },
      { role: 'chancellor', icon: '📜', domain: 'diplomatic' },
      { role: 'marshal',    icon: '⚔️', domain: 'military' },
      { role: 'treasurer',  icon: '💰', domain: 'economic' },
    ],
  },
  oligarchy: {
    key: 'gov.oligarchy', icon: '🏛️', era: 1, assembly: 0.3,
    pillars: { mil: 0.20, eco: 0.50, sci: 0.10, pop: 0.20 },
    mods: { goldPct: 15 },
    court: [
      { role: 'archon',    icon: '🏛️', domain: 'all' },
      { role: 'envoy',     icon: '🕊️', domain: 'diplomatic' },
      { role: 'general',   icon: '🛡️', domain: 'military' },
      { role: 'magnate',   icon: '💎', domain: 'economic' },
    ],
  },
  republic: {
    key: 'gov.republic', icon: '🎩', era: 2, assembly: 0.4,
    pillars: { mil: 0.20, eco: 0.25, sci: 0.15, pop: 0.40 },
    mods: { sciPct: 10, culPct: 10 },
    court: [
      { role: 'president',       icon: '🎩', domain: 'all' },
      { role: 'foreignMinister', icon: '🕊️', domain: 'diplomatic' },
      { role: 'warMinister',     icon: '🎖️', domain: 'military' },
      { role: 'tradeMinister',   icon: '⚖️', domain: 'economic' },
    ],
  },
  autocracy: {
    key: 'gov.autocracy', icon: '✊', era: 3, assembly: 0,
    pillars: { mil: 0.55, eco: 0.15, sci: 0.05, pop: 0.25 },
    mods: { prodPct: 20, warSupport: 15, culPct: -15 },
    court: [
      { role: 'autocrat', icon: '✊', domain: 'all' },
      { role: 'envoy',    icon: '🕊️', domain: 'diplomatic' },
      { role: 'general',  icon: '🛡️', domain: 'military' },
      { role: 'magnate',  icon: '💎', domain: 'economic' },
    ],
  },
  parliamentary: {
    key: 'gov.parliamentary', icon: '🏦', era: 4, assembly: 0.55,
    pillars: { mil: 0.10, eco: 0.30, sci: 0.15, pop: 0.45 },
    mods: { goldPct: 15, sciPct: 15, warSupport: -10 },
    court: [
      { role: 'primeMinister',   icon: '🏦', domain: 'all' },
      { role: 'foreignMinister', icon: '🕊️', domain: 'diplomatic' },
      { role: 'warMinister',     icon: '🎖️', domain: 'military' },
      { role: 'tradeMinister',   icon: '⚖️', domain: 'economic' },
    ],
  },
  banana: {
    key: 'gov.banana', icon: '🍌', era: 4, assembly: 0.05,
    pillars: { mil: 0.45, eco: 0.40, sci: 0.05, pop: 0.10 },
    mods: { goldPct: 30, sciPct: -15, culPct: -10, unstable: true },
    court: [
      { role: 'caudillo', icon: '🍌', domain: 'all' },
      { role: 'general',  icon: '🛡️', domain: 'military' },
      { role: 'magnate',  icon: '💎', domain: 'economic' },
    ],
  },
  communism: {
    key: 'gov.communism', icon: '🚩', era: 5, assembly: 0.1,
    pillars: { mil: 0.25, eco: 0.10, sci: 0.15, pop: 0.50 },
    mods: { prodPct: 25, sciPct: 10, goldPct: -15 },
    court: [
      { role: 'chairman',  icon: '🚩', domain: 'all' },
      { role: 'commissar', icon: '📕', domain: 'diplomatic' },
      { role: 'general',   icon: '🛡️', domain: 'military' },
      { role: 'planner',   icon: '🏭', domain: 'economic' },
    ],
  },
  liberal: {
    key: 'gov.liberal', icon: '🗽', era: 5, assembly: 0.5,
    pillars: { mil: 0.10, eco: 0.35, sci: 0.25, pop: 0.30 },
    mods: { goldPct: 20, culPct: 20, warSupport: -15 },
    court: [
      { role: 'president',       icon: '🗽', domain: 'all' },
      { role: 'foreignMinister', icon: '🕊️', domain: 'diplomatic' },
      { role: 'warMinister',     icon: '🎖️', domain: 'military' },
      { role: 'tradeMinister',   icon: '⚖️', domain: 'economic' },
    ],
  },
};

// coût (culture) d'un changement de régime et durée d'instabilité (tours)
export const GOV_CHANGE_COST_BASE = 60;
export const GOV_CHANGE_COST_PER_ERA = 30;
export const GOV_INSTABILITY_TURNS = 5;

// ---------- Lois votées à l'assemblée ----------
// Une loi active par catégorie · cost en culture · era : ère minimale.

// ---------- Factions internes : quatre forces qui jugent chaque décision ----------
export const FACTIONS = {
  mil: { key: 'fac.mil', icon: '⚔️' },
  eco: { key: 'fac.eco', icon: '💰' },
  sci: { key: 'fac.sci', icon: '📚' },
  pop: { key: 'fac.pop', icon: '👥' },
};

export const LAWS = {
  eco: {
    guilds:    { key: 'law.guilds',    icon: '🔨', era: 1, cost: 60,  mods: { goldPct: 10 }, fac: { eco: 8, pop: 2 } },
    freeTrade: { key: 'law.freeTrade', icon: '⚖️', era: 3, cost: 120, mods: { goldPct: 20, warSupport: -5 }, fac: { eco: 10, mil: -4 } },
    planned:   { key: 'law.planned',   icon: '🏭', era: 5, cost: 200, mods: { prodPct: 15 }, fac: { eco: -8, pop: 5, mil: 3 } },
  },
  mil: {
    levee:    { key: 'law.levee',    icon: '🎺', era: 1, cost: 60,  mods: { unitCostPct: -15 }, fac: { mil: 8, pop: -4 } },
    profArmy: { key: 'law.profArmy', icon: '🎖️', era: 3, cost: 120, mods: { healBonus: 5, warSupport: 5 }, fac: { mil: 10, eco: -3 } },
    draft:    { key: 'law.draft',    icon: '📯', era: 4, cost: 180, mods: { unitCostPct: -25, culPct: -10 }, fac: { mil: 10, pop: -8, sci: -4 } },
  },
  soc: {
    stateCult: { key: 'law.stateCult', icon: '⛪', era: 1, cost: 60,  mods: { culPct: 15 }, fac: { pop: 6, sci: -4 } },
    publicEdu: { key: 'law.publicEdu', icon: '🏫', era: 4, cost: 150, mods: { sciPct: 15 }, fac: { sci: 8, pop: 4, eco: -2 } },
    freePress: { key: 'law.freePress', icon: '📰', era: 5, cost: 200, mods: { culPct: 15, sciPct: 5, warSupport: -10 }, fac: { sci: 8, pop: 4, mil: -6 } },
  },
  sci: {
    patronage: { key: 'law.patronage', icon: '🎨', era: 2, cost: 80,  mods: { sciPct: 10 }, fac: { sci: 8, eco: 2 } },
    academies: { key: 'law.academies', icon: '🏛️', era: 3, cost: 120, mods: { sciPerCity: 1 }, fac: { sci: 8 } },
    grants:    { key: 'law.grants',    icon: '💸', era: 6, cost: 240, mods: { sciPct: 20 }, fac: { sci: 10, eco: -4 } },
  },
};
export const LAW_COOLDOWN = 8;        // tours entre deux lois d'une même catégorie
export const LAW_REJECT_COOLDOWN = 5; // l'assemblée a dit non : on attend

// bâtiments qui rayonnent (culture par tour)
export const CULTURE_BUILDINGS = {
  monument: 2, library: 1, university: 2, printingHouse: 3, hospital: 1, researchLab: 2,
};

// domaine de chaque type d'accord
export const DEAL_DOMAINS = {
  eco: 'economic', sci: 'diplomatic', mil: 'military', defense: 'diplomatic',
  alliance: 'diplomatic', union: 'diplomatic', peace: 'diplomatic',
  buyArmy: 'military', ultimatum: 'military',
};

// ---------- Casus belli : les façons de déclarer une guerre ----------

export const CASUS_BELLI = {
  conquest:   { key: 'cb.conquest',   icon: '🗡️', worldOpinion: -18, targetOpinion: -40 },
  punitive:   { key: 'cb.punitive',   icon: '⚖️', worldOpinion: -6,  targetOpinion: -25, needsGrievance: true },
  liberation: { key: 'cb.liberation', icon: '⛓️', worldOpinion: +4,  targetOpinion: -30, needsOccupation: true },
};

// ---------- Chantiers de quartiers (projets) ----------
// turns : durée de base · -1 dans la capitale · +1 sur colline ou forêt

export const DISTRICT_BUILD_TURNS = { camp: 4, harbor: 5, airfield: 5, nuclearSite: 7 };
export const DISTRICT_MAX_HP = 100;

// ---------- Expérience des unités ----------

export const XP_PER_ROUND = 8;
export const XP_PER_KILL = 15;
export const XP_PER_LEVEL = 30;
export const XP_MAX_LEVEL = 3;
export const XP_STRENGTH_BONUS = 0.08; // +8% de force par niveau

// ---------- Rythme de jeu ----------
// La recherche est ralentie pour que chaque ère respire.
export const TECH_COST_MULT = 1.5;
export const GROWTH_MULT = 1.2;

// ---------- Prestige : la monnaie des projets ----------
// On en gagne chaque tour ; les projets (quartiers) en coûtent.
export const PRESTIGE_BASE = 1;              // par tour : un filet, pas une rente
export const PRESTIGE_PER_CITY = 0.25;
export const PRESTIGE_PER_ERA = 0.3;
export const DISTRICT_PRESTIGE = {
  camp: 20, harbor: 25, airfield: 45, nuclearSite: 70,
  academy: 35, tradePlace: 25, culturePlace: 25,
};

// ---------- Routes ----------
// Elles se forment seules entre villes (commerce, migrations), les ouvriers
// peuvent les bâtir (Monnaie) puis les transformer en rails (Machine à vapeur).
export const ROAD_AUTO_THRESHOLD = 8;  // progression avant qu'une piste naisse
export const ROAD_MOVE_COST = 0.5;
export const RAIL_MOVE_COST = 0.34;

// ---------- Études subalternes ----------
// Des recherches parallèles ouvertes par les BÂTIMENTS de l'empire :
// la Bibliothèque ouvre la Philosophie, le Marché la Monnaie fiduciaire…
// main : technologie principale requise · building : bâtiment (ou quartier) requis
// effect : bonus permanent d'empire

export const SIDE_TECHS = {
  philosophy:  { key: 'side.philosophy',  icon: '🦉', cost: 45,  main: 'writing',      building: 'library',       effect: { sciPerCity: 1 } },
  fiduciary:   { key: 'side.fiduciary',   icon: '💴', cost: 50,  main: 'currency',     building: 'market',        effect: { goldPerCity: 1 } },
  caravans:    { key: 'side.caravans',    icon: '🐪', cost: 50,  main: 'currency',     building: 'market',        effect: { roadSpeed: 2 } },
  highSeas:    { key: 'side.highSeas',    icon: '🌊', cost: 60,  main: 'sailing',      district: 'harbor',        effect: { navalMove: 1 } },
  drill:       { key: 'side.drill',       icon: '🥁', cost: 60,  main: 'ironWorking',  district: 'camp',          effect: { armyStr: 0.05 } },
  ballistics:  { key: 'side.ballistics',  icon: '🎯', cost: 80,  main: 'mathematics',  building: 'library',       effect: { rangedStr: 0.10 } },
  cropRotation:{ key: 'side.cropRotation',icon: '🌾', cost: 90,  main: 'education',    building: 'granary',       effect: { foodPerCity: 1 } },
  guilds:      { key: 'side.guilds',      icon: '🏘️', cost: 120, main: 'banking',      building: 'bank',          effect: { cityCap: 1 } },
  logistics:   { key: 'side.logistics',   icon: '🧭', cost: 140, main: 'gunpowder',    district: 'camp',          effect: { healBonus: 5 } },
  propaganda:  { key: 'side.propaganda',  icon: '📢', cost: 150, main: 'printing',     building: 'printingHouse', effect: { prestige: 1 } },
  massProd:    { key: 'side.massProd',    icon: '⚙️', cost: 200, main: 'industrialization', building: 'factory',  effect: { prodPerCity: 1 } },
  cryptography:{ key: 'side.cryptography',icon: '🔐', cost: 240, main: 'computers',    building: 'researchLab',   effect: { sciPerCity: 2 } },
  irrigation:  { key: 'side.irrigation',  icon: '💧', cost: 40,  main: 'pottery',      building: 'granary',       effect: { foodPerCity: 1 } },
  census:      { key: 'side.census',      icon: '🪶', cost: 45,  main: 'writing',      building: 'library',       effect: { goldPerCity: 1 } },
  stonecutting:{ key: 'side.stonecutting',icon: '🪨', cost: 55,  main: 'masonry',      building: 'walls',         effect: { prodPerCity: 1 } },
  cartography: { key: 'side.cartography', icon: '🗺️', cost: 70,  main: 'astronomy',    district: 'harbor',        effect: { navalMove: 1 } },
  siegecraft:  { key: 'side.siegecraft',  icon: '🪓', cost: 100, main: 'castles',      district: 'camp',          effect: { armyStr: 0.05 } },
  anatomy:     { key: 'side.anatomy',     icon: '🫀', cost: 130, main: 'sanitation',   building: 'hospital',      effect: { healBonus: 5 } },
  deposits:    { key: 'side.deposits',    icon: '🏦', cost: 150, main: 'banking',      building: 'bank',          effect: { goldPerCity: 2 } },
  assembly:    { key: 'side.assembly',    icon: '🔩', cost: 210, main: 'replaceableParts', building: 'factory',   effect: { prodPerCity: 1 } },
  stockMarket: { key: 'side.stockMarket', icon: '📈', cost: 230, main: 'economics',    building: 'stockExchange', effect: { goldPerCity: 3 } },
  automation:  { key: 'side.automation',  icon: '🤖', cost: 300, main: 'robotics',     building: 'researchLab',   effect: { prodPerCity: 2 } },
};

// ---------- Bâtiments ----------

export const BUILDINGS = {
  monument: { key: 'bld.monument', icon: '🗿', cost: 45,  food: 0, prod: 0, gold: 1, sci: 0, tech: null },
  // le Recueil d'archives : unique, dans la capitale — la mémoire de l'empire
  archives: { key: 'bld.archives', icon: '📚', cost: 90,  food: 0, prod: 0, gold: 0, sci: 1, tech: 'writing', capitalOnly: true, uniqueEmpire: true },
  granary:  { key: 'bld.granary',  icon: '🏺', cost: 60,  food: 2, prod: 0, gold: 0, sci: 0, tech: 'pottery' },
  walls:    { key: 'bld.walls',    icon: '🧱', cost: 70,  food: 0, prod: 0, gold: 0, sci: 0, defense: 6, tech: 'masonry' },
  library:  { key: 'bld.library',  icon: '📜', cost: 65,  food: 0, prod: 0, gold: 0, sci: 2, tech: 'writing' },
  workshop: { key: 'bld.workshop', icon: '🔨', cost: 80,  food: 0, prod: 2, gold: 0, sci: 0, tech: null },
  market:   { key: 'bld.market',   icon: '⚖️', cost: 80,  food: 0, prod: 0, gold: 3, sci: 0, tech: 'currency' },
  aqueduct: { key: 'bld.aqueduct', icon: '⛲', cost: 90,  food: 2, prod: 0, gold: 0, sci: 0, tech: 'construction' },
  castle:   { key: 'bld.castle',   icon: '🏰', cost: 120, food: 0, prod: 0, gold: 0, sci: 0, defense: 8, tech: 'castles' },
  university:{ key: 'bld.university', icon: '🎓', cost: 150, food: 0, prod: 0, gold: 0, sci: 4, tech: 'education' },
  printingHouse: { key: 'bld.printingHouse', icon: '📰', cost: 160, food: 0, prod: 0, gold: 2, sci: 2, tech: 'printing' },
  bank:     { key: 'bld.bank',     icon: '🏦', cost: 180, food: 0, prod: 0, gold: 5, sci: 0, tech: 'banking' },
  factory:  { key: 'bld.factory',  icon: '🏭', cost: 220, food: 0, prod: 4, gold: 0, sci: 0, tech: 'industrialization' },
  hospital: { key: 'bld.hospital', icon: '🏥', cost: 220, food: 4, prod: 0, gold: 0, sci: 0, tech: 'sanitation' },
  stockExchange: { key: 'bld.stockExchange', icon: '📈', cost: 260, food: 0, prod: 0, gold: 8, sci: 0, tech: 'economics' },
  powerPlant: { key: 'bld.powerPlant', icon: '⚡', cost: 300, food: 0, prod: 6, gold: 0, sci: 0, tech: 'electricity' },
  researchLab: { key: 'bld.researchLab', icon: '🔬', cost: 340, food: 0, prod: 0, gold: 0, sci: 8, tech: 'computers' },
  station:  { key: 'bld.station',  icon: '🚉', cost: 160, food: 0, prod: 1, gold: 1, sci: 0, tech: 'steamPower' },
};

// ---------- Merveilles (uniques au monde) ----------

export const WONDERS = {
  pyramids:     { key: 'wonder.pyramids',     icon: '🔺', cost: 120, tech: 'masonry',      food: 0, prod: 3, gold: 2, sci: 0, score: 100 },
  greatLibrary: { key: 'wonder.greatLibrary', icon: '🏛️', cost: 140, tech: 'writing',      food: 0, prod: 0, gold: 0, sci: 5, score: 100 },
  colosseum:    { key: 'wonder.colosseum',    icon: '🎭', cost: 180, tech: 'construction', food: 2, prod: 0, gold: 3, sci: 0, score: 110 },
  greatWall:    { key: 'wonder.greatWall',    icon: '🐉', cost: 220, tech: 'castles',      food: 0, prod: 0, gold: 2, sci: 0, defense: 12, score: 120 },
  notreDame:    { key: 'wonder.notreDame',    icon: '⛪', cost: 280, tech: 'education',    food: 2, prod: 0, gold: 4, sci: 0, score: 130 },
  tajMahal:     { key: 'wonder.tajMahal',     icon: '🕌', cost: 360, tech: 'banking',      food: 0, prod: 0, gold: 8, sci: 0, score: 140 },
  eiffelTower:  { key: 'wonder.eiffelTower',  icon: '🗼', cost: 480, tech: 'industrialization', food: 0, prod: 4, gold: 6, sci: 0, score: 160 },
  spaceStation: { key: 'wonder.spaceStation', icon: '🛰️', cost: 650, tech: 'satellites',   food: 0, prod: 0, gold: 0, sci: 15, score: 220 },
};

// ---------- Merveilles naturelles (bonus à la ville qui les possède) ----------

export const NATURAL_WONDERS = {
  everest:       { key: 'natwonder.everest',       icon: '🏔️', food: 0, prod: 0, gold: 0, sci: 6 },
  grandCanyon:   { key: 'natwonder.grandCanyon',   icon: '🏜️', food: 0, prod: 0, gold: 6, sci: 0 },
  victoriaFalls: { key: 'natwonder.victoriaFalls', icon: '💧', food: 6, prod: 0, gold: 0, sci: 0 },
  uluru:         { key: 'natwonder.uluru',         icon: '🪨', food: 0, prod: 6, gold: 0, sci: 0 },
};

// ---------- Aménagements de cases (construits par l'ouvrier) ----------

export const IMPROVEMENTS = {
  farm:    { key: 'imp.farm',    icon: '🌱', turns: 3, food: 2, prod: 0, tech: null,
             valid: (t) => !t.water && t.relief === 'flat' && t.feature === 'none' && ['grassland', 'plains'].includes(t.terrain) },
  mine:    { key: 'imp.mine',    icon: '⛏️', turns: 4, food: 0, prod: 2, tech: 'mining',
             valid: (t) => !t.water && (t.relief === 'hills' || ['iron', 'stone', 'gold'].includes(t.resource)) },
  pasture: { key: 'imp.pasture', icon: '🌿', turns: 3, food: 1, prod: 1, tech: null,
             valid: (t) => ['cattle', 'horses'].includes(t.resource) },
  sawmill: { key: 'imp.sawmill', icon: '🪵', turns: 3, food: 0, prod: 2, tech: 'machinery',
             valid: (t) => t.feature === 'forest' },
};

// ---------- Civilisations réelles ----------

export const CIVS = [
  { id: 'france', trait: { culPct: 10 }, continent: 'europe', key: 'civ.france', leader: 'Napoléon', color: '#3b6fd4',
    cities: ['Paris', 'Orléans', 'Lyon', 'Marseille', 'Bordeaux', 'Rouen', 'Toulouse', 'Lille', 'Nantes', 'Reims'] },
  { id: 'rome', trait: { unitCostPct: -10 }, continent: 'europe', key: 'civ.rome', leader: 'César', color: '#b03a48',
    cities: ['Rome', 'Ostie', 'Antium', 'Cumes', 'Néapolis', 'Ravenne', 'Arretium', 'Mediolanum', 'Capoue', 'Brindisi'] },
  { id: 'egypt', trait: { culPct: 5, goldPct: 5 }, continent: 'africa', key: 'civ.egypt', leader: 'Cléopâtre', color: '#d4b13b',
    cities: ['Thèbes', 'Memphis', 'Héliopolis', 'Éléphantine', 'Alexandrie', 'Pi-Ramsès', 'Gizeh', 'Abydos', 'Bouto', 'Edfou'] },
  { id: 'china', trait: { sciPct: 5, prodPct: 5 }, continent: 'asia', key: 'civ.china', leader: 'Qin Shi Huang', color: '#3f9c63',
    cities: ['Xi\'an', 'Luoyang', 'Nankin', 'Pékin', 'Canton', 'Chengdu', 'Hangzhou', 'Kaifeng', 'Suzhou', 'Wuhan'] },
  { id: 'greece', trait: { sciPct: 10 }, continent: 'europe', key: 'civ.greece', leader: 'Périclès', color: '#5fb8c9',
    cities: ['Athènes', 'Sparte', 'Corinthe', 'Thèbes-G', 'Argos', 'Delphes', 'Rhodes', 'Milet', 'Éphèse', 'Olympie'] },
  { id: 'aztec', trait: { warSupport: 10 }, continent: 'america', key: 'civ.aztec', leader: 'Moctezuma', color: '#8a5fc9',
    cities: ['Tenochtitlan', 'Teotihuacan', 'Tlatelolco', 'Texcoco', 'Tlaxcala', 'Cholula', 'Xochimilco', 'Tlacopan', 'Chalco', 'Culhuacan'] },
  { id: 'persia', trait: { goldPct: 5, culPct: 5 }, continent: 'asia', key: 'civ.persia', leader: 'Cyrus', color: '#c97a3f',
    cities: ['Persépolis', 'Pasargades', 'Suse', 'Ecbatane', 'Bactres', 'Sardes', 'Babylone', 'Ctésiphon', 'Persée', 'Ragha'] },
  { id: 'japan', trait: { warSupport: 5, healBonus: 5 }, continent: 'asia', key: 'civ.japan', leader: 'Hojo Tokimune', color: '#c95f8f',
    cities: ['Kyoto', 'Osaka', 'Edo', 'Nara', 'Kamakura', 'Nagoya', 'Kobe', 'Hiroshima', 'Sendai', 'Fukuoka'] },
  { id: 'england', key: 'civ.england', leader: 'Victoria', color: '#8f2f3f', trait: { goldPct: 10 }, continent: 'europe',
    cities: ['Londres', 'York', 'Manchester', 'Liverpool', 'Bristol', 'Oxford', 'Cambridge', 'Douvres', 'Norwich', 'Leeds'] },
  { id: 'germany', key: 'civ.germany', leader: 'Frédéric II', color: '#5a6472', trait: { prodPct: 10 }, continent: 'europe',
    cities: ['Berlin', 'Hambourg', 'Munich', 'Cologne', 'Francfort', 'Dresde', 'Leipzig', 'Nuremberg', 'Stuttgart', 'Brême'] },
  { id: 'mali', key: 'civ.mali', leader: 'Mansa Moussa', color: '#d4913b', trait: { goldPct: 15, warSupport: -5 }, continent: 'africa',
    cities: ['Niani', 'Tombouctou', 'Gao', 'Djenné', 'Oualata', 'Koumbi Saleh', 'Kangaba', 'Ségou', 'Mopti', 'Kayes'] },
  { id: 'ethiopia', key: 'civ.ethiopia', leader: 'Ménélik II', color: '#3f7a4a', trait: { healBonus: 5, culPct: 5 }, continent: 'africa',
    cities: ['Addis-Abeba', 'Aksoum', 'Gondar', 'Lalibela', 'Harar', 'Adoua', 'Bahir Dar', 'Mekele', 'Dire Dawa', 'Jimma'] },
  { id: 'zulu', key: 'civ.zulu', leader: 'Chaka', color: '#7a4a2f', trait: { warSupport: 10, unitCostPct: -5 }, continent: 'africa',
    cities: ['Ulundi', 'Bulawayo', 'Eshowe', 'Nodwengu', 'Nobamba', 'Mgungundlovu', 'Ondini', 'Kwadukuza', 'Empangeni', 'Nquthu'] },
  { id: 'carthage', key: 'civ.carthage', leader: 'Hannibal', color: '#5f8fc9', trait: { goldPct: 5, unitCostPct: -5 }, continent: 'africa',
    cities: ['Carthage', 'Utique', 'Hadrumète', 'Hippone', 'Leptis', 'Sabratha', 'Thapsus', 'Kerkouane', 'Motyé', 'Gadès'] },
  { id: 'india', key: 'civ.india', leader: 'Gandhi', color: '#c9a53f', trait: { culPct: 10 }, continent: 'asia',
    cities: ['Delhi', 'Bombay', 'Calcutta', 'Madras', 'Bangalore', 'Jaipur', 'Agra', 'Lahore', 'Varanasi', 'Mysore'] },
  { id: 'mongolia', key: 'civ.mongolia', leader: 'Gengis Khan', color: '#8f6f4f', trait: { moveBonus: 1 }, continent: 'asia',
    cities: ['Karakorum', 'Oulan-Bator', 'Sarai', 'Kachgar', 'Almaliq', 'Ninghsia', 'Tabriz', 'Boukhara', 'Samarcande', 'Merv'] },
  { id: 'inca', key: 'civ.inca', leader: 'Pachacutec', color: '#b0743f', trait: { prodPct: 10 }, continent: 'america',
    cities: ['Cuzco', 'Machu Picchu', 'Quito', 'Tumbes', 'Cajamarca', 'Ollantaytambo', 'Pisac', 'Nazca', 'Tiwanaku', 'Chan Chan'] },
  { id: 'maya', key: 'civ.maya', leader: 'Pacal', color: '#4a9c8f', trait: { sciPct: 10 }, continent: 'america',
    cities: ['Tikal', 'Palenque', 'Chichén Itzá', 'Uxmal', 'Copán', 'Calakmul', 'Caracol', 'Yaxchilan', 'Bonampak', 'Coba'] },
  { id: 'usa', key: 'civ.usa', leader: 'Lincoln', color: '#3f5fc9', trait: { goldPct: 5, sciPct: 5 }, continent: 'america',
    cities: ['Washington', 'New York', 'Boston', 'Philadelphie', 'Chicago', 'Atlanta', 'Seattle', 'San Francisco', 'La Nouvelle-Orléans', 'Denver'] },
  { id: 'brazil', key: 'civ.brazil', leader: 'Pedro II', color: '#3fa53f', trait: { culPct: 15 }, continent: 'america',
    cities: ['Rio de Janeiro', 'São Paulo', 'Salvador', 'Brasilia', 'Recife', 'Fortaleza', 'Manaus', 'Belém', 'Curitiba', 'Santos'] },
];

// ---------- Paramètres de partie ----------

export const GAME_DEFAULTS = { maxTurns: 200 };

export const MAP_SIZES = {
  small:  { key: 'size.small',  width: 40, height: 26, players: 4 },
  medium: { key: 'size.medium', width: 56, height: 36, players: 6 },
  large:  { key: 'size.large',  width: 72, height: 46, players: 8 },
  xlarge: { key: 'size.xlarge', width: 88, height: 56, players: 12 },
  huge:   { key: 'size.huge',   width: 104, height: 66, players: 16 },
};



// ---------- Promotions d'armées (à choisir à chaque niveau ★) ----------
export const PROMOTIONS = {
  legion:  { key: 'promo.legion',  icon: '🎖️' },                 // +1 légion max pour cette armée
  march:   { key: 'promo.march',   icon: '👢' },                 // +1 déplacement
  eagle:   { key: 'promo.eagle',   icon: '🦅' },                 // +1 vision
  range:   { key: 'promo.range',   icon: '🏹', needsRanged: true }, // +1 portée
  strike:  { key: 'promo.strike',  icon: '💪' },                 // +15% force
  volley:  { key: 'promo.volley',  icon: '🎯', needsRanged: true }, // +25% force à distance
};

// ---------- Modernisation : chaque lignée mène à l'unité de l'ère suivante ----------
export const UPGRADES = {
  warrior: 'swordsman', swordsman: 'musketman', musketman: 'rifleman',
  rifleman: 'infantry', infantry: 'mechInfantry',
  archer: 'crossbowman', crossbowman: 'musketman',
  horseman: 'knight', knight: 'tank',
  catapult: 'rocketArtillery',
  galley: 'caravel', caravel: 'steamship',
  fighter: 'bomber',
};

// aile de lancement (extension du camp) : 3 portées évolutives
export const LAUNCH_RANGES = [6, 12, 20];
export const LAUNCH_COST = 60; // prestige par niveau
export const LAUNCH_ERAS = [6, 6, 7]; // ère atomique puis information

// barricades : le camp devient une place forte
export const BARRICADE_COST = 30;   // prestige
export const BARRICADE_HP = 100;    // PV supplémentaires

export const MAP_TYPES = ['continents', 'pangaea', 'archipelago'];

// ---------- Points d'attribution d'ère (orientation à la Civ 6) ----------
// À chaque ère : choisir une voie. Les voies sci/eco/cul relèvent le plafond
// du quartier civil correspondant ; mil ajoute une armée ; exp une ville.
export const ERA_PICKS = {
  sci: { key: 'pick.sci', icon: '🎓' },
  eco: { key: 'pick.eco', icon: '🛒' },
  cul: { key: 'pick.cul', icon: '🎭' },
  mil: { key: 'pick.mil', icon: '⚔️' },
  exp: { key: 'pick.exp', icon: '🏙️' },
};

// évolution d'une place (commerciale/culturelle) : coût en prestige par niveau
export const DISTRICT_LEVEL_COST = 30;

// ---------- Économie : entretien et emprunts ----------
export const UPKEEP_PER_LEGION = 0.5;   // or/tour par légion
export const UPKEEP_PER_BUILDING = 0.2; // or/tour par bâtiment
export const LOAN_INTEREST = 1.3;       // on rembourse 130%
export const LOAN_TURNS = 20;           // en 20 tours

// rythme : multiplie production et science (rapide = tout va plus vite)
export const GAME_SPEEDS = {
  fast:     { key: 'speed.fast',     mult: 1.5 },
  normal:   { key: 'speed.normal',   mult: 1 },
  epic:     { key: 'speed.epic',     mult: 0.7 },
  marathon: { key: 'speed.marathon', mult: 0.5 },
};
export const RESOURCE_LEVELS = { sparse: 0.06, normal: 0.11, abundant: 0.18 };
