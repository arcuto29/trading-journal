import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { NumberInput, NumberPicker } from '@/components/ui/NumberInput';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { ToggleButton } from '@/components/ui/ToggleButton';

interface PostSessionData {
  tradeCount: number;
  netPnL: string;
  followedPlan: string;
  revengeTrade: boolean;
  overtrade: boolean;
  fomo: boolean;
  movedStopLoss: boolean;
}

interface PostSessionCardProps {
  data: PostSessionData;
  onChange: (data: PostSessionData) => void;
}

export function PostSessionCard({ data, onChange }: PostSessionCardProps) {
  const update = (key: keyof PostSessionData, value: any) => {
    onChange({ ...data, [key]: value });
  };

  return (
    <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
      <View className="px-1 pb-8">
        <View className="mb-6">
          <Text className="text-accent text-xs font-inter-bold uppercase tracking-wider mb-1">
            Post-Session
          </Text>
          <Text className="text-white text-2xl font-inter-bold">
            How Did It Go?
          </Text>
          <Text className="text-dark-600 text-sm mt-1">
            Be honest. This data is for you.
          </Text>
        </View>

        <NumberPicker
          label="How many trades did you take?"
          value={data.tradeCount}
          onChange={(v) => update('tradeCount', v)}
          min={0}
          max={50}
        />

        <NumberInput
          label="Net P&L today?"
          value={data.netPnL}
          onChange={(v) => update('netPnL', v)}
          prefix="$"
          placeholder="+500 or -200"
          allowNegative={true}
        />

        <SegmentedControl
          label="Did you follow your plan?"
          options={[
            { value: 'yes', label: 'Yes' },
            { value: 'mostly', label: 'Mostly' },
            { value: 'no', label: 'No' },
          ]}
          selected={data.followedPlan}
          onChange={(v) => update('followedPlan', v)}
        />

        <View className="mt-2">
          <Text className="text-dark-900 text-base font-inter-medium mb-3">
            Did any of these happen?
          </Text>
          
          <ToggleButton
            label="Revenge traded?"
            value={data.revengeTrade}
            onChange={(v) => update('revengeTrade', v)}
          />
          
          <ToggleButton
            label="Overtrade? (too many trades)"
            value={data.overtrade}
            onChange={(v) => update('overtrade', v)}
          />
          
          <ToggleButton
            label="Experienced FOMO?"
            value={data.fomo}
            onChange={(v) => update('fomo', v)}
          />
          
          <ToggleButton
            label="Moved or removed a stop loss?"
            value={data.movedStopLoss}
            onChange={(v) => update('movedStopLoss', v)}
          />
        </View>
      </View>
    </ScrollView>
  );
}
