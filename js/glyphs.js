import { INK } from './terrain.js';

// ---------------------------------------------------------------------------
// LA PLUME DU CARTOGRAPHE
//
// Aucune émoji sur une planche d'atlas. Tout ce que la carte montre — une
// ressource, un aménagement, une troupe, un édifice — est dessiné ici, à
// l'encre, dans un repère centré en (0, 0) et à l'échelle 1. L'appelant pose
// la translation et l'échelle ; les figures, elles, ne connaissent que leur
// propre forme.
// ---------------------------------------------------------------------------

const PEN = INK;
const WASH = 'rgba(74,59,42,0.14)';

function pen(ctx, w = 1.1, color = PEN) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
}

function poly(ctx, pts, fill, stroke = true) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) ctx.stroke();
}

function line(ctx, ax, ay, bx, by) {
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
}

// ---------- ressources ----------
// Chacune doit se reconnaître à six pixels de haut : une seule idée par figure.

export const RESOURCE_GLYPH = {
  // une gerbe de blé liée au milieu
  wheat(ctx) {
    pen(ctx, 1);
    for (const a of [-0.42, 0, 0.42]) {
      ctx.beginPath();
      ctx.moveTo(Math.sin(a) * 5, 6);
      ctx.quadraticCurveTo(Math.sin(a) * 7, -1, Math.sin(a) * 8, -6);
      ctx.stroke();
      for (let k = 0; k < 3; k++) {
        const t = k / 3;
        const px = Math.sin(a) * (6.5 + t * 1.6), py = -1 - k * 2.2;
        line(ctx, px, py, px + (a >= 0 ? 2.4 : -2.4), py - 1.4);
      }
    }
    line(ctx, -3.5, 3, 3.5, 3);
  },
  // le mufle et les cornes : un bovin vu de face
  cattle(ctx) {
    pen(ctx, 1.1);
    ctx.beginPath();
    ctx.moveTo(-7, -3); ctx.quadraticCurveTo(-8.5, -7, -4.5, -6.5);
    ctx.moveTo(7, -3); ctx.quadraticCurveTo(8.5, -7, 4.5, -6.5);
    ctx.stroke();
    poly(ctx, [[-5, -6], [5, -6], [4, 2], [2.5, 6], [-2.5, 6], [-4, 2]], WASH);
    ctx.beginPath(); ctx.arc(-1.6, 3.4, 0.9, 0, 7); ctx.arc(1.6, 3.4, 0.9, 0, 7); ctx.fillStyle = PEN; ctx.fill();
  },
  // une tête de cheval, crinière au vent
  horses(ctx) {
    pen(ctx, 1.1);
    poly(ctx, [[-2, 7], [-3, 0], [-6, -2], [-4, -6], [0, -7], [3, -5], [3.5, -1], [2, 6]], WASH);
    line(ctx, 0, -6.5, 4, -4);
    ctx.beginPath(); ctx.arc(-3.4, -3.4, 0.8, 0, 7); ctx.fillStyle = PEN; ctx.fill();
  },
  // l'enclume du forgeron
  iron(ctx) {
    pen(ctx, 1.1);
    poly(ctx, [[-7, -3], [6, -3], [8, -1], [3, -1], [2.5, 2], [5, 2], [5, 5], [-5, 5], [-5, 2], [-2.5, 2], [-3, -1], [-7, -1]], WASH);
  },
  // trois blocs taillés
  stone(ctx) {
    pen(ctx, 1.1);
    poly(ctx, [[-7, 1], [-1, 1], [-1, 6], [-7, 6]], WASH);
    poly(ctx, [[0, 1], [6, 1], [6, 6], [0, 6]], WASH);
    poly(ctx, [[-4, -5], [3, -5], [3, 0], [-4, 0]], WASH);
  },
  // des pépites dans une coupelle
  gold(ctx) {
    pen(ctx, 1.1);
    ctx.beginPath(); ctx.arc(0, 2, 7, Math.PI, 0, true); ctx.closePath();
    ctx.fillStyle = WASH; ctx.fill(); ctx.stroke();
    for (const [px, py, r] of [[-2.6, 0.2, 2], [1.4, -0.6, 2.4], [3.6, 1.4, 1.5]]) {
      ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.stroke();
    }
  },
  // une peau tendue sur son cadre
  furs(ctx) {
    pen(ctx, 1.1);
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.bezierCurveTo(6, -6, 7, -1, 4, 3);
    ctx.bezierCurveTo(3, 6, -3, 6, -4, 3);
    ctx.bezierCurveTo(-7, -1, -6, -6, 0, -7);
    ctx.closePath(); ctx.fillStyle = WASH; ctx.fill(); ctx.stroke();
    line(ctx, 0, -4, 0, 4);
    line(ctx, -2.6, -1.5, 2.6, -1.5);
  },
  // un poisson, queue levée
  fish(ctx) {
    pen(ctx, 1.1);
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.quadraticCurveTo(0, -5.5, 5.5, 0);
    ctx.quadraticCurveTo(0, 5.5, -6, 0);
    ctx.closePath(); ctx.fillStyle = WASH; ctx.fill(); ctx.stroke();
    poly(ctx, [[5.5, 0], [8.5, -3.5], [8.5, 3.5]], WASH);
    ctx.beginPath(); ctx.arc(-3, -0.6, 0.8, 0, 7); ctx.fillStyle = PEN; ctx.fill();
  },
  // un coquillage et sa perle
  pearls(ctx) {
    pen(ctx, 1.1);
    ctx.beginPath(); ctx.arc(0, 3, 7, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = WASH; ctx.fill(); ctx.stroke();
    for (const a of [-0.6, 0, 0.6]) line(ctx, Math.sin(a) * 1.5, 3, Math.sin(a) * 6.5, -2.6);
    ctx.beginPath(); ctx.arc(0, 0.4, 1.8, 0, 7); ctx.fillStyle = '#f3ead5'; ctx.fill(); ctx.stroke();
  },
};

// ---------- aménagements ----------

export const IMPROVEMENT_GLYPH = {
  // des sillons labourés
  farm(ctx) {
    pen(ctx, 1.1);
    poly(ctx, [[-7, -4], [7, -4], [7, 5], [-7, 5]], 'rgba(150,160,96,0.3)');
    for (const yy of [-1.5, 1, 3.5]) line(ctx, -6, yy, 6, yy);
  },
  // le carreau de mine et ses deux pics
  mine(ctx) {
    pen(ctx, 1.1);
    poly(ctx, [[-7, 5], [-3.5, -3], [3.5, -3], [7, 5]], WASH);
    ctx.beginPath(); ctx.arc(0, 5, 3.2, Math.PI, 0); ctx.fillStyle = PEN; ctx.fill();
    line(ctx, -4.5, -5.5, 4.5, -1.5);
    line(ctx, 4.5, -5.5, -4.5, -1.5);
  },
  // la barrière du pâturage
  pasture(ctx) {
    pen(ctx, 1.1);
    for (const px of [-6, -1, 4]) line(ctx, px, -4, px, 5);
    line(ctx, -7.5, -1.5, 6, -1.5);
    line(ctx, -7.5, 2, 6, 2);
  },
  // la scie et les grumes
  sawmill(ctx) {
    pen(ctx, 1.1);
    ctx.beginPath(); ctx.arc(-3, 3, 3, 0, 7); ctx.fillStyle = WASH; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(3.5, 3, 3, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-7, -4);
    for (let i = 0; i < 7; i++) { ctx.lineTo(-7 + i * 2 + 1, -6.5); ctx.lineTo(-7 + i * 2 + 2, -4); }
    ctx.stroke();
  },
};

// ---------- troupes ----------
// On ne dessine pas vingt-deux figurines : on dessine douze MÉTIERS. Un
// arbalétrier et un archer tiennent le même rôle sur la planche.

export const UNIT_CLASS = {
  settler: 'settler', worker: 'worker', scout: 'scout',
  warrior: 'melee', swordsman: 'melee',
  musketman: 'gun', rifleman: 'gun', infantry: 'modern', mechInfantry: 'modern',
  archer: 'bow', crossbowman: 'bow',
  horseman: 'horse', knight: 'horse',
  tank: 'armor',
  catapult: 'siege', rocketArtillery: 'siege',
  galley: 'sail', caravel: 'sail', steamship: 'steam',
  fighter: 'air', bomber: 'air', nuke: 'missile',
};

export const UNIT_GLYPH = {
  // le chariot du colon
  settler(ctx) {
    pen(ctx, 1.2);
    ctx.beginPath(); ctx.arc(0, 0, 6.5, Math.PI, 0); ctx.stroke();
    line(ctx, -6.5, 0, 6.5, 0);
    for (const a of [-0.5, 0, 0.5]) line(ctx, Math.sin(a) * 6, -Math.cos(a) * 6 + 0.4, Math.sin(a) * 6, 0);
    ctx.beginPath(); ctx.arc(-4, 3.5, 2.2, 0, 7); ctx.arc(4, 3.5, 2.2, 0, 7); ctx.stroke();
  },
  // la pelle et la pioche croisées
  worker(ctx) {
    pen(ctx, 1.3);
    line(ctx, -5, 6, 4, -5);
    ctx.beginPath(); ctx.arc(4.6, -6, 2, 0, 7); ctx.stroke();
    line(ctx, 5, 6, -4.5, -4.5);
    ctx.beginPath(); ctx.moveTo(-7, -6.5); ctx.quadraticCurveTo(-4.5, -4, -2, -6.5); ctx.stroke();
  },
  // la longue-vue de l'éclaireur
  scout(ctx) {
    pen(ctx, 1.2);
    ctx.save(); ctx.rotate(-0.5);
    poly(ctx, [[-7, -2], [2, -3], [2, 3], [-7, 2]], WASH);
    poly(ctx, [[2, -3.6], [7.5, -4.6], [7.5, 4.6], [2, 3.6]], WASH);
    ctx.restore();
  },
  // l'épée et le bouclier
  melee(ctx) {
    pen(ctx, 1.2);
    poly(ctx, [[-6.5, -6], [0.5, -6], [0.5, 1], [-3, 6], [-6.5, 1]], WASH);
    line(ctx, 4.5, -7, 4.5, 4);
    line(ctx, 2, -3.5, 7, -3.5);
    poly(ctx, [[3.4, 4], [5.6, 4], [4.5, 7]], PEN);
  },
  // l'arc bandé
  bow(ctx) {
    pen(ctx, 1.3);
    ctx.beginPath(); ctx.arc(1, 0, 6.5, Math.PI * 0.62, Math.PI * 1.38, true); ctx.stroke();
    line(ctx, -3, -5.4, -3, 5.4);
    pen(ctx, 1);
    line(ctx, -3, 0, 7, 0);
    poly(ctx, [[7, 0], [4.5, -1.6], [4.5, 1.6]], PEN);
  },
  // le mousquet en faisceau
  gun(ctx) {
    pen(ctx, 1.3);
    line(ctx, -4, 7, 3, -6);
    line(ctx, 4, 7, -1, -2);
    pen(ctx, 1);
    line(ctx, 1.4, -6.4, 4.4, -5.6);
    ctx.beginPath(); ctx.moveTo(-5.5, 7); ctx.lineTo(5.5, 7); ctx.stroke();
  },
  // le casque du soldat moderne
  modern(ctx) {
    pen(ctx, 1.2);
    ctx.beginPath();
    ctx.moveTo(-7, 2); ctx.quadraticCurveTo(-7, -6.5, 0, -6.5);
    ctx.quadraticCurveTo(7, -6.5, 7, 2);
    ctx.lineTo(4, 2); ctx.lineTo(4, 4); ctx.lineTo(-4, 4); ctx.lineTo(-4, 2);
    ctx.closePath(); ctx.fillStyle = WASH; ctx.fill(); ctx.stroke();
  },
  // le cavalier : une tête de monture et sa lance
  horse(ctx) {
    pen(ctx, 1.2);
    poly(ctx, [[-3, 7], [-4, 0], [-7, -2], [-5, -6], [-1, -7], [2, -5], [2.5, -1], [1, 6]], WASH);
    pen(ctx, 1.3);
    line(ctx, 4, -7, 7, 7);
  },
  // le blindé
  armor(ctx) {
    pen(ctx, 1.2);
    poly(ctx, [[-7, 1], [-5, -2], [3, -2], [5, 1], [7, 1], [7, 4], [-7, 4]], WASH);
    poly(ctx, [[-2, -2], [-2, -5], [2, -5], [2, -2]], WASH);
    line(ctx, 2, -4, 8, -4);
  },
  // l'engin de siège
  siege(ctx) {
    pen(ctx, 1.2);
    line(ctx, -7, 4, 6, 4);
    line(ctx, -5, 4, 2, -6);
    line(ctx, 2, -6, 6, -4);
    ctx.beginPath(); ctx.arc(-4, 6, 2.2, 0, 7); ctx.arc(3, 6, 2.2, 0, 7); ctx.stroke();
  },
  // la nef à voile
  sail(ctx) {
    pen(ctx, 1.2);
    poly(ctx, [[-7, 2], [7, 2], [5, 6], [-5, 6]], WASH);
    line(ctx, 0, 2, 0, -7);
    poly(ctx, [[0.6, -6.5], [6, -1], [0.6, -1]], WASH);
    poly(ctx, [[-0.6, -5], [-5, -1], [-0.6, -1]], WASH);
  },
  // le vapeur et sa cheminée
  steam(ctx) {
    pen(ctx, 1.2);
    poly(ctx, [[-8, 1], [8, 1], [6, 5], [-6, 5]], WASH);
    poly(ctx, [[-4, 1], [-4, -2], [4, -2], [4, 1]], WASH);
    poly(ctx, [[-1.4, -2], [-1.4, -7], [1.4, -7], [1.4, -2]], WASH);
    pen(ctx, 1);
    ctx.beginPath(); ctx.arc(0, -8.6, 1.6, Math.PI * 0.9, Math.PI * 2.2); ctx.stroke();
  },
  // l'aéroplane vu de dessus
  air(ctx) {
    pen(ctx, 1.2);
    poly(ctx, [[0, -8], [1.6, -2], [7.5, 1], [7.5, 3], [1.6, 1.6], [1.2, 5], [3.4, 7], [3.4, 8],
      [0, 7], [-3.4, 8], [-3.4, 7], [-1.2, 5], [-1.6, 1.6], [-7.5, 3], [-7.5, 1], [-1.6, -2]], WASH);
  },
  // l'engin : un fuseau et ses ailerons
  missile(ctx) {
    pen(ctx, 1.2);
    poly(ctx, [[0, -8], [2.4, -3], [2.4, 4], [-2.4, 4], [-2.4, -3]], WASH);
    poly(ctx, [[-2.4, 2], [-5.5, 7], [-2.4, 6]], WASH);
    poly(ctx, [[2.4, 2], [5.5, 7], [2.4, 6]], WASH);
  },
};

export function unitGlyph(type) {
  return UNIT_GLYPH[UNIT_CLASS[type] || 'melee'] || UNIT_GLYPH.melee;
}

// ---------- la ville, bâtiment par bâtiment ----------
// Un édifice qu'on a payé doit se VOIR. On ne les dessine pas tous : seulement
// ceux qui changent la silhouette d'une ville dans l'imaginaire — le temple,
// le marché, la bibliothèque, l'aqueduc, le donjon, l'usine.

export const CITY_ART = {
  // une maison ordinaire : la matière dont une ville est faite
  house(ctx, w = 7, h = 7) {
    pen(ctx, 1);
    poly(ctx, [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], 'rgba(243,235,214,0.92)');
    poly(ctx, [[-w / 2 - 1.2, 0], [0, -h * 0.62], [w / 2 + 1.2, 0]], 'rgba(176,152,110,0.85)');
  },
  monument(ctx) { // l'obélisque
    pen(ctx, 1);
    poly(ctx, [[-2, 0], [-1.2, -13], [1.2, -13], [2, 0]], 'rgba(243,235,214,0.92)');
    poly(ctx, [[-3.4, 0], [3.4, 0], [3.4, 2], [-3.4, 2]], 'rgba(214,200,168,0.9)');
  },
  granary(ctx) { // le silo
    pen(ctx, 1);
    poly(ctx, [[-4, 0], [4, 0], [4, 9], [-4, 9]], 'rgba(243,235,214,0.92)');
    ctx.beginPath(); ctx.arc(0, 0, 4, Math.PI, 0); ctx.fillStyle = 'rgba(176,152,110,0.85)'; ctx.fill(); ctx.stroke();
  },
  library(ctx) { // le portique à colonnes
    pen(ctx, 1);
    poly(ctx, [[-8, -1], [8, -1], [8, 9], [-8, 9]], 'rgba(243,235,214,0.94)');
    for (const px of [-5.6, -1.9, 1.9, 5.6]) line(ctx, px, -1, px, 9);
    poly(ctx, [[-9.5, -1], [0, -7.5], [9.5, -1]], 'rgba(214,200,168,0.9)');
  },
  market(ctx) { // les étals et leur bâche
    pen(ctx, 1);
    poly(ctx, [[-9, 0], [9, 0], [9, 2], [-9, 2]], 'rgba(243,235,214,0.9)');
    ctx.beginPath();
    ctx.moveTo(-9, 0);
    for (let i = 0; i < 3; i++) { ctx.quadraticCurveTo(-9 + i * 6 + 3, -5, -9 + (i + 1) * 6, 0); }
    ctx.closePath(); ctx.fillStyle = 'rgba(190,160,112,0.8)'; ctx.fill(); ctx.stroke();
    for (const px of [-7, 7]) line(ctx, px, 2, px, 8);
  },
  aqueduct(ctx) { // les arches
    pen(ctx, 1);
    poly(ctx, [[-11, -4], [11, -4], [11, -1.5], [-11, -1.5]], 'rgba(243,235,214,0.94)');
    for (let i = 0; i < 3; i++) {
      const px = -7.3 + i * 7.3;
      ctx.beginPath();
      ctx.moveTo(px - 2.6, 8); ctx.lineTo(px - 2.6, 0);
      ctx.arc(px, 0, 2.6, Math.PI, 0);
      ctx.lineTo(px + 2.6, 8);
      ctx.stroke();
    }
  },
  castle(ctx) { // le donjon crénelé
    pen(ctx, 1.1);
    poly(ctx, [[-7, -2], [7, -2], [7, 10], [-7, 10]], 'rgba(228,218,194,0.95)');
    ctx.beginPath();
    for (let i = 0; i < 4; i++) { const px = -7 + i * 3.7; ctx.rect(px, -5, 2.4, 3); }
    ctx.fillStyle = 'rgba(228,218,194,0.95)'; ctx.fill(); ctx.stroke();
    poly(ctx, [[-2, 10], [-2, 4], [2, 4], [2, 10]], 'rgba(130,112,80,0.8)');
  },
  university(ctx) { // la tour à coupole
    pen(ctx, 1);
    poly(ctx, [[-5, 0], [5, 0], [5, 10], [-5, 10]], 'rgba(243,235,214,0.94)');
    ctx.beginPath(); ctx.arc(0, 0, 5, Math.PI, 0); ctx.fillStyle = 'rgba(190,172,132,0.9)'; ctx.fill(); ctx.stroke();
    line(ctx, 0, -5, 0, -8.5);
  },
  bank(ctx) { // la façade à fronton
    pen(ctx, 1);
    poly(ctx, [[-7, -1], [7, -1], [7, 9], [-7, 9]], 'rgba(243,235,214,0.94)');
    for (const px of [-4.4, 0, 4.4]) line(ctx, px, -1, px, 9);
    poly(ctx, [[-8.5, -1], [0, -6.5], [8.5, -1]], 'rgba(206,186,146,0.9)');
  },
  factory(ctx) { // la halle et sa cheminée
    pen(ctx, 1);
    poly(ctx, [[-9, 1], [5, 1], [5, 10], [-9, 10]], 'rgba(233,223,200,0.94)');
    ctx.beginPath();
    for (let i = 0; i < 3; i++) { const px = -9 + i * 4.7; ctx.moveTo(px, 1); ctx.lineTo(px + 2.3, -2.4); ctx.lineTo(px + 4.7, 1); }
    ctx.stroke();
    poly(ctx, [[6, -8], [9.5, -8], [9.5, 10], [6, 10]], 'rgba(180,160,124,0.9)');
    pen(ctx, 0.9);
    ctx.beginPath(); ctx.arc(7.8, -10.5, 2.2, Math.PI * 0.85, Math.PI * 2.3); ctx.stroke();
  },
  harbor(ctx) { // le quai et le mât
    pen(ctx, 1);
    poly(ctx, [[-9, 4], [9, 4], [9, 7], [-9, 7]], 'rgba(220,208,178,0.92)');
    line(ctx, 2, 4, 2, -8);
    poly(ctx, [[2.6, -7.4], [8, -2], [2.6, -2]], 'rgba(243,235,214,0.92)');
    ctx.beginPath(); ctx.arc(-5, 2, 2, 0, 7); ctx.stroke();
  },
  temple(ctx) { // le sanctuaire à degrés
    pen(ctx, 1);
    poly(ctx, [[-8, 9], [8, 9], [6, 5], [-6, 5]], 'rgba(228,218,194,0.95)');
    poly(ctx, [[-5, 5], [5, 5], [3.4, 1], [-3.4, 1]], 'rgba(238,230,208,0.95)');
    poly(ctx, [[-2.4, 1], [2.4, 1], [0, -4]], 'rgba(200,180,140,0.9)');
  },
};

// Ce qui mérite d'apparaître dans la silhouette d'une ville, et dans quel
// ordre : la ville montre d'abord ce qu'elle a de plus imposant.
export const CITY_BUILDING_ART = [
  ['castle', 'castle', 9],
  ['walls', null, 0],            // l'enceinte est dessinée à part
  ['factory', 'factory', 8],
  ['aqueduct', 'aqueduct', 7],
  ['university', 'university', 6],
  ['bank', 'bank', 5],
  ['library', 'library', 5],
  ['market', 'market', 4],
  ['granary', 'granary', 3],
  ['monument', 'monument', 3],
];
