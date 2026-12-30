import type { Language } from '../contexts/LanguageContext';

export type ExperienceCategory = 'work' | 'internships' | 'education' | 'collaboration';

export interface ExperienceEntry {
  title: Record<Language, string>;
  place: string;
  period: Record<Language, string>;
  summary: Record<Language, string>;
}

/**
 * Las cuatro categorías están vacías a propósito: aquí solo va información real.
 * Agrega entradas con este formato y aparecerán en la página:
 *
 *   {
 *     title: { es: 'Cargo o título', en: 'Role or degree' },
 *     place: 'Empresa o institución',
 *     period: { es: 'Mes año a mes año', en: 'Month year to month year' },
 *     summary: { es: 'Qué hiciste.', en: 'What you did.' },
 *   }
 */
export const experience: Record<ExperienceCategory, ExperienceEntry[]> = {
  work: [],
  internships: [],
  education: [],
  collaboration: [],
};
