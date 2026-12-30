import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { readStored, writeStored } from '../lib/storage';

const MASCOT_KEY = 'portfolio-mascot';
const MOTION_KEY = 'portfolio-reduce-motion';
const SWITCH = ['on', 'off'] as const;

interface PreferencesContextValue {
  mascotEnabled: boolean;
  setMascotEnabled: (enabled: boolean) => void;
  reducedMotion: boolean;
  setReducedMotion: (reduced: boolean) => void;
}

export const PreferencesContext = createContext<PreferencesContextValue | null>(null);

const motionQuery = () => window.matchMedia('(prefers-reduced-motion: reduce)');

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [mascotEnabled, setMascot] = useState(() => readStored(MASCOT_KEY, SWITCH) !== 'off');
  const [motionChoice, setMotionChoice] = useState(() => readStored(MOTION_KEY, SWITCH));
  const [systemReduced, setSystemReduced] = useState(() => motionQuery().matches);

  useEffect(() => {
    const query = motionQuery();
    const update = () => setSystemReduced(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  // La elección explícita gana; sin ella manda el sistema operativo.
  const reducedMotion = motionChoice ? motionChoice === 'on' : systemReduced;

  useEffect(() => {
    document.documentElement.dataset.motion = reducedMotion ? 'reduced' : 'full';
  }, [reducedMotion]);

  const setMascotEnabled = useCallback((enabled: boolean) => {
    writeStored(MASCOT_KEY, enabled ? 'on' : 'off');
    setMascot(enabled);
  }, []);
  const setReducedMotion = useCallback((reduced: boolean) => {
    writeStored(MOTION_KEY, reduced ? 'on' : 'off');
    setMotionChoice(reduced ? 'on' : 'off');
  }, []);

  const value = useMemo(
    () => ({ mascotEnabled, setMascotEnabled, reducedMotion, setReducedMotion }),
    [mascotEnabled, setMascotEnabled, reducedMotion, setReducedMotion],
  );
  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}
