export type RavenState =
  | 'idle'
  | 'flying'
  | 'perched'
  | 'coding'
  | 'sleeping'
  | 'interacting';

export type RavenEvent =
  | 'TAKE_OFF'
  | 'LAND_ON_PERCH'
  | 'LAND_AT_DESK'
  | 'START_CODING'
  | 'TAKE_BREAK'
  | 'FALL_ASLEEP'
  | 'WAKE_UP'
  | 'POKE'
  | 'POKE_END';

export interface Point {
  x: number;
  y: number;
}

/** 1 mira a la derecha, -1 mira a la izquierda. */
export type Facing = 1 | -1;

export type BodyPose = 'stand' | 'fly';
export type EyePose = 'open' | 'blink' | 'happy' | 'asleep' | 'wide';
/** 'fold' plegada, 'typeA/B' tecleando, 'wave0..2' saludando, número = fase de aleteo 0..7. */
export type WingPose = 'fold' | 'preen' | 'typeA' | 'typeB' | 'wave0' | 'wave1' | 'wave2' | number;

export interface RavenPose {
  body: BodyPose;
  wing: WingPose;
  eye: EyePose;
  /** Desplazamiento de la pupila, en píxeles del sprite. */
  gaze: Point;
  /** Desplazamiento de la cabeza, en píxeles del sprite. */
  head: Point;
  beakOpen: boolean;
  /** Aplastamiento vertical al aterrizar o respirar. */
  crouch: 0 | 1 | 2;
}

export type RavenMessageKey =
  | 'welcome'
  | 'about'
  | 'skills'
  | 'projects'
  | 'experience'
  | 'contact'
  | 'openProject'
  | 'themeDark'
  | 'themeLight'
  | 'language'
  | 'wake';

export type RavenMessage =
  | { kind: 'event'; key: RavenMessageKey }
  | { kind: 'poke'; index: number };

/** Lugar donde el cuervo está posado o hacia el que vuela. */
export type RavenPlace =
  | { kind: 'desk' }
  | { kind: 'perch'; element: Element; fraction: number; scale: number };

/** Hacia dónde se abre el globo. `beside-*` lo pone junto al cuervo cuando arriba no cabe. */
export type BubbleSide = 'left' | 'center' | 'right' | 'beside-left' | 'beside-right';

export interface RavenSettings {
  reducedMotion: boolean;
  compact: boolean;
}
