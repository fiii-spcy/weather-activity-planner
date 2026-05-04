import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { RootStackParamList } from "../types";
import { useAuth } from "../context/AuthContext";
import { CustomInput } from "../components/CustomInput";
import { PrimaryButton } from "../components/PrimaryButton";
import { colors, shadows } from "../constants/theme";

type Props = NativeStackScreenProps<RootStackParamList, "Login">;

const CARD_RADIUS = 24;

export const LoginScreen = ({ navigation }: Props) => {
  const insets = useSafeAreaInsets();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const entranceOpacity = useRef(new Animated.Value(0)).current;
  const entranceTranslate = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(entranceOpacity, {
        toValue: 1,
        duration: 480,
        useNativeDriver: true
      }),
      Animated.timing(entranceTranslate, {
        toValue: 0,
        duration: 480,
        useNativeDriver: true
      })
    ]).start();
  }, [entranceOpacity, entranceTranslate]);

  const handleLogin = async () => {
    if (!email || !password) {
      setError("Email and password are required.");
      return;
    }

    try {
      setError("");
      setLoading(true);
      await login(email, password);
    } catch (_err) {
      Alert.alert("Login failed", "Please check your credentials and try again.");
    } finally {
      setLoading(false);
    }
  };

  const keyboardVerticalOffset = Platform.OS === "ios" ? 0 : Math.max(insets.top, 12);

  return (
    <View style={styles.root}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={keyboardVerticalOffset}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <ScrollView
            bounces={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[
              styles.scrollContent,
              {
                paddingTop: insets.top + 20,
                paddingBottom: Math.max(insets.bottom, 20) + 16,
                paddingHorizontal: 22
              }
            ]}
            showsVerticalScrollIndicator={false}
          >
            <Animated.View
              style={{
                opacity: entranceOpacity,
                transform: [{ translateY: entranceTranslate }]
              }}
            >
              <View style={styles.branding}>
                <LinearGradient
                  colors={[colors.primary, colors.secondary]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={[styles.logoRing, shadows.soft]}
                >
                  <View style={styles.logoInner}>
                    <MaterialCommunityIcons name="weather-partly-cloudy" size={40} color={colors.white} />
                  </View>
                </LinearGradient>

                <Text style={styles.appName}>Weather Activity Planner</Text>
                <Text style={styles.tagline}>
                  Smart planning powered by live weather intelligence
                </Text>
              </View>

              <View style={[styles.card, shadows.card]}>
                <Text style={styles.cardTitle}>Welcome back</Text>
                <Text style={styles.cardSubtitle}>Sign in to sync your activities</Text>

                <CustomInput
                  label="Email"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  textContentType="username"
                  autoComplete="email"
                />
                <CustomInput
                  label="Password"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  textContentType="password"
                  autoComplete="password"
                  error={error}
                />

                <View style={styles.buttonBlock}>
                  <PrimaryButton title="Login" onPress={handleLogin} loading={loading} disabled={loading} />
                </View>

                <View style={styles.registerRow}>
                  <Text style={styles.registerNeutral}>Don't have an account? </Text>
                  <Pressable
                    onPress={() => navigation.navigate("Register")}
                    hitSlop={{ top: 12, bottom: 12, left: 8, right: 8 }}
                  >
                    <Text style={styles.registerAction}>Register</Text>
                  </Pressable>
                </View>
              </View>
            </Animated.View>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background
  },
  flex: {
    flex: 1
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center"
  },
  branding: {
    alignItems: "center",
    marginBottom: 28
  },
  logoRing: {
    width: 92,
    height: 92,
    borderRadius: 46,
    padding: 3,
    marginBottom: 18
  },
  logoInner: {
    flex: 1,
    borderRadius: 43,
    backgroundColor: "rgba(15, 23, 42, 0.12)",
    alignItems: "center",
    justifyContent: "center"
  },
  appName: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.text,
    textAlign: "center",
    letterSpacing: -0.3,
    lineHeight: 28,
    maxWidth: 320
  },
  tagline: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: "500",
    color: colors.textSecondary,
    textAlign: "center",
    paddingHorizontal: 8,
    maxWidth: 300
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: CARD_RADIUS,
    paddingHorizontal: 22,
    paddingTop: 26,
    paddingBottom: 22,
    borderWidth: 1,
    borderColor: colors.border
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.text,
    letterSpacing: -0.2
  },
  cardSubtitle: {
    marginTop: 6,
    marginBottom: 22,
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "500"
  },
  buttonBlock: {
    marginTop: 4,
    marginBottom: 20
  },
  registerRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    alignItems: "center"
  },
  registerNeutral: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: "500"
  },
  registerAction: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: "800"
  }
});
