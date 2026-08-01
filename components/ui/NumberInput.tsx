import React from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';
import * as Haptics from 'expo-haptics';

interface NumberInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  prefix?: string;
  placeholder?: string;
  allowNegative?: boolean;
  min?: number;
  max?: number;
}

export function NumberInput({
  label,
  value,
  onChange,
  prefix,
  placeholder = '0',
  allowNegative = false,
}: NumberInputProps) {
  return (
    <View className="mb-5">
      <Text className="text-dark-900 text-base font-inter-medium mb-2">{label}</Text>
      <View className="flex-row items-center bg-dark-50 border border-card rounded-xl px-4 py-3">
        {prefix && (
          <Text className="text-dark-700 text-lg font-mono mr-2">{prefix}</Text>
        )}
        <TextInput
          value={value}
          onChangeText={(text) => {
            // Allow numbers, decimal point, and optionally negative sign
            const regex = allowNegative ? /^-?\d*\.?\d*$/ : /^\d*\.?\d*$/;
            if (regex.test(text) || text === '' || (allowNegative && text === '-')) {
              onChange(text);
            }
          }}
          placeholder={placeholder}
          placeholderTextColor="#52525b"
          keyboardType={allowNegative ? 'numeric' : 'decimal-pad'}
          className="flex-1 text-white text-lg font-mono"
        />
      </View>
    </View>
  );
}

interface NumberPickerProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
}

export function NumberPicker({ label, value, onChange, min, max }: NumberPickerProps) {
  const increment = () => {
    if (value < max) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onChange(value + 1);
    }
  };

  const decrement = () => {
    if (value > min) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onChange(value - 1);
    }
  };

  return (
    <View className="mb-5">
      <Text className="text-dark-900 text-base font-inter-medium mb-2">{label}</Text>
      <View className="flex-row items-center justify-center">
        <Pressable
          onPress={decrement}
          className="w-12 h-12 bg-dark-50 border border-card rounded-xl items-center justify-center active:opacity-70"
        >
          <Text className="text-white text-xl font-inter-bold">-</Text>
        </Pressable>
        <View className="mx-6 min-w-[60px] items-center">
          <Text className="text-white text-3xl font-mono-bold">{value}</Text>
        </View>
        <Pressable
          onPress={increment}
          className="w-12 h-12 bg-dark-50 border border-card rounded-xl items-center justify-center active:opacity-70"
        >
          <Text className="text-white text-xl font-inter-bold">+</Text>
        </Pressable>
      </View>
    </View>
  );
}
