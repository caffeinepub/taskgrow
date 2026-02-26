import { useState } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useIsCallerAdmin } from '../hooks/useQueries';
import UserManagementPanel from '../components/admin/UserManagementPanel';
import WithdrawalProcessingPanel from '../components/admin/WithdrawalProcessingPanel';
import AffiliateTaskManagementPanel from '../components/admin/AffiliateTaskManagementPanel';
import FraudDetectionPanel from '../components/admin/FraudDetectionPanel';
import { Shield, Users, ArrowDownCircle, Link2, AlertTriangle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function AdminDashboardPage() {
  const { data: isAdmin, isLoading } = useIsCallerAdmin();

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-6 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 rounded-2xl bg-destructive/10 flex items-center justify-center mx-auto mb-4">
          <Shield className="w-8 h-8 text-destructive" />
        </div>
        <h2 className="font-display text-xl font-bold mb-2">Access Denied</h2>
        <p className="text-muted-foreground text-sm">
          You don't have permission to access the admin dashboard.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-5">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg gradient-brand flex items-center justify-center">
          <Shield className="w-4 h-4 text-white" />
        </div>
        <h1 className="font-display text-2xl font-bold">Admin Dashboard</h1>
      </div>

      <Tabs defaultValue="users">
        <TabsList className="grid grid-cols-4 w-full h-auto">
          <TabsTrigger value="users" className="flex flex-col gap-0.5 py-2 text-xs">
            <Users className="w-4 h-4" />
            <span className="hidden sm:inline">Users</span>
          </TabsTrigger>
          <TabsTrigger value="withdrawals" className="flex flex-col gap-0.5 py-2 text-xs">
            <ArrowDownCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Withdrawals</span>
          </TabsTrigger>
          <TabsTrigger value="tasks" className="flex flex-col gap-0.5 py-2 text-xs">
            <Link2 className="w-4 h-4" />
            <span className="hidden sm:inline">Tasks</span>
          </TabsTrigger>
          <TabsTrigger value="fraud" className="flex flex-col gap-0.5 py-2 text-xs">
            <AlertTriangle className="w-4 h-4" />
            <span className="hidden sm:inline">Fraud</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="mt-4">
          <UserManagementPanel />
        </TabsContent>
        <TabsContent value="withdrawals" className="mt-4">
          <WithdrawalProcessingPanel />
        </TabsContent>
        <TabsContent value="tasks" className="mt-4">
          <AffiliateTaskManagementPanel />
        </TabsContent>
        <TabsContent value="fraud" className="mt-4">
          <FraudDetectionPanel />
        </TabsContent>
      </Tabs>
    </div>
  );
}
