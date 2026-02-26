# Specification

## Summary
**Goal:** Fix the "Unauthorized: Only admins can assign user roles" error on login and the dashboard loading failure that occurs when registering without a referral code.

**Planned changes:**
- Remove the admin role-assignment call from the regular user login and registration flow in the backend so it no longer triggers for non-admin users
- Make the referral code field truly optional in the backend registration logic so that omitting it results in a clean user profile with no referrer, without throwing any error
- Fix the frontend dashboard loading sequence so that after registration (with or without a referral code), the ProfileSetupModal closes cleanly and the dashboard refetches all data (wallet balance, check-in status, profile) to render fully without broken or stale state

**User-visible outcome:** Regular users can log in and complete registration without seeing any "Unauthorized" error banner, and the dashboard loads correctly after registration regardless of whether a referral code was provided.
