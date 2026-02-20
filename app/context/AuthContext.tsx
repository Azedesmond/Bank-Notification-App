'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';


export type UserRole = 'representative';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  branch: string;
  lastLogin?: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const MOCK_USERS: Record<string, { password: string; user: User }> = {
  'rep1@bank.com': {
    password: 'password123',
    user: {
      id: '1',
      email: 'mmechristabel@baccul.com',
      name: 'Nfogeh Christabel',
      role: 'representative',
      branch: 'Mile 2 Branch',
      lastLogin: new Date().toISOString(),
    },
  },
  'rep2@bank.com': {
    password: 'password123',
    user: {
      id: '2',
      email: 'mrngwa@baccul.com',
      name: 'Ngwa Isaac',
      role: 'representative',
      branch: 'City Chemist Branch',
      lastLogin: new Date().toISOString(),
    },
  },
  'rep3@bank.com': {
    password: 'password123',
    user: {
      id: '3',
      email: 'mmeoseline@baccul.com',
      name: 'Ofon Roseline',
      role: 'representative',
      branch: 'Mile 4 Branch',
      lastLogin: new Date().toISOString(),
    },
  },
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load user from localStorage on mount
    const storedUser = localStorage.getItem('banking_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));

    const mockUser = MOCK_USERS[email.toLowerCase()];
    if (!mockUser || mockUser.password !== password) {
      throw new Error('Invalid email or password');
    }

    const userData = {
      ...mockUser.user,
      lastLogin: new Date().toISOString(),
    };

    localStorage.setItem('banking_user', JSON.stringify(userData));
    setUser(userData);
    setIsLoading(false);
  };

  const logout = () => {
    localStorage.removeItem('banking_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
