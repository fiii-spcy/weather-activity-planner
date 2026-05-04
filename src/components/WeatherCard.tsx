import React from "react";
import { ActivityIndicator, Image, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { WeatherInfo } from "../types";
import { colors, radii, shadows } from "../constants/theme";

type Props = {
  weather: WeatherInfo | null | undefined;
  loading?: boolean;
  cityFallback?: string;
};

const normalizeBooleanish = (value: unknown): boolean | undefined => {
  if (typeof value === "boolean") return value;
  if (value === "true") return true;
  if (value === "false") return false;
  return undefined;
};

export const WeatherCard = ({ weather, loading = false, cityFallback }: Props) => {
  const normalizedLoading = normalizeBooleanish(loading) ?? false;

  if (normalizedLoading && !weather) {
    return (
      <LinearGradient
        colors={["#2563EB", "#4F46E5"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.gradient, shadows.card]}
      >
        <View style={styles.inner}>
          <Text style={styles.cityMuted}>{cityFallback ?? "Weather"}</Text>
          <View style={styles.loadingRow}>
            <ActivityIndicator size="small" color={colors.white} />
            <Text style={styles.loadingText}>Loading weather…</Text>
          </View>
        </View>
      </LinearGradient>
    );
  }

  if (!weather) {
    return (
      <View style={[styles.fallbackOuter, shadows.card]}>
        <Text style={styles.fallbackCity}>{cityFallback ?? "Weather"}</Text>
        <Text style={styles.fallbackTitle}>Weather unavailable</Text>
        <Text style={styles.fallbackText}>
          Pull to refresh or check your connection. We will retry automatically on focus.
        </Text>
      </View>
    );
  }

  const city = weather.city || cityFallback || "Unknown";
  const temperature =
    typeof weather.temperature === "number" && Number.isFinite(weather.temperature)
      ? `${Math.round(weather.temperature)}°C`
      : "—";
  const condition = weather.condition || "Unknown";
  const iconCode = weather.icon || "01d";

  return (
    <LinearGradient
      colors={["#2563EB", "#4F46E5"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.gradient, shadows.card]}
    >
      <View style={styles.inner}>
        <View style={styles.topRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.cityMuted}>{city}</Text>
            <Text style={styles.temp}>{temperature}</Text>
            <Text style={styles.condition}>{condition}</Text>
          </View>
          {!!iconCode && (
            <Image
              source={{ uri: `https://openweathermap.org/img/wn/${iconCode}@2x.png` }}
              style={styles.icon}
            />
          )}
        </View>
        {weather.isRain === true && (
          <View style={styles.warningBox}>
            <Text style={styles.warningText}>
              Rain in the forecast — pack cover or line up indoor alternatives.
            </Text>
          </View>
        )}
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradient: {
    borderRadius: radii.xl,
    padding: 20,
    marginBottom: 20
  },
  inner: {
    gap: 4
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  cityMuted: {
    fontSize: 13,
    fontWeight: "600",
    color: "rgba(255,255,255,0.82)"
  },
  temp: {
    marginTop: 6,
    fontSize: 40,
    fontWeight: "800",
    color: colors.white,
    letterSpacing: -1
  },
  condition: {
    marginTop: 4,
    fontSize: 15,
    fontWeight: "600",
    color: "rgba(255,255,255,0.9)"
  },
  icon: {
    width: 88,
    height: 88
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10
  },
  loadingText: {
    marginLeft: 10,
    color: "rgba(255,255,255,0.9)",
    fontWeight: "600"
  },
  fallbackOuter: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.border
  },
  fallbackCity: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.textSecondary
  },
  fallbackTitle: {
    marginTop: 8,
    fontSize: 20,
    fontWeight: "800",
    color: colors.text
  },
  fallbackText: {
    marginTop: 6,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary
  },
  warningBox: {
    marginTop: 14,
    borderRadius: radii.md,
    padding: 12,
    backgroundColor: "rgba(255,255,255,0.18)"
  },
  warningText: {
    color: colors.white,
    fontWeight: "700",
    fontSize: 13,
    lineHeight: 18
  }
});
