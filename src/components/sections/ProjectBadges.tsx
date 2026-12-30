import { useLanguage } from '../../hooks/useLanguage';
import type { Project, ProjectStatus } from '../../types/project.types';

const DOT: Record<ProjectStatus, string> = {
  concept: 'bg-accent',
  inProgress: 'bg-status-progress',
  finished: 'bg-status-done',
};

export function ProjectBadges({ project }: { project: Project }) {
  const { t } = useLanguage();
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
      <span className="inline-flex items-center gap-2">
        <span className={`size-2 ${DOT[project.status]}`} aria-hidden />
        {t.projects.status[project.status]}
      </span>
      {project.isDemo && <span>{t.projects.demo}</span>}
    </p>
  );
}
