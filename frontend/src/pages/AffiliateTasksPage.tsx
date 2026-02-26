import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAffiliateTasks, useUserAffiliateSubmissions, useSubmitAffiliateProof } from '../hooks/useQueries';
import { toast } from 'sonner';
import { Link2, CheckCircle2, Clock, XCircle, ExternalLink } from 'lucide-react';
import { AffiliateTaskStatus, type AffiliateTask } from '../backend';
import { Skeleton } from '@/components/ui/skeleton';

function StatusBadge({ status }: { status: AffiliateTaskStatus }) {
  if (status === AffiliateTaskStatus.Approved) {
    return (
      <span className="flex items-center gap-1 text-xs font-medium text-success">
        <CheckCircle2 className="w-3.5 h-3.5" /> Approved
      </span>
    );
  }
  if (status === AffiliateTaskStatus.Rejected) {
    return (
      <span className="flex items-center gap-1 text-xs font-medium text-destructive">
        <XCircle className="w-3.5 h-3.5" /> Rejected
      </span>
    );
  }
  return (
    <span className="flex items-center gap-1 text-xs font-medium text-gold">
      <Clock className="w-3.5 h-3.5" /> Pending Review
    </span>
  );
}

export default function AffiliateTasksPage() {
  const { data: tasks, isLoading: tasksLoading } = useAffiliateTasks();
  const { data: submissions, isLoading: submissionsLoading } = useUserAffiliateSubmissions();
  const submitProof = useSubmitAffiliateProof();

  const [selectedTask, setSelectedTask] = useState<AffiliateTask | null>(null);
  const [proofUrl, setProofUrl] = useState('');
  const [proofNote, setProofNote] = useState('');

  const getSubmission = (taskId: bigint) =>
    submissions?.find((s) => s.task.id === taskId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask) return;
    const proof = proofUrl.trim() || proofNote.trim();
    if (!proof) {
      toast.error('Please provide a proof URL or description');
      return;
    }
    try {
      await submitProof.mutateAsync({ taskId: selectedTask.id, proofUrl: proof });
      toast.success('Proof submitted! Awaiting admin review.');
      setSelectedTask(null);
      setProofUrl('');
      setProofNote('');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Submission failed';
      toast.error(msg);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">
      <h1 className="font-display text-2xl font-bold flex items-center gap-2">
        <Link2 className="w-6 h-6 text-primary" />
        Affiliate Tasks
      </h1>

      <p className="text-sm text-muted-foreground">
        Complete affiliate tasks and submit proof to earn rewards. Admin reviews and approves submissions.
      </p>

      {tasksLoading || submissionsLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full rounded-xl" />
          ))}
        </div>
      ) : !tasks || tasks.length === 0 ? (
        <Card className="border-dashed border-2">
          <CardContent className="p-8 text-center">
            <Link2 className="w-10 h-10 mx-auto mb-3 text-muted-foreground opacity-40" />
            <p className="text-muted-foreground text-sm">No affiliate tasks available yet.</p>
            <p className="text-xs text-muted-foreground mt-1">Check back soon!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => {
            const submission = getSubmission(task.id);
            return (
              <Card key={task.id.toString()} className="card-hover border-border/60">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-sm">{task.title}</h3>
                        <Badge variant="outline" className="text-xs shrink-0">
                          {task.proofType}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mb-2 line-clamp-2">{task.description}</p>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-gold text-sm">
                          ₹{Number(task.rewardAmount).toLocaleString('en-IN')}
                        </span>
                        {submission ? (
                          <StatusBadge status={submission.status} />
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs"
                            onClick={() => setSelectedTask(task)}
                          >
                            <ExternalLink className="w-3 h-3 mr-1" />
                            Submit Proof
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Proof Submission Modal */}
      <Dialog open={!!selectedTask} onOpenChange={(open) => !open && setSelectedTask(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Submit Proof</DialogTitle>
            <DialogDescription>
              {selectedTask?.title} — Reward: ₹{Number(selectedTask?.rewardAmount ?? 0).toLocaleString('en-IN')}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="proofUrl">Proof URL (link)</Label>
              <Input
                id="proofUrl"
                placeholder="https://example.com/screenshot or affiliate link"
                value={proofUrl}
                onChange={(e) => setProofUrl(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="proofNote">Or describe your proof</Label>
              <Textarea
                id="proofNote"
                placeholder="Describe how you completed this task..."
                value={proofNote}
                onChange={(e) => setProofNote(e.target.value)}
                rows={3}
              />
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" className="flex-1" onClick={() => setSelectedTask(null)}>
                Cancel
              </Button>
              <Button type="submit" className="flex-1" disabled={submitProof.isPending}>
                {submitProof.isPending ? (
                  <span className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    Submitting...
                  </span>
                ) : (
                  'Submit'
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
