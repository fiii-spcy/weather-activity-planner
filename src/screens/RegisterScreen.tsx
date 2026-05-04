import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { RootStackParamList } from "../types";
import { useAuth } from "../context/AuthContext";
import { CustomInput } from "../components/CustomInput";
import { PrimaryButton } from "../components/PrimaryButton";
import { colors, radii, shadows } from "../constants/theme";

type Props = NativeStackScreenProps<RootStackParamList, "Register">;

export const RegisterScreen = ({ navigation }: Props) => {
  const insets = useSafeAreaInsets();
  const { register } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isValidEmail = (value: string) => {
    const v = value.trim();
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  };

  const handleRegister = async () => {
    const trimmedEmail = email.trim();
    const trimmedPassword = password;
    const trimmedConfirm = confirmPassword;

    if (!trimmedEmail || !trimmedPassword || !trimmedConfirm) {
      setError("All fields are required.");
      Alert.alert("Missing info", "Please fill in email, password, and confirmation.");
      return;
    }

    if (!isValidEmail(trimmedEmail)) {
      setError("Invalid email format.");
      Alert.alert("Invalid email", "Please enter a valid email address.");
      return;
    }

    if (trimmedPassword.length < 6) {
      setError("Password must be at least 6 characters.");
      Alert.alert("Weak password", "Password must be at least 6 characters.");
      return;
    }

    if (trimmedPassword !== trimmedConfirm) {
      setError("Password and confirmation do not match.");
      Alert.alert("Password mismatch", "Password and confirmation do not match.");
      return;
    }

    try {
      setError("");
      setLoading(true);

      await register(trimmedEmail, trimmedPassword);

      Alert.alert("Success", "Account created! Please login.", [
        {
          text: "OK",
          onPress: () => {
            navigation.replace("Login");
          }
        }
      ]);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to create account. Please try again.";
      setError(message);
      Alert.alert("Register failed", message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={["#2563EB", "#4F46E5", "#06B6D4"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.scrollContent,
            { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 24 }
          ]}
        >
          <Text style={styles.brand}>Create account</Text>
          <Text style={styles.tagline}>Start planning with weather-aware activities</Text>

          <View style={[styles.card, shadows.card]}>
            <CustomInput
              label="Email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <CustomInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
            <CustomInput
              label="Confirm Password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
              error={error}
            />

            <PrimaryButton title="Register" onPress={handleRegister} loading={loading} />

            <Pressable onPress={() => navigation.navigate("Login")} style={styles.linkWrapper}>
              <Text style={styles.link}>Already have an account? Login</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.primary
  },
  flex: {
    flex: 1
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    justifyContent: "center"
  },
  brand: {
    fontSize: 28,
    fontWeight: "800",
    color: colors.white,
    letterSpacing: -0.3
  },
  tagline: {
    marginTop: 8,
    marginBottom: 20,
    fontSize: 15,
    lineHeight: 22,
    color: "rgba(255,255,255,0.88)",
    fontWeight: "500"
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: 22,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)"
  },
  linkWrapper: {
    marginTop: 16,
    alignItems: "center"
  },
  link: {
    color: colors.primary,
    fontWeight: "800"
  }
});
