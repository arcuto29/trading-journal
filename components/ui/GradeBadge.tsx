import React from 'react';
import { View, Text } from 'react-native';
import { getGradeColor } from '@/lib/grading';
import type { Grade } from '@/types/journal';

interface GradeBadgeProps {
  grade: Grade;
  size?: 'sm' | 'md' | 'lg';
}

export function GradeBadge({ grade, size = 'md' }: GradeBadgeProps) {
  const color = getGradeColor(grade);
  
  const sizeClasses = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
  };

  const textSizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-lg',
  };

  return (
    <View
      className={`${sizeClasses[size]} rounded-lg items-center justify-center`}
      style={{ backgroundColor: `${color}20` }}
    >
      <Text
        className={`${textSizeClasses[size]} font-mono-bold`}
        style={{ color }}
      >
        {grade}
      </Text>
    </View>
  );
}
