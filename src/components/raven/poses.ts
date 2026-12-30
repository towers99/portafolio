import type { Point, RavenPose, RavenState, WingPose } from '../../types/raven.types';
import type { SectionId } from '../../lib/sections';

export const REST_POSE: RavenPose = {
  body: 'stand',
  wing: 'fold',
  eye: 'open',
  gaze: { x: 1, y: 0 },
  head: { x: 0, y: 0 },
  beakOpen: false,
  crouch: 0,
};

/** Pequeños gestos espontáneos mientras el cuervo está quieto. */
export type GestureKind = 'look-back' | 'look-up' | 'look-down' | 'tilt' | 'preen' | 'hop' | 'stretch';
export interface Gesture {
  kind: GestureKind;
  startedAt: number;
  duration: number;
}

const GESTURES: [GestureKind, number][] = [
  ['look-back', 1100],
  ['look-up', 1000],
  ['look-down', 900],
  ['tilt', 800],
  ['preen', 1500],
  ['hop', 420],
  ['stretch', 900],
];

export function randomGesture(now: number): Gesture {
  const [kind, duration] = GESTURES[Math.floor(Math.random() * GESTURES.length)];
  return { kind, duration, startedAt: now };
}

export interface PoseContext {
  state: RavenState;
  now: number;
  /** Milisegundos desde que entró en el estado actual. */
  elapsed: number;
  section: SectionId;
  gesture: Gesture | null;
  /** Dirección hacia el puntero en coordenadas del sprite, si está cerca. */
  pointerGaze: Point | null;
  flightProgress: number;
  hop: boolean;
  reducedMotion: boolean;
}

export interface PoseResult {
  pose: RavenPose;
  /** Altura del salto, en píxeles del sprite. */
  jump: number;
}

const beat = (now: number, period: number, count: number) => Math.floor(now / period) % count;
const WAVE: WingPose[] = ['wave0', 'wave1', 'wave2', 'wave1'];
export const WAVE_DURATION = 2600;

export function resolvePose(context: PoseContext): PoseResult {
  const { state, now, elapsed, gesture, pointerGaze, section } = context;
  const pose: RavenPose = { ...REST_POSE };
  let jump = 0;

  if (context.reducedMotion) {
    if (state === 'sleeping') return { pose: { ...pose, eye: 'asleep', crouch: 2, head: { x: -1, y: 1 } }, jump };
    if (state === 'interacting') return { pose: { ...pose, eye: 'happy' }, jump };
    return { pose: { ...pose, wing: state === 'coding' ? 'typeA' : 'fold' }, jump };
  }

  const blinking = now % 3700 < 130 || (now % 9100 > 260 && now % 9100 < 380);

  switch (state) {
    case 'flying': {
      const landing = context.flightProgress > (context.hop ? 0.75 : 0.88);
      const launching = context.flightProgress < 0.06 && !context.hop;
      pose.body = landing || launching ? 'stand' : 'fly';
      pose.wing = beat(now, landing ? 55 : 72, 8);
      pose.gaze = { x: 1, y: context.flightProgress > 0.5 ? 1 : 0 };
      break;
    }

    case 'coding': {
      const cycle = elapsed % 9000;
      const glancing = cycle > 7200 || pointerGaze !== null;
      if (glancing) {
        // Deja de teclear y mira al visitante.
        pose.gaze = pointerGaze ?? { x: -1, y: 0 };
        pose.head = { x: -1, y: 0 };
        pose.wing = 'typeA';
      } else {
        const pausing = elapsed % 3100 > 2600;
        const fast = beat(elapsed, 110, 2);
        pose.wing = pausing || fast === 0 ? 'typeA' : 'typeB';
        pose.gaze = { x: 1, y: beat(elapsed, 640, 2) };
        pose.head = { x: 0, y: beat(elapsed, 440, 2) };
      }
      if (blinking) pose.eye = 'blink';
      break;
    }

    case 'sleeping':
      pose.eye = 'asleep';
      pose.head = { x: -1, y: 1 + beat(elapsed, 1300, 2) };
      pose.crouch = 2;
      break;

    case 'interacting': {
      const progress = Math.min(1, elapsed / 640);
      jump = Math.sin(progress * Math.PI) * 9;
      pose.eye = elapsed < 180 ? 'wide' : 'happy';
      pose.beakOpen = beat(elapsed, 170, 2) === 0;
      pose.wing = progress < 1 ? beat(elapsed, 60, 8) : WAVE[beat(elapsed, 120, 4)];
      break;
    }

    case 'perched':
    case 'idle': {
      if (state === 'perched' && elapsed < 260) {
        pose.crouch = elapsed < 130 ? 2 : 1;
        pose.wing = elapsed < 130 ? 'preen' : 'fold';
        break;
      }
      if (section === 'contact' && state === 'perched' && elapsed % 11000 < WAVE_DURATION) {
        pose.wing = WAVE[beat(elapsed, 130, 4)];
        pose.eye = 'happy';
        pose.beakOpen = beat(elapsed, 260, 2) === 0;
        break;
      }
      if (section === 'experience' && state === 'perched' && !pointerGaze) {
        // Lee el contenido que tiene debajo, línea por línea.
        pose.head = { x: 0, y: 2 };
        pose.gaze = { x: beat(elapsed, 420, 3) - 1, y: 1 };
        if (blinking) pose.eye = 'blink';
        break;
      }
      pose.crouch = beat(elapsed, 1100, 2) as 0 | 1;
      if (gesture) jump = applyGesture(pose, gesture, now);
      if (pointerGaze) pose.gaze = pointerGaze;
      if (blinking && pose.eye === 'open') pose.eye = 'blink';
      break;
    }
  }
  return { pose, jump };
}

function applyGesture(pose: RavenPose, gesture: Gesture, now: number) {
  const progress = (now - gesture.startedAt) / gesture.duration;
  switch (gesture.kind) {
    case 'look-back':
      pose.gaze = { x: -1, y: 0 };
      pose.head = { x: -2, y: 0 };
      return 0;
    case 'look-up':
      pose.gaze = { x: 1, y: -1 };
      pose.head = { x: 0, y: -1 };
      return 0;
    case 'look-down':
      pose.gaze = { x: 1, y: 1 };
      pose.head = { x: 1, y: 1 };
      return 0;
    case 'tilt':
      pose.head = { x: 1, y: beat(now, 200, 2) };
      return 0;
    case 'preen':
      pose.wing = beat(now, 170, 2) ? 'preen' : 'fold';
      pose.head = { x: -2, y: 2 };
      pose.gaze = { x: -1, y: 1 };
      return 0;
    case 'stretch':
      pose.wing = progress < 0.25 || progress > 0.75 ? 'wave0' : 'wave1';
      return 0;
    case 'hop':
      pose.crouch = progress < 0.15 || progress > 0.9 ? 2 : 0;
      return Math.sin(progress * Math.PI) * 5;
  }
}
