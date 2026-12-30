import type { RavenEvent, RavenState } from '../../types/raven.types';

/**
 * Máquina de estados del cuervo. Una transición que no está en la tabla se
 * ignora, y así dos animaciones nunca compiten por el mismo personaje.
 * `RESUME` significa "vuelve al estado anterior a la interacción".
 */
const RESUME = 'RESUME';
type Target = RavenState | typeof RESUME;

const TRANSITIONS: Record<RavenState, Partial<Record<RavenEvent, Target>>> = {
  idle: {
    TAKE_OFF: 'flying',
    START_CODING: 'coding',
    FALL_ASLEEP: 'sleeping',
    POKE: 'interacting',
  },
  coding: {
    TAKE_OFF: 'flying',
    TAKE_BREAK: 'idle',
    FALL_ASLEEP: 'sleeping',
    POKE: 'interacting',
  },
  flying: { LAND_ON_PERCH: 'perched', LAND_AT_DESK: 'coding' },
  perched: { TAKE_OFF: 'flying', POKE: 'interacting', LAND_AT_DESK: 'coding' },
  sleeping: { WAKE_UP: 'idle', TAKE_OFF: 'flying', POKE: 'interacting' },
  interacting: { POKE_END: RESUME },
};

export interface MachineSnapshot {
  state: RavenState;
  resumeTo: RavenState;
}

export function transition(current: MachineSnapshot, event: RavenEvent): MachineSnapshot {
  const target = TRANSITIONS[current.state][event];
  if (!target) return current;
  if (target === RESUME) return { state: current.resumeTo, resumeTo: current.resumeTo };
  if (target === 'interacting') {
    // Si lo despiertan con un clic, no vuelve a dormirse enseguida.
    return { state: target, resumeTo: current.state === 'sleeping' ? 'idle' : current.state };
  }
  return { state: target, resumeTo: target };
}
