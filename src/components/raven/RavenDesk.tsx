import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import { DESK_HEIGHT, DESK_SEAT, DESK_WIDTH, drawDesk, type ScreenMode } from '../../assets/raven/desk';
import type { Theme } from '../../contexts/ThemeContext';

export interface RavenDeskHandle {
  getSeat: () => { x: number; y: number; scale: number } | null;
}

interface RavenDeskProps {
  ref: Ref<RavenDeskHandle>;
  theme: Theme;
  mode: ScreenMode;
  /** En la portada el escritorio es protagonista; después se recoge en la esquina. */
  prominent: boolean;
  animated: boolean;
  /** En pantallas angostas se esconde mientras el cuervo está fuera, para no tapar contenido. */
  tucked: boolean;
}

export function RavenDesk({ ref, theme, mode, prominent, animated, tucked }: RavenDeskProps) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useImperativeHandle(ref, () => ({
    getSeat() {
      const rect = root.current?.getBoundingClientRect();
      if (!rect?.width) return null;
      const scale = rect.width / DESK_WIDTH;
      return { x: rect.left + DESK_SEAT.x * scale, y: rect.top + DESK_SEAT.y * scale, scale };
    },
  }));

  useEffect(() => {
    const context = canvas.current?.getContext('2d');
    if (!context) return;
    let frame = 40;
    drawDesk(context, theme, mode, frame);
    if (!animated) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      frame += 1;
      drawDesk(context, theme, mode, frame);
    }, 95);
    return () => window.clearInterval(timer);
  }, [theme, mode, animated]);

  return (
    <div
      ref={root}
      aria-hidden
      data-prominent={prominent}
      data-mode={mode}
      data-tucked={tucked}
      className="raven-desk pointer-events-none fixed right-3 bottom-0 z-30 2xl:right-5"
    >
      <div className="raven-desk-glow" />
      <canvas ref={canvas} width={DESK_WIDTH} height={DESK_HEIGHT} className="pixelated relative block h-full w-full" />
    </div>
  );
}
