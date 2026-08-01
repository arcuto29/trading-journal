import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, Pressable, RefreshControl } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { format } from 'date-fns';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring, 
  withRepeat,
  withSequence,
  FadeInDown,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { getEntryByDate, getEntryCount } from '@/lib/entries';
import { getStreakData } from '@/lib/streaks';
import { getOverviewStats } from '@/lib/stats';
import { useTheme } from '@/lib/ThemeContext';
import { GradeBadge } from '@/components/ui/GradeBadge';
import { PnLDisplay } from '@/components/ui/PnLDisplay';
import { MoodEmojis } from '@/constants/theme';
import type { JournalEntry } from '@/types/journal';

export default function TodayScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const [todayEntry, setTodayEntry] = useState<JournalEntry | null>(null);
  const [streak, setStreak] = useState(0);
  const [totalEntries, setTotalEntries] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<any>(null);

  const pulseScale = useSharedValue(1);

  useEffect(() => {
    pulseScale.value = withRepeat(
      withSequence(
        withSpring(1.02, { duration: 2000 }),
        withSpring(1, { duration: 2000 })
      ),
      -1,
      true
    );
  }, []);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  const loadData = async () => {
    const today = format(new Date(), 'yyyy-MM-dd');
    const entry = await getEntryByDate(today);
    setTodayEntry(entry);
    
    const streakData = await getStreakData();
    setStreak(streakData.currentStreak);
    
    const count = await getEntryCount();
    setTotalEntries(count);
    
    const overviewStats = await getOverviewStats('week');
    setStats(overviewStats);
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleLogSession = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push('/entry/new');
  };

  const tc = theme.colors;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tc.background }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={tc.primary} />
        }
      >
        {/* Header */}
        <Animated.View entering={FadeInDown.delay(100)} style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 }}>
          <Text style={{ color: tc.textMuted, fontSize: 13, fontWeight: '500' }}>
            {format(new Date(), 'EEEE, MMMM d')}
          </Text>
          <Text style={{ color: tc.text, fontSize: 28, fontWeight: '800', marginTop: 4 }}>
            Trading Journal
          </Text>
          <Text style={{ color: tc.primary, fontSize: 11, fontWeight: '700', letterSpacing: 1.5, textTransform: 'uppercase', marginTop: 2 }}>
            by Priisma
          </Text>
        </Animated.View>

        {/* Streak Badge */}
        {streak > 0 && (
          <Animated.View entering={FadeInDown.delay(200)} style={{ paddingHorizontal: 20, marginTop: 12 }}>
            <View style={{ 
              flexDirection: 'row', 
              alignItems: 'center', 
              backgroundColor: `${tc.primary}15`,
              borderWidth: 1,
              borderColor: `${tc.primary}30`,
              borderRadius: 12, 
              paddingHorizontal: 16, 
              paddingVertical: 10 
            }}>
              <Text style={{ fontSize: 18, marginRight: 8 }}>🔥</Text>
              <Text style={{ color: tc.primary, fontSize: 14, fontWeight: '700' }}>
                {streak} day streak
              </Text>
              <Text style={{ color: tc.textMuted, fontSize: 12, marginLeft: 8 }}>
                Keep it going!
              </Text>
            </View>
          </Animated.View>
        )}

        {/* Main Action Button - The Hero */}
        <Animated.View entering={FadeInDown.delay(300)} style={{ paddingHorizontal: 20, marginTop: 24 }}>
          <Animated.View style={pulseStyle}>
            <Pressable
              onPress={handleLogSession}
              style={{ borderRadius: 20, overflow: 'hidden' }}
            >
              <View style={{ 
                backgroundColor: `${tc.primary}12`,
                borderWidth: 2,
                borderColor: `${tc.primary}50`,
                borderRadius: 20, 
                padding: 28, 
                alignItems: 'center' 
              }}>
                {/* Glow circle */}
                <View style={{ 
                  width: 72, 
                  height: 72, 
                  borderRadius: 36, 
                  backgroundColor: `${tc.primary}25`,
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  marginBottom: 14,
                  shadowColor: tc.primary,
                  shadowOffset: { width: 0, height: 0 },
                  shadowOpacity: 0.4,
                  shadowRadius: 20,
                  elevation: 10,
                }}>
                  <Ionicons name="add" size={38} color={tc.primary} />
                </View>
                <Text style={{ color: tc.text, fontSize: 22, fontWeight: '800' }}>
                  Log Session
                </Text>
                <Text style={{ color: tc.textMuted, fontSize: 13, marginTop: 4 }}>
                  Takes 30 seconds or less
                </Text>
              </View>
            </Pressable>
          </Animated.View>
        </Animated.View>

        {/* Today's Entry Summary */}
        {todayEntry && (
          <Animated.View entering={FadeInDown.delay(400)} style={{ paddingHorizontal: 20, marginTop: 20 }}>
            <Text style={{ color: tc.textMuted, fontSize: 11, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>
              Today's Entry
            </Text>
            <View style={{ 
              backgroundColor: tc.surface, 
              borderWidth: 1, 
              borderColor: tc.cardBorder, 
              borderRadius: 16, 
              padding: 16 
            }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  {todayEntry.moodRating && (
                    <Text style={{ fontSize: 24, marginRight: 8 }}>
                      {MoodEmojis[todayEntry.moodRating - 1]}
                    </Text>
                  )}
                  {todayEntry.grade && <GradeBadge grade={todayEntry.grade} />}
                </View>
                {todayEntry.netPnL !== undefined && todayEntry.netPnL !== null && (
                  <PnLDisplay value={todayEntry.netPnL} size="lg" />
                )}
              </View>
              {todayEntry.tradeCount !== undefined && (
                <Text style={{ color: tc.textMuted, fontSize: 13 }}>
                  {todayEntry.tradeCount} trades • {todayEntry.followedPlan === 'yes' ? '✓ Rules followed' : todayEntry.followedPlan === 'mostly' ? '~ Mostly followed' : '✗ Rules broken'}
                </Text>
              )}
            </View>
          </Animated.View>
        )}

        {/* Quick Stats Row */}
        <Animated.View entering={FadeInDown.delay(500)} style={{ paddingHorizontal: 20, marginTop: 20 }}>
          <Text style={{ color: tc.textMuted, fontSize: 11, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>
            This Week
          </Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1, backgroundColor: tc.surface, borderWidth: 1, borderColor: tc.cardBorder, borderRadius: 16, padding: 14 }}>
              <Text style={{ color: tc.textMuted, fontSize: 11, fontWeight: '500' }}>Net P&L</Text>
              {stats ? (
                <Text style={{ 
                  color: stats.totalPnL >= 0 ? tc.success : tc.loss, 
                  fontSize: 20, 
                  fontWeight: '800',
                  fontFamily: 'monospace',
                  marginTop: 4 
                }}>
                  {stats.totalPnL >= 0 ? '+' : '-'}${Math.abs(stats.totalPnL).toFixed(0)}
                </Text>
              ) : (
                <Text style={{ color: tc.textMuted, fontSize: 20, fontFamily: 'monospace', marginTop: 4 }}>--</Text>
              )}
            </View>
            <View style={{ flex: 1, backgroundColor: tc.surface, borderWidth: 1, borderColor: tc.cardBorder, borderRadius: 16, padding: 14 }}>
              <Text style={{ color: tc.textMuted, fontSize: 11, fontWeight: '500' }}>Win Rate</Text>
              <Text style={{ color: tc.text, fontSize: 20, fontWeight: '800', fontFamily: 'monospace', marginTop: 4 }}>
                {stats ? `${stats.winRate.toFixed(0)}%` : '--'}
              </Text>
            </View>
            <View style={{ flex: 1, backgroundColor: tc.surface, borderWidth: 1, borderColor: tc.cardBorder, borderRadius: 16, padding: 14 }}>
              <Text style={{ color: tc.textMuted, fontSize: 11, fontWeight: '500' }}>Entries</Text>
              <Text style={{ color: tc.text, fontSize: 20, fontWeight: '800', fontFamily: 'monospace', marginTop: 4 }}>
                {totalEntries}
              </Text>
            </View>
          </View>
        </Animated.View>

        {/* Market Status */}
        <Animated.View entering={FadeInDown.delay(600)} style={{ paddingHorizontal: 20, marginTop: 20 }}>
          <MarketStatusCard />
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

function MarketStatusCard() {
  const { theme } = useTheme();
  const tc = theme.colors;
  const now = new Date();
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const time = hours * 60 + minutes;
  const dayOfWeek = now.getDay();
  
  let status: { icon: string; title: string; subtitle: string; color: string };
  
  if (dayOfWeek === 0 || dayOfWeek === 6) {
    status = { icon: '🌙', title: 'Markets Closed', subtitle: 'Weekend. Rest and recover.', color: tc.textMuted };
  } else if (time < 240) {
    status = { icon: '🌙', title: 'Markets Closed', subtitle: 'Pre-market opens at 4:00 AM ET', color: tc.textMuted };
  } else if (time < 570) {
    status = { icon: '🌅', title: 'Pre-Market', subtitle: 'Regular hours at 9:30 AM ET', color: tc.accent };
  } else if (time < 960) {
    status = { icon: '🟢', title: 'Market Open', subtitle: 'Regular trading hours', color: tc.success };
  } else if (time < 1200) {
    status = { icon: '🌆', title: 'After Hours', subtitle: 'Extended trading session', color: tc.accent };
  } else {
    status = { icon: '🌙', title: 'Markets Closed', subtitle: 'See you tomorrow', color: tc.textMuted };
  }

  return (
    <View style={{ 
      backgroundColor: tc.surface, 
      borderWidth: 1, 
      borderColor: tc.cardBorder, 
      borderRadius: 16, 
      padding: 16,
      flexDirection: 'row',
      alignItems: 'center',
    }}>
      <Text style={{ fontSize: 20, marginRight: 12 }}>{status.icon}</Text>
      <View>
        <Text style={{ color: status.color, fontSize: 14, fontWeight: '700' }}>{status.title}</Text>
        <Text style={{ color: tc.textMuted, fontSize: 12, marginTop: 2 }}>{status.subtitle}</Text>
      </View>
    </View>
  );
}
