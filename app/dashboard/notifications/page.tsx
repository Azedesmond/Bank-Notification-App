'use client';

import { useNotifications } from '@/app/context/NotificationContext';
import { useCallback, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Check, Trash2, Eye, EyeOff } from 'lucide-react';

type FilterType = 'all' | 'unread' | 'alert' | 'transaction' | 'info';

export default function NotificationsPage() {
  const { notifications, markAsRead, clearNotifications } = useNotifications();
  const [filter, setFilter] = useState<FilterType>('all');

  const filteredNotifications = notifications.filter(notif => {
    if (filter === 'all') return true;
    if (filter === 'unread') return !notif.read;
    return notif.type === filter;
  });

  const handleMarkAll = useCallback(() => {
    notifications.forEach(notif => {
      if (!notif.read) {
        markAsRead(notif.id);
      }
    });
  }, [notifications, markAsRead]);

  const getSeverityColor = (severity?: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-destructive/10 text-destructive border-destructive/20';
      case 'high':
        return 'bg-accent/10 text-accent border-accent/20';
      case 'medium':
        return 'bg-primary/10 text-primary border-primary/20';
      default:
        return 'bg-secondary text-foreground border-border';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'alert':
        return 'Alert';
      case 'transaction':
        return 'Transaction';
      case 'info':
        return 'Info';
      default:
        return type;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'alert':
        return 'bg-accent/10 text-accent';
      case 'transaction':
        return 'bg-primary/10 text-primary';
      case 'info':
        return 'bg-secondary text-foreground';
      default:
        return 'bg-secondary text-foreground';
    }
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Notifications</h1>
          <p className="text-muted-foreground">
            {filteredNotifications.length} notification{filteredNotifications.length !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleMarkAll}
          >
            <Check className="w-4 h-4 mr-2" />
            Mark All Read
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => clearNotifications()}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Clear All
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 flex gap-2 flex-wrap">
        <Button
          variant={filter === 'all' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('all')}
          className={filter === 'all' ? 'bg-primary text-primary-foreground' : ''}
        >
          All ({notifications.length})
        </Button>
        <Button
          variant={filter === 'unread' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('unread')}
          className={filter === 'unread' ? 'bg-primary text-primary-foreground' : ''}
        >
          Unread ({notifications.filter(n => !n.read).length})
        </Button>
        <Button
          variant={filter === 'alert' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('alert')}
          className={filter === 'alert' ? 'bg-primary text-primary-foreground' : ''}
        >
          Alerts
        </Button>
        <Button
          variant={filter === 'transaction' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('transaction')}
          className={filter === 'transaction' ? 'bg-primary text-primary-foreground' : ''}
        >
          Transactions
        </Button>
        <Button
          variant={filter === 'info' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('info')}
          className={filter === 'info' ? 'bg-primary text-primary-foreground' : ''}
        >
          Info
        </Button>
      </div>

      {/* Notifications List */}
      {filteredNotifications.length > 0 ? (
        <div className="space-y-3">
          {filteredNotifications.map(notif => (
            <Card
              key={notif.id}
              className={`p-5 cursor-pointer transition-all hover:shadow-md ${
                !notif.read
                  ? 'border-l-4 border-l-primary bg-primary/5'
                  : 'border-l-4 border-l-transparent'
              }`}
            >
              <div className="flex items-start gap-4">
                {/* Read Status Indicator */}
                <button
                  onClick={() => markAsRead(notif.id)}
                  className="mt-1 flex-shrink-0"
                >
                  {notif.read ? (
                    <Eye className="w-5 h-5 text-muted-foreground" />
                  ) : (
                    <EyeOff className="w-5 h-5 text-primary" />
                  )}
                </button>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <h3 className={`font-semibold ${notif.read ? 'text-muted-foreground' : 'text-foreground'}`}>
                      {notif.title}
                    </h3>
                    <span className={`text-xs font-semibold px-2 py-1 rounded ${getTypeColor(notif.type)}`}>
                      {getTypeLabel(notif.type)}
                    </span>
                    {notif.severity && (
                      <span className={`text-xs font-semibold px-2 py-1 rounded ${getSeverityColor(notif.severity)}`}>
                        {notif.severity.toUpperCase()}
                      </span>
                    )}
                  </div>
                  
                  <p className={`text-sm mb-2 ${notif.read ? 'text-muted-foreground' : 'text-foreground'}`}>
                    {notif.message}
                  </p>

                  <div className="flex items-center justify-between">
                    <p className="text-xs text-muted-foreground">
                      {new Date(notif.timestamp).toLocaleString()}
                    </p>
                    {notif.relatedAccount && (
                      <p className="text-xs text-muted-foreground font-mono">
                        Account: {notif.relatedAccount}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-12 text-center">
          <p className="text-muted-foreground mb-2">No notifications to display</p>
          <p className="text-xs text-muted-foreground">
            {filter === 'all' ? 'You\'re all caught up!' : 'No notifications match this filter'}
          </p>
        </Card>
      )}
    </div>
  );
}
