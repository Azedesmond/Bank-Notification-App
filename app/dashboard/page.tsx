'use client';

import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Bell, CheckCircle, AlertCircle, Eye } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const { user } = useAuth();
  const {
    getWithdrawalNotifications,
    getLiquidityByDay,
    getLiquidityByBranch,
    getHighValueAlerts,
    getPendingNotifications,
    getCompletedNotifications,
    getExpiredNotifications,
  } = useNotifications();

  const withdrawals = getWithdrawalNotifications();
  const liquidityByDay = getLiquidityByDay(7);
  const liquidityByBranch = getLiquidityByBranch();
  const highValueAlerts = getHighValueAlerts(5000);
  const pendingCount = getPendingNotifications().length;
  const completedCount = getCompletedNotifications().length;
  const expiredCount = getExpiredNotifications().length;

  return (
    <div className="p-8">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Welcome back, {user?.name}!</h1>
        <p className="text-muted-foreground">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Status Overview Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card className="p-6 bg-card">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Pending</p>
              <p className="text-3xl font-bold text-primary">{pendingCount}</p>
            </div>
            <AlertCircle className="w-10 h-10 text-primary/20" />
          </div>
          <p className="text-xs text-muted-foreground">
            Notifications awaiting withdrawal
          </p>
        </Card>

        <Card className="p-6 bg-card">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Completed</p>
              <p className="text-3xl font-bold text-accent">{completedCount}</p>
            </div>
            <CheckCircle className="w-10 h-10 text-accent/20" />
          </div>
          <p className="text-xs text-muted-foreground">
            Processed withdrawals
          </p>
        </Card>

        <Card className="p-6 bg-card">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Expired</p>
              <p className="text-3xl font-bold text-destructive">{expiredCount}</p>
            </div>
            <AlertCircle className="w-10 h-10 text-destructive/20" />
          </div>
          <p className="text-xs text-muted-foreground">
            Need attention
          </p>
        </Card>

        <Card className="p-6 bg-card">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Total Notifications</p>
              <p className="text-3xl font-bold text-foreground">{withdrawals.length}</p>
            </div>
            <Bell className="w-10 h-10 text-primary/20" />
          </div>
          <p className="text-xs text-muted-foreground">
            All withdrawal notifications
          </p>
        </Card>
      </div>

      {/* Daily Liquidity Forecast */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-foreground mb-4">7-Day Liquidity Forecast</h2>
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-secondary">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-foreground">Date</th>
                  <th className="px-4 py-3 text-right font-semibold text-foreground">Total Amount</th>
                  <th className="px-4 py-3 text-left font-semibold text-foreground">Branch Breakdown</th>
                </tr>
              </thead>
              <tbody>
                {liquidityByDay.map((day, idx) => (
                  <tr key={idx} className={idx % 2 === 0 ? 'bg-background' : 'bg-secondary/30'}>
                    <td className="px-4 py-3 font-medium text-foreground">
                      {new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="font-semibold text-foreground">${day.total.toFixed(0)}</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">
                      {Object.entries(day.byBranch).length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {Object.entries(day.byBranch).map(([branch, amount]) => (
                            <span key={branch} className="bg-primary/10 text-primary px-2 py-1 rounded">
                              {branch}: ${amount.toFixed(0)}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-muted-foreground/50">No withdrawals scheduled</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Branch Liquidity Summary */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-foreground mb-4">Branch Liquidity Summary</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(liquidityByBranch).map(([branch, data]) => (
            <Card key={branch} className="p-6">
              <h3 className="font-semibold text-foreground mb-4">{branch}</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total Amount</p>
                  <p className="text-2xl font-bold text-foreground">${data.total.toFixed(0)}</p>
                </div>
                <div className="flex gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Pending</p>
                    <p className="text-lg font-semibold text-primary">${data.pending.toFixed(0)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Completed</p>
                    <p className="text-lg font-semibold text-accent">${data.completed.toFixed(0)}</p>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
        {Object.keys(liquidityByBranch).length === 0 && (
          <Card className="p-8 bg-card text-center">
            <Bell className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground">No branch data available</p>
          </Card>
        )}
      </div>

      {/* High-Value Alerts */}
      {highValueAlerts.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-foreground mb-4">High-Value Withdrawal Alerts ({'>'}$5,000)</h2>
          <div className="space-y-2">
            {highValueAlerts.map(notif => (
              <Card
                key={notif.id}
                className="p-4 border-l-4 border-l-destructive bg-destructive/5 cursor-pointer transition-all hover:bg-destructive/10"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium text-foreground">{notif.memberName}</h3>
                      <span className="bg-destructive/20 text-destructive px-2 py-1 rounded text-xs font-semibold">
                        ${notif.amount?.toFixed(0)}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Account: {notif.accountNumber} • Branch: {notif.withdrawalBranch}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Scheduled: {notif.intendedWithdrawalDate ? new Date(notif.intendedWithdrawalDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'N/A'}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* View All Link */}
      <div className="flex justify-center">
        <Link href="/dashboard/search">
          <Button variant="outline" className="flex items-center gap-2">
            <Eye className="w-4 h-4" />
            View All Notifications
          </Button>
        </Link>
      </div>
    </div>
  );
}
