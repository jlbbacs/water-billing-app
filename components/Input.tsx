import React from 'react';
import { StyleSheet, TextInput, TextInputProps } from 'react-native';

interface InputProps extends TextInputProps {
  variant?: 'default' | 'search';
}

export const Input: React.FC<InputProps> = ({ variant = 'default', style, ...props }) => {
  return (
    <TextInput
      style={[styles.input, styles[variant], style]}
      placeholderTextColor="#64748B"
      {...props}
    />
  );
};

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
  },
  default: {
    minHeight: 48,
  },
  search: {
    minHeight: 44,
    backgroundColor: '#F1F5F9',
    borderColor: '#E2E8F0',
  },
});