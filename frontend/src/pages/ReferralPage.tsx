import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useGetCallerUserProfile, useReferralMilestones } from '../hooks/useQueries';
import { toast } from 'sonner';
import { Users, Copy, CheckCheck, Lock, Unlock, TrendingUp } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const MILESTONES = [
  { level: 0, label: 'Direct Referral', members: 1, bonus: 10000 },
  { level: 1, label: 'Level 1', members: 10, bonus: 100000 },
  { level: 2, label: 'Level 2', members: 20, bonus: 200000 },
  { level: 3, label: 'Level 3', members: 30, bonus: 300000 },
  { level: 4, label: 'Level 4', members: 40, bonus: 400000 },
  { level: 5, label: 'Level 5', members: 50, bonus: 500000 },
  { level: 6, label: 'Level 6', members: 60, bonus: 600000 },
  { level: 7, label: 'Level 7', members: 70, bonus: 700000 },
  { level: 8, label: 'Level 8', members: 80, bonus: 800000 },
  { level: 9, label: 'Level 9', members: 90, bonus: 900000 },
  { level: 10, label: 'Level 10', members: 100, bonus: 1000000 },
];

function formatINR(amount: number) {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(0)} Lakh`;
  return `₹${amount.toLocaleString('en-IN')}`;
}

export default function ReferralPage() {
  const { data: profile, isLoading: profileLoading } = useGetCallerUserProfile();
  const { data: milestones, isLoading: milestonesLoading } = useReferralMilestones();
  const [copied, setCopied] = useState(false);

  const referralLink = profile
    ? `${window.location.origin}?ref=${profile.referralCode}`
    : '';

  const handleCopy = async () => {
    if (!referralLink) return;
    await navigator.clipboard.writeText(referralLink);
    setCopied(true);
    toast.success('Referral link copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  const achievedLevels = new Set(milestones?.map((m) => Number(m.level)) ?? []);

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">
      <h1 className="font-display text-2xl font-bold flex items-center gap-2">
        <Users className="w-6 h-6 text-primary" />
        Referral Program
      </h1>

      {/* Referral Link */}
      <Card className="border-primary/30 bg-primary/5">
        <CardContent className="p-4 space-y-3">
          <div>
            <p className="font-semibold text-sm mb-1">Your Referral Link</p>
            {profileLoading ? (
              <Skeleton className="h-10 w-full rounded-lg" />
            ) : (
              <div className="flex gap-2">
                <div className="flex-1 bg-background border border-border rounded-lg px-3 py-2 text-xs font-mono truncate text-muted-foreground">
                  {referralLink}
                </div>
                <Button size="sm" variant="outline" onClick={handleCopy} className="shrink-0">
                  {copied ? <CheckCheck className="w-4 h-4 text-success" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            Share this link with friends. When they register using your link, you earn referral bonuses!
          </p>
        </CardContent>
      </Card>

      {/* Milestone Bonuses */}
      <div>
        <h2 className="font-display font-semibold text-base mb-3 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-gold" />
          Milestone Bonuses
        </h2>
        {milestonesLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {MILESTONES.map((m) => {
              const achieved = achievedLevels.has(m.level);
              return (
                <Card
                  key={m.level}
                  className={`border transition-all ${achieved ? 'border-gold/50 bg-gold/5' : 'border-border/50 opacity-80'}`}
                >
                  <CardContent className="p-3 flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${achieved ? 'bg-gold/20' : 'bg-muted'}`}>
                      {achieved ? (
                        <Unlock className="w-4 h-4 text-gold" />
                      ) : (
                        <Lock className="w-4 h-4 text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="font-semibold text-sm">{m.label}</p>
                        <p className={`font-bold text-sm ${achieved ? 'text-gold' : 'text-muted-foreground'}`}>
                          {formatINR(m.bonus)}
                        </p>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Requires {m.members} {m.members === 1 ? 'member' : 'members'}
                        {achieved && ' • Unlocked! 🎉'}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* How it works */}
      <Card className="bg-muted/50">
        <CardContent className="p-4 space-y-2">
          <h4 className="font-semibold text-sm">How Referral Bonuses Work</h4>
          <ul className="text-xs text-muted-foreground space-y-1">
            <li>• Share your unique referral link with friends</li>
            <li>• When they register, they become your direct referral</li>
            <li>• Bonuses are one-time rewards unlocked at each milestone</li>
            <li>• The referral chain goes up to 10 levels deep</li>
            <li>• Each milestone bonus is awarded only once</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
