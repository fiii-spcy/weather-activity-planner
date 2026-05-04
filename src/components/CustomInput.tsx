import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  type NativeSyntheticEvent,
  type TextInputFocusEventData
} from "react-native";
import { colors, radii, shadows } from "../constants/theme";

type Props = TextInputProps & {
  label: string;
  error?: string;
};

const normalizeBooleanish = (value: unknown): boolean | undefined => {
  if (typeof value === "boolean") return value;
  if (value === "true") return true;
  if (value === "false") return false;
  return undefined;
};

export const CustomInput = ({
  label,
  error,
  style,
  editable,
  secureTextEntry,
  onFocus,
  onBlur,
  ...rest
}: Props) => {
  const [focused, setFocused] = useState(false);
  const normalizedEditable = normalizeBooleanish(editable);
  const normalizedSecureTextEntry = normalizeBooleanish(secureTextEntry);

  const handleFocus = (e: NativeSyntheticEvent<TextInputFocusEventData>) => {
    setFocused(true);
    onFocus?.(e);
  };

  const handleBlur = (e: NativeSyntheticEvent<TextInputFocusEventData>) => {
    setFocused(false);
    onBlur?.(e);
  };

  const showFocus = focused && !error;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...rest}
        editable={normalizedEditable}
        secureTextEntry={normalizedSecureTextEntry}
        placeholderTextColor={colors.textMuted}
        onFocus={handleFocus}
        onBlur={handleBlur}
        style={[
          styles.input,
          !!error && styles.inputError,
          showFocus && styles.inputFocused,
          style
        ]}
      />
      {!!error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 18
  },
  label: {
    marginBottom: 8,
    color: colors.text,
    fontWeight: "700",
    fontSize: 13,
    letterSpacing: 0.2
  },
  input: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: colors.text,
    fontSize: 15
  },
  inputFocused: {
    borderColor: colors.primary,
    backgroundColor: colors.background,
    ...shadows.soft
  },
  inputError: {
    borderColor: colors.danger
  },
  errorText: {
    color: colors.danger,
    marginTop: 6,
    fontSize: 12,
    fontWeight: "600"
  }
});
