import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Activity } from "../types";
import { colors } from "../constants/theme";

type Props = {
  item: Activity;
  onEdit: () => void;
  onDelete: () => void;
};

export const ActivityCard = ({ item, onEdit, onDelete }: Props) => {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.meta}>Date: {item.date}</Text>
      <Text style={styles.meta}>Location: {item.location}</Text>
      {!!item.note && <Text style={styles.note}>{item.note}</Text>}

      <View style={styles.actions}>
        <Pressable onPress={onEdit}>
          <Text style={styles.edit}>Edit</Text>
        </Pressable>
        <Pressable onPress={onDelete}>
          <Text style={styles.delete}>Delete</Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text
  },
  meta: {
    marginTop: 6,
    color: colors.textSecondary
  },
  note: {
    marginTop: 10,
    color: colors.text
  },
  actions: {
    marginTop: 12,
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 18
  },
  edit: {
    color: colors.primary,
    fontWeight: "700"
  },
  delete: {
    color: colors.danger,
    fontWeight: "700"
  }
});
