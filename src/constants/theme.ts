import type { ActivityCategory, ActivityPriority } from "../types";

export const colors = {
  primary: "#2563EB",
  primaryDark: "#1D4ED8",
  secondary: "#4F46E5",
  accent: "#06B6D4",
  background: "#F8FAFC",
  surface: "#FFFFFF",
  surfaceMuted: "#F1F5F9",
  text: "#0F172A",
  textSecondary: "#64748B",
  textMuted: "#94A3B8",
  success: "#16A34A",
  successSoft: "#DCFCE7",
  warning: "#F59E0B",
  warningSoft: "#FEF3C7",
  danger: "#DC2626",
  dangerSoft: "#FEE2E2",
  border: "#E2E8F0",
  overlay: "rgba(15, 23, 42, 0.06)",
  white: "#FFFFFF"
};

export const categoryColors: Record<
  ActivityCategory,
  { bg: string; text: string; border: string }
> = {
  Fitness: { bg: "#ECFDF5", text: "#047857", border: "#A7F3D0" },
  Study: { bg: "#F5F3FF", text: "#6D28D9", border: "#DDD6FE" },
  Work: { bg: "#EFF6FF", text: "#1D4ED8", border: "#BFDBFE" },
  Leisure: { bg: "#FFF7ED", text: "#C2410C", border: "#FED7AA" },
  Travel: { bg: "#ECFEFF", text: "#0E7490", border: "#A5F3FC" }
};

export const priorityColors: Record<
  ActivityPriority,
  { bg: string; text: string; border: string }
> = {
  high: { bg: "#FEF2F2", text: "#B91C1C", border: "#FECACA" },
  medium: { bg: "#FFFBEB", text: "#B45309", border: "#FDE68A" },
  low: { bg: "#F8FAFC", text: "#475569", border: "#E2E8F0" }
};

export const shadows = {
  card: {
    shadowColor: "#0F172A",
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6
  },
  soft: {
    shadowColor: "#0F172A",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4
  },
  button: {
    shadowColor: "#2563EB",
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4
  }
};

export const radii = {
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24
};
