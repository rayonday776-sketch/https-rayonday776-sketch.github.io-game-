import { SQRT3, hexCorners, hexToPixel, neighbors, pixelToHex } from './hex.js';
import { TERRAINS } from './data.js';
import { isExplored, isVisible, tileAt } from './game.js';

// ---------------------------------------------------------------------------
// LE MONDE EST UN ATLAS
//
// L'hexagone reste la règle du jeu ; il cesse d'en être le dessin. La carte est
// peinte comme une planche d'atlas ancien : papier teinté, aplats sourds, trait
// de côte à l'encre, hachures de mer, relief à la plume. Tout ce qui ne change
// jamais — terrain, relief, bois, rivage — est peint une fois dans des tuiles
// d'image mises en cache. Le reste se dessine par-dessus, à chaque image.
// ---------------------------------------------------------------------------

export const HEX_SIZE = 34;

export const INK = '#4a3b2a';
export const PAPER = '#e9dcc0';
export const PAPER_UNKNOWN = '#ded0b0';

const CHUNK = 384;
const PAD = 44;
const BLUR = 2.2;      // juste assez pour que deux aplats voisins se touchent
const FOG_SCALE = 0.5;
const FOG_BLUR = 4;
const MAX_CHUNKS = 90;

let terrainChunks = new Map();
let fogChunks = new Map();
let depthCache = null;
let depthKey = '';

export function resetMapCache() {
  terrainChunks = new Map();
  fogChunks = new Map();
  depthCache = null;
  depthKey = '';
}

export function invalidateTerrainCache() { terrainChunks = new Map(); }
export function invalidateFogCache() { fogChunks = new Map(); }

function trim(map) {
  if (map.size <= MAX_CHUNKS) return;
  let extra = map.size - MAX_CHUNKS;
  for (const k of map.keys()) { map.delete(k); if (--extra <= 0) break; }
}

// ---------- bruit ----------

export function tileNoise(col, row) {
  let h = (col * 374761393 + row * 668265263) | 0;
  h = (h ^ (h >> 13)) * 1274126177;
  return (((h ^ (h >> 16)) >>> 0) % 1000) / 1000;
}

// Une variation lente, sur une dizaine de cases : sans elle, une plaine de
// cinquante hexagones est un aplat de peinture murale.
export function regionNoise(col, row, scale = 8) {
  const gx = col / scale, gy = row / scale;
  const x0 = Math.floor(gx), y0 = Math.floor(gy);
  const tx = gx - x0, ty = gy - y0;
  const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
  const a = tileNoise(x0, y0), b = tileNoise(x0 + 1, y0);
  const c = tileNoise(x0, y0 + 1), d = tileNoise(x0 + 1, y0 + 1);
  return (a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy;
}

// ---------- couleurs ----------

function hexRgb(hex) {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}

function parse(col) {
  return col.startsWith('#') ? hexRgb(col) : col.match(/\d+/g).map(Number);
}

export function mix(a, b, k) {
  const [r1, g1, b1] = parse(a), [r2, g2, b2] = parse(b);
  return `rgb(${Math.round(r1 + (r2 - r1) * k)},${Math.round(g1 + (g2 - g1) * k)},${Math.round(b1 + (b2 - b1) * k)})`;
}

export function vary(col, amount) {
  const [r, g, b] = parse(col);
  const f = 1 + amount;
  const cl = (v) => Math.max(0, Math.min(255, Math.round(v * f)));
  return `rgb(${cl(r)},${cl(g)},${cl(b)})`;
}

export function shade(col, factor) {
  const [r, g, b] = parse(col);
  return `rgb(${Math.round(r * factor)},${Math.round(g * factor)},${Math.round(b * factor)})`;
}

// ---------- profondeur de l'eau ----------

function waterDepth(game) {
  const key = `${game.map.seed}:${game.map.width}x${game.map.height}`;
  if (depthCache && depthKey === key) return depthCache;
  const { width, height, tiles } = game.map;
  const d = new Int8Array(width * height).fill(-1);
  const queue = [];
  for (const t of tiles) {
    if (!TERRAINS[t.terrain].water) continue;
    const touchesLand = neighbors(t.col, t.row).some(([c, r]) => {
      if (c < 0 || c >= width || r < 0 || r >= height) return false;
      return !TERRAINS[tiles[r * width + c].terrain].water;
    });
    if (touchesLand) { d[t.row * width + t.col] = 0; queue.push([t.col, t.row]); }
  }
  for (let i = 0; i < queue.length; i++) {
    const [c, r] = queue[i];
    const dist = d[r * width + c];
    if (dist >= 6) continue;
    for (const [nc, nr] of neighbors(c, r)) {
      if (nc < 0 || nc >= width || nr < 0 || nr >= height) continue;
      const idx = nr * width + nc;
      if (d[idx] !== -1 || !TERRAINS[tiles[idx].terrain].water) continue;
      d[idx] = dist + 1;
      queue.push([nc, nr]);
    }
  }
  depthCache = d;
  depthKey = key;
  return d;
}

const SEA_SHORE = '#a9c6d4';
const SEA_DEEP = '#6b93ab';

export function isWater(tile) { return TERRAINS[tile.terrain].water; }

// La couleur de fond d'une case : l'aplat du cartographe, avant tout trait.
export function baseColor(game, tile) {
  const def = TERRAINS[tile.terrain];
  if (def.water) {
    const raw = waterDepth(game)[tile.row * game.map.width + tile.col];
    const d = raw < 0 ? 7 : raw;
    const c = mix(SEA_SHORE, SEA_DEEP, Math.min(1, d / 5));
    return vary(c, (tileNoise(tile.col, tile.row) - 0.5) * 0.013);
  }
  // le lavis : deux teintes voisines pour une même province, jamais un aplat
  // parfaitement égal
  const grain = (tileNoise(tile.col, tile.row) - 0.5) * 0.018
    + (regionNoise(tile.col, tile.row, 6) - 0.5) * 0.13;
  let c = def.color;
  if (tile.relief === 'mountain') c = mix(c, '#b9ac90', 0.5);
  else if (tile.relief === 'hills') c = mix(c, '#c3b98c', 0.25);
  if (tile.feature === 'forest') c = mix(c, '#93a872', 0.4);
  return vary(c, grain);
}

// ---------- géométrie ----------

function hexRangeFor(x0, y0, w, h) {
  const [c0, r0] = pixelToHex(x0 - PAD, y0 - PAD, HEX_SIZE);
  const [c1, r1] = pixelToHex(x0 + w + PAD, y0 + h + PAD, HEX_SIZE);
  return [c0 - 3, r0 - 2, c1 + 3, r1 + 2];
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

// ---------- la case déformée ----------
//
// Le vrai coupable de l'effet « damier », ce n'est pas la couleur : c'est que
// CHAQUE case a exactement la même forme. On déplace donc chaque sommet — et
// le milieu de chaque arête — d'une quantité tirée de sa POSITION, jamais de
// la case. Deux cases voisines partagent ces points, donc elles les déplacent
// pareil : aucune fente, aucun recouvrement, et plus un seul hexagone régulier.

const JIT_V = 15;   // amplitude aux sommets
const JIT_M = 12;   // amplitude au milieu des arêtes

function wobble(cx, cy, amp) {
  const kx = Math.round(cx), ky = Math.round(cy);
  return [(tileNoise(kx, ky) - 0.5) * amp, (tileNoise(ky + 7919, kx + 104729) - 0.5) * amp];
}

// Douze points : les six sommets et les six milieux, tous déviés.
export function hexOutline(x, y, size) {
  const canon = hexCorners(x, y, HEX_SIZE);
  const pts = hexCorners(x, y, size);
  const out = [];
  for (let i = 0; i < 6; i++) {
    const j = (i + 1) % 6;
    const [dx, dy] = wobble(canon[i][0], canon[i][1], JIT_V);
    out.push([pts[i][0] + dx, pts[i][1] + dy]);
    const mcx = (canon[i][0] + canon[j][0]) / 2, mcy = (canon[i][1] + canon[j][1]) / 2;
    const [mx, my] = wobble(mcx, mcy, JIT_M);
    out.push([(pts[i][0] + pts[j][0]) / 2 + mx, (pts[i][1] + pts[j][1]) / 2 + my]);
  }
  return out;
}

// Le segment d'arête tel qu'il est réellement tracé : du sommet i, par le
// milieu dévié, jusqu'au sommet suivant.
export function edgePoints(x, y, size, side) {
  const o = hexOutline(x, y, size);
  return [o[side * 2], o[side * 2 + 1], o[((side + 1) % 6) * 2]];
}

function tracePath(ctx, pts) {
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
}

function fillHex(ctx, x, y, size) {
  ctx.beginPath();
  tracePath(ctx, hexOutline(x, y, size));
  ctx.fill();
}

// Les six directions d'une case, et l'arête qui correspond à chacune.
export const SIDE_FOR_DIR = [0, 5, 4, 3, 2, 1];
export function dirsOf(row) {
  return (row & 1)
    ? [[1, 0], [1, -1], [0, -1], [-1, 0], [0, 1], [1, 1]]
    : [[1, 0], [0, -1], [-1, -1], [-1, 0], [-1, 1], [0, 1]];
}

// Un trait tremblé : la main du cartographe ne suit jamais la règle. C'est ce
// tremblement, et lui seul, qui empêche l'œil de reconstituer l'hexagone.
export function inkEdge(ctx, ax, ay, bx, by, amp, seed) {
  const steps = 3;
  let nx = -(by - ay), ny = bx - ax;
  const len = Math.hypot(nx, ny) || 1;
  nx /= len; ny /= len;
  ctx.moveTo(ax, ay);
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const w = i === steps ? 0 : (tileNoise(seed * 31 + i, seed * 7 + i * 13) - 0.5) * amp;
    ctx.lineTo(ax + (bx - ax) * t + nx * w, ay + (by - ay) * t + ny * w);
  }
}

// ---------- la planche ----------

function paintBase(ctx, game, c0, r0, c1, r1) {
  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) {
      const tile = tileAt(game, c, r);
      const [x, y] = hexToPixel(c, r, HEX_SIZE);
      ctx.fillStyle = tile ? baseColor(game, tile) : SEA_DEEP;
      fillHex(ctx, x, y, HEX_SIZE + 1);
    }
  }
}

// Les hachures de mer : des vagues courtes, parallèles au rivage, comme sur une
// carte marine. Elles ne vont pas au large : elles disent « ici, la côte ».
function paintWaves(ctx, game, c0, r0, c1, r1) {
  const depth = waterDepth(game);
  ctx.strokeStyle = 'rgba(74,59,42,0.18)';
  ctx.lineWidth = 1;
  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) {
      const tile = tileAt(game, c, r);
      if (!tile || !isWater(tile)) continue;
      const d = depth[r * game.map.width + c];
      if (d !== 0 && d !== 1) continue;
      const [x, y] = hexToPixel(c, r, HEX_SIZE);
      const n = tileNoise(c, r), m = tileNoise(c + 5, r + 3);
      const lines = d === 0 ? 2 : 1;
      for (let k = 0; k < lines; k++) {
        const yy = y - 10 + k * 15 + n * 9;
        const xx = x - 16 + m * 7;
        ctx.beginPath();
        ctx.moveTo(xx, yy);
        ctx.quadraticCurveTo(xx + 8, yy - 3.5, xx + 16, yy);
        ctx.quadraticCurveTo(xx + 24, yy + 3.5, xx + 32, yy);
        ctx.stroke();
      }
    }
  }
}

// Un fleuve se dessine d'un seul trait, de la source à l'embouchure, en
// s'élargissant. Il passe par le centre des cases mais ne s'y arrête jamais :
// la courbe de Catmull-Rom lui donne le serpentement qui efface la grille.
function paintRivers(ctx, game) {
  const rivers = (game.map && game.map.rivers) || [];
  if (!rivers.length) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const path of rivers) {
    if (path.length < 3) continue;
    const pts = path.map(([c, r], i) => {
      const [x, y] = hexToPixel(c, r, HEX_SIZE);
      return [x + (tileNoise(c + i, r) - 0.5) * 13, y + (tileNoise(c, r + i) - 0.5) * 11];
    });
    // le lit s'élargit vers la mer : on trace par segments de largeur croissante
    for (let i = 0; i < pts.length - 1; i++) {
      const t = i / (pts.length - 1);
      const w = 1.3 + t * 3.4;
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (const [col, mul, alpha] of [['#7a9fae', 2.6, 0.5], ['#5f8fa8', 1, 1]]) {
        ctx.strokeStyle = col;
        ctx.lineWidth = w * mul;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.moveTo(p1[0], p1[1]);
        ctx.bezierCurveTo(
          p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6,
          p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6,
          p2[0], p2[1]);
        ctx.stroke();
      }
    }
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

function paintCoast(ctx, game, c0, r0, c1, r1) {
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  // l'ombre du rivage, puis le trait
  for (const [col, width, alpha] of [['#8c7c5e', 5, 0.3], [INK, 2.1, 0.95]]) {
    ctx.strokeStyle = col;
    ctx.lineWidth = width;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const tile = tileAt(game, c, r);
        if (!tile || isWater(tile)) continue;
        const [x, y] = hexToPixel(c, r, HEX_SIZE);
        dirsOf(r).forEach(([dc, dr], i) => {
          const n = tileAt(game, c + dc, r + dr);
          if (n && !isWater(n)) return;
          const [a, m, b] = edgePoints(x, y, HEX_SIZE + 1, SIDE_FOR_DIR[i]);
          ctx.moveTo(a[0], a[1]);
          ctx.quadraticCurveTo(m[0], m[1], b[0], b[1]);
        });
      }
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

// Relief et bois, à la plume. Rien ici n'est centré sur la case : un massif
// déborde, un bois s'étale, et c'est ce débordement qui efface la grille.
function paintRelief(ctx, game, c0, r0, c1, r1) {
  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) {
      const tile = tileAt(game, c, r);
      if (!tile || isWater(tile)) continue;
      const [x, y] = hexToPixel(c, r, HEX_SIZE);
      const j = (tileNoise(c * 3, r * 5) - 0.5) * 10;
      const k = (tileNoise(c * 11, r * 2) - 0.5) * 8;

      if (tile.relief === 'mountain') {
        ctx.lineJoin = 'round';
        const peaks = tileNoise(c + 5, r + 29) > 0.6
          ? [[-12 + j, 9 + k * 0.5, 4], [-1 + j, 15 + k * 0.3, 1], [10 + j, 10, 5]]
          : [[-10 + j, 11 + k * 0.4, 2], [5 + j, 14 + k * 0.5, 5]];
        for (const [dx, s, dy] of peaks) {
          ctx.fillStyle = 'rgba(74,59,42,0.13)';
          ctx.beginPath();
          ctx.moveTo(x + dx - s, y + dy + 6);
          ctx.lineTo(x + dx, y + dy + 6 - s * 1.55);
          ctx.lineTo(x + dx + s, y + dy + 6);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = 'rgba(74,59,42,0.8)';
          ctx.lineWidth = 1.5;
          ctx.stroke();
          // le versant hachuré, côté ombre
          ctx.strokeStyle = 'rgba(74,59,42,0.38)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          for (let h = 1; h <= 3; h++) {
            const tt = h / 4;
            ctx.moveTo(x + dx + s * tt * 0.5, y + dy + 6 - s * 1.55 * (1 - tt));
            ctx.lineTo(x + dx + s * tt, y + dy + 6);
          }
          ctx.stroke();
        }
      } else if (tile.relief === 'hills') {
        // le pli de terrain du cartographe : une crête et ses hachures de
        // versant, serrées, qui ne ressemblent à rien d'autre sur la planche
        ctx.strokeStyle = 'rgba(74,59,42,0.34)';
        ctx.lineWidth = 1.05;
        ctx.lineCap = 'round';
        const crests = tileNoise(c + 31, r + 17) > 0.45
          ? [[-6 + j, 4 + k, 12]]
          : [[-10 + j, 2 + k, 10], [7 + j * 0.6, 9 + k * 0.5, 8]];
        for (const [dx, dy, w] of crests) {
          const bx = x + dx, by = y + dy;
          ctx.beginPath();
          ctx.moveTo(bx - w, by + 2);
          ctx.quadraticCurveTo(bx, by - 5, bx + w, by + 2);
          ctx.stroke();
          ctx.beginPath();
          for (let h = -2; h <= 2; h++) {
            const t = h / 2.6;
            const px = bx + w * t;
            const py = by + 2 - (1 - t * t) * 6.4;
            ctx.moveTo(px, py);
            ctx.lineTo(px + t * 1.6, py + 4.6);
          }
          ctx.stroke();
        }
        ctx.lineCap = 'butt';
      }

      if (tile.feature === 'forest') {
        ctx.lineWidth = 1;
        for (let n = 0; n < 7; n++) {
          const a = tileNoise(c * 7 + n, r * 3 + n * 5);
          const b = tileNoise(c * 5 + n * 11, r * 9 + n);
          const px = x + (a - 0.5) * HEX_SIZE * 1.5;
          const py = y + (b - 0.5) * HEX_SIZE * 1.35;
          const s = 2.9 + a * 1.5;
          ctx.fillStyle = 'rgba(99,124,74,0.5)';
          ctx.strokeStyle = 'rgba(56,72,44,0.8)';
          // une touffe : trois lobes et un tronc court
          ctx.beginPath();
          ctx.arc(px - s * 0.7, py, s * 0.72, Math.PI * 0.9, Math.PI * 2.1);
          ctx.arc(px, py - s * 0.6, s * 0.8, Math.PI * 1.05, Math.PI * 1.95);
          ctx.arc(px + s * 0.7, py, s * 0.72, Math.PI * 0.9, Math.PI * 2.1);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(px, py + s * 0.3);
          ctx.lineTo(px, py + s * 1.25);
          ctx.stroke();
        }
      }
    }
  }
}

// La trame de l'hexagone : présente, jamais insistante.
function paintGrid(ctx, game, c0, r0, c1, r1) {
  ctx.strokeStyle = 'rgba(74,59,42,0.05)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) {
      if (!tileAt(game, c, r)) continue;
      const [x, y] = hexToPixel(c, r, HEX_SIZE);
      tracePath(ctx, hexOutline(x, y, HEX_SIZE));
    }
  }
  ctx.stroke();
}

function buildTerrainChunk(game, i, j) {
  const x0 = i * CHUNK, y0 = j * CHUNK;
  const [c0, r0, c1, r1] = hexRangeFor(x0, y0, CHUNK, CHUNK);

  // 1. les aplats, puis un flou léger : deux provinces voisines se fondent,
  // mais la planche garde son grain
  const raw = makeCanvas(CHUNK + PAD * 2, CHUNK + PAD * 2);
  const rctx = raw.getContext('2d');
  rctx.translate(PAD - x0, PAD - y0);
  rctx.fillStyle = SEA_DEEP;
  rctx.fillRect(x0 - PAD, y0 - PAD, CHUNK + PAD * 2, CHUNK + PAD * 2);
  paintBase(rctx, game, c0, r0, c1, r1);

  const out = makeCanvas(CHUNK, CHUNK);
  const octx = out.getContext('2d');
  octx.filter = `blur(${BLUR}px)`;
  octx.drawImage(raw, -PAD, -PAD);
  octx.filter = 'none';

  // 2. l'encre, nette, par-dessus le lavis
  octx.translate(-x0, -y0);
  paintGrid(octx, game, c0, r0, c1, r1);
  paintWaves(octx, game, c0, r0, c1, r1);
  paintCoast(octx, game, c0, r0, c1, r1);
  paintRivers(octx, game);
  paintRelief(octx, game, c0, r0, c1, r1);
  return out;
}

// Le brouillard d'un atlas n'est pas une nuit : c'est du papier vierge. Ce que
// nul n'a parcouru n'est pas noir, il n'est pas encore dessiné.
function buildFogChunk(game, player, i, j) {
  const x0 = i * CHUNK, y0 = j * CHUNK;
  const s = FOG_SCALE;
  const raw = makeCanvas((CHUNK + PAD * 2) * s, (CHUNK + PAD * 2) * s);
  const rctx = raw.getContext('2d');
  rctx.scale(s, s);
  rctx.translate(PAD - x0, PAD - y0);

  const [c0, r0, c1, r1] = hexRangeFor(x0, y0, CHUNK, CHUNK);
  let any = false;
  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) {
      const tile = tileAt(game, c, r);
      const [x, y] = hexToPixel(c, r, HEX_SIZE);
      if (!tile || !isExplored(game, player, c, r)) {
        rctx.fillStyle = vary(PAPER_UNKNOWN, (tileNoise(c, r) - 0.5) * 0.05);
        fillHex(rctx, x, y, HEX_SIZE + 1);
        any = true;
      } else if (!isVisible(game, player, c, r)) {
        rctx.fillStyle = 'rgba(226,214,186,0.46)';
        fillHex(rctx, x, y, HEX_SIZE + 1);
        any = true;
      }
    }
  }
  if (!any) return null;

  const out = makeCanvas(CHUNK * s, CHUNK * s);
  const octx = out.getContext('2d');
  octx.filter = `blur(${FOG_BLUR * s}px)`;
  octx.drawImage(raw, -PAD * s, -PAD * s);
  octx.filter = 'none';
  return out;
}

// Les marges vierges : des hachures éparses sur le papier non dessiné.
function paintUnknownHatch(ctx, game, player, drawList) {
  ctx.save();
  ctx.strokeStyle = 'rgba(122,104,74,0.17)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (const [c, r] of drawList) {
    if (isExplored(game, player, c, r)) continue;
    if (tileNoise(c + 3, r + 11) < 0.62) continue;
    const [x, y] = hexToPixel(c, r, HEX_SIZE);
    for (let i = -1; i <= 1; i++) {
      ctx.moveTo(x - HEX_SIZE * 0.6 + i * 12, y + HEX_SIZE * 0.6);
      ctx.lineTo(x + HEX_SIZE * 0.2 + i * 12, y - HEX_SIZE * 0.6);
    }
  }
  ctx.stroke();
  ctx.restore();
}

function chunkRange(camera) {
  const { canvas, zoom } = camera;
  const x1 = camera.x + canvas.width / zoom, y1 = camera.y + canvas.height / zoom;
  return [Math.floor(camera.x / CHUNK), Math.floor(camera.y / CHUNK),
    Math.floor(x1 / CHUNK), Math.floor(y1 / CHUNK)];
}

export function drawTerrainLayer(ctx, game, camera) {
  const [i0, j0, i1, j1] = chunkRange(camera);
  for (let j = j0; j <= j1; j++) {
    for (let i = i0; i <= i1; i++) {
      const key = `${i},${j}`;
      let c = terrainChunks.get(key);
      if (!c) { c = buildTerrainChunk(game, i, j); terrainChunks.set(key, c); trim(terrainChunks); }
      ctx.drawImage(c, i * CHUNK, j * CHUNK);
    }
  }
}

export function drawFogLayer(ctx, game, player, camera, drawList) {
  const [i0, j0, i1, j1] = chunkRange(camera);
  for (let j = j0; j <= j1; j++) {
    for (let i = i0; i <= i1; i++) {
      const key = `${i},${j}`;
      let c = fogChunks.get(key);
      if (c === undefined) { c = buildFogChunk(game, player, i, j); fogChunks.set(key, c); trim(fogChunks); }
      if (c) ctx.drawImage(c, i * CHUNK, j * CHUNK, CHUNK, CHUNK);
    }
  }
  paintUnknownHatch(ctx, game, player, drawList);
}
