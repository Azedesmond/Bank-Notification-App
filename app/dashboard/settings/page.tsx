'use client';

import { useAuth } from '@/app/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Bell, Lock, User, LogOut, Smartphone } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [notificationPreferences, setNotificationPreferences] = useState({
    emailAlerts: true,
    smsAlerts: true,
    pushNotifications: true,
    dailySummary: true,
    transactionAlerts: true,
    fraudDetection: true,
  });
  const [savedMessage, setSavedMessage] = useState(false);

  const handlePreferenceChange = (key: keyof typeof notificationPreferences) => {
    setNotificationPreferences(prev => ({
      ...prev,
      [key]: !prev[key],
    }));
    setSavedMessage(true);
    setTimeout(() => setSavedMessage(false), 2000);
  };

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Settings</h1>
        <p className="text-muted-foreground">Manage your account and preferences</p>
      </div>

      {/* Account Section */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
          <User className="w-5 h-5" />
          Account Information
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="p-6">
            <p className="text-sm text-muted-foreground mb-2">Full Name</p>
            <p className="text-lg font-semibold text-foreground">{user?.name}</p>
          </Card>

          <Card className="p-6">
            <p className="text-sm text-muted-foreground mb-2">Email Address</p>
            <p className="text-lg font-semibold text-foreground">{user?.email}</p>
          </Card>

          <Card className="p-6">
            <p className="text-sm text-muted-foreground mb-2">Role</p>
            <div className="flex items-center gap-2">
              <p className="text-lg font-semibold text-foreground">
                {user?.role === 'supervisor'
                  ? 'Supervisor'
                  : user?.role === 'senior_representative'
                  ? 'Senior Representative'
                  : 'Representative'}
              </p>
              <span className="px-3 py-1 bg-primary/10 text-primary text-xs font-semibold rounded-full">
                {user?.role === 'supervisor'
                  ? 'Admin'
                  : user?.role === 'senior_representative'
                  ? 'Senior'
                  : 'Standard'}
              </span>
            </div>
          </Card>

          <Card className="p-6">
            <p className="text-sm text-muted-foreground mb-2">Branch</p>
            <p className="text-lg font-semibold text-foreground">{user?.branch}</p>
          </Card>
        </div>
      </div>

      {/* Notification Preferences */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
          <Bell className="w-5 h-5" />
          Notification Preferences
        </h2>

        <Card className="p-6 space-y-4">
          {/* Email Alerts */}
          <div className="flex items-center justify-between pb-4 border-b border-border">
            <div>
              <h3 className="font-medium text-foreground">Email Alerts</h3>
              <p className="text-sm text-muted-foreground">
                Receive important alerts via email
              </p>
            </div>
            <button
              onClick={() => handlePreferenceChange('emailAlerts')}
              className={`w-12 h-7 rounded-full transition-colors ${
                notificationPreferences.emailAlerts
                  ? 'bg-primary'
                  : 'bg-muted'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-full bg-white transition-transform ${
                  notificationPreferences.emailAlerts ? 'translate-x-6' : 'translate-x-0'
                }`}
              ></div>
            </button>
          </div>

          {/* SMS Alerts */}
          <div className="flex items-center justify-between pb-4 border-b border-border">
            <div>
              <h3 className="font-medium text-foreground">SMS Alerts</h3>
              <p className="text-sm text-muted-foreground">
                Get critical alerts via text message
              </p>
            </div>
            <button
              onClick={() => handlePreferenceChange('smsAlerts')}
              className={`w-12 h-7 rounded-full transition-colors ${
                notificationPreferences.smsAlerts
                  ? 'bg-primary'
                  : 'bg-muted'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-full bg-white transition-transform ${
                  notificationPreferences.smsAlerts ? 'translate-x-6' : 'translate-x-0'
                }`}
              ></div>
            </button>
          </div>

          {/* Push Notifications */}
          <div className="flex items-center justify-between pb-4 border-b border-border">
            <div>
              <h3 className="font-medium text-foreground">Push Notifications</h3>
              <p className="text-sm text-muted-foreground">
                Browser notifications for real-time updates
              </p>
            </div>
            <button
              onClick={() => handlePreferenceChange('pushNotifications')}
              className={`w-12 h-7 rounded-full transition-colors ${
                notificationPreferences.pushNotifications
                  ? 'bg-primary'
                  : 'bg-muted'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-full bg-white transition-transform ${
                  notificationPreferences.pushNotifications ? 'translate-x-6' : 'translate-x-0'
                }`}
              ></div>
            </button>
          </div>

          {/* Daily Summary */}
          <div className="flex items-center justify-between pb-4 border-b border-border">
            <div>
              <h3 className="font-medium text-foreground">Daily Summary</h3>
              <p className="text-sm text-muted-foreground">
                Receive daily transaction summary
              </p>
            </div>
            <button
              onClick={() => handlePreferenceChange('dailySummary')}
              className={`w-12 h-7 rounded-full transition-colors ${
                notificationPreferences.dailySummary
                  ? 'bg-primary'
                  : 'bg-muted'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-full bg-white transition-transform ${
                  notificationPreferences.dailySummary ? 'translate-x-6' : 'translate-x-0'
                }`}
              ></div>
            </button>
          </div>

          {/* Transaction Alerts */}
          <div className="flex items-center justify-between pb-4 border-b border-border">
            <div>
              <h3 className="font-medium text-foreground">Transaction Alerts</h3>
              <p className="text-sm text-muted-foreground">
                Get notified of large transactions
              </p>
            </div>
            <button
              onClick={() => handlePreferenceChange('transactionAlerts')}
              className={`w-12 h-7 rounded-full transition-colors ${
                notificationPreferences.transactionAlerts
                  ? 'bg-primary'
                  : 'bg-muted'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-full bg-white transition-transform ${
                  notificationPreferences.transactionAlerts ? 'translate-x-6' : 'translate-x-0'
                }`}
              ></div>
            </button>
          </div>

          {/* Fraud Detection */}
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-foreground">Fraud Detection</h3>
              <p className="text-sm text-muted-foreground">
                Alerts for suspicious account activity
              </p>
            </div>
            <button
              onClick={() => handlePreferenceChange('fraudDetection')}
              className={`w-12 h-7 rounded-full transition-colors ${
                notificationPreferences.fraudDetection
                  ? 'bg-primary'
                  : 'bg-muted'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-full bg-white transition-transform ${
                  notificationPreferences.fraudDetection ? 'translate-x-6' : 'translate-x-0'
                }`}
              ></div>
            </button>
          </div>

          {savedMessage && (
            <div className="mt-4 p-3 bg-primary/10 text-primary text-sm rounded-lg">
              Preferences saved successfully
            </div>
          )}
        </Card>
      </div>

      {/* Security Section */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
          <Lock className="w-5 h-5" />
          Security
        </h2>

        <div className="space-y-3">
          <Card className="p-6 flex items-center justify-between">
            <div>
              <h3 className="font-medium text-foreground mb-1">Change Password</h3>
              <p className="text-sm text-muted-foreground">
                Update your account password
              </p>
            </div>
            <Button variant="outline" size="sm" disabled>
              Coming Soon
            </Button>
          </Card>

          <Card className="p-6 flex items-center justify-between">
            <div>
              <h3 className="font-medium text-foreground mb-1 flex items-center gap-2">
                <Smartphone className="w-4 h-4" />
                Two-Factor Authentication
              </h3>
              <p className="text-sm text-muted-foreground">
                Add an extra layer of security
              </p>
            </div>
            <Button variant="outline" size="sm" disabled>
              Coming Soon
            </Button>
          </Card>
        </div>
      </div>

      {/* Session Section */}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
          <LogOut className="w-5 h-5" />
          Session
        </h2>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-foreground mb-1">Sign Out</h3>
              <p className="text-sm text-muted-foreground">
                End your current session and return to login
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="text-destructive hover:text-destructive"
            >
              Sign Out
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
