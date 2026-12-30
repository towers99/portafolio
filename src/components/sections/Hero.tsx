import { motion } from 'motion/react';
import { Download, Mail } from 'lucide-react';
import type { ReactNode } from 'react';
import { personal } from '../../data/personal';
import { useLanguage } from '../../hooks/useLanguage';
import { asset } from '../../lib/asset';
import { ActionLink } from '../ui/Button';
import { GithubIcon, LinkedinIcon } from '../ui/BrandIcons';
import { Skyline } from '../ui/Skyline';

export function Hero() {
  const { language, t } = useLanguage();
  return (
    <section id="home" aria-labelledby="hero-name" className="hero relative isolate flex flex-col overflow-hidden">
      <motion.div
        className="absolute inset-0 -z-10"
        initial={{ y: 90, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
      >
        <Skyline sky className="h-full" />
      </motion.div>

      <div className="shell w-full pt-[clamp(2.5rem,9svh,6.5rem)]">
        <h1 id="hero-name" aria-label={personal.name} className="font-display text-hero leading-[0.86]">
          <span aria-hidden className="-mb-[0.12em] block overflow-hidden pb-[0.12em]">
            <motion.span
              className="block whitespace-nowrap"
              initial={{ y: '105%' }}
              animate={{ y: 0 }}
              transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            >
              {personal.name}
            </motion.span>
          </span>
        </h1>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.75 }}>
          <p className="mt-7 text-2xl font-semibold sm:text-3xl">{t.hero.role}</p>
          <p className="mt-2 max-w-[38ch] text-lg text-muted sm:text-xl">{t.hero.tagline}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <ActionLink href="#projects" variant="primary" unavailableLabel={t.links.soon}>
              {t.hero.projects}
            </ActionLink>
            <ActionLink href="#contact" unavailableLabel={t.links.soon}>
              {t.hero.contact}
            </ActionLink>
            <ActionLink href={asset(personal.cv[language])} download unavailableLabel={t.links.soon} className="hero-solid">
              <Download size={18} aria-hidden />
              {t.hero.cv}
            </ActionLink>
          </div>

          <ul className="mt-5 flex gap-1">
            <SocialLink href={personal.github} label={t.links.github} icon={<GithubIcon />} />
            <SocialLink href={personal.linkedin} label={t.links.linkedin} icon={<LinkedinIcon />} />
            <SocialLink href={personal.formKey ? '#contact' : personal.email && `mailto:${personal.email}`} label={t.links.email} icon={<Mail size={21} aria-hidden />} />
          </ul>
        </motion.div>
      </div>
    </section>
  );
}

function SocialLink({ href, label, icon }: { href: string; label: string; icon: ReactNode }) {
  const { t } = useLanguage();
  const shape = 'grid size-11 place-items-center rounded-lg';
  return (
    <li>
      {href ? (
        <a
          href={href}
          aria-label={label}
          title={label}
          {...(href.startsWith('http') && { target: '_blank', rel: 'noreferrer' })}
          className={`${shape} text-ink transition-colors hover:bg-raised hover:text-accent`}
        >
          {icon}
        </a>
      ) : (
        <span role="link" aria-disabled="true" aria-label={`${label} (${t.links.soon})`} title={`${label}: ${t.links.soon}`} className={`${shape} cursor-not-allowed text-muted opacity-60`}>
          {icon}
        </span>
      )}
    </li>
  );
}
