'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export type NotificationType = 'withdrawal' | 'alert' | 'info' | 'success' | 'transaction';
export type AlertSeverity = 'critical' | 'high' | 'medium' | 'low';
export type WithdrawalStatus = 'pending' | 'completed' | 'expired';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  severity?: AlertSeverity;
  relatedAccount?: string;
  createdBy?: string;
  status?: WithdrawalStatus;
  memberName?: string;
  accountNumber?: string;
  amount?: number;
  withdrawalBranch?: string;
  notes?: string;
  dateOfIssue?: string;
  intendedWithdrawalDate?: string;
  notificationValidityDays?: number;
}

export interface Alert {
  id: string;
  type: string;
  severity: AlertSeverity;
  title: string;
  description: string;
  affectedAccounts: string[];
  timestamp: string;
  active: boolean;
}

export interface Transaction {
  id: string;
  accountNumber: string;
  type: 'debit' | 'credit';
  amount: number;
  description: string;
  timestamp: string;
  status: 'completed' | 'pending' | 'failed';
  merchant?: string;
}

interface NotificationContextType {
  notifications: Notification[];
  alerts: Alert[];
  transactions: Transaction[];
  unreadCount: number;
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp'>) => void;
  markAsRead: (id: string) => void;
  clearNotifications: () => void;
  dismissAlert: (id: string) => void;
  createWithdrawal: (data: WithdrawalData) => void;
  updateWithdrawal: (id: string, data: Partial<WithdrawalData>) => void;
  markAsCompleted: (id: string) => void;
  getWithdrawalNotifications: () => Notification[];
  searchNotifications: (query: string) => Notification[];
  getLiquidityByDay: (days: number) => Array<{ date: string; total: number; byBranch: Record<string, number> }>;
  getLiquidityByBranch: () => Record<string, { total: number; pending: number; completed: number }>;
  getHighValueAlerts: (threshold: number) => Notification[];
  getPendingNotifications: () => Notification[];
  getCompletedNotifications: () => Notification[];
  getExpiredNotifications: () => Notification[];
  getBranches: () => string[];
}

export interface WithdrawalData {
  memberName: string;
  accountNumber: string;
  amount: number;
  withdrawalBranch: string;
  intendedWithdrawalDate: string;
  notificationValidityDays?: number;
  notes?: string;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: '1',
    type: 'alert',
    title: 'Unusual Activity Detected',
    message: 'Multiple failed login attempts detected on account XXXX-5678',
    timestamp: new Date(Date.now() - 5 * 60000).toISOString(),
    read: false,
    severity: 'high',
    relatedAccount: 'XXXX-5678',
  },
  {
    id: '2',
    type: 'transaction',
    title: 'Large Transaction Alert',
    message: 'Transaction of $45,000 initiated on account XXXX-1234',
    timestamp: new Date(Date.now() - 15 * 60000).toISOString(),
    read: false,
    severity: 'medium',
    relatedAccount: 'XXXX-1234',
  },
  {
    id: '3',
    type: 'info',
    title: 'Daily Summary Ready',
    message: 'Your daily transaction summary is ready for review',
    timestamp: new Date(Date.now() - 2 * 60 * 60000).toISOString(),
    read: true,
  },
];

const INITIAL_ALERTS: Alert[] = [
  {
    id: 'alert-1',
    type: 'Fraud Detection',
    severity: 'critical',
    title: 'Critical: Multiple Accounts Compromised',
    description: 'Suspected unauthorized access to 3 linked accounts. Immediate action recommended.',
    affectedAccounts: ['XXXX-1234', 'XXXX-5678', 'XXXX-9012'],
    timestamp: new Date(Date.now() - 10 * 60000).toISOString(),
    active: true,
  },
  {
    id: 'alert-2',
    type: 'System',
    severity: 'low',
    title: 'Scheduled Maintenance',
    description: 'System maintenance scheduled for tonight at 2:00 AM - 4:00 AM EST',
    affectedAccounts: [],
    timestamp: new Date(Date.now() - 60 * 60000).toISOString(),
    active: true,
  },
];

const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'txn-1',
    accountNumber: 'XXXX-1234',
    type: 'debit',
    amount: 125.50,
    description: 'Online Purchase',
    timestamp: new Date(Date.now() - 30 * 60000).toISOString(),
    status: 'completed',
    merchant: 'Amazon',
  },
  {
    id: 'txn-2',
    accountNumber: 'XXXX-5678',
    type: 'credit',
    amount: 2500.00,
    description: 'Direct Deposit',
    timestamp: new Date(Date.now() - 2 * 60 * 60000).toISOString(),
    status: 'completed',
    merchant: 'Employer Corp',
  },
  {
    id: 'txn-3',
    accountNumber: 'XXXX-1234',
    type: 'debit',
    amount: 45000.00,
    description: 'Wire Transfer',
    timestamp: new Date(Date.now() - 4 * 60 * 60000).toISOString(),
    status: 'pending',
  },
];

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);
  const [alerts, setAlerts] = useState<Alert[]>(INITIAL_ALERTS);
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);

  // Auto-expiry logic: check if withdrawal date has passed - defined early for useEffect
  const applyAutoExpiry = useCallback(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    setNotifications(prev =>
      prev.map(notif => {
        if (notif.type !== 'withdrawal' || notif.status !== 'pending' || !notif.intendedWithdrawalDate) {
          return notif;
        }

        const withdrawalDate = new Date(notif.intendedWithdrawalDate);
        withdrawalDate.setHours(0, 0, 0, 0);

        if (withdrawalDate < today) {
          return { ...notif, status: 'expired' as WithdrawalStatus };
        }

        return notif;
      })
    );
  }, []);

  // Apply auto-expiry on mount and periodically
  useEffect(() => {
    applyAutoExpiry();
    const interval = setInterval(() => applyAutoExpiry(), 60000); // Check every minute
    return () => clearInterval(interval);
  }, [applyAutoExpiry]);

  // Simulate new notifications arriving
  useEffect(() => {
    const interval = setInterval(() => {
      const random = Math.random();
      if (random > 0.7) {
        const newNotif: Notification = {
          id: `notif-${Date.now()}`,
          type: 'transaction',
          title: 'New Transaction',
          message: `Transaction alert received`,
          timestamp: new Date().toISOString(),
          read: false,
          severity: 'low',
        };
        setNotifications(prev => [newNotif, ...prev]);
      }
    }, 30000); // Every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const addNotification = useCallback((notification: Omit<Notification, 'id' | 'timestamp'>) => {
    const newNotification: Notification = {
      ...notification,
      id: `notif-${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    setNotifications(prev => [newNotification, ...prev]);
  }, []);

  const markAsRead = useCallback((id: string) => {
    setNotifications(prev =>
      prev.map(notif =>
        notif.id === id ? { ...notif, read: true } : notif
      )
    );
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const dismissAlert = useCallback((id: string) => {
    setAlerts(prev => prev.map(alert =>
      alert.id === id ? { ...alert, active: false } : alert
    ));
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  const createWithdrawal = useCallback((data: WithdrawalData) => {
    const dateOfIssue = new Date().toISOString();
    const notificationValidityDays = data.notificationValidityDays || 5;

    const newNotification: Notification = {
      id: `withdrawal-${Date.now()}`,
      type: 'withdrawal',
      title: `Withdrawal Registered - ${data.memberName}`,
      message: `Withdrawal of $${data.amount.toFixed(2)} registered from account ${data.accountNumber} for ${new Date(data.intendedWithdrawalDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`,
      timestamp: dateOfIssue,
      read: false,
      status: 'pending',
      memberName: data.memberName,
      accountNumber: data.accountNumber,
      amount: data.amount,
      withdrawalBranch: data.withdrawalBranch,
      notes: data.notes,
      dateOfIssue,
      intendedWithdrawalDate: data.intendedWithdrawalDate,
      notificationValidityDays,
    };
    setNotifications(prev => [newNotification, ...prev]);
  }, []);

  const updateWithdrawal = useCallback((id: string, data: Partial<WithdrawalData>) => {
    setNotifications(prev =>
      prev.map(notif =>
        notif.id === id
          ? {
              ...notif,
              memberName: data.memberName || notif.memberName,
              accountNumber: data.accountNumber || notif.accountNumber,
              amount: data.amount || notif.amount,
              withdrawalBranch: data.withdrawalBranch || notif.withdrawalBranch,
              notes: data.notes !== undefined ? data.notes : notif.notes,
              intendedWithdrawalDate: data.intendedWithdrawalDate || notif.intendedWithdrawalDate,
              message: `Withdrawal of $${(data.amount || notif.amount)?.toFixed(2)} registered from account ${data.accountNumber || notif.accountNumber}`,
            }
          : notif
      )
    );
  }, []);

  const markAsCompleted = useCallback((id: string) => {
    setNotifications(prev =>
      prev.map(notif =>
        notif.id === id ? { ...notif, status: 'completed' as WithdrawalStatus } : notif
      )
    );
  }, []);

  const getWithdrawalNotifications = useCallback(() => {
    return notifications.filter(n => n.type === 'withdrawal');
  }, [notifications]);

  const searchNotifications = useCallback((query: string) => {
    const lowerQuery = query.toLowerCase();
    return notifications.filter(n =>
      n.title.toLowerCase().includes(lowerQuery) ||
      n.message.toLowerCase().includes(lowerQuery) ||
      n.memberName?.toLowerCase().includes(lowerQuery) ||
      n.accountNumber?.toLowerCase().includes(lowerQuery)
    );
  }, [notifications]);

  const getPendingNotifications = useCallback(() => {
    return notifications.filter(n => n.type === 'withdrawal' && n.status === 'pending');
  }, [notifications]);

  const getCompletedNotifications = useCallback(() => {
    return notifications.filter(n => n.type === 'withdrawal' && n.status === 'completed');
  }, [notifications]);

  const getExpiredNotifications = useCallback(() => {
    return notifications.filter(n => n.type === 'withdrawal' && n.status === 'expired');
  }, [notifications]);

  const getHighValueAlerts = useCallback((threshold: number) => {
    return notifications.filter(n => n.type === 'withdrawal' && (n.amount || 0) > threshold && n.status === 'pending');
  }, [notifications]);

  const getBranches = useCallback(() => {
    const branches = new Set<string>();
    notifications.forEach(n => {
      if (n.type === 'withdrawal' && n.withdrawalBranch) {
        branches.add(n.withdrawalBranch);
      }
    });
    return Array.from(branches).sort();
  }, [notifications]);

  const getLiquidityByDay = useCallback((days: number) => {
    const result: Array<{ date: string; total: number; byBranch: Record<string, number> }> = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < days; i++) {
      const currentDate = new Date(today);
      currentDate.setDate(currentDate.getDate() + i);

      const dayWithdrawals = notifications.filter(n => {
        if (n.type !== 'withdrawal' || !n.intendedWithdrawalDate || n.status === 'expired') return false;
        const withdrawDate = new Date(n.intendedWithdrawalDate);
        withdrawDate.setHours(0, 0, 0, 0);
        return withdrawDate.getTime() === currentDate.getTime();
      });

      const byBranch: Record<string, number> = {};
      let total = 0;

      dayWithdrawals.forEach(w => {
        const branch = w.withdrawalBranch || 'Unknown';
        byBranch[branch] = (byBranch[branch] || 0) + (w.amount || 0);
        total += w.amount || 0;
      });

      result.push({
        date: currentDate.toISOString().split('T')[0],
        total,
        byBranch,
      });
    }

    return result;
  }, [notifications]);

  const getLiquidityByBranch = useCallback(() => {
    const result: Record<string, { total: number; pending: number; completed: number }> = {};

    notifications.forEach(n => {
      if (n.type !== 'withdrawal') return;

      const branch = n.withdrawalBranch || 'Unknown';
      if (!result[branch]) {
        result[branch] = { total: 0, pending: 0, completed: 0 };
      }

      result[branch].total += n.amount || 0;

      if (n.status === 'pending') {
        result[branch].pending += n.amount || 0;
      } else if (n.status === 'completed') {
        result[branch].completed += n.amount || 0;
      }
    });

    return result;
  }, [notifications]);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        alerts,
        transactions,
        unreadCount,
        addNotification,
        markAsRead,
        clearNotifications,
        dismissAlert,
        createWithdrawal,
        updateWithdrawal,
        markAsCompleted,
        getWithdrawalNotifications,
        searchNotifications,
        getLiquidityByDay,
        getLiquidityByBranch,
        getHighValueAlerts,
        getPendingNotifications,
        getCompletedNotifications,
        getExpiredNotifications,
        getBranches,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within NotificationProvider');
  }
  return context;
}
