import type { ReactNode } from 'react';

type Variant = 'primary' | 'secondary';

const BASE =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 text-base font-semibold transition-colors duration-200';
const VARIANTS: Record<Variant, string> = {
  primary: 'bg-action text-white hover:bg-action-hover active:translate-y-px',
  secondary: 'border border-line-strong bg-surface text-ink hover:border-accent hover:text-accent active:translate-y-px',
};
const DISABLED = 'cursor-not-allowed border border-dashed border-line-strong bg-transparent text-muted';

interface ActionLinkProps {
  /** Cadena vacía: el enlace todavía no existe y se muestra deshabilitado. */
  href: string;
  unavailableLabel: string;
  variant?: Variant;
  download?: boolean;
  external?: boolean;
  className?: string;
  children: ReactNode;
}

export function ActionLink({
  href,
  unavailableLabel,
  variant = 'secondary',
  download,
  external,
  className = '',
  children,
}: ActionLinkProps) {
  if (!href) {
    return (
      <span role="link" aria-disabled="true" title={unavailableLabel} className={`${BASE} ${DISABLED} ${className}`}>
        {children}
        <span className="sr-only">({unavailableLabel})</span>
      </span>
    );
  }
  return (
    <a
      href={href}
      download={download}
      {...(external && { target: '_blank', rel: 'noreferrer' })}
      className={`${BASE} ${VARIANTS[variant]} ${className}`}
    >
      {children}
    </a>
  );
}

interface ButtonProps {
  type?: 'button' | 'submit';
  variant?: Variant;
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
  describedBy?: string;
  children: ReactNode;
}

export function Button({ type = 'button', variant = 'secondary', disabled, onClick, className = '', describedBy, children }: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      aria-describedby={describedBy}
      className={`${BASE} ${disabled ? DISABLED : VARIANTS[variant]} ${className}`}
    >
      {children}
    </button>
  );
}
