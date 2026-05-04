import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth } from "../config/firebase";
import { db } from "../config/firebase";

const getAuthErrorMessage = (error: unknown) => {
  const code = (error as { code?: string })?.code ?? "";

  switch (code) {
    case "auth/email-already-in-use":
      return "Email already registered.";
    case "auth/invalid-email":
      return "Invalid email format.";
    case "auth/weak-password":
      return "Password must be at least 6 characters.";
    case "auth/network-request-failed":
      return "Network error. Please check your connection and try again.";
    default:
      return "Something went wrong. Please try again.";
  }
};

export const authService = {
  register: async (email: string, password: string) => {
    try {
      const safeEmail = email?.trim?.() ?? "";
      const cred = await createUserWithEmailAndPassword(
        auth,
        safeEmail,
        password,
      );

      const uid = cred?.user?.uid;
      const storedEmail = cred?.user?.email ?? safeEmail;
      if (uid) {
        // Best practice: keep a simple user profile doc for later use.
        await setDoc(
          doc(db, "users", uid),
          { uid, email: storedEmail, createdAt: serverTimestamp() },
          { merge: true },
        );
      }
      // Firebase automatically signs in after account creation.
      // We sign out immediately so users must manually log in.
      await signOut(auth);
    } catch (_err) {
      // Ensure we don't accidentally keep a session on partial failures.
      let cleanupErr: unknown;
      try {
        await signOut(auth);
      } catch (e) {
        cleanupErr = e;
      }

      const baseMessage = getAuthErrorMessage(_err);
      if (cleanupErr) {
        const cleanupMessage =
          cleanupErr instanceof Error ? cleanupErr.message : "unknown";
        throw new Error(
          `${baseMessage} (Sign-out failed: ${cleanupMessage})`,
        );
      }

      throw new Error(baseMessage);
    }
  },
  login: async (email: string, password: string) => {
    try {
      const safeEmail = email?.trim?.() ?? "";
      await signInWithEmailAndPassword(auth, safeEmail, password);
    } catch (_err) {
      throw new Error(
        "Login failed. Please check your credentials and try again.",
      );
    }
  },
  logout: async () => {
    try {
      await signOut(auth);
    } catch (_err) {
      throw new Error("Logout failed. Please try again.");
    }
  },
};
