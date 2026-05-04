import "react-native-gesture-handler";
import "react-native-get-random-values";
import React from "react";
import {
  NavigationContainer,
  NavigationContainerRefWithCurrent,
  useNavigationContainerRef
} from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider } from "./src/context/AuthContext";
import { RootNavigator } from "./src/navigation/RootNavigator";
import { useAuth } from "./src/context/AuthContext";
import type { RootStackParamList } from "./src/types";

const AuthNavigationSync = ({
  navigationRef
}: {
  navigationRef: NavigationContainerRefWithCurrent<RootStackParamList>;
}) => {
  const { user, authLoading } = useAuth();

  React.useEffect(() => {
    if (authLoading) return;
    if (!navigationRef.isReady()) return;

    let timeout: ReturnType<typeof setTimeout> | undefined;

    const currentRouteName = navigationRef.getCurrentRoute()?.name;
    const userSnapshot = user;

    if (user) {
      // Debounce sign-in navigation to avoid transient auth states (e.g. during register),
      // and avoid interrupting in-progress non-auth flows.
      timeout = setTimeout(() => {
        const stillUser = !!userSnapshot;
        const route = navigationRef.getCurrentRoute()?.name;
        if (!stillUser) return;
        if (route === "Home" || route === "ActivityForm") return;
        navigationRef.reset({ index: 0, routes: [{ name: "Home" }] });
      }, 600);
    } else {
      // On sign-out, ensure we're on the auth flow (Login/Register).
      if (currentRouteName !== "Login" && currentRouteName !== "Register") {
        navigationRef.reset({ index: 0, routes: [{ name: "Login" }] });
      }
    }

    return () => {
      if (timeout) clearTimeout(timeout);
    };
  }, [authLoading, navigationRef, user]);

  return null;
};

export default function App() {
  const navigationRef = useNavigationContainerRef<RootStackParamList>();
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AuthProvider>
          <NavigationContainer ref={navigationRef}>
            <StatusBar style="dark" />
            <AuthNavigationSync navigationRef={navigationRef} />
            <RootNavigator />
          </NavigationContainer>
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
