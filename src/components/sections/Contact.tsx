import { personal } from '../../data/personal';
import { useLanguage } from '../../hooks/useLanguage';
import { ActionLink } from '../ui/Button';
import { GithubIcon, LinkedinIcon, WhatsappIcon } from '../ui/BrandIcons';
import { SectionHeading } from '../ui/SectionHeading';
import { ContactForm } from './ContactForm';

export function Contact() {
  const { t } = useLanguage();
  return (
    <section id="contact" aria-labelledby="contact-title" className="shell section">
      <SectionHeading section="contact" title={t.contact.title} intro={t.contact.intro} />
      <div className="grid gap-x-20 gap-y-12 lg:grid-cols-[1fr_1.25fr]">
        <div className="flex flex-wrap content-start gap-3">
          <ActionLink href={personal.github} external unavailableLabel={t.links.soon}>
            <GithubIcon />
            {t.links.github}
          </ActionLink>
          <ActionLink href={personal.linkedin} external unavailableLabel={t.links.soon}>
            <LinkedinIcon />
            {t.links.linkedin}
          </ActionLink>
          <ActionLink
            href={personal.whatsapp && `https://wa.me/${personal.whatsapp}`}
            external
            unavailableLabel={t.links.soon}
          >
            <WhatsappIcon />
            {t.links.whatsapp}
          </ActionLink>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
