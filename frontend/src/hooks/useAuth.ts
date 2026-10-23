"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "Customer" | "Business" | "Installer" | "Admin" | string;
  company?: string;
  token?: string;
}

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize auth state from browser storage
  useEffect(() => {
    Promise.resolve().then(() => {
      try {
        const stored = sessionStorage.getItem("apnasolar_auth_user");
        if (stored) {
          setUser(JSON.parse(stored));
        }
      } catch (e) {
        console.warn("Failed to parse stored auth user:", e);
      } finally {
        setIsLoading(false);
      }
    });
  }, []);

  const sendOtp = useCallback(async (email: string, role?: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.post<{
        success: boolean;
        message: string;
        isRegistered?: boolean;
        userRole?: string;
        userName?: string;
        company?: string;
        debugCode?: string;
      }>("/auth/send-otp", { email, role });
      return res;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to send OTP";
      setError(msg);
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const verifyOtp = useCallback(async (email: string, otp: string, role?: string, fullName?: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.post<{
        success: boolean;
        token?: string;
        user?: AuthUser;
        role?: string;
      }>("/auth/verify-otp", { email, otp, role, fullName });

      if (res.user) {
        setUser(res.user);
        sessionStorage.setItem("apnasolar_auth_user", JSON.stringify(res.user));
        if (res.role) sessionStorage.setItem("apnasolar_auth_role", res.role);
      }
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to verify OTP";
      setError(msg);
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback(async (email: string, password?: string, role?: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.post<{
        success: boolean;
        token?: string;
        user: AuthUser;
      }>("/auth/login", { email, password, role });

      if (res.user) {
        setUser(res.user);
        sessionStorage.setItem("apnasolar_auth_user", JSON.stringify(res.user));
        if (role) sessionStorage.setItem("apnasolar_auth_role", role);
      }
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Login failed";
      setError(msg);
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(async (data: {
    name: string;
    email: string;
    role: string;
    company?: string;
    password?: string;
  }) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.post<{
        success: boolean;
        token?: string;
        user: AuthUser;
      }>("/auth/register", data);

      if (res.user) {
        setUser(res.user);
        sessionStorage.setItem("apnasolar_auth_user", JSON.stringify(res.user));
        sessionStorage.setItem("apnasolar_auth_role", data.role);
      }
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Registration failed";
      setError(msg);
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    sessionStorage.removeItem("apnasolar_auth_user");
    sessionStorage.removeItem("apnasolar_auth_role");
    sessionStorage.clear();
  }, []);

  return {
    user,
    role: user?.role || null,
    isAuthenticated: !!user,
    isLoading,
    error,
    sendOtp,
    verifyOtp,
    login,
    register,
    logout,
  };
}