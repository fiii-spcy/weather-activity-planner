import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { ActivityCategory } from "../types";
import { categoryColors, radii } from "../constants/theme";

type Props = {
  category: ActivityCategory;
};

export const CategoryBadge = ({ category }: Props) => {
  const palette = categoryColors[category];
  return (
    <View style={[styles.wrap, { backgroundColor: palette.bg, borderColor: palette.border }]}>
      <Text style={[styles.label, { color: palette.text }]}>{category}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.sm,
    borderWidth: 1
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.2
  }
});
