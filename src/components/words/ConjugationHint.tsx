import { Badge } from '@/components/ui/Badge';

interface ConjugationHintProps {
  hint?: string;
}

export function ConjugationHint({ hint }: ConjugationHintProps) {
  if (!hint) return null;
  return (
    <div className="mt-2 flex items-start gap-2 rounded-button bg-accent/5 px-3 py-2 text-xs leading-5 text-muted">
      <Badge tone="accent" className="shrink-0">활용 힌트</Badge>
      <span>{hint}</span>
    </div>
  );
}
