import { siGithub, siWhatsapp } from 'simple-icons';

interface IconProps {
  className?: string;
}

export function PathIcon({ path, viewBox = '0 0 24 24', className = 'size-5' }: IconProps & { path: string; viewBox?: string }) {
  return (
    <svg viewBox={viewBox} fill="currentColor" aria-hidden className={className}>
      <path d={path} />
    </svg>
  );
}

export const GithubIcon = (props: IconProps) => <PathIcon path={siGithub.path} {...props} />;

export const WhatsappIcon = (props: IconProps) => <PathIcon path={siWhatsapp.path} {...props} />;

export const LinkedinIcon = (props: IconProps) => (
  <PathIcon
    path="M3 1h18a2 2 0 0 1 2 2v18a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2Zm1.5 8.5V19h3V9.5h-3ZM6 4.8a1.75 1.75 0 1 0 0 3.5 1.75 1.75 0 0 0 0-3.5ZM10 9.5V19h3v-5.1c0-1.4.7-2.1 1.8-2.1s1.7.7 1.7 2.1V19h3v-5.8c0-2.6-1.4-3.9-3.4-3.9-1.5 0-2.5.7-3.1 1.7V9.5h-3Z"
    {...props}
  />
);
