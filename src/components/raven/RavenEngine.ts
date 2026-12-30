import type { SectionId } from '../../lib/sections';
import type {
  Facing,
  Point,
  RavenEvent,
  RavenMessage,
  RavenMessageKey,
  RavenPlace,
  RavenPose,
  RavenSettings,
  RavenState,
} from '../../types/raven.types';
import { flightPosition, planFlight, type Flight } from './flight';
import { transition, type MachineSnapshot } from './machine';
import { findPerch, isPerchVisible, perchPoint } from './perches';
import { randomGesture, resolvePose, WAVE_DURATION, type Gesture } from './poses';

export interface RavenFrame {
  /** Punto de apoyo de las patas. */
  x: number;
  y: number;
  /**
   * En vuelo y en el escritorio las coordenadas son de la ventana. Posado, son
   * del documento: así acompaña al scroll sin temblar.
   */
  space: 'viewport' | 'document';
  scale: number;
  facing: Facing;
  pose: RavenPose;
}

interface RavenPorts {
  /** Asiento del escritorio en coordenadas de la ventana. */
  getSeat: () => { x: number; y: number; scale: number } | null;
  onFrame: (frame: RavenFrame) => void;
  onState: (state: RavenState) => void;
  onMessage: (message: RavenMessage) => void;
}

const REST_AFTER = 26_000;
const SLEEP_AFTER = 48_000;
const SCROLL_SETTLE = 240;
const MIN_STAY = 900;
const AUTO_MESSAGE_GAP = 12_000;
const POKE_DURATION = 1500;
const MAX_SKILL_HOPS = 4;
const POKE_MESSAGES = 6;

/** Decide a dónde va el cuervo, lo mueve y calcula su pose en cada cuadro. */
export class RavenEngine {
  private machine: MachineSnapshot = { state: 'coding', resumeTo: 'coding' };
  private stateSince = 0;
  private place: RavenPlace = { kind: 'desk' };
  private destination: RavenPlace | null = null;
  private flight: Flight | null = null;
  private position: Point = { x: 0, y: 0 };
  private scale = 2;
  private facing: Facing = 1;

  private section: SectionId = 'home';
  private landedFor: SectionId | null = 'home';
  private focus: Element | null = null;
  private resting = false;
  private pointer: Point | null = null;
  private gesture: Gesture | null = null;
  private nextGestureAt = 0;
  private skillHops = 0;
  private nextRetryAt = 0;

  private lastActivity = performance.now();
  private lastScroll = 0;
  private lastMessage = -AUTO_MESSAGE_GAP;
  private greeted = new Set<RavenMessageKey>();
  private pokeIndex = 0;
  private readonly startedAt = performance.now();

  constructor(
    private readonly ports: RavenPorts,
    private settings: RavenSettings,
  ) {
    this.stateSince = this.startedAt;
  }

  // Entradas ---------------------------------------------------------------

  configure(settings: RavenSettings) {
    this.settings = settings;
  }

  setSection(section: SectionId) {
    if (section === this.section) return;
    this.section = section;
    this.skillHops = 0;
    this.resting = false;
    this.nextRetryAt = 0;
  }

  setFocus(element: Element | null) {
    this.focus = element;
    this.resting = false;
    this.nextRetryAt = 0;
    this.touch();
  }

  noteScroll() {
    this.lastScroll = performance.now();
    this.resting = false;
    this.touch();
  }

  notePointer(point: Point | null) {
    this.pointer = point;
    this.touch();
  }

  touch() {
    this.lastActivity = performance.now();
    if (this.machine.state === 'sleeping') {
      this.send('WAKE_UP');
      this.say('wake');
    }
  }

  poke() {
    this.lastActivity = performance.now();
    if (!this.send('POKE')) return;
    this.gesture = null;
    this.emit({ kind: 'poke', index: this.pokeIndex });
    this.pokeIndex = (this.pokeIndex + 1) % POKE_MESSAGES;
  }

  /** Reacción breve a un cambio en la página (tema o idioma). */
  react(key: RavenMessageKey) {
    if (this.send('POKE')) this.emit({ kind: 'event', key });
  }

  // Ciclo ------------------------------------------------------------------

  tick(now: number) {
    if (this.settings.reducedMotion) this.settleAtDesk();
    this.think(now);
    this.move(now);

    const { pose, jump } = resolvePose({
      state: this.machine.state,
      now,
      elapsed: now - this.stateSince,
      section: this.section,
      gesture: this.gesture,
      pointerGaze: this.pointerGaze(),
      flightProgress: this.flight ? (now - this.flight.startedAt) / this.flight.duration : 0,
      hop: this.flight?.hop ?? false,
      reducedMotion: this.settings.reducedMotion,
    });

    const perched = this.place.kind === 'perch' && !this.flight;
    this.ports.onFrame({
      x: this.position.x + (perched ? window.scrollX : 0),
      y: this.position.y + (perched ? window.scrollY : 0) - jump * this.scale,
      space: perched ? 'document' : 'viewport',
      scale: this.scale,
      facing: this.facing,
      pose,
    });
  }

  private think(now: number) {
    const state = this.machine.state;
    const idleFor = now - this.lastActivity;
    const elapsed = now - this.stateSince;

    if (state === 'interacting') {
      if (elapsed > POKE_DURATION) this.send('POKE_END');
      return;
    }
    if (now - this.startedAt > 1600) this.sayOnce('welcome');
    if (state === 'flying') return this.reconsiderFlight(now);

    if (idleFor > REST_AFTER && !this.focus) this.resting = true;

    if (this.place.kind === 'desk') {
      if (idleFor > SLEEP_AFTER && state !== 'sleeping') {
        this.send('FALL_ASLEEP');
        return;
      }
      if (state === 'coding' && elapsed > 21_000 && !this.settings.reducedMotion) this.send('TAKE_BREAK');
      if (state === 'idle' && elapsed > 4200) this.send('START_CODING');
    }
    if (this.settings.reducedMotion) return;

    if (state === 'perched' && this.landedFor === this.section && this.section !== 'home') {
      this.sayOnce(this.section);
    }
    this.updateGesture(now);
    this.chooseDestination(now, elapsed);
  }

  private chooseDestination(now: number, elapsed: number) {
    const settled = now - this.lastScroll > SCROLL_SETTLE;
    if (now < this.nextRetryAt) return;
    // Un proyecto recién abierto tiene prioridad: no espera a que termine la pausa.
    if (!this.focus && (!settled || elapsed < MIN_STAY)) return;

    const atDesk = this.place.kind === 'desk';

    if (this.focus) {
      if (this.place.kind === 'perch' && this.place.element === this.focus) return;
      const place: RavenPlace = { kind: 'perch', element: this.focus, fraction: 0.8, scale: this.perchScale() };
      if (isPerchVisible(place)) this.flyTo(place, now);
      else if (!atDesk) this.flyTo({ kind: 'desk' }, now);
      else this.nextRetryAt = now + 400;
      return;
    }

    if (this.section === 'home' || this.resting) {
      if (!atDesk) this.flyTo({ kind: 'desk' }, now);
      return;
    }

    const comfortable =
      this.place.kind === 'perch' && this.landedFor === this.section && isPerchVisible(this.place);

    if (!comfortable) {
      const perch = findPerch(this.section, this.perchScale(), this.place);
      if (perch) this.flyTo(perch, now);
      else if (this.place.kind === 'perch' && !isPerchVisible(this.place)) this.flyTo({ kind: 'desk' }, now);
      else this.nextRetryAt = now + 900;
      return;
    }

    if (
      this.section === 'skills' &&
      !this.settings.compact &&
      this.skillHops < MAX_SKILL_HOPS &&
      elapsed > 3200
    ) {
      const next = findPerch('skills', this.perchScale(), this.place);
      if (next) {
        this.skillHops += 1;
        this.flyTo(next, now, true);
      } else {
        this.nextRetryAt = now + 2000;
      }
    }
  }

  /** Si el destino salió de la vista a mitad del vuelo, elige otro sin cortar la trayectoria. */
  private reconsiderFlight(now: number) {
    const target = this.destination;
    if (this.focus) {
      if (target?.kind === 'perch' && target.element === this.focus) return;
      const place: RavenPlace = { kind: 'perch', element: this.focus, fraction: 0.8, scale: this.perchScale() };
      if (isPerchVisible(place)) this.redirect(place, now);
      else if (target?.kind !== 'desk') this.redirect({ kind: 'desk' }, now);
      return;
    }
    if (target?.kind !== 'perch' || now - this.lastScroll < SCROLL_SETTLE) return;
    if (isPerchVisible(target)) return;
    const replacement: RavenPlace =
      (this.section !== 'home' && findPerch(this.section, this.perchScale(), target)) || {
        kind: 'desk',
      };
    this.redirect(replacement, now);
  }

  private redirect(place: RavenPlace, now: number) {
    const to = this.pointOf(place);
    if (!to) return;
    this.destination = place;
    this.flight = planFlight({ ...this.position }, this.scale, to, now, false);
    if (Math.abs(to.x - this.position.x) > 16) this.facing = to.x > this.position.x ? 1 : -1;
  }

  private flyTo(place: RavenPlace, now: number, hop = false) {
    const to = this.pointOf(place);
    if (!to || !this.send('TAKE_OFF')) return;
    // Si la percha quedó fuera de la vista, entra volando desde el borde más cercano.
    const from = {
      x: Math.min(window.innerWidth + 60, Math.max(-60, this.position.x)),
      y: Math.min(window.innerHeight + 90, Math.max(-20, this.position.y)),
    };
    const distance = Math.hypot(to.x - from.x, to.y - from.y);
    this.destination = place;
    this.flight = planFlight(from, this.scale, to, now, hop && distance < 420);
    if (Math.abs(to.x - from.x) > 16) this.facing = to.x > from.x ? 1 : -1;
    this.gesture = null;
  }

  private move(now: number) {
    if (!this.flight || !this.destination) {
      const at = this.pointOf(this.place);
      if (at) {
        this.position = { x: at.x, y: at.y };
        this.scale = at.scale;
      }
      return;
    }

    const to = this.pointOf(this.destination);
    if (!to) return;
    const next = flightPosition(this.flight, to, now);
    const blend = Math.min(1, next.progress * 1.2);
    this.position = { x: next.x, y: next.y };
    this.scale = this.flight.fromScale + (to.scale - this.flight.fromScale) * blend;
    if (next.progress >= 1) this.land(now);
  }

  private land(now: number) {
    const place = this.destination!;
    this.place = place;
    this.destination = null;
    this.flight = null;
    this.nextGestureAt = now + 1600;
    if (place.kind === 'desk') {
      this.facing = 1;
      this.landedFor = null;
      this.send('LAND_AT_DESK');
      return;
    }
    this.send('LAND_ON_PERCH');
    this.landedFor = this.section;
    // Mira hacia el centro de la página, donde está el contenido.
    this.facing = this.position.x > window.innerWidth * 0.5 ? -1 : 1;
    if (this.focus && place.element === this.focus) this.say('openProject');
  }

  private settleAtDesk() {
    if (this.place.kind === 'desk' && !this.flight) return;
    if (this.flight || this.machine.state === 'interacting') {
      this.machine = { state: 'coding', resumeTo: 'coding' };
      this.stateSince = performance.now();
      this.ports.onState('coding');
    } else {
      this.send('LAND_AT_DESK');
    }
    this.place = { kind: 'desk' };
    this.destination = null;
    this.flight = null;
    this.facing = 1;
    this.gesture = null;
  }

  // Apoyo ------------------------------------------------------------------

  private pointOf(place: RavenPlace) {
    if (place.kind === 'desk') return this.ports.getSeat();
    return { ...perchPoint(place), scale: place.scale };
  }

  private perchScale() {
    return 2;
  }

  private updateGesture(now: number) {
    if (this.gesture && now > this.gesture.startedAt + this.gesture.duration) {
      this.gesture = null;
      this.nextGestureAt = now + 1400 + Math.random() * 3200;
    }
    const resting = this.machine.state === 'idle' || this.machine.state === 'perched';
    if (!this.gesture && resting && now > this.nextGestureAt) this.gesture = randomGesture(now);
  }

  private pointerGaze(): Point | null {
    if (!this.pointer || this.settings.compact) return null;
    const state = this.machine.state;
    if (state !== 'coding' && state !== 'idle' && state !== 'perched') return null;
    const waving =
      this.section === 'contact' && state === 'perched' && performance.now() - this.stateSince < WAVE_DURATION;
    const dx = this.pointer.x - this.position.x;
    const dy = this.pointer.y - (this.position.y - 24 * this.scale);
    const reach = state === 'coding' ? 110 : 240;
    if (waving || Math.hypot(dx, dy) > reach) return null;
    // Posado, se gira por completo si el puntero queda detrás.
    if (state === 'perched' && Math.abs(dx) > 40) this.facing = dx > 0 ? 1 : -1;
    const axis = (value: number) => (Math.abs(value) < 14 ? 0 : Math.sign(value));
    return { x: axis(dx) * this.facing, y: axis(dy) };
  }

  private send(event: RavenEvent) {
    const next = transition(this.machine, event);
    if (next === this.machine) return false;
    this.machine = next;
    this.stateSince = performance.now();
    this.ports.onState(next.state);
    return true;
  }

  private emit(message: RavenMessage) {
    this.lastMessage = performance.now();
    this.ports.onMessage(message);
  }

  private say(key: RavenMessageKey) {
    this.emit({ kind: 'event', key });
  }

  /** Mensajes automáticos: una vez por visita y espaciados para no molestar. */
  private sayOnce(key: RavenMessageKey) {
    if (this.greeted.has(key)) return;
    // Sin espacio entre el cuervo y la barra de navegación, el globo espera.
    if (this.position.y - 27 * this.scale < 130) return;
    if (performance.now() - this.lastMessage < AUTO_MESSAGE_GAP) {
      if (key !== 'contact') return;
    }
    this.greeted.add(key);
    this.say(key);
  }
}
