import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, { 
  useSharedValue, 
  useAnimatedProps, 
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '@/lib/ThemeContext';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface ProgressRingProps {
  progress: number; // 0-100
  size?: number;
  strokeWidth?: number;
  label?: string;
  value?: string;
  color?: string;
}

/**
 * Animated circular progress indicator
 * Used for win rate, discipline %, etc.
 */
export function ProgressRing({
  progress,
  size = 100,
  strokeWidth = 8,
  label,
  value,
  color,
}: ProgressRingProps) {
  const { theme } = useTheme();
  const tc = theme.colors;
  const ringColor = color || tc.primary;
  
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;
  
  const strokeDashoffset = circumference * (1 - Math.min(progress, 100) / 100);

  return (
    <View style={{ alignItems: 'center' }}>
      <View style={{ width: size, height: size, position: 'relative' }}>
        <Svg width={size} height={size}>
          {/* Background ring */}
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke={`${ringColor}20`}
            strokeWidth={strokeWidth}
            fill="none"
          />
          {/* Progress ring */}
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke={ringColor}
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={`${circumference}`}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            transform={`rotate(-90 ${center} ${center})`}
          />
        </Svg>
        {/* Center content */}
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
          {value && (
            <Text style={{ color: tc.text, fontSize: size / 4.5, fontWeight: '800', fontFamily: 'monospace' }}>
              {value}
            </Text>
          )}
        </View>
      </View>
      {label && (
        <Text style={{ color: tc.textMuted, fontSize: 11, fontWeight: '600', marginTop: 6 }}>
          {label}
        </Text>
      )}
    </View>
  );
}
