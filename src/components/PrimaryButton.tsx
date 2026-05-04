import React from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import { colors, radii, shadows } from "../constants/theme";

type Props = {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: "filled" | "outline" | "danger";
};

const normalizeBooleanish = (value: unknown): boolean | undefined => {
  if (typeof value === "boolean") return value;
  if (value === "true") return true;
  if (value === "false") return false;
  return undefined;
};

export const PrimaryButton = ({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = "filled"
}: Props) => {
  const normalizedLoading = normalizeBooleanish(loading) ?? false;
  const normalizedDisabled = normalizeBooleanish(disabled) ?? false;

  const isOutline = variant === "outline";
  const isDanger = variant === "danger";

  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        isOutline && styles.outlineButton,
        isDanger && styles.dangerButton,
        variant === "filled" && !isDanger && shadows.button,
        pressed && styles.pressed
      ]}
      disabled={normalizedDisabled || normalizedLoading}
      onPress={onPress}
    >
      {normalizedLoading ? (
        <ActivityIndicator color={isOutline ? colors.primary : "#ffffff"} />
      ) : (
        <Text
          style={[
            styles.title,
            isOutline && styles.outlineTitle,
            (isDanger || variant === "filled") && styles.filledTitle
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
    paddingVertical: 14,
    borderRadius: radii.lg,
    alignItems: "center"
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }]
  },
  title: {
    color: "#ffffff",
    fontWeight: "800",
    fontSize: 15,
    letterSpacing: 0.2
  },
  outlineButton: {
    backgroundColor: "transparent",
    borderColor: colors.primary,
    borderWidth: 1.5,
    shadowColor: "transparent",
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
    elevation: 0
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
