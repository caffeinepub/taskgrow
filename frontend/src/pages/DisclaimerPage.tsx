import { Card, CardContent } from '@/components/ui/card';
import { Shield, AlertTriangle, CheckCircle2, Scale } from 'lucide-react';

export default function DisclaimerPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <div className="text-center space-y-2">
        <div className="flex justify-center">
          <div className="w-14 h-14 rounded-2xl gradient-brand flex items-center justify-center">
            <Scale className="w-7 h-7 text-white" />
          </div>
        </div>
        <h1 className="font-display text-2xl font-bold">Legal Disclaimer</h1>
        <p className="text-sm text-muted-foreground">Please read this carefully before using TaskGrow</p>
      </div>

      <Card className="border-gold/30 bg-gold/5">
        <CardContent className="p-4 flex gap-3">
          <AlertTriangle className="w-5 h-5 text-gold shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-sm mb-1">Important Notice</p>
            <p className="text-xs text-muted-foreground">
              TaskGrow is a task-based reward platform. It is NOT a deposit-based earning scheme, investment platform, or financial product. Please read all sections below carefully.
            </p>
          </div>
        </CardContent>
      </Card>

      {[
        {
          icon: Shield,
          title: '1. Not a Deposit-Based Scheme',
          content: `TaskGrow does not require any monetary deposit or investment from users to participate. Users earn rewards exclusively by completing legitimate tasks such as watching advertisements, completing affiliate tasks, and daily check-ins. No money is required to join or earn on this platform. Any scheme requiring payment to join is fraudulent and not affiliated with TaskGrow.`,
        },
        {
          icon: CheckCircle2,
          title: '2. Rewards Subject to Verification',
          content: `All rewards, including referral bonuses, affiliate task rewards, and withdrawal requests, are subject to verification and approval by TaskGrow administrators. The platform reserves the right to withhold, cancel, or reverse rewards in cases of suspected fraud, abuse, or violation of platform terms. Approval of rewards is at the sole discretion of the platform administrators.`,
        },
        {
          icon: AlertTriangle,
          title: '3. No Income Guarantee',
          content: `TaskGrow does not guarantee any specific level of income or earnings. The amounts shown as potential rewards (including referral milestone bonuses) are maximum possible rewards contingent on meeting all specified conditions. Actual earnings will vary based on task completion, referral activity, and platform availability. Past performance of other users does not guarantee similar results.`,
        },
        {
          icon: Scale,
          title: '4. Referral Program Terms',
          content: `The referral program is designed to reward users for genuinely introducing new members to the platform. Referral bonuses are one-time milestone rewards and are not recurring commissions. Artificial inflation of referral counts, use of fake accounts, or any form of referral manipulation is strictly prohibited and will result in account suspension and forfeiture of all rewards.`,
        },
        {
          icon: Shield,
          title: '5. Compliance with Applicable Laws',
          content: `Users are solely responsible for ensuring their participation in TaskGrow complies with all applicable local, state, and national laws and regulations, including tax obligations on any rewards earned. TaskGrow is not responsible for any legal or tax implications arising from user participation. Users in jurisdictions where such reward programs are restricted or prohibited should not participate.`,
        },
        {
          icon: CheckCircle2,
          title: '6. Platform Availability',
          content: `TaskGrow reserves the right to modify, suspend, or terminate any feature, reward structure, or the platform itself at any time without prior notice. The platform is provided "as is" without warranties of any kind. TaskGrow is not liable for any losses arising from platform downtime, technical issues, or changes to the reward structure.`,
        },
        {
          icon: AlertTriangle,
          title: '7. Fraud Prevention',
          content: `TaskGrow employs automated and manual fraud detection systems. Accounts found engaging in fraudulent activity, including but not limited to creating multiple accounts, manipulating referral systems, or abusing task completion systems, will be permanently suspended. All rewards associated with fraudulent accounts will be forfeited. TaskGrow reserves the right to take legal action against users engaged in fraud.`,
        },
      ].map(({ icon: Icon, title, content }) => (
        <Card key={title} className="border-border/60">
          <CardContent className="p-4 space-y-2">
            <div className="flex items-center gap-2">
              <Icon className="w-4 h-4 text-primary shrink-0" />
              <h3 className="font-semibold text-sm">{title}</h3>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">{content}</p>
          </CardContent>
        </Card>
      ))}

      <Card className="bg-muted/50">
        <CardContent className="p-4 text-center">
          <p className="text-xs text-muted-foreground">
            Last updated: {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            By using TaskGrow, you acknowledge that you have read, understood, and agree to this disclaimer.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
