import { useEffect, useRef } from 'react';
import { drawSkyline, type SkylineWindow } from '../../assets/images/skyline';
import { usePreferences } from '../../hooks/usePreferences';
import { useTheme } from '../../hooks/useTheme';

interface SkylineProps {
  sky?: boolean;
  className?: string;
}

export function Skyline({ sky = false, className = '' }: SkylineProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();
  const { reducedMotion } = usePreferences();

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext('2d', { willReadFrequently: true });
    if (!element || !context) return;
    let windows: SkylineWindow[] = [];
    let visible = true;

    const draw = () => {
      const pixel = window.innerWidth < 768 ? 3 : 4;
      const width = Math.ceil(element.clientWidth / pixel);
      const height = Math.ceil(element.clientHeight / pixel);
      if (!width || !height) return;
      element.width = width;
      element.height = height;
      windows = drawSkyline(context, width, height, theme, sky);
    };
    draw();

    const resize = new ResizeObserver(draw);
    resize.observe(element);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    intersection.observe(element);

    // De vez en cuando alguien enciende o apaga una luz.
    const dimmed = new Set<SkylineWindow>();
    const timer = reducedMotion
      ? 0
      : window.setInterval(() => {
          if (!visible || document.hidden || !windows.length) return;
          const light = windows[Math.floor(Math.random() * windows.length)];
          const off = dimmed.delete(light) === false;
          if (off) dimmed.add(light);
          context.globalAlpha = 1;
          if (off) {
            // Cubre la ventana con el color del muro, a su izquierda.
            const [r, g, b] = context.getImageData(Math.max(0, light.x - 1), light.y, 1, 1).data;
            context.fillStyle = `rgb(${r} ${g} ${b})`;
          } else {
            context.fillStyle = light.color;
          }
          context.fillRect(light.x, light.y, light.width, 1);
        }, 420);

    return () => {
      resize.disconnect();
      intersection.disconnect();
      window.clearInterval(timer);
    };
  }, [theme, sky, reducedMotion]);

  return <canvas ref={canvas} aria-hidden className={`pixelated pointer-events-none block w-full ${className}`} />;
}
