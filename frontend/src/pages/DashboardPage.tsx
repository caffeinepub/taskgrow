import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useGetCallerUserProfile, useWalletBalance } from '../hooks/useQueries';
import DailyCheckInCard from '../components/dashboard/DailyCheckInCard';
import DisclaimerBanner from '../components/dashboard/DisclaimerBanner';
import WalletBalanceCard from '../components/wallet/WalletBalanceCard';
import { PlayCircle, Link2, Wallet, Users, ChevronRight, TrendingUp } from 'lucide-react';

type Page = 'dashboard' | 'wallet' | 'watch-ads' | 'affiliate-tasks' | 'referral' | 'withdrawal' | 'disclaimer' | 'admin';

interface Props {
  onNavigate: (page: Page) => void;
}

export default function DashboardPage({ onNavigate }: Props) {
  const { data: profile } = useGetCallerUserProfile();
  const { data: balance } = useWalletBalance();

  const quickActions = [
    {
      icon: PlayCircle,
      label: 'Watch Ads',
      desc: 'Earn ₹5 per ad',
      color: 'text-primary',
      bg: 'bg-primary/10',
      page: 'watch-ads' as Page,
    },
    {
      icon: Link2,
      label: 'Affiliate Tasks',
      desc: 'Submit proof & earn',
      color: 'text-gold',
      bg: 'bg-gold/10',
      page: 'affiliate-tasks' as Page,
    },
    {
      icon: Users,
      label: 'Referrals',
      desc: 'Up to ₹10,00,000',
      color: 'text-success',
      bg: 'bg-success/10',
      page: 'referral' as Page,
    },
    {
      icon: Wallet,
      label: 'Withdraw',
      desc: 'Min ₹500',
      color: 'text-destructive',
      bg: 'bg-destructive/10',
      page: 'withdrawal' as Page,
    },
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">
      <DisclaimerBanner onLearnMore={() => onNavigate('disclaimer')} />

      {/* Hero Banner */}
      <div className="relative rounded-2xl overflow-hidden h-36 md:h-44">
        <img
          src="/assets/generated/dashboard-hero.dim_1200x400.png"
          alt="Dashboard Hero"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 gradient-brand opacity-70" />
        <div className="absolute inset-0 flex flex-col justify-center px-6">
          <p className="text-white/80 text-sm font-medium">Welcome back,</p>
          <h2 className="text-white font-display text-2xl font-bold">
            {profile?.username ?? 'Earner'} 👋
          </h2>
          <p className="text-white/70 text-xs mt-1">Level {profile?.level?.toString() ?? '1'} Member</p>
        </div>
      </div>

      {/* Wallet Balance */}
      <WalletBalanceCard balance={balance ?? BigInt(0)} onWithdraw={() => onNavigate('withdrawal')} />

      {/* Daily Check-In */}
      <DailyCheckInCard />

      {/* Quick Actions */}
      <div>
        <h3 className="font-display font-semibold text-base mb-3 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-primary" />
          Quick Actions
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {quickActions.map(({ icon: Icon, label, desc, color, bg, page }) => (
            <Card
              key={label}
              className="cursor-pointer card-hover border-border/60"
              onClick={() => onNavigate(page)}
            >
              <CardContent className="p-4">
                <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center mb-3`}>
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
                <p className="font-semibold text-sm">{label}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Referral CTA */}
      {profile && (
        <Card className="border-gold/30 bg-gold/5 cursor-pointer card-hover" onClick={() => onNavigate('referral')}>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="font-semibold text-sm">Your Referral Code</p>
              <p className="font-mono text-xs text-muted-foreground mt-0.5 truncate max-w-[200px]">
                {profile.referralCode}
              </p>
            </div>
            <div className="flex items-center gap-1 text-gold">
              <span className="text-xs font-medium">Share & Earn</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
