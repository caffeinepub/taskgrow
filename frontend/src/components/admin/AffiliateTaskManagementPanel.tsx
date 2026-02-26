import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import {
  useAffiliateTasks,
  useAllAffiliateSubmissions,
  useCreateAffiliateTask,
  useDeleteAffiliateTask,
  useProcessAffiliateSubmission,
} from '../../hooks/useQueries';
import { toast } from 'sonner';
import { Trash2, CheckCircle2, XCircle, Link2 } from 'lucide-react';
import { AffiliateTaskStatus } from '../../backend';
import { Skeleton } from '@/components/ui/skeleton';

function formatDate(ts: bigint) {
  return new Date(Number(ts) / 1_000_000).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function AffiliateTaskManagementPanel() {
  const { data: tasks, isLoading: tasksLoading } = useAffiliateTasks();
  const { data: submissions, isLoading: submissionsLoading } = useAllAffiliateSubmissions();
  const createTask = useCreateAffiliateTask();
  const deleteTask = useDeleteAffiliateTask();
  const processSubmission = useProcessAffiliateSubmission();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [reward, setReward] = useState('');
  const [proofType, setProofType] = useState('URL');

  const pendingSubmissions =
    submissions?.filter((s) => s.status === AffiliateTaskStatus.Pending) ?? [];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !reward) {
      toast.error('Please fill all fields');
      return;
    }
    const rewardNum = parseInt(reward, 10);
    if (isNaN(rewardNum) || rewardNum <= 0) {
      toast.error('Enter a valid reward amount');
      return;
    }
    try {
      await createTask.mutateAsync({
        title: title.trim(),
        description: description.trim(),
        rewardAmount: BigInt(rewardNum),
        proofType: proofType.trim() || 'URL',
      });
      toast.success('Task created!');
      setTitle('');
      setDescription('');
      setReward('');
      setProofType('URL');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to create task';
      toast.error(msg);
    }
  };

  const handleDelete = async (taskId: bigint) => {
    try {
      await deleteTask.mutateAsync(taskId);
      toast.success('Task deleted');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete task';
      toast.error(msg);
    }
  };

  const handleProcess = async (submissionId: bigint, approve: boolean) => {
    try {
      await processSubmission.mutateAsync({ submissionId, approve });
      toast.success(approve ? 'Submission approved! Reward credited.' : 'Submission rejected.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Action failed';
      toast.error(msg);
    }
  };

  return (
    <Tabs defaultValue="tasks">
      <TabsList className="w-full">
        <TabsTrigger value="tasks" className="flex-1">
          Tasks ({tasks?.length ?? 0})
        </TabsTrigger>
        <TabsTrigger value="submissions" className="flex-1">
          Pending ({pendingSubmissions.length})
        </TabsTrigger>
        <TabsTrigger value="create" className="flex-1">
          Create New
        </TabsTrigger>
      </TabsList>

      {/* Task List */}
      <TabsContent value="tasks" className="mt-4 space-y-3">
        {tasksLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-xl" />
          ))
        ) : !tasks || tasks.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Link2 className="w-8 h-8 mx-auto mb-2 opacity-40" />
            <p className="text-sm">No tasks created yet</p>
          </div>
        ) : (
          tasks.map((task) => (
            <Card key={task.id.toString()} className="border-border/60">
              <CardContent className="p-3 flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-sm truncate">{task.title}</p>
                    <span className="text-xs font-bold text-gold shrink-0">
                      ₹{Number(task.rewardAmount).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                    {task.description}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs bg-secondary px-2 py-0.5 rounded-full">
                      {task.proofType}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Created: {formatDate(task.createdAt)}
                    </span>
                  </div>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  className="w-8 h-8 text-destructive hover:bg-destructive/10 shrink-0"
                  onClick={() => handleDelete(task.id)}
                  disabled={deleteTask.isPending}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </CardContent>
            </Card>
          ))
        )}
      </TabsContent>

      {/* Pending Submissions */}
      <TabsContent value="submissions" className="mt-4 space-y-3">
        {submissionsLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full rounded-xl" />
          ))
        ) : pendingSubmissions.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <CheckCircle2 className="w-8 h-8 mx-auto mb-2 opacity-40" />
            <p className="text-sm">No pending submissions</p>
          </div>
        ) : (
          pendingSubmissions.map((sub) => (
            <Card key={sub.id.toString()} className="border-gold/30 bg-gold/5">
              <CardContent className="p-4 space-y-3">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <p className="font-semibold text-sm">{sub.task.title}</p>
                    <span className="text-xs font-bold text-gold">
                      ₹{Number(sub.task.rewardAmount).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground font-mono truncate">
                    User: {sub.user.toString().slice(0, 24)}...
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Submitted: {formatDate(sub.submittedAt)}
                  </p>
                  <div className="mt-2 p-2 bg-background rounded-lg border border-border/50">
                    <p className="text-xs font-medium mb-0.5">Proof:</p>
                    <p className="text-xs text-muted-foreground break-all">{sub.proofUrl}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    className="flex-1 bg-success/15 text-success hover:bg-success/25 border border-success/30"
                    variant="outline"
                    onClick={() => handleProcess(sub.id, true)}
                    disabled={processSubmission.isPending}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    className="flex-1"
                    variant="destructive"
                    onClick={() => handleProcess(sub.id, false)}
                    disabled={processSubmission.isPending}
                  >
                    <XCircle className="w-3.5 h-3.5 mr-1" />
                    Reject
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </TabsContent>

      {/* Create Task Form */}
      <TabsContent value="create" className="mt-4">
        <Card>
          <CardContent className="p-4">
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="taskTitle">Task Title</Label>
                <Input
                  id="taskTitle"
                  placeholder="e.g. Sign up on XYZ platform"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={100}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="taskDesc">Description</Label>
                <Textarea
                  id="taskDesc"
                  placeholder="Describe what the user needs to do..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="taskReward">Reward (₹)</Label>
                  <Input
                    id="taskReward"
                    type="number"
                    placeholder="e.g. 500"
                    value={reward}
                    onChange={(e) => setReward(e.target.value)}
                    min={1}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="proofType">Proof Type</Label>
                  <Input
                    id="proofType"
                    placeholder="URL / Screenshot"
                    value={proofType}
                    onChange={(e) => setProofType(e.target.value)}
                  />
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={createTask.isPending}>
                {createTask.isPending ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    Creating...
                  </span>
                ) : (
                  'Create Task'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
