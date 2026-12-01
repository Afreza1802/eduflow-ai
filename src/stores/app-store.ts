import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { DEFAULT_ACCENT_COLOR } from "@/lib/constants";
import type {
  AppState,
  Course,
  NavigationSection,
  Schedule,
  ThemeMode,
  ThemePresetId,
  User,
  UserProfile,
} from "@/lib/types";

const INITIAL_USER_STATE = {
  user: null as User | null,
  profile: null as UserProfile | null,
  loading: true,
};

const INITIAL_THEME_STATE = {
  mode: "system" as ThemeMode,
  accentColor: DEFAULT_ACCENT_COLOR,
  themePreset: "modern-university" as ThemePresetId,
};

const INITIAL_NAVIGATION_STATE = {
  sidebarCollapsed: false,
  activeSection: "dashboard" as NavigationSection,
  mobileMenuOpen: false,
};

const INITIAL_SCHEDULE_STATE = {
  courses: [] as Course[],
  activeSchedule: null as Schedule | null,
};

const INITIAL_NOTIFICATION_STATE = {
  unreadCount: 0,
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      ...INITIAL_USER_STATE,
      ...INITIAL_THEME_STATE,
      ...INITIAL_NAVIGATION_STATE,
      ...INITIAL_SCHEDULE_STATE,
      ...INITIAL_NOTIFICATION_STATE,

      // ======================================================================
      // User Actions
      // ======================================================================
      setUser: (user) => set({ user }),

      setProfile: (profile) =>
        set((state) => ({
          profile,
          themePreset: profile?.preferredTheme ?? state.themePreset,
        })),

      setLoading: (loading) => set({ loading }),

      clearAuth: () =>
        set({
          user: null,
          profile: null,
          loading: false,
          courses: [],
          activeSchedule: null,
          unreadCount: 0,
        }),

      // ======================================================================
      // Theme Actions
      // ======================================================================
      setMode: (mode) => set({ mode }),

      setAccentColor: (accentColor) => set({ accentColor }),

      setThemePreset: (themePreset) => set({ themePreset }),

      // ======================================================================
      // Navigation Actions
      // ======================================================================
      setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),

      toggleSidebar: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

      setActiveSection: (activeSection) =>
        set({ activeSection, mobileMenuOpen: false }),

      setMobileMenuOpen: (mobileMenuOpen) => set({ mobileMenuOpen }),

      toggleMobileMenu: () =>
        set((state) => ({ mobileMenuOpen: !state.mobileMenuOpen })),

      // ======================================================================
      // Schedule Actions
      // ======================================================================
      setCourses: (courses) => set({ courses }),

      addCourse: (course) =>
        set((state) => {
          const exists = state.courses.some((item) => item.id === course.id);
          if (exists) {
            return {
              courses: state.courses.map((item) =>
                item.id === course.id ? course : item
              ),
            };
          }
          return { courses: [...state.courses, course] };
        }),

      updateCourse: (courseId, updates) =>
        set((state) => ({
          courses: state.courses.map((course) =>
            course.id === courseId
              ? {
                  ...course,
                  ...updates,
                  updatedAt: new Date().toISOString(),
                }
              : course
          ),
        })),

      removeCourse: (courseId) =>
        set((state) => ({
          courses: state.courses.filter((course) => course.id !== courseId),
        })),

      setActiveSchedule: (activeSchedule) =>
        set((state) => ({
          activeSchedule,
          courses: activeSchedule?.courses ?? state.courses,
        })),

      // ======================================================================
      // Notification Actions
      // ======================================================================
      setUnreadCount: (count) =>
        set({ unreadCount: Math.max(0, Math.floor(count)) }),

      incrementUnreadCount: (by = 1) =>
        set((state) => ({
          unreadCount: Math.max(0, state.unreadCount + Math.max(0, by)),
        })),

      decrementUnreadCount: (by = 1) =>
        set((state) => ({
          unreadCount: Math.max(0, state.unreadCount - Math.max(0, by)),
        })),

      resetUnreadCount: () => set({ unreadCount: 0 }),

      // ======================================================================
      // Full Reset
      // ======================================================================
      resetAppState: () =>
        set({
          ...INITIAL_USER_STATE,
          loading: false,
          ...INITIAL_THEME_STATE,
          ...INITIAL_NAVIGATION_STATE,
          ...INITIAL_SCHEDULE_STATE,
          ...INITIAL_NOTIFICATION_STATE,
        }),
    }),
    {
      name: "eduflow-ai-app-store",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        mode: state.mode,
        accentColor: state.accentColor,
        themePreset: state.themePreset,
        sidebarCollapsed: state.sidebarCollapsed,
      }),
    }
  )
);
