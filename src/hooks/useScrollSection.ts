import { useEffect, useState } from 'react';
import { SECTION_IDS, type SectionId } from '../lib/sections';

/** Devuelve la sección que cruza la franja central de la ventana. */
export function useScrollSection(): SectionId {
  const [active, setActive] = useState<SectionId>('home');

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id as SectionId);
        }
      },
      { rootMargin: '-45% 0px -54% 0px' },
    );
    for (const id of SECTION_IDS) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, []);

  return active;
}
