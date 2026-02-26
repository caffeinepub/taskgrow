type Page = 'dashboard' | 'wallet' | 'watch-ads' | 'affiliate-tasks' | 'referral' | 'withdrawal' | 'disclaimer' | 'admin';

interface Props {
  onNavigate: (page: Page) => void;
}

export default function Footer({ onNavigate }: Props) {
  const year = new Date().getFullYear();
  const hostname = typeof window !== 'undefined' ? encodeURIComponent(window.location.hostname) : 'taskgrow';

  return (
    <footer className="hidden md:block border-t border-border/60 bg-card/80 mt-auto">
      <div className="max-w-4xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
        <div className="flex items-center gap-4">
          <span className="font-display font-semibold text-foreground">TaskGrow</span>
          <button
            onClick={() => onNavigate('disclaimer')}
            className="hover:text-foreground transition-colors underline underline-offset-2"
          >
            Legal Disclaimer
          </button>
        </div>
        <div className="flex items-center gap-1">
          <span>© {year} Built with</span>
          <span className="text-gold">♥</span>
          <span>using</span>
          <a
            href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${hostname}`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </div>
      </div>
    </footer>
  );
}
