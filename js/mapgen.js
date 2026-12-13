import { hexDistance, neighbors } from './hex.js';
import { NATURAL_WONDERS, RESOURCES, RESOURCE_LEVELS, TERRAINS } from './data.js';

// Génération procédurale de la carte : bruit de valeur + masques de forme
// selon le type de carte (continents, pangée, archipel).



// Générateur pseudo-aléatoire déterministe (mulberry32)
export function makeRng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Bruit de valeur : grille aléatoire + interpolation lissée, en octaves.
export function makeNoise(rng, width, height, scale, octaves) {
  const layers = [];
  for (let o = 0; o < octaves; o++) {
    const s = scale / Math.pow(2, o);
    const gw = Math.ceil(width / s) + 2, gh = Math.ceil(height / s) + 2;
    const grid = Array.from({ length: gh }, () => Array.from({ length: gw }, () => rng()));
    layers.push({ grid, s, amp: 1 / Math.pow(2, o) });
  }
  const smooth = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    let v = 0, total = 0;
    for (const { grid, s, amp } of layers) {
      const gx = x / s, gy = y / s;
      const x0 = Math.floor(gx), y0 = Math.floor(gy);
      const tx = smooth(gx - x0), ty = smooth(gy - y0);
      const a = grid[y0][x0], b = grid[y0][x0 + 1], c = grid[y0 + 1][x0], d = grid[y0 + 1][x0 + 1];
      v += amp * ((a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty);
      total += amp;
    }
    return v / total;
  };
}

// Masque de forme : 1 au cœur des masses continentales voulues, 0 au bord.
export function shapeMask(type, x, y, width, height) {
  const nx = x / width, ny = y / height;
  const edge = Math.min(nx, 1 - nx, ny, 1 - ny) * 2; // 0 au bord, 1 au centre
  if (type === 'pangaea') {
    const d = Math.hypot(nx - 0.5, ny - 0.5) * 2;
    return Math.max(0, 1 - d * 1.1) * Math.min(1, edge * 3);
  }
  if (type === 'continents') {
    const d1 = Math.hypot((nx - 0.28) * 1.5, ny - 0.5) * 2;
    const d2 = Math.hypot((nx - 0.72) * 1.5, ny - 0.5) * 2;
    return Math.max(0, 1 - Math.min(d1, d2) * 1.05) * Math.min(1, edge * 3);
  }
  // archipel : pas de forme imposée, juste éviter les bords
  return 0.55 * Math.min(1, edge * 4);
}

export function generateMap({ width, height, type, resourceLevel, seed }) {
  const rng = makeRng(seed);
  const elevNoise = makeNoise(rng, width, height, 9, 4);
  const moistNoise = makeNoise(rng, width, height, 7, 3);
  const reliefNoise = makeNoise(rng, width, height, 4, 3);

  const seaLevel = type === 'archipelago' ? 0.58 : 0.5;
  const tiles = [];

  for (let row = 0; row < height; row++) {
    for (let col = 0; col < width; col++) {
      const elev = elevNoise(col, row) * 0.6 + shapeMask(type, col, row, width, height) * 0.55;
      const land = elev > seaLevel;
      let terrain, relief = 'flat', feature = 'none';
      if (!land) {
        terrain = 'ocean';
      } else {
        // bandes climatiques par latitude, perturbées par le bruit
        const lat = Math.abs(row / (height - 1) - 0.5) * 2; // 0 équateur, 1 pôle
        const moist = moistNoise(col, row);
        if (lat > 0.86) terrain = 'snow';
        else if (lat > 0.68) terrain = 'tundra';
        else if (moist < 0.32 && lat < 0.45) terrain = 'desert';
        else if (moist < 0.52) terrain = 'plains';
        else terrain = 'grassland';

        const rel = reliefNoise(col, row);
        if (rel > 0.76) relief = 'mountain';
        else if (rel > 0.6) relief = 'hills';

        if (relief !== 'mountain' && terrain !== 'desert' && terrain !== 'snow' && moist > 0.55 && rng() < 0.45) {
          feature = 'forest';
        }
      }
      tiles.push({
        col, row, terrain, relief, feature, resource: null,
        elev, river: false, riverDirs: 0,
        improvement: null, naturalWonder: null, wonder: null,
        district: null, districtHp: 0, districtBuild: null,
        districtQueue: [], districtProd: 0,
        road: 0, roadProgress: 0,
        owner: -1, cityId: -1, // ville dont la case fait partie du territoire
      });
    }
  }

  const at = (c, r) => (c >= 0 && c < width && r >= 0 && r < height) ? tiles[r * width + c] : null;

  // Côtes : eau adjacente à la terre
  for (const tile of tiles) {
    if (tile.terrain === 'ocean') {
      const nearLand = neighbors(tile.col, tile.row).some(([c, r]) => {
        const n = at(c, r);
        return n && n.terrain !== 'ocean' && n.terrain !== 'coast';
      });
      if (nearLand) tile.terrain = 'coast';
    }
  }

  // Des lacs : de l'eau douce au cœur des terres. Un monde sans lac n'a que
  // deux états, la mer et le sec ; c'est un monde pauvre.
  carveLakes(width, height, tiles, at, rng);

  // Des fleuves : ils descendent des hauteurs et cherchent la mer. Ils ne
  // suivent pas la grille, ils suivent la pente.
  const rivers = carveRivers(width, height, tiles, at, rng);

  // Ressources naturelles
  const density = RESOURCE_LEVELS[resourceLevel] ?? RESOURCE_LEVELS.normal;
  const resKeys = Object.keys(RESOURCES);
  for (const tile of tiles) {
    if (tile.relief === 'mountain') continue;
    if (rng() > density) continue;
    const valid = resKeys.filter((k) => {
      const res = RESOURCES[k];
      return res.on.includes(tile.terrain) && res.relief.includes(tile.relief);
    });
    if (valid.length) tile.resource = valid[Math.floor(rng() * valid.length)];
  }

  // Merveilles naturelles : 3 sur la carte, éloignées les unes des autres
  const nwIds = Object.keys(NATURAL_WONDERS).sort(() => rng() - 0.5).slice(0, 3);
  const nwTiles = [];
  const landTiles = tiles.filter((t) => !['ocean', 'coast'].includes(t.terrain) && t.relief !== 'mountain');
  for (const id of nwIds) {
    for (let tries = 0; tries < 200; tries++) {
      const t = landTiles[Math.floor(rng() * landTiles.length)];
      if (!t || t.naturalWonder) continue;
      if (nwTiles.some((w) => hexDistance(w.col, w.row, t.col, t.row) < 10)) continue;
      t.naturalWonder = id;
      t.resource = null;
      t.feature = 'none';
      nwTiles.push({ col: t.col, row: t.row, id });
      break;
    }
  }

  const territories = carveTerritories(width, height, tiles, rng);
  return { width, height, tiles, seed, type, naturalWonderTiles: nwTiles, territories, rivers };
}


// Un lac : une cuvette intérieure, deux à cinq cases, loin de la côte. On part
// d'un creux d'altitude et on inonde ses voisins les plus bas.
export function carveLakes(width, height, tiles, at, rng) {
  const inland = tiles.filter((t) => {
    if (TERRAINS[t.terrain].water || t.relief === 'mountain') return false;
    return neighbors(t.col, t.row).every(([c, r]) => {
      const n = at(c, r);
      return n && !TERRAINS[n.terrain].water;
    });
  });
  if (!inland.length) return;
  const count = Math.max(2, Math.round((width * height) / 420));
  const made = [];
  for (let k = 0; k < count; k++) {
    let best = null;
    for (let tries = 0; tries < 60; tries++) {
      const t = inland[Math.floor(rng() * inland.length)];
      if (!t || TERRAINS[t.terrain].water) continue;
      if (made.some((m) => hexDistance(m.col, m.row, t.col, t.row) < 7)) continue;
      if (!best || t.elev < best.elev) best = t;
    }
    if (!best) continue;
    const size = 2 + Math.floor(rng() * 4);
    const pool = [best];
    best.terrain = 'lake';
    while (pool.length < size) {
      let next = null;
      for (const p of pool) {
        for (const [c, r] of neighbors(p.col, p.row)) {
          const n = at(c, r);
          if (!n || TERRAINS[n.terrain].water || n.relief === 'mountain') continue;
          // on refuse de percer vers la mer : un lac qui touche l'océan est un golfe
          const touchesSea = neighbors(n.col, n.row).some(([c2, r2]) => {
            const m = at(c2, r2);
            return m && (m.terrain === 'ocean' || m.terrain === 'coast');
          });
          if (touchesSea) continue;
          if (!next || n.elev < next.elev) next = n;
        }
      }
      if (!next) break;
      next.terrain = 'lake';
      next.relief = 'flat';
      next.feature = 'none';
      pool.push(next);
    }
    for (const p of pool) { p.relief = 'flat'; p.feature = 'none'; }
    made.push(best);
  }
}

// Un fleuve descend : depuis une source en altitude, il rejoint à chaque pas la
// case voisine la plus basse, jusqu'à l'eau. On mémorise son tracé pour le
// dessin, et on marque ses rives pour le jeu.
export function carveRivers(width, height, tiles, at, rng) {
  const sources = tiles
    .filter((t) => !TERRAINS[t.terrain].water && t.elev > 0.62)
    .sort((a, b) => b.elev - a.elev);
  if (!sources.length) return [];
  const target = Math.max(3, Math.round((width * height) / 190));
  const rivers = [];
  const used = new Set();
  let guard = 0;
  while (rivers.length < target && guard++ < target * 40 && sources.length) {
    const src = sources[Math.floor(rng() * Math.min(sources.length, 90))];
    if (!src || used.has(src.row * width + src.col)) continue;
    const path = [];
    let cur = src;
    const seen = new Set();
    let reachedWater = false;
    for (let step = 0; step < 90; step++) {
      const key = cur.row * width + cur.col;
      if (seen.has(key)) break;
      seen.add(key);
      path.push(cur);
      if (TERRAINS[cur.terrain].water) { reachedWater = true; break; }
      let next = null;
      for (const [c, r] of neighbors(cur.col, cur.row)) {
        const n = at(c, r);
        if (!n || seen.has(n.row * width + n.col)) continue;
        const h = TERRAINS[n.terrain].water ? -1 : n.elev + (n.relief === 'mountain' ? 0.12 : 0);
        if (!next || h < next.h) next = { n, h };
      }
      if (!next) break;
      cur = next.n;
    }
    if (!reachedWater || path.length < 5) continue;
    if (path.some((t) => used.has(t.row * width + t.col) && !TERRAINS[t.terrain].water)) continue;
    for (const t of path) {
      used.add(t.row * width + t.col);
      if (!TERRAINS[t.terrain].water) {
        t.river = true;
        // les deux rives : un fleuve arrose ce qu'il longe
        for (const [c, r] of neighbors(t.col, t.row)) {
          const n = at(c, r);
          if (n && !TERRAINS[n.terrain].water && rng() < 0.42) n.river = true;
        }
      }
    }
    rivers.push(path.map((t) => [t.col, t.row]));
  }
  return rivers;
}

// Positions de départ : cases de terre valables, aussi éloignées que possible
// les unes des autres, avec un minimum de terre autour.
export function findStartPositions(map, count, rng) {
  const { width, height, tiles } = map;
  const candidates = tiles.filter((t) => {
    if (t.terrain === 'ocean' || t.terrain === 'coast' || t.terrain === 'snow') return false;
    if (t.relief === 'mountain' || t.naturalWonder) return false;
    let landAround = 0;
    for (const [c, r] of neighbors(t.col, t.row)) {
      const n = (c >= 0 && c < width && r >= 0 && r < height) ? tiles[r * width + c] : null;
      if (n && n.terrain !== 'ocean' && n.terrain !== 'coast' && n.relief !== 'mountain') landAround++;
    }
    return landAround >= 4;
  });
  if (!candidates.length) return [];

  // On ne cherche plus le point le PLUS LOIN : des empires jetés aux quatre coins
  // de la carte ne se rencontrent qu'au tiers de la partie, et toute la
  // diplomatie arrive trop tard. On vise une BANDE de distance : assez loin pour
  // avoir de la place, assez près pour que les voisins existent vite.
  const span = Math.max(width, height);
  const target = Math.max(7, Math.round(span * 0.28));
  const floor = Math.max(5, Math.round(span * 0.17));
  const picks = [candidates[Math.floor(rng() * candidates.length)]];
  while (picks.length < count) {
    let best = null, bestScore = -Infinity;
    for (let i = 0; i < 400; i++) {
      const c = candidates[Math.floor(rng() * candidates.length)];
      const d = Math.min(...picks.map((p) => hexDistance(p.col, p.row, c.col, c.row)));
      if (d < floor) continue;                      // jamais collés
      const score = -Math.abs(d - target);          // le plus proche de la cible
      if (score > bestScore) { bestScore = score; best = c; }
    }
    if (!best) {                                     // bande introuvable : on reprend au plus loin
      for (let i = 0; i < 200; i++) {
        const c = candidates[Math.floor(rng() * candidates.length)];
        const d = Math.min(...picks.map((p) => hexDistance(p.col, p.row, c.col, c.row)));
        if (d > bestScore) { bestScore = d; best = c; }
      }
    }
    picks.push(best);
  }
  return picks.map((t) => [t.col, t.row]);
}


// ---------- Territoires : la carte se lit en provinces, pas en cases ----------
// Le monde est découpé une fois pour toutes en régions cohérentes. Une cité
// tient un territoire ; elle peut s'en rattacher d'autres, qui deviennent ses
// provinces. C'est le territoire qui change de main, jamais la case isolée.
export function carveTerritories(width, height, tiles, rng) {
  const at = (c, r) => (c < 0 || r < 0 || c >= width || r >= height) ? null : tiles[r * width + c];
  const land = [];
  for (const t of tiles) {
    t.territoryId = -1;
    if (!TERRAINS[t.terrain].water) land.push(t);
  }
  if (!land.length) return [];
  // des graines espacées : une par tranche d'environ dix cases de terre
  const wanted = Math.max(4, Math.round(land.length / 10));
  const seeds = [];
  for (let i = 0; i < wanted * 40 && seeds.length < wanted; i++) {
    const cand = land[Math.floor(rng() * land.length)];
    if (cand.territoryId !== -1) continue;
    const tooClose = seeds.some((sd) => hexDistance(sd.col, sd.row, cand.col, cand.row) < 2);
    if (tooClose) continue;
    cand.territoryId = seeds.length;
    seeds.push(cand);
  }
  // croissance simultanée : chaque case revient à la graine qui l'atteint la première
  const territories = seeds.map((sd, id) => ({
    id, tiles: [sd.row * width + sd.col], owner: -1, cityId: -1,
    col: sd.col, row: sd.row,
  }));
  let frontier = seeds.map((sd) => [sd.col, sd.row, sd.territoryId]);
  while (frontier.length) {
    const next = [];
    for (const [c, r, id] of frontier) {
      for (const [nc, nr] of neighbors(c, r)) {
        const n = at(nc, nr);
        if (!n || n.territoryId !== -1 || TERRAINS[n.terrain].water) continue;
        n.territoryId = id;
        territories[id].tiles.push(nr * width + nc);
        next.push([nc, nr, id]);
      }
    }
    frontier = next;
  }
  return territories;
}
