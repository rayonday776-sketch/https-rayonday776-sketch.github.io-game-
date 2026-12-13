import { hexCorners, hexDistance, hexToPixel, neighbors, pixelToHex, tilesInRange } from './hex.js';
import { CIVS, DISTRICTS, DISTRICT_MAX_HP, IMPROVEMENTS, NATURAL_WONDERS, RESOURCES, TERRAINS, UNIT_TYPES, WONDERS } from './data.js';
import { CITY_MAX_HP, MAX_HP, airRange, cityAt, cityCivil, civOf, diploStatus, haveMet, isArmy, isExplored, isVisible, promoPointsLeft, tileAt, tradeFlow, tradePartnersOf, tradeRoutesOf, unitAt, xpLevel } from './game.js';

// Rendu Canvas : style minimaliste et lisible (inspiration Unciv, en plus doux).
// Caméra : déplacement à la souris (glisser) + zoom à la molette.





export const HEX_SIZE = 34;

export function createCamera(canvas) {
  return { x: 0, y: 0, zoom: 1, canvas };
}

export function centerCameraOn(camera, col, row) {
  const [x, y] = hexToPixel(col, row, HEX_SIZE);
  camera.x = x - camera.canvas.width / 2 / camera.zoom;
  camera.y = y - camera.canvas.height / 2 / camera.zoom;
}

export function screenToHex(camera, sx, sy) {
  const wx = sx / camera.zoom + camera.x;
  const wy = sy / camera.zoom + camera.y;
  return pixelToHex(wx, wy, HEX_SIZE);
}

// ---------- Mini-carte : territoires, villes, unités, cadre de vue ----------
export function drawMinimap(game, camera, mmCanvas, view) {
  const ctx = mmCanvas.getContext('2d');
  const { width, height } = game.map;
  const W = mmCanvas.width, H = mmCanvas.height;
  const sx = W / width, sy = H / height;
  const player = game.players[0];
  ctx.fillStyle = '#0d141c';
  ctx.fillRect(0, 0, W, H);
  // terrain exploré + propriétaires
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      if (!isExplored(game, player, c, r)) continue;
      const tile = game.map.tiles[r * width + c];
      let col;
      if (tile.owner !== -1) {
        col = civOf(game.players[tile.owner]).color;
      } else if (TERRAINS[tile.terrain].water) {
        col = '#2a4258';
      } else {
        col = tile.relief === 'mountain' ? '#5a5348' : '#39472e';
      }
      ctx.fillStyle = col;
      const px = (c + (r & 1) * 0.5) * sx;
      ctx.fillRect(px, r * sy, Math.max(1, sx + 0.5), Math.max(1, sy + 0.5));
    }
  }
  // villes (carrés) et unités (points)
  for (const city of game.cities) {
    if (!isExplored(game, player, city.col, city.row)) continue;
    const px = (city.col + (city.row & 1) * 0.5) * sx, py = city.row * sy;
    ctx.fillStyle = '#fff';
    ctx.fillRect(px - 1.5, py - 1.5, 3.5, 3.5);
  }
  for (const u of game.units) {
    if (u.owner !== 0 && !isVisible(game, player, u.col, u.row)) continue;
    const px = (u.col + (u.row & 1) * 0.5) * sx, py = u.row * sy;
    ctx.fillStyle = civOf(game.players[u.owner]).color;
    ctx.beginPath(); ctx.arc(px, py, 1.4, 0, Math.PI * 2); ctx.fill();
  }
  // cadre de la vue courante
  const [c0, r0] = pixelToHex(camera.x, camera.y, HEX_SIZE);
  const [c1, r1] = pixelToHex(camera.x + camera.canvas.width / camera.zoom, camera.y + camera.canvas.height / camera.zoom, HEX_SIZE);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 1;
  ctx.strokeRect(c0 * sx, r0 * sy, (c1 - c0) * sx, (r1 - r0) * sy);
}

// clic mini-carte → centre la caméra
export function minimapToHex(game, mmCanvas, mx, my) {
  const { width, height } = game.map;
  const c = Math.floor(mx / mmCanvas.width * width);
  const r = Math.floor(my / mmCanvas.height * height);
  return [Math.max(0, Math.min(width - 1, c)), Math.max(0, Math.min(height - 1, r))];
}

// densité : vert (faible) → orange → rouge (forte)
export function densityHeat(t) {
  if (t < 0.5) { const u = t / 0.5; return [Math.round(90 + 165 * u), 185, 70]; } // vert → orange
  const u = (t - 0.5) / 0.5;
  return [255, Math.round(185 - 150 * u), Math.round(70 - 40 * u)]; // orange → rouge
}

// ---------- Almanach : carte de densité de population (notre territoire seul) ----------
export function drawPopDensity(game, canvas) {
  const ctx = canvas.getContext('2d');
  const { width, height } = game.map;
  const W = canvas.width, H = canvas.height;
  const player = game.players[0];
  ctx.fillStyle = '#0b1017';
  ctx.fillRect(0, 0, W, H);
  // cadre : uniquement notre territoire (cases possédées + villes), avec une marge
  const owned = [];
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      if (game.map.tiles[r * width + c].owner === 0) owned.push([c, r]);
    }
  }
  const mine = game.cities.filter((c) => c.owner === 0);
  for (const c of mine) owned.push([c.col, c.row]);
  if (!owned.length) return;
  let minC = width, maxC = 0, minR = height, maxR = 0;
  for (const [c, r] of owned) { minC = Math.min(minC, c); maxC = Math.max(maxC, c); minR = Math.min(minR, r); maxR = Math.max(maxR, r); }
  const pad = 1;
  minC = Math.max(0, minC - pad); maxC = Math.min(width - 1, maxC + pad);
  minR = Math.max(0, minR - pad); maxR = Math.min(height - 1, maxR + pad);
  const bw = maxC - minC + 1, bh = maxR - minR + 1;
  const sx = W / bw, sy = H / bh;
  const px = (c, r) => (c - minC + (r & 1) * 0.5) * sx;
  // fond du territoire
  for (let r = minR; r <= maxR; r++) {
    for (let c = minC; c <= maxC; c++) {
      const tile = game.map.tiles[r * width + c];
      let col = null;
      if (tile.owner === 0) col = shade(civOf(player).color, 0.30);
      else if (isExplored(game, player, c, r)) col = TERRAINS[tile.terrain].water ? '#0f1a24' : '#141c16';
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(px(c, r), (r - minR) * sy, Math.max(1, sx + 0.6), Math.max(1, sy + 0.6));
    }
  }
  // densité en pixels plats : chaque case du territoire prend la teinte de la
  // ville qui pèse le plus sur elle (vert → orange → rouge), sans halo
  const maxPop = Math.max(3, ...mine.map((c) => c.pop));
  for (let r = minR; r <= maxR; r++) {
    for (let c = minC; c <= maxC; c++) {
      const tile = game.map.tiles[r * width + c];
      if (tile.owner !== 0) continue;
      let w = 0;
      for (const city of mine) {
        const d = hexDistance(c, r, city.col, city.row);
        const reach = 2 + city.pop / 3; // une grande ville pèse plus loin
        if (d <= reach) w = Math.max(w, city.pop * (1 - d / (reach + 1)));
      }
      if (w <= 0) continue;
      const [cr, cg, cb] = densityHeat(Math.min(1, w / maxPop));
      ctx.fillStyle = `rgba(${cr},${cg},${cb},0.8)`;
      ctx.fillRect(px(c, r), (r - minR) * sy, Math.max(1, sx + 0.6), Math.max(1, sy + 0.6));
    }
  }
  // pastille + population au centre de chaque ville
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const city of mine) {
    const x = px(city.col, city.row) + sx / 2, y = (city.row - minR) * sy + sy / 2;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillText(String(city.pop), x, y);
  }
}

// ---------- Almanach : carte des échanges commerciaux ----------
// ---------- Carte du commerce : zoomable, survolable ----------
// Le vrai réseau, pas un schéma : chaque route suit son tracé routier réel.
// Molette pour zoomer, glisser pour déplacer, survol pour lire un point-clé.
export const tradeView = { zoom: 1, ox: 0, oy: 0, hover: null };

export function tradeProject(game, canvas) {
  const { width, height } = game.map;
  const sx = (canvas.width / width) * tradeView.zoom;
  const sy = (canvas.height / height) * tradeView.zoom;
  return {
    sx, sy,
    pt: (col, row) => [(col + (row & 1) * 0.5) * sx + tradeView.ox, row * sy + tradeView.oy],
  };
}

// Sous le curseur : une ville, une route, ou rien.
export function tradeMapHit(game, canvas, mx, my) {
  const { pt } = tradeProject(game, canvas);
  let best = null, bestD = 11;
  for (const city of game.cities) {
    if (city.owner !== 0 && !haveMet(game, 0, city.owner)) continue;
    if (!isExplored(game, game.players[0], city.col, city.row)) continue;
    const [x, y] = pt(city.col, city.row);
    const d = Math.hypot(x - mx, y - my);
    if (d < bestD) { bestD = d; best = { kind: 'city', city }; }
  }
  if (best) return best;
  for (const route of tradeRoutesOf(game, 0)) {
    for (const [c, r] of route.path) {
      const [x, y] = pt(c, r);
      const d = Math.hypot(x - mx, y - my);
      if (d < 7) return { kind: 'route', route };
    }
  }
  return null;
}

export function drawTradeMap(game, canvas) {
  const ctx = canvas.getContext('2d');
  const { width, height } = game.map;
  const W = canvas.width, H = canvas.height;
  const { sx, sy, pt } = tradeProject(game, canvas);
  const player = game.players[0];
  const global = player.researched.includes('satellites');
  const seen = (c, r) => global || isExplored(game, player, c, r);
  ctx.fillStyle = '#0d141c';
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();

  // fond : territoires en pixels plats
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      if (!seen(c, r)) continue;
      const tile = game.map.tiles[r * width + c];
      let col;
      if (tile.owner !== -1) col = shade(civOf(game.players[tile.owner]).color, 0.5);
      else if (TERRAINS[tile.terrain].water) col = '#1e3346';
      else col = tile.relief === 'mountain' ? '#39362f' : '#26311d';
      ctx.fillStyle = col;
      const [px, py] = pt(c, r);
      ctx.fillRect(px, py, Math.max(1, sx + 0.5), Math.max(1, sy + 0.5));
    }
  }

  const hovRoute = tradeView.hover && tradeView.hover.kind === 'route' ? tradeView.hover.route : null;
  // routes intérieures : le tracé réel, épaisseur selon ce qu'elles portent
  for (const route of tradeRoutesOf(game, 0)) {
    const hot = route === hovRoute;
    ctx.strokeStyle = !route.active ? 'rgba(224,110,100,0.95)'
      : route.rail ? 'rgba(255,215,94,0.9)' : 'rgba(120,200,160,0.75)';
    ctx.lineWidth = (hot ? 2.5 : 1) * Math.max(1.2, Math.min(5, route.value / 3));
    ctx.setLineDash(route.active ? [] : [4, 3]);
    ctx.beginPath();
    route.path.forEach(([c, r], i) => {
      const [x, y] = pt(c, r);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // routes extérieures : vers les capitales partenaires, épaisseur ∝ volume
  const myCities = game.cities.filter((c) => c.owner === 0);
  const myCap = myCities.find((c) => c.capital) || myCities[0];
  if (myCap) {
    const [cx, cy] = pt(myCap.col, myCap.row);
    for (const pid of tradePartnersOf(game, 0)) {
      const pCap = game.cities.find((c) => c.owner === pid && c.capital) ||
        game.cities.find((c) => c.owner === pid);
      if (!pCap || !seen(pCap.col, pCap.row)) continue;
      const f = tradeFlow(game, 0, pid);
      const [x, y] = pt(pCap.col, pCap.row);
      ctx.strokeStyle = f.balance >= 0 ? 'rgba(240,205,120,0.85)' : 'rgba(230,150,120,0.85)';
      ctx.lineWidth = Math.max(1.2, Math.min(6, (f.exportVal + f.importVal) / 40));
      ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x, y); ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  // pastilles : nos cités (places marchandes marquées) + capitales partenaires
  const hovCity = tradeView.hover && tradeView.hover.kind === 'city' ? tradeView.hover.city : null;
  const marker = (city, own) => {
    if (!seen(city.col, city.row)) return;
    const [x, y] = pt(city.col, city.row);
    const civ = cityCivil(game, city);
    const rad = (own ? 3 : 2.6) * (city === hovCity ? 1.7 : 1);
    ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fillStyle = own ? '#fff' : shade(civOf(game.players[city.owner]).color, 1);
    ctx.fill();
    if (own && civ.trade >= 1) {
      ctx.strokeStyle = civ.trade >= 3 ? '#ffd75e' : '#7fd0ff';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(x, y, rad + 2, 0, Math.PI * 2); ctx.stroke();
    }
    // au zoom, les villes se nomment
    if (tradeView.zoom >= 1.8 || city === hovCity) {
      ctx.fillStyle = 'rgba(240,228,200,0.95)';
      ctx.font = '10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(city.name, x, y - rad - 4);
    }
  };
  for (const city of myCities) marker(city, true);
  for (const pid of tradePartnersOf(game, 0)) {
    const pCap = game.cities.find((c) => c.owner === pid && c.capital) ||
      game.cities.find((c) => c.owner === pid);
    if (pCap) marker(pCap, false);
  }
  ctx.restore();
}

// Un grain propre à chaque case, stable d'une image à l'autre : sans lui, mille
// prairies rigoureusement identiques donnent une carte en papier peint.
export function tileNoise(col, row) {
  let h = (col * 374761393 + row * 668265263) | 0;
  h = (h ^ (h >> 13)) * 1274126177;
  return (((h ^ (h >> 16)) >>> 0) % 1000) / 1000;
}

// Teinte une couleur vers le clair ou le sombre d'une fraction donnée.
export function vary(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const f = 1 + amount;
  const cl = (v) => Math.max(0, Math.min(255, Math.round(v * f)));
  return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255]
    .map((v) => cl(v).toString(16).padStart(2, '0')).join('');
}

export function shade(hex, factor) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.round(((n >> 16) & 255) * factor));
  const g = Math.min(255, Math.round(((n >> 8) & 255) * factor));
  const b = Math.min(255, Math.round((n & 255) * factor));
  return `rgb(${r},${g},${b})`;
}

export function render(game, camera, ctx, view) {
  const { canvas } = camera;
  const player = game.players[0];
  ctx.fillStyle = '#1a2430';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.scale(camera.zoom, camera.zoom);
  ctx.translate(-camera.x, -camera.y);

  const [minC, minR] = pixelToHex(camera.x - HEX_SIZE * 2, camera.y - HEX_SIZE * 2, HEX_SIZE);
  const [maxC, maxR] = pixelToHex(camera.x + canvas.width / camera.zoom + HEX_SIZE * 2, camera.y + canvas.height / camera.zoom + HEX_SIZE * 2, HEX_SIZE);

  const drawList = [];
  for (let r = Math.max(0, minR); r <= Math.min(game.map.height - 1, maxR); r++) {
    for (let c = Math.max(0, minC - 1); c <= Math.min(game.map.width - 1, maxC); c++) {
      drawList.push([c, r]);
    }
  }

  // 1. terrain — et d'abord le monde que l'on ignore, qui a droit à une matière
  const fogList = [];
  for (const [c, r] of drawList) {
    if (!isExplored(game, player, c, r)) { drawUnknown(ctx, game, c, r); continue; }
    const vis = isVisible(game, player, c, r);
    drawTile(ctx, game, c, r, vis);
    if (!vis) fogList.push([c, r]);
  }
  // 1 bis. la côte : une frange d'écume là où la terre rencontre la mer
  drawCoastlines(ctx, game, player, drawList);

  // 1 bis. routes (sous les frontières et unités)
  drawRoads(ctx, game, player, drawList);

  // 2. frontières : empire au trait plein, provinces au pointillé intérieur
  drawBorders(ctx, game, player, drawList);
  drawProvinceLines(ctx, game, player, drawList);

  // 2 bis. le voile du souvenir sur ce que l'on ne surveille plus
  for (const [c, r] of fogList) drawFogVeil(ctx, c, r);

  // 3. chemin de l'unité sélectionnée
  if (view.selectedUnit && view.selectedUnit.path) drawPath(ctx, view.selectedUnit);

  // 4. villes : détail complet si visible ; simple emplacement connu si seulement
  // exploré (traité/mémoire) — on sait où c'est, pas ce qui s'y passe.
  for (const [c, r] of drawList) {
    const city = cityAt(game, c, r);
    if (!city) continue;
    if (isVisible(game, player, c, r)) drawCity(ctx, game, city);
    else if (isExplored(game, player, c, r)) drawKnownCity(ctx, game, city);
  }
  // unités : seulement en visibilité directe (jamais dans le brouillard)
  for (const [c, r] of drawList) {
    if (!isVisible(game, player, c, r)) continue;
    const unit = unitAt(game, c, r);
    if (unit) drawUnit(ctx, game, unit, unit === view.selectedUnit);
  }

  // bannières de villes au-dessus de tout, pour rester lisibles
  for (const [c, r] of drawList) {
    if (!isVisible(game, player, c, r)) continue;
    const city = cityAt(game, c, r);
    if (city) drawCityBanner(ctx, game, city);
  }

  // 5. surbrillance de la case sélectionnée
  if (view.selectedUnit) {
    const [x, y] = hexToPixel(view.selectedUnit.col, view.selectedUnit.row, HEX_SIZE);
    strokeHex(ctx, x, y, HEX_SIZE - 1, '#ffffff', 2.5);
  }

  // escadrille sélectionnée : son rayon de mission en bleu
  if (view.selectedUnit && UNIT_TYPES[view.selectedUnit.type].air) {
    const u = view.selectedUnit;
    const rng = airRange(u);
    for (const [c, r] of tilesInRange(u.col, u.row, rng, game.map.width, game.map.height)) {
      if (!isExplored(game, player, c, r)) continue;
      const [x2, y2] = hexToPixel(c, r, HEX_SIZE);
      pathHex(ctx, x2, y2, HEX_SIZE - 3);
      ctx.strokeStyle = 'rgba(95,184,201,0.28)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }

  // zone de bataille prévisualisée (survol d'une armée ennemie) : orange
  if (view.previewZone) {
    for (const [pc, pr] of view.previewZone) {
      const [px, py] = hexToPixel(pc, pr, HEX_SIZE);
      pathHex(ctx, px, py, HEX_SIZE - 2);
      ctx.fillStyle = 'rgba(217,120,59,0.14)';
      ctx.fill();
      ctx.setLineDash([4, 3]);
      strokeHex(ctx, px, py, HEX_SIZE - 2, 'rgba(217,120,59,0.7)', 1.5);
      ctx.setLineDash([]);
    }
  }

  // case pointée depuis un panneau (ex. exploitation) : anneau doré pulsant
  if (view.hintTile) {
    const [hc, hr] = view.hintTile;
    const [hx, hy] = hexToPixel(hc, hr, HEX_SIZE);
    const pulse = 0.6 + 0.4 * Math.sin(Date.now() / 180);
    ctx.globalAlpha = pulse;
    strokeHex(ctx, hx, hy, HEX_SIZE - 1, '#f0d886', 3.5);
    ctx.globalAlpha = 1;
  }

  // 6. mode placement : cases valides en surbrillance
  if (view.placingTiles) {
    for (const [c, r] of view.placingTiles) {
      const [x, y] = hexToPixel(c, r, HEX_SIZE);
      pathHex(ctx, x, y, HEX_SIZE - 2);
      ctx.fillStyle = 'rgba(217,177,59,0.25)';
      ctx.fill();
      strokeHex(ctx, x, y, HEX_SIZE - 2, '#d9b13b', 2);
    }
  }

  // 7. dégâts flottants : les chiffres montent et s'estompent (1,2 s)
  if (game.fx && game.fx.length) {
    const now = Date.now();
    game.fx = game.fx.filter((f) => now - f.born < 1200);
    for (const f of game.fx) {
      if (!isVisible(game, player, f.col, f.row)) continue;
      const age = (now - f.born) / 1200;
      const [x, y] = hexToPixel(f.col, f.row, HEX_SIZE);
      ctx.globalAlpha = 1 - age;
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.strokeStyle = 'rgba(0,0,0,0.7)';
      ctx.lineWidth = 3;
      ctx.strokeText(f.text, x, y - 14 - age * 14);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, x, y - 14 - age * 14);
      ctx.globalAlpha = 1;
    }
  }

  ctx.restore();
}

export function pathHex(ctx, x, y, size) {
  const pts = hexCorners(x, y, size);
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < 6; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
}

export function strokeHex(ctx, x, y, size, color, width) {
  pathHex(ctx, x, y, size);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

// Le monde que l'on n'a pas encore vu. Il ne doit pas être un trou noir : c'est
// une carte d'amirauté dont les marges attendent d'être remplies. On la dessine
// sombre et granuleuse, avec une trame de hachures, pour qu'un empire se
// détache sur un monde — et non sur du vide.
export function drawUnknown(ctx, game, col, row) {
  const [x, y] = hexToPixel(col, row, HEX_SIZE);
  const n = tileNoise(col, row);
  pathHex(ctx, x, y, HEX_SIZE + 0.5);
  ctx.fillStyle = vary('#1b232e', (n - 0.5) * 0.3);
  ctx.fill();
  // quelques hachures éparses : la main du cartographe sur une marge vierge
  if (n > 0.76) {
    ctx.save();
    pathHex(ctx, x, y, HEX_SIZE - 2);
    ctx.clip();
    ctx.strokeStyle = 'rgba(120,140,165,0.10)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = -2; i <= 2; i++) {
      ctx.moveTo(x - HEX_SIZE + i * 11, y + HEX_SIZE);
      ctx.lineTo(x + i * 11, y - HEX_SIZE);
    }
    ctx.stroke();
    ctx.restore();
  }
  strokeHex(ctx, x, y, HEX_SIZE + 0.5, 'rgba(0,0,0,0.22)', 1);
}

// Une terre déjà parcourue mais que nul ne surveille : on s'en souvient, on ne
// la voit pas. Un voile froid la sépare de ce que l'on observe vraiment.
export function drawFogVeil(ctx, col, row) {
  const [x, y] = hexToPixel(col, row, HEX_SIZE);
  pathHex(ctx, x, y, HEX_SIZE + 0.5);
  ctx.fillStyle = 'rgba(22, 32, 46, 0.34)';
  ctx.fill();
}

export function drawTile(ctx, game, col, row, visible) {
  const tile = tileAt(game, col, row);
  const [x, y] = hexToPixel(col, row, HEX_SIZE);
  // le grain : ±7 % de clarté selon la case, pour que le terrain respire
  const grain = (tileNoise(col, row) - 0.5) * 0.14;
  const base = vary(TERRAINS[tile.terrain].color, grain);
  const color = visible ? base : shade(base, 0.55);

  pathHex(ctx, x, y, HEX_SIZE + 0.5);
  ctx.fillStyle = color;
  ctx.fill();
  strokeHex(ctx, x, y, HEX_SIZE + 0.5, 'rgba(0,0,0,0.13)', 1);

  // l'eau bouge : deux bandes claires décalées selon la case
  if (TERRAINS[tile.terrain].water) {
    ctx.save();
    pathHex(ctx, x, y, HEX_SIZE + 0.5);
    ctx.clip();
    ctx.globalAlpha = visible ? 0.16 : 0.08;
    ctx.fillStyle = '#cfe6f2';
    const o = tileNoise(col + 7, row) * 20 - 10;
    ctx.fillRect(x - HEX_SIZE, y - 9 + o * 0.3, HEX_SIZE * 2, 2);
    ctx.fillRect(x - HEX_SIZE, y + 7 + o * 0.2, HEX_SIZE * 2, 1.5);
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  const dim = visible ? 1 : 0.55;

  if (tile.relief === 'hills') {
    ctx.fillStyle = shade(base, 0.8 * dim + (1 - dim) * 0.5);
    for (const [dx, w] of [[-10, 9], [4, 11]]) {
      ctx.beginPath();
      ctx.ellipse(x + dx, y + 6, w, 6, 0, Math.PI, 0);
      ctx.fill();
    }
  } else if (tile.relief === 'mountain') {
    ctx.fillStyle = visible ? '#7d7468' : shade('#7d7468', 0.55);
    ctx.beginPath();
    ctx.moveTo(x - 16, y + 12); ctx.lineTo(x - 2, y - 14); ctx.lineTo(x + 10, y + 12);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x, y + 12); ctx.lineTo(x + 10, y - 6); ctx.lineTo(x + 18, y + 12);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = visible ? '#e8e6e0' : shade('#e8e6e0', 0.55);
    ctx.beginPath();
    ctx.moveTo(x - 7, y - 4.5); ctx.lineTo(x - 2, y - 14); ctx.lineTo(x + 2.8, y - 5);
    ctx.closePath(); ctx.fill();
  }

  if (tile.feature === 'forest') {
    ctx.fillStyle = visible ? '#3e6b3a' : shade('#3e6b3a', 0.55);
    for (const [dx, dy, s] of [[-9, 4, 6], [1, 8, 7], [9, 2, 5.5]]) {
      ctx.beginPath();
      ctx.moveTo(x + dx - s, y + dy);
      ctx.lineTo(x + dx, y + dy - s * 2);
      ctx.lineTo(x + dx + s, y + dy);
      ctx.closePath(); ctx.fill();
    }
  }

  if (TERRAINS[tile.terrain].water) {
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1.4;
    for (const [dx, dy] of [[-8, -4], [3, 5]]) {
      ctx.beginPath();
      ctx.arc(x + dx, y + dy + 3, 5, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }
  }

  if (tile.naturalWonder) {
    const glow = ctx.createRadialGradient(x, y, 4, x, y, HEX_SIZE);
    glow.addColorStop(0, 'rgba(217,177,59,0.55)');
    glow.addColorStop(1, 'rgba(217,177,59,0)');
    pathHex(ctx, x, y, HEX_SIZE);
    ctx.fillStyle = glow;
    ctx.fill();
    strokeHex(ctx, x, y, HEX_SIZE - 2, 'rgba(217,177,59,0.9)', 2);
    ctx.globalAlpha = dim;
    ctx.font = '20px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(NATURAL_WONDERS[tile.naturalWonder].icon, x, y);
    ctx.globalAlpha = 1;
  }

  if (tile.resource) {
    ctx.globalAlpha = dim;
    ctx.font = '13px serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(RESOURCES[tile.resource].icon, x - HEX_SIZE * 0.62, y - HEX_SIZE * 0.42);
    ctx.globalAlpha = 1;
  }

  if (tile.improvement) {
    ctx.globalAlpha = dim;
    ctx.font = '12px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(IMPROVEMENTS[tile.improvement].icon, x + HEX_SIZE * 0.45, y + HEX_SIZE * 0.42);
    ctx.globalAlpha = 1;
  }

  // merveille bâtie : halo doré, socle et nom — qu'elle rayonne sur la carte
  if (tile.wonder) {
    const glow = ctx.createRadialGradient(x, y, 3, x, y, HEX_SIZE + 4);
    glow.addColorStop(0, 'rgba(240,216,134,0.5)');
    glow.addColorStop(1, 'rgba(240,216,134,0)');
    pathHex(ctx, x, y, HEX_SIZE);
    ctx.fillStyle = glow;
    ctx.fill();
    strokeHex(ctx, x, y, HEX_SIZE - 2, 'rgba(240,216,134,0.85)', 2);
    ctx.globalAlpha = dim;
    // socle
    ctx.fillStyle = 'rgba(20,26,34,0.35)';
    ctx.beginPath();
    ctx.ellipse(x, y + 11, 15, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    drawWonderArt(ctx, tile.wonder, x, y);
    // nom de la merveille
    const wName = t(WONDERS[tile.wonder].key);
    ctx.font = 'bold 8px system-ui, sans-serif';
    const ww = ctx.measureText(wName).width + 8;
    ctx.fillStyle = 'rgba(20,26,34,0.85)';
    ctx.beginPath();
    ctx.roundRect(x - ww / 2, y + 16, ww, 11, 4);
    ctx.fill();
    ctx.fillStyle = '#f0d886';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(wName, x, y + 21.5);
    ctx.globalAlpha = 1;
  }

  // ambassades : le bâtiment blanc aux colonnes près de la capitale
  if (tile.embassy) {
    ctx.globalAlpha = dim;
    ctx.fillStyle = '#f2efe8';
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 1;
    ctx.fillRect(x - 10, y - 3, 20, 11);
    ctx.strokeRect(x - 10, y - 3, 20, 11);
    // colonnes
    ctx.fillStyle = '#dcd8cc';
    for (const dx of [-7, -2.5, 2, 6.5]) ctx.fillRect(x + dx, y - 3, 1.8, 11);
    // fronton
    ctx.fillStyle = '#f2efe8';
    ctx.beginPath();
    ctx.moveTo(x - 12, y - 3); ctx.lineTo(x, y - 10); ctx.lineTo(x + 12, y - 3);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#141a22';
    ctx.font = 'bold 6px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🕊', x, y - 4.5);
    ctx.globalAlpha = 1;
  }

  // Grande Muraille : le rempart ne court QUE sur les arêtes extérieures
  // (celles tournées vers une case qui n'est pas à nous) — un vrai contour.
  if (tile.greatWall) {
    ctx.globalAlpha = dim;
    const corners2 = hexCorners(x, y, HEX_SIZE - 3);
    const dirsW = (row & 1)
      ? [[1, 0], [1, -1], [0, -1], [-1, 0], [0, 1], [1, 1]]
      : [[1, 0], [0, -1], [-1, -1], [-1, 0], [-1, 1], [0, 1]];
    const sideForDirW = [0, 5, 4, 3, 2, 1];
    dirsW.forEach(([dc, dr], i) => {
      const n = tileAt(game, col + dc, row + dr);
      // arête intérieure (voisine à nous et aussi murée) : on ne trace pas
      if (n && n.owner === tile.owner) return;
      const side = sideForDirW[i];
      const a = corners2[side], b = corners2[(side + 1) % 6];
      // le rempart de pierre
      ctx.strokeStyle = '#c9b48a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
      // créneaux aux extrémités et tour de guet au milieu du segment
      ctx.fillStyle = '#a8935f';
      ctx.fillRect(a[0] - 2, a[1] - 2, 4, 4);
      ctx.fillRect(b[0] - 2, b[1] - 2, 4, 4);
      ctx.fillRect((a[0] + b[0]) / 2 - 2.5, (a[1] + b[1]) / 2 - 2.5, 5, 5);
    });
    ctx.globalAlpha = 1;
  }

  if (tile.district) {
    ctx.globalAlpha = dim;
    // barricades : palissade autour du camp
    if (tile.barricade) {
      strokeHex(ctx, x, y, HEX_SIZE - 4, '#a8834a', 2.5);
    }
    ctx.fillStyle = 'rgba(20,26,34,0.8)';
    ctx.beginPath();
    ctx.arc(x, y + 4, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = tile.barricade ? '#a8834a' : '#d9b13b';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.font = '12px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(DISTRICTS[tile.district].icon, x, y + 4);
    if (tile.districtQueue && tile.districtQueue.length) {
      ctx.fillStyle = '#d9b13b';
      ctx.beginPath();
      ctx.arc(x + 9, y - 4, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    const dMax = DISTRICT_MAX_HP + (tile.barricade ? 100 : 0);
    const dhp = tile.districtHp ?? dMax;
    if (dhp < dMax) drawHpBar(ctx, x, y + 18, 22, dhp / dMax);
    ctx.globalAlpha = 1;
  }

  if (tile.districtBuild) {
    ctx.globalAlpha = dim;
    ctx.font = '15px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🏗️', x, y + 2);
    ctx.fillStyle = '#e8e6e0';
    ctx.font = 'bold 9px system-ui, sans-serif';
    ctx.fillText(String(tile.districtBuild.turnsLeft), x + 10, y + 10);
    ctx.globalAlpha = 1;
  }
}

// ---------- Mini-illustrations des merveilles ----------

export function drawWonderArt(ctx, id, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = 1;
  if (id === 'pyramids') {
    ctx.fillStyle = '#e0b64f';
    ctx.beginPath(); ctx.moveTo(-14, 10); ctx.lineTo(-4, -8); ctx.lineTo(6, 10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c99a35';
    ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(9, -3); ctx.lineTo(16, 10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f4e3b1';
    ctx.beginPath(); ctx.moveTo(-7, -2.5); ctx.lineTo(-4, -8); ctx.lineTo(-1.3, -2.5); ctx.closePath(); ctx.fill();
  } else if (id === 'greatLibrary') {
    ctx.fillStyle = '#e8e0cc';
    ctx.fillRect(-12, -2, 24, 10);
    for (let i = -9; i <= 9; i += 6) ctx.fillRect(i - 1, -2, 2.4, 10);
    ctx.beginPath(); ctx.moveTo(-14, -2); ctx.lineTo(0, -10); ctx.lineTo(14, -2); ctx.closePath(); ctx.fill();
  } else if (id === 'colosseum') {
    ctx.fillStyle = '#dcc9a3';
    ctx.beginPath(); ctx.ellipse(0, 2, 14, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#141a22';
    ctx.beginPath(); ctx.ellipse(0, 2, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(20,26,34,0.5)';
    for (const a of [0.3, 0.9, 1.5, 2.1, 2.7]) {
      ctx.fillRect(Math.cos(a + Math.PI) * 11 - 1, Math.sin(a + Math.PI) * 7 + 2, 2.4, 3.4);
    }
  } else if (id === 'greatWall') {
    ctx.fillStyle = '#b9a988';
    ctx.beginPath();
    ctx.moveTo(-15, 8); ctx.quadraticCurveTo(0, -2, 15, 6);
    ctx.lineTo(15, 11); ctx.quadraticCurveTo(0, 3, -15, 13); ctx.closePath(); ctx.fill();
    for (const dx of [-12, -4, 4, 12]) ctx.fillRect(dx - 1.4, dx * dx * -0.02 + 0, 2.8, 4);
    ctx.fillRect(-3, -8, 6, 9);
    ctx.fillRect(-4.5, -9.5, 9, 2.4);
  } else if (id === 'notreDame') {
    ctx.fillStyle = '#d8d3c8';
    ctx.fillRect(-11, -8, 7, 18);
    ctx.fillRect(4, -8, 7, 18);
    ctx.fillRect(-4, -2, 8, 12);
    ctx.fillStyle = '#8a5fc9';
    ctx.beginPath(); ctx.arc(0, 2, 2.6, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'tajMahal') {
    ctx.fillStyle = '#f0ece2';
    ctx.fillRect(-10, 1, 20, 9);
    ctx.beginPath(); ctx.arc(0, 1, 7, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-2.5, -6); ctx.lineTo(0, -11); ctx.lineTo(2.5, -6); ctx.closePath(); ctx.fill();
    ctx.fillRect(-14, -4, 2.4, 14);
    ctx.fillRect(11.6, -4, 2.4, 14);
  } else if (id === 'eiffelTower') {
    ctx.strokeStyle = '#8a8378';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-9, 12); ctx.quadraticCurveTo(-2, -4, 0, -14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(9, 12); ctx.quadraticCurveTo(2, -4, 0, -14); ctx.stroke();
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-6, 2); ctx.lineTo(6, 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-3.4, -6); ctx.lineTo(3.4, -6); ctx.stroke();
  } else if (id === 'spaceStation') {
    ctx.fillStyle = '#4a7ec9';
    ctx.fillRect(-15, -3, 9, 7);
    ctx.fillRect(6, -3, 9, 7);
    ctx.fillStyle = '#d8d3c8';
    ctx.fillRect(-5, -2.4, 10, 5.4);
    ctx.strokeStyle = '#d8d3c8';
    ctx.beginPath(); ctx.moveTo(-6, 0.5); ctx.lineTo(6, 0.5); ctx.stroke();
  }
  ctx.restore();
}

// ---------- Routes : des lignes qui relient les cases ----------

export function drawRoads(ctx, game, player, drawList) {
  for (const [c, r] of drawList) {
    if (!isExplored(game, player, c, r)) continue;
    const tile = tileAt(game, c, r);
    if (!tile || !tile.road) continue;
    const [x, y] = hexToPixel(c, r, HEX_SIZE);
    for (const [nc, nr] of neighbors(c, r)) {
      const n = tileAt(game, nc, nr);
      if (!n) continue;
      const connected = n.road || cityAt(game, nc, nr);
      if (!connected) continue;
      const [nx, ny] = hexToPixel(nc, nr, HEX_SIZE);
      ctx.strokeStyle = tile.road === 2 ? 'rgba(60,55,50,0.9)' : 'rgba(139,105,60,0.75)';
      ctx.lineWidth = tile.road === 2 ? 3 : 2.5;
      if (tile.road === 2) ctx.setLineDash([5, 3]);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo((x + nx) / 2, (y + ny) / 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
}

// Frontières : segments d'hexagone entre deux propriétaires différents.
// Les côtes. Sans elles, la mer et la terre sont deux aplats qui se touchent ;
// avec elles, le continent a une forme que l'œil retient.
export function drawCoastlines(ctx, game, player, drawList) {
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(232, 240, 248, 0.30)';
  for (const [c, r] of drawList) {
    if (!isExplored(game, player, c, r)) continue;
    const tile = tileAt(game, c, r);
    if (!tile || TERRAINS[tile.terrain].water) continue;   // on borde la TERRE
    const [x, y] = hexToPixel(c, r, HEX_SIZE);
    const corners = hexCorners(x, y, HEX_SIZE - 0.5);
    const dirs = (r & 1)
      ? [[1, 0], [1, -1], [0, -1], [-1, 0], [0, 1], [1, 1]]
      : [[1, 0], [0, -1], [-1, -1], [-1, 0], [-1, 1], [0, 1]];
    const sideForDir = [0, 5, 4, 3, 2, 1];
    ctx.beginPath();
    dirs.forEach(([dc, dr], i) => {
      const n = tileAt(game, c + dc, r + dr);
      if (!n || !TERRAINS[n.terrain].water) return;
      if (!isExplored(game, player, c + dc, r + dr)) return;
      const side = sideForDir[i];
      const a = corners[side], b = corners[(side + 1) % 6];
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
    });
    ctx.stroke();
  }
}

// Les provinces. Un empire d'un seul tenant au trait plein, mais à l'intérieur
// on doit lire ce qu'il administre : chaque territoire rattaché se distingue au
// pointillé. C'est la carte qui raconte enfin la structure que le jeu possède.
export function drawProvinceLines(ctx, game, player, drawList) {
  const terr = (game.map && game.map.territories) || [];
  if (!terr.length) return;
  ctx.save();
  ctx.lineWidth = 1.2;
  ctx.setLineDash([4, 4]);
  for (const [c, r] of drawList) {
    if (!isExplored(game, player, c, r)) continue;
    const tile = tileAt(game, c, r);
    if (!tile || tile.owner === -1 || tile.territoryId == null || tile.territoryId < 0) continue;
    const civ = CIVS.find((cv) => cv.id === game.players[tile.owner].civId);
    const [x, y] = hexToPixel(c, r, HEX_SIZE);
    const corners = hexCorners(x, y, HEX_SIZE - 4);
    const dirs = (r & 1)
      ? [[1, 0], [1, -1], [0, -1], [-1, 0], [0, 1], [1, 1]]
      : [[1, 0], [0, -1], [-1, -1], [-1, 0], [-1, 1], [0, 1]];
    const sideForDir = [0, 5, 4, 3, 2, 1];
    ctx.strokeStyle = civ.color;
    ctx.globalAlpha = 0.42;
    ctx.beginPath();
    dirs.forEach(([dc, dr], i) => {
      const n = tileAt(game, c + dc, r + dr);
      if (!n) return;
      // on ne trace qu'entre deux provinces du MÊME empire : la frontière
      // extérieure est déjà dite par le trait plein
      if (n.owner !== tile.owner) return;
      if (n.territoryId === tile.territoryId) return;
      const side = sideForDir[i];
      const a = corners[side], b = corners[(side + 1) % 6];
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
    });
    ctx.stroke();
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

export function drawBorders(ctx, game, player, drawList) {
  ctx.lineWidth = 2.5;
  for (const [c, r] of drawList) {
    if (!isExplored(game, player, c, r)) continue;
    const tile = tileAt(game, c, r);
    if (tile.owner === -1) continue;
    const color = CIVS.find((cv) => cv.id === game.players[tile.owner].civId).color;
    const [x, y] = hexToPixel(c, r, HEX_SIZE);
    const corners = hexCorners(x, y, HEX_SIZE - 1.5);
    const dirs = (r & 1)
      ? [[1, 0], [1, -1], [0, -1], [-1, 0], [0, 1], [1, 1]]
      : [[1, 0], [0, -1], [-1, -1], [-1, 0], [-1, 1], [0, 1]];
    const sideForDir = [0, 5, 4, 3, 2, 1];
    dirs.forEach(([dc, dr], i) => {
      const n = tileAt(game, c + dc, r + dr);
      if (n && n.owner === tile.owner) return;
      const side = sideForDir[i];
      const a = corners[side], b = corners[(side + 1) % 6];
      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
      ctx.globalAlpha = 1;
    });
    pathHex(ctx, x, y, HEX_SIZE);
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.07;
    ctx.fill();
    ctx.globalAlpha = 1;
    // lisibilité diplomatique : rouge = on est en guerre, vert = alliés
    if (tile.owner !== 0) {
      const st = diploStatus(game, 0, tile.owner);
      if (st === 'war') {
        pathHex(ctx, x, y, HEX_SIZE);
        ctx.fillStyle = '#b03a48';
        ctx.globalAlpha = 0.16;
        ctx.fill();
        ctx.globalAlpha = 1;
      } else if (st === 'alliance' || st === 'union') {
        pathHex(ctx, x, y, HEX_SIZE);
        ctx.fillStyle = '#3f9c63';
        ctx.globalAlpha = 0.10;
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
  }
}

export function drawPath(ctx, unit) {
  if (!unit.path || !unit.path.length) return;
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 3;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  const [sx, sy] = hexToPixel(unit.col, unit.row, HEX_SIZE);
  ctx.moveTo(sx, sy);
  for (const [c, r] of unit.path) {
    const [x, y] = hexToPixel(c, r, HEX_SIZE);
    ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.setLineDash([]);
  const [ec, er] = unit.path[unit.path.length - 1];
  const [ex, ey] = hexToPixel(ec, er, HEX_SIZE);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.beginPath();
  ctx.arc(ex, ey, 4, 0, Math.PI * 2);
  ctx.fill();
}

// emplacement connu d'une ville hors vision directe : on sait qu'elle est là et
// à qui, mais rien de son état (garnison, PV, production).
export function drawKnownCity(ctx, game, city) {
  const [x, y] = hexToPixel(city.col, city.row, HEX_SIZE);
  const color = civOf(game.players[city.owner]).color;
  ctx.save();
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = shade(color, 0.65);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 1;
  ctx.fillRect(x - 6, y - 3, 12, 9);
  ctx.strokeRect(x - 6, y - 3, 12, 9);
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 3); ctx.lineTo(x, y - 10); ctx.lineTo(x + 8, y - 3); ctx.closePath();
  ctx.fillStyle = shade(color, 1); ctx.fill();
  ctx.globalAlpha = 0.7;
  ctx.font = '10px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  ctx.fillStyle = '#c9c2b4';
  ctx.fillText(city.name, x, y + 9);
  ctx.restore();
}

export function drawCity(ctx, game, city) {
  const [x, y] = hexToPixel(city.col, city.row, HEX_SIZE);
  const color = civOf(game.players[city.owner]).color;

  // murs et château : l'enceinte se voit (crénelée autour de la ville)
  const walled = city.buildings.includes('walls') || city.buildings.includes('castle');
  if (walled) {
    const stone = city.buildings.includes('castle') ? '#9a938a' : '#b0a898';
    ctx.strokeStyle = stone;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y + 2, 19, 0, Math.PI * 2);
    ctx.stroke();
    // créneaux
    ctx.fillStyle = stone;
    for (let a = 0; a < 8; a++) {
      const ang = (a / 8) * Math.PI * 2;
      ctx.fillRect(x + Math.cos(ang) * 19 - 2, y + 2 + Math.sin(ang) * 19 - 2, 4, 4);
    }
  }

  ctx.fillStyle = '#d8d3c8';
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 1;
  for (const [dx, dy, w, h] of [[-12, -2, 9, 10], [-2, -8, 10, 16], [9, 0, 8, 8]]) {
    ctx.fillRect(x + dx - w / 2, y + dy, w, h);
    ctx.strokeRect(x + dx - w / 2, y + dy, w, h);
  }
  ctx.fillStyle = shade(color, 0.9);
  for (const [dx, dy, w] of [[-12, -2, 9], [-2, -8, 10], [9, 0, 8]]) {
    ctx.beginPath();
    ctx.moveTo(x + dx - w / 2 - 1, y + dy);
    ctx.lineTo(x + dx, y + dy - 6);
    ctx.lineTo(x + dx + w / 2 + 1, y + dy);
    ctx.closePath(); ctx.fill();
  }
}

export function drawCityBanner(ctx, game, city) {
  const [x, y] = hexToPixel(city.col, city.row, HEX_SIZE);
  const color = civOf(game.players[city.owner]).color;
  const label = city.name;
  ctx.font = 'bold 11px system-ui, sans-serif';
  const tw = ctx.measureText(label).width;
  const bw = tw + 30, bh = 16, bx = x - bw / 2, by = y - HEX_SIZE - 4;
  ctx.fillStyle = 'rgba(20,26,34,0.85)';
  roundRect(ctx, bx, by, bw, bh, 4);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  roundRect(ctx, bx, by, bw, bh, 4);
  ctx.stroke();
  ctx.fillStyle = color;
  roundRect(ctx, bx, by, 16, bh, 4);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(city.pop), bx + 8, by + bh / 2 + 0.5);
  ctx.textAlign = 'left';
  ctx.fillText(label, bx + 20, by + bh / 2 + 0.5);

  // barre de vie de la ville, toujours visible : une ville peut tomber
  drawHpBar(ctx, x, by - 5, 36, city.hp / CITY_MAX_HP);
  if (city.capital) {
    ctx.font = '9px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('★', bx + bw + 7, by + bh / 2 + 0.5);
  }
}

export function drawUnit(ctx, game, unit, selected) {
  const [x, y] = hexToPixel(unit.col, unit.row, HEX_SIZE);
  const color = civOf(game.players[unit.owner]).color;
  const def = UNIT_TYPES[unit.type];

  ctx.beginPath();
  ctx.arc(x, y + 6, 12, 0, Math.PI * 2);
  ctx.fillStyle = shade(color, unit.moves > 0 || unit.owner !== 0 ? 1 : 0.6);
  ctx.fill();
  ctx.strokeStyle = selected ? '#ffffff' : 'rgba(0,0,0,0.4)';
  ctx.lineWidth = selected ? 2.5 : 1.5;
  ctx.stroke();

  ctx.font = '13px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(def.icon, x, y + 6);

  if (unit.fortified) {
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y + 6, 15, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (unit.auto) {
    ctx.fillStyle = '#5fb8c9';
    ctx.font = 'bold 9px system-ui, sans-serif';
    ctx.fillText('⚙', x - 11, y - 2);
  }
  if (isArmy(unit) && unit.legions.length > 1) {
    ctx.fillStyle = '#141a22';
    ctx.beginPath();
    ctx.arc(x + 11, y - 2, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = shade(color, 1.2);
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 9px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(unit.legions.length), x + 11, y - 1.5);
  }
  if (unit.owner === 0 && promoPointsLeft(unit) > 0) {
    ctx.font = '10px serif';
    ctx.textAlign = 'center';
    ctx.fillText('🏅', x - 11, y - 10);
  }
  // banderole du pays sous les unités étrangères (guerre = rouge, allié = vert)
  if (unit.owner !== 0) {
    const civ = civOf(game.players[unit.owner]);
    const st = diploStatus(game, 0, unit.owner);
    const name = t(civ.key);
    ctx.font = 'bold 8px system-ui, sans-serif';
    const w = ctx.measureText(name).width + 8;
    const by = y + 21;
    ctx.fillStyle = st === 'war' ? 'rgba(120,30,40,0.92)'
      : (st === 'alliance' || st === 'union') ? 'rgba(30,90,50,0.92)' : 'rgba(20,26,34,0.85)';
    ctx.beginPath();
    ctx.roundRect(x - w / 2, by - 6, w, 12, 4);
    ctx.fill();
    ctx.strokeStyle = civ.color;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = st === 'war' ? '#ffb0b8' : '#e8e6e0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(name, x, by + 0.5);
  }
  const level = xpLevel(unit);
  if (level > 0) {
    ctx.fillStyle = '#d9b13b';
    ctx.font = '8px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('★'.repeat(level), x, y + 22);
  }
  if (unit.hp < MAX_HP) drawHpBar(ctx, x, y - 12, 26, unit.hp / MAX_HP);
}

export function drawHpBar(ctx, cx, cy, width, ratio) {
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(cx - width / 2, cy, width, 4);
  ctx.fillStyle = ratio > 0.6 ? '#5fc964' : ratio > 0.3 ? '#d9b13b' : '#d94b3b';
  ctx.fillRect(cx - width / 2, cy, width * Math.max(0, ratio), 4);
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
