import { type PropsWithChildren, useCallback, useEffect, useMemo, useState } from 'react';
import { api, clearToken, getToken, setToken } from './api';
import { AuthContext, type AuthUser } from './auth-context';

function readSavedIds(storageKey: string): string[] {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState<boolean>(() => Boolean(getToken()));
  const storageKey = `event-booking-system.saved.${user?.id ?? 'guest'}`;
  const [savedByKey, setSavedByKey] = useState<Record<string, string[]>>({});
  const savedIds = useMemo(
    () => savedByKey[storageKey] ?? readSavedIds(storageKey),
    [savedByKey, storageKey],
  );

  const refreshUser = useCallback(async () => {
    if (!getToken()) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const response = await api<{ data: AuthUser }>('/api/auth/me');
      setUser(response.data);
    } catch {
      clearToken();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = getToken();
    if (!token) return;
    let cancelled = false;
    void api<{ data: AuthUser }>('/api/auth/me')
      .then((response) => {
        if (!cancelled) setUser(response.data);
      })
      .catch(() => {
        if (!cancelled) {
          clearToken();
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback((token: string, nextUser: AuthUser) => {
    setToken(token);
    setUser(nextUser);
    setLoading(false);
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
    setLoading(false);
  }, []);

  const updateLocalUser = useCallback((nextUser: AuthUser) => {
    setUser(nextUser);
  }, []);

  const toggleSaved = useCallback(
    (eventId: string) => {
      setSavedByKey((current) => {
        const existing = current[storageKey] ?? readSavedIds(storageKey);
        const next = existing.includes(eventId)
          ? existing.filter((id) => id !== eventId)
          : [...existing, eventId];
        try {
          localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {
          // Ignore storage quota errors
        }
        return { ...current, [storageKey]: next };
      });
    },
    [storageKey],
  );

  const isSaved = useCallback((eventId: string) => savedIds.includes(eventId), [savedIds]);

  const value = useMemo(
    () => ({ user, loading, login, logout, refreshUser, updateLocalUser, savedIds, toggleSaved, isSaved }),
    [user, loading, login, logout, refreshUser, updateLocalUser, savedIds, toggleSaved, isSaved],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
