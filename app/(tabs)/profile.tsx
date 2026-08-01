import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, Switch, Pressable, Alert } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { getStreakData, type StreakData } from '@/lib/streaks';
import { getEntryCount } from '@/lib/entries';
import { useTheme } from '@/lib/ThemeContext';
import { ThemePicker } from '@/components/ui/ThemePicker';
import { 
  requestNotificationPermissions, 
  schedulePreMarketReminder, 
  schedulePostSessionReminder,
} from '@/lib/notifications';
import { ACHIEVEMENTS } from '@/constants/achievements';

export default function ProfileScreen() {
  const { theme } = useTheme();
  const tc = theme.colors;
  const [streakData, setStreakData] = useState<StreakData>({ currentStreak: 0, longestStreak: 0, lastEntryDate: null });
  const [entryCount, setEntryCount] = useState(0);
  const [preMarketReminder, setPreMarketReminder] = useState(false);
  const [postSessionReminder, setPostSessionReminder] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [])
  );

  const loadProfile = async () => {
    const streak = await getStreakData();
    setStreakData(streak);
    const count = await getEntryCount();
    setEntryCount(count);
  };

  const togglePreMarket = async (value: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPreMarketReminder(value);
    if (value) {
      const granted = await requestNotificationPermissions();
      if (granted) {
        await schedulePreMarketReminder();
      } else {
        setPreMarketReminder(false);
        Alert.alert('Permissions Required', 'Enable notifications in Settings to use reminders.');
      }
    }
  };

  const togglePostSession = async (value: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPostSessionReminder(value);
    if (value) {
      const granted = await requestNotificationPermissions();
      if (granted) {
        await schedulePostSessionReminder();
      } else {
        setPostSessionReminder(false);
        Alert.alert('Permissions Required', 'Enable notifications in Settings to use reminders.');
      }
    }
  };

  // Determine unlocked achievements
  const unlockedAchievements = new Set<string>();
  if (entryCount >= 1) unlockedAchievements.add('first_entry');
  if (streakData.longestStreak >= 7) unlockedAchievements.add('week_warrior');
  if (streakData.longestStreak >= 14) unlockedAchievements.add('consistent');
  if (streakData.longestStreak >= 30) unlockedAchievements.add('disciplined_month');
  if (entryCount >= 100) unlockedAchievements.add('hundred_club');

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tc.background }}>
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 }}>
          <Text style={{ color: tc.text, fontSize: 24, fontWeight: '800' }}>Profile</Text>
        </View>

        {/* Streak Card */}
        <Animated.View entering={FadeInDown.delay(100)} style={{ paddingHorizontal: 20, marginTop: 8 }}>
          <View style={{ 
            backgroundColor: tc.surface, 
            borderWidth: 1, 
            borderColor: tc.cardBorder, 
            borderRadius: 20, 
            padding: 20 
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ alignItems: 'center', flex: 1 }}>
                <Text style={{ fontSize: 36 }}>🔥</Text>
                <Text style={{ color: tc.text, fontSize: 32, fontWeight: '800', fontFamily: 'monospace', marginTop: 4 }}>
                  {streakData.currentStreak}
                </Text>
                <Text style={{ color: tc.textMuted, fontSize: 11, fontWeight: '600', marginTop: 2 }}>
                  Current Streak
                </Text>
              </View>
              <View style={{ width: 1, height: 50, backgroundColor: tc.cardBorder }} />
              <View style={{ alignItems: 'center', flex: 1 }}>
                <Text style={{ fontSize: 36 }}>🏆</Text>
                <Text style={{ color: tc.text, fontSize: 32, fontWeight: '800', fontFamily: 'monospace', marginTop: 4 }}>
                  {streakData.longestStreak}
                </Text>
                <Text style={{ color: tc.textMuted, fontSize: 11, fontWeight: '600', marginTop: 2 }}>
                  Longest Streak
                </Text>
              </View>
              <View style={{ width: 1, height: 50, backgroundColor: tc.cardBorder }} />
              <View style={{ alignItems: 'center', flex: 1 }}>
                <Text style={{ fontSize: 36 }}>📝</Text>
                <Text style={{ color: tc.text, fontSize: 32, fontWeight: '800', fontFamily: 'monospace', marginTop: 4 }}>
                  {entryCount}
                </Text>
                <Text style={{ color: tc.textMuted, fontSize: 11, fontWeight: '600', marginTop: 2 }}>
                  Total Entries
                </Text>
              </View>
            </View>
          </View>
        </Animated.View>

        {/* Theme Picker */}
        <Animated.View entering={FadeInDown.delay(150)} style={{ paddingHorizontal: 20, marginTop: 24 }}>
          <ThemePicker />
        </Animated.View>

        {/* Achievements */}
        <Animated.View entering={FadeInDown.delay(200)} style={{ paddingHorizontal: 20, marginTop: 24 }}>
          <Text style={{ color: tc.textMuted, fontSize: 11, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 12 }}>
            Achievements
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {ACHIEVEMENTS.map((achievement) => {
              const isUnlocked = unlockedAchievements.has(achievement.key);
              return (
                <View
                  key={achievement.key}
                  style={{ 
                    width: '30%', 
                    marginRight: '3%', 
                    marginBottom: 12, 
                    alignItems: 'center', 
                    padding: 12, 
                    borderRadius: 12, 
                    borderWidth: 1,
                    backgroundColor: isUnlocked ? `${tc.primary}15` : tc.surface,
                    borderColor: isUnlocked ? `${tc.primary}40` : tc.cardBorder,
                    opacity: isUnlocked ? 1 : 0.4,
                  }}
                >
                  <Text style={{ fontSize: 24 }}>{achievement.icon}</Text>
                  <Text style={{ 
                    fontSize: 10, 
                    fontWeight: '700', 
                    textAlign: 'center', 
                    marginTop: 4,
                    color: isUnlocked ? tc.text : tc.textMuted,
                  }}>
                    {achievement.name}
                  </Text>
                </View>
              );
            })}
          </View>
        </Animated.View>

        {/* Notifications */}
        <Animated.View entering={FadeInDown.delay(300)} style={{ paddingHorizontal: 20, marginTop: 24 }}>
          <Text style={{ color: tc.textMuted, fontSize: 11, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 12 }}>
            Reminders
          </Text>
          <View style={{ backgroundColor: tc.surface, borderWidth: 1, borderColor: tc.cardBorder, borderRadius: 16, overflow: 'hidden' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: tc.cardBorder }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                <Ionicons name="sunny-outline" size={20} color={tc.primary} />
                <View style={{ marginLeft: 12, flex: 1 }}>
                  <Text style={{ color: tc.text, fontSize: 14, fontWeight: '600' }}>Pre-Market Reminder</Text>
                  <Text style={{ color: tc.textMuted, fontSize: 11, marginTop: 2 }}>9:15 AM • Before market open</Text>
                </View>
              </View>
              <Switch
                value={preMarketReminder}
                onValueChange={togglePreMarket}
                trackColor={{ false: tc.surfaceLight, true: tc.primaryDark }}
                thumbColor={preMarketReminder ? tc.primary : tc.textMuted}
              />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                <Ionicons name="moon-outline" size={20} color={tc.accent} />
                <View style={{ marginLeft: 12, flex: 1 }}>
                  <Text style={{ color: tc.text, fontSize: 14, fontWeight: '600' }}>End of Session</Text>
                  <Text style={{ color: tc.textMuted, fontSize: 11, marginTop: 2 }}>4:30 PM • Log your session</Text>
                </View>
              </View>
              <Switch
                value={postSessionReminder}
                onValueChange={togglePostSession}
                trackColor={{ false: tc.surfaceLight, true: tc.accentDark }}
                thumbColor={postSessionReminder ? tc.accent : tc.textMuted}
              />
            </View>
          </View>
        </Animated.View>

        {/* Settings */}
        <Animated.View entering={FadeInDown.delay(400)} style={{ paddingHorizontal: 20, marginTop: 24 }}>
          <Text style={{ color: tc.textMuted, fontSize: 11, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 12 }}>
            Settings
          </Text>
          <View style={{ backgroundColor: tc.surface, borderWidth: 1, borderColor: tc.cardBorder, borderRadius: 16, overflow: 'hidden' }}>
            <Pressable style={{ flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: tc.cardBorder }}>
              <Ionicons name="download-outline" size={20} color={tc.textMuted} />
              <Text style={{ color: tc.text, fontSize: 14, fontWeight: '600', marginLeft: 12, flex: 1 }}>Export Data</Text>
              <Ionicons name="chevron-forward" size={16} color={tc.textMuted} />
            </Pressable>
            <Pressable style={{ flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: tc.cardBorder }}>
              <Ionicons name="finger-print-outline" size={20} color={tc.textMuted} />
              <Text style={{ color: tc.text, fontSize: 14, fontWeight: '600', marginLeft: 12, flex: 1 }}>Biometric Lock</Text>
              <Ionicons name="chevron-forward" size={16} color={tc.textMuted} />
            </Pressable>
            <Pressable style={{ flexDirection: 'row', alignItems: 'center', padding: 16 }}>
              <Ionicons name="shield-checkmark-outline" size={20} color={tc.textMuted} />
              <Text style={{ color: tc.text, fontSize: 14, fontWeight: '600', marginLeft: 12, flex: 1 }}>Privacy Policy</Text>
              <Ionicons name="chevron-forward" size={16} color={tc.textMuted} />
            </Pressable>
          </View>
        </Animated.View>

        {/* Trading Guardian Promo */}
        <Animated.View entering={FadeInDown.delay(500)} style={{ paddingHorizontal: 20, marginTop: 24 }}>
          <Pressable style={{ 
            backgroundColor: `${tc.accent}08`, 
            borderWidth: 1, 
            borderColor: `${tc.accent}25`, 
            borderRadius: 16, 
            padding: 20,
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={{ fontSize: 24, marginRight: 12 }}>🛡️</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ color: tc.text, fontSize: 14, fontWeight: '700' }}>Connect Trading Guardian</Text>
                <Text style={{ color: tc.textMuted, fontSize: 12, marginTop: 2 }}>
                  Auto-fill entries from your desktop discipline app
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={tc.accent} />
            </View>
          </Pressable>
        </Animated.View>

        {/* App Info */}
        <View style={{ paddingHorizontal: 20, marginTop: 28, marginBottom: 32, alignItems: 'center' }}>
          <Text style={{ color: tc.primary, fontSize: 13, fontWeight: '700' }}>Trading Journal by Priisma</Text>
          <Text style={{ color: tc.textMuted, fontSize: 11, marginTop: 4 }}>Version 1.0.0</Text>
          <Text style={{ color: tc.textMuted, fontSize: 11, marginTop: 2 }}>
            Your data stays on your device. Always.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
