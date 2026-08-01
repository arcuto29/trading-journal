import React from 'react';
import { Pressable, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';

interface ToggleButtonProps {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
  activeColor?: string;
}

export function ToggleButton({ 
  label, 
  value, 
  onChange, 
  activeColor = 'bg-loss/20 border-loss' 
}: ToggleButtonProps) {
  return (
    <Pressable
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onChange(!value);
      }}
      className={`flex-row items-center justify-between p-4 rounded-xl border mb-2 ${
        value ? activeColor : 'bg-dark-50 border-card'
      }`}
    >
      <Text className={`text-base font-inter-medium ${value ? 'text-white' : 'text-dark-900'}`}>
        {label}
      </Text>
      <View className={`w-6 h-6 rounded-full items-center justify-center ${
        value ? 'bg-loss' : 'bg-dark-300'
      }`}>
        <Text className="text-white text-xs font-inter-bold">
          {value ? '!' : ''}
        </Text>
      </View>
    </Pressable>
  );
}
