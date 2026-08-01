import React from 'react';
import { View, Text } from 'react-native';
import Svg, { Rect, Text as SvgText, Line } from 'react-native-svg';
import type { WeekdayStats } from '@/lib/stats';

interface WeekdayChartProps {
  data: WeekdayStats[];
}

export function WeekdayChart({ data }: WeekdayChartProps) {
  if (data.length === 0 || data.every(d => d.count === 0)) {
    return (
      <View className="bg-dark-50 border border-card rounded-2xl p-4 items-center justify-center h-[180px]">
        <Text className="text-dark-600 text-sm font-inter">No weekday data yet</Text>
      </View>
    );
  }

  const chartWidth = 280;
  const chartHeight = 120;
  const barWidth = 36;
  const gap = (chartWidth - barWidth * 5) / 6;
  const maxVal = Math.max(...data.map(d => Math.abs(d.avgPnL)), 50);
  const midY = chartHeight / 2;
  const scale = (chartHeight / 2 - 15) / maxVal;

  return (
    <View className="bg-dark-50 border border-card rounded-2xl p-4">
      <Text className="text-white text-base font-inter-semibold mb-3">Avg P&L by Weekday</Text>
      
      <View className="items-center">
        <Svg width={chartWidth} height={chartHeight + 25}>
          {/* Zero line */}
          <Line
            x1={0}
            y1={midY}
            x2={chartWidth}
            y2={midY}
            stroke="rgba(255,255,255,0.08)"
            strokeWidth={1}
          />
          
          {data.map((day, i) => {
            const x = gap + i * (barWidth + gap);
            const barHeight = Math.abs(day.avgPnL) * scale;
            const isPositive = day.avgPnL >= 0;
            const y = isPositive ? midY - barHeight : midY;
            const color = isPositive ? '#10b981' : '#ef4444';
            
            return (
              <React.Fragment key={day.day}>
                <Rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={Math.max(barHeight, 2)}
                  fill={color}
                  rx={4}
                  opacity={0.8}
                />
                {/* Day label */}
                <SvgText
                  x={x + barWidth / 2}
                  y={chartHeight + 15}
                  textAnchor="middle"
                  fill="#71717a"
                  fontSize="11"
                >
                  {day.day}
                </SvgText>
                {/* Value label */}
                {day.count > 0 && (
                  <SvgText
                    x={x + barWidth / 2}
                    y={isPositive ? y - 4 : y + barHeight + 12}
                    textAnchor="middle"
                    fill={color}
                    fontSize="9"
                    fontWeight="bold"
                  >
                    {isPositive ? '+' : ''}{Math.round(day.avgPnL)}
                  </SvgText>
                )}
              </React.Fragment>
            );
          })}
        </Svg>
      </View>
    </View>
  );
}
