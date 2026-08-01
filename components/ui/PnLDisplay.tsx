import React from 'react';
import { Text } from 'react-native';

interface PnLDisplayProps {
  value: number;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showSign?: boolean;
}

export function PnLDisplay({ value, size = 'md', showSign = true }: PnLDisplayProps) {
  const isPositive = value >= 0;
  const color = isPositive ? 'text-success' : 'text-loss';
  
  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-xl',
    xl: 'text-3xl',
  };

  const formatted = `${showSign ? (isPositive ? '+' : '') : ''}$${Math.abs(value).toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;

  return (
    <Text className={`${color} ${sizeClasses[size]} font-mono-bold`}>
      {value < 0 ? `-$${Math.abs(value).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}` : formatted}
    </Text>
  );
}
