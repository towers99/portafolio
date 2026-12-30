import type { SectionId } from '../../lib/sections';

interface SectionHeadingProps {
  section: SectionId;
  title: string;
  intro?: string;
}

/** Título de sección. El propio texto es una percha para el cuervo. */
export function SectionHeading({ section, title, intro }: SectionHeadingProps) {
  return (
    <header className="mb-12">
      <h2 id={`${section}-title`} className="font-display text-section leading-none">
        <span data-perch={section} data-perch-x="0.82 0.55 0.3" data-perch-inset="0.26" className="inline-block">
          {title}
        </span>
      </h2>
      {intro && <p className="mt-4 max-w-[56ch] text-lg text-muted">{intro}</p>}
    </header>
  );
}
