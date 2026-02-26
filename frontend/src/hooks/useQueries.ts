import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type {
  UserProfile,
  AffiliateTask,
  AffiliateTaskSubmission,
  WithdrawalRequest,
  ReferralMilestone,
  FraudFlag,
} from '../backend';
import { ReferralBonusStatus } from '../backend';

// ── Profile ──────────────────────────────────────────────────────────────────

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      try {
        return await actor.getCallerUserProfile();
      } catch {
        // If the user is not yet registered (no #user role), return null
        return null;
      }
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useRegisterUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ username, referrerCode }: { username: string; referrerCode?: string }) => {
      if (!actor) throw new Error('Actor not available');
      // Pass null when no referral code is provided (backend expects string | null)
      return actor.registerUser(username, referrerCode && referrerCode.trim() !== '' ? referrerCode.trim() : null);
    },
    onSuccess: () => {
      // Invalidate all queries that depend on user profile / registration state
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
      queryClient.invalidateQueries({ queryKey: ['walletBalance'] });
      queryClient.invalidateQueries({ queryKey: ['checkInStreak'] });
      queryClient.invalidateQueries({ queryKey: ['referralMilestones'] });
      queryClient.invalidateQueries({ queryKey: ['milestoneStatus'] });
    },
  });
}

// ── Admin check ───────────────────────────────────────────────────────────────

export function useIsCallerAdmin() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['isCallerAdmin'],
    queryFn: async () => {
      if (!actor) return false;
      try {
        return await actor.isCallerAdmin();
      } catch {
        return false;
      }
    },
    enabled: !!actor && !actorFetching,
  });
}

// ── Wallet ────────────────────────────────────────────────────────────────────

export function useWalletBalance() {
  const { actor, isFetching: actorFetching } = useActor();
  // Also check if user profile exists to avoid calling before registration
  const profileQuery = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    enabled: false, // just read from cache
  });
  const isRegistered = !!profileQuery.data;

  return useQuery<bigint>({
    queryKey: ['walletBalance'],
    queryFn: async () => {
      if (!actor) return BigInt(0);
      try {
        return await actor.getWalletBalance();
      } catch {
        return BigInt(0);
      }
    },
    enabled: !!actor && !actorFetching && isRegistered,
    refetchInterval: 30000,
  });
}

// ── Daily Check-In ────────────────────────────────────────────────────────────

export function useCheckInStreak() {
  const { actor, isFetching: actorFetching } = useActor();
  const profileQuery = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    enabled: false,
  });
  const isRegistered = !!profileQuery.data;

  return useQuery<bigint>({
    queryKey: ['checkInStreak'],
    queryFn: async () => {
      if (!actor) return BigInt(0);
      try {
        return await actor.getCheckInStreak();
      } catch {
        return BigInt(0);
      }
    },
    enabled: !!actor && !actorFetching && isRegistered,
  });
}

export function useClaimDailyCheckIn() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.claimDailyCheckIn();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['walletBalance'] });
      queryClient.invalidateQueries({ queryKey: ['checkInStreak'] });
    },
  });
}

// ── Ad Tasks ──────────────────────────────────────────────────────────────────

export function useCompleteAdTask() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.completeAdTask();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['walletBalance'] });
    },
  });
}

// ── Affiliate Tasks ───────────────────────────────────────────────────────────

export function useAffiliateTasks() {
  const { actor, isFetching: actorFetching } = useActor();
  const profileQuery = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    enabled: false,
  });
  const isRegistered = !!profileQuery.data;

  return useQuery<AffiliateTask[]>({
    queryKey: ['affiliateTasks'],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.listAffiliateTasks();
      } catch {
        return [];
      }
    },
    enabled: !!actor && !actorFetching && isRegistered,
  });
}

export function useUserAffiliateSubmissions() {
  const { actor, isFetching: actorFetching } = useActor();
  const profileQuery = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    enabled: false,
  });
  const isRegistered = !!profileQuery.data;

  return useQuery<AffiliateTaskSubmission[]>({
    queryKey: ['userAffiliateSubmissions'],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.listUserAffiliateTaskSubmissions();
      } catch {
        return [];
      }
    },
    enabled: !!actor && !actorFetching && isRegistered,
  });
}

export function useSubmitAffiliateProof() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ taskId, proofUrl }: { taskId: bigint; proofUrl: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.submitAffiliateTaskProof(taskId, proofUrl);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userAffiliateSubmissions'] });
    },
  });
}

// ── Withdrawals ───────────────────────────────────────────────────────────────

export function useUserWithdrawals() {
  const { actor, isFetching: actorFetching } = useActor();
  const profileQuery = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    enabled: false,
  });
  const isRegistered = !!profileQuery.data;

  return useQuery<WithdrawalRequest[]>({
    queryKey: ['userWithdrawals'],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.listUserWithdrawals();
      } catch {
        return [];
      }
    },
    enabled: !!actor && !actorFetching && isRegistered,
  });
}

export function useRequestWithdrawal() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ amount, upiId }: { amount: bigint; upiId: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.requestWithdrawal(amount, upiId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userWithdrawals'] });
      queryClient.invalidateQueries({ queryKey: ['walletBalance'] });
    },
  });
}

// ── Referral Milestones ───────────────────────────────────────────────────────

export function useReferralMilestones() {
  const { actor, isFetching: actorFetching } = useActor();
  const profileQuery = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    enabled: false,
  });
  const isRegistered = !!profileQuery.data;

  return useQuery<ReferralMilestone[]>({
    queryKey: ['referralMilestones'],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.listReferralMilestones();
      } catch {
        return [];
      }
    },
    enabled: !!actor && !actorFetching && isRegistered,
  });
}

export function useMilestoneStatus() {
  const { actor, isFetching: actorFetching } = useActor();
  const profileQuery = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    enabled: false,
  });
  const isRegistered = !!profileQuery.data;

  return useQuery<ReferralBonusStatus | null>({
    queryKey: ['milestoneStatus'],
    queryFn: async () => {
      if (!actor) return null;
      try {
        return await actor.getMilestoneStatus();
      } catch {
        return null;
      }
    },
    enabled: !!actor && !actorFetching && isRegistered,
  });
}

// ── Admin ─────────────────────────────────────────────────────────────────────

export function useAllUsers() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<UserProfile[]>({
    queryKey: ['allUsers'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllUsers();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function usePendingWithdrawals() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<WithdrawalRequest[]>({
    queryKey: ['pendingWithdrawals'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listPendingWithdrawals();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useProcessWithdrawal() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ requestId, approve }: { requestId: bigint; approve: boolean }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.processWithdrawal(requestId, approve);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pendingWithdrawals'] });
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
    },
  });
}

export function useAllAffiliateSubmissions() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<AffiliateTaskSubmission[]>({
    queryKey: ['allAffiliateSubmissions'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listUserAffiliateTaskSubmissions();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useProcessAffiliateSubmission() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ submissionId, approve }: { submissionId: bigint; approve: boolean }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.processAffiliateSubmission(submissionId, approve);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allAffiliateSubmissions'] });
      queryClient.invalidateQueries({ queryKey: ['userAffiliateSubmissions'] });
    },
  });
}

export function useCreateAffiliateTask() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      title,
      description,
      rewardAmount,
      proofType,
    }: {
      title: string;
      description: string;
      rewardAmount: bigint;
      proofType: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createAffiliateTask(title, description, rewardAmount, proofType);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['affiliateTasks'] });
    },
  });
}

export function useDeleteAffiliateTask() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (taskId: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteAffiliateTask(taskId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['affiliateTasks'] });
    },
  });
}

export function useFraudFlags() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<FraudFlag[]>({
    queryKey: ['fraudFlags'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getFraudFlags();
    },
    enabled: !!actor && !actorFetching,
  });
}
