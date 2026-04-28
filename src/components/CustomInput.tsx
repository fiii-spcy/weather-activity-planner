import React from "react";
import { StyleSheet, Text, TextInput, TextInputProps, View } from "react-native";
import { colors } from "../constants/theme";

type Props = TextInputProps & {
  label: string;
  error?: string;
};

export const CustomInput = ({ label, error, style, ...rest }: Props) => {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...rest}
        placeholderTextColor="#94a3b8"
        style={[styles.input, !!error && styles.inputError, style]}
      />
      {!!error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 14
  },
  label: {
    marginBottom: 8,
    color: colors.text,
    fontWeight: "600"
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: colors.text
  },
  inputError: {
    borderColor: colors.danger
  },
  errorText: {
    color: colors.danger,
    marginTop: 6,
    fontSize: 12
  }
});
