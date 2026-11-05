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
      const res = await api.get<{ authenticated: boolean; user: UserSession }>("/auth/me");
      if (res && res.authenticated && res.user) {
        setUser(res.user);
        sessionStorage.setItem("apnasolar_user", JSON.stringify(res.user));
        setIsLoading(false);
        return;
      }
    } catch {
      // no valid cookie/session
    }

    sessionStorage.removeItem("apnasolar_user");
    sessionStorage.removeItem("apnasolar_token");
    setUser(null);
    setIsLoading(false);
  };

  useEffect(() => {
    void refreshSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (err) {
      console.warn("Logout endpoint error:", err);
    }
    sessionStorage.removeItem("apnasolar_user");
    sessionStorage.removeItem("apnasolar_token");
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
