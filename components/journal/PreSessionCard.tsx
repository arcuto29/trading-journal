import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { EmojiScale } from '@/components/ui/EmojiScale';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { NumberPicker } from '@/components/ui/NumberInput';
import { NumberInput } from '@/components/ui/NumberInput';
import { MoodEmojis, SleepEmojis, ConfidenceEmojis } from '@/constants/theme';

interface PreSessionData {
  sleepRating: number;
  moodRating: number;
  confidenceRating: number;
  hasPlan: string;
  maxTrades: number;
  maxLoss: string;
}

interface PreSessionCardProps {
  data: PreSessionData;
  onChange: (data: PreSessionData) => void;
}

export function PreSessionCard({ data, onChange }: PreSessionCardProps) {
  const update = (key: keyof PreSessionData, value: any) => {
    onChange({ ...data, [key]: value });
  };

  return (
    <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
      <View className="px-1 pb-8">
        <View className="mb-6">
          <Text className="text-primary text-xs font-inter-bold uppercase tracking-wider mb-1">
            Pre-Session
          </Text>
          <Text className="text-white text-2xl font-inter-bold">
            Before You Trade
          </Text>
          <Text className="text-dark-600 text-sm mt-1">
            Quick check-in. How are you feeling?
          </Text>
        </View>

        <EmojiScale
          label="How did you sleep?"
          emojis={SleepEmojis}
          value={data.sleepRating}
          onChange={(v) => update('sleepRating', v)}
        />

        <EmojiScale
          label="Mood right now?"
          emojis={MoodEmojis}
          value={data.moodRating}
          onChange={(v) => update('moodRating', v)}
        />

        <EmojiScale
          label="Confidence level?"
          emojis={ConfidenceEmojis}
          value={data.confidenceRating}
          onChange={(v) => update('confidenceRating', v)}
        />

        <SegmentedControl
          label="Do you have a clear plan?"
          options={[
            { value: 'yes', label: 'Yes' },
            { value: 'sort-of', label: 'Sort of' },
            { value: 'no', label: 'No' },
          ]}
          selected={data.hasPlan}
          onChange={(v) => update('hasPlan', v)}
        />

        <NumberPicker
          label="Max trades planned today?"
          value={data.maxTrades}
          onChange={(v) => update('maxTrades', v)}
          min={1}
          max={20}
        />

        <NumberInput
          label="Max loss you'll accept?"
          value={data.maxLoss}
          onChange={(v) => update('maxLoss', v)}
          prefix="$"
          placeholder="500"
        />
      </View>
    </ScrollView>
  );
}
