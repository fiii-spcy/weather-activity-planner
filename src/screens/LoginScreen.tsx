import React, { useState } from "react";
import { StyleSheet, Text, View, Alert, Pressable } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../types";
import { useAuth } from "../context/AuthContext";
import { CustomInput } from "../components/CustomInput";
import { PrimaryButton } from "../components/PrimaryButton";
import { colors } from "../constants/theme";

type Props = NativeStackScreenProps<RootStackParamList, "Login">;

export const LoginScreen = ({ navigation }: Props) => {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    if (!email || !password) {
      setError("Email and password are required.");
      return;
    }

    try {
      setError("");
      setLoading(true);
      await login(email, password);
    } catch (err) {
      Alert.alert("Login failed", "Please check your credentials and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Weather Activity Planner</Text>
      <Text style={styles.subtitle}>Login to continue</Text>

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
        error={error}
      />

      <PrimaryButton title="Login" onPress={handleLogin} loading={loading} />

      <Pressable onPress={() => navigation.navigate("Register")} style={styles.linkWrapper}>
        <Text style={styles.link}>No account? Register</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 20,
    justifyContent: "center"
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: colors.text
  },
  subtitle: {
    marginTop: 8,
    marginBottom: 24,
    color: colors.textSecondary
  },
  linkWrapper: {
    marginTop: 16,
    alignItems: "center"
  },
  link: {
    color: colors.primary,
    fontWeight: "700"
  }
});
