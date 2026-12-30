import { useRef } from 'react';
import type { ScreenMode } from '../../assets/raven/desk';
import { useLanguage } from '../../hooks/useLanguage';
import { useRavenBehavior } from '../../hooks/useRavenBehavior';
import { useTheme } from '../../hooks/useTheme';
import type { SectionId } from '../../lib/sections';
import type { RavenState } from '../../types/raven.types';
import { Raven, type RavenHandle } from './Raven';
import { RavenDesk, type RavenDeskHandle } from './RavenDesk';

const SCREEN: Record<RavenState, ScreenMode> = {
  coding: 'coding',
  sleeping: 'asleep',
  idle: 'away',
  flying: 'away',
  perched: 'away',
  interacting: 'away',
};

export default function RavenController({ section }: { section: SectionId }) {
  const { t } = useLanguage();
  const { theme } = useTheme();
  const raven = useRef<RavenHandle>(null);
  const desk = useRef<RavenDeskHandle>(null);
  const { state, away, message, bubbleSide, poke, reducedMotion } = useRavenBehavior({ section, raven, desk });

  const text = !message
    ? null
    : message.kind === 'poke'
      ? t.raven.pokes[message.index % t.raven.pokes.length]
      : t.raven.messages[message.key];

  return (
    <div data-raven-root>
      <RavenDesk
        ref={desk}
        theme={theme}
        mode={SCREEN[state]}
        prominent={section === 'home'}
        animated={!reducedMotion}
        tucked={section !== 'home' && away}
      />
      <Raven
        ref={raven}
        theme={theme}
        state={state}
        message={text}
        bubbleSide={bubbleSide}
        label={t.raven.poke}
        onPoke={poke}
      />
      {/* Solo se anuncia lo que la persona provocó al saludar al cuervo. */}
      <p role="status" className="sr-only">
        {message?.kind === 'poke' ? text : ''}
      </p>
    </div>
  );
}
