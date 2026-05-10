import { useQuery } from "@tanstack/react-query";
import api from "../lib/axios";
import type {
  Course,
  Module,
  Lesson,
  Enrollment,
  Certificate,
  Notification,
  PaginatedResponse,
} from "../types";

export const queryKeys = {
  courses: {
    all: ["courses"] as const,
    list: (filters?: Record<string, unknown>) => ["courses", "list", filters] as const,
    detail: (slug: string) => ["courses", "detail", slug] as const,
    modules: (slug: string) => ["courses", slug, "modules"] as const,
  },
  lessons: {
    byModule: (moduleId: number) => ["lessons", "module", moduleId] as const,
  },
  enrollments: {
    all: ["enrollments"] as const,
    detail: (id: number) => ["enrollments", id] as const,
  },
  certificates: {
    all: ["certificates"] as const,
    detail: (code: string) => ["certificates", code] as const,
  },
  gamification: {
    dashboard: ["gamification", "dashboard"] as const,
  },
  notifications: {
    all: ["notifications"] as const,
    unreadCount: ["notifications", "unread-count"] as const,
  },
};

export function useCourses(filters?: Record<string, unknown>) {
  return useQuery({
    queryKey: queryKeys.courses.list(filters),
    queryFn: async () => {
      const { data } = await api.get<PaginatedResponse<Course>>("/courses/", {
        params: filters,
      });
      return data;
    },
    staleTime: 1000 * 60 * 5,
  });
}

export function useCourse(slug: string) {
  return useQuery({
    queryKey: queryKeys.courses.detail(slug),
    queryFn: async () => {
      const { data } = await api.get<Course>(`/courses/${slug}/`);
      return data;
    },
    enabled: !!slug,
    staleTime: 1000 * 60 * 5,
  });
}

export function useModules(slug: string) {
  return useQuery({
    queryKey: queryKeys.courses.modules(slug),
    queryFn: async () => {
      const { data } = await api.get<Module[]>(`/courses/${slug}/modules/`);
      return data;
    },
    enabled: !!slug,
    staleTime: 1000 * 60 * 2,
  });
}

export function useLessons(moduleId: number) {
  return useQuery({
    queryKey: queryKeys.lessons.byModule(moduleId),
    queryFn: async () => {
      const { data } = await api.get<Lesson[]>(`/modules/${moduleId}/lessons/`);
      return data;
    },
    enabled: !!moduleId,
    staleTime: 1000 * 60 * 2,
  });
}

export function useEnrollments() {
  return useQuery({
    queryKey: queryKeys.enrollments.all,
    queryFn: async () => {
      const { data } = await api.get<PaginatedResponse<Enrollment>>("/enrollments/");
      return data;
    },
    staleTime: 1000 * 60 * 2,
  });
}

export function useEnrollment(id: number) {
  return useQuery({
    queryKey: queryKeys.enrollments.detail(id),
    queryFn: async () => {
      const { data } = await api.get<Enrollment>(`/enrollments/${id}/`);
      return data;
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 2,
  });
}

export function useCertificates() {
  return useQuery({
    queryKey: queryKeys.certificates.all,
    queryFn: async () => {
      const { data } = await api.get<PaginatedResponse<Certificate>>("/certificates/");
      return data;
    },
    staleTime: 1000 * 60 * 2,
  });
}

export function useCertificate(code: string) {
  return useQuery({
    queryKey: queryKeys.certificates.detail(code),
    queryFn: async () => {
      const { data } = await api.get<Certificate>(`/certificates/${code}/`);
      return data;
    },
    enabled: !!code,
    staleTime: 1000 * 60 * 5,
  });
}

export interface GamificationDashboard {
  user_stats: {
    level: number;
    xp_points: number;
    streak_days: number;
    next_level_xp: number;
    progress_to_next_level: number;
  };
  achievements: import("../types").Achievement[];
  leaderboard: import("../types").LeaderboardEntry[];
  daily_goals: import("../types").DailyGoal[];
}

export function useGamification() {
  return useQuery({
    queryKey: queryKeys.gamification.dashboard,
    queryFn: async () => {
      const { data } = await api.get<GamificationDashboard>("/gamification/dashboard/");
      return data;
    },
    staleTime: 1000 * 60 * 1,
  });
}

export function useNotifications() {
  return useQuery({
    queryKey: queryKeys.notifications.all,
    queryFn: async () => {
      const { data } = await api.get<PaginatedResponse<Notification>>("/notifications/");
      return data;
    },
    staleTime: 1000 * 30,
  });
}

export function useUnreadCount() {
  return useQuery({
    queryKey: queryKeys.notifications.unreadCount,
    queryFn: async () => {
      const { data } = await api.get<{ count: number }>("/notifications/unread-count/");
      return data.count;
    },
    staleTime: 1000 * 30,
    refetchInterval: 1000 * 60,
  });
}
