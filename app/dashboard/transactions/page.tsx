'use client';

import { useNotifications } from '@/app/context/NotificationContext';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ArrowUpRight, ArrowDownLeft, Clock, CheckCircle, X } from 'lucide-react';
import { useState } from 'react';

type FilterStatus = 'all' | 'completed' | 'pending' | 'failed';

export default function TransactionsPage() {
  const { transactions } = useNotifications();
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredTransactions = transactions.filter(txn => {
    const matchesStatus = filterStatus === 'all' || txn.status === filterStatus;
    const matchesSearch =
      txn.accountNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      txn.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (txn.merchant?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);
    return matchesStatus && matchesSearch;
  });

  const totalDebit = filteredTransactions
    .filter(t => t.type === 'debit')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalCredit = filteredTransactions
    .filter(t => t.type === 'credit')
    .reduce((sum, t) => sum + t.amount, 0);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-primary" />;
      case 'pending':
        return <Clock className="w-5 h-5 text-accent" />;
      case 'failed':
        return <X className="w-5 h-5 text-destructive" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-primary/10 text-primary';
      case 'pending':
        return 'bg-accent/10 text-accent';
      case 'failed':
        return 'bg-destructive/10 text-destructive';
      default:
        return 'bg-secondary text-foreground';
    }
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Transactions</h1>
        <p className="text-muted-foreground">
          {filteredTransactions.length} transaction{filteredTransactions.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card className="p-6">
          <p className="text-sm text-muted-foreground mb-2">Total Credits</p>
          <p className="text-2xl font-bold text-primary">
            ${totalCredit.toFixed(2)}
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            {filteredTransactions.filter(t => t.type === 'credit').length} inflows
          </p>
        </Card>

        <Card className="p-6">
          <p className="text-sm text-muted-foreground mb-2">Total Debits</p>
          <p className="text-2xl font-bold text-accent">
            ${totalDebit.toFixed(2)}
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            {filteredTransactions.filter(t => t.type === 'debit').length} outflows
          </p>
        </Card>

        <Card className="p-6">
          <p className="text-sm text-muted-foreground mb-2">Net Balance</p>
          <p className={`text-2xl font-bold ${totalCredit - totalDebit >= 0 ? 'text-primary' : 'text-destructive'}`}>
            ${(totalCredit - totalDebit).toFixed(2)}
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            All accounts
          </p>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="mb-6 space-y-4">
        <div>
          <Input
            placeholder="Search by account, description, or merchant..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full"
          />
        </div>

        <div className="flex gap-2 flex-wrap">
          <Button
            variant={filterStatus === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterStatus('all')}
            className={filterStatus === 'all' ? 'bg-primary text-primary-foreground' : ''}
          >
            All ({transactions.length})
          </Button>
          <Button
            variant={filterStatus === 'completed' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterStatus('completed')}
            className={filterStatus === 'completed' ? 'bg-primary text-primary-foreground' : ''}
          >
            Completed
          </Button>
          <Button
            variant={filterStatus === 'pending' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterStatus('pending')}
            className={filterStatus === 'pending' ? 'bg-primary text-primary-foreground' : ''}
          >
            Pending
          </Button>
          <Button
            variant={filterStatus === 'failed' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterStatus('failed')}
            className={filterStatus === 'failed' ? 'bg-primary text-primary-foreground' : ''}
          >
            Failed
          </Button>
        </div>
      </div>

      {/* Transactions List */}
      {filteredTransactions.length > 0 ? (
        <div className="space-y-3">
          {filteredTransactions.map(txn => (
            <Card key={txn.id} className="p-5 hover:shadow-md transition-shadow">
              <div className="flex items-center gap-4">
                {/* Transaction Type Icon */}
                <div className={`flex-shrink-0 p-2 rounded-lg ${
                  txn.type === 'debit'
                    ? 'bg-accent/10'
                    : 'bg-primary/10'
                }`}>
                  {txn.type === 'debit' ? (
                    <ArrowUpRight className="w-5 h-5 text-accent" />
                  ) : (
                    <ArrowDownLeft className="w-5 h-5 text-primary" />
                  )}
                </div>

                {/* Transaction Details */}
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <div>
                      <h3 className="font-semibold text-foreground">
                        {txn.description}
                      </h3>
                      {txn.merchant && (
                        <p className="text-sm text-muted-foreground">{txn.merchant}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className={`font-semibold text-lg ${
                        txn.type === 'debit' ? 'text-accent' : 'text-primary'
                      }`}>
                        {txn.type === 'debit' ? '-' : '+'}${txn.amount.toFixed(2)}
                      </p>
                      <p className="text-xs text-muted-foreground font-mono">
                        {txn.accountNumber}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <p className="text-xs text-muted-foreground">
                      {new Date(txn.timestamp).toLocaleString()}
                    </p>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(txn.status)}
                      <span className={`text-xs font-semibold px-2 py-1 rounded ${getStatusColor(txn.status)}`}>
                        {txn.status.toUpperCase()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-12 text-center">
          <p className="text-muted-foreground mb-2">No transactions found</p>
          <p className="text-xs text-muted-foreground">
            Try adjusting your search or filters
          </p>
        </Card>
      )}
    </div>
  );
}
