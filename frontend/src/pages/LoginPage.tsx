import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Shield, TrendingUp, Users, Wallet } from 'lucide-react';

export default function LoginPage() {
  const { login, isLoggingIn } = useInternetIdentity();

  const features = [
    { icon: TrendingUp, label: 'Earn by completing tasks' },
    { icon: Users, label: '10-level referral rewards' },
    { icon: Wallet, label: 'Instant wallet credits' },
    { icon: Shield, label: 'Secure & transparent' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Hero */}
      <div className="gradient-brand flex-1 flex flex-col items-center justify-center px-6 py-16 text-white">
        <div className="max-w-md w-full mx-auto text-center">
          <div className="flex justify-center mb-6">
            <img
              src="/assets/generated/taskgrow-logo.dim_256x256.png"
              alt="TaskGrow"
              className="w-24 h-24 rounded-3xl shadow-2xl"
            />
          </div>
          <h1 className="font-display text-4xl font-bold mb-2 tracking-tight">TaskGrow</h1>
          <p className="text-lg opacity-90 mb-2">Earn rewards. Grow your network.</p>
          <p className="text-sm opacity-70 mb-10">Complete tasks, refer friends, and unlock milestone bonuses up to ₹10,00,000</p>

          <div className="grid grid-cols-2 gap-3 mb-10">
            {features.map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2 bg-white/10 rounded-xl px-3 py-2.5 text-left">
                <Icon className="w-4 h-4 text-gold shrink-0" />
                <span className="text-xs font-medium">{label}</span>
              </div>
            ))}
          </div>

          <Button
            onClick={login}
            disabled={isLoggingIn}
            size="lg"
            className="w-full bg-gold text-gold-foreground hover:opacity-90 font-semibold text-base h-12 rounded-xl shadow-lg"
          >
            {isLoggingIn ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                Connecting...
              </span>
            ) : (
              'Login with Internet Identity'
            )}
          </Button>

          <p className="text-xs opacity-60 mt-4">
            Use your passkey, Google, Apple, or Microsoft account
          </p>
        </div>
      </div>

      {/* Legal note */}
      <div className="bg-background px-6 py-4 text-center">
        <p className="text-xs text-muted-foreground">
          By logging in, you agree to our terms. TaskGrow is not a deposit-based earning scheme.
          Rewards are subject to task completion and verification.{' '}
          <span className="text-primary underline cursor-pointer">Learn more</span>
        </p>
      </div>
    </div>
  );
}
