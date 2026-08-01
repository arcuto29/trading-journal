import React from 'react';
import { View, Text, Pressable } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring 
} from 'react-native-reanimated';

interface EmojiScaleProps {
  label: string;
  emojis: readonly string[];
  value: number;
  onChange: (value: number) => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function EmojiScale({ label, emojis, value, onChange }: EmojiScaleProps) {
  return (
    <View className="mb-5">
      <Text className="text-dark-900 text-base font-inter-medium mb-3">{label}</Text>
      <View className="flex-row justify-between">
        {emojis.map((emoji, index) => {
          const isSelected = value === index + 1;
          return (
            <Pressable
              key={index}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                onChange(index + 1);
              }}
              className={`w-14 h-14 items-center justify-center rounded-xl ${
                isSelected 
                  ? 'bg-primary/20 border-2 border-primary' 
                  : 'bg-dark-50 border border-card'
              }`}
            >
              <Text className="text-2xl">{emoji}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
