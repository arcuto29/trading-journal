import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, Pressable, TextInput } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { format, parseISO } from 'date-fns';
import { getEntries } from '@/lib/entries';
import { useTheme } from '@/lib/ThemeContext';
import { GradeBadge } from '@/components/ui/GradeBadge';
import { PnLDisplay } from '@/components/ui/PnLDisplay';
import { MoodEmojis } from '@/constants/theme';
import type { JournalEntry } from '@/types/journal';

type FilterType = 'all' | 'profitable' | 'losing' | 'revenge' | 'fomo' | 'overtrade' | 'rules_followed';

const FILTERS: { key: FilterType; label: string; icon: string }[] = [
  { key: 'all', label: 'All', icon: '📋' },
  { key: 'profitable', label: 'Wins', icon: '💚' },
  { key: 'losing', label: 'Losses', icon: '🔴' },
  { key: 'rules_followed', label: 'Disciplined', icon: '✅' },
  { key: 'revenge', label: 'Revenge', icon: '😤' },
  { key: 'fomo', label: 'FOMO', icon: '😱' },
  { key: 'overtrade', label: 'Overtrade', icon: '⚡' },
];

export default function JournalScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const tc = theme.colors;
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  const loadEntries = async () => {
    const options: any = { limit: 100 };
    
    switch (activeFilter) {
      case 'profitable':
        options.profitable = true;
        break;
      case 'losing':
        options.profitable = false;
        break;
      case 'revenge':
        options.hasRevengeTrade = true;
        break;
      case 'fomo':
        options.hasFomo = true;
        break;
      case 'overtrade':
        options.hasOvertrade = true;
        break;
      case 'rules_followed':
        options.gradeFilter = ['A+', 'A', 'A-'];
        break;
    }
    
    const result = await getEntries(options);
    setEntries(result);
  };

  useFocusEffect(
    useCallback(() => {
      loadEntries();
    }, [activeFilter])
  );

  const handleFilterChange = (filter: FilterType) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setActiveFilter(filter);
  };

  const filteredEntries = searchQuery
    ? entries.filter(
        (e) =>
          e.bestDecision?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          e.biggestMistake?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          e.improveTomorrow?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          e.ruleBreakTrigger?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          e.date.includes(searchQuery)
      )
    : entries;

  const renderEntry = ({ item, index }: { item: JournalEntry; index: number }) => (
    <Animated.View entering={FadeInDown.delay(Math.min(index * 40, 400)).duration(300)}>
      <Pressable
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          router.push(`/entry/${item.id}`);
        }}
        style={{
          backgroundColor: tc.surface,
          borderWidth: 1,
          borderColor: tc.cardBorder,
          borderRadius: 16,
          padding: 16,
          marginBottom: 10,
        }}
      >
        {/* Top Row: Date + Grade */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={{ color: tc.text, fontSize: 15, fontWeight: '700' }}>
              {format(parseISO(item.date), 'EEE, MMM d')}
            </Text>
            {item.moodRating && (
              <Text style={{ fontSize: 16, marginLeft: 8 }}>
                {MoodEmojis[item.moodRating - 1]}
              </Text>
            )}
          </View>
          {item.grade && <GradeBadge grade={item.grade} size="sm" />}
        </View>

        {/* Middle Row: P&L + Trade Count */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <View>
            {item.netPnL !== undefined && item.netPnL !== null ? (
              <PnLDisplay value={item.netPnL} size="lg" />
            ) : (
              <Text style={{ color: tc.textMuted, fontSize: 14 }}>No P&L logged</Text>
            )}
          </View>
          {item.tradeCount !== undefined && item.tradeCount !== null && (
            <Text style={{ color: tc.textSecondary, fontSize: 12 }}>
              {item.tradeCount} trade{item.tradeCount !== 1 ? 's' : ''}
            </Text>
          )}
        </View>

        {/* Bottom Row: Indicators */}
        <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' }}>
          {item.followedPlan === 'yes' && (
            <View style={{ marginRight: 10 }}>
              <Text style={{ color: tc.success, fontSize: 11, fontWeight: '600' }}>✓ Rules</Text>
            </View>
          )}
          {item.followedPlan === 'no' && (
            <View style={{ marginRight: 10 }}>
              <Text style={{ color: tc.loss, fontSize: 11, fontWeight: '600' }}>✗ Rules</Text>
            </View>
          )}
          {item.revengeTrade && (
            <View style={{ backgroundColor: `${tc.loss}18`, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4, marginRight: 6 }}>
              <Text style={{ color: tc.loss, fontSize: 10, fontWeight: '700' }}>Revenge</Text>
            </View>
          )}
          {item.fomo && (
            <View style={{ backgroundColor: '#f59e0b18', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4, marginRight: 6 }}>
              <Text style={{ color: '#f59e0b', fontSize: 10, fontWeight: '700' }}>FOMO</Text>
            </View>
          )}
          {item.overtrade && (
            <View style={{ backgroundColor: '#f9731618', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4, marginRight: 6 }}>
              <Text style={{ color: '#f97316', fontSize: 10, fontWeight: '700' }}>Overtrade</Text>
            </View>
          )}
          {item.sleepRating && (
            <Text style={{ color: tc.textMuted, fontSize: 11, marginLeft: 4 }}>
              💤 {item.sleepRating}/5
            </Text>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tc.background }}>
      {/* Header */}
      <View style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ color: tc.text, fontSize: 24, fontWeight: '800' }}>Journal</Text>
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setShowSearch(!showSearch);
            }}
            style={{ padding: 8 }}
          >
            <Ionicons
              name={showSearch ? 'close' : 'search'}
              size={22}
              color={tc.textSecondary}
            />
          </Pressable>
        </View>
        
        {/* Search Bar */}
        {showSearch && (
          <Animated.View entering={FadeIn.duration(200)} style={{ marginTop: 12 }}>
            <View style={{ 
              flexDirection: 'row', 
              alignItems: 'center', 
              backgroundColor: tc.surface, 
              borderWidth: 1, 
              borderColor: tc.cardBorder, 
              borderRadius: 12, 
              paddingHorizontal: 12, 
              paddingVertical: 8 
            }}>
              <Ionicons name="search" size={16} color={tc.textMuted} />
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search reflections..."
                placeholderTextColor={tc.textMuted}
                style={{ flex: 1, marginLeft: 8, color: tc.text, fontSize: 14 }}
                autoFocus
              />
              {searchQuery.length > 0 && (
                <Pressable onPress={() => setSearchQuery('')}>
                  <Ionicons name="close-circle" size={16} color={tc.textMuted} />
                </Pressable>
              )}
            </View>
          </Animated.View>
        )}
      </View>

      {/* Filter Chips */}
      <View style={{ paddingHorizontal: 20, paddingVertical: 8 }}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={FILTERS}
          keyExtractor={(item) => item.key}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => handleFilterChange(item.key)}
              style={{
                marginRight: 8,
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 10,
                borderWidth: 1,
                backgroundColor: activeFilter === item.key ? `${tc.primary}20` : tc.surface,
                borderColor: activeFilter === item.key ? `${tc.primary}60` : tc.cardBorder,
              }}
            >
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: '700',
                  color: activeFilter === item.key ? tc.primary : tc.textSecondary,
                }}
              >
                {item.icon} {item.label}
              </Text>
            </Pressable>
          )}
        />
      </View>

      {/* Entry Count */}
      {filteredEntries.length > 0 && (
        <View style={{ paddingHorizontal: 20, paddingBottom: 6 }}>
          <Text style={{ color: tc.textMuted, fontSize: 11, fontWeight: '600' }}>
            {filteredEntries.length} entr{filteredEntries.length === 1 ? 'y' : 'ies'}
          </Text>
        </View>
      )}

      {/* Entry List */}
      <FlatList
        data={filteredEntries}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }}
        showsVerticalScrollIndicator={false}
        renderItem={renderEntry}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 80 }}>
            <Text style={{ fontSize: 48, marginBottom: 12 }}>📔</Text>
            <Text style={{ color: tc.textSecondary, fontSize: 16, fontWeight: '700' }}>
              {activeFilter === 'all' ? 'No entries yet' : 'No matching entries'}
            </Text>
            <Text style={{ color: tc.textMuted, fontSize: 13, marginTop: 4, textAlign: 'center' }}>
              {activeFilter === 'all'
                ? 'Tap "Log Session" on the Today tab to create your first entry'
                : 'Try a different filter or add more entries'}
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}
