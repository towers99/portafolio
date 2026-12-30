import { Briefcase, GraduationCap, Handshake, Users, type LucideIcon } from 'lucide-react';
import { experience, type ExperienceCategory } from '../../data/experience';
import { useLanguage } from '../../hooks/useLanguage';
import { SectionHeading } from '../ui/SectionHeading';

const CATEGORIES: [ExperienceCategory, LucideIcon][] = [
  ['work', Briefcase],
  ['internships', Handshake],
  ['collaboration', Users],
  ['education', GraduationCap],
];

export function Experience() {
  const { t, language } = useLanguage();
  return (
    <section id="experience" aria-labelledby="experience-title" className="shell section">
      <SectionHeading section="experience" title={t.experience.title} intro={t.experience.intro} />
      <div className="divide-y divide-line border-y border-line">
        {CATEGORIES.filter(([id]) => experience[id].length > 0).map(([id, Icon]) => (
          <div key={id} className="grid gap-x-12 gap-y-3 py-8 md:grid-cols-[17rem_1fr]">
            <h3 className="flex items-start gap-3 text-lg font-semibold">
              <Icon size={22} className="mt-0.5 shrink-0 text-accent" aria-hidden />
              {t.experience.categories[id]}
            </h3>
            <ul className="space-y-8">
              {experience[id].map((entry) => (
                <li key={`${entry.title.es}-${entry.place.es}`}>
                  <h4 className="text-xl font-semibold">{entry.title[language]}</h4>
                  <p className="mt-1 text-muted">{entry.place[language]}</p>
                  {entry.period && <p className="text-muted">{entry.period[language]}</p>}
                  {entry.technologies && (
                    <ul aria-label={t.projects.technologies} className="mt-3 flex flex-wrap gap-1.5">
                      {entry.technologies.map((technology) => (
                        <li key={technology} className="rounded-md bg-raised px-2 py-0.5 text-sm">
                          {technology}
                        </li>
                      ))}
                    </ul>
                  )}
                  {entry.points && (
                    <ul className="mt-3 max-w-[62ch] list-disc space-y-1.5 pl-5 marker:text-accent">
                      {entry.points[language].map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
