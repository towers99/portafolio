import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import type { RavenDeskHandle } from '../components/raven/RavenDesk';
import type { RavenHandle } from '../components/raven/Raven';
import { RavenEngine } from '../components/raven/RavenEngine';
import { onRavenSignal } from '../lib/ravenBus';
import type { SectionId } from '../lib/sections';
import type { BubbleSide, RavenMessage, RavenState } from '../types/raven.types';
import { useLanguage } from './useLanguage';
import { useMediaQuery } from './useMediaQuery';
import { usePreferences } from './usePreferences';
import { useTheme } from './useTheme';

const MESSAGE_TIME = 3600;

interface Options {
  section: SectionId;
  raven: RefObject<RavenHandle | null>;
  desk: RefObject<RavenDeskHandle | null>;
}

/** Conecta el motor del cuervo con la página: scroll, puntero, tema, idioma y sección. */
export function useRavenBehavior({ section, raven, desk }: Options) {
  const { theme } = useTheme();
  const { language } = useLanguage();
  const { reducedMotion } = usePreferences();
  const compact = useMediaQuery('(max-width: 767px), (pointer: coarse)');

  const engine = useRef<RavenEngine | null>(null);
  const [state, setState] = useState<RavenState>('coding');
  const [away, setAway] = useState(false);
  const [message, setMessage] = useState<RavenMessage | null>(null);
  const [bubbleSide, setBubbleSide] = useState<BubbleSide>('left');

  useEffect(() => {
    let frameId = 0;
    let messageTimer = 0;
    let lastFrame = 0;
    let lastX = 0;
    let lastY = 0;

    const instance = new RavenEngine(
      {
        getSeat: () => desk.current?.getSeat() ?? null,
        onFrame: (frame) => {
          lastX = frame.x;
          lastY = frame.space === 'document' ? frame.y - window.scrollY : frame.y;
          raven.current?.render(frame);
        },
        onState: (next) => {
          setState(next);
          // Una interacción no cambia de lugar al cuervo; el resto de estados sí lo revela.
          if (next !== 'interacting') setAway(next === 'perched');
          if (next === 'flying') setMessage(null);
        },
        onMessage: (next) => {
          const width = document.documentElement.clientWidth;
          if (lastY < 130) setBubbleSide(lastX > width / 2 ? 'beside-left' : 'beside-right');
          else setBubbleSide(lastX > width - 140 ? 'left' : lastX < 140 ? 'right' : 'center');
          setMessage(next);
          window.clearTimeout(messageTimer);
          messageTimer = window.setTimeout(() => setMessage(null), MESSAGE_TIME);
        },
      },
      { reducedMotion, compact },
    );
    engine.current = instance;

    const loop = (now: number) => {
      frameId = requestAnimationFrame(loop);
      // En móvil bastan 30 cuadros por segundo.
      if (compact && now - lastFrame < 30) return;
      lastFrame = now;
      instance.tick(now);
    };
    frameId = requestAnimationFrame(loop);

    const onScroll = () => instance.noteScroll();
    const onPointer = (event: PointerEvent) =>
      instance.notePointer(event.pointerType === 'mouse' ? { x: event.clientX, y: event.clientY } : null);
    const onLeave = () => instance.notePointer(null);
    const onKey = () => instance.touch();
    const passive = { passive: true } as const;
    window.addEventListener('scroll', onScroll, passive);
    window.addEventListener('pointermove', onPointer, passive);
    window.addEventListener('pointerdown', onPointer, passive);
    document.documentElement.addEventListener('pointerleave', onLeave);
    window.addEventListener('keydown', onKey);
    const offSignal = onRavenSignal((signal) =>
      instance.setFocus(signal.type === 'focus-element' ? signal.element : null),
    );

    return () => {
      cancelAnimationFrame(frameId);
      window.clearTimeout(messageTimer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('pointerdown', onPointer);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('keydown', onKey);
      offSignal();
      engine.current = null;
    };
    // El motor vive mientras viva la mascota; los ajustes le llegan por configure().
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [compact]);

  useEffect(() => engine.current?.configure({ reducedMotion, compact }), [reducedMotion, compact]);
  useEffect(() => engine.current?.setSection(section), [section, compact]);

  const previousTheme = useRef(theme);
  useEffect(() => {
    if (previousTheme.current === theme) return;
    previousTheme.current = theme;
    engine.current?.react(theme === 'dark' ? 'themeDark' : 'themeLight');
  }, [theme]);

  const previousLanguage = useRef(language);
  useEffect(() => {
    if (previousLanguage.current === language) return;
    previousLanguage.current = language;
    engine.current?.react('language');
  }, [language]);

  const poke = useCallback(() => engine.current?.poke(), []);

  return { state, away, message, bubbleSide, poke, reducedMotion };
}
