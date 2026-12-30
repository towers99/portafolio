import { memo } from 'react';
import { ART_HEIGHT, ART_WIDTH, projectArt } from '../../assets/images/projectArt';
import { asset } from '../../lib/asset';
import type { Project } from '../../types/project.types';

interface ProjectArtProps {
  project: Project;
  alt: string;
  className?: string;
}

/** Muestra la captura real del proyecto o, si no hay, su ilustración pixel art. */
export const ProjectArt = memo(function ProjectArt({ project, alt, className = '' }: ProjectArtProps) {
  if (project.image) {
    return (
      <img src={asset(project.image)} alt={alt} loading="lazy" decoding="async" className={`aspect-video w-full object-cover ${className}`} />
    );
  }
  return (
    <svg
      role="img"
      aria-label={alt}
      viewBox={`0 0 ${ART_WIDTH} ${ART_HEIGHT}`}
      preserveAspectRatio="xMidYMax meet"
      shapeRendering="crispEdges"
      className={`project-art block aspect-video w-full ${className}`}
    >
      {projectArt(project.id).map(([x, y, width, height, ink], index) => (
        <rect key={index} x={x} y={y} width={width} height={height} fill={`var(--art-${ink})`} />
      ))}
    </svg>
  );
});
