interface SwitchProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function Switch({ label, checked, onChange }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex min-h-11 w-full items-center justify-between gap-6 rounded-md px-3 text-left hover:bg-raised"
    >
      {label}
      <span className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? 'bg-action' : 'bg-line-strong'}`}>
        <span
          className={`absolute top-1 left-1 size-4 rounded-full bg-white transition-transform duration-200 ${checked ? 'translate-x-5' : ''}`}
        />
      </span>
    </button>
  );
}
