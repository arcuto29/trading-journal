import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { format, parseISO } from 'date-fns';
import * as Haptics from 'expo-haptics';
import { GradeBadge } from '@/components/ui/GradeBadge';
import { PnLDisplay } from '@/components/ui/PnLDisplay';
import { MoodEmojis } from '@/constants/theme';
import type { JournalEntry } from '@/types/journal';

interface EntryCardProps {
  entry: JournalEntry;
  onPress: () => void;
}

export function EntryCard({ entry, onPress }: EntryCardProps) {
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      className="bg-dark-50 border border-card rounded-2xl p-4 mb-3 active:opacity-80"
    >
      {/* Top Row: Date + Grade */}
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-row items-center">
          <Text className="text-white text-base font-inter-semibold">
            {format(parseISO(entry.date), 'EEE, MMM d')}
          </Text>
          {entry.moodRating && (
            <Text className="text-lg ml-2">
              {MoodEmojis[entry.moodRating - 1]}
            </Text>
          )}
        </View>
        {entry.grade && <GradeBadge grade={entry.grade} size="sm" />}
      </View>

      {/* Middle Row: P&L + Trade Count */}
      <View className="flex-row items-center justify-between mb-2">
        <View>
          {entry.netPnL !== undefined && entry.netPnL !== null ? (
            <PnLDisplay value={entry.netPnL} size="lg" />
          ) : (
            <Text className="text-dark-600 text-base font-inter">No P&L logged</Text>
          )}
        </View>
        {entry.tradeCount !== undefined && entry.tradeCount !== null && (
          <Text className="text-dark-700 text-sm font-inter">
            {entry.tradeCount} trade{entry.tradeCount !== 1 ? 's' : ''}
          </Text>
        )}
      </View>

      {/* Bottom Row: Indicators */}
      <View className="flex-row items-center flex-wrap">
        {entry.followedPlan === 'yes' && (
          <View className="flex-row items-center mr-3">
            <Text className="text-success text-xs">✓ Rules</Text>
          </View>
        )}
        {entry.followedPlan === 'no' && (
          <View className="flex-row items-center mr-3">
            <Text className="text-loss text-xs">✗ Rules</Text>
          </View>
        )}
        {entry.revengeTrade && (
          <View className="bg-loss/10 px-2 py-0.5 rounded mr-2">
            <Text className="text-loss text-xs font-inter-medium">Revenge</Text>
          </View>
        )}
        {entry.fomo && (
          <View className="bg-amber-500/10 px-2 py-0.5 rounded mr-2">
            <Text className="text-amber-400 text-xs font-inter-medium">FOMO</Text>
          </View>
        )}
        {entry.overtrade && (
          <View className="bg-orange-500/10 px-2 py-0.5 rounded mr-2">
            <Text className="text-orange-400 text-xs font-inter-medium">Overtrade</Text>
          </View>
        )}
        {entry.sleepRating && (
          <Text className="text-dark-600 text-xs mr-2">
            💤 {entry.sleepRating}/5
          </Text>
        )}
      </View>
    </Pressable>
  );
}
