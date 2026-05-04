import { Activity, ActivityCategory, ActivityListFilters, DateFilterPreset } from "../types";

export const parseActivityDate = (value: string): Date | null => {
  const trimmed = value.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return null;
  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);
  const parsed = new Date(year, monthIndex, day);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== monthIndex ||
    parsed.getDate() !== day
  ) {
    return null;
  }
  return parsed;
};

const startOfLocalDay = (d: Date): Date => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};

const getWeekRange = (reference: Date): { start: Date; end: Date } => {
  const start = startOfLocalDay(reference);
  const dow = start.getDay();
  const offsetToMonday = dow === 0 ? -6 : 1 - dow;
  start.setDate(start.getDate() + offsetToMonday);
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return { start, end };
};

const matchesDatePreset = (
  activityDate: string,
  preset: DateFilterPreset,
  now: Date
): boolean => {
  if (preset === "all") return true;
  const parsed = parseActivityDate(activityDate);
  if (!parsed) return false;
  if (preset === "today") {
    const t = startOfLocalDay(now);
    return (
      parsed.getFullYear() === t.getFullYear() &&
      parsed.getMonth() === t.getMonth() &&
      parsed.getDate() === t.getDate()
    );
  }
  const { start, end } = getWeekRange(now);
  const time = parsed.getTime();
  return time >= start.getTime() && time <= end.getTime();
};

export const filterActivities = (
  items: Activity[],
  filters: ActivityListFilters,
  now: Date = new Date()
): Activity[] => {
  const q = filters.search.trim().toLowerCase();
  return items.filter((item) => {
    if (filters.category !== "all" && item.category !== filters.category) return false;
    if (filters.status === "pending" && item.completed) return false;
    if (filters.status === "completed" && !item.completed) return false;
    if (!matchesDatePreset(item.date, filters.datePreset, now)) return false;
    if (q) {
      const blob = `${item.title} ${item.location} ${item.note}`.toLowerCase();
      if (!blob.includes(q)) return false;
    }
    return true;
  });
};

export const ACTIVITY_CATEGORIES: ActivityCategory[] = [
  "Fitness",
  "Study",
  "Work",
  "Leisure",
  "Travel"
];
