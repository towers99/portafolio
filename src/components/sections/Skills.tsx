import { Bug, ClipboardCheck } from 'lucide-react';
import { skillGroups, type Skill, type SkillGroupId } from '../../data/skills';
import { useLanguage } from '../../hooks/useLanguage';
import { PathIcon } from '../ui/BrandIcons';
import { SectionHeading } from '../ui/SectionHeading';

/** Reparto de las tarjetas: cada fila queda completa en todos los tamaños. */
const SPAN: Record<SkillGroupId, string> = {
  frontend: 'col-span-4 xl:col-span-6',
  backend: 'col-span-4 xl:col-span-6',
  databases: 'col-span-4 xl:col-span-6',
  devops: 'col-span-2 xl:col-span-3',
  ai: 'col-span-2 xl:col-span-3',
  testing: 'col-span-2 xl:col-span-6 max-[360px]:col-span-4',
  tools: 'col-span-2 xl:col-span-6 max-[360px]:col-span-4',
};
const INNER: Record<number, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-2 min-[380px]:grid-cols-3',
  4: 'grid-cols-2 sm:grid-cols-4',
};

export function Skills() {
  const { t } = useLanguage();
  return (
    <section id="skills" aria-labelledby="skills-title" className="shell section">
      <SectionHeading section="skills" title={t.skills.title} intro={t.skills.intro} />
      <div className="grid grid-cols-4 gap-4 xl:grid-cols-12">
        {skillGroups.map(({ id, skills }) => (
          <article key={id} className={`rounded-2xl border border-line bg-surface p-3 shadow-card ${SPAN[id]}`}>
            <h3 className="w-fit px-2 pt-2 pb-5 text-lg font-semibold">{t.skills.groups[id]}</h3>
            <ul className={`grid gap-2 ${INNER[skills.length]}`}>
              {skills.map((skill) => (
                <li
                  key={skill.name}
                  data-perch="skills"
                  data-perch-x="0.6 0.4"
                  className="flex min-h-28 flex-col justify-between gap-4 rounded-lg bg-raised p-3 max-[400px]:p-2 transition-colors duration-200 hover:bg-accent-soft hover:text-accent"
                >
                  <SkillIcon skill={skill} />
                  <span className="text-[0.95rem] leading-tight max-[400px]:text-[0.8rem] font-medium text-ink">{skill.name}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}

const LUCIDE = { qa: ClipboardCheck, testing: Bug };

function SkillIcon({ skill }: { skill: Skill }) {
  if (skill.iconPath) return <PathIcon path={skill.iconPath} viewBox={skill.viewBox} className="size-7" />;
  const Icon = LUCIDE[skill.lucide ?? 'testing'];
  return <Icon size={28} strokeWidth={2} aria-hidden />;
}
