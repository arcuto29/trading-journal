import React from 'react';
import { View, Text } from 'react-native';
import Svg, { Circle, Text as SvgText } from 'react-native-svg';
import { GradeColors } from '@/constants/theme';
import type { GradeDistribution } from '@/lib/stats';

interface GradeChartProps {
  data: GradeDistribution[];
}

export function GradeChart({ data }: GradeChartProps) {
  if (data.length === 0) {
    return (
      <View className="bg-dark-50 border border-card rounded-2xl p-4 items-center justify-center h-[200px]">
        <Text className="text-dark-600 text-sm font-inter">No grades yet</Text>
      </View>
    );
  }

  const size = 140;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;
  
  let currentOffset = 0;
  const total = data.reduce((sum, d) => sum + d.count, 0);

  return (
    <View className="bg-dark-50 border border-card rounded-2xl p-4">
      <Text className="text-white text-base font-inter-semibold mb-3">Grade Distribution</Text>
      
      <View className="flex-row items-center justify-between">
        {/* Donut Chart */}
        <View className="items-center justify-center">
          <Svg width={size} height={size}>
            {/* Background circle */}
            <Circle
              cx={center}
              cy={center}
              r={radius}
              stroke="rgba(255,255,255,0.05)"
              strokeWidth={strokeWidth}
              fill="none"
            />
            
            {/* Data segments */}
            {data.map((item, index) => {
              const percentage = item.count / total;
              const strokeDash = circumference * percentage;
              const strokeGap = circumference - strokeDash;
              const offset = currentOffset;
              currentOffset += strokeDash;
              
              return (
                <Circle
                  key={item.grade}
                  cx={center}
                  cy={center}
                  r={radius}
                  stroke={GradeColors[item.grade] || '#71717a'}
                  strokeWidth={strokeWidth}
                  fill="none"
                  strokeDasharray={`${strokeDash} ${strokeGap}`}
                  strokeDashoffset={-offset}
                  strokeLinecap="round"
                  transform={`rotate(-90 ${center} ${center})`}
                />
              );
            })}
            
            {/* Center text */}
            <SvgText
              x={center}
              y={center - 4}
              textAnchor="middle"
              fill="#e4e4e7"
              fontSize="22"
              fontWeight="bold"
            >
              {total}
            </SvgText>
            <SvgText
              x={center}
              y={center + 14}
              textAnchor="middle"
              fill="#71717a"
              fontSize="10"
            >
              entries
            </SvgText>
          </Svg>
        </View>

        {/* Legend */}
        <View className="flex-1 ml-4">
          {data.map((item) => (
            <View key={item.grade} className="flex-row items-center mb-1.5">
              <View
                className="w-3 h-3 rounded-full mr-2"
                style={{ backgroundColor: GradeColors[item.grade] || '#71717a' }}
              />
              <Text className="text-dark-800 text-sm font-mono flex-1">{item.grade}</Text>
              <Text className="text-dark-600 text-sm font-mono">{item.count}</Text>
              <Text className="text-dark-500 text-xs font-inter ml-1 w-10 text-right">
                {Math.round(item.percentage)}%
              </Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}
