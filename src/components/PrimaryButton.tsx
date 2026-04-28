import React from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import { colors } from "../constants/theme";

type Props = {
  title: string;
  onPress: () => void;
  loading?: boolean;
  variant?: "filled" | "outline" | "danger";
};

export const PrimaryButton = ({
  title,
  onPress,
  loading = false,
  variant = "filled"
}: Props) => {
  const isOutline = variant === "outline";
  const isDanger = variant === "danger";

  return (
    <Pressable
      style={[
        styles.button,
        isOutline && styles.outlineButton,
        isDanger && styles.dangerButton
      ]}
      disabled={loading}
      onPress={onPress}
    >
      {loading ? (
        <ActivityIndicator color={isOutline ? colors.primary : "#ffffff"} />
      ) : (
        <Text
          style={[
            styles.title,
            isOutline && styles.outlineTitle,
            isDanger && styles.filledTitle
          ]}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.primary,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: "center"
  },
  title: {
    color: "#ffffff",
    fontWeight: "700"
  },
  outlineButton: {
    backgroundColor: "transparent",
    borderColor: colors.primary,
    borderWidth: 1
  },
  outlineTitle: {
    color: colors.primary
  },
  dangerButton: {
    backgroundColor: colors.danger
  },
  filledTitle: {
    color: "#ffffff"
  }
});
