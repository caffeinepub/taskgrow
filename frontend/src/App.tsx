import { useEffect, useState } from 'react';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile } from './hooks/useQueries';
import LoginPage from './pages/LoginPage';
import ProfileSetupModal from './pages/ProfileSetupModal';
import DashboardPage from './pages/DashboardPage';
import WalletPage from './pages/WalletPage';
import WatchAdsPage from './pages/WatchAdsPage';
import AffiliateTasksPage from './pages/AffiliateTasksPage';
import ReferralPage from './pages/ReferralPage';
import WithdrawalPage from './pages/WithdrawalPage';
import DisclaimerPage from './pages/DisclaimerPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import MobileBottomNav from './components/layout/MobileBottomNav';

type Page =
  | 'dashboard'
  | 'wallet'
  | 'watch-ads'
  | 'affiliate-tasks'
  | 'referral'
  | 'withdrawal'
  | 'disclaimer'
  | 'admin';

function AppContent() {
  const { identity, isInitializing } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');

  // Handle referral code from URL
  const [referralCodeFromUrl, setReferralCodeFromUrl] = useState<string | undefined>(undefined);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('ref');
    if (ref) setReferralCodeFromUrl(ref);
  }, []);

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <img src="/assets/generated/taskgrow-logo.dim_256x256.png" alt="TaskGrow" className="w-16 h-16 rounded-2xl" />
          <div className="flex gap-1">
            <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0ms' }} />
            <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '150ms' }} />
            <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  // Only show profile setup when:
  // 1. User is authenticated
  // 2. Profile query has fully resolved (isFetched = true, not just loading)
  // 3. Profile is definitively null (not registered yet)
  // This prevents the modal from flashing during initial load
  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  // While waiting for the profile to load after authentication, show a loading screen
  // to prevent the dashboard from rendering in a broken state
  if (isAuthenticated && !isFetched) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <img src="/assets/generated/taskgrow-logo.dim_256x256.png" alt="TaskGrow" className="w-16 h-16 rounded-2xl" />
          <div className="flex gap-1">
            <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0ms' }} />
            <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '150ms' }} />
            <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
          <p className="text-muted-foreground text-sm">Loading your profile...</p>
        </div>
      </div>
    );
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard': return <DashboardPage onNavigate={setCurrentPage} />;
      case 'wallet': return <WalletPage />;
      case 'watch-ads': return <WatchAdsPage />;
      case 'affiliate-tasks': return <AffiliateTasksPage />;
      case 'referral': return <ReferralPage />;
      case 'withdrawal': return <WithdrawalPage />;
      case 'disclaimer': return <DisclaimerPage />;
      case 'admin': return <AdminDashboardPage />;
      default: return <DashboardPage onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {showProfileSetup && (
        <ProfileSetupModal referralCode={referralCodeFromUrl} />
      )}
      <Header currentPage={currentPage} onNavigate={setCurrentPage} />
      <main className="flex-1 pb-20 md:pb-0">
        {renderPage()}
      </main>
      <Footer onNavigate={setCurrentPage} />
      <MobileBottomNav currentPage={currentPage} onNavigate={setCurrentPage} />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <AppContent />
      <Toaster richColors position="top-center" />
    </ThemeProvider>
  );
}
