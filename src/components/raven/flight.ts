import type { Point } from '../../types/raven.types';

export interface Flight {
  from: Point;
  fromScale: number;
  startedAt: number;
  duration: number;
  /** Altura del arco sobre la línea recta. */
  lift: number;
  hop: boolean;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

export function planFlight(from: Point, fromScale: number, to: Point, now: number, hop: boolean): Flight {
  const distance = Math.hypot(to.x - from.x, to.y - from.y);
  return {
    from,
    fromScale,
    startedAt: now,
    duration: hop ? clamp(distance * 2.6, 420, 800) : clamp(700 + distance * 1.35, 950, 2300),
    lift: hop ? clamp(distance * 0.3, 26, 60) : clamp(distance * 0.28, 50, 190),
    hop,
  };
}

/**
 * Curva cuadrática hacia un destino que puede moverse (la página hace scroll
 * durante el vuelo), con un leve balanceo que se apaga al aterrizar.
 */
export function flightPosition(flight: Flight, to: Point, now: number) {
  const progress = clamp((now - flight.startedAt) / flight.duration, 0, 1);
  const t = easeInOut(progress);
  const control = {
    x: (flight.from.x + to.x) / 2,
    y: Math.min(flight.from.y, to.y) - flight.lift,
  };
  const inv = 1 - t;
  const sway = flight.hop ? 0 : Math.sin(progress * Math.PI * 5) * 5 * Math.sin(progress * Math.PI);
  return {
    progress,
    x: inv * inv * flight.from.x + 2 * inv * t * control.x + t * t * to.x,
    y: inv * inv * flight.from.y + 2 * inv * t * control.y + t * t * to.y + sway,
  };
}
