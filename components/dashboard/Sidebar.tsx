'use client';

import { User } from '@/app/context/AuthContext';
import { useAuth } from '@/app/context/AuthContext';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, Search, User as UserIcon, LogOut, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

interface SidebarProps {
  user: User;
  onNewNotification?: () => void;
}

export default function Sidebar({ user, onNewNotification }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const isActive = (path: string) => pathname === path;

  const handleLogout = async () => {
    setIsLoggingOut(true);
    logout();
    router.push('/');
  };

  return (
    <aside className="w-64 bg-card border-r border-border flex flex-col h-screen">
      {/* Logo */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <div className="w-6 h-6 rounded-md bg-primary"></div>
          </div>
          <div>
            <h2 className="font-bold text-foreground text-lg">SecureBank</h2>
            <p className="text-xs text-muted-foreground">Portal</p>
          </div>
        </div>
      </div>

      {/* User Info */}
      <div className="px-6 py-4 border-b border-border">
        <p className="text-sm font-medium text-foreground mb-1">{user.name}</p>
        <p className="text-xs text-primary font-medium bg-primary/10 px-2 py-1 rounded w-fit">
          Customer Rep
        </p>
        <p className="text-xs text-muted-foreground mt-2">{user.branch}</p>
      </div>

      {/* Primary Action - New Notification */}
      <div className="px-3 py-4 border-b border-border">
        <Button
          onClick={onNewNotification}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground flex items-center justify-center gap-2"
          size="lg"
        >
          <Plus className="w-5 h-5" />
          New Notification
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-6 space-y-2">
        {/* Dashboard */}
        <Link
          href="/dashboard"
          className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
            isActive('/dashboard')
              ? 'bg-primary/10 text-primary font-medium'
              : 'text-foreground hover:bg-secondary'
          }`}
        >
          <Home className="w-5 h-5" />
          <span>Dashboard</span>
        </Link>

        {/* Search */}
        <Link
          href="/dashboard/search"
          className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
            isActive('/dashboard/search')
              ? 'bg-primary/10 text-primary font-medium'
              : 'text-foreground hover:bg-secondary'
          }`}
        >
          <Search className="w-5 h-5" />
          <span>Search Notifications</span>
        </Link>
      </nav>

      {/* Footer - Profile & Logout */}
      <div className="px-3 py-4 border-t border-border space-y-2">
        <Link
          href="/dashboard/profile"
          className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
            isActive('/dashboard/profile')
              ? 'bg-primary/10 text-primary font-medium'
              : 'text-foreground hover:bg-secondary'
          }`}
        >
          <UserIcon className="w-5 h-5" />
          <span>Profile</span>
        </Link>

        <Button
          onClick={handleLogout}
          disabled={isLoggingOut}
          variant="ghost"
          className="w-full justify-start text-foreground hover:bg-secondary gap-3 px-4"
        >
          <LogOut className="w-5 h-5" />
          <span>{isLoggingOut ? 'Logging out...' : 'Logout'}</span>
        </Button>
      </div>
    </aside>
  );
}
