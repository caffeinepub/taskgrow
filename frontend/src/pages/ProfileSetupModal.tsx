import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useRegisterUser } from '../hooks/useQueries';
import { toast } from 'sonner';
import { Sprout } from 'lucide-react';

interface Props {
  referralCode?: string;
}

export default function ProfileSetupModal({ referralCode }: Props) {
  const [username, setUsername] = useState('');
  const [refCode, setRefCode] = useState(referralCode ?? '');
  const registerUser = useRegisterUser();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      toast.error('Please enter a username');
      return;
    }
    try {
      await registerUser.mutateAsync({
        username: username.trim(),
        // Pass undefined when empty so the mutation sends null to backend
        referrerCode: refCode.trim() !== '' ? refCode.trim() : undefined,
      });
      toast.success('Welcome to TaskGrow! 🌱');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Registration failed';
      // Don't show "already registered" as an error — it means the profile
      // query will resolve on the next refetch
      if (msg.includes('already registered')) {
        toast.info('Account already exists. Loading your profile...');
      } else {
        toast.error(msg);
      }
    }
  };

  return (
    <Dialog open>
      <DialogContent className="sm:max-w-md" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <div className="flex justify-center mb-2">
            <div className="w-14 h-14 rounded-2xl gradient-brand flex items-center justify-center">
              <Sprout className="w-7 h-7 text-white" />
            </div>
          </div>
          <DialogTitle className="text-center font-display text-xl">Welcome to TaskGrow!</DialogTitle>
          <DialogDescription className="text-center">
            Set up your profile to start earning rewards
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label htmlFor="username">Your Name</Label>
            <Input
              id="username"
              placeholder="Enter your display name"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              maxLength={30}
              autoFocus
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="refcode">Referral Code (optional)</Label>
            <Input
              id="refcode"
              placeholder="Enter referral code if you have one"
              value={refCode}
              onChange={(e) => setRefCode(e.target.value)}
            />
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={registerUser.isPending || !username.trim()}
          >
            {registerUser.isPending ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                Setting up...
              </span>
            ) : (
              'Start Earning 🚀'
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
