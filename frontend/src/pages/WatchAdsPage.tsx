import { useState, useEffect, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useCompleteAdTask, useWalletBalance } from '../hooks/useQueries';
import { toast } from 'sonner';
import { PlayCircle, CheckCircle2, AlertCircle, Tv2 } from 'lucide-react';

const AD_DURATION = 30;
const DAILY_LIMIT = 10;
const AD_REWARD = 5;

const AD_CONTENT = [
  { title: 'Discover Amazing Products', subtitle: 'Shop the best deals online', color: '#1a5c3a' },
  { title: 'Learn New Skills Today', subtitle: 'Online courses for everyone', color: '#2d4a8a' },
  { title: 'Travel the World', subtitle: 'Best flight deals await you', color: '#7a3a1a' },
  { title: 'Invest in Your Future', subtitle: 'Smart financial planning', color: '#3a1a7a' },
];

export default function WatchAdsPage() {
  const [isWatching, setIsWatching] = useState(false);
  const [timeLeft, setTimeLeft] = useState(AD_DURATION);
  const [completedToday, setCompletedToday] = useState(0);
  const [currentAd, setCurrentAd] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const completeAdTask = useCompleteAdTask();
  const { refetch: refetchBalance } = useWalletBalance();

  // Load completed count from localStorage
  useEffect(() => {
    const today = new Date().toDateString();
    const stored = localStorage.getItem('taskgrow_ad_date');
    const count = parseInt(localStorage.getItem('taskgrow_ad_count') ?? '0', 10);
    if (stored === today) {
      setCompletedToday(count);
    } else {
      localStorage.setItem('taskgrow_ad_date', today);
      localStorage.setItem('taskgrow_ad_count', '0');
    }
  }, []);

  const startAd = () => {
    if (completedToday >= DAILY_LIMIT) return;
    setIsWatching(true);
    setTimeLeft(AD_DURATION);
    setCurrentAd(Math.floor(Math.random() * AD_CONTENT.length));
  };

  useEffect(() => {
    if (!isWatching) return;
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          handleAdComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current!);
  }, [isWatching]);

  const handleAdComplete = async () => {
    setIsWatching(false);
    try {
      await completeAdTask.mutateAsync();
      const newCount = completedToday + 1;
      setCompletedToday(newCount);
      localStorage.setItem('taskgrow_ad_count', newCount.toString());
      await refetchBalance();
      toast.success(`₹${AD_REWARD} credited to your wallet! 🎉`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to credit reward';
      toast.error(msg);
    }
  };

  const remaining = DAILY_LIMIT - completedToday;
  const progress = ((AD_DURATION - timeLeft) / AD_DURATION) * 100;
  const ad = AD_CONTENT[currentAd];

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">
      <h1 className="font-display text-2xl font-bold flex items-center gap-2">
        <Tv2 className="w-6 h-6 text-primary" />
        Watch Ads
      </h1>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="text-center">
          <CardContent className="p-3">
            <p className="font-display text-2xl font-bold text-primary">{completedToday}</p>
            <p className="text-xs text-muted-foreground">Watched Today</p>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="p-3">
            <p className="font-display text-2xl font-bold text-gold">{remaining}</p>
            <p className="text-xs text-muted-foreground">Remaining</p>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="p-3">
            <p className="font-display text-2xl font-bold text-success">₹{completedToday * AD_REWARD}</p>
            <p className="text-xs text-muted-foreground">Earned Today</p>
          </CardContent>
        </Card>
      </div>

      {/* Ad Panel */}
      {isWatching ? (
        <Card className="overflow-hidden border-0 shadow-lg">
          <div
            className="h-48 flex flex-col items-center justify-center text-white p-6"
            style={{ backgroundColor: ad.color }}
          >
            <Tv2 className="w-10 h-10 mb-3 opacity-80" />
            <h3 className="font-display text-xl font-bold text-center">{ad.title}</h3>
            <p className="text-sm opacity-80 mt-1 text-center">{ad.subtitle}</p>
            <div className="mt-4 px-4 py-1.5 bg-white/20 rounded-full text-sm font-medium">
              Sponsored Content
            </div>
          </div>
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Ad playing...</span>
              <span className="font-bold text-primary">{timeLeft}s remaining</span>
            </div>
            <Progress value={progress} className="h-2" />
            <p className="text-xs text-muted-foreground text-center">
              Please wait for the ad to complete to earn your reward
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-dashed border-2 border-border">
          <CardContent className="p-8 flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
              <PlayCircle className="w-8 h-8 text-primary" />
            </div>
            <h3 className="font-semibold text-lg mb-1">Watch an Ad</h3>
            <p className="text-sm text-muted-foreground mb-2">
              Watch a 30-second ad and earn <span className="font-bold text-gold">₹{AD_REWARD}</span>
            </p>
            <p className="text-xs text-muted-foreground mb-6">
              {remaining > 0
                ? `${remaining} of ${DAILY_LIMIT} views remaining today`
                : 'Daily limit reached. Come back tomorrow!'}
            </p>

            {remaining <= 0 ? (
              <div className="flex items-center gap-2 text-destructive text-sm">
                <AlertCircle className="w-4 h-4" />
                <span>Daily limit reached</span>
              </div>
            ) : (
              <Button onClick={startAd} size="lg" className="px-8">
                <PlayCircle className="w-4 h-4 mr-2" />
                Watch Ad Now
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Completed indicator */}
      {completedToday > 0 && !isWatching && (
        <Card className="bg-success/10 border-success/30">
          <CardContent className="p-3 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
            <p className="text-sm text-success font-medium">
              You've earned ₹{completedToday * AD_REWARD} from ads today!
            </p>
          </CardContent>
        </Card>
      )}

      {/* Info */}
      <Card className="bg-muted/50">
        <CardContent className="p-4 space-y-2">
          <h4 className="font-semibold text-sm">How it works</h4>
          <ul className="text-xs text-muted-foreground space-y-1">
            <li>• Watch a 30-second simulated ad</li>
            <li>• Earn ₹{AD_REWARD} per completed view</li>
            <li>• Maximum {DAILY_LIMIT} ads per day</li>
            <li>• Rewards credited instantly to your wallet</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
