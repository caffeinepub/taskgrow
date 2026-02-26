import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useWalletBalance, useUserWithdrawals, useRequestWithdrawal } from '../hooks/useQueries';
import { toast } from 'sonner';
import { Wallet, ArrowDownCircle, AlertCircle, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const MIN_WITHDRAWAL = 500;

function formatINR(amount: bigint | number) {
  return `₹${Number(amount).toLocaleString('en-IN')}`;
}

function formatDate(ts: bigint) {
  return new Date(Number(ts) / 1_000_000).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
}

function StatusIcon({ status }: { status: string }) {
  if (status === 'Approved') return <CheckCircle2 className="w-4 h-4 text-success" />;
  if (status === 'Rejected') return <XCircle className="w-4 h-4 text-destructive" />;
  return <Clock className="w-4 h-4 text-gold" />;
}

export default function WithdrawalPage() {
  const { data: balance, isLoading: balanceLoading } = useWalletBalance();
  const { data: withdrawals, isLoading: withdrawalsLoading } = useUserWithdrawals();
  const requestWithdrawal = useRequestWithdrawal();

  const [upiId, setUpiId] = useState('');
  const [amount, setAmount] = useState('');
  const [upiError, setUpiError] = useState('');
  const [amountError, setAmountError] = useState('');

  const validateUpi = (val: string) => {
    const upiRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/;
    return upiRegex.test(val);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpiError('');
    setAmountError('');

    if (!validateUpi(upiId)) {
      setUpiError('Enter a valid UPI ID (e.g., name@upi)');
      return;
    }

    const amountNum = parseInt(amount, 10);
    if (isNaN(amountNum) || amountNum < MIN_WITHDRAWAL) {
      setAmountError(`Minimum withdrawal is ₹${MIN_WITHDRAWAL}`);
      return;
    }

    const balanceNum = Number(balance ?? BigInt(0));
    if (amountNum > balanceNum) {
      setAmountError('Insufficient wallet balance');
      return;
    }

    try {
      await requestWithdrawal.mutateAsync({ amount: BigInt(amountNum), upiId });
      toast.success('Withdrawal request submitted! Admin will process it soon.');
      setUpiId('');
      setAmount('');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Request failed';
      toast.error(msg);
    }
  };

  const balanceNum = Number(balance ?? BigInt(0));

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">
      <h1 className="font-display text-2xl font-bold flex items-center gap-2">
        <ArrowDownCircle className="w-6 h-6 text-primary" />
        Withdraw Funds
      </h1>

      {/* Balance */}
      <Card className="gradient-brand text-white border-0">
        <CardContent className="p-4 flex items-center justify-between">
          <div>
            <p className="text-white/70 text-xs">Available Balance</p>
            {balanceLoading ? (
              <Skeleton className="h-8 w-32 bg-white/20 mt-1" />
            ) : (
              <p className="font-display text-2xl font-bold">{formatINR(balance ?? BigInt(0))}</p>
            )}
          </div>
          <Wallet className="w-8 h-8 text-white/60" />
        </CardContent>
      </Card>

      {/* Withdrawal Form */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Request Withdrawal</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="upiId">UPI ID</Label>
              <Input
                id="upiId"
                placeholder="yourname@upi"
                value={upiId}
                onChange={(e) => { setUpiId(e.target.value); setUpiError(''); }}
              />
              {upiError && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {upiError}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="amount">Amount (₹)</Label>
              <Input
                id="amount"
                type="number"
                placeholder={`Minimum ₹${MIN_WITHDRAWAL}`}
                value={amount}
                onChange={(e) => { setAmount(e.target.value); setAmountError(''); }}
                min={MIN_WITHDRAWAL}
                max={balanceNum}
              />
              {amountError && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {amountError}
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                Min: ₹{MIN_WITHDRAWAL} • Available: {formatINR(balance ?? BigInt(0))}
              </p>
            </div>

            <div className="bg-muted/50 rounded-lg p-3 text-xs text-muted-foreground space-y-1">
              <p className="font-medium text-foreground">Important Notes:</p>
              <p>• Withdrawals are processed manually by admin</p>
              <p>• Processing time: 1-3 business days</p>
              <p>• Amount is reserved from your wallet on submission</p>
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={requestWithdrawal.isPending || balanceNum < MIN_WITHDRAWAL}
            >
              {requestWithdrawal.isPending ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  Submitting...
                </span>
              ) : (
                'Submit Withdrawal Request'
              )}
            </Button>

            {balanceNum < MIN_WITHDRAWAL && (
              <p className="text-xs text-center text-muted-foreground">
                You need at least ₹{MIN_WITHDRAWAL} to withdraw
              </p>
            )}
          </form>
        </CardContent>
      </Card>

      {/* History */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Withdrawal History</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {withdrawalsLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-xl" />
            ))
          ) : !withdrawals || withdrawals.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No withdrawal requests yet</p>
          ) : (
            [...withdrawals]
              .sort((a, b) => Number(b.requestedAt) - Number(a.requestedAt))
              .map((w) => (
                <div key={w.id.toString()} className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50 border border-border/50">
                  <StatusIcon status={w.status as string} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-sm">{formatINR(w.amount)}</p>
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                        w.status as string === 'Approved' ? 'bg-success/15 text-success' :
                        w.status as string === 'Rejected' ? 'bg-destructive/15 text-destructive' :
                        'bg-gold/15 text-gold'
                      }`}>
                        {w.status as string}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">UPI: {w.upiId} • {formatDate(w.requestedAt)}</p>
                  </div>
                </div>
              ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
