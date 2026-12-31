interface KoreanReadingToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  className?: string;
  label?: string;
}

export function KoreanReadingToggle({ checked, onChange, className = '', label = '한글 발음 표시' }: KoreanReadingToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`inline-flex min-h-9 items-center gap-2 text-xs font-bold text-muted transition hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${className}`}
    >
      <span>{label}</span>
      <span className={`relative h-6 w-10 rounded-full transition ${checked ? 'bg-brand' : 'bg-border'}`} aria-hidden>
        <span className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-all ${checked ? 'left-5' : 'left-1'}`} />
      </span>
    </button>
  );
}
