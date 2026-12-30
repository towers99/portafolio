import { motion } from 'motion/react';
import { ExternalLink, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useLanguage } from '../../hooks/useLanguage';
import { emitToRaven } from '../../lib/ravenBus';
import type { Project } from '../../types/project.types';
import { ActionLink } from '../ui/Button';
import { GithubIcon } from '../ui/BrandIcons';
import { ProjectArt } from '../ui/ProjectArt';
import { ProjectBadges } from './ProjectBadges';

interface ProjectDialogProps {
  project: Project;
  onClose: () => void;
}

export default function ProjectDialog({ project, onClose }: ProjectDialogProps) {
  const { t } = useLanguage();
  const panel = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const copy = t.projects.items[project.id];

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const shell = document.getElementById('app-shell');
    // El resto de la página queda inerte: el foco no puede salir del diálogo.
    shell?.setAttribute('inert', '');
    document.documentElement.classList.add('is-locked');
    closeButton.current?.focus();
    if (panel.current) emitToRaven({ type: 'focus-element', element: panel.current });

    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      shell?.removeAttribute('inert');
      document.documentElement.classList.remove('is-locked');
      emitToRaven({ type: 'release-element' });
      opener?.focus({ preventScroll: true });
    };
  }, [onClose]);

  return createPortal(
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-scrim px-3 py-22 sm:px-8 [@media(max-height:620px)]:py-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <motion.div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-dialog-title"
        className="relative flex max-h-full w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-line-strong bg-surface shadow-pop"
        initial={{ y: 28 }}
        animate={{ y: 0 }}
        exit={{ y: 16 }}
        transition={{ type: 'spring', stiffness: 380, damping: 34 }}
      >
        <button
          ref={closeButton}
          type="button"
          onClick={onClose}
          aria-label={t.projects.close}
          className="absolute top-3 right-3 z-10 grid size-11 place-items-center rounded-lg border border-line-strong bg-surface hover:text-accent"
        >
          <X size={20} />
        </button>
        <div className="dialog-scroll overflow-y-auto overscroll-contain md:grid md:grid-cols-2 md:grid-rows-[auto_1fr]">
          <ProjectArt project={project} alt={copy.alt} className="max-md:aspect-[2/1]!" />
          <div className="p-5 max-md:py-4 sm:p-7 md:row-span-2">
            <div className="pr-12 max-md:pr-0">
              <ProjectBadges project={project} />
              <h3 id="project-dialog-title" className="mt-2 text-2xl leading-tight font-bold sm:text-3xl">
                {copy.name}
              </h3>
            </div>
            <p className="mt-2 text-muted sm:text-lg sm:leading-normal">{copy.description}</p>
            <h4 className="mt-4 font-semibold md:mt-5">{project.isDemo ? t.projects.features : t.projects.featuresReal}</h4>
            <ul className="mt-1 list-[square] space-y-0.5 pl-5 text-muted marker:text-accent">
              {copy.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-3 md:mt-5">
              <ActionLink href={project.repoUrl} external unavailableLabel={t.links.soon} className="max-sm:px-3!">
                <GithubIcon />
                {t.projects.repo}
              </ActionLink>
              <ActionLink href={project.demoUrl} external unavailableLabel={t.links.soon} className="max-sm:px-3!">
                <ExternalLink size={18} aria-hidden />
                {t.projects.live}
              </ActionLink>
            </div>
            {project.isDemo && <p className="mt-3 text-sm leading-normal text-muted max-md:hidden">{t.projects.demoNote}</p>}
          </div>
          <div className="border-line px-5 pb-4 sm:px-7 md:border-t md:py-5">
            <h4 className="font-semibold">{t.projects.technologies}</h4>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {project.technologies.map((technology) => (
                <li key={technology} className="rounded-md bg-raised px-2.5 py-0.5">
                  {technology}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}
