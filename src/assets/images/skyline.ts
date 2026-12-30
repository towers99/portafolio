import type { Theme } from '../../contexts/ThemeContext';

/**
 * Paisaje pixel art de la portada: una ciudad de torres cuyas ventanas
 * encendidas siguen la sangría de un archivo de código.
 */
const COLORS = {
  dark: {
    star: '#8f94d6', orb: '#cfc6ff', orbShade: '#a99be8', halo: '#2a2560',
    far: '#141a38', mid: '#1a1f45', near: '#0f1329', ground: '#080b18', edge: '#2c3270',
    lights: ['#a98bff', '#6fb0ff', '#7c6be0', '#e6d9ff'],
  },
  light: {
    star: '#d9c9ee', orb: '#ffffff', orbShade: '#ebdcfb', halo: '#f1e6fb',
    far: '#e9def3', mid: '#d6c5ea', near: '#b9a2d8', ground: '#8f76b5', edge: '#f6eefc',
    lights: ['#7a4fe6', '#4a7dd6', '#9a78e8', '#ffffff'],
  },
} satisfies Record<Theme, unknown>;

export interface SkylineWindow {
  x: number;
  y: number;
  width: number;
  color: string;
}

const random = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

export function drawSkyline(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  theme: Theme,
  withSky: boolean,
): SkylineWindow[] {
  const c = COLORS[theme];
  const windows: SkylineWindow[] = [];
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  ctx.clearRect(0, 0, width, height);
  const next = random(77);
  // La ciudad ocupa la parte baja; el resto es cielo.
  const city = Math.min(height, 74);

  if (withSky) {
    // Las estrellas dejan libre la zona del texto para no ensuciar la lectura.
    const wide = width > 180;
    for (let i = 0; i < width / 4; i++) {
      const x = next();
      const y = next() * 0.75;
      const behindText = y > 0.07 && (wide ? x < 0.35 || (x < 0.7 && y < 0.66) : y < 0.64);
      if (!behindText) rect(x * width, y * height, 1, 1, c.star);
    }
    const radius = Math.min(21, width / 9);
    const cx = width * (wide ? 0.855 : 0.84);
    const cy = height * (wide ? 0.34 : 0.6);
    disc(rect, cx, cy, radius + 5, c.halo, true);
    disc(rect, cx, cy, radius, c.orb);
    disc(rect, cx - radius * 0.35, cy - radius * 0.2, radius * 0.24, c.orbShade);
    disc(rect, cx + radius * 0.3, cy + radius * 0.35, radius * 0.17, c.orbShade);
    disc(rect, cx + radius * 0.15, cy - radius * 0.5, radius * 0.11, c.orbShade);
  }

  // Montañas lejanas
  for (let x = 0; x < width; x++) {
    const ridge = Math.sin(x / 23) * 6 + Math.sin(x / 9 + 2) * 3 + Math.sin(x / 47) * 7;
    const h = city * 0.42 + ridge;
    rect(x, height - h, 1, h, c.far);
  }

  const tower = (x: number, w: number, h: number, color: string, roof: number, lit: boolean) => {
    const top = height - h;
    rect(x, top, w, h, color);
    if (roof < 0.45) {
      for (let i = 0; i <= w / 2 + 1; i++) rect(x - 1 + i, top - i * 2, w + 2 - i * 2, 2, color);
      rect(x + w / 2 - 0.5, top - w - 6, 1, 5, color);
    } else {
      rect(x - 1, top, w + 2, 2, color);
      for (let i = 0; i < w + 2; i += 3) rect(x - 1 + i, top - 2, 2, 2, color);
    }
    if (!lit) return;
    let indent = 0;
    for (let y = top + 6; y < height - 14; y += 3) {
      indent = Math.max(0, Math.min(3, indent + Math.round(next() * 2 - 0.9)));
      const room = w - 4 - indent;
      if (next() < 0.24 || room < 2) continue;
      const length = Math.max(1, Math.round(next() * room));
      const color = c.lights[Math.floor(next() * c.lights.length)];
      rect(x + 2 + indent, y, length, 1, color);
      windows.push({ x: Math.round(x + 2 + indent), y: Math.round(y), width: length, color });
    }
  };

  for (let x = -4; x < width; ) {
    const w = 8 + Math.floor(next() * 9);
    tower(x, w, city * (0.36 + next() * 0.36), c.mid, next(), next() > 0.35);
    x += w + 3 + Math.floor(next() * 12);
  }
  for (let x = 6; x < width; ) {
    const w = 11 + Math.floor(next() * 10);
    tower(x, w, city * (0.2 + next() * 0.32), c.near, next(), next() > 0.2);
    x += w + 10 + Math.floor(next() * 26);
  }

  // Bosque y suelo
  for (let x = -2; x < width; x += 3 + Math.floor(next() * 4)) {
    const h = 5 + next() * 8;
    for (let i = 0; i < h; i++) rect(x - Math.floor(i / 3), height - h - 2 + i, 1 + Math.floor(i / 3) * 2, 1, c.ground);
  }
  rect(0, height - 4, width, 4, c.ground);
  return windows;
}

function disc(
  rect: (x: number, y: number, w: number, h: number, color: string) => void,
  cx: number,
  cy: number,
  radius: number,
  color: string,
  dithered = false,
) {
  for (let y = -Math.ceil(radius); y <= radius; y++)
    for (let x = -Math.ceil(radius); x <= radius; x++) {
      if (x * x + y * y > radius * radius) continue;
      if (dithered && (x + y) % 2) continue;
      rect(Math.round(cx) + x, Math.round(cy) + y, 1, 1, color);
    }
}
