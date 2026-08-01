import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Image, Pressable, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { format, parseISO } from 'date-fns';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { getEntryById, deleteEntry } from '@/lib/entries';
import { useTheme } from '@/lib/ThemeContext';
import { GradeBadge } from '@/components/ui/GradeBadge';
import { PnLDisplay } from '@/components/ui/PnLDisplay';
import { MoodEmojis, SleepEmojis, ConfidenceEmojis } from '@/constants/theme';
import type { JournalEntry } from '@/types/journal';

export default function EntryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { theme } = useTheme();
  const tc = theme.colors;
  const [entry, setEntry] = useState<JournalEntry | null>(null);

  useEffect(() => {
    if (id) loadEntry();
  }, [id]);

  const loadEntry = async () => {
    if (!id) return;
    const data = await getEntryById(id);
    setEntry(data);
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Entry?',
      'This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            if (id) {
              await deleteEntry(id);
              router.back();
            }
          },
        },
      ]
    );
  };

  if (!entry) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: tc.background, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: tc.textMuted, fontSize: 14 }}>Loading...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tc.background }}>
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: tc.cardBorder }}>
        <Pressable onPress={() => router.back()} style={{ padding: 8 }}>
          <Ionicons name="chevron-back" size={24} color={tc.textSecondary} />
        </Pressable>
        <Text style={{ color: tc.text, fontSize: 15, fontWeight: '700' }}>
          {format(parseISO(entry.date), 'EEEE, MMM d, yyyy')}
        </Text>
        <Pressable onPress={handleDelete} style={{ padding: 8 }}>
          <Ionicons name="trash-outline" size={20} color={tc.loss} />
        </Pressable>
      </View>

      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {/* Hero Card: Grade + P&L */}
        <Animated.View entering={FadeInDown.delay(100)} style={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 16 }}>
          <View style={{ 
            backgroundColor: tc.surface, 
            borderWidth: 1, 
            borderColor: tc.cardBorder, 
            borderRadius: 20, 
            padding: 24, 
            alignItems: 'center',
            shadowColor: tc.primary,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.1,
            shadowRadius: 12,
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
              {entry.grade && <GradeBadge grade={entry.grade} size="lg" />}
              {entry.moodRating && (
                <Text style={{ fontSize: 32, marginLeft: 12 }}>
                  {MoodEmojis[entry.moodRating - 1]}
                </Text>
              )}
            </View>
            {entry.netPnL !== undefined && entry.netPnL !== null && (
              <PnLDisplay value={entry.netPnL} size="xl" />
            )}
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
              {entry.tradeCount !== undefined && (
                <Text style={{ color: tc.textMuted, fontSize: 13 }}>
                  {entry.tradeCount} trade{entry.tradeCount !== 1 ? 's' : ''}
                </Text>
              )}
              {entry.marketSession && (
                <Text style={{ color: tc.textMuted, fontSize: 13 }}> • {entry.marketSession}</Text>
              )}
              {entry.dayOfWeek && (
                <Text style={{ color: tc.textMuted, fontSize: 13 }}> • {entry.dayOfWeek}</Text>
              )}
            </View>
          </View>
        </Animated.View>

        {/* Pre-Session Data */}
        {(entry.sleepRating || entry.confidenceRating || entry.hasPlan) && (
          <Animated.View entering={FadeInDown.delay(200)} style={{ paddingHorizontal: 20, marginBottom: 16 }}>
            <Text style={{ color: tc.primary, fontSize: 10, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>
              Pre-Session
            </Text>
            <View style={{ backgroundColor: tc.surface, borderWidth: 1, borderColor: tc.cardBorder, borderRadius: 16, padding: 16 }}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                {entry.sleepRating != null && (
                  <DetailChip label="Sleep" value={`${SleepEmojis[entry.sleepRating - 1]} ${entry.sleepRating}/5`} tc={tc} />
                )}
                {entry.moodRating != null && (
                  <DetailChip label="Mood" value={`${MoodEmojis[entry.moodRating - 1]} ${entry.moodRating}/5`} tc={tc} />
                )}
                {entry.confidenceRating != null && (
                  <DetailChip label="Confidence" value={`${ConfidenceEmojis[entry.confidenceRating - 1]} ${entry.confidenceRating}/5`} tc={tc} />
                )}
                {entry.hasPlan && (
                  <DetailChip label="Has Plan" value={entry.hasPlan === 'yes' ? '✅ Yes' : entry.hasPlan === 'sort-of' ? '🤷 Sort of' : '❌ No'} tc={tc} />
                )}
                {entry.maxTrades != null && (
                  <DetailChip label="Max Trades" value={entry.maxTrades.toString()} tc={tc} />
                )}
                {entry.maxLoss != null && (
                  <DetailChip label="Max Loss" value={`$${entry.maxLoss}`} tc={tc} />
                )}
              </View>
            </View>
          </Animated.View>
        )}

        {/* Discipline / Violations */}
        {(entry.revengeTrade || entry.overtrade || entry.fomo || entry.movedStopLoss) && (
          <Animated.View entering={FadeInDown.delay(300)} style={{ paddingHorizontal: 20, marginBottom: 16 }}>
            <Text style={{ color: tc.loss, fontSize: 10, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>
              Violations
            </Text>
            <View style={{ backgroundColor: `${tc.loss}08`, borderWidth: 1, borderColor: `${tc.loss}25`, borderRadius: 16, padding: 16 }}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                {entry.revengeTrade && <ViolationBadge label="😤 Revenge Trade" color={tc.loss} />}
                {entry.overtrade && <ViolationBadge label="⚡ Overtraded" color="#f97316" />}
                {entry.fomo && <ViolationBadge label="😱 FOMO" color="#f59e0b" />}
                {entry.movedStopLoss && <ViolationBadge label="🚫 Moved Stop" color={tc.loss} />}
              </View>
            </View>
          </Animated.View>
        )}

        {/* Plan Followed */}
        {entry.followedPlan && (
          <Animated.View entering={FadeInDown.delay(350)} style={{ paddingHorizontal: 20, marginBottom: 16 }}>
            <View style={{ 
              backgroundColor: entry.followedPlan === 'yes' ? `${tc.success}10` : entry.followedPlan === 'mostly' ? `${tc.primary}10` : `${tc.loss}10`, 
              borderWidth: 1, 
              borderColor: entry.followedPlan === 'yes' ? `${tc.success}30` : entry.followedPlan === 'mostly' ? `${tc.primary}30` : `${tc.loss}30`, 
              borderRadius: 12, 
              padding: 14,
              flexDirection: 'row',
              alignItems: 'center',
            }}>
              <Text style={{ fontSize: 18, marginRight: 10 }}>
                {entry.followedPlan === 'yes' ? '✅' : entry.followedPlan === 'mostly' ? '🔶' : '❌'}
              </Text>
              <Text style={{ 
                color: entry.followedPlan === 'yes' ? tc.success : entry.followedPlan === 'mostly' ? tc.primary : tc.loss, 
                fontSize: 14, 
                fontWeight: '700' 
              }}>
                {entry.followedPlan === 'yes' ? 'Followed Plan' : entry.followedPlan === 'mostly' ? 'Mostly Followed Plan' : 'Did Not Follow Plan'}
              </Text>
            </View>
          </Animated.View>
        )}

        {/* Reflections */}
        {(entry.bestDecision || entry.biggestMistake || entry.ruleBreakTrigger || entry.improveTomorrow) && (
          <Animated.View entering={FadeInDown.delay(400)} style={{ paddingHorizontal: 20, marginBottom: 16 }}>
            <Text style={{ color: tc.success, fontSize: 10, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>
              Reflections
            </Text>
            <View style={{ backgroundColor: tc.surface, borderWidth: 1, borderColor: tc.cardBorder, borderRadius: 16, padding: 16 }}>
              {entry.bestDecision && <ReflectionItem emoji="🎯" label="Best Decision" text={entry.bestDecision} tc={tc} />}
              {entry.biggestMistake && <ReflectionItem emoji="⚠️" label="Biggest Mistake" text={entry.biggestMistake} tc={tc} />}
              {entry.ruleBreakTrigger && <ReflectionItem emoji="🔍" label="Rule Break Trigger" text={entry.ruleBreakTrigger} tc={tc} />}
              {entry.improveTomorrow && <ReflectionItem emoji="📈" label="Improve Tomorrow" text={entry.improveTomorrow} tc={tc} />}
            </View>
          </Animated.View>
        )}

        {/* Screenshots */}
        {entry.screenshots && entry.screenshots.length > 0 && (
          <Animated.View entering={FadeInDown.delay(500)} style={{ paddingHorizontal: 20, marginBottom: 16 }}>
            <Text style={{ color: tc.textMuted, fontSize: 10, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>
              Screenshots
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {entry.screenshots.map((uri, index) => (
                <Image key={index} source={{ uri }} style={{ width: 200, height: 200, borderRadius: 12, marginRight: 10 }} resizeMode="cover" />
              ))}
            </ScrollView>
          </Animated.View>
        )}

        {/* Tags */}
        {entry.tags && entry.tags.length > 0 && (
          <Animated.View entering={FadeInDown.delay(600)} style={{ paddingHorizontal: 20, marginBottom: 32 }}>
            <Text style={{ color: tc.textMuted, fontSize: 10, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>
              Tags
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {entry.tags.map((tag) => (
                <View key={tag} style={{ backgroundColor: `${tc.primary}15`, borderWidth: 1, borderColor: `${tc.primary}35`, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, marginRight: 8, marginBottom: 8 }}>
                  <Text style={{ color: tc.primary, fontSize: 12, fontWeight: '600' }}>{tag}</Text>
                </View>
              ))}
            </View>
          </Animated.View>
        )}

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function DetailChip({ label, value, tc }: { label: string; value: string; tc: any }) {
  return (
    <View style={{ marginRight: 20, marginBottom: 12 }}>
      <Text style={{ color: tc.textMuted, fontSize: 10, fontWeight: '600' }}>{label}</Text>
      <Text style={{ color: tc.text, fontSize: 14, fontWeight: '700', marginTop: 2 }}>{value}</Text>
    </View>
  );
}

function ViolationBadge({ label, color }: { label: string; color: string }) {
  return (
    <View style={{ backgroundColor: `${color}20`, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, marginRight: 8, marginBottom: 8 }}>
      <Text style={{ color, fontSize: 13, fontWeight: '700' }}>{label}</Text>
    </View>
  );
}

function ReflectionItem({ emoji, label, text, tc }: { emoji: string; label: string; text: string; tc: any }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
        <Text style={{ fontSize: 14, marginRight: 6 }}>{emoji}</Text>
        <Text style={{ color: tc.textMuted, fontSize: 11, fontWeight: '700' }}>{label}</Text>
      </View>
      <Text style={{ color: tc.text, fontSize: 13, lineHeight: 20, marginLeft: 22 }}>{text}</Text>
    </View>
  );
}
