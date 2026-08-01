import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, Pressable, Dimensions } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Svg, { Rect, Line, Circle, Text as SvgText } from 'react-native-svg';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, subMonths, addMonths } from 'date-fns';
import { Ionicons } from '@expo/vector-icons';
import { 
  getOverviewStats, 
  getGradeDistribution, 
  getWeekdayStats, 
  getDailyPnL,
  getCalendarData,
  type OverviewStats, 
  type GradeDistribution,
  type WeekdayStats,
} from '@/lib/stats';
import { useTheme } from '@/lib/ThemeContext';
import { GradeColors } from '@/constants/theme';
import type { DayStats, Grade } from '@/types/journal';

type Period = 'week' | 'month' | '30days' | '90days' | 'all';

const PERIODS: { key: Period; label: string }[] = [
  { key: 'week', label: 'Week' },
  { key: 'month', label: 'Month' },
  { key: '30days', label: '30D' },
  { key: '90days', label: '90D' },
  { key: 'all', label: 'All' },
];

export default function StatsScreen() {
  const { theme } = useTheme();
  const tc = theme.colors;
  const [period, setPeriod] = useState<Period>('30days');
  const [overview, setOverview] = useState<OverviewStats | null>(null);
  const [grades, setGrades] = useState<GradeDistribution[]>([]);
  const [weekdays, setWeekdays] = useState<WeekdayStats[]>([]);
  const [dailyPnL, setDailyPnL] = useState<DayStats[]>([]);
  const [calendarMonth, setCalendarMonth] = useState(new Date());
  const [calData, setCalData] = useState<Map<string, { pnl: number; grade?: Grade }>>(new Map());

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [period])
  );

  useFocusEffect(
    useCallback(() => {
      loadCalendar();
    }, [calendarMonth])
  );

  const loadStats = async () => {
    const days = period === 'week' ? 7 : period === 'month' ? 30 : period === '30days' ? 30 : period === '90days' ? 90 : 365;
    const [overviewData, gradeData, weekdayData, pnlData] = await Promise.all([
      getOverviewStats(period),
      getGradeDistribution(),
      getWeekdayStats(),
      getDailyPnL(days),
    ]);
    setOverview(overviewData);
    setGrades(gradeData);
    setWeekdays(weekdayData);
    setDailyPnL(pnlData);
  };

  const loadCalendar = async () => {
    const data = await getCalendarData(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1);
    setCalData(data);
  };

  const screenWidth = Dimensions.get('window').width - 72;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tc.background }}>
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 }}>
          <Text style={{ color: tc.text, fontSize: 24, fontWeight: '800' }}>Stats</Text>
        </View>

        {/* Period Selector */}
        <Animated.View entering={FadeInDown.delay(50)} style={{ paddingHorizontal: 20, marginBottom: 16 }}>
          <View style={{ flexDirection: 'row', backgroundColor: tc.surface, borderRadius: 12, padding: 4 }}>
            {PERIODS.map((p) => (
              <Pressable
                key={p.key}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setPeriod(p.key);
                }}
                style={{
                  flex: 1,
                  paddingVertical: 10,
                  borderRadius: 8,
                  alignItems: 'center',
                  backgroundColor: period === p.key ? tc.primary : 'transparent',
                }}
              >
                <Text style={{
                  fontSize: 11,
                  fontWeight: '800',
                  color: period === p.key ? tc.background : tc.textMuted,
                }}>
                  {p.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </Animated.View>

        {/* Overview Stats Cards */}
        {overview && (
          <Animated.View entering={FadeInDown.delay(100)} style={{ paddingHorizontal: 20, marginBottom: 16 }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              <StatCard label="Net P&L" value={`${overview.totalPnL >= 0 ? '+' : '-'}$${Math.abs(overview.totalPnL).toFixed(0)}`} color={overview.totalPnL >= 0 ? tc.success : tc.loss} icon="💰" tc={tc} />
              <StatCard label="Win Rate" value={`${overview.winRate.toFixed(0)}%`} color={overview.winRate >= 50 ? tc.success : tc.loss} icon="🎯" tc={tc} />
              <StatCard label="Avg P&L" value={`${overview.avgPnL >= 0 ? '+' : '-'}$${Math.abs(overview.avgPnL).toFixed(0)}`} color={overview.avgPnL >= 0 ? tc.success : tc.loss} icon="📊" tc={tc} />
              <StatCard label="Entries" value={overview.totalEntries.toString()} color={tc.text} icon="📝" tc={tc} />
              <StatCard label="Best Day" value={`+$${overview.bestDay.toFixed(0)}`} color={tc.success} icon="🚀" tc={tc} />
              <StatCard label="Worst Day" value={`-$${Math.abs(overview.worstDay).toFixed(0)}`} color={tc.loss} icon="📉" tc={tc} />
            </View>
          </Animated.View>
        )}

        {/* P&L Bar Chart */}
        <Animated.View entering={FadeInDown.delay(200)} style={{ paddingHorizontal: 20, marginBottom: 16 }}>
          <View style={{ backgroundColor: tc.surface, borderWidth: 1, borderColor: tc.cardBorder, borderRadius: 16, padding: 16 }}>
            <Text style={{ color: tc.text, fontSize: 15, fontWeight: '700', marginBottom: 12 }}>Daily P&L</Text>
            {dailyPnL.length === 0 ? (
              <View style={{ height: 150, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: tc.textMuted, fontSize: 13 }}>No data yet. Start logging!</Text>
              </View>
            ) : (
              <PnLBarChart data={dailyPnL} width={screenWidth} tc={tc} />
            )}
          </View>
        </Animated.View>

        {/* Grade Distribution */}
        <Animated.View entering={FadeInDown.delay(300)} style={{ paddingHorizontal: 20, marginBottom: 16 }}>
          <View style={{ backgroundColor: tc.surface, borderWidth: 1, borderColor: tc.cardBorder, borderRadius: 16, padding: 16 }}>
            <Text style={{ color: tc.text, fontSize: 15, fontWeight: '700', marginBottom: 12 }}>Grade Distribution</Text>
            {grades.length === 0 ? (
              <View style={{ height: 100, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: tc.textMuted, fontSize: 13 }}>No grades yet</Text>
              </View>
            ) : (
              <GradeBarChart data={grades} tc={tc} />
            )}
          </View>
        </Animated.View>

        {/* Weekday Performance */}
        <Animated.View entering={FadeInDown.delay(400)} style={{ paddingHorizontal: 20, marginBottom: 16 }}>
          <View style={{ backgroundColor: tc.surface, borderWidth: 1, borderColor: tc.cardBorder, borderRadius: 16, padding: 16 }}>
            <Text style={{ color: tc.text, fontSize: 15, fontWeight: '700', marginBottom: 12 }}>Avg P&L by Day</Text>
            {weekdays.every(d => d.count === 0) ? (
              <View style={{ height: 100, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: tc.textMuted, fontSize: 13 }}>No weekday data yet</Text>
              </View>
            ) : (
              <WeekdayBarChart data={weekdays} width={screenWidth} tc={tc} />
            )}
          </View>
        </Animated.View>

        {/* Calendar Heatmap */}
        <Animated.View entering={FadeInDown.delay(500)} style={{ paddingHorizontal: 20, marginBottom: 32 }}>
          <View style={{ backgroundColor: tc.surface, borderWidth: 1, borderColor: tc.cardBorder, borderRadius: 16, padding: 16 }}>
            {/* Month Navigation */}
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setCalendarMonth(subMonths(calendarMonth, 1)); }} style={{ padding: 8 }}>
                <Ionicons name="chevron-back" size={18} color={tc.textSecondary} />
              </Pressable>
              <Text style={{ color: tc.text, fontSize: 15, fontWeight: '700' }}>
                {format(calendarMonth, 'MMMM yyyy')}
              </Text>
              <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setCalendarMonth(addMonths(calendarMonth, 1)); }} style={{ padding: 8 }}>
                <Ionicons name="chevron-forward" size={18} color={tc.textSecondary} />
              </Pressable>
            </View>

            {/* Day headers */}
            <View style={{ flexDirection: 'row', marginBottom: 6 }}>
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                <View key={i} style={{ flex: 1, alignItems: 'center' }}>
                  <Text style={{ color: tc.textMuted, fontSize: 10, fontWeight: '600' }}>{d}</Text>
                </View>
              ))}
            </View>

            {/* Calendar grid */}
            <CalendarGrid month={calendarMonth} data={calData} tc={tc} />

            {/* Legend */}
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 12, gap: 12 }}>
              <LegendItem color="#059669" label="Big Win" />
              <LegendItem color="#34d399" label="Win" />
              <LegendItem color="#f87171" label="Loss" />
              <LegendItem color="#dc2626" label="Big Loss" />
            </View>
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

// Sub-components
function StatCard({ label, value, color, icon, tc }: { label: string; value: string; color: string; icon: string; tc: any }) {
  return (
    <View style={{ 
      flex: 1, 
      minWidth: '45%', 
      backgroundColor: tc.background, 
      borderWidth: 1, 
      borderColor: tc.cardBorder, 
      borderRadius: 14, 
      padding: 14 
    }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
        <Text style={{ fontSize: 12, marginRight: 4 }}>{icon}</Text>
        <Text style={{ color: tc.textMuted, fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</Text>
      </View>
      <Text style={{ color, fontSize: 22, fontWeight: '800', fontFamily: 'monospace' }}>{value}</Text>
    </View>
  );
}

function PnLBarChart({ data, width, tc }: { data: DayStats[]; width: number; tc: any }) {
  const chartHeight = 150;
  const maxBars = Math.min(data.length, Math.floor(width / 12));
  const sliced = data.slice(-maxBars);
  const barWidth = Math.max(6, Math.min(20, (width - 10) / sliced.length - 3));
  const maxPnL = Math.max(...sliced.map(d => Math.abs(d.pnl)), 100);
  const scale = (chartHeight / 2 - 10) / maxPnL;
  const midY = chartHeight / 2;

  return (
    <Svg width={width} height={chartHeight}>
      <Line x1={0} y1={midY} x2={width} y2={midY} stroke={`${tc.text}15`} strokeWidth={1} strokeDasharray="4,4" />
      {sliced.map((day, i) => {
        const barH = Math.abs(day.pnl) * scale;
        const isPos = day.pnl >= 0;
        const x = i * (barWidth + 3) + 2;
        const y = isPos ? midY - barH : midY;
        return (
          <Rect key={day.date} x={x} y={y} width={barWidth} height={Math.max(barH, 2)} fill={isPos ? tc.success : tc.loss} rx={3} opacity={0.85} />
        );
      })}
    </Svg>
  );
}

function GradeBarChart({ data, tc }: { data: GradeDistribution[]; tc: any }) {
  const total = data.reduce((s, d) => s + d.count, 0);
  return (
    <View>
      {data.map((item) => (
        <View key={item.grade} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
          <Text style={{ color: GradeColors[item.grade] || tc.textMuted, fontSize: 13, fontWeight: '800', fontFamily: 'monospace', width: 30 }}>
            {item.grade}
          </Text>
          <View style={{ flex: 1, height: 20, backgroundColor: `${tc.text}08`, borderRadius: 10, marginHorizontal: 8, overflow: 'hidden' }}>
            <View style={{ 
              height: '100%', 
              width: `${item.percentage}%`, 
              backgroundColor: GradeColors[item.grade] || tc.textMuted,
              borderRadius: 10,
              opacity: 0.8,
            }} />
          </View>
          <Text style={{ color: tc.textSecondary, fontSize: 11, fontFamily: 'monospace', width: 24, textAlign: 'right' }}>
            {item.count}
          </Text>
        </View>
      ))}
    </View>
  );
}

function WeekdayBarChart({ data, width, tc }: { data: WeekdayStats[]; width: number; tc: any }) {
  const chartHeight = 120;
  const barWidth = 36;
  const gap = (width - barWidth * 5) / 6;
  const maxVal = Math.max(...data.map(d => Math.abs(d.avgPnL)), 50);
  const midY = chartHeight / 2;
  const scale = (chartHeight / 2 - 15) / maxVal;

  return (
    <Svg width={width} height={chartHeight + 20}>
      <Line x1={0} y1={midY} x2={width} y2={midY} stroke={`${tc.text}10`} strokeWidth={1} />
      {data.map((day, i) => {
        const x = gap + i * (barWidth + gap);
        const barH = Math.abs(day.avgPnL) * scale;
        const isPos = day.avgPnL >= 0;
        const y = isPos ? midY - barH : midY;
        const color = isPos ? tc.success : tc.loss;
        return (
          <React.Fragment key={day.day}>
            <Rect x={x} y={y} width={barWidth} height={Math.max(barH, 2)} fill={color} rx={4} opacity={0.8} />
            <SvgText x={x + barWidth / 2} y={chartHeight + 14} textAnchor="middle" fill={tc.textMuted} fontSize="10" fontWeight="600">
              {day.day}
            </SvgText>
            {day.count > 0 && (
              <SvgText x={x + barWidth / 2} y={isPos ? y - 4 : y + barH + 12} textAnchor="middle" fill={color} fontSize="9" fontWeight="bold">
                {isPos ? '+' : ''}{Math.round(day.avgPnL)}
              </SvgText>
            )}
          </React.Fragment>
        );
      })}
    </Svg>
  );
}

function CalendarGrid({ month, data, tc }: { month: Date; data: Map<string, { pnl: number; grade?: Grade }>; tc: any }) {
  const monthStart = startOfMonth(month);
  const monthEnd = endOfMonth(month);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startDayOfWeek = getDay(monthStart);
  const today = format(new Date(), 'yyyy-MM-dd');

  const getPnLColor = (pnl: number) => {
    if (pnl > 500) return '#059669';
    if (pnl > 0) return '#34d399';
    if (pnl > -500) return '#f87171';
    return '#dc2626';
  };

  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
      {Array.from({ length: startDayOfWeek }).map((_, i) => (
        <View key={`empty-${i}`} style={{ width: '14.28%', aspectRatio: 1, padding: 2 }} />
      ))}
      {days.map((day) => {
        const dateStr = format(day, 'yyyy-MM-dd');
        const dayData = data.get(dateStr);
        const hasData = !!dayData;
        const isToday = dateStr === today;
        return (
          <View key={dateStr} style={{ width: '14.28%', aspectRatio: 1, padding: 2 }}>
            <View style={{ 
              flex: 1, 
              borderRadius: 8, 
              alignItems: 'center', 
              justifyContent: 'center',
              backgroundColor: hasData ? getPnLColor(dayData.pnl) : 'transparent',
              borderWidth: isToday ? 1.5 : 0,
              borderColor: isToday ? tc.primary : 'transparent',
            }}>
              <Text style={{ fontSize: 10, fontWeight: '600', color: hasData ? '#fff' : tc.textMuted }}>
                {format(day, 'd')}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: color, marginRight: 4 }} />
      <Text style={{ color: '#71717a', fontSize: 10 }}>{label}</Text>
    </View>
  );
}
