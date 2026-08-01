import React from 'react';
import { View, Text, Pressable } from 'react-native';
import * as Haptics from 'expo-haptics';

interface SegmentedControlProps {
  label: string;
  options: { value: string; label: string }[];
  selected: string;
  onChange: (value: string) => void;
}

export function SegmentedControl({ label, options, selected, onChange }: SegmentedControlProps) {
  return (
    <View className="mb-5">
      <Text className="text-dark-900 text-base font-inter-medium mb-3">{label}</Text>
      <View className="flex-row bg-dark-50 rounded-xl p-1">
        {options.map((option) => {
          const isSelected = selected === option.value;
          return (
            <Pressable
              key={option.value}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                onChange(option.value);
              }}
              className={`flex-1 py-3 rounded-lg items-center ${
                isSelected ? 'bg-primary' : ''
              }`}
            >
              <Text className={`text-sm font-inter-semibold ${
                isSelected ? 'text-dark' : 'text-dark-700'
              }`}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
