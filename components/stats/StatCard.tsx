import React from 'react';
import { View, Text } from 'react-native';

interface StatCardProps {
  label: string;
  value: string;
  valueColor?: string;
  icon?: string;
  subtitle?: string;
}

export function StatCard({ label, value, valueColor, icon, subtitle }: StatCardProps) {
  return (
    <View className="bg-dark-50 border border-card rounded-2xl p-4 flex-1 min-w-[45%]">
      <View className="flex-row items-center mb-1">
        {icon && <Text className="text-base mr-1">{icon}</Text>}
        <Text className="text-dark-600 text-xs font-inter-medium uppercase tracking-wide">
          {label}
        </Text>
      </View>
      <Text
        className="text-2xl font-mono-bold mt-1"
        style={valueColor ? { color: valueColor } : undefined}
      >
        {value}
      </Text>
      {subtitle && (
        <Text className="text-dark-600 text-xs font-inter mt-0.5">{subtitle}</Text>
      )}
    </View>
  );
}
