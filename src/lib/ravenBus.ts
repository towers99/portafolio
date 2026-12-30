/** Avisos que la página le envía al cuervo sin acoplar los componentes a la mascota. */
type RavenSignal = { type: 'focus-element'; element: Element } | { type: 'release-element' };
type Listener = (signal: RavenSignal) => void;

const listeners = new Set<Listener>();

export function emitToRaven(signal: RavenSignal) {
  listeners.forEach((listener) => listener(signal));
}

export function onRavenSignal(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
