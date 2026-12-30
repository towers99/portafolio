import { useLanguage } from '../../hooks/useLanguage';
import { SectionHeading } from '../ui/SectionHeading';

export function About() {
  const { t } = useLanguage();
  return (
    <section id="about" aria-labelledby="about-title" className="shell section">
      <SectionHeading section="about" title={t.about.title} />
      <div className="grid gap-x-20 gap-y-12 lg:grid-cols-[1.15fr_1fr]">
        <div className="max-w-[60ch]">
          <p className="text-2xl leading-snug text-pretty sm:text-[1.75rem]">{t.about.lead}</p>
          <p className="mt-6 text-lg text-muted">{t.about.body}</p>
        </div>
        <dl className="space-y-2">
          {t.about.points.map((point) => (
            <div key={point.title} className="about-point">
              <dt className="text-lg font-semibold">{point.title}</dt>
              <dd className="mt-1 text-muted">{point.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
