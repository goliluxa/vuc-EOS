import { createContext, PropsWithChildren, useContext, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { ApiError, errorMessage } from '../services/api';
import { cadetAuthService, ProfileInput } from '../services/cadetAuthService';
import { UserRole } from '../types/admin';
import { CadetSessionUser } from '../types/cadet';

interface AuthState {
  user: CadetSessionUser | null;
  checking: boolean;
  issue: string | null;
  login: (login: string, password: string) => Promise<CadetSessionUser>;
  logout: () => Promise<void>;
  updateProfile: (input: ProfileInput) => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<CadetSessionUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [issue, setIssue] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    void cadetAuthService.getCurrentUser(controller.signal)
      .then(setUser)
      .catch((error: unknown) => {
        if (!controller.signal.aborted && !(error instanceof ApiError && error.status === 401)) setIssue(errorMessage(error));
      })
      .finally(() => { if (!controller.signal.aborted) setChecking(false); });
    return () => controller.abort();
  }, []);

  const value: AuthState = {
    user, checking, issue,
    async login(login, password) {
      const signedIn = await cadetAuthService.login(login, password);
      setIssue(null);
      setUser(signedIn);
      return signedIn;
    },
    async logout() {
      await cadetAuthService.logout();
      setUser(null);
    },
    async updateProfile(input) {
      setUser(await cadetAuthService.updateProfile(input));
    },
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('AuthProvider отсутствует');
  return auth;
}

export function RequireAuth({ children, roles }: PropsWithChildren<{ roles?: UserRole[] }>) {
  const { user, checking, issue } = useAuth();
  if (checking) return <main className="p-6" role="status">Проверяем вход…</main>;
  if (issue) return <main className="p-6" role="alert">{issue} <button type="button" className="underline" onClick={() => window.location.reload()}>Повторить</button></main>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/portal" replace />;
  return <>{children}</>;
}
