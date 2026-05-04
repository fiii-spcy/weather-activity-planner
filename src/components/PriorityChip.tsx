import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { ActivityPriority } from "../types";
import { priorityColors, radii } from "../constants/theme";

type Props = {
  priority: ActivityPriority;
};

const labelFor: Record<ActivityPriority, string> = {
  high: "High",
  medium: "Medium",
  low: "Low"
};

export const PriorityChip = ({ priority }: Props) => {
  const palette = priorityColors[priority];
  return (
    <View style={[styles.chip, { backgroundColor: palette.bg, borderColor: palette.border }]}>
      <Text style={[styles.text, { color: palette.text }]}>{labelFor[priority]}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.md,
    borderWidth: 1
  },
  text: {
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.6
  }
});
