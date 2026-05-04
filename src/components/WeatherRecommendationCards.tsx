import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { WeatherRecCard } from "../utils/weatherSmartCards";
import { colors, radii, shadows } from "../constants/theme";

type Props = {
  cards: WeatherRecCard[];
};

const gradientFor = (
  variant: WeatherRecCard["variant"]
): readonly [string, string] => {
  switch (variant) {
    case "rain":
      return ["#4F46E5", "#1E3A8A"];
    case "clear":
      return [colors.primary, colors.accent];
    case "hot":
      return ["#EA580C", "#F59E0B"];
    default:
      return [colors.primary, colors.secondary];
  }
};

export const WeatherRecommendationCards = ({ cards }: Props) => {
  if (cards.length === 0) return null;

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Smart recommendations</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {cards.map((card) => (
          <LinearGradient
            key={card.id}
            colors={gradientFor(card.variant)}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.card, shadows.card]}
          >
            <Text style={styles.cardTitle}>{card.title}</Text>
            <Text style={styles.cardBody}>{card.body}</Text>
          </LinearGradient>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    marginBottom: 20
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 12,
    letterSpacing: 0.2
  },
  row: {
    paddingRight: 16,
    gap: 12
  },
  card: {
    width: 260,
    borderRadius: radii.xl,
    padding: 16,
    marginRight: 12
  },
  cardTitle: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 8
  },
  cardBody: {
    color: "rgba(255,255,255,0.92)",
    fontSize: 13,
    lineHeight: 19,
    fontWeight: "500"
  }
});
