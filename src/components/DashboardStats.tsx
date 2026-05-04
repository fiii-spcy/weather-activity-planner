import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors, radii, shadows } from "../constants/theme";

type Props = {
  total: number;
  completed: number;
  pending: number;
  outdoor: number;
};

type StatProps = { label: string; value: number; tone: "primary" | "success" | "warning" | "accent" };

const toneColor: Record<StatProps["tone"], string> = {
  primary: colors.primary,
  success: colors.success,
  warning: colors.warning,
  accent: colors.accent
};

const StatMini = ({ label, value, tone }: StatProps) => (
  <View style={[styles.statCard, shadows.soft]}>
    <Text style={[styles.value, { color: toneColor[tone] }]}>{value}</Text>
    <Text style={styles.label}>{label}</Text>
  </View>
);

export const DashboardStats = ({ total, completed, pending, outdoor }: Props) => {
  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>At a glance</Text>
      <View style={styles.grid}>
        <View style={styles.row}>
          <View style={styles.half}>
            <StatMini label="Total activities" value={total} tone="primary" />
          </View>
          <View style={styles.half}>
            <StatMini label="Completed" value={completed} tone="success" />
          </View>
        </View>
        <View style={styles.row}>
          <View style={styles.half}>
            <StatMini label="Pending" value={pending} tone="warning" />
          </View>
          <View style={styles.half}>
            <StatMini label="Outdoor plans" value={outdoor} tone="accent" />
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 20
  },
  title: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 12,
    letterSpacing: 0.2
  },
  grid: {
    gap: 12
  },
  row: {
    flexDirection: "row",
    gap: 12
  },
  half: {
    flex: 1
  },
  statCard: {
    alignSelf: "stretch",
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.border
  },
  value: {
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.5
  },
  label: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: "600",
    color: colors.textSecondary
  }
});
