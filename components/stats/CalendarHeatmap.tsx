import React, { useEffect, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, subMonths, addMonths } from 'date-fns';
import * as Haptics from 'expo-haptics';
import { getCalendarData } from '@/lib/stats';
import type { Grade } from '@/types/journal';
import { Ionicons } from '@expo/vector-icons';

interface CalendarHeatmapProps {
  onDayPress?: (date: string) => void;
}

function getPnLColor(pnl: number): string {
  if (pnl > 500) return '#059669'; // dark green - big win
  if (pnl > 0) return '#34d399'; // light green - small win
  if (pnl === 0) return '#3f3f46'; // grey - no trade
  if (pnl > -500) return '#f87171'; // light red - small loss
  return '#dc2626'; // dark red - big loss
}

export function CalendarHeatmap({ onDayPress }: CalendarHeatmapProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [calendarData, setCalendarData] = useState<Map<string, { pnl: number; grade?: Grade }>>(new Map());

  useEffect(() => {
    loadCalendarData();
  }, [currentMonth]);

  const loadCalendarData = async () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth() + 1;
    const data = await getCalendarData(year, month);
    setCalendarData(data);
  };

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startDayOfWeek = getDay(monthStart); // 0 = Sunday

  const goToPrevMonth = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentMonth(subMonths(currentMonth, 1));
  };

  const goToNextMonth = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentMonth(addMonths(currentMonth, 1));
  };

  const weekDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  return (
    <View className="bg-dark-50 border border-card rounded-2xl p-4">
      {/* Month Navigation */}
      <View className="flex-row items-center justify-between mb-4">
        <Pressable onPress={goToPrevMonth} className="p-2">
          <Ionicons name="chevron-back" size={20} color="#a1a1aa" />
        </Pressable>
        <Text className="text-white text-lg font-inter-semibold">
          {format(currentMonth, 'MMMM yyyy')}
        </Text>
        <Pressable onPress={goToNextMonth} className="p-2">
          <Ionicons name="chevron-forward" size={20} color="#a1a1aa" />
        </Pressable>
      </View>

      {/* Week Day Headers */}
      <View className="flex-row mb-2">
        {weekDays.map((day, i) => (
          <View key={i} className="flex-1 items-center">
            <Text className="text-dark-600 text-xs font-inter-medium">{day}</Text>
          </View>
        ))}
      </View>

      {/* Calendar Grid */}
      <View className="flex-row flex-wrap">
        {/* Empty cells for days before month starts */}
        {Array.from({ length: startDayOfWeek }).map((_, i) => (
          <View key={`empty-${i}`} className="w-[14.28%] aspect-square p-0.5" />
        ))}

        {/* Day cells */}
        {days.map((day) => {
          const dateStr = format(day, 'yyyy-MM-dd');
          const dayData = calendarData.get(dateStr);
          const hasData = !!dayData;
          const bgColor = hasData ? getPnLColor(dayData.pnl) : 'transparent';
          const isToday = dateStr === format(new Date(), 'yyyy-MM-dd');

          return (
            <Pressable
              key={dateStr}
              onPress={() => {
                if (hasData && onDayPress) {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  onDayPress(dateStr);
                }
              }}
              className="w-[14.28%] aspect-square p-0.5"
            >
              <View
                className={`flex-1 rounded-lg items-center justify-center ${
                  isToday ? 'border border-primary' : ''
                }`}
                style={hasData ? { backgroundColor: bgColor } : undefined}
              >
                <Text
                  className={`text-xs font-inter-medium ${
                    hasData ? 'text-white' : 'text-dark-600'
                  }`}
                >
                  {format(day, 'd')}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {/* Legend */}
      <View className="flex-row items-center justify-center mt-4 space-x-2">
        <View className="flex-row items-center mr-3">
          <View className="w-3 h-3 rounded bg-[#059669] mr-1" />
          <Text className="text-dark-600 text-xs">Big Win</Text>
        </View>
        <View className="flex-row items-center mr-3">
          <View className="w-3 h-3 rounded bg-[#34d399] mr-1" />
          <Text className="text-dark-600 text-xs">Win</Text>
        </View>
        <View className="flex-row items-center mr-3">
          <View className="w-3 h-3 rounded bg-[#f87171] mr-1" />
          <Text className="text-dark-600 text-xs">Loss</Text>
        </View>
        <View className="flex-row items-center">
          <View className="w-3 h-3 rounded bg-[#dc2626] mr-1" />
          <Text className="text-dark-600 text-xs">Big Loss</Text>
        </View>
      </View>
    </View>
  );
}
