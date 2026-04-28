import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { WeatherInfo } from "../types";
import { colors } from "../constants/theme";

export const WeatherCard = ({ weather }: { weather: WeatherInfo | null }) => {
  if (!weather) return null;

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View>
          <Text style={styles.city}>{weather.city}</Text>
          <Text style={styles.temp}>{Math.round(weather.temperature)}°C</Text>
          <Text style={styles.condition}>{weather.condition}</Text>
        </View>
        <Image
          source={{ uri: `https://openweathermap.org/img/wn/${weather.icon}@2x.png` }}
          style={styles.icon}
        />
      </View>
      {weather.isRain && (
        <View style={styles.warningBox}>
          <Text style={styles.warningText}>
            Rain expected. Bring an umbrella and plan indoor alternatives.
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  city: {
    fontSize: 14,
    color: colors.textSecondary
  },
  temp: {
    marginTop: 4,
    fontSize: 30,
    fontWeight: "800",
    color: colors.text
  },
  condition: {
    marginTop: 2,
    color: colors.textSecondary
  },
  icon: {
    width: 72,
    height: 72
  },
  warningBox: {
    marginTop: 12,
    borderRadius: 12,
    padding: 10,
    backgroundColor: "#fef3c7"
  },
  warningText: {
    color: "#92400e",
    fontWeight: "600"
  }
});
