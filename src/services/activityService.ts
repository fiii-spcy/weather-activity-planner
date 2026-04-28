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
import { Activity, ActivityPayload } from "../types";

const activitiesRef = collection(db, "activities");

export const activityService = {
  async listByUser(userId: string): Promise<Activity[]> {
    const q = query(activitiesRef, where("userId", "==", userId));
    const snapshot = await getDocs(q);

    return snapshot.docs
      .map((item) => ({
        id: item.id,
        ...(item.data() as Omit<Activity, "id">)
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  },

  async getById(activityId: string): Promise<Activity | null> {
    const snapshot = await getDoc(doc(db, "activities", activityId));
    if (!snapshot.exists()) return null;

    return { id: snapshot.id, ...(snapshot.data() as Omit<Activity, "id">) };
  },

  async create(payload: ActivityPayload): Promise<void> {
    await addDoc(activitiesRef, {
      ...payload,
      createdAt: serverTimestamp()
    });
  },

  async update(activityId: string, payload: Partial<ActivityPayload>): Promise<void> {
    await updateDoc(doc(db, "activities", activityId), payload);
  },

  async remove(activityId: string): Promise<void> {
    await deleteDoc(doc(db, "activities", activityId));
  }
};
