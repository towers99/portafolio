import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import { composeRaven, RAVEN_PALETTES, SPRITE_HEIGHT, SPRITE_WIDTH } from '../../assets/raven/sprites';
import type { Theme } from '../../contexts/ThemeContext';
import type { RavenPose } from '../../types/raven.types';
import { REST_POSE } from './poses';

export interface RavenSpriteHandle {
  draw: (pose: RavenPose) => void;
}

const poseKey = (p: RavenPose) =>
  [p.body, p.wing, p.eye, p.gaze.x, p.gaze.y, p.head.x, p.head.y, p.beakOpen, p.crouch].join();

/** Los cuadros ya compuestos se guardan: cada pose se dibuja una sola vez por tema. */
const cache = new Map<string, ImageData>();

function getFrame(context: CanvasRenderingContext2D, pose: RavenPose, theme: Theme) {
  const key = `${theme}:${poseKey(pose)}`;
  const cached = cache.get(key);
  if (cached) return cached;

  const image = context.createImageData(SPRITE_WIDTH, SPRITE_HEIGHT);
  const palette = RAVEN_PALETTES[theme];
  composeRaven(pose).forEach((ink, index) => {
    if (!ink) return;
    const color = parseInt(palette[ink].slice(1), 16);
    image.data.set([color >> 16, (color >> 8) & 255, color & 255, 255], index * 4);
  });
  cache.set(key, image);
  return image;
}

export function RavenSprite({ theme, ref }: { theme: Theme; ref: Ref<RavenSpriteHandle> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const current = useRef<{ key: string; pose: RavenPose }>({ key: '', pose: REST_POSE });

  const paint = (pose: RavenPose) => {
    const context = canvas.current?.getContext('2d');
    if (!context) return;
    context.putImageData(getFrame(context, pose, theme), 0, 0);
  };

  useImperativeHandle(ref, () => ({
    draw(pose) {
      const key = `${theme}:${poseKey(pose)}`;
      if (key === current.current.key) return;
      current.current = { key, pose };
      paint(pose);
    },
  }));

  useEffect(() => paint(current.current.pose), [theme]);

  return (
    <canvas ref={canvas} width={SPRITE_WIDTH} height={SPRITE_HEIGHT} className="pixelated block h-full w-full" />
  );
}
