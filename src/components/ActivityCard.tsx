import React from "react";
import { Pressable, StyleSheet, Switch, Text, View } from "react-native";
import { Activity } from "../types";
import { colors, radii, shadows } from "../constants/theme";
import { CategoryBadge } from "./CategoryBadge";
import { PriorityChip } from "./PriorityChip";

type Props = {
  item: Activity;
  onEdit: () => void;
  onDelete: () => void;
  onToggleComplete: (next: boolean) => void;
  toggling?: boolean;
};

export const ActivityCard = ({
  item,
  onEdit,
  onDelete,
  onToggleComplete,
  toggling = false
}: Props) => {
  return (
    <View style={[styles.card, shadows.soft]}>
      <View style={styles.top}>
        <View style={styles.badgeRow}>
          <CategoryBadge category={item.category} />
          <PriorityChip priority={item.priority} />
        </View>
        <View
          style={[styles.statusPill, item.completed ? styles.statusDone : styles.statusPending]}
        >
          <Text style={[styles.statusText, item.completed ? styles.statusTextDone : undefined]}>
            {item.completed ? "Completed" : "Pending"}
          </Text>
        </View>
      </View>

      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.meta}>
        {item.date} · {item.location}
      </Text>
      {item.isOutdoor ? (
        <View style={styles.outdoorTag}>
          <Text style={styles.outdoorText}>Outdoor</Text>
        </View>
      ) : null}
      {!!item.note && <Text style={styles.note}>{item.note}</Text>}

      <View style={styles.completeRow}>
        <Text style={styles.completeLabel}>Mark complete</Text>
        <Switch
          value={item.completed}
          onValueChange={onToggleComplete}
          disabled={toggling}
          trackColor={{ false: colors.border, true: "#93C5FD" }}
          thumbColor={item.completed ? colors.primary : colors.surface}
        />
      </View>

      <View style={styles.actions}>
        <Pressable onPress={onEdit} style={styles.actionBtn}>
          <Text style={styles.edit}>Edit</Text>
        </Pressable>
        <Pressable onPress={onDelete} style={styles.actionBtn}>
          <Text style={styles.delete}>Delete</Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: 16,
    marginBottom: 14,
    marginHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.border
  },
  top: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
    gap: 8
  },
  badgeRow: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    alignItems: "center"
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999
  },
  statusPending: {
    backgroundColor: colors.warningSoft
  },
  statusDone: {
    backgroundColor: colors.successSoft
  },
  statusText: {
    fontSize: 11,
    fontWeight: "800",
    color: colors.warning,
    textTransform: "uppercase",
    letterSpacing: 0.5
  },
  statusTextDone: {
    color: colors.success
  },
  title: {
    fontSize: 17,
    fontWeight: "800",
    color: colors.text,
    letterSpacing: 0.1
  },
  meta: {
    marginTop: 6,
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: "500"
  },
  outdoorTag: {
    marginTop: 8,
    alignSelf: "flex-start",
    backgroundColor: "#E0F2FE",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: "#7DD3FC"
  },
  outdoorText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#0369A1",
    letterSpacing: 0.4,
    textTransform: "uppercase"
  },
  note: {
    marginTop: 10,
    color: colors.text,
    lineHeight: 20
  },
  completeRow: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  completeLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.textSecondary
  },
  actions: {
    marginTop: 12,
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 16
  },
  actionBtn: {
    paddingVertical: 4,
    paddingHorizontal: 4
  },
  edit: {
    color: colors.primary,
    fontWeight: "800"
  },
  delete: {
    color: colors.danger,
    fontWeight: "800"
  }
});
