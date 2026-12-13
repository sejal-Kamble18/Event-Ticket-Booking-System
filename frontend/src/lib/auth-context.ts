import { createContext, useContext } from 'react';

export type AuthUser = {
  id: string;
  email: string;
  displayName: string;
  role: 'CUSTOMER' | 'ADMIN';
  emailNotifications?: boolean;
  eventRecommendations?: boolean;
  smsNotifications?: boolean;
  createdAt?: string;
};

export type AuthContextValue = {
  user: AuthUser | null;
  loading: boolean;
  login: (token: string, user: AuthUser) => void;
  logout: () => void;
  refreshUser: () => Promise<void>;
  updateLocalUser: (user: AuthUser) => void;
  savedIds: string[];
  toggleSaved: (eventId: string) => void;
  isSaved: (eventId: string) => boolean;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
