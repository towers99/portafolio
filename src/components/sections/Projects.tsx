import { AnimatePresence } from 'motion/react';
import { ExternalLink } from 'lucide-react';
import { lazy, Suspense, useCallback, useState } from 'react';
import { projects } from '../../data/projects';
import { useLanguage } from '../../hooks/useLanguage';
import type { Project } from '../../types/project.types';
import { ActionLink, Button } from '../ui/Button';
import { GithubIcon } from '../ui/BrandIcons';
import { ProjectArt } from '../ui/ProjectArt';
import { SectionHeading } from '../ui/SectionHeading';
import { ProjectBadges } from './ProjectBadges';

const ProjectDialog = lazy(() => import('./ProjectDialog'));

export function Projects() {
  const { t } = useLanguage();
  const [selected, setSelected] = useState<Project | null>(null);
  const close = useCallback(() => setSelected(null), []);
  const hasDemos = projects.some((project) => project.isDemo);

  return (
    <section id="projects" aria-labelledby="projects-title" className="shell section">
      <SectionHeading section="projects" title={t.projects.title} intro={hasDemos ? t.projects.intro : t.projects.introReal} />
      <div className="grid gap-x-7 gap-y-18 pt-6 sm:grid-cols-2 xl:grid-cols-3">
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} onOpen={() => setSelected(project)} />
        ))}
      </div>
      <Suspense>
        <AnimatePresence>
          {selected && <ProjectDialog key={selected.id} project={selected} onClose={close} />}
        </AnimatePresence>
      </Suspense>
    </section>
  );
}

function ProjectCard({ project, onOpen }: { project: Project; onOpen: () => void }) {
  const { t } = useLanguage();
  const copy = t.projects.items[project.id];

  return (
    <article
      data-perch="projects"
      data-perch-x="0.78 0.5 0.22"
      className="project-card flex flex-col rounded-2xl border border-line bg-surface shadow-card"
    >
      <div className="overflow-hidden rounded-t-[15px] border-b border-line">
        <ProjectArt project={project} alt={copy.alt} className="project-card-art" />
      </div>
      <div className="flex grow flex-col p-5">
        <ProjectBadges project={project} />
        <h3 className="mt-3 text-xl font-bold">{copy.name}</h3>
        <p className="mt-2 text-muted">{copy.description}</p>
        <ul aria-label={t.projects.technologies} className="mt-4 mb-6 flex flex-wrap gap-1.5">
          {project.technologies.map((technology) => (
            <li key={technology} className="rounded-md bg-raised px-2 py-0.5 text-sm">
              {technology}
            </li>
          ))}
        </ul>
        <div className="mt-auto grid grid-cols-[1fr_auto_auto] gap-2">
          <Button onClick={onOpen} className="px-3!">
            {t.projects.details}
            <span className="sr-only">: {copy.name}</span>
          </Button>
          <ActionLink href={project.repoUrl} external unavailableLabel={t.links.soon} className="w-11 px-0!">
            <GithubIcon />
            <span className="sr-only">{t.projects.repo}</span>
          </ActionLink>
          <ActionLink href={project.demoUrl} external unavailableLabel={t.links.soon} className="w-11 px-0!">
            <ExternalLink size={19} aria-hidden />
            <span className="sr-only">{t.projects.live}</span>
          </ActionLink>
        </div>
      </div>
    </article>
  );
}
