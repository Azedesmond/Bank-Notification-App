'use client';

import { useState } from 'react';
import { useNotifications } from '@/app/context/NotificationContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { X, CheckCircle } from 'lucide-react';

interface NewNotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  userBranch: string;
}

const MIN_WITHDRAWAL_DATE_DAYS = 5;

export default function NewNotificationModal({ isOpen, onClose, userBranch }: NewNotificationModalProps) {
  const { createWithdrawal, getBranches } = useNotifications();
  const branches = getBranches().length > 0 ? getBranches() : [userBranch];
  
  // Calculate minimum withdrawal date (5 days from today)
  const getMinWithdrawalDate = () => {
    const date = new Date();
    date.setDate(date.getDate() + MIN_WITHDRAWAL_DATE_DAYS);
    return date.toISOString().split('T')[0];
  };

  const [formData, setFormData] = useState({
    memberName: '',
    accountNumber: '',
    amount: '',
    intendedWithdrawalDate: getMinWithdrawalDate(),
    withdrawalBranch: userBranch,
    notes: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [submittedData, setSubmittedData] = useState<typeof formData | null>(null);

  if (!isOpen) return null;

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.memberName.trim()) {
      newErrors.memberName = 'Member name is required';
    }
    if (!formData.accountNumber.trim()) {
      newErrors.accountNumber = 'Account number is required';
    }
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'Amount must be greater than 0';
    }
    if (!formData.intendedWithdrawalDate) {
      newErrors.intendedWithdrawalDate = 'Withdrawal date is required';
    } else {
      const minDate = getMinWithdrawalDate();
      if (formData.intendedWithdrawalDate < minDate) {
        newErrors.intendedWithdrawalDate = `Minimum 5-day advance notice required (min date: ${new Date(minDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })})`;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 600));

    createWithdrawal({
      memberName: formData.memberName,
      accountNumber: formData.accountNumber,
      amount: parseFloat(formData.amount),
      intendedWithdrawalDate: formData.intendedWithdrawalDate,
      withdrawalBranch: formData.withdrawalBranch,
      notes: formData.notes || undefined,
    });

    setSubmittedData(formData);
    setShowConfirmation(true);
    setIsSubmitting(false);

    setTimeout(() => {
      handleClose();
    }, 2500);
  };

  const handleClose = () => {
    setFormData({
      memberName: '',
      accountNumber: '',
      amount: '',
      intendedWithdrawalDate: getMinWithdrawalDate(),
      withdrawalBranch: userBranch,
      notes: '',
    });
    setErrors({});
    setShowConfirmation(false);
    setSubmittedData(null);
    onClose();
  };

  if (showConfirmation && submittedData) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <Card className="w-full max-w-md border-0 shadow-xl">
          <div className="p-8 text-center">
            <div className="mb-6 flex justify-center">
              <div className="w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center">
                <CheckCircle className="w-10 h-10 text-accent" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2">Notification Registered</h2>
            <p className="text-muted-foreground mb-4">
              Withdrawal notification for {submittedData.memberName} has been successfully created.
            </p>
            <div className="bg-secondary/50 rounded-lg p-4 mb-6 text-left space-y-2">
              <p className="text-sm">
                <span className="font-medium text-foreground">Member:</span>
                <span className="text-muted-foreground ml-2">{submittedData.memberName}</span>
              </p>
              <p className="text-sm">
                <span className="font-medium text-foreground">Account:</span>
                <span className="text-muted-foreground ml-2">{submittedData.accountNumber}</span>
              </p>
              <p className="text-sm">
                <span className="font-medium text-foreground">Amount:</span>
                <span className="text-muted-foreground ml-2">${parseFloat(submittedData.amount).toFixed(2)}</span>
              </p>
              <p className="text-sm">
                <span className="font-medium text-foreground">Intended Withdrawal Date:</span>
                <span className="text-muted-foreground ml-2">
                  {new Date(submittedData.intendedWithdrawalDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
              </p>
              <p className="text-sm">
                <span className="font-medium text-foreground">Branch:</span>
                <span className="text-muted-foreground ml-2">{submittedData.withdrawalBranch}</span>
              </p>
            </div>
            <p className="text-xs text-muted-foreground">Closing in a moment...</p>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md border-0 shadow-xl">
        <div className="p-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-foreground">New Withdrawal Notification</h2>
            <button
              onClick={handleClose}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Quick Entry Fields */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Member Name *
                </label>
                <Input
                  type="text"
                  value={formData.memberName}
                  onChange={(e) => setFormData({ ...formData, memberName: e.target.value })}
                  placeholder="Name"
                  disabled={isSubmitting}
                  className={`w-full ${errors.memberName ? 'border-destructive' : ''}`}
                  autoFocus
                />
                {errors.memberName && <p className="text-xs text-destructive mt-1">{errors.memberName}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Account # *
                </label>
                <Input
                  type="text"
                  value={formData.accountNumber}
                  onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                  placeholder="XXXX-1234"
                  disabled={isSubmitting}
                  className={`w-full ${errors.accountNumber ? 'border-destructive' : ''}`}
                />
                {errors.accountNumber && <p className="text-xs text-destructive mt-1">{errors.accountNumber}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Amount ($) *
                </label>
                <Input
                  type="number"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  placeholder="0.00"
                  disabled={isSubmitting}
                  className={`w-full ${errors.amount ? 'border-destructive' : ''}`}
                />
                {errors.amount && <p className="text-xs text-destructive mt-1">{errors.amount}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Intended Withdrawal Date *
                </label>
                <Input
                  type="date"
                  value={formData.intendedWithdrawalDate}
                  onChange={(e) => setFormData({ ...formData, intendedWithdrawalDate: e.target.value })}
                  min={getMinWithdrawalDate()}
                  disabled={isSubmitting}
                  className={`w-full ${errors.intendedWithdrawalDate ? 'border-destructive' : ''}`}
                />
                {errors.intendedWithdrawalDate && <p className="text-xs text-destructive mt-1">{errors.intendedWithdrawalDate}</p>}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Withdrawal Branch *
              </label>
              <select
                value={formData.withdrawalBranch}
                onChange={(e) => setFormData({ ...formData, withdrawalBranch: e.target.value })}
                disabled={isSubmitting}
                className="w-full px-3 py-2 bg-secondary border border-border rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {branches.map(branch => (
                  <option key={branch} value={branch}>{branch}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Notes
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Additional notes (optional)"
                disabled={isSubmitting}
                rows={2}
                className="w-full px-3 py-2 bg-secondary border border-border rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="flex gap-3 mt-6">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={isSubmitting}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                {isSubmitting ? 'Creating...' : 'Create Notification'}
              </Button>
            </div>
          </form>

          <p className="text-xs text-muted-foreground text-center mt-4">
            Minimum 5-day advance notice required for withdrawal.
          </p>
        </div>
      </Card>
    </div>
  );
}
