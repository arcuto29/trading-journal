import React from 'react';
import { View, Pressable, ViewStyle } from 'react-native';
import { useTheme } from '@/lib/ThemeContext';

interface GlowCardProps {
  children: React.ReactNode;
  onPress?: () => void;
  glowColor?: string;
  intensity?: 'low' | 'medium' | 'high';
  style?: ViewStyle;
}

/**
 * Premium card with subtle glow effect using shadow
 * Gives the app that $100/month premium feel
 */
export function GlowCard({ 
  children, 
  onPress, 
  glowColor, 
  intensity = 'low',
  style,
}: GlowCardProps) {
  const { theme } = useTheme();
  const tc = theme.colors;
  const color = glowColor || tc.primary;

  const shadowOpacity = intensity === 'high' ? 0.3 : intensity === 'medium' ? 0.15 : 0.08;
  const shadowRadius = intensity === 'high' ? 20 : intensity === 'medium' ? 12 : 6;

  const cardStyle: ViewStyle = {
    backgroundColor: tc.surface,
    borderWidth: 1,
    borderColor: tc.cardBorder,
    borderRadius: 20,
    padding: 20,
    shadowColor: color,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity,
    shadowRadius,
    elevation: intensity === 'high' ? 10 : intensity === 'medium' ? 6 : 3,
    ...style,
  };

  if (onPress) {
    return (
      <Pressable onPress={onPress} style={cardStyle}>
        {children}
      </Pressable>
    );
  }

  return <View style={cardStyle}>{children}</View>;
}
