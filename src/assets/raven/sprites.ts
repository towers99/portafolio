/**
 * Sprites originales del cuervo.
 *
 * El personaje se compone por capas (cola y cuerpo, patas, cabeza, ojo, pico y
 * alas) sobre una rejilla de 44 x 40 píxeles. El contorno se calcula después a
 * partir de la silueta, así el cuervo conserva el mismo aspecto en cualquier pose.
 *
 * Leyenda de los mapas:
 *   d sombra   b plumaje   h brillo   v violeta   l violeta claro
 *   g pico     G pico claro   w blanco del ojo   p pupila   s patas
 */
import type { RavenPose, WingPose } from '../../types/raven.types';

export const SPRITE_WIDTH = 44;
export const SPRITE_HEIGHT = 40;
/** Punto del sprite que se apoya en la percha (entre las dos patas). */
export const SPRITE_FOOT = { x: 20, y: 35 };

export type Ink = 'd' | 'b' | 'h' | 'v' | 'l' | 'g' | 'G' | 'w' | 'p' | 's' | 'o';
type Grid = (Ink | null)[];

const HEAD = [
  '..b..bbbbb.......',
  '.bbbbhhhhbb......',
  '..bbhhbbbbbb.....',
  'bbbhbbbbbbbb.....',
  '.bbbbbbbbbbbg....',
  'bbbbbbbbbbbbGGg..',
  '.dbbbbbbbbbbgGGGg',
  '.ddbbbbbbbbb.....',
  '..dbbbbbbbb......',
  '..ddbbbbbb.......',
];
const BEAK_CLOSED = ['ggggg', 'gg...'];
const BEAK_OPEN = ['.....', 'gggg.', 'gg...'];

const BODY_STAND = [
  '..........bbbbbbb...',
  '........bbbbbbbbbb..',
  '.......bbbbbbbbbbbb.',
  '......bbbbbbbbbbbbb.',
  '.....bbbbbbbbbbbbhb.',
  '....dbbbbbbbbbbbhbb.',
  '...ddbbbbbbbbbbbbhb.',
  '..dddbbbbbbbbbbbbb..',
  '.dddddbbbbbbbbbbbb..',
  'vdddddddbbbbbbbbb...',
  'vvddd.dddddbbbb.....',
  '.vv.................',
];
const WING_FOLD = [
  '......hhhh..',
  '....hhhbbbh.',
  '...hbbbhbbbh',
  '..hbbhbbbhbb',
  '.hbbhbbhbbb.',
  '.vbhbbhbbb..',
  'vvvbvbbb....',
  '.vv.vv......',
];
const WING_PREEN = [
  '....hhhhh...',
  '..hhbbbbbh..',
  '.hbbbhbbbbh.',
  'hbbhbbbhbbb.',
  'vbbhbbhbbb..',
  'vvbvbbbb....',
  'l.vv.vv.....',
];
const WING_TYPE_A = [
  '.hhhh.......',
  'hbbbbhh.....',
  'bbbbbbbhhh..',
  '.bbvbbbbbbvv',
  '...vvbvvbvl.',
  '.....vv.v...',
];
const WING_TYPE_B = [
  '.hhhh.......',
  'hbbbbhh.....',
  'bbbbbbbhh...',
  '.bbvbbbbbhh.',
  '...vvbbbbbvv',
  '.....vv.vvl.',
  '........v...',
];
const BODY_FLY = [
  '..............bbbbb.....',
  '..........bbbbbbbbbbb...',
  '.......bbbbbbbbbbbbbbb..',
  '....ddbbbbbbbbbbbbbbbbb.',
  '.vddddddbbbbbbbbbbbbhbb.',
  'vvddddddddbbbbbbbbbhbb..',
  '.vvddd..ddddbbbbbbbb....',
  '...vv......ddddbb.......',
];

const emptyGrid = (): Grid => new Array<Ink | null>(SPRITE_WIDTH * SPRITE_HEIGHT).fill(null);

function put(grid: Grid, x: number, y: number, ink: Ink) {
  if (x >= 0 && y >= 0 && x < SPRITE_WIDTH && y < SPRITE_HEIGHT) grid[y * SPRITE_WIDTH + x] = ink;
}

function stamp(grid: Grid, rows: readonly string[], ox: number, oy: number) {
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const ink = row[x];
      if (ink !== '.') put(grid, ox + x, oy + y, ink as Ink);
    }
  });
}

/**
 * Ala extendida. Para cada píxel se calcula su posición dentro del ala
 * (u = a lo largo, v = a lo ancho) y se decide si pertenece a una pluma.
 * `angle` en grados: 90 arriba, 0 hacia atrás, -60 abajo.
 */
function spreadWing(
  grid: Grid,
  shoulder: { x: number; y: number },
  angle: number,
  length: number,
  far: boolean,
) {
  const a = (angle * Math.PI) / 180;
  const ux = -Math.cos(a);
  const uy = -Math.sin(a);
  // La cuerda del ala apunta hacia la cola.
  const vx = angle >= 0 ? -Math.abs(uy) * 0.95 - 0.1 : -1;
  const vy = angle >= 0 ? Math.abs(ux) * 0.9 + 0.1 : -0.12;
  const det = ux * vy - uy * vx || 0.001;

  for (let y = 0; y < SPRITE_HEIGHT; y++) {
    for (let x = 0; x < SPRITE_WIDTH; x++) {
      const px = x - shoulder.x;
      const py = y - shoulder.y;
      const u = (px * vy - py * vx) / det / length;
      const v = (ux * py - uy * px) / det;
      if (u < -0.08 || u > 1) continue;
      const feather = Math.floor(u * 6);
      const inFeather = u * 6 - feather;
      const chord = 10 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, u), 3))) + 1;
      const edge = chord - (inFeather > 0.72 ? 2.4 : 0);
      if (v < -0.6 || v > edge) continue;
      let ink: Ink = 'b';
      if (far) ink = v > edge - 1.6 ? 'v' : 'd';
      else if (v < 0.9) ink = 'h';
      else if (v > edge - 1.5) ink = u > 0.55 ? 'l' : 'v';
      else if (v > edge - 3) ink = 'v';
      else if (v > 3.4 && v < 4.4) ink = 'h';
      put(grid, x, y, ink);
    }
  }
}

/** Ángulos del ala en las ocho fases del aleteo: bajada rápida, subida lenta. */
const FLAP_ANGLES = [78, 58, 24, 4, -62, -78, 8, 46];
const FLAP_LENGTH = [16, 17, 17, 15, 15, 14, 12, 15];
export const FLAP_FRAMES = FLAP_ANGLES.length;

function drawWing(grid: Grid, wing: WingPose, shoulder: { x: number; y: number }) {
  if (typeof wing === 'number') {
    const f = wing % FLAP_FRAMES;
    spreadWing(grid, shoulder, FLAP_ANGLES[f], FLAP_LENGTH[f], false);
    return;
  }
  const { x, y } = shoulder;
  switch (wing) {
    case 'fold':
      return stamp(grid, WING_FOLD, x - 10, y - 1);
    case 'preen':
      return stamp(grid, WING_PREEN, x - 11, y - 2);
    case 'typeA':
      return stamp(grid, WING_TYPE_A, x - 3, y + 1);
    case 'typeB':
      return stamp(grid, WING_TYPE_B, x - 3, y + 1);
    case 'wave0':
      return spreadWing(grid, shoulder, 40, 14, false);
    case 'wave1':
      return spreadWing(grid, shoulder, 62, 15, false);
    case 'wave2':
      return spreadWing(grid, shoulder, 84, 15, false);
  }
}

function drawEye(grid: Grid, pose: RavenPose, hx: number, hy: number) {
  const ex = hx + 6;
  const ey = hy + 1;
  switch (pose.eye) {
    case 'blink':
    case 'asleep':
      for (let i = 0; i < 5; i++) put(grid, ex + i, ey + 3, 'l');
      if (pose.eye === 'asleep') put(grid, ex - 1, ey + 2, 'l');
      return;
    case 'happy':
      for (const [x, y] of [[0, 3], [0, 2], [1, 2], [1, 1], [2, 1], [3, 1], [3, 2], [4, 2], [4, 3]]) put(grid, ex + x, ey + y, 'w');
      return;
    default: {
      const top = pose.eye === 'wide' ? -1 : 0;
      for (let y = top; y < 5; y++)
        for (let x = 0; x < 5; x++) {
          const corner = (y === top || y === 4) && (x === 0 || x === 4);
          if (!corner) put(grid, ex + x, ey + y, 'w');
        }
      const gy = Math.max(-1, Math.min(1, Math.round(pose.gaze.y)));
      // En diagonal la pupila se fundiría con el plumaje: manda la vertical.
      const gx = gy ? 0 : Math.max(-1, Math.min(1, Math.round(pose.gaze.x)));
      for (let y = 0; y < 3; y++)
        for (let x = 0; x < 3; x++) put(grid, ex + 1 + gx + x, ey + 1 + gy + y, 'p');
      // Reflejo que da vida a la mirada.
      put(grid, ex + 1 + gx, ey + 1 + gy, 'w');
    }
  }
}

function drawHead(grid: Grid, pose: RavenPose, hx: number, hy: number) {
  stamp(grid, HEAD, hx, hy);
  stamp(grid, pose.beakOpen ? BEAK_OPEN : BEAK_CLOSED, hx + 12, hy + 7);
  drawEye(grid, pose, hx, hy);
}

function addOutline(grid: Grid): Grid {
  const out = grid.slice();
  for (let y = 0; y < SPRITE_HEIGHT; y++)
    for (let x = 0; x < SPRITE_WIDTH; x++) {
      if (grid[y * SPRITE_WIDTH + x]) continue;
      const near =
        (x > 0 && grid[y * SPRITE_WIDTH + x - 1]) ||
        (x < SPRITE_WIDTH - 1 && grid[y * SPRITE_WIDTH + x + 1]) ||
        (y > 0 && grid[(y - 1) * SPRITE_WIDTH + x]) ||
        (y < SPRITE_HEIGHT - 1 && grid[(y + 1) * SPRITE_WIDTH + x]);
      if (near && near !== 's') out[y * SPRITE_WIDTH + x] = 'o';
    }
  return out;
}

/** Compone una pose completa y devuelve la rejilla de tintas. */
export function composeRaven(pose: RavenPose): Grid {
  const grid = emptyGrid();

  if (pose.body === 'fly') {
    const bx = 8;
    const by = 20;
    const shoulder = { x: bx + 16, y: by + 2 };
    if (typeof pose.wing === 'number') {
      const f = pose.wing % FLAP_FRAMES;
      spreadWing(grid, { x: shoulder.x + 3, y: shoulder.y }, FLAP_ANGLES[f] + 14, FLAP_LENGTH[f] - 3, true);
    }
    stamp(grid, BODY_FLY, bx, by);
    // Patas recogidas.
    [14, 17].forEach((x) => {
      put(grid, bx + x, by + 8, 's');
      put(grid, bx + x - 1, by + 9, 's');
    });
    drawHead(grid, pose, bx + 14 + pose.head.x, by - 6 + pose.head.y);
    drawWing(grid, pose.wing, shoulder);
    return addOutline(grid);
  }

  const drop = pose.crouch;
  const by = 21 + drop;
  const bx = 7;
  // Patas: se acortan cuando el cuerpo baja.
  [bx + 11, bx + 15].forEach((x) => {
    for (let y = by + 10; y < SPRITE_FOOT.y; y++) put(grid, x, y, 's');
    for (let i = -1; i <= 2; i++) put(grid, x + i, SPRITE_FOOT.y - 1, 's');
  });
  if (typeof pose.wing === 'string' && pose.wing.startsWith('wave')) {
    stamp(grid, BODY_STAND, bx, by);
    drawHead(grid, pose, bx + 9 + pose.head.x, by - 8 + pose.head.y);
    drawWing(grid, pose.wing, { x: bx + 13, y: by + 3 });
    return addOutline(grid);
  }
  if (typeof pose.wing === 'number') {
    const f = pose.wing % FLAP_FRAMES;
    spreadWing(grid, { x: bx + 16, y: by + 3 }, FLAP_ANGLES[f] + 14, FLAP_LENGTH[f] - 3, true);
  }
  stamp(grid, BODY_STAND, bx, by);
  drawWing(grid, pose.wing, { x: bx + 13, y: by + 3 });
  drawHead(grid, pose, bx + 9 + pose.head.x, by - 8 + pose.head.y);
  return addOutline(grid);
}

export type RavenPalette = Record<Ink, string>;

const BASE: RavenPalette = {
  o: '#07060f',
  d: '#110f1e',
  b: '#1d1a30',
  h: '#3b3560',
  v: '#6a46d6',
  l: '#a98bff',
  g: '#565272',
  G: '#8a86a8',
  w: '#f6f1ff',
  p: '#150d2e',
  s: '#625d80',
};

/** El plumaje no cambia; solo el contorno, para que se recorte sobre cada fondo. */
export const RAVEN_PALETTES: Record<'dark' | 'light', RavenPalette> = {
  dark: { ...BASE, o: '#6d5cb8' },
  light: BASE,
};
