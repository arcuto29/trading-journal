import React from 'react';
import { View, Text, TextInput, ScrollView } from 'react-native';

interface ReflectionData {
  bestDecision: string;
  biggestMistake: string;
  ruleBreakTrigger: string;
  improveTomorrow: string;
}

interface ReflectionCardProps {
  data: ReflectionData;
  onChange: (data: ReflectionData) => void;
}

function ReflectionInput({
  label,
  emoji,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  emoji: string;
  value: string;
  onChange: (text: string) => void;
  placeholder: string;
}) {
  return (
    <View className="mb-4">
      <View className="flex-row items-center mb-2">
        <Text className="text-lg mr-2">{emoji}</Text>
        <Text className="text-dark-900 text-base font-inter-medium">{label}</Text>
      </View>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor="#52525b"
        maxLength={200}
        multiline
        numberOfLines={2}
        className="bg-dark-50 border border-card rounded-xl px-4 py-3 text-white text-base font-inter min-h-[60px]"
        style={{ textAlignVertical: 'top' }}
      />
      <Text className="text-dark-500 text-xs mt-1 text-right">
        {value.length}/200
      </Text>
    </View>
  );
}

export function ReflectionCard({ data, onChange }: ReflectionCardProps) {
  const update = (key: keyof ReflectionData, value: string) => {
    onChange({ ...data, [key]: value });
  };

  return (
    <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
      <View className="px-1 pb-8">
        <View className="mb-6">
          <Text className="text-success text-xs font-inter-bold uppercase tracking-wider mb-1">
            Reflection
          </Text>
          <Text className="text-white text-2xl font-inter-bold">
            Quick Thoughts
          </Text>
          <Text className="text-dark-600 text-sm mt-1">
            Optional but powerful. Keep it short.
          </Text>
        </View>

        <ReflectionInput
          label="Best decision today?"
          emoji="🎯"
          value={data.bestDecision}
          onChange={(v) => update('bestDecision', v)}
          placeholder="e.g., Cut my loss early on that NQ short"
        />

        <ReflectionInput
          label="Biggest mistake?"
          emoji="⚠️"
          value={data.biggestMistake}
          onChange={(v) => update('biggestMistake', v)}
          placeholder="e.g., Sized up after a win streak"
        />

        <ReflectionInput
          label="What triggered any rule break?"
          emoji="🔍"
          value={data.ruleBreakTrigger}
          onChange={(v) => update('ruleBreakTrigger', v)}
          placeholder="e.g., Got frustrated after 2 losses"
        />

        <ReflectionInput
          label="One thing to improve tomorrow?"
          emoji="📈"
          value={data.improveTomorrow}
          onChange={(v) => update('improveTomorrow', v)}
          placeholder="e.g., Wait for A+ setups only"
        />
      </View>
    </ScrollView>
  );
}
