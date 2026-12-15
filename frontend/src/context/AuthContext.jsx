import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSession = useCallback(async () => {
    setLoading(true);
    try {
      const profile = await authService.getMe();
      setAdmin(profile || null);
    } catch {
      setAdmin(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  const login = async (credentials) => {
    const profile = await authService.login(credentials);
    setAdmin(profile);
    return profile;
  };

  const logout = async () => {
    await authService.logout();
    setAdmin(null);
  };

  const hasRole = (role) => Boolean(admin?.roles?.includes(role));
  const hasAnyRole = (roles = []) =>
    Boolean(admin?.roles?.some((r) => roles.includes(r)));
  const hasPermission = (perm) =>
    hasRole('SUPER_ADMIN') || Boolean(admin?.permissions?.includes(perm));

  return (
    <AuthContext.Provider
      value={{
        admin,
        loading,
        isAuthenticated: Boolean(admin),
        login,
        logout,
        reloadSession: loadSession,
        hasRole,
        hasAnyRole,
        hasPermission,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
