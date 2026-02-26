import { Home, Wallet, PlayCircle, Users, Link2 } from 'lucide-react';

type Page = 'dashboard' | 'wallet' | 'watch-ads' | 'affiliate-tasks' | 'referral' | 'withdrawal' | 'disclaimer' | 'admin';

interface Props {
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

const navItems = [
  { icon: Home, label: 'Home', page: 'dashboard' as Page },
  { icon: Wallet, label: 'Wallet', page: 'wallet' as Page },
  { icon: PlayCircle, label: 'Ads', page: 'watch-ads' as Page },
  { icon: Link2, label: 'Tasks', page: 'affiliate-tasks' as Page },
  { icon: Users, label: 'Refer', page: 'referral' as Page },
];

export default function MobileBottomNav({ currentPage, onNavigate }: Props) {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur border-t border-border/60 safe-area-inset-bottom">
      <div className="flex items-stretch h-16">
        {navItems.map(({ icon: Icon, label, page }) => {
          const active = currentPage === page;
          return (
            <button
              key={page}
              onClick={() => onNavigate(page)}
              className={`flex-1 flex flex-col items-center justify-center gap-0.5 transition-colors ${
                active ? 'text-primary' : 'text-muted-foreground'
              }`}
            >
              <Icon className={`w-5 h-5 transition-transform ${active ? 'scale-110' : ''}`} />
              <span className="text-[10px] font-medium">{label}</span>
              {active && (
                <span className="absolute bottom-0 w-8 h-0.5 bg-primary rounded-full" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
