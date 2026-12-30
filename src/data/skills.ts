import {
  siClaudecode,
  siDocker,
  siExpress,
  siGit,
  siGithub,
  siJavascript,
  siMongodb,
  siNodedotjs,
  siPostgresql,
  siPrisma,
  siReact,
  siSpringboot,
  siTailwindcss,
  siTypescript,
} from 'simple-icons';
import { javaIcon } from '../assets/images/javaIcon';

export type SkillGroupId = 'frontend' | 'backend' | 'databases' | 'devops' | 'ai' | 'testing' | 'tools';

export interface Skill {
  name: string;
  /** Trazado SVG, de 24 x 24 salvo que se indique otro `viewBox`. */
  iconPath?: string;
  viewBox?: string;
  /** Icono de Lucide cuando no hay un logotipo legible a este tamaño. */
  lucide?: 'qa' | 'testing';
}

export const skillGroups: { id: SkillGroupId; skills: Skill[] }[] = [
  {
    id: 'frontend',
    skills: [
      { name: 'React', iconPath: siReact.path },
      { name: 'TypeScript', iconPath: siTypescript.path },
      { name: 'JavaScript', iconPath: siJavascript.path },
      { name: 'Tailwind CSS', iconPath: siTailwindcss.path },
    ],
  },
  {
    id: 'backend',
    skills: [
      { name: 'Node.js', iconPath: siNodedotjs.path },
      { name: 'Express', iconPath: siExpress.path },
      { name: 'Java', iconPath: javaIcon.path, viewBox: javaIcon.viewBox },
      { name: 'Spring Boot', iconPath: siSpringboot.path },
    ],
  },
  {
    id: 'databases',
    skills: [
      { name: 'PostgreSQL', iconPath: siPostgresql.path },
      { name: 'MongoDB', iconPath: siMongodb.path },
      { name: 'Prisma', iconPath: siPrisma.path },
    ],
  },
  { id: 'devops', skills: [{ name: 'Docker', iconPath: siDocker.path }] },
  { id: 'ai', skills: [{ name: 'Claude Code', iconPath: siClaudecode.path }] },
  {
    id: 'testing',
    skills: [
      { name: 'QA', lucide: 'qa' },
      { name: 'Testing', lucide: 'testing' },
    ],
  },
  {
    id: 'tools',
    skills: [
      { name: 'Git', iconPath: siGit.path },
      { name: 'GitHub', iconPath: siGithub.path },
    ],
  },
];
