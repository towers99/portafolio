import { Briefcase, GraduationCap, Handshake, Users, type LucideIcon } from 'lucide-react';
import { experience, type ExperienceCategory } from '../../data/experience';
import { useLanguage } from '../../hooks/useLanguage';
import { SectionHeading } from '../ui/SectionHeading';

const CATEGORIES: [ExperienceCategory, LucideIcon][] = [
  ['work', Briefcase],
  ['internships', Handshake],
  ['education', GraduationCap],
  ['collaboration', Users],
];

export function Experience() {
  const { t, language } = useLanguage();
  return (
    <section id="experience" aria-labelledby="experience-title" className="shell section">
      <SectionHeading section="experience" title={t.experience.title} intro={t.experience.intro} />
      <div className="divide-y divide-line border-y border-line">
        {CATEGORIES.map(([id, Icon]) => (
          <div key={id} className="grid gap-x-12 gap-y-3 py-8 md:grid-cols-[17rem_1fr]">
            <h3 className="flex items-start gap-3 text-lg font-semibold">
              <Icon size={22} className="mt-0.5 shrink-0 text-accent" aria-hidden />
              {t.experience.categories[id]}
            </h3>
            {experience[id].length === 0 ? (
              <p className="text-muted">{t.experience.empty}</p>
            ) : (
              <ul className="space-y-8">
                {experience[id].map((entry) => (
                  <li key={`${entry.place}-${entry.period.es}`}>
                    <h4 className="text-xl font-semibold">{entry.title[language]}</h4>
                    <p className="mt-1 text-muted">
                      {entry.place}, {entry.period[language]}
                    </p>
                    <p className="mt-2 max-w-[62ch]">{entry.summary[language]}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
