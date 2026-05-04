import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where
} from "firebase/firestore";
import { db } from "../config/firebase";
import { Activity, ActivityCategory, ActivityPayload, ActivityPriority } from "../types";
import { ACTIVITY_CATEGORIES } from "../utils/activityFilters";

const activitiesRef = collection(db, "activities");

const isActivityCategory = (value: string): value is ActivityCategory =>
  (ACTIVITY_CATEGORIES as readonly string[]).includes(value);

const parseCategory = (value: unknown): ActivityCategory => {
  if (typeof value === "string" && isActivityCategory(value)) return value;
  return "Leisure";
};

const isActivityPriority = (value: string): value is ActivityPriority =>
  value === "high" || value === "medium" || value === "low";

const parsePriority = (value: unknown): ActivityPriority => {
  if (typeof value === "string" && isActivityPriority(value)) return value;
  return "medium";
};

const parseBoolean = (value: unknown, fallback: boolean): boolean => {
  if (typeof value === "boolean") return value;
  if (value === "true") return true;
  if (value === "false") return false;
  return fallback;
};

const toActivity = (id: string, raw: unknown): Activity => {
  const data = (raw ?? {}) as Partial<Activity>;
  return {
    id,
    userId: typeof data.userId === "string" ? data.userId : "",
    title: typeof data.title === "string" ? data.title : "",
    date: typeof data.date === "string" ? data.date : "",
    location: typeof data.location === "string" ? data.location : "",
    note: typeof data.note === "string" ? data.note : "",
    category: parseCategory(data.category),
    priority: parsePriority(data.priority),
    completed: parseBoolean(data.completed, false),
    isOutdoor: parseBoolean(data.isOutdoor, false),
    createdAt: data.createdAt
  };
};

export const activityService = {
  async listByUser(userId: string): Promise<Activity[]> {
    try {
      const safeUserId = userId?.trim?.() ?? "";
      if (!safeUserId) return [];

      const q = query(activitiesRef, where("userId", "==", safeUserId));
      const snapshot = await getDocs(q);

      return snapshot.docs
        .map((item) => toActivity(item.id, item.data()))
        .sort((a, b) => (a.date || "").localeCompare(b.date || ""));
    } catch (_err) {
      throw new Error("Failed to load activities.");
    }
  },

  async getById(activityId: string): Promise<Activity | null> {
    try {
      const safeId = activityId?.trim?.() ?? "";
      if (!safeId) return null;

      const snapshot = await getDoc(doc(db, "activities", safeId));
      if (!snapshot.exists()) return null;

      return toActivity(snapshot.id, snapshot.data());
    } catch (_err) {
      throw new Error("Failed to load activity.");
    }
  },

  async create(payload: ActivityPayload): Promise<void> {
    try {
      await addDoc(activitiesRef, {
        ...payload,
        createdAt: serverTimestamp()
      });
    } catch (_err) {
      throw new Error("Failed to create activity.");
    }
  },

  async update(activityId: string, payload: Partial<ActivityPayload>): Promise<void> {
    try {
      const safeId = activityId?.trim?.() ?? "";
      if (!safeId) throw new Error("Missing activity id.");
      await updateDoc(doc(db, "activities", safeId), payload);
    } catch (_err) {
      throw new Error("Failed to update activity.");
    }
  },

  async remove(activityId: string): Promise<void> {
    try {
      const safeId = activityId?.trim?.() ?? "";
      if (!safeId) return;
      await deleteDoc(doc(db, "activities", safeId));
    } catch (_err) {
      throw new Error("Failed to delete activity.");
    }
  }
};
