import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut
} from "firebase/auth";
import { auth } from "../config/firebase";

export const authService = {
  register: async (email: string, password: string) => {
    await createUserWithEmailAndPassword(auth, email.trim(), password);
  },
  login: async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  },
  logout: async () => {
    await signOut(auth);
  }
};
