import { Card, CardContent } from '@/components/ui/card';
import { useFraudFlags } from '../../hooks/useQueries';
import { AlertTriangle, ShieldAlert, Activity, Users } from 'lucide-react';
import { FraudFlagReason } from '../../backend';
import { Skeleton } from '@/components/ui/skeleton';

function formatDate(ts: bigint) {
  return new Date(Number(ts) / 1_000_000).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function FraudTypeInfo({ type }: { type: FraudFlagReason }) {
  switch (type) {
    case FraudFlagReason.AdTaskOveruse:
      return (
        <span className="flex items-center gap-1 text-xs font-medium text-destructive">
          <Activity className="w-3.5 h-3.5" />
          Ad Task Overuse
        </span>
      );
    case FraudFlagReason.SuspiciousReferralActivity:
      return (
        <span className="flex items-center gap-1 text-xs font-medium text-gold">
          <Users className="w-3.5 h-3.5" />
          Suspicious Referral Activity
        </span>
      );
    case FraudFlagReason.ReferralBattlePattern:
      return (
        <span className="flex items-center gap-1 text-xs font-medium text-orange-500">
          <ShieldAlert className="w-3.5 h-3.5" />
          Referral Battle Pattern
        </span>
      );
    default:
      return (
        <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
          <AlertTriangle className="w-3.5 h-3.5" />
          Unknown
        </span>
      );
  }
}

function FraudTypeBadgeBg(type: FraudFlagReason): string {
  switch (type) {
    case FraudFlagReason.AdTaskOveruse:
      return 'border-destructive/30 bg-destructive/5';
    case FraudFlagReason.SuspiciousReferralActivity:
      return 'border-gold/30 bg-gold/5';
    case FraudFlagReason.ReferralBattlePattern:
      return 'border-orange-400/30 bg-orange-400/5';
    default:
      return 'border-border/60';
  }
}

export default function FraudDetectionPanel() {
  const { data: flags, isLoading } = useFraudFlags();

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <AlertTriangle className="w-4 h-4 text-destructive" />
        <p className="text-sm font-medium">
          {flags?.length ?? 0} fraud flag{(flags?.length ?? 0) !== 1 ? 's' : ''} detected
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-xl" />
          ))}
        </div>
      ) : !flags || flags.length === 0 ? (
        <div className="text-center py-10 text-muted-foreground">
          <ShieldAlert className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm font-medium">No fraud flags</p>
          <p className="text-xs mt-1">All accounts appear to be behaving normally</p>
        </div>
      ) : (
        <div className="space-y-3">
          {[...flags]
            .sort((a, b) => Number(b.createdAt) - Number(a.createdAt))
            .map((flag) => (
              <Card
                key={flag.id.toString()}
                className={`border ${FraudTypeBadgeBg(flag.fraudType)}`}
              >
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <FraudTypeInfo type={flag.fraudType} />
                    <span className="text-xs text-muted-foreground shrink-0">
                      {formatDate(flag.createdAt)}
                    </span>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground font-mono truncate">
                      User: {flag.user.toString().slice(0, 28)}...
                    </p>
                  </div>

                  <div className="p-2 bg-background/60 rounded-lg border border-border/40">
                    <p className="text-xs text-muted-foreground">{flag.details}</p>
                  </div>

                  <div className="flex items-center gap-1 pt-1">
                    <span className="text-xs text-muted-foreground">Flag ID: #{flag.id.toString()}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
        </div>
      )}

      {/* Info box */}
      <Card className="bg-muted/50 border-border/40">
        <CardContent className="p-3 space-y-1">
          <p className="text-xs font-medium">Fraud Detection Rules</p>
          <ul className="text-xs text-muted-foreground space-y-0.5">
            <li>• <span className="font-medium">Ad Task Overuse:</span> User exceeded daily ad task limit</li>
            <li>• <span className="font-medium">Suspicious Referral:</span> Rapid or artificial referral signups</li>
            <li>• <span className="font-medium">Referral Battle:</span> Coordinated referral manipulation patterns</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
