import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatCard } from '@/components/common/StatCard';
import { MonthlyChart } from '@/components/dashboard/MonthlyChart';
import { RecentTransactions } from '@/components/dashboard/RecentTransactions';
import { mockDashboardStats, mockChartData, mockTransactions } from '@/lib/mockData';
import { ArrowDownLeft, ArrowUpRight, Wallet, Users, Activity, TrendingUp } from 'lucide-react';

const Dashboard = () => {
  return (
    <DashboardLayout title="Dashboard">
      <div className="space-y-6">
        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Received"
            value={mockDashboardStats.totalReceived}
            icon={ArrowDownLeft}
            variant="success"
            trend={{ value: 12.5, isPositive: true }}
          />
          <StatCard
            title="Total Transferred"
            value={mockDashboardStats.totalTransferred}
            icon={ArrowUpRight}
            variant="destructive"
            trend={{ value: 8.2, isPositive: false }}
          />
          <StatCard
            title="Net Balance"
            value={mockDashboardStats.netBalance}
            icon={Wallet}
            variant="default"
            trend={{ value: 4.3, isPositive: true }}
          />
          <StatCard
            title="Active Persons"
            value={mockDashboardStats.totalPersons.toString()}
            icon={Users}
            variant="warning"
          />
        </div>

        {/* Charts and Recent Activity */}
        <div className="grid gap-6 lg:grid-cols-2">
          <MonthlyChart data={mockChartData} />
          <RecentTransactions transactions={mockTransactions} />
        </div>

        {/* Quick Stats */}
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          <div className="rounded-xl border border-border bg-card p-4 sm:p-6 shadow-card animate-slide-up">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-primary/10 flex-shrink-0">
                <Activity className="h-5 w-5 text-primary" />
              </div>
              <div className="min-w-0">
                <p className="text-sm text-muted-foreground">Total Transactions</p>
                <p className="text-xl sm:text-2xl font-bold text-foreground truncate">{mockDashboardStats.totalTransactions}</p>
              </div>
            </div>
          </div>
          
          <div className="rounded-xl border border-border bg-card p-4 sm:p-6 shadow-card animate-slide-up" style={{ animationDelay: '100ms' }}>
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-success/10 flex-shrink-0">
                <TrendingUp className="h-5 w-5 text-success" />
              </div>
              <div className="min-w-0">
                <p className="text-sm text-muted-foreground">Avg. Transaction</p>
                <p className="text-xl sm:text-2xl font-bold text-foreground truncate">
                  ${Math.round(mockDashboardStats.totalReceived / mockDashboardStats.totalTransactions).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
          
          <div className="rounded-xl border border-border bg-card p-4 sm:p-6 shadow-card animate-slide-up sm:col-span-2 md:col-span-1" style={{ animationDelay: '200ms' }}>
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-warning/10 flex-shrink-0">
                <Users className="h-5 w-5 text-warning" />
              </div>
              <div className="min-w-0">
                <p className="text-sm text-muted-foreground">Avg. Per Person</p>
                <p className="text-xl sm:text-2xl font-bold text-foreground truncate">
                  ${Math.round(mockDashboardStats.netBalance / mockDashboardStats.totalPersons).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
