import { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface Props {
  onLearnMore: () => void;
}

export default function DisclaimerBanner({ onLearnMore }: Props) {
  const [dismissed, setDismissed] = useState(() => {
    return localStorage.getItem('taskgrow_disclaimer_dismissed') === 'true';
  });

  if (dismissed) return null;

  const handleDismiss = () => {
    localStorage.setItem('taskgrow_disclaimer_dismissed', 'true');
    setDismissed(true);
  };

  return (
    <div className="bg-gold/10 border border-gold/30 rounded-xl p-3 flex items-start gap-2.5 animate-slide-up">
      <AlertTriangle className="w-4 h-4 text-gold shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        <p className="text-xs text-foreground/80">
          <span className="font-semibold">Disclaimer:</span> TaskGrow is not a deposit-based scheme. Rewards are subject to task completion and admin verification. No income is guaranteed.{' '}
          <button
            onClick={onLearnMore}
            className="text-primary underline underline-offset-2 font-medium"
          >
            Learn more
          </button>
        </p>
      </div>
      <button
        onClick={handleDismiss}
        className="text-muted-foreground hover:text-foreground transition-colors shrink-0"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
