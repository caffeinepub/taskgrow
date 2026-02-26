import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Wallet, ArrowDownCircle } from 'lucide-react';

interface Props {
  balance: bigint;
  onWithdraw: () => void;
}

export default function WalletBalanceCard({ balance, onWithdraw }: Props) {
  const formatted = `₹${Number(balance).toLocaleString('en-IN')}`;

  return (
    <Card className="gradient-brand text-white border-0 shadow-lg overflow-hidden">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Wallet className="w-4 h-4 text-white/70" />
              <p className="text-white/70 text-xs font-medium">Wallet Balance</p>
            </div>
            <p className="font-display text-3xl font-bold tracking-tight">{formatted}</p>
            <p className="text-white/60 text-xs mt-1">Available for withdrawal</p>
          </div>
          <Button
            size="sm"
            onClick={onWithdraw}
            className="bg-white/20 hover:bg-white/30 text-white border-0 text-xs h-8"
          >
            <ArrowDownCircle className="w-3.5 h-3.5 mr-1" />
            Withdraw
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
