'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from './context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      await login(email, password);
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    }
  };



  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary to-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-0 shadow-xl">
        <div className="p-8">
          {/* Header */}
          <div className="mb-8 text-center">
            <div className="flex justify-center mb-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <div className="w-8 h-8 rounded-md bg-primary"></div>
              </div>
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-2">SecureBank</h1>
            <p className="text-muted-foreground">Notification Management Portal</p>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="mb-6 p-4 bg-destructive/10 border border-destructive/20 rounded-lg flex gap-3">
              <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Email
              </label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                disabled={isLoading}
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Password
              </label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                disabled={isLoading}
                className="w-full"
              />
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground mt-6"
              size="lg"
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          {/* Demo Credentials */}
          <div className="border-t border-border pt-6">
            <p className="text-xs text-muted-foreground mb-3 font-medium">DEMO CUSTOMER REPRESENTATIVES</p>
            <div className="space-y-2">
              <Button
                type="button"
                variant="outline"
                className="w-full justify-start text-sm"
                onClick={() => {
                  setEmail('rep1@bank.com');
                  setPassword('password123');
                }}
              >
                <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded mr-2">Downtown</span>
                rep1@bank.com
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full justify-start text-sm"
                onClick={() => {
                  setEmail('rep2@bank.com');
                  setPassword('password123');
                }}
              >
                <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded mr-2">West Side</span>
                rep2@bank.com
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full justify-start text-sm"
                onClick={() => {
                  setEmail('rep3@bank.com');
                  setPassword('password123');
                }}
              >
                <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded mr-2">Midtown</span>
                rep3@bank.com
              </Button>
            </div>
          </div>

          {/* Footer */}
          <p className="text-xs text-muted-foreground text-center mt-6">
            Password: <span className="font-mono">password123</span>
          </p>
        </div>
      </Card>
    </div>
  );
}
