import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useClaimDailyCheckIn, useCheckInStreak } from '../../hooks/useQueries';
import { toast } from 'sonner';
import { CalendarCheck, Flame, CheckCircle2 } from 'lucide-react';

const CHECK_IN_REWARD = 10;

export default function DailyCheckInCard() {
  const { data: streak } = useCheckInStreak();
  const claimCheckIn = useClaimDailyCheckIn();
  const [claimedToday, setClaimedToday] = useState(() => {
    const today = new Date().toDateString();
    return localStorage.getItem('taskgrow_checkin_date') === today;
  });

  const handleCheckIn = async () => {
    try {
      const newStreak = await claimCheckIn.mutateAsync();
      const today = new Date().toDateString();
      localStorage.setItem('taskgrow_checkin_date', today);
      setClaimedToday(true);
      toast.success(`Daily check-in claimed! ₹${CHECK_IN_REWARD} added. Streak: ${newStreak} days 🔥`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Check-in failed';
      if (msg.includes('already claimed')) {
        setClaimedToday(true);
        toast.info('Already checked in today. Come back tomorrow!');
      } else {
        toast.error(msg);
      }
    }
  };

  return (
    <Card className={`border transition-all ${claimedToday ? 'border-success/30 bg-success/5' : 'border-primary/30 bg-primary/5'}`}>
      <CardContent className="p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${claimedToday ? 'bg-success/20' : 'bg-primary/15'}`}>
            {claimedToday ? (
              <CheckCircle2 className="w-5 h-5 text-success" />
            ) : (
              <CalendarCheck className="w-5 h-5 text-primary" />
            )}
          </div>
          <div>
            <p className="font-semibold text-sm">Daily Check-In</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <Flame className="w-3.5 h-3.5 text-gold" />
              <span className="text-xs text-muted-foreground">
                {Number(streak ?? BigInt(0))} day streak
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1">
          <span className="text-xs font-bold text-gold">+₹{CHECK_IN_REWARD}</span>
          {claimedToday ? (
            <span className="text-xs text-success font-medium">Claimed ✓</span>
          ) : (
            <Button
              size="sm"
              className="h-7 text-xs px-3"
              onClick={handleCheckIn}
              disabled={claimCheckIn.isPending}
            >
              {claimCheckIn.isPending ? (
                <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : (
                'Check In'
              )}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
