import { useImperativeHandle, useRef, type Ref } from 'react';
import { SPRITE_FOOT, SPRITE_HEIGHT, SPRITE_WIDTH } from '../../assets/raven/sprites';
import type { Theme } from '../../contexts/ThemeContext';
import type { RavenFrame } from './RavenEngine';
import { RavenSpeechBubble } from './RavenSpeechBubble';
import { RavenSprite, type RavenSpriteHandle } from './RavenSprite';
import type { BubbleSide, RavenState } from '../../types/raven.types';

export interface RavenHandle {
  render: (frame: RavenFrame) => void;
}

interface RavenProps {
  ref: Ref<RavenHandle>;
  theme: Theme;
  state: RavenState;
  message: string | null;
  bubbleSide: BubbleSide;
  label: string;
  onPoke: () => void;
}

/** El personaje: coloca el sprite sobre su punto de apoyo y muestra el globo. */
export function Raven({ ref, theme, state, message, bubbleSide, label, onPoke }: RavenProps) {
  const root = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const sprite = useRef<RavenSpriteHandle>(null);
  const lastScale = useRef(0);

  useImperativeHandle(ref, () => ({
    render(frame) {
      if (!root.current || !body.current || !bubble.current) return;
      // Se escribe directo en el DOM: React no participa en los 60 cuadros por segundo.
      root.current.style.position = frame.space === 'document' ? 'absolute' : 'fixed';
      root.current.style.transform = `translate3d(${Math.round(frame.x)}px, ${Math.round(frame.y)}px, 0)`;
      root.current.style.visibility = 'visible';
      body.current.style.transform = `scaleX(${frame.facing})`;
      if (lastScale.current !== frame.scale) {
        lastScale.current = frame.scale;
        const s = frame.scale;
        Object.assign(body.current.style, {
          width: `${SPRITE_WIDTH * s}px`,
          height: `${SPRITE_HEIGHT * s}px`,
          left: `${-SPRITE_FOOT.x * s}px`,
          top: `${-SPRITE_FOOT.y * s}px`,
          transformOrigin: `${SPRITE_FOOT.x * s}px 50%`,
        });
        bubble.current.style.top = `${-27 * s - 6}px`;
      }
      sprite.current?.draw(frame.pose);
    },
  }));

  return (
    <div ref={root} data-raven={state} className="pointer-events-none fixed top-0 left-0 z-60 h-0 w-0" style={{ visibility: 'hidden' }}>
      <div ref={body} className="absolute">
        <RavenSprite ref={sprite} theme={theme} />
        <button
          type="button"
          aria-label={label}
          onClick={onPoke}
          className="pointer-events-auto absolute top-[30%] left-[16%] h-[58%] w-[64%] cursor-pointer rounded-lg"
        />
      </div>
      {state === 'sleeping' && (
        <div className="sleep-letters absolute -top-16 left-3 font-pixel text-accent" aria-hidden>
          <span>z</span>
          <span>z</span>
          <span>Z</span>
        </div>
      )}
      <div ref={bubble} className="absolute left-0 w-0">
        <RavenSpeechBubble text={message} side={bubbleSide} />
      </div>
    </div>
  );
}
