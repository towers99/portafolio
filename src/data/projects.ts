import type { Project } from '../types/project.types';

/**
 * Seis proyectos de demostración. Para reemplazar uno por un proyecto real:
 *  1. cambia `isDemo` a false y ajusta `status`,
 *  2. completa `repoUrl` y `demoUrl`,
 *  3. edita sus textos en `locales/es.json` y `locales/en.json`.
 */
export const projects: Project[] = [
  {
    id: 'monitoring',
    technologies: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
    status: 'concept',
    isDemo: true,
    repoUrl: '',
    demoUrl: '',
  },
  {
    id: 'invoicing',
    technologies: ['Java', 'Spring Boot', 'PostgreSQL', 'React'],
    status: 'concept',
    isDemo: true,
    repoUrl: '',
    demoUrl: '',
  },
  {
    id: 'clothing',
    technologies: ['React', 'Node.js', 'Express', 'MongoDB'],
    status: 'concept',
    isDemo: true,
    repoUrl: '',
    demoUrl: '',
  },
  {
    id: 'inventory',
    technologies: ['TypeScript', 'Express', 'Prisma', 'PostgreSQL'],
    status: 'concept',
    isDemo: true,
    repoUrl: '',
    demoUrl: '',
  },
  {
    id: 'menu',
    technologies: ['React', 'Tailwind CSS', 'Node.js', 'MongoDB'],
    status: 'concept',
    isDemo: true,
    repoUrl: '',
    demoUrl: '',
  },
  {
    id: 'remote',
    technologies: ['TypeScript', 'React', 'Node.js', 'Docker'],
    status: 'concept',
    isDemo: true,
    repoUrl: '',
    demoUrl: '',
  },
];
