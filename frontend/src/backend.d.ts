import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface AffiliateTask {
    id: bigint;
    title: string;
    proofType: string;
    rewardAmount: bigint;
    createdAt: Time;
    createdBy: Principal;
    description: string;
}
export interface FraudFlag {
    id: bigint;
    createdAt: Time;
    createdBy: Principal;
    user: Principal;
    details: string;
    fraudType: FraudFlagReason;
}
export type Time = bigint;
export interface AdTask {
    id: bigint;
    timerDuration: bigint;
    rewardAmount: bigint;
    dailyLimit: bigint;
}
export interface AffiliateTaskSubmission {
    id: bigint;
    status: AffiliateTaskStatus;
    proofUrl: string;
    task: AffiliateTask;
    user: Principal;
    submittedAt: Time;
}
export interface WithdrawalRequest {
    id: bigint;
    status: WithdrawalStatus;
    user: Principal;
    processedAt?: Time;
    upiId: string;
    amount: bigint;
    requestedAt: Time;
}
export interface ReferralMilestone {
    bonusAmount: bigint;
    memberCount: bigint;
    achievedAt: Time;
    level: bigint;
}
export interface UserProfile {
    principal: Principal;
    referralCode: string;
    username: string;
    level: bigint;
    sponsor: Principal;
    registrationTime: Time;
}
export enum AffiliateTaskStatus {
    Approved = "Approved",
    Rejected = "Rejected",
    Pending = "Pending"
}
export enum FraudFlagReason {
    ReferralBattlePattern = "ReferralBattlePattern",
    AdTaskOveruse = "AdTaskOveruse",
    SuspiciousReferralActivity = "SuspiciousReferralActivity"
}
export enum ReferralBonusStatus {
    Awarded = "Awarded",
    Eligible = "Eligible",
    Revoked = "Revoked"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    assignUserRole(user: Principal, role: UserRole): Promise<void>;
    claimDailyCheckIn(): Promise<bigint>;
    completeAdTask(): Promise<bigint>;
    createAffiliateTask(title: string, description: string, rewardAmount: bigint, proofType: string): Promise<AffiliateTask>;
    deleteAffiliateTask(taskId: bigint): Promise<void>;
    getAllUsers(): Promise<Array<UserProfile>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCheckInStreak(): Promise<bigint>;
    getFraudFlags(): Promise<Array<FraudFlag>>;
    getMilestoneStatus(): Promise<ReferralBonusStatus | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getUserRankingsByEarnings(): Promise<Array<UserProfile>>;
    getUserRankingsByLevel(): Promise<Array<UserProfile>>;
    getUserRankingsByReferrals(): Promise<Array<UserProfile>>;
    getWalletBalance(): Promise<bigint>;
    isCallerAdmin(): Promise<boolean>;
    listAdTasks(): Promise<Array<AdTask>>;
    listAffiliateTasks(): Promise<Array<AffiliateTask>>;
    listPendingWithdrawals(): Promise<Array<WithdrawalRequest>>;
    listReferralMilestones(): Promise<Array<ReferralMilestone>>;
    listUserAffiliateTaskSubmissions(): Promise<Array<AffiliateTaskSubmission>>;
    listUserWithdrawals(): Promise<Array<WithdrawalRequest>>;
    processAffiliateSubmission(submissionId: bigint, approve: boolean): Promise<void>;
    processWithdrawal(requestId: bigint, approve: boolean): Promise<void>;
    registerUser(username: string, referrerCode: string | null): Promise<UserProfile>;
    requestWithdrawal(amount: bigint, upiId: string): Promise<WithdrawalRequest>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    submitAffiliateTaskProof(taskId: bigint, proofUrl: string): Promise<AffiliateTaskSubmission>;
}
