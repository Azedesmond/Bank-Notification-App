'use client';

import { useState } from 'react';
import { useNotifications } from '@/app/context/NotificationContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Search as SearchIcon, CheckCircle, AlertCircle } from 'lucide-react';

export default function SearchNotificationsPage() {
  const { getWithdrawalNotifications, markAsCompleted, getBranches } = useNotifications();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed' | 'expired'>('all');
  const [branchFilter, setBranchFilter] = useState<string>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [minAmount, setMinAmount] = useState('');

  const withdrawals = getWithdrawalNotifications();
  const branches = getBranches();

  const filteredNotifications = withdrawals.filter(notif => {
    const matchesQuery =
      notif.memberName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      notif.accountNumber?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'all' || notif.status === statusFilter;

    const matchesBranch = branchFilter === 'all' || notif.withdrawalBranch === branchFilter;

    const matchesDateRange =
      (!startDate || (notif.intendedWithdrawalDate && notif.intendedWithdrawalDate >= startDate)) &&
      (!endDate || (notif.intendedWithdrawalDate && notif.intendedWithdrawalDate <= endDate));

    const matchesAmount = !minAmount || (notif.amount || 0) >= parseFloat(minAmount);

    return matchesQuery && matchesStatus && matchesBranch && matchesDateRange && matchesAmount;
  });

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Search Notifications</h1>
        <p className="text-muted-foreground">Search and verify withdrawal notifications from any branch</p>
      </div>

      {/* Search & Filter Section */}
      <Card className="p-6 bg-card mb-6">
        <div className="space-y-4">
          {/* Search Input */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Search by Member Name or Account Number
            </label>
            <div className="relative">
              <SearchIcon className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="e.g., John Smith or XXXX-1234"
                className="w-full pl-10"
              />
            </div>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-3">
              Filter by Status
            </label>
            <div className="flex flex-wrap gap-2">
              {(['all', 'pending', 'completed', 'expired'] as const).map(status => (
                <Button
                  key={status}
                  variant={statusFilter === status ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter(status)}
                  className={statusFilter === status ? 'bg-primary hover:bg-primary/90 text-primary-foreground' : ''}
                >
                  {status === 'all' ? 'All' : status.charAt(0).toUpperCase() + status.slice(1)}
                </Button>
              ))}
            </div>
          </div>

          {/* Branch Filter */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Filter by Branch
            </label>
            <select
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              className="w-full px-3 py-2 bg-secondary border border-border rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="all">All Branches</option>
              {branches.map(branch => (
                <option key={branch} value={branch}>{branch}</option>
              ))}
            </select>
          </div>

          {/* Date Range Filter */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Start Date
              </label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                End Date
              </label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full"
              />
            </div>
          </div>

          {/* Amount Filter */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Minimum Amount ($)
            </label>
            <Input
              type="number"
              value={minAmount}
              onChange={(e) => setMinAmount(e.target.value)}
              placeholder="0.00"
              className="w-full"
            />
          </div>

          <p className="text-sm text-muted-foreground pt-2">
            Found {filteredNotifications.length} notification{filteredNotifications.length !== 1 ? 's' : ''}
          </p>
        </div>
      </Card>

      {/* Results */}
      {filteredNotifications.length > 0 ? (
        <div className="space-y-3">
          {filteredNotifications.map(notif => (
            <Card key={notif.id} className="p-6 bg-card hover:bg-secondary/50 transition-all">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  {/* Header */}
                  <div className="flex items-center gap-3 mb-3">
                    <div>
                      <h3 className="text-lg font-semibold text-foreground">{notif.memberName}</h3>
                      <p className="text-sm text-muted-foreground">Account: {notif.accountNumber}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap flex items-center gap-1 ${
                      notif.status === 'completed'
                        ? 'bg-accent/20 text-accent'
                        : notif.status === 'expired'
                        ? 'bg-destructive/20 text-destructive'
                        : 'bg-primary/20 text-primary'
                    }`}>
                      {notif.status === 'completed' ? (
                        <>
                          <CheckCircle className="w-4 h-4" />
                          Completed
                        </>
                      ) : notif.status === 'expired' ? (
                        <>
                          <AlertCircle className="w-4 h-4" />
                          Expired
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-4 h-4" />
                          Pending
                        </>
                      )}
                    </span>
                  </div>

                  {/* Details Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Amount</p>
                      <p className="font-semibold text-foreground">${notif.amount?.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Intended Withdrawal</p>
                      <p className="font-semibold text-foreground">
                        {notif.intendedWithdrawalDate ? new Date(notif.intendedWithdrawalDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'N/A'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Issued</p>
                      <p className="font-semibold text-foreground">
                        {notif.dateOfIssue ? new Date(notif.dateOfIssue).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'N/A'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Branch</p>
                      <p className="font-semibold text-foreground">{notif.withdrawalBranch || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Validity</p>
                      <p className="font-semibold text-foreground">{notif.notificationValidityDays || 5} days</p>
                    </div>
                  </div>

                  {/* Notes */}
                  {notif.notes && (
                    <div className="mb-4 p-3 bg-secondary/50 rounded-lg">
                      <p className="text-xs text-muted-foreground mb-1">Notes</p>
                      <p className="text-sm text-foreground">{notif.notes}</p>
                    </div>
                  )}
                </div>

                {/* Action */}
                {notif.status === 'pending' && (
                  <Button
                    onClick={() => markAsCompleted(notif.id)}
                    className="bg-accent hover:bg-accent/90 text-accent-foreground whitespace-nowrap"
                  >
                    Mark as Completed
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-12 bg-card text-center">
          <SearchIcon className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
          <p className="text-lg text-muted-foreground mb-2">No notifications found</p>
          <p className="text-sm text-muted-foreground">
            Try adjusting your search or filters
          </p>
        </Card>
      )}
    </div>
  );
}
