import React from 'react';
import { View, Text, Dimensions } from 'react-native';
import Svg, { Rect, Line, Text as SvgText } from 'react-native-svg';
import type { DayStats } from '@/types/journal';

interface PnLChartProps {
  data: DayStats[];
  height?: number;
}

export function PnLChart({ data, height = 200 }: PnLChartProps) {
  if (data.length === 0) {
    return (
      <View className="bg-dark-50 border border-card rounded-2xl p-4 items-center justify-center" style={{ height }}>
        <Text className="text-dark-600 text-sm font-inter">No data yet. Start logging!</Text>
      </View>
    );
  }

  const screenWidth = Dimensions.get('window').width - 64;
  const chartHeight = height - 40;
  const barWidth = Math.max(8, Math.min(24, (screenWidth - 20) / data.length - 4));
  const chartWidth = Math.max(screenWidth, data.length * (barWidth + 4));
  
  const maxPnL = Math.max(...data.map(d => Math.abs(d.pnl)), 100);
  const scale = (chartHeight / 2 - 10) / maxPnL;
  const midY = chartHeight / 2;

  return (
    <View className="bg-dark-50 border border-card rounded-2xl p-4">
      <Text className="text-white text-base font-inter-semibold mb-3">Daily P&L</Text>
      <View style={{ height: chartHeight }}>
        <Svg width={screenWidth} height={chartHeight}>
          {/* Zero line */}
          <Line
            x1={0}
            y1={midY}
            x2={screenWidth}
            y2={midY}
            stroke="rgba(255,255,255,0.1)"
            strokeWidth={1}
            strokeDasharray="4,4"
          />
          
          {/* Bars */}
          {data.slice(-Math.floor(screenWidth / (barWidth + 4))).map((day, index) => {
            const barHeight = Math.abs(day.pnl) * scale;
            const isPositive = day.pnl >= 0;
            const x = index * (barWidth + 4) + 2;
            const y = isPositive ? midY - barHeight : midY;
            const color = isPositive ? '#10b981' : '#ef4444';
            
            return (
              <Rect
                key={day.date}
                x={x}
                y={y}
                width={barWidth}
                height={Math.max(barHeight, 2)}
                fill={color}
                rx={3}
                ry={3}
                opacity={0.85}
              />
            );
          })}
        </Svg>
      </View>
    </View>
  );
}
