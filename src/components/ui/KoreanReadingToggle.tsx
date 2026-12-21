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
      className={`inline-flex min-h-9 items-center gap-2 rounded-badge border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-muted transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${className}`}
    >
      <span>{label}</span>
      <span className="text-[10px] font-bold text-accent" aria-hidden>{checked ? 'ON' : 'OFF'}</span>
      <span className={`relative h-5 w-9 rounded-full transition ${checked ? 'bg-accent' : 'bg-border'}`} aria-hidden>
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-all ${checked ? 'left-[18px]' : 'left-0.5'}`} />
      </span>
    </button>
  );
}
