import { Check, Copy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { personal } from '../../data/personal';
import { useLanguage } from '../../hooks/useLanguage';
import { ActionLink, Button } from '../ui/Button';
import { GithubIcon, LinkedinIcon, WhatsappIcon } from '../ui/BrandIcons';
import { SectionHeading } from '../ui/SectionHeading';
import { ContactForm } from './ContactForm';

export function Contact() {
  const { t } = useLanguage();
  return (
    <section id="contact" aria-labelledby="contact-title" className="shell section">
      <SectionHeading section="contact" title={t.contact.title} intro={t.contact.intro} />
      <div className="grid gap-x-20 gap-y-12 lg:grid-cols-[1fr_1.25fr]">
        <div>
          <EmailCard />
          <div className="mt-6 flex flex-wrap gap-3">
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
        </div>
        <ContactForm />
      </div>
    </section>
  );
}

function EmailCard() {
  const { t } = useLanguage();
  const [result, setResult] = useState<'idle' | 'copied' | 'failed'>('idle');

  useEffect(() => {
    if (result === 'idle') return;
    const timer = window.setTimeout(() => setResult('idle'), 4000);
    return () => window.clearTimeout(timer);
  }, [result]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(personal.email);
      setResult('copied');
    } catch {
      setResult('failed');
    }
  };

  return (
    <div>
      {personal.email ? (
        <a href={`mailto:${personal.email}`} className="text-xl font-semibold break-all underline decoration-accent decoration-2 underline-offset-4">
          {personal.email}
        </a>
      ) : (
        <p className="text-xl text-muted">{t.contact.emailSoon}</p>
      )}
      <div className="mt-4">
        <Button onClick={copy} disabled={!personal.email}>
          {result === 'copied' ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />}
          {result === 'copied' ? t.contact.copied : t.contact.copy}
        </Button>
      </div>
      <p role="status" className="mt-2 text-sm text-muted">
        {result === 'failed' && t.contact.copyFailed}
        {result === 'copied' && <span className="sr-only">{t.contact.copied}</span>}
      </p>
    </div>
  );
}
