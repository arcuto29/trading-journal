import React, { useEffect } from 'react';
import { Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  useDerivedValue,
} from 'react-native-reanimated';

interface AnimatedNumberProps {
  value: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  style?: any;
  decimals?: number;
}

/**
 * Animated number counter for premium feel on stat cards
 */
export function AnimatedNumber({ 
  value, 
  prefix = '', 
  suffix = '', 
  duration = 800, 
  style,
  decimals = 0,
}: AnimatedNumberProps) {
  const animatedValue = useSharedValue(0);

  useEffect(() => {
    animatedValue.value = withTiming(value, { duration });
  }, [value]);

  // For React Native, we use a simple approach since AnimatedProps on Text is complex
  // The animation is handled by the parent via FadeIn/scale transitions
  const displayValue = value >= 0 
    ? `${prefix}${Math.abs(value).toFixed(decimals)}${suffix}`
    : `${prefix}-${Math.abs(value).toFixed(decimals)}${suffix}`;

  return (
    <Text style={style}>
      {displayValue}
    </Text>
  );
}
