/** Escritorio del cuervo, dibujado píxel a píxel sobre una rejilla de 84 x 66. */
import type { Theme } from '../../contexts/ThemeContext';

export const DESK_WIDTH = 84;
export const DESK_HEIGHT = 66;
/** Donde se apoyan las patas del cuervo sobre el taburete. */
export const DESK_SEAT = { x: 21, y: 51 };

export type ScreenMode = 'coding' | 'away' | 'asleep';

const COLORS = {
  dark: {
    outline: '#2a2350', wood: '#4b3a72', woodLight: '#6d57a0', woodDark: '#35285a',
    shell: '#262b47', shellLight: '#3f4770', screen: '#0c1030', key: '#8d93c4',
    mug: '#8f6bff', mugDark: '#6440cf', steam: '#c9c3ee', book: '#3f6fc4', book2: '#a44f86',
    code: ['#a98bff', '#6fb0ff', '#7fe0c8', '#f0b6e6', '#7c82ad'], brass: '#d8b46a', floor: '#6d5cb8',
  },
  light: {
    outline: '#3b2f5c', wood: '#a98cc4', woodLight: '#cbb3df', woodDark: '#8468a3',
    shell: '#e9e3f3', shellLight: '#ffffff', screen: '#1b1740', key: '#ffffff',
    mug: '#7a4fe6', mugDark: '#5a34bb', steam: '#9a8cb8', book: '#4a7dd6', book2: '#c2609c',
    code: ['#b79cff', '#7fb8ff', '#8ce8d2', '#f6c0ec', '#8d8fc0'], brass: '#b98a35', floor: '#8468a3',
  },
} satisfies Record<Theme, unknown>;

/** Cada línea: sangría y tramos [color, longitud]. */
const CODE: [number, [number, number][]][] = [
  [0, [[0, 4], [1, 5], [4, 2]]],
  [2, [[3, 3], [4, 1], [2, 6]]],
  [2, [[0, 5], [1, 4]]],
  [4, [[2, 7], [4, 2]]],
  [4, [[3, 2], [1, 6], [4, 1]]],
  [2, [[4, 2]]],
  [0, [[4, 1]]],
  [0, [[4, 9]]],
  [0, [[0, 3], [3, 6]]],
  [2, [[1, 4], [2, 3], [4, 2]]],
  [2, [[0, 6], [1, 3]]],
  [0, [[4, 1]]],
];
const lineLength = (index: number) => CODE[index][1].reduce((sum, [, n]) => sum + n + 1, 0);

const GLYPHS = [
  ['..x', '.x.', 'x..', '.x.', '..x'],
  ['x..', '.x.', '..x', '.x.', 'x..'],
  ['..x', '..x', '.x.', 'x..', 'x..'],
  ['.xx', '.x.', 'x..', '.x.', '.xx'],
  ['xx.', '.x.', '..x', '.x.', 'xx.'],
];

export function drawDesk(ctx: CanvasRenderingContext2D, theme: Theme, mode: ScreenMode, frame: number) {
  const c = COLORS[theme];
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  ctx.clearRect(0, 0, DESK_WIDTH, DESK_HEIGHT);

  // Taburete
  rect(12, 51, 19, 1, c.outline);
  rect(11, 52, 21, 3, c.wood);
  rect(11, 52, 21, 1, c.woodLight);
  rect(12, 55, 19, 1, c.outline);
  rect(14, 56, 2, 9, c.woodDark);
  rect(27, 56, 2, 9, c.woodDark);
  rect(16, 60, 11, 1, c.woodDark);

  // Mesa
  rect(31, 45, 52, 1, c.outline);
  rect(30, 46, 54, 3, c.wood);
  rect(30, 46, 54, 1, c.woodLight);
  rect(31, 49, 52, 1, c.outline);
  rect(34, 50, 3, 15, c.woodDark);
  rect(62, 50, 19, 15, c.wood);
  rect(62, 50, 1, 15, c.outline);
  rect(80, 50, 1, 15, c.outline);
  rect(64, 52, 15, 5, c.woodDark);
  rect(64, 59, 15, 5, c.woodDark);
  rect(70, 54, 3, 1, c.brass);
  rect(70, 61, 3, 1, c.brass);
  rect(8, 65, 76, 1, c.floor);

  // Libros que levantan la pantalla
  rect(50, 43, 20, 2, c.book);
  rect(52, 41, 17, 2, c.book2);
  rect(53, 43, 1, 2, c.brass);
  rect(66, 41, 1, 2, c.brass);

  // Monitor
  rect(47, 18, 28, 22, c.outline);
  rect(48, 19, 26, 20, c.shell);
  rect(48, 19, 26, 1, c.shellLight);
  rect(50, 21, 22, 15, c.screen);
  rect(58, 40, 6, 1, c.outline);
  rect(71, 37, 1, 1, mode === 'asleep' ? c.brass : c.code[2]);

  // Teclado
  rect(32, 43, 14, 2, c.shell);
  const pressed = mode === 'coding' ? frame % 6 : -1;
  for (let i = 0; i < 6; i++) if (i !== pressed) rect(33 + i * 2, 43, 1, 1, c.key);

  // Taza y vapor
  rect(76, 40, 5, 5, c.mug);
  rect(76, 40, 5, 1, c.mugDark);
  rect(80, 41, 2, 1, c.mug);
  rect(82, 41, 1, 3, c.mug);
  rect(80, 43, 2, 1, c.mug);
  for (let i = 0; i < 3; i++) {
    const rise = (frame / 3 + i * 3) % 9;
    ctx.globalAlpha = 0.7 * (1 - rise / 9);
    rect(77 + i + (Math.floor(rise / 2) % 2), 38 - Math.floor(rise), 1, 2, c.steam);
  }
  ctx.globalAlpha = 1;

  if (mode === 'coding') drawCode(rect, c.code, frame);
  else if (mode === 'away') {
    rect(52, 23, 3, 1, c.code[0]);
    if (frame % 10 < 5) rect(57, 22, 2, 3, c.code[1]);
  } else {
    // Salvapantallas: una luna.
    ['..xxx..', '.xxx...', 'xxx....', 'xxx....', 'xxx...x', '.xxxxx.', '..xxx..'].forEach((row, y) =>
      [...row].forEach((bit, x) => bit === 'x' && rect(57 + x, 25 + y, 1, 1, c.code[0])),
    );
  }

  if (mode === 'coding') {
    // Fragmentos de código que escapan de la pantalla.
    for (let i = 0; i < 2; i++) {
      const life = (frame + i * 21) % 42;
      const glyph = GLYPHS[(Math.floor((frame + i * 21) / 42) * 2 + i) % GLYPHS.length];
      if (life > 26) continue;
      ctx.globalAlpha = Math.min(1, (26 - life) / 14);
      glyph.forEach((row, y) =>
        [...row].forEach((bit, x) => {
          if (bit === 'x') rect(51 + i * 13 + x, 12 - Math.floor(life / 2) + y, 1, 1, c.code[i]);
        }),
      );
      ctx.globalAlpha = 1;
    }
  }
}

function drawCode(
  rect: (x: number, y: number, w: number, h: number, color: string) => void,
  colors: string[],
  frame: number,
) {
  const rows = 6;
  const perLine = 11;
  const current = Math.floor(frame / perLine);
  const typed = ((frame % perLine) / (perLine - 2)) * 18;
  for (let row = 0; row < rows; row++) {
    const line = (((current - (rows - 1) + row) % CODE.length) + CODE.length) % CODE.length;
    const [indent, parts] = CODE[line];
    const limit = row === rows - 1 ? Math.min(typed, lineLength(line)) : 99;
    let x = 0;
    for (const [color, length] of parts) {
      const visible = Math.min(length, limit - x);
      if (visible > 0) rect(52 + indent + x, 22 + row * 2 + (row > 2 ? 1 : 0), Math.ceil(visible), 1, colors[color]);
      x += length + 1;
    }
    if (row === rows - 1) rect(52 + indent + Math.ceil(Math.min(limit, x)), 32, 1, 2, '#ffffff');
  }
}
