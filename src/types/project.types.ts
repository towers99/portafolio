export type ProjectId =
  | 'monitoring'
  | 'invoicing'
  | 'clothing'
  | 'inventory'
  | 'menu'
  | 'remote';

export type ProjectStatus = 'concept' | 'inProgress' | 'finished';

export interface Project {
  /** Enlaza con `projects.items.<id>` en los archivos de `locales/`. */
  id: ProjectId;
  technologies: string[];
  status: ProjectStatus;
  /** true mientras sea un proyecto de demostración y no un trabajo real. */
  isDemo: boolean;
  /** Deja la cadena vacía si todavía no existe: el botón se muestra deshabilitado. */
  repoUrl: string;
  demoUrl: string;
  /** Captura opcional en `public/` (p. ej. "/projects/monitor.webp"). Sin ella se usa la ilustración. */
  image?: string;
}
