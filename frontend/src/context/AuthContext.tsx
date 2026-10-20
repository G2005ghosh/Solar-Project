"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

export interface UserSession {
  id?: string;
  name: string;
  email: string;
  role: "Customer" | "Citizen" | "Business" | "Admin" | "Installer" | string;
  company?: string;
}

interface AuthContextType {
  user: UserSession | null;
  isLoading: boolean;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
  switchPortal: (target: "portal" | "business" | "installer") => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  logout: async () => {},
  refreshSession: async () => {},
  switchPortal: () => {}
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<UserSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const refreshSession = async () => {
    try {
      // 1. Inquire backend for active HttpOnly Cookie session
      const res = await api.get<{ authenticated: boolean; user: UserSession }>("/auth/me");
      if (res && res.authenticated && res.user) {
        setUser(res.user);
        if (typeof window !== "undefined") {
          localStorage.setItem("solarx_user", JSON.stringify(res.user));
          sessionStorage.setItem("solarx_user", JSON.stringify(res.user));
        }
        setIsLoading(false);
        return;
      }
    } catch {
      // HttpOnly cookie not set or expired
    }

    // 2. Check local/session cached user
    if (typeof window !== "undefined") {
      try {
        const stored = sessionStorage.getItem("solarx_user") || localStorage.getItem("solarx_user");
        if (stored) {
          const parsed = JSON.parse(stored);
          setUser(parsed);
          setIsLoading(false);
          return;
        }
      } catch {
        // ignore
      }
    }

    setUser(null);
    setIsLoading(false);
  };

  useEffect(() => {
    let isMounted = true;

    // Run asynchronously in a microtask to avoid React 19 / ESLint cascading render warning
    queueMicrotask(async () => {
      try {
        const res = await api.get<{ authenticated: boolean; user: UserSession }>("/auth/me");
        if (isMounted && res && res.authenticated && res.user) {
          setUser(res.user);
          if (typeof window !== "undefined") {
            localStorage.setItem("solarx_user", JSON.stringify(res.user));
            sessionStorage.setItem("solarx_user", JSON.stringify(res.user));
          }
          setIsLoading(false);
          return;
        }
      } catch {
        // HttpOnly cookie not set or expired
      }

      if (typeof window !== "undefined") {
        try {
          const stored = sessionStorage.getItem("solarx_user") || localStorage.getItem("solarx_user");
          if (stored && isMounted) {
            const parsed = JSON.parse(stored);
            setUser(parsed);
            setIsLoading(false);
            return;
          }
        } catch {
          // ignore
        }
      }

      if (isMounted) {
        setUser(null);
        setIsLoading(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (err) {
      console.warn("Logout endpoint error:", err);
    }
    if (typeof window !== "undefined") {
      localStorage.removeItem("solarx_user");
      sessionStorage.removeItem("solarx_user");
      localStorage.removeItem("solarx_token");
      sessionStorage.removeItem("solarx_token");
    }
    setUser(null);
    router.push("/login");
  };

  const switchPortal = (target: "portal" | "business" | "installer") => {
    if (target === "portal") router.push("/portal");
    else if (target === "business") router.push("/business/dashboard");
    else if (target === "installer") router.push("/installer");
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, logout, refreshSession, switchPortal }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
