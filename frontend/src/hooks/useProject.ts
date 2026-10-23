"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";

export interface Project {
  id: string;
  name: string;
  customer?: string;
  client?: string;
  phone?: string;
  address?: string;
  systemSize?: string;
  size?: string;
  capacity?: string;
  status: string;
  progress: number;
  assignedTo?: string;
  assignedTech?: string;
  leadSource?: string;
  type?: string;
  daysLeft?: number;
  cost?: number;
  updatedAt?: string;
}

export function useProject(initialProjectId?: string) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProjects = useCallback(async (isPortal = false) => {
    setIsLoading(true);
    setError(null);
    try {
      const endpoint = isPortal ? "/portal/projects" : "/business/projects";
      const data = await api.get<Project[]>(endpoint);
      setProjects(data);
      return data;
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : "Failed to fetch projects";
      console.warn("Backend fetch failed, falling back to local projects:", errorMsg);
      // Fallback to sessionStorage sync for offline resilience
      const saved = sessionStorage.getItem("apnasolar_projects");
      if (saved) {
        const parsed: Project[] = JSON.parse(saved);
        setProjects(parsed);
        return parsed;
      }
      setError(errorMsg);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getProject = useCallback(async (id: string, isPortal = false) => {
    setIsLoading(true);
    setError(null);
    try {
      const endpoint = isPortal ? `/portal/projects/${id}` : `/business/projects/${id}`;
      const data = await api.get<Project>(endpoint);
      setActiveProject(data);
      return data;
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : "Failed to load project details";
      console.warn(`Backend fetch for project ${id} failed, checking local:`, errorMsg);
      const saved = sessionStorage.getItem("apnasolar_projects");
      if (saved) {
        const all: Project[] = JSON.parse(saved);
        const match = all.find(p => p.id === id) || null;
        setActiveProject(match);
        return match;
      }
      setError(errorMsg);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateProjectStatus = useCallback(async (id: string, newStatus: string, metadata?: Record<string, unknown>) => {
    setIsLoading(true);
    setError(null);
    try {
      const updated = await api.patch<Project>(`/business/projects/${id}/status`, {
        status: newStatus,
        metadata
      }).catch(async () => {
        // Fallback local update if offline
        const saved = sessionStorage.getItem("apnasolar_projects");
        const list: Project[] = saved ? JSON.parse(saved) : [];
        const index = list.findIndex(p => p.id === id);
        if (index !== -1) {
          list[index].status = newStatus;
          sessionStorage.setItem("apnasolar_projects", JSON.stringify(list));
          return list[index];
        }
        throw new Error("Project not found locally");
      });

      setActiveProject(updated);
      setProjects(prev => prev.map(p => p.id === id ? { ...p, status: newStatus } : p));
      return updated;
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : "Failed to update project status";
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const assignFieldTech = useCallback(async (projectId: string, techId: string, techName?: string) => {
    setIsLoading(true);
    try {
      await api.post(`/business/assignments`, { projectId, techId, techName }).catch(() => {
        // Local state fallback
        const saved = sessionStorage.getItem("apnasolar_projects");
        if (saved) {
          const list: Project[] = JSON.parse(saved);
          const updated = list.map(p => p.id === projectId ? { ...p, assignedTo: techName || techId } : p);
          sessionStorage.setItem("apnasolar_projects", JSON.stringify(updated));
        }
      });

      setProjects(prev => prev.map(p => p.id === projectId ? { ...p, assignedTo: techName || techId } : p));
      return true;
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : "Failed to assign field technician";
      setError(errorMsg);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialProjectId) {
      Promise.resolve().then(() => {
        getProject(initialProjectId);
      });
    }
  }, [initialProjectId, getProject]);

  return {
    projects,
    activeProject,
    isLoading,
    error,
    fetchProjects,
    getProject,
    updateProjectStatus,
    assignFieldTech,
  };
}