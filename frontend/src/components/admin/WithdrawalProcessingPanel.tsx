import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { usePendingWithdrawals, useProcessWithdrawal } from '../../hooks/useQueries';
import { toast } from 'sonner';
import { CheckCircle2, XCircle, Clock } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

function formatINR(amount: bigint) {
  return `₹${Number(amount).toLocaleString('en-IN')}`;
}

function formatDate(ts: bigint) {
  return new Date(Number(ts) / 1_000_000).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
}

export default function WithdrawalProcessingPanel() {
  const { data: pending, isLoading } = usePendingWithdrawals();
  const processWithdrawal = useProcessWithdrawal();

  const handleProcess = async (requestId: bigint, approve: boolean) => {
    try {
      await processWithdrawal.mutateAsync({ requestId, approve });
      toast.success(approve ? 'Withdrawal approved!' : 'Withdrawal rejected.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Action failed';
      toast.error(msg);
    }
  };

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        {pending?.length ?? 0} pending withdrawal{(pending?.length ?? 0) !== 1 ? 's' : ''}
      </p>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-xl" />
          ))}
        </div>
      ) : !pending || pending.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <Clock className="w-8 h-8 mx-auto mb-2 opacity-40" />
          <p className="text-sm">No pending withdrawals</p>
        </div>
      ) : (
        pending.map((req) => (
          <Card key={req.id.toString()} className="border-gold/30 bg-gold/5">
            <CardContent className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-lg">{formatINR(req.amount)}</p>
                  <p className="text-xs text-muted-foreground">UPI: <span className="font-mono">{req.upiId}</span></p>
                  <p className="text-xs text-muted-foreground font-mono truncate max-w-[200px]">
                    {req.user.toString().slice(0, 20)}...
                  </p>
                  <p className="text-xs text-muted-foreground">Requested: {formatDate(req.requestedAt)}</p>
                </div>
                <span className="text-xs bg-gold/20 text-gold px-2 py-1 rounded-full font-medium">Pending</span>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  className="flex-1 bg-success/15 text-success hover:bg-success/25 border border-success/30"
                  variant="outline"
                  onClick={() => handleProcess(req.id, true)}
                  disabled={processWithdrawal.isPending}
                >
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                  Approve
                </Button>
                <Button
                  size="sm"
                  className="flex-1"
                  variant="destructive"
                  onClick={() => handleProcess(req.id, false)}
                  disabled={processWithdrawal.isPending}
                >
                  <XCircle className="w-3.5 h-3.5 mr-1" />
                  Reject
                </Button>
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
