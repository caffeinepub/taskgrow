import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useWalletBalance, useUserWithdrawals } from '../hooks/useQueries';
import { Wallet, ArrowDownCircle, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

function formatINR(amount: bigint) {
  return `₹${Number(amount).toLocaleString('en-IN')}`;
}

function formatDate(ts: bigint) {
  return new Date(Number(ts) / 1_000_000).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
}

export default function WalletPage() {
  const { data: balance, isLoading: balanceLoading } = useWalletBalance();
  const { data: withdrawals, isLoading: withdrawalsLoading } = useUserWithdrawals();

  const statusColor = (status: string) => {
    if (status === 'Approved') return 'bg-success/15 text-success border-success/30';
    if (status === 'Rejected') return 'bg-destructive/15 text-destructive border-destructive/30';
    return 'bg-gold/15 text-gold border-gold/30';
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">
      <h1 className="font-display text-2xl font-bold flex items-center gap-2">
        <Wallet className="w-6 h-6 text-primary" />
        My Wallet
      </h1>

      {/* Balance Card */}
      <Card className="gradient-brand text-white border-0 shadow-lg">
        <CardContent className="p-6">
          <p className="text-white/70 text-sm mb-1">Available Balance</p>
          {balanceLoading ? (
            <Skeleton className="h-10 w-40 bg-white/20" />
          ) : (
            <p className="font-display text-4xl font-bold">{formatINR(balance ?? BigInt(0))}</p>
          )}
          <p className="text-white/60 text-xs mt-2">Minimum withdrawal: ₹500</p>
        </CardContent>
      </Card>

      {/* Withdrawal History */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <ArrowDownCircle className="w-4 h-4 text-primary" />
            Withdrawal History
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {withdrawalsLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-xl" />
            ))
          ) : !withdrawals || withdrawals.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Clock className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-sm">No withdrawal requests yet</p>
            </div>
          ) : (
            [...withdrawals]
              .sort((a, b) => Number(b.requestedAt) - Number(a.requestedAt))
              .map((w) => (
                <div key={w.id.toString()} className="flex items-center justify-between p-3 rounded-xl bg-secondary/50 border border-border/50">
                  <div>
                    <p className="font-semibold text-sm">{formatINR(w.amount)}</p>
                    <p className="text-xs text-muted-foreground">UPI: {w.upiId}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(w.requestedAt)}</p>
                  </div>
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${statusColor(w.status as string)}`}>
                    {w.status as string}
                  </span>
                </div>
              ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
