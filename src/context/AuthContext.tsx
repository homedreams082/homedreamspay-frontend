
import {
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  apiRequest,
  getAccessToken,
  setAccessToken,
  subscribeToAccessToken,
} from "../services/api";

import {
  AuthContext,
  type AuthUser,
  type AuthContextType,
  type RegisterData,
  type LoginData,
} from "./authTypes";

interface AuthResponse {
  success: boolean;
  message: string;
  token: string;
  user: AuthUser;
}

interface AuthProviderProps {
  children: ReactNode;
}

// Share the initial refresh request across Strict Mode effect executions
let sessionRestorePromise: Promise<AuthResponse> | null = null;

const restoreUserSession = (): Promise<AuthResponse> => {
  if (!sessionRestorePromise) {
    sessionRestorePromise = apiRequest<AuthResponse>(
      "/auth/refresh",
      {
        method: "POST",
      }
    ).finally(() => {
      sessionRestorePromise = null;
    });
  }

  return sessionRestorePromise;
};

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Synchronize React token state with the API service
  useEffect(() => {
    const unsubscribe = subscribeToAccessToken((newToken) => {
      setToken(newToken);
    });

    return unsubscribe;
  }, []);

  // Restore the user's session when the application opens
  useEffect(() => {
    let isActive = true;

    const restoreSession = async () => {
      try {
        const response = await restoreUserSession();

        if (!isActive) return;

        setAccessToken(response.token);
        setUser(response.user);
      } catch {
        if (!isActive) return;

        setAccessToken(null);
        setUser(null);
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    restoreSession();

    return () => {
      isActive = false;
    };
  }, []);

  // Register a new customer
  const register = useCallback(async (data: RegisterData) => {
    setIsLoading(true);

    try {
      const response = await apiRequest<AuthResponse>(
        "/auth/register",
        {
          method: "POST",
          body: JSON.stringify(data),
        }
      );

      setAccessToken(response.token);
      setUser(response.user);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Log in an existing customer
  const login = useCallback(async (data: LoginData) => {
    setIsLoading(true);

    try {
      const response = await apiRequest<AuthResponse>(
        "/auth/login",
        {
          method: "POST",
          body: JSON.stringify(data),
        }
      );

      setAccessToken(response.token);
      setUser(response.user);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch the latest authenticated user information
  const refreshUser = useCallback(async () => {
    const currentToken = getAccessToken();

    if (!currentToken) {
      throw new Error("You are not authenticated.");
    }

    const response = await apiRequest<{
      success: boolean;
      user: AuthUser;
    }>("/auth/me", {
      method: "GET",
      token: currentToken,
    });

    setUser(response.user);
  }, []);

  // Log out and revoke the backend refresh session
  const logout = useCallback(async () => {
    try {
      await apiRequest("/auth/logout", {
        method: "POST",
      });
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  }, []);

  const value: AuthContextType = {
    user,
    token,
    isAuthenticated: Boolean(user && token),
    isLoading,
    register,
    login,
    logout,
    refreshUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
