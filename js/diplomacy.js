import { hexDistance } from './hex.js';
import { DEAL_DOMAINS, GOVERNMENTS, LAWS, UNIT_TYPES } from './data.js';
import { LADDER_MAX, PACT_KINDS, activeWar, addGrievance, addScience, adoptDoctrine, aiPlaceActions, armyStrength, availableGovernments, availableLaws, canAdoptDoctrine, casusBelliAvailable, changeGovernment, cityCount, computeVisibility, decayDiplomacy, declareWar, enactLaw, enterWar, govChangeCost, grievancesOf, hasTech, haveMet, inTruce, isAtWar, isUnstable, jointResearchTargets, ladderCooldown, makePeace, openSummit, pactsOf, pressDemand, processFunds, processPacts, processSummits, relationOf, researchPactCost, setLadder, shiftOpinion, speedMult } from './game.js';

// Diplomatie : opinions, personnalités, traités, alliances, unions,
// ultimatums, complots, audiences (lettres, cours, négociations),
// achat d'armées, termes de paix, et décisions des IA.




// ---------- Évaluations ----------

export function power(game, playerId) {
  let p = 0;
  for (const u of game.units) if (u.owner === playerId) p += armyStrength(u) + (u.legions ? 0 : 10);
  p += cityCount(game, playerId) * 25;
  p += game.players[playerId].era * 15;
  return Math.max(1, p);
}

export const TREATY_THRESHOLDS = { eco: 5, sci: 5, mil: 20, defense: 30 };
export const PERSONALITY_BIAS = {
  aggressive: { eco: -5, sci: -5, mil: 15, defense: 0, alliance: -10, union: -20, warlike: 0.6 },
  commercial: { eco: 20, sci: 5, mil: -5, defense: 5, alliance: 5, union: 0, warlike: 0.15 },
  scholar:    { eco: 5, sci: 20, mil: -5, defense: 5, alliance: 5, union: 5, warlike: 0.1 },
  loyal:      { eco: 5, sci: 5, mil: 5, defense: 15, alliance: 15, union: 15, warlike: 0.15 },
};

export function bias(player, kind) {
  return (PERSONALITY_BIAS[player.personality] || {})[kind] || 0;
}

export function treatiesActive(rel) {
  return Object.values(rel.treaties).filter(Boolean).length;
}

// ---------- Audiences : lettres, cours et négociations ----------

export function courtOf(player) {
  return GOVERNMENTS[player.government].court;
}

export function scheduledAudience(game, withPlayer) {
  return (game.audiences || []).find((a) => a.a === 0 && a.b === withPlayer && !a.done);
}

// Envoyer une lettre pour demander une audience.
// Renvoie { type: 'now' | 'scheduled' | 'refused', turn }.
export function requestAudience(game, from, to) {
  const existing = scheduledAudience(game, to);
  if (existing) return { type: 'scheduled', turn: existing.turn };
  const rel = relationOf(game, from, to);
  const target = game.players[to];
  if (rel.opinion < -60 && !isAtWar(game, from, to)) {
    shiftOpinion(game, from, to, -2);
    return { type: 'refused' };
  }
  // plus l'opinion est bonne, plus vite on vous reçoit
  const eager = rel.opinion > 45 || (target.personality === 'loyal' && rel.opinion > 25);
  if (eager) {
    const audience = { id: game.nextId++, a: from, b: to, turn: game.turn, done: false };
    game.audiences.push(audience);
    return { type: 'now', turn: game.turn };
  }
  let delay = 1 + Math.floor(Math.random() * 3);
  if (rel.opinion < 0) delay += 1;
  if (target.atWar.length) delay += 1; // un dirigeant en guerre a d'autres soucis
  const audience = { id: game.nextId++, a: from, b: to, turn: game.turn + delay, done: false };
  game.audiences.push(audience);
  return { type: 'scheduled', turn: audience.turn };
}

export function audienceDueNow(game, playerId = 0) {
  return (game.audiences || []).find((a) => a.a === playerId && a.turn <= game.turn && !a.done);
}

export function closeAudience(game, audience) {
  audience.done = true;
  game.audiences = game.audiences.filter((a) => !a.done);
}

// ---------- Offres : achat d'armées ----------

export function capitalOf(game, playerId) {
  return game.cities.find((c) => c.owner === playerId && c.capital) ||
    game.cities.find((c) => c.owner === playerId);
}

// L'armée que le vendeur sait lever : ses meilleures légions terrestres.
export function sellerComposition(game, sellerId) {
  const seller = game.players[sellerId];
  const usable = Object.entries(UNIT_TYPES)
    .filter(([id, d]) => !d.civilian && !d.naval && !d.air && !d.oneShot && id !== 'scout')
    .filter(([, d]) => hasTech(seller, d.tech))
    .sort((a, b) => (b[1].strength + b[1].ranged) - (a[1].strength + a[1].ranged));
  if (!usable.length) return null;
  const best = usable[0][0];
  const second = (usable[1] || usable[0])[0];
  return [best, best, second]; // 3 légions par armée vendue
}

// Construit l'offre chiffrée : composition, prix, délai de livraison.
export function buildArmyOffer(game, buyerId, sellerId, armies, priceFactor = 1) {
  const composition = sellerComposition(game, sellerId);
  if (!composition) return null;
  const unitCosts = composition.reduce((s, l) => s + UNIT_TYPES[l].cost, 0);
  const price = Math.round(unitCosts * armies * priceFactor);
  const ca = capitalOf(game, buyerId), cb = capitalOf(game, sellerId);
  const dist = ca && cb ? hexDistance(ca.col, ca.row, cb.col, cb.row) : 10;
  // délai : convoi + distance, réduit par le rythme de partie, l'ère
  // du vendeur (logistique moderne) et la chaleur de la relation
  const seller = game.players[sellerId];
  const rel2 = relationOf(game, buyerId, sellerId);
  let delivery = 1 + Math.ceil(composition.length * armies * 0.35) + Math.ceil(dist / 8);
  delivery = Math.ceil(delivery / speedMult(game));
  delivery -= Math.floor((seller.era || 0) / 3);          // routes, rails, avions
  if (rel2 && rel2.opinion > 40) delivery -= 1;           // partenaire empressé
  delivery = Math.max(1, delivery);
  return {
    type: 'buyArmy', armies, composition, price, delivery,
    dueTurn: game.turn + delivery, priceFactor,
  };
}

// ---------- Termes de paix ----------

// Score de guerre : qui a l'ascendant dans cette guerre ?
export function warLeverage(game, me, them) {
  const war = activeWar(game, me, them);
  if (!war) return { leverage: 0, war: null };
  const myLosses = war.a === me ? war.lossesA : war.lossesB;
  const theirLosses = war.a === me ? war.lossesB : war.lossesA;
  const myCaptures = war.cities.filter((c) => c.to === me).length;
  const theirCaptures = war.cities.filter((c) => c.to === them).length;
  const ratio = power(game, me) / power(game, them);
  const leverage = (theirLosses - myLosses) * 4 + (myCaptures - theirCaptures) * 12 +
    Math.max(-20, Math.min(20, (ratio - 1) * 25));
  return { leverage: Math.round(leverage), war };
}

// Termes proposés automatiquement selon le score de guerre.
export function buildPeaceTerms(game, me, them) {
  const { leverage, war } = warLeverage(game, me, them);
  const theirGold = game.players[them].gold;
  const myGold = game.players[me].gold;
  let gold = 0;
  if (leverage > 8) gold = Math.min(theirGold, Math.round(leverage * 8)); // ils paient
  else if (leverage < -8) gold = -Math.min(myGold, Math.round(-leverage * 8)); // nous payons
  const captures = war ? war.cities.length : 0;
  return { type: 'peace', gold, returnCities: leverage < 0, captures, leverage };
}

export function applyPeace(game, me, them, terms) {
  const inst = Math.max(1, terms.installments || 1);
  const payer = terms.gold > 0 ? them : me;
  const payee = terms.gold > 0 ? me : them;
  const total = Math.abs(terms.gold);
  if (total > 0) {
    if (inst > 1) {
      // réparations étalées : une traite par tour, comme une dette de guerre
      if (!game.reparations) game.reparations = [];
      game.reparations.push({ from: payer, to: payee, remaining: total, perTurn: Math.ceil(total / inst) });
    } else {
      const paid = Math.min(game.players[payer].gold, total);
      game.players[payer].gold -= paid;
      game.players[payee].gold += paid;
    }
  }
  const war = activeWar(game, me, them);
  if (terms.returnCities && war) {
    for (const capture of war.cities) {
      const city = game.cities.find((c) => c.name === capture.name && c.owner === capture.to);
      if (city && game.players[capture.from].alive) {
        city.owner = capture.from;
        for (const t of game.map.tiles) if (t.cityId === city.id) t.owner = capture.from;
        computeVisibility(game, game.players[capture.from]);
      }
    }
  }
  makePeace(game, me, them);
}

// ---------- Évaluation d'une négociation (avec facteurs affichables) ----------

export const DEAL_NEEDS = { eco: 5, sci: 5, mil: 18, defense: 25, alliance: 40, union: 65, buyArmy: 8, ultimatum: 20, peace: 0 };

export function evaluateDeal(game, from, to, deal, repDomain) {
  const target = game.players[to];
  const rel = relationOf(game, from, to);
  const factors = [];
  const add = (key, value) => { if (value !== 0) factors.push({ key, value: Math.round(value) }); };

  add('factor.opinion', rel.opinion * 0.6);
  add('factor.personality', bias(target, deal.type === 'buyArmy' ? 'eco' : deal.type));

  // le bon interlocuteur ouvre des portes
  const wanted = DEAL_DOMAINS[deal.type] || 'diplomatic';
  if (repDomain === wanted) add('factor.repMatch', 10);
  else if (repDomain === 'all') add('factor.repMatch', 5);
  else add('factor.repMismatch', -6);

  add('factor.treaties', treatiesActive(rel) * 4);

  const ratio = power(game, from) / power(game, to);
  if (deal.type === 'alliance' || deal.type === 'defense' || deal.type === 'mil') {
    add('factor.power', Math.max(-12, Math.min(12, (ratio - 1) * 15))); // un allié fort attire
  } else if (deal.type === 'ultimatum') {
    add('factor.power', Math.max(-30, Math.min(30, (ratio - 1) * 30)));
  }

  if (deal.type === 'buyArmy') {
    if (target.gold < 300) add('factor.goldNeed', 12); // vendre renfloue leur trésor
    if (target.atWar.length) add('factor.busyWars', -15); // ils gardent leurs soldats
    if (deal.priceFactor > 1.05) add('factor.goldNeed', 8);
  } else if (target.atWar.length && (deal.type === 'defense' || deal.type === 'alliance')) {
    add('factor.busyWars', 10); // en guerre, on cherche des amis
  }

  if (deal.type === 'peace') {
    const { leverage, war } = warLeverage(game, to, from); // leur point de vue
    const duration = war ? game.turn - war.startTurn : 0;
    add('factor.weariness', duration * 1.5);
    add('factor.warScore', -leverage * 0.8); // s'ils dominent, ils exigent plus
    // des termes généreux envers eux facilitent la paix
    if (deal.gold < 0) add('factor.goldNeed', Math.min(20, -deal.gold / 15));
    if (deal.gold > 0) add('factor.goldNeed', -Math.min(25, deal.gold / 12));
    if (deal.returnCities && deal.captures > 0) add('factor.warScore', 12);
  }

  const score = factors.reduce((s, f) => s + f.value, 0);
  const need = DEAL_NEEDS[deal.type] ?? 10;
  let verdict = 'refuse';
  if (score >= need) verdict = 'accept';
  else if (score >= need - 18) verdict = 'counter';

  // contre-offre : ils réclament de meilleures conditions
  let counter = null;
  if (verdict === 'counter') {
    if (deal.type === 'buyArmy') {
      counter = buildArmyOffer(game, from, to, Math.max(1, deal.armies), deal.priceFactor * 1.35);
      if (counter) { counter.delivery += 2; counter.dueTurn += 2; }
      else verdict = 'refuse';
    } else if (deal.type === 'peace') {
      counter = { ...deal, gold: deal.gold > 0 ? Math.round(deal.gold * 0.4) : Math.round(deal.gold * 1.5), returnCities: deal.captures > 0 ? true : deal.returnCities };
    } else if (deal.type === 'ultimatum') {
      counter = { ...deal, amount: Math.round(deal.amount * 0.5) };
    } else {
      verdict = 'refuse'; // pas de contre-offre pour les traités simples
    }
  }
  return { verdict, counter, factors, score, need };
}

// Applique un accord conclu en audience.
// un traité négocié en audience s'inscrit sur l'échelle correspondante
export const TREATY_LADDER = { eco: ['trade', 2], sci: ['info', 2], mil: ['mil', 1], defense: ['mil', 2] };

export function applyDeal(game, from, to, deal) {
  const rel = relationOf(game, from, to);
  if (['eco', 'sci', 'mil', 'defense'].includes(deal.type)) {
    const [cat, lvl] = TREATY_LADDER[deal.type];
    rel.ladders[cat] = Math.max(rel.ladders[cat], lvl);
    rel.treaties[deal.type] = true;
    shiftOpinion(game, from, to, 8);
    game.notifications.push({ type: 'treatySigned', a: from, b: to, kind: deal.type });
  } else if (deal.type === 'alliance') {
    rel.alliance = true;
    rel.ladders.mil = 3; rel.ladders.trade = Math.max(rel.ladders.trade, 2);
    rel.ladders.info = Math.max(rel.ladders.info, 2);
    rel.treaties.eco = true; rel.treaties.sci = true; rel.treaties.defense = true;
    shiftOpinion(game, from, to, 15);
    game.notifications.push({ type: 'allianceSigned', a: from, b: to });
  } else if (deal.type === 'union') {
    rel.union = true; rel.treaties.mil = true;
    shiftOpinion(game, from, to, 25);
    game.notifications.push({ type: 'unionSigned', a: from, b: to });
  } else if (deal.type === 'buyArmy') {
    const buyer = game.players[from];
    if (buyer.gold < deal.price) return false;
    buyer.gold -= deal.price;
    game.players[to].gold += deal.price;
    game.deliveries.push({
      from: to, to: from, dueTurn: deal.dueTurn,
      armies: Array.from({ length: deal.armies }, () => [...deal.composition]),
    });
    shiftOpinion(game, from, to, 5);
  } else if (deal.type === 'peace') {
    applyPeace(game, from, to, deal);
  } else if (deal.type === 'ultimatum') {
    const paid = Math.min(game.players[to].gold, deal.amount);
    game.players[to].gold -= paid;
    game.players[from].gold += paid;
    shiftOpinion(game, from, to, -10);
  }
  return true;
}

// ---------- Actions rapides (utilisées par les IA entre elles) ----------

export function proposeTreaty(game, from, to, kind) {
  const rel = relationOf(game, from, to);
  if (!rel || isAtWar(game, from, to) || rel.treaties[kind]) return false;
  const target = game.players[to];
  const accepted = target.isHuman
    ? true
    : rel.opinion + bias(target, kind) >= TREATY_THRESHOLDS[kind];
  if (accepted) {
    rel.treaties[kind] = true;
    shiftOpinion(game, from, to, 8);
    game.notifications.push({ type: 'treatySigned', a: from, b: to, kind });
  } else {
    shiftOpinion(game, from, to, -4);
  }
  return accepted;
}

export function proposeAlliance(game, from, to) {
  const rel = relationOf(game, from, to);
  if (!rel || isAtWar(game, from, to) || rel.alliance || rel.union) return false;
  const target = game.players[to];
  const accepted = target.isHuman
    ? true
    : rel.opinion + bias(target, 'alliance') + treatiesActive(rel) * 8 >= 45;
  if (accepted) {
    rel.alliance = true;
    rel.treaties.eco = true; rel.treaties.sci = true; rel.treaties.defense = true;
    shiftOpinion(game, from, to, 15);
    game.notifications.push({ type: 'allianceSigned', a: from, b: to });
  } else {
    shiftOpinion(game, from, to, -5);
  }
  return accepted;
}

export function proposeUnion(game, from, to) {
  const rel = relationOf(game, from, to);
  if (!rel || isAtWar(game, from, to) || rel.union || !rel.alliance) return false;
  const target = game.players[to];
  const accepted = target.isHuman
    ? true
    : rel.opinion + bias(target, 'union') >= 70;
  if (accepted) {
    rel.union = true;
    rel.treaties.mil = true;
    shiftOpinion(game, from, to, 25);
    game.notifications.push({ type: 'unionSigned', a: from, b: to });
  } else {
    shiftOpinion(game, from, to, -5);
  }
  return accepted;
}

export function proposePeace(game, from, to) {
  if (!isAtWar(game, from, to)) return false;
  const target = game.players[to];
  if (target.isHuman) { makePeace(game, from, to); return true; }
  const war = activeWar(game, from, to);
  const duration = war ? game.turn - war.startTurn : 0;
  const myLosses = war ? (war.a === to ? war.lossesA : war.lossesB) : 0;
  const ratio = power(game, from) / power(game, to);
  const weariness = duration * 2 + myLosses * 6 + (ratio > 1.3 ? 25 : 0);
  const accepted = weariness >= 30 || Math.random() < 0.1;
  if (accepted) makePeace(game, from, to);
  return accepted;
}

export function sendUltimatum(game, from, to, amount) {
  const target = game.players[to];
  const rel = relationOf(game, from, to);
  const ratio = power(game, from) / power(game, to);
  shiftOpinion(game, from, to, -15);
  if (target.isHuman) return null; // géré par l'interface (proposition)
  const accepted = ratio > 1.5 && rel.opinion > -60 && target.gold >= amount * 0.5;
  if (accepted) {
    const paid = Math.min(target.gold, amount);
    target.gold -= paid;
    game.players[from].gold += paid;
    shiftOpinion(game, from, to, -10);
  } else if (bias(target, 'warlike') > 0.4 && ratio < 1.2 && !inTruce(game, from, to)) {
    declareWar(game, to, from);
  }
  return accepted;
}

// ---------- Complots ----------

export const PLOTS = {
  sabotage:  { cost: 150 },
  stealTech: { cost: 200 },
  discord:   { cost: 250 },
};

export function doPlot(game, from, to, plotId) {
  const plotter = game.players[from];
  const def = PLOTS[plotId];
  if (!def || plotter.gold < def.cost) return { done: false };
  plotter.gold -= def.cost;
  const success = Math.random() < 0.7;
  const discovered = Math.random() < 0.35;
  if (success) {
    if (plotId === 'sabotage') {
      const capital = game.cities.find((c) => c.owner === to && c.capital) ||
        game.cities.find((c) => c.owner === to);
      if (capital) {
        capital.prodStore = 0;
        for (const t of game.map.tiles) {
          if (t.cityId === capital.id && t.district) t.districtProd = 0;
        }
      }
    } else if (plotId === 'stealTech') {
      addScience(game, plotter, 60 + game.players[to].era * 30);
    } else if (plotId === 'discord') {
      const others = game.players.filter((p) => p.alive && p.id !== from && p.id !== to);
      if (others.length) {
        const other = others[Math.floor(Math.random() * others.length)];
        shiftOpinion(game, to, other.id, -40);
      }
    }
    game.notifications.push({ type: 'plotDone', from, to, plotId, visibleTo: from });
  }
  if (discovered) {
    shiftOpinion(game, from, to, -25);
    addGrievance(game, to, from, 'intervention'); // la victime obtient un grief
    game.notifications.push({ type: 'plotDiscovered', from, to, plotId });
  }
  return { done: true, success, discovered };
}

// ---------- Tour diplomatique (appelé une fois par tour) ----------

export function rndBelow(game, p) { return Math.random() < p; }

// L'opinion dérive vers une affinité naturelle : personnalités compatibles,
// ennemis communs, friction aux frontières, traités en vigueur.
export function naturalAffinity(game, pa, pb) {
  if (isAtWar(game, pa.id, pb.id)) return -70;
  let target = 5;
  for (const p of [pa, pb]) {
    if (p.personality === 'loyal') target += 8;
    else if (p.personality === 'aggressive') target -= 12;
    else target += 5;
  }
  // ennemi commun : rien ne rapproche comme une menace partagée
  if (pa.atWar.some((e) => pb.atWar.includes(e))) target += 25;
  // frontières proches : friction
  if (bordersNear(game, pa.id, pb.id)) target -= 8;
  const rel = relationOf(game, pa.id, pb.id);
  if (rel) target += treatiesActive(rel) * 6 + (rel.alliance ? 15 : 0) + (rel.union ? 30 : 0);
  return Math.max(-100, Math.min(100, target));
}

export function diploTurn(game) {
  const alive = game.players.filter((p) => p.alive);

  // 0. entretien : griefs périmés, soutien à la guerre qui retombe, pactes, fonds
  decayDiplomacy(game);
  processPacts(game);
  processFunds(game);
  processSummits(game);

  // 1. dérive des opinions vers l'affinité naturelle
  for (let i = 0; i < alive.length; i++) {
    for (let j = i + 1; j < alive.length; j++) {
      const a = alive[i], b = alive[j];
      const rel = relationOf(game, a.id, b.id);
      if (!rel) continue;
      const target = naturalAffinity(game, a, b);
      const step = Math.max(-3, Math.min(3, (target - rel.opinion) * 0.15));
      rel.opinion = Math.max(-100, Math.min(100, rel.opinion + step));
    }
  }

  // 2. décisions des IA (griefs, soutien guerre, guerre formelle, politique)
  // une IA ne traite qu'avec les États qu'elle a réellement rencontrés
  for (const ai of alive.filter((p) => !p.isHuman)) {
    const known = alive.filter((p) => p.id === ai.id || haveMet(game, ai.id, p.id));
    aiWarSupport(game, ai, known);
    aiDiplomacy(game, ai, known);
    aiPolitics(game, ai);
    aiPacts(game, ai, known);
  }

  // limite : pas plus de 2 propositions au joueur par tour
  // une chancellerie ne harcèle pas : 8 tours entre deux propositions d'un même
  // empire (les offres de paix passent toujours)
  game.pendingProposals = game.pendingProposals.filter((pr) => {
    if (pr.kind === 'peace' || pr.kind === 'joinSummit') return true; // urgents : ils expirent
    if (game.turn % 2 === 1) return false; // les chancelleries respirent un tour sur deux
    const rel = relationOf(game, 0, pr.from);
    if (!rel) return true;
    if (game.turn < (rel.propCd || 0)) return false;
    rel.propCd = game.turn + 12;
    return true;
  }).slice(0, 1);
}

// L'IA presse ses griefs contre le joueur et monte en soutien de guerre.
export function aiWarSupport(game, ai, alive) {
  for (const other of alive) {
    if (other.id === ai.id || isAtWar(game, ai.id, other.id)) continue;
    const grievs = grievancesOf(game, ai.id, other.id).filter((g) => !g.demanded);
    // rancunière : transforme parfois un grief en demande
    if (grievs.length && bias(ai, 'warlike') > 0.3 && Math.random() < 0.15) {
      if (other.isHuman) game.pendingProposals.push({ from: ai.id, kind: 'demand', grievanceId: grievs[0].id });
      else pressDemand(game, grievs[0]);
    }
  }
}

export function bordersNear(game, a, b) {
  return game.cities.some((ca) => ca.owner === a &&
    game.cities.some((cb) => cb.owner === b && hexDistance(ca.col, ca.row, cb.col, cb.row) <= 9));
}

export function aiDiplomacy(game, ai, alive) {
  const warlike = bias(ai, 'warlike');

  for (const other of alive) {
    if (other.id === ai.id) continue;
    const rel = relationOf(game, ai.id, other.id);
    if (!rel) continue;

    // --- guerre en cours : envisager la paix
    if (isAtWar(game, ai.id, other.id)) {
      const war = activeWar(game, ai.id, other.id);
      const duration = war ? game.turn - war.startTurn : 0;
      const myLosses = war ? (war.a === ai.id ? war.lossesA : war.lossesB) : 0;
      const losing = power(game, other.id) > power(game, ai.id) * 1.3;
      if (duration > 8 && (myLosses > 3 || losing || rndBelow(game, 0.08))) {
        if (other.isHuman) {
          game.pendingProposals.push({ from: ai.id, kind: 'peace' });
        } else {
          proposePeace(game, ai.id, other.id);
        }
      }
      continue;
    }

    // --- déclarer une guerre ?
    const ratio = power(game, ai.id) / power(game, other.id);
    if (!inTruce(game, ai.id, other.id) && !rel.alliance && !rel.union &&
        rel.opinion < -25 && ratio > 1.25 && bordersNear(game, ai.id, other.id) &&
        rndBelow(game, warlike * 0.06)) {
      // choisir un casus belli présentable
      const cb = casusBelliAvailable(game, ai.id, other.id, 'liberation') ? 'liberation'
        : casusBelliAvailable(game, ai.id, other.id, 'punitive') ? 'punitive' : 'conquest';
      declareWar(game, ai.id, other.id, { cb });
      continue;
    }

    // --- ultimatum (les belliqueux puissants)
    if (warlike > 0.4 && ratio > 1.6 && rel.opinion < 0 && rndBelow(game, 0.02)) {
      if (other.isHuman) {
        game.pendingProposals.push({ from: ai.id, kind: 'ultimatum', amount: 100 + game.turn });
      } else {
        sendUltimatum(game, ai.id, other.id, 100 + game.turn);
      }
      continue;
    }

    // --- monter les échelles de traités (un cran à la fois, cooldown respecté)
    if (rel.opinion > 15 && rndBelow(game, 0.06)) {
      const pref = ai.personality === 'commercial' ? ['trade', 'border', 'info', 'mil']
        : ai.personality === 'scholar' ? ['info', 'trade', 'border', 'mil']
        : ai.personality === 'aggressive' ? ['mil', 'trade', 'border', 'info']
        : ['mil', 'border', 'trade', 'info'];
      const cat = pref.find((c) => rel.ladders[c] < LADDER_MAX[c] &&
        ladderCooldown(game, ai.id, other.id, c) === 0);
      if (cat) {
        const level = rel.ladders[cat] + 1;
        if (other.isHuman) {
          game.pendingProposals.push({ from: ai.id, kind: 'ladder', cat, level });
        } else {
          setLadder(game, ai.id, other.id, cat, level);
        }
        continue;
      }
      if (rel.alliance && !rel.union && rel.opinion > 70 && rndBelow(game, 0.3)) {
        if (other.isHuman) game.pendingProposals.push({ from: ai.id, kind: 'union' });
        else proposeUnion(game, ai.id, other.id);
      }
    }

    // --- complots (rares)
    if (ai.gold > 500 && rel.opinion < -20 && rndBelow(game, 0.03)) {
      const plotId = ai.personality === 'scholar' ? 'stealTech'
        : ai.personality === 'aggressive' ? 'sabotage' : 'discord';
      doPlot(game, ai.id, other.id, plotId);
    }
  }
}

// L'IA tisse des pactes multilatéraux avec ses meilleurs amis (rare)
export function aiPacts(game, ai, alive) {
  if (!rndBelow(game, 0.15)) return; // les chancelleries sont entreprenantes
  if (pactsOf(game, ai.id).length >= 3) return;
  const friends = alive.filter((p) => p.id !== ai.id &&
    !isAtWar(game, ai.id, p.id) &&
    (relationOf(game, ai.id, p.id) || {}).opinion > 12);
  if (friends.length < 1) return;

  // choix du type de pacte selon la personnalité et le contexte
  let kind = ai.personality === 'commercial' ? 'ecoZone'
    : ai.personality === 'loyal' ? 'entente'
    : ai.personality === 'scholar' ? 'research' : 'ecoZone';
  const opts = { invitees: friends.slice(0, 3).map((p) => p.id).filter((id) => id !== 0) };

  // un ennemi commun détesté ? on monte une coalition de sanctions
  const foe = alive.find((p) => p.id !== ai.id && !friends.includes(p) &&
    (relationOf(game, ai.id, p.id) || {}).opinion < -35);
  if (foe && friends.length >= 2 && rndBelow(game, 0.4)) {
    kind = 'sanction'; opts.target = foe.id;
  }

  // programme de recherche : viser une techno qu'un ami maîtrise et qu'on peut payer
  if (kind === 'research') {
    const members = [ai.id, ...opts.invitees];
    const targets = jointResearchTargets(game, members)
      .filter((tech) => ai.gold >= researchPactCost(tech) * 2);
    if (!targets.length) return;
    opts.target = targets[Math.floor(Math.random() * targets.length)];
  }
  if (PACT_KINDS[kind].unique && pactsOf(game, ai.id).some((p) => p.kind === kind)) return;

  // le joueur ami est convié au sommet comme les autres (convocation riche)
  if (friends.some((p) => p.id === 0)) opts.invitees.push(0);
  if (opts.invitees.length) openSummit(game, ai.id, kind, opts);
}

// L'IA gouverne : elle modernise son régime avec l'ère et vote des lois.
export function aiPolitics(game, ai) {
  if (isUnstable(game, ai)) return; // on ne réforme pas en pleine tourmente
  // régime : viser le plus récent qui colle à la personnalité
  const wish = ai.personality === 'aggressive' ? ['autocracy', 'communism', 'monarchy']
    : ai.personality === 'commercial' ? ['liberal', 'parliamentary', 'oligarchy']
    : ai.personality === 'scholar' ? ['liberal', 'republic', 'oligarchy']
    : ['parliamentary', 'republic', 'monarchy'];
  const avail = availableGovernments(game, ai);
  const target = wish.find((g) => avail.includes(g) &&
    (GOVERNMENTS[g].era || 0) > (GOVERNMENTS[ai.government].era || 0));
  if (target && (ai.culture || 0) > govChangeCost(target) * 1.5 && rndBelow(game, 0.2)) {
    changeGovernment(game, ai, target);
    return;
  }
  // grands desseins : une IA jure la doctrine qui lui ressemble
  if (rndBelow(game, 0.3)) {
    const wishD = ai.personality === 'aggressive' ? ['martial', 'imperial', 'builders']
      : ai.personality === 'commercial' ? ['mercantile', 'imperial', 'builders']
      : ai.personality === 'scholar' ? ['builders', 'parliament', 'concord']
      : ['concord', 'parliament', 'mercantile'];
    for (const d of wishD) {
      if (canAdoptDoctrine(ai, d)) { adoptDoctrine(game, ai, d); break; }
    }
  }

  // les places de l'IA mûrissent seules ; son prestige finance des événements
  if (rndBelow(game, 0.3)) aiPlaceActions(game, ai);
  // lois : une catégorie au hasard, si la culture déborde
  if (rndBelow(game, 0.25)) {
    const cats = Object.keys(LAWS);
    const cat = cats[Math.floor(Math.random() * cats.length)];
    const opts = availableLaws(ai, cat);
    if (opts.length) {
      const lawId = opts[opts.length - 1]; // la plus récente
      const cost = LAWS[cat][lawId].cost;
      if ((ai.culture || 0) > cost * 1.2) enactLaw(game, ai, cat, lawId, true); // pression si l'assemblée renâcle
    }
  }
}

// ---------- Réponses du joueur aux propositions ----------

export function resolveProposal(game, proposal, accepted) {
  const from = proposal.from;
  const rel = relationOf(game, 0, from);
  if (proposal.kind === 'peace') {
    if (accepted) makePeace(game, 0, from);
    else shiftOpinion(game, 0, from, -5);
  } else if (proposal.kind === 'joinSummit') {
    const su = (game.summits || []).find((x) => x.id === proposal.summitId);
    if (su && accepted && !su.joined.includes(0)) {
      su.joined.push(0);
      for (const m of su.joined) if (m !== 0) shiftOpinion(game, m, 0, 5);
    } else if (su && !accepted) { su.refused.push(0); shiftOpinion(game, 0, from, -3); }
  } else if (proposal.kind === 'joinPact') {
    const pact = (game.pacts || []).find((p) => p.id === proposal.pactId);
    if (accepted && pact && !pact.members.includes(0)) {
      pact.members.push(0);
      if (pact.kind === 'research' && pact.tech) game.players[0].gold = Math.max(0, game.players[0].gold - researchPactCost(pact.tech));
      if (pact.kind === 'sanction' && pact.target != null) shiftOpinion(game, pact.target, 0, -20);
      for (const m of pact.members) if (m !== 0) shiftOpinion(game, m, 0, 6);
    } else if (!accepted) shiftOpinion(game, 0, from, -4);
  } else if (proposal.kind === 'joinWar') {
    if (accepted) {
      enterWar(game, proposal.vs, 0);
      shiftOpinion(game, 0, from, 12); // l'allié apprécie la loyauté
    } else {
      // refus : le pacte se fissure (un cran militaire en moins)
      if (rel && rel.ladders.mil > 0) {
        rel.ladders.mil -= 1;
        rel.treaties.defense = rel.ladders.mil >= 2;
        rel.treaties.mil = rel.ladders.mil >= 1;
        rel.alliance = rel.ladders.mil >= 3;
      }
      shiftOpinion(game, 0, from, -15);
    }
  } else if (proposal.kind === 'ladder') {
    if (accepted) setLadder(game, from, 0, proposal.cat, proposal.level, { force: true });
    else shiftOpinion(game, 0, from, -4);
  } else if (proposal.kind === 'treaty') {
    if (accepted && rel && !rel.treaties[proposal.treaty]) {
      const [lcat, llvl] = TREATY_LADDER[proposal.treaty];
      rel.ladders[lcat] = Math.max(rel.ladders[lcat], llvl);
      rel.treaties[proposal.treaty] = true;
      shiftOpinion(game, 0, from, 8);
      game.notifications.push({ type: 'treatySigned', a: from, b: 0, kind: proposal.treaty });
    } else if (!accepted) shiftOpinion(game, 0, from, -5);
  } else if (proposal.kind === 'alliance') {
    if (accepted && rel) {
      rel.alliance = true;
      rel.treaties.eco = true; rel.treaties.sci = true; rel.treaties.defense = true;
      shiftOpinion(game, 0, from, 15);
      game.notifications.push({ type: 'allianceSigned', a: from, b: 0 });
    } else if (!accepted) shiftOpinion(game, 0, from, -5);
  } else if (proposal.kind === 'union') {
    if (accepted && rel && rel.alliance) {
      rel.union = true; rel.treaties.mil = true;
      shiftOpinion(game, 0, from, 25);
      game.notifications.push({ type: 'unionSigned', a: from, b: 0 });
    } else if (!accepted) shiftOpinion(game, 0, from, -5);
  } else if (proposal.kind === 'ultimatum') {
    const human = game.players[0];
    if (accepted && human.gold >= proposal.amount) {
      human.gold -= proposal.amount;
      game.players[from].gold += proposal.amount;
      shiftOpinion(game, 0, from, 5);
    } else {
      shiftOpinion(game, 0, from, -15);
      const ratio = power(game, from) / power(game, 0);
      if (ratio > 1.2 && !inTruce(game, 0, from)) declareWar(game, from, 0);
    }
  }
}
