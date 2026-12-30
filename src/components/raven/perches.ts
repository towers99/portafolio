import { SPRITE_FOOT } from '../../assets/raven/sprites';
import type { SectionId } from '../../lib/sections';
import type { RavenPlace } from '../../types/raven.types';

/**
 * Puntos de aterrizaje. Cualquier elemento puede ser una percha:
 *   data-perch="projects"      sección a la que pertenece
 *   data-perch-x="0.8 0.5"     posiciones preferidas a lo ancho (0 a 1)
 *   data-perch-inset="0.2"     cuánto baja la percha, en em (para títulos)
 */
type Perch = Extract<RavenPlace, { kind: 'perch' }>;

const NAV_HEIGHT = 72;
const CONTENT = 'p, h1, h2, h3, h4, a, button, input, textarea, label, li, dt, dd, img, svg, canvas[data-solid]';

export function perchPoint(place: Perch) {
  const rect = place.element.getBoundingClientRect();
  const inset = Number(place.element.getAttribute('data-perch-inset') ?? 0);
  const drop = inset ? inset * parseFloat(getComputedStyle(place.element).fontSize) : 0;
  return { x: rect.left + rect.width * place.fraction, y: rect.top + drop };
}

export function isPerchVisible(place: Perch) {
  if (!place.element.isConnected) return false;
  const { y } = perchPoint(place);
  return y > NAV_HEIGHT + 12 && y < window.innerHeight - 8;
}

/** Comprueba que el cuerpo del cuervo no tape texto ni controles. */
function isClear(x: number, y: number, scale: number, perch: Element) {
  for (const dx of [-11, 0, 12]) {
    for (const dy of [-3, -12, -21]) {
      const stack = document.elementsFromPoint(x + dx * scale, y + dy * scale);
      const top = stack.find((element) => !element.closest('[data-raven-root]'));
      if (top && top !== perch && !top.contains(perch) && top.closest(CONTENT)) return false;
    }
  }
  return true;
}

export function findPerch(section: SectionId, scale: number, avoid?: RavenPlace): Perch | null {
  const minTop = NAV_HEIGHT + SPRITE_FOOT.y * 0.8 * scale;
  const candidates: { place: Perch; score: number }[] = [];

  document.querySelectorAll(`[data-perch="${section}"]`).forEach((element) => {
    if (avoid?.kind === 'perch' && avoid.element === element) return;
    const fractions = (element.getAttribute('data-perch-x') ?? '0.5 0.75 0.25').split(' ').map(Number);
    fractions.forEach((fraction, order) => {
      const place: Perch = { kind: 'perch', element, fraction, scale };
      const { x, y } = perchPoint(place);
      const margin = 16 * scale;
      if (y < minTop || y > window.innerHeight - 24) return;
      if (x < margin || x > document.documentElement.clientWidth - margin) return;
      if (!isClear(x, y, scale, element)) return;
      const distance = Math.abs(y - window.innerHeight * 0.45) / window.innerHeight;
      candidates.push({ place, score: distance + order * 0.12 + Math.random() * 0.15 });
    });
  });

  candidates.sort((a, b) => a.score - b.score);
  return candidates[0]?.place ?? null;
}
