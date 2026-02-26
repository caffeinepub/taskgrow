import Map "mo:core/Map";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  public type UserProfile = {
    principal : Principal;
    username : Text;
    referralCode : Text;
    sponsor : Principal;
    level : Nat;
    registrationTime : Time.Time;
  };

  public type AdTask = {
    id : Nat;
    rewardAmount : Nat;
    dailyLimit : Nat;
    timerDuration : Nat;
  };

  public type AffiliateTask = {
    id : Nat;
    title : Text;
    description : Text;
    rewardAmount : Nat;
    proofType : Text;
    createdBy : Principal;
    createdAt : Time.Time;
  };

  public type AffiliateTaskStatus = {
    #Pending;
    #Approved;
    #Rejected;
  };

  public type AffiliateTaskSubmission = {
    id : Nat;
    user : Principal;
    task : AffiliateTask;
    proofUrl : Text;
    submittedAt : Time.Time;
    status : AffiliateTaskStatus;
  };

  public type WithdrawalStatus = {
    #Pending;
    #Approved;
    #Rejected;
  };

  public type WithdrawalRequest = {
    id : Nat;
    user : Principal;
    amount : Nat;
    upiId : Text;
    status : WithdrawalStatus;
    requestedAt : Time.Time;
    processedAt : ?Time.Time;
  };

  public type ReferralMilestone = {
    level : Nat;
    memberCount : Nat;
    bonusAmount : Nat;
    achievedAt : Time.Time;
  };

  public type ReferralBonusStatus = {
    #Eligible;
    #Awarded;
    #Revoked;
  };

  public type UserWallet = {
    balance : Nat;
    totalEarned : Nat;
    adTaskEarnings : Nat;
    affiliateTaskEarnings : Nat;
    referralBonusEarnings : Nat;
    checkInEarnings : Nat;
    withdrawalRequests : [WithdrawalRequest];
  };

  public type ActivityType = {
    #AdTask;
    #AffiliateTask;
    #CheckIn;
    #ReferralMilestone;
    #WithdrawalRequestCreated;
    #WithdrawalApproved;
    #WithdrawalRejected;
  };

  public type UserActivity = {
    id : Nat;
    activityType : ActivityType;
    amount : Nat;
    timestamp : Time.Time;
    description : Text;
  };

  public type UserStats = {
    totalReferrals : Nat;
    completedAdTasks : Nat;
    completedAffiliateTasks : Nat;
    withdrawalRequested : Nat;
    withdrawalApproved : Nat;
    withdrawalRejected : Nat;
    checkInStreak : Nat;
  };

  public type FraudFlagReason = {
    #SuspiciousReferralActivity;
    #AdTaskOveruse;
    #ReferralBattlePattern;
  };

  public type FraudFlag = {
    id : Nat;
    user : Principal;
    fraudType : FraudFlagReason;
    details : Text;
    createdAt : Time.Time;
    createdBy : Principal;
  };

  public type AdminDashboard = {
    users : [UserProfile];
    walletBalances : [(Principal, Nat)];
    pendingWithdrawals : [WithdrawalRequest];
    pendingAffiliateTasks : [AffiliateTaskSubmission];
    fraudFlags : [FraudFlag];
  };

  public type RankingType = {
    #Earnings;
    #Referrals;
    #Level;
  };

  public type UserRanking = {
    rankingType : RankingType;
    users : [UserProfile];
  };

  module UserProfileModule {
    public func compare(a : UserProfile, b : UserProfile) : Order.Order {
      switch (Text.compare(a.username, b.username)) {
        case (#equal) {
          Int.compare(a.registrationTime, b.registrationTime);
        };
        case (order) { order };
      };
    };
  };

  let accessControlState = AccessControl.initState();

  include MixinAuthorization(accessControlState);

  let userProfiles = Map.empty<Principal, UserProfile>();
  let adTasks = Map.empty<Nat, AdTask>();
  let affiliateTasks = Map.empty<Nat, AffiliateTask>();
  let affiliateTaskSubmissions = Map.empty<Nat, AffiliateTaskSubmission>();
  let withdrawalRequests = Map.empty<Nat, WithdrawalRequest>();
  let referralMilestones = Map.empty<Principal, [ReferralMilestone]>();
  let referralBonusStatus = Map.empty<Principal, ReferralBonusStatus>();
  let wallets = Map.empty<Principal, UserWallet>();
  let activities = Map.empty<Principal, [UserActivity]>();
  let userStats = Map.empty<Principal, UserStats>();
  let fraudFlags = Map.empty<Principal, FraudFlag>();
  let nextId = Map.empty<Text, Nat>();

  // ── Profile helpers required by the frontend ──────────────────────────────

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can view their profile");
    };
    userProfiles.get(caller);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can save their profile");
    };
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    // A user may view their own profile; admins may view any profile.
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  // ── Registration (open to any authenticated principal, not guests) ─────────

  public shared ({ caller }) func registerUser(username : Text, referrerCode : ?Text) : async UserProfile {
    // Any non-anonymous caller may register; guests (anonymous) may not.
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous principals cannot register");
    };
    if (userProfiles.containsKey(caller)) {
      Runtime.trap("User already registered");
    };

    let referralCode = caller.toText();
    let timestamp = Time.now();

    // Resolve sponsor from referrer code if provided. The sponsor field must be optional.
    let sponsor : Principal = switch (referrerCode) {
      case (null) { caller };
      case (?code) {
        var found : Principal = caller;
        for ((p, profile) in userProfiles.entries()) {
          if (profile.referralCode == code) {
            found := p;
          };
        };
        found;
      };
    };

    let userProfile : UserProfile = {
      principal = caller;
      username;
      referralCode;
      sponsor;
      level = 1;
      registrationTime = timestamp;
    };

    userProfiles.add(caller, userProfile);

    let wallet : UserWallet = {
      balance = 0;
      totalEarned = 0;
      adTaskEarnings = 0;
      affiliateTaskEarnings = 0;
      referralBonusEarnings = 0;
      checkInEarnings = 0;
      withdrawalRequests = [];
    };

    wallets.add(caller, wallet);

    let activity : UserActivity = {
      id = 1;
      activityType = #AdTask;
      amount = 0;
      timestamp;
      description = "User registration successful";
    };

    activities.add(caller, [activity]);

    userProfile;
  };

  // ── Ad tasks (user-only) ──────────────────────────────────────────────────

  public query ({ caller }) func listAdTasks() : async [AdTask] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can list ad tasks");
    };
    adTasks.values().toArray();
  };

  // ── Affiliate tasks ───────────────────────────────────────────────────────

  // Browsing available tasks is open to registered users.
  public query ({ caller }) func listAffiliateTasks() : async [AffiliateTask] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can list affiliate tasks");
    };
    affiliateTasks.values().toArray();
  };

  // A user may only see their own submissions; admins may see all.
  public query ({ caller }) func listUserAffiliateTaskSubmissions() : async [AffiliateTaskSubmission] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can view their submissions");
    };
    let all = affiliateTaskSubmissions.values().toArray();
    if (AccessControl.isAdmin(accessControlState, caller)) {
      return all;
    };
    all.filter(func(s : AffiliateTaskSubmission) : Bool { s.user == caller });
  };

  // ── Withdrawals (user-only, own records) ──────────────────────────────────

  public query ({ caller }) func listUserWithdrawals() : async [WithdrawalRequest] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can view their withdrawals");
    };
    let all = withdrawalRequests.values().toArray();
    if (AccessControl.isAdmin(accessControlState, caller)) {
      return all;
    };
    all.filter(func(r : WithdrawalRequest) : Bool { r.user == caller });
  };

  // ── Referral milestones (user-only, own records) ──────────────────────────

  public query ({ caller }) func listReferralMilestones() : async [ReferralMilestone] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can view their referral milestones");
    };
    switch (referralMilestones.get(caller)) {
      case (null) { [] };
      case (?ms) { ms };
    };
  };

  // ── Wallet (user-only) ────────────────────────────────────────────────────

  public query ({ caller }) func getWalletBalance() : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can view their wallet balance");
    };
    switch (wallets.get(caller)) {
      case (null) { 0 };
      case (?wallet) { wallet.balance };
    };
  };

  public query ({ caller }) func getMilestoneStatus() : async ?ReferralBonusStatus {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can view their milestone status");
    };
    referralBonusStatus.get(caller);
  };

  // ── Fraud flags (admin-only) ──────────────────────────────────────────────

  public query ({ caller }) func getFraudFlags() : async [FraudFlag] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view fraud flags");
    };
    fraudFlags.values().toArray();
  };

  // ── User management (admin-only) ──────────────────────────────────────────

  public query ({ caller }) func getAllUsers() : async [UserProfile] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can list all users");
    };
    userProfiles.values().toArray();
  };

  // ── Rankings (user-only, leaderboard) ────────────────────────────────────

  public query ({ caller }) func getUserRankingsByEarnings() : async [UserProfile] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can view rankings");
    };
    userProfiles.values().toArray();
  };

  public query ({ caller }) func getUserRankingsByReferrals() : async [UserProfile] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can view rankings");
    };
    userProfiles.values().toArray();
  };

  public query ({ caller }) func getUserRankingsByLevel() : async [UserProfile] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can view rankings");
    };
    userProfiles.values().toArray();
  };

  // ── Admin: role assignment ────────────────────────────────────────────────

  public shared ({ caller }) func assignUserRole(user : Principal, role : AccessControl.UserRole) : async () {
    // assignRole itself contains an admin-only guard inside the module,
    // but we add an explicit check here for clarity and consistency.
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can assign roles");
    };
    AccessControl.assignRole(accessControlState, caller, user, role);
  };

  // ── Admin: affiliate task management ─────────────────────────────────────

  public shared ({ caller }) func createAffiliateTask(
    title : Text,
    description : Text,
    rewardAmount : Nat,
    proofType : Text,
  ) : async AffiliateTask {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can create affiliate tasks");
    };
    let id = switch (nextId.get("affiliateTask")) {
      case (null) { 1 };
      case (?n) { n + 1 };
    };
    nextId.add("affiliateTask", id);
    let task : AffiliateTask = {
      id;
      title;
      description;
      rewardAmount;
      proofType;
      createdBy = caller;
      createdAt = Time.now();
    };
    affiliateTasks.add(id, task);
    task;
  };

  public shared ({ caller }) func deleteAffiliateTask(taskId : Nat) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can delete affiliate tasks");
    };
    affiliateTasks.remove(taskId);
  };

  // ── Admin: withdrawal processing ─────────────────────────────────────────

  public query ({ caller }) func listPendingWithdrawals() : async [WithdrawalRequest] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can list all pending withdrawals");
    };
    let all = withdrawalRequests.values().toArray();
    all.filter(func(r : WithdrawalRequest) : Bool {
      switch (r.status) { case (#Pending) { true }; case (_) { false } };
    });
  };

  public shared ({ caller }) func processWithdrawal(requestId : Nat, approve : Bool) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can process withdrawal requests");
    };
    switch (withdrawalRequests.get(requestId)) {
      case (null) { Runtime.trap("Withdrawal request not found") };
      case (?req) {
        let newStatus : WithdrawalStatus = if (approve) { #Approved } else { #Rejected };
        let updated : WithdrawalRequest = {
          id = req.id;
          user = req.user;
          amount = req.amount;
          upiId = req.upiId;
          status = newStatus;
          requestedAt = req.requestedAt;
          processedAt = ?Time.now();
        };
        withdrawalRequests.add(requestId, updated);

        if (approve) {
          switch (wallets.get(req.user)) {
            case (null) {};
            case (?wallet) {
              let deducted = if (wallet.balance >= req.amount) {
                wallet.balance - req.amount;
              } else { 0 };
              wallets.add(req.user, {
                balance = deducted;
                totalEarned = wallet.totalEarned;
                adTaskEarnings = wallet.adTaskEarnings;
                affiliateTaskEarnings = wallet.affiliateTaskEarnings;
                referralBonusEarnings = wallet.referralBonusEarnings;
                checkInEarnings = wallet.checkInEarnings;
                withdrawalRequests = wallet.withdrawalRequests;
              });
            };
          };
        };
      };
    };
  };

  // ── Admin: approve/reject affiliate task submissions ──────────────────────

  public shared ({ caller }) func processAffiliateSubmission(submissionId : Nat, approve : Bool) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can process affiliate task submissions");
    };
    switch (affiliateTaskSubmissions.get(submissionId)) {
      case (null) { Runtime.trap("Submission not found") };
      case (?sub) {
        let newStatus : AffiliateTaskStatus = if (approve) { #Approved } else { #Rejected };
        let updated : AffiliateTaskSubmission = {
          id = sub.id;
          user = sub.user;
          task = sub.task;
          proofUrl = sub.proofUrl;
          submittedAt = sub.submittedAt;
          status = newStatus;
        };
        affiliateTaskSubmissions.add(submissionId, updated);

        if (approve) {
          switch (wallets.get(sub.user)) {
            case (null) {};
            case (?wallet) {
              let reward = sub.task.rewardAmount;
              wallets.add(sub.user, {
                balance = wallet.balance + reward;
                totalEarned = wallet.totalEarned + reward;
                adTaskEarnings = wallet.adTaskEarnings;
                affiliateTaskEarnings = wallet.affiliateTaskEarnings + reward;
                referralBonusEarnings = wallet.referralBonusEarnings;
                checkInEarnings = wallet.checkInEarnings;
                withdrawalRequests = wallet.withdrawalRequests;
              });
            };
          };
        };
      };
    };
  };

  // ── User: submit affiliate task proof ─────────────────────────────────────

  public shared ({ caller }) func submitAffiliateTaskProof(taskId : Nat, proofUrl : Text) : async AffiliateTaskSubmission {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can submit affiliate task proofs");
    };
    switch (affiliateTasks.get(taskId)) {
      case (null) { Runtime.trap("Affiliate task not found") };
      case (?task) {
        let id = switch (nextId.get("affiliateSubmission")) {
          case (null) { 1 };
          case (?n) { n + 1 };
        };
        nextId.add("affiliateSubmission", id);
        let submission : AffiliateTaskSubmission = {
          id;
          user = caller;
          task;
          proofUrl;
          submittedAt = Time.now();
          status = #Pending;
        };
        affiliateTaskSubmissions.add(id, submission);
        submission;
      };
    };
  };

  // ── User: request withdrawal ──────────────────────────────────────────────

  let minimumWithdrawal : Nat = 500;

  public shared ({ caller }) func requestWithdrawal(amount : Nat, upiId : Text) : async WithdrawalRequest {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can request withdrawals");
    };
    if (amount < minimumWithdrawal) {
      Runtime.trap("Withdrawal amount below minimum threshold of ₹500");
    };
    switch (wallets.get(caller)) {
      case (null) { Runtime.trap("Wallet not found") };
      case (?wallet) {
        if (wallet.balance < amount) {
          Runtime.trap("Insufficient wallet balance");
        };
        // Reserve the amount.
        wallets.add(caller, {
          balance = wallet.balance - amount;
          totalEarned = wallet.totalEarned;
          adTaskEarnings = wallet.adTaskEarnings;
          affiliateTaskEarnings = wallet.affiliateTaskEarnings;
          referralBonusEarnings = wallet.referralBonusEarnings;
          checkInEarnings = wallet.checkInEarnings;
          withdrawalRequests = wallet.withdrawalRequests;
        });
        let id = switch (nextId.get("withdrawal")) {
          case (null) { 1 };
          case (?n) { n + 1 };
        };
        nextId.add("withdrawal", id);
        let req : WithdrawalRequest = {
          id;
          user = caller;
          amount;
          upiId;
          status = #Pending;
          requestedAt = Time.now();
          processedAt = null;
        };
        withdrawalRequests.add(id, req);
        req;
      };
    };
  };

  // ── User: daily check-in ──────────────────────────────────────────────────

  let checkInReward : Nat = 10;
  let lastCheckIn = Map.empty<Principal, Time.Time>();
  let checkInStreak = Map.empty<Principal, Nat>();

  public shared ({ caller }) func claimDailyCheckIn() : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can claim daily check-in rewards");
    };
    let now = Time.now();
    let oneDayNs : Int = 86_400_000_000_000;
    switch (lastCheckIn.get(caller)) {
      case (?last) {
        if (now - last < oneDayNs) {
          Runtime.trap("Daily check-in already claimed. Please wait until tomorrow.");
        };
      };
      case (null) {};
    };
    lastCheckIn.add(caller, now);
    let streak = switch (checkInStreak.get(caller)) {
      case (null) { 1 };
      case (?s) { s + 1 };
    };
    checkInStreak.add(caller, streak);
    switch (wallets.get(caller)) {
      case (null) { Runtime.trap("Wallet not found") };
      case (?wallet) {
        wallets.add(caller, {
          balance = wallet.balance + checkInReward;
          totalEarned = wallet.totalEarned + checkInReward;
          adTaskEarnings = wallet.adTaskEarnings;
          affiliateTaskEarnings = wallet.affiliateTaskEarnings;
          referralBonusEarnings = wallet.referralBonusEarnings;
          checkInEarnings = wallet.checkInEarnings + checkInReward;
          withdrawalRequests = wallet.withdrawalRequests;
        });
      };
    };
    streak;
  };

  public query ({ caller }) func getCheckInStreak() : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can view their check-in streak");
    };
    switch (checkInStreak.get(caller)) {
      case (null) { 0 };
      case (?s) { s };
    };
  };

  // ── User: complete ad task ────────────────────────────────────────────────

  let adTaskReward : Nat = 5;
  let adTaskDailyLimit : Nat = 10;
  let adTaskCompletions = Map.empty<Principal, (Nat, Time.Time)>(); // (count today, day start)

  public shared ({ caller }) func completeAdTask() : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can complete ad tasks");
    };
    let now = Time.now();
    let oneDayNs : Int = 86_400_000_000_000;
    let (todayCount, dayStart) = switch (adTaskCompletions.get(caller)) {
      case (null) { (0, now) };
      case (?(count, start)) {
        if (now - start >= oneDayNs) { (0, now) } else { (count, start) };
      };
    };
    if (todayCount >= adTaskDailyLimit) {
      // Flag for overuse fraud detection.
      let flagId = switch (nextId.get("fraudFlag")) {
        case (null) { 1 };
        case (?n) { n + 1 };
      };
      nextId.add("fraudFlag", flagId);
      let flag : FraudFlag = {
        id = flagId;
        user = caller;
        fraudType = #AdTaskOveruse;
        details = "User exceeded daily ad task limit";
        createdAt = now;
        createdBy = caller;
      };
      fraudFlags.add(caller, flag);
      Runtime.trap("Daily ad task limit reached");
    };
    adTaskCompletions.add(caller, (todayCount + 1, dayStart));
    switch (wallets.get(caller)) {
      case (null) { Runtime.trap("Wallet not found") };
      case (?wallet) {
        wallets.add(caller, {
          balance = wallet.balance + adTaskReward;
          totalEarned = wallet.totalEarned + adTaskReward;
          adTaskEarnings = wallet.adTaskEarnings + adTaskReward;
          affiliateTaskEarnings = wallet.affiliateTaskEarnings;
          referralBonusEarnings = wallet.referralBonusEarnings;
          checkInEarnings = wallet.checkInEarnings;
          withdrawalRequests = wallet.withdrawalRequests;
        });
      };
    };
    adTaskReward;
  };
};
