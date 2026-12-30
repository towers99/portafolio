import type { Language } from '../contexts/LanguageContext';

export type ExperienceCategory = 'work' | 'internships' | 'education' | 'collaboration';

export interface ExperienceEntry {
  title: Record<Language, string>;
  place: Record<Language, string>;
  /** Opcional: sin periodo, la página no muestra ninguna fecha. */
  period?: Record<Language, string>;
  /** Opcional: tecnologías y herramientas que se usaron. */
  technologies?: string[];
  /** Opcional: qué hiciste, un punto por línea. */
  points?: Record<Language, string[]>;
}

/**
 * Aquí solo va información real, la misma del CV (`public/CV_*.pdf`): si cambias uno, cambia el otro.
 * Una categoría vacía no se muestra en la página.
 */
export const experience: Record<ExperienceCategory, ExperienceEntry[]> = {
  work: [
    {
      title: { es: 'QA Tester Junior', en: 'Junior QA Tester' },
      place: { es: 'SDSTI', en: 'SDSTI' },
      technologies: ['Postman', 'Vitest'],
      points: {
        es: [
          'Pruebas manuales y exploratorias en sitios web para comprobar su funcionamiento.',
          'Revisión y análisis de la interfaz de usuario (UI) para detectar errores visuales e inconsistencias.',
          'Diseño y ejecución de casos de prueba.',
          'Reporte de defectos y verificación de sus correcciones.',
          'Pruebas de regresión para confirmar que los cambios no afecten lo que ya funcionaba.',
          'Comprobación de los sitios en distintos navegadores y tamaños de pantalla.',
          'Pruebas de API con Postman y pruebas automatizadas con Vitest.',
        ],
        en: [
          'Manual and exploratory testing of websites to check that they work correctly.',
          'Review and analysis of the user interface (UI) to find visual errors and inconsistencies.',
          'Design and execution of test cases.',
          'Defect reporting and verification of fixes.',
          'Regression testing to confirm that changes do not affect existing functionality.',
          'Checking websites across different browsers and screen sizes.',
          'API testing with Postman and automated testing with Vitest.',
        ],
      },
    },
    {
      title: { es: 'Desarrollador Full Stack', en: 'Full Stack Developer' },
      place: { es: 'Freelance', en: 'Freelance' },
      period: { es: 'Jun 2026 - Sep 2026', en: 'Jun 2026 - Sep 2026' },
      technologies: ['React', 'TypeScript', 'Node.js', 'Express', 'MongoDB', 'Prisma', 'Docker'],
      points: {
        es: [
          'Desarrollé desde cero 2 páginas web para clientes con React, Node.js y Express, con gestión de clientes e inventario.',
          'Añadí nuevas funcionalidades a partir de las necesidades de cada cliente.',
        ],
        en: [
          'Built 2 websites for clients from scratch with React, Node.js and Express, including customer and inventory management.',
          'Added new features based on the needs of each client.',
        ],
      },
    },
  ],
  internships: [],
  collaboration: [
    {
      title: { es: 'Desarrollador Full Stack', en: 'Full Stack Developer' },
      place: { es: 'Proyecto SENA MakeuShop', en: 'SENA Project MakeuShop' },
      period: { es: 'Ene 2026 - Sep 2026', en: 'Jan 2026 - Sep 2026' },
      technologies: ['Java', 'Spring Boot', 'PostgreSQL', 'Git', 'GitHub', 'Claude Code'],
      points: {
        es: [
          'Desarrollé y mantuve una aplicación web full stack con operaciones CRUD para la gestión de inventario en Java y Spring Boot.',
          'Utilicé Claude Code y flujos de trabajo con agentes de IA en el desarrollo y la depuración.',
          'Gestioné las versiones del código con Git y GitHub.',
        ],
        en: [
          'Developed and maintained a full stack web application with CRUD operations for inventory management in Java and Spring Boot.',
          'Used Claude Code and AI agent workflows for development and debugging.',
          'Managed code versions with Git and GitHub.',
        ],
      },
    },
  ],
  education: [
    {
      title: {
        es: 'Tecnólogo en Análisis y Desarrollo de Software',
        en: 'Technologist in Software Analysis and Development',
      },
      place: { es: 'SENA, virtual, Colombia', en: 'SENA, online, Colombia' },
      period: { es: 'Nov 2024 - Ago 2026', en: 'Nov 2024 - Aug 2026' },
    },
    {
      title: { es: 'Bootcamp de Desarrollo Web', en: 'Web Development Bootcamp' },
      place: { es: 'Academlo, Bogotá, Colombia', en: 'Academlo, Bogotá, Colombia' },
      period: { es: 'Dic 2022 - Jun 2023', en: 'Dec 2022 - Jun 2023' },
    },
  ],
};
