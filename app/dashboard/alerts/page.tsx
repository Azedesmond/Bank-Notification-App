'use client';

import { useNotifications } from '@/app/context/NotificationContext';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { AlertTriangle, X, CheckCircle } from 'lucide-react';

export default function AlertsPage() {
  const { alerts, dismissAlert } = useNotifications();
  const activeAlerts = alerts.filter(a => a.active);
  const dismissedAlerts = alerts.filter(a => !a.active);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-destructive/10 text-destructive border-destructive/20';
      case 'high':
        return 'bg-accent/10 text-accent border-accent/20';
      case 'medium':
        return 'bg-primary/10 text-primary border-primary/20';
      case 'low':
        return 'bg-secondary text-foreground border-border';
      default:
        return 'bg-secondary text-foreground border-border';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <AlertTriangle className="w-6 h-6 text-destructive" />;
      case 'high':
        return <AlertTriangle className="w-6 h-6 text-accent" />;
      case 'medium':
        return <AlertTriangle className="w-6 h-6 text-primary" />;
      default:
        return <AlertTriangle className="w-6 h-6 text-muted-foreground" />;
    }
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Alerts Management</h1>
        <p className="text-muted-foreground">
          {activeAlerts.length} active alert{activeAlerts.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Active Alerts */}
      {activeAlerts.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-foreground mb-4">Active Alerts</h2>
          <div className="space-y-4">
            {activeAlerts.map(alert => (
              <Card
                key={alert.id}
                className={`p-6 border-l-4 ${
                  alert.severity === 'critical'
                    ? 'border-l-destructive'
                    : alert.severity === 'high'
                    ? 'border-l-accent'
                    : 'border-l-primary'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0">
                    {getSeverityIcon(alert.severity)}
                  </div>

                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-lg font-semibold text-foreground">
                            {alert.title}
                          </h3>
                          <span className={`text-xs font-semibold px-3 py-1 rounded ${getSeverityColor(alert.severity)}`}>
                            {alert.severity.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">
                          {alert.type}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => dismissAlert(alert.id)}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <X className="w-5 h-5" />
                      </Button>
                    </div>

                    <p className="text-sm text-foreground mb-4">
                      {alert.description}
                    </p>

                    {alert.affectedAccounts.length > 0 && (
                      <div className="mb-4">
                        <p className="text-xs font-semibold text-muted-foreground mb-2">
                          Affected Accounts:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {alert.affectedAccounts.map(account => (
                            <span
                              key={account}
                              className="px-3 py-1 bg-secondary rounded-full text-sm font-mono text-foreground"
                            >
                              {account}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <p className="text-xs text-muted-foreground">
                      Alert Time: {new Date(alert.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Resolved Alerts */}
      {dismissedAlerts.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-4">Resolved Alerts</h2>
          <div className="space-y-3">
            {dismissedAlerts.map(alert => (
              <Card
                key={alert.id}
                className="p-4 opacity-60 border-l-4 border-l-primary"
              >
                <div className="flex items-start gap-4">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-1" />
                  <div className="flex-1">
                    <h3 className="font-medium text-foreground mb-1">
                      {alert.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {alert.description}
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">
                      Resolved at: {new Date(alert.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {activeAlerts.length === 0 && dismissedAlerts.length === 0 && (
        <Card className="p-12 text-center">
          <CheckCircle className="w-12 h-12 text-primary/30 mx-auto mb-4" />
          <p className="text-foreground font-semibold mb-2">No Alerts</p>
          <p className="text-muted-foreground">
            You don't have any alerts at the moment
          </p>
        </Card>
      )}
    </div>
  );
}
