import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  authService,
  type AuthUser,
  type LoginPayload,
  type SignupPayload,
} from "../services/auth.service";

import { installAuthInterceptors } from "../services/api";

interface AuthContextType {
  user: AuthUser | null;
  accessToken: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  signup: (payload: SignupPayload) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const accessTokenRef = useRef<string | null>(null);

  const applySession = useCallback(
    (session: { accessToken: string; user: AuthUser }) => {
      accessTokenRef.current = session.accessToken;
      setAccessToken(session.accessToken);
      setUser(session.user);
    },
    [],
  );

  const handleTokenRefreshed = useCallback((token: string) => {
    accessTokenRef.current = token;
    setAccessToken(token);
  }, []);

  const handleAuthFailure = useCallback(() => {
    accessTokenRef.current = null;
    setAccessToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    return installAuthInterceptors({
      getAccessToken: () => accessTokenRef.current,
      onTokenRefreshed: handleTokenRefreshed,
      onAuthFailure: handleAuthFailure,
    });
  }, [handleTokenRefreshed, handleAuthFailure]);

  useEffect(() => {
    let active = true;

    authService
      .refresh()
      .then((session) => {
        if (active) applySession(session);
      })
      .catch(() => {
        if (active) {
          handleAuthFailure();
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [applySession, handleAuthFailure]);

  const login = async (payload: LoginPayload) => {
    const session = await authService.login(payload);
    applySession(session);
  };

  const signup = async (payload: SignupPayload) => {
    const session = await authService.signup(payload);
    applySession(session);
  };

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      handleAuthFailure();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        loading,
        isAuthenticated: Boolean(user && accessToken),
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}
