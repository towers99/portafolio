/**
 * Ilustraciones pixel art de los proyectos, en una rejilla de 96 x 54.
 * Los colores son tokens del tema, así cada escena cambia entre claro y oscuro.
 */
import type { ProjectId } from '../../types/project.types';

export const ART_WIDTH = 96;
export const ART_HEIGHT = 54;

export type ArtInk = 'sky' | 'back' | 'wall' | 'dark' | 'wood' | 'woodLight' | 'paper' | 'violet' | 'lilac' | 'blue' | 'mint' | 'gold' | 'rose';
export type ArtRect = [x: number, y: number, w: number, h: number, ink: ArtInk];

const disc = (cx: number, cy: number, r: number, ink: ArtInk): ArtRect[] => {
  const rects: ArtRect[] = [];
  for (let y = -r; y <= r; y++) {
    const half = Math.floor(Math.sqrt(r * r + r * 0.6 - y * y));
    rects.push([cx - half, cy + y, half * 2 + 1, 1, ink]);
  }
  return rects;
};

/** Dibuja un mapa de caracteres. */
const sprite = (ox: number, oy: number, rows: string[], inks: Record<string, ArtInk>): ArtRect[] =>
  rows.flatMap((row, y) =>
    [...row].flatMap((char, x): ArtRect[] => (inks[char] ? [[ox + x, oy + y, 1, 1, inks[char]]] : [])),
  );

const monitoring = (): ArtRect[] => {
  const pulse = [0, 0, 0, -1, 0, 0, 2, -9, 7, -2, 0, 0, 0, -1, -2, -1, 0, 0, 1, -7, 5, 0, 0, 0, -1, 0, 0, 0];
  const beam: ArtRect[] = [];
  for (let i = 0; i < 40; i++) {
    const spread = Math.floor(i / 5);
    beam.push([30 + i, 14 - spread + Math.floor(i / 8), 1, 2 + spread * 2, 'back']);
  }
  return [
    ...beam,
    ...[8, 40, 52, 78, 88].map((x, i): ArtRect => [x, 5 + ((i * 7) % 11), 1, 1, 'lilac']),
    // Torre de vigilancia
    [14, 22, 15, 32, 'wall'], [12, 20, 19, 3, 'dark'], [16, 10, 11, 10, 'dark'], [18, 12, 7, 6, 'gold'],
    [20, 13, 3, 4, 'paper'], [14, 8, 15, 2, 'wall'], [16, 6, 11, 2, 'wall'], [18, 4, 7, 2, 'wall'], [21, 1, 1, 3, 'violet'],
    [20, 28, 3, 5, 'dark'], [20, 38, 3, 5, 'dark'], [15, 25, 3, 1, 'dark'], [25, 34, 3, 1, 'dark'], [15, 46, 3, 1, 'dark'],
    // Panel con el pulso de los sitios
    [42, 21, 48, 28, 'dark'], [43, 22, 46, 26, 'sky'], [43, 22, 46, 4, 'wall'],
    [45, 23, 2, 2, 'rose'], [48, 23, 2, 2, 'gold'], [51, 23, 2, 2, 'mint'],
    [45, 44, 42, 1, 'back'], [45, 38, 42, 1, 'back'], [45, 32, 42, 1, 'back'],
    ...pulse.flatMap((d, i): ArtRect[] => {
      const previous = i ? pulse[i - 1] : 0;
      const top = Math.min(d, previous);
      return [[46 + Math.round(i * 1.45), 37 + top, 2, Math.abs(d - previous) + 1, i > 5 && i < 10 ? 'lilac' : 'violet']];
    }),
    [0, 51, 96, 3, 'dark'],
  ];
};

const invoicing = (): ArtRect[] => [
  [0, 46, 96, 8, 'wood'], [0, 46, 96, 1, 'woodLight'], [0, 50, 96, 1, 'dark'],
  // Pergamino
  [30, 6, 38, 41, 'dark'], [31, 7, 36, 39, 'paper'], [27, 3, 44, 6, 'dark'], [28, 4, 42, 4, 'woodLight'], [28, 6, 42, 1, 'wood'],
  [27, 43, 44, 6, 'dark'], [28, 44, 42, 4, 'woodLight'], [28, 46, 42, 1, 'wood'],
  [35, 12, 14, 2, 'violet'], [57, 12, 6, 2, 'blue'],
  ...[18, 22, 26, 30].flatMap((y, i): ArtRect[] => [
    [35, y, 12 + ((i * 5) % 9), 1, 'wall'], [58, y, 5, 1, 'wall'],
  ]),
  [35, 34, 28, 1, 'dark'], [50, 37, 13, 2, 'dark'],
  // Sello
  ...disc(39, 38, 4, 'violet'), [38, 36, 1, 5, 'lilac'], [40, 36, 1, 5, 'lilac'],
  // Pluma y tintero
  [78, 36, 11, 10, 'dark'], [79, 37, 9, 8, 'blue'], [81, 34, 5, 3, 'dark'],
  ...sprite(80, 12, [
    '........vv..', '......vvvl..', '.....vvvlv..', '....vvvlvv..', '...vvvlvvv..', '...vvvlvv...', '..vvvlvvv...', '..vv.lvv....',
    '..vvlvvv....', '.vvvlvv.....', '.vvlv.......', '.vvlvv......', '..lvv.......', '..lv........', '..l.........', '.ll.........',
    '.l..........', '.l..........', '.l..........', '.l..........', '.l..........', '.l..........',
  ], { v: 'violet', l: 'lilac' }),
  // Monedas
  ...[0, 1, 2].flatMap((i): ArtRect[] => [[8, 42 - i * 3, 11, 3, 'dark'], [9, 42 - i * 3, 9, 2, 'gold']]),
  [16, 43, 9, 3, 'dark'], [17, 43, 7, 2, 'gold'],
];

const clothing = (): ArtRect[] => {
  const cloak: ArtRect[] = [];
  for (let i = 0; i < 28; i++) {
    const half = 4 + Math.floor(i * 0.36);
    cloak.push([24 - half, 16 + i, half * 2 + 1, 1, 'violet']);
    cloak.push([24 - half, 16 + i, 1, 1, 'lilac']);
    if (i > 5) cloak.push([24 + Math.floor(half / 2), 16 + i, 1, 1, 'dark'], [24 - Math.floor(half / 2), 16 + i, 1, 1, 'dark']);
  }
  return [
    [0, 48, 96, 6, 'wood'], [0, 48, 96, 1, 'woodLight'],
    [4, 6, 88, 2, 'woodLight'], [4, 8, 88, 1, 'dark'], [8, 9, 1, 39, 'wood'], [88, 9, 1, 39, 'wood'],
    // Capa con capucha
    [24, 9, 1, 3, 'gold'], ...disc(24, 15, 5, 'violet'), ...disc(24, 16, 3, 'dark'), ...cloak, [22, 21, 5, 2, 'gold'],
    // Camisa
    [51, 9, 1, 4, 'gold'], [45, 13, 13, 2, 'gold'],
    [44, 15, 15, 24, 'paper'], [38, 16, 7, 6, 'paper'], [58, 16, 7, 6, 'paper'], [37, 20, 5, 6, 'paper'], [61, 20, 5, 6, 'paper'],
    [49, 15, 5, 3, 'dark'], [51, 18, 1, 21, 'blue'], [44, 28, 15, 2, 'blue'], [54, 32, 3, 4, 'lilac'],
    // Sombrero sobre un pedestal
    [72, 36, 13, 12, 'wall'], [70, 34, 17, 3, 'dark'], [69, 31, 19, 3, 'violet'], [73, 26, 11, 5, 'violet'], [73, 29, 11, 2, 'gold'],
    [75, 21, 8, 5, 'violet'], [77, 17, 6, 4, 'violet'], [80, 14, 5, 3, 'violet'], [73, 26, 1, 3, 'lilac'], [75, 21, 1, 5, 'lilac'], [77, 17, 1, 4, 'lilac'],
    [75, 40, 7, 1, 'lilac'], [76, 42, 5, 1, 'lilac'],
  ];
};

const inventory = (): ArtRect[] => {
  const chest = (x: number, y: number): ArtRect[] => [
    [x, y, 16, 11, 'dark'], [x + 1, y + 1, 14, 4, 'woodLight'], [x + 1, y + 6, 14, 4, 'wood'], [x + 6, y + 4, 4, 4, 'gold'], [x + 7, y + 5, 2, 2, 'dark'],
    [x + 3, y + 1, 1, 9, 'gold'], [x + 12, y + 1, 1, 9, 'gold'],
  ];
  const potion = (x: number, y: number, ink: ArtInk): ArtRect[] => [
    [x + 2, y, 3, 2, 'woodLight'], [x + 2, y + 2, 3, 2, 'paper'], ...disc(x + 3, y + 7, 3, 'paper'), [x + 1, y + 7, 5, 3, ink], [x + 1, y + 6, 1, 2, 'paper'],
  ];
  const box = (x: number, y: number, ink: ArtInk): ArtRect[] => [
    [x, y, 11, 10, 'dark'], [x + 1, y + 1, 9, 8, ink], [x + 4, y + 1, 3, 8, 'paper'], [x + 1, y + 4, 9, 1, 'dark'],
  ];
  const shelf = (y: number): ArtRect[] => [[6, y, 84, 2, 'woodLight'], [6, y + 2, 84, 1, 'dark']];
  return [
    [6, 2, 84, 50, 'back'], [4, 1, 3, 53, 'wood'], [89, 1, 3, 53, 'wood'],
    ...shelf(17), ...shelf(34), ...shelf(50),
    ...chest(11, 6), ...potion(32, 6, 'violet'), ...potion(41, 6, 'blue'), ...potion(50, 6, 'mint'), ...box(62, 7, 'blue'), ...box(75, 7, 'violet'),
    ...box(11, 24, 'violet'), ...box(23, 24, 'rose'), ...chest(39, 23), ...potion(61, 23, 'rose'), ...potion(70, 23, 'violet'),
    // Hueco vacío: el aviso de existencias bajas
    [79, 26, 8, 8, 'dark'], [80, 27, 6, 6, 'gold'], [82, 28, 2, 3, 'dark'], [82, 32, 2, 1, 'dark'],
    ...potion(11, 39, 'mint'), ...potion(20, 39, 'gold'), ...box(32, 40, 'blue'), ...box(44, 40, 'violet'), ...chest(66, 39),
  ];
};

const menu = (): ArtRect[] => {
  const qr = ['xxx.x.xxx', 'x.x..xx.x', 'xxx.x.xxx', '...xx.x..', 'x.xx.x.xx', '.x..xx.x.', 'xxx.x..xx', 'x.x..xx..', 'xxx.xx.xx'];
  const steam = (x: number, y: number): ArtRect[] =>
    [0, 1, 1, 0, 0, 1, 1].map((shift, i): ArtRect => [x + shift * 2, y + i * 2, 2, 2, 'lilac']);
  return [
    [0, 42, 96, 12, 'wood'], [0, 42, 96, 1, 'woodLight'], [0, 47, 96, 1, 'dark'],
    // Farol
    [12, 0, 1, 9, 'dark'], [7, 9, 11, 2, 'dark'], [8, 11, 9, 9, 'gold'], [11, 13, 3, 5, 'paper'], [7, 20, 11, 2, 'dark'],
    // Plato humeante
    ...steam(27, 8), ...steam(35, 5), ...steam(43, 8),
    [21, 27, 32, 3, 'dark'], [22, 28, 30, 2, 'rose'], [26, 26, 5, 2, 'mint'], [35, 25, 6, 3, 'gold'], [44, 26, 4, 2, 'mint'],
    [20, 30, 34, 2, 'paper'], [21, 32, 32, 3, 'violet'], [23, 35, 28, 3, 'violet'], [27, 38, 20, 2, 'violet'], [31, 40, 12, 2, 'dark'],
    [24, 33, 26, 1, 'lilac'],
    // Teléfono con la carta
    [64, 8, 21, 36, 'dark'], [65, 9, 19, 34, 'wall'], [66, 11, 17, 29, 'paper'], [72, 41, 5, 1, 'lilac'],
    ...sprite(70, 14, qr, { x: 'dark' }),
    [68, 26, 9, 1, 'violet'], [79, 26, 2, 1, 'blue'], [68, 29, 7, 1, 'wall'], [79, 29, 2, 1, 'blue'], [68, 32, 10, 1, 'wall'], [79, 32, 2, 1, 'blue'], [68, 35, 6, 1, 'wall'], [79, 35, 2, 1, 'blue'],
  ];
};

const remote = (): ArtRect[] => {
  const computer = (x: number, ink: ArtInk): ArtRect[] => [
    [x, 18, 25, 20, 'dark'], [x + 1, 19, 23, 18, 'wall'], [x + 3, 21, 19, 13, 'sky'],
    [x + 5, 23, 8, 1, ink], [x + 7, 25, 11, 1, 'lilac'], [x + 7, 27, 6, 1, ink], [x + 5, 29, 9, 1, 'lilac'], [x + 5, 31, 4, 1, ink],
    [x + 9, 38, 7, 4, 'dark'], [x + 4, 42, 17, 2, 'dark'],
  ];
  const ring: ArtRect[] = [];
  for (let a = 0; a < 360; a += 5) {
    const cos = Math.cos((a * Math.PI) / 180);
    const sin = Math.sin((a * Math.PI) / 180);
    ring.push([Math.round(47 + cos * 9), Math.round(27 + sin * 17), 2, 2, 'violet']);
    if (a % 15 === 0) ring.push([Math.round(47 + cos * 6), Math.round(27 + sin * 13), 2, 2, 'lilac']);
    if (a % 30 === 0) ring.push([Math.round(47 + cos * 3), Math.round(27 + sin * 7), 1, 1, 'blue']);
  }
  return [
    ...[6, 20, 34, 64, 76, 90].map((x, i): ArtRect => [x, 4 + ((i * 5) % 10), 1, 1, 'lilac']),
    [0, 44, 96, 10, 'wall'], [0, 44, 96, 1, 'violet'],
    ...computer(6, 'mint'), ...computer(65, 'blue'), ...ring,
    // Paquetes de datos que cruzan el portal
    ...[33, 37, 57, 61].map((x, i): ArtRect => [x, 26 + (i % 2) * 2, 2, 2, i < 2 ? 'mint' : 'blue']),
    // Puntero compartido
    ...sprite(80, 28, ['x....', 'xx...', 'xxx..', 'xxxx.', 'xx...', '.x...'], { x: 'paper' }),
    [28, 50, 40, 1, 'dark'], [36, 47, 24, 1, 'dark'],
  ];
};

const scenes: Record<ProjectId, () => ArtRect[]> = { monitoring, invoicing, clothing, inventory, menu, remote };

export const projectArt = (id: ProjectId) => scenes[id]();
