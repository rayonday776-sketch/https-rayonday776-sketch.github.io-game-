// Mathématiques hexagonales — hexagones "pointe en haut",
// stockage en coordonnées offset "odd-r" (les lignes impaires sont décalées).

export const SQRT3 = Math.sqrt(3);

// Voisins d'une case offset odd-r, selon la parité de la ligne.
export const NEIGHBORS_EVEN = [[1, 0], [0, -1], [-1, -1], [-1, 0], [-1, 1], [0, 1]];
export const NEIGHBORS_ODD = [[1, 0], [1, -1], [0, -1], [-1, 0], [0, 1], [1, 1]];

export function neighbors(col, row) {
  const dirs = (row & 1) ? NEIGHBORS_ODD : NEIGHBORS_EVEN;
  return dirs.map(([dc, dr]) => [col + dc, row + dr]);
}

// offset odd-r -> coordonnées cubiques (pour la distance)
export function offsetToCube(col, row) {
  const x = col - ((row - (row & 1)) >> 1);
  const z = row;
  return [x, -x - z, z];
}

export function hexDistance(c1, r1, c2, r2) {
  const [x1, y1, z1] = offsetToCube(c1, r1);
  const [x2, y2, z2] = offsetToCube(c2, r2);
  return Math.max(Math.abs(x1 - x2), Math.abs(y1 - y2), Math.abs(z1 - z2));
}

// Centre d'une case en pixels (taille = rayon de l'hexagone)
export function hexToPixel(col, row, size) {
  const x = size * SQRT3 * (col + 0.5 * (row & 1));
  const y = size * 1.5 * row;
  return [x, y];
}

// Pixel -> case offset odd-r (via coordonnées axiales fractionnaires)
export function pixelToHex(x, y, size) {
  const q = (SQRT3 / 3 * x - 1 / 3 * y) / size;
  const r = (2 / 3 * y) / size;
  // arrondi cubique
  let rx = Math.round(q), rz = Math.round(r), ry = Math.round(-q - r);
  const dx = Math.abs(rx - q), dz = Math.abs(rz - r), dy = Math.abs(ry - (-q - r));
  if (dx > dy && dx > dz) rx = -ry - rz;
  else if (dz > dx && dz > dy) rz = -rx - ry;
  const row = rz;
  const col = rx + ((rz - (rz & 1)) >> 1);
  return [col, row];
}

// Sommets d'un hexagone centré en (cx, cy)
export function hexCorners(cx, cy, size) {
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const angle = Math.PI / 180 * (60 * i - 30);
    pts.push([cx + size * Math.cos(angle), cy + size * Math.sin(angle)]);
  }
  return pts;
}

// Toutes les cases à distance <= radius de (col,row), bornées à la carte.
export function tilesInRange(col, row, radius, width, height) {
  const out = [];
  for (let r = Math.max(0, row - radius); r <= Math.min(height - 1, row + radius); r++) {
    for (let c = Math.max(0, col - radius); c <= Math.min(width - 1, col + radius); c++) {
      if (hexDistance(col, row, c, r) <= radius) out.push([c, r]);
    }
  }
  return out;
}
