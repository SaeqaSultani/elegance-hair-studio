
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import type { ReactNode } from "react";

import {
  login as loginRequest,
  register as registerRequest,
  logout as logoutRequest,
  refreshSession,
  getCurrentUser,
  updateProfile as updateProfileRequest,
  changePassword as changePasswordRequest,
} from "../api/auth.api";


import { setAccessToken } from "../api/axios";

import type {
  AuthUser,
  LoginPayload,
  RegisterPayload,
  UpdateProfilePayload,
  ChangePasswordPayload,
} from "../types/auth";

type AuthStatus =
  | "loading"
  | "authenticated"
  | "unauthenticated";

type AuthContextType = {
  user: AuthUser | null;
  status: AuthStatus;
  isAuthenticated: boolean;
  isLoading: boolean;

  login: (data: LoginPayload) => Promise<void>;
  register: (data: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;

  updateProfile: (data: UpdateProfilePayload) => Promise<void>;
  changePassword: (data: ChangePasswordPayload) => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

type InitialSession = {
  accessToken: string;
  user: AuthUser;
} | null;

// Share the initialization request across React StrictMode effects.
let initializationPromise: Promise<InitialSession> | null = null;

function initializeSession(): Promise<InitialSession> {
  if (!initializationPromise) {
    initializationPromise = (async () => {
      try {
        const accessToken = await refreshSession();

        setAccessToken(accessToken);

        const user = await getCurrentUser();

        return { accessToken, user };
      } catch {
        setAccessToken(null);
        return null;
      }
    })();
  }

  return initializationPromise;
}

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");

  // Restore the existing session when the app starts.
  useEffect(() => {
    let active = true;

    initializeSession().then((session) => {
      if (!active) return;

      if (session) {
        setUser(session.user);
        setStatus("authenticated");
      } else {
        setUser(null);
        setStatus("unauthenticated");
      }
    });

    return () => {
      active = false;
    };
  }, []);

  // Login
  const login = useCallback(async (data: LoginPayload) => {
    const session = await loginRequest(data);

    setAccessToken(session.accessToken);
    setUser(session.user);
    setStatus("authenticated");

    initializationPromise = Promise.resolve({
      accessToken: session.accessToken,
      user: session.user,
    });
  }, []);

  // Register
  const register = useCallback(async (data: RegisterPayload) => {
    const session = await registerRequest(data);

    setAccessToken(session.accessToken);
    setUser(session.user);
    setStatus("authenticated");

    initializationPromise = Promise.resolve({
      accessToken: session.accessToken,
      user: session.user,
    });
  }, []);

  // Update Profile
  const updateProfile = useCallback(
    async (data: UpdateProfilePayload) => {
      const updatedUser = await updateProfileRequest(data);
      setUser(updatedUser);
    },
    []
  );

  // Change Password
  const changePassword = useCallback(
    async (data: ChangePasswordPayload) => {
      await changePasswordRequest(data);
    },
    []
  );

  // Logout
  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } finally {
      setAccessToken(null);
      setUser(null);
      setStatus("unauthenticated");

      initializationPromise = Promise.resolve(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      status,
      isAuthenticated: Boolean(user),
      isLoading: status === "loading",
      login,
      register,
      logout,
      updateProfile,
      changePassword,
    }),
    [
      user,
      status,
      login,
      register,
      logout,
      updateProfile,
      changePassword,
    ]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}
