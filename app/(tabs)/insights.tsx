import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { getEntryCount, getEntries } from '@/lib/entries';
import { useTheme } from '@/lib/ThemeContext';
import type { JournalEntry } from '@/types/journal';

interface Insight {
  id: string;
  category: string;
  icon: string;
  title: string;
  description: string;
  confidence: 'strong' | 'moderate' | 'emerging';
  sampleSize: number;
}

function generateInsights(entries: JournalEntry[]): Insight[] {
  const insights: Insight[] = [];
  if (entries.length < 5) return insights;
  
  // Sleep vs P&L
  const withSleepPnl = entries.filter(e => e.sleepRating != null && e.netPnL != null);
  if (withSleepPnl.length >= 5) {
    const lowSleep = withSleepPnl.filter(e => (e.sleepRating ?? 0) <= 2);
    const goodSleep = withSleepPnl.filter(e => (e.sleepRating ?? 0) >= 4);
    if (lowSleep.length >= 3 && goodSleep.length >= 3) {
      const avgLow = lowSleep.reduce((s, e) => s + (e.netPnL ?? 0), 0) / lowSleep.length;
      const avgGood = goodSleep.reduce((s, e) => s + (e.netPnL ?? 0), 0) / goodSleep.length;
      if (Math.abs(avgGood - avgLow) > 50) {
        insights.push({
          id: 'sleep_pnl',
          category: 'Sleep & Recovery',
          icon: '😴',
          title: 'Sleep affects your P&L',
          description: `Poor sleep (1-2 rating): avg ${avgLow >= 0 ? '+' : ''}$${Math.round(avgLow)}. Good sleep (4-5): avg ${avgGood >= 0 ? '+' : ''}$${Math.round(avgGood)}. The difference is ${avgGood >= avgLow ? '+' : ''}$${Math.round(avgGood - avgLow)} per day.`,
          confidence: withSleepPnl.length >= 10 ? 'strong' : 'moderate',
          sampleSize: withSleepPnl.length,
        });
      }
    }
  }

  // Mood vs Rules
  const withMood = entries.filter(e => e.moodRating != null && e.followedPlan);
  if (withMood.length >= 5) {
    const lowMood = withMood.filter(e => (e.moodRating ?? 0) <= 2);
    const lowMoodBreaks = lowMood.filter(e => e.followedPlan === 'no').length;
    if (lowMood.length >= 3) {
      const breakRate = Math.round((lowMoodBreaks / lowMood.length) * 100);
      if (breakRate > 40) {
        insights.push({
          id: 'mood_rules',
          category: 'Psychology',
          icon: '🧠',
          title: 'Low mood = broken rules',
          description: `When mood is below 3, you break rules ${breakRate}% of the time. Consider reducing size or skipping on low-mood days.`,
          confidence: lowMood.length >= 7 ? 'strong' : 'moderate',
          sampleSize: lowMood.length,
        });
      }
    }
  }

  // Overconfidence
  const withConf = entries.filter(e => e.confidenceRating != null && e.netPnL != null);
  if (withConf.length >= 5) {
    const highConf = withConf.filter(e => e.confidenceRating === 5);
    const modConf = withConf.filter(e => e.confidenceRating === 3 || e.confidenceRating === 4);
    if (highConf.length >= 3 && modConf.length >= 3) {
      const avgHigh = highConf.reduce((s, e) => s + (e.netPnL ?? 0), 0) / highConf.length;
      const avgMod = modConf.reduce((s, e) => s + (e.netPnL ?? 0), 0) / modConf.length;
      if (avgMod > avgHigh) {
        insights.push({
          id: 'overconfidence',
          category: 'Psychology',
          icon: '⚠️',
          title: 'Overconfidence hurts you',
          description: `Max confidence (5): avg $${Math.round(avgHigh)}. Moderate confidence (3-4): avg $${Math.round(avgMod)}. Your best days come from focused, not euphoric, mindset.`,
          confidence: withConf.length >= 10 ? 'strong' : 'moderate',
          sampleSize: withConf.length,
        });
      }
    }
  }

  // Revenge trading cost
  const revengeEntries = entries.filter(e => e.revengeTrade && e.netPnL != null);
  if (revengeEntries.length >= 3) {
    const avgRevenge = revengeEntries.reduce((s, e) => s + (e.netPnL ?? 0), 0) / revengeEntries.length;
    const noRevenge = entries.filter(e => !e.revengeTrade && e.netPnL != null);
    const avgNoRevenge = noRevenge.length > 0 ? noRevenge.reduce((s, e) => s + (e.netPnL ?? 0), 0) / noRevenge.length : 0;
    insights.push({
      id: 'revenge_cost',
      category: 'Behavior',
      icon: '😤',
      title: 'Revenge trading is destroying your account',
      description: `Revenge days: avg ${avgRevenge >= 0 ? '+' : ''}$${Math.round(avgRevenge)}. Clean days: avg ${avgNoRevenge >= 0 ? '+' : ''}$${Math.round(avgNoRevenge)}. The cost: $${Math.abs(Math.round(avgRevenge - avgNoRevenge))} per incident.`,
      confidence: revengeEntries.length >= 7 ? 'strong' : 'moderate',
      sampleSize: revengeEntries.length,
    });
  }

  // FOMO cost
  const fomoEntries = entries.filter(e => e.fomo && e.netPnL != null);
  if (fomoEntries.length >= 3) {
    const avgFomo = fomoEntries.reduce((s, e) => s + (e.netPnL ?? 0), 0) / fomoEntries.length;
    const noFomo = entries.filter(e => !e.fomo && e.netPnL != null);
    const avgNoFomo = noFomo.length > 0 ? noFomo.reduce((s, e) => s + (e.netPnL ?? 0), 0) / noFomo.length : 0;
    insights.push({
      id: 'fomo_cost',
      category: 'Behavior',
      icon: '😱',
      title: 'FOMO is a losing strategy',
      description: `FOMO days: avg ${avgFomo >= 0 ? '+' : ''}$${Math.round(avgFomo)}. Patient days: avg ${avgNoFomo >= 0 ? '+' : ''}$${Math.round(avgNoFomo)}. Let the setup come to you.`,
      confidence: fomoEntries.length >= 7 ? 'strong' : 'moderate',
      sampleSize: fomoEntries.length,
    });
  }

  // Trade count
  const withTrades = entries.filter(e => e.tradeCount != null && e.netPnL != null);
  if (withTrades.length >= 5) {
    const few = withTrades.filter(e => (e.tradeCount ?? 0) <= 3);
    const many = withTrades.filter(e => (e.tradeCount ?? 0) >= 6);
    if (few.length >= 3 && many.length >= 3) {
      const avgFew = few.reduce((s, e) => s + (e.netPnL ?? 0), 0) / few.length;
      const avgMany = many.reduce((s, e) => s + (e.netPnL ?? 0), 0) / many.length;
      if (avgFew > avgMany) {
        insights.push({
          id: 'trade_count',
          category: 'Timing',
          icon: '🎯',
          title: 'Less is more',
          description: `≤3 trades: avg ${avgFew >= 0 ? '+' : ''}$${Math.round(avgFew)}. 6+ trades: avg ${avgMany >= 0 ? '+' : ''}$${Math.round(avgMany)}. Quality over quantity.`,
          confidence: withTrades.length >= 10 ? 'strong' : 'moderate',
          sampleSize: withTrades.length,
        });
      }
    }
  }

  // Stop loss movement
  const movedStop = entries.filter(e => e.movedStopLoss && e.netPnL != null);
  if (movedStop.length >= 3) {
    const lossRate = movedStop.filter(e => (e.netPnL ?? 0) < 0).length / movedStop.length;
    if (lossRate > 0.6) {
      insights.push({
        id: 'stop_loss_moved',
        category: 'Behavior',
        icon: '🚫',
        title: 'Moving stops = losing money',
        description: `When you move your stop loss, the trade loses money ${Math.round(lossRate * 100)}% of the time. Your stop was right. Trust it.`,
        confidence: movedStop.length >= 7 ? 'strong' : 'moderate',
        sampleSize: movedStop.length,
      });
    }
  }

  // Pre-session check-in value
  const withCheckin = entries.filter(e => e.moodRating != null && e.sleepRating != null && e.netPnL != null);
  const withoutCheckin = entries.filter(e => e.moodRating == null && e.sleepRating == null && e.netPnL != null);
  if (withCheckin.length >= 5 && withoutCheckin.length >= 3) {
    const avgWith = withCheckin.reduce((s, e) => s + (e.netPnL ?? 0), 0) / withCheckin.length;
    const avgWithout = withoutCheckin.reduce((s, e) => s + (e.netPnL ?? 0), 0) / withoutCheckin.length;
    if (avgWith > avgWithout) {
      insights.push({
        id: 'checkin_value',
        category: 'Behavior',
        icon: '✅',
        title: 'Pre-session check-ins make you money',
        description: `With check-in: avg ${avgWith >= 0 ? '+' : ''}$${Math.round(avgWith)}. Without: avg ${avgWithout >= 0 ? '+' : ''}$${Math.round(avgWithout)}. Self-awareness is edge.`,
        confidence: withCheckin.length >= 10 ? 'strong' : 'moderate',
        sampleSize: withCheckin.length + withoutCheckin.length,
      });
    }
  }

  return insights;
}

export default function InsightsScreen() {
  const { theme } = useTheme();
  const tc = theme.colors;
  const [entryCount, setEntryCount] = useState(0);
  const [insights, setInsights] = useState<Insight[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadInsights();
    }, [])
  );

  const loadInsights = async () => {
    const count = await getEntryCount();
    setEntryCount(count);
    if (count >= 5) {
      const allEntries = await getEntries({ limit: 200 });
      const generated = generateInsights(allEntries);
      setInsights(generated);
    }
  };

  const getConfStyle = (conf: string) => {
    switch (conf) {
      case 'strong': return { text: '● Strong Signal', color: tc.success };
      case 'moderate': return { text: '● Moderate', color: tc.primary };
      case 'emerging': return { text: '● Emerging', color: '#f59e0b' };
      default: return { text: '', color: tc.textMuted };
    }
  };

  if (entryCount < 5) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: tc.background }}>
        <View style={{ paddingHorizontal: 20, paddingTop: 16 }}>
          <Text style={{ color: tc.text, fontSize: 24, fontWeight: '800' }}>Insights</Text>
        </View>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 }}>
          <View style={{ 
            backgroundColor: tc.surface, 
            borderWidth: 1, 
            borderColor: tc.cardBorder, 
            borderRadius: 24, 
            padding: 32, 
            alignItems: 'center', 
            width: '100%' 
          }}>
            <Text style={{ fontSize: 56, marginBottom: 16 }}>🔮</Text>
            <Text style={{ color: tc.text, fontSize: 20, fontWeight: '800', textAlign: 'center' }}>
              AI Insights Unlock at 5 Entries
            </Text>
            <Text style={{ color: tc.textMuted, fontSize: 13, textAlign: 'center', marginTop: 8, lineHeight: 20 }}>
              You have {entryCount} entr{entryCount === 1 ? 'y' : 'ies'}. Keep journaling and we'll find patterns in your data that you can't see yourself.
            </Text>
            
            {/* Progress bar */}
            <View style={{ width: '100%', marginTop: 20 }}>
              <View style={{ height: 6, backgroundColor: tc.surfaceLight, borderRadius: 3, overflow: 'hidden' }}>
                <View style={{ 
                  height: '100%', 
                  width: `${(entryCount / 5) * 100}%`, 
                  backgroundColor: tc.primary, 
                  borderRadius: 3 
                }} />
              </View>
              <Text style={{ color: tc.primary, fontSize: 12, fontWeight: '700', textAlign: 'center', marginTop: 8 }}>
                {5 - entryCount} more to unlock
              </Text>
            </View>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tc.background }}>
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        <View style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 }}>
          <Text style={{ color: tc.text, fontSize: 24, fontWeight: '800' }}>Insights</Text>
          <Text style={{ color: tc.textMuted, fontSize: 13, marginTop: 4 }}>
            {insights.length} pattern{insights.length !== 1 ? 's' : ''} from {entryCount} entries
          </Text>
        </View>

        {insights.length === 0 ? (
          <View style={{ paddingHorizontal: 20, paddingVertical: 60, alignItems: 'center' }}>
            <Text style={{ fontSize: 48, marginBottom: 12 }}>🔍</Text>
            <Text style={{ color: tc.textSecondary, fontSize: 16, fontWeight: '700', textAlign: 'center' }}>
              Analyzing your data...
            </Text>
            <Text style={{ color: tc.textMuted, fontSize: 13, textAlign: 'center', marginTop: 6, lineHeight: 20 }}>
              Add more variety to your entries - rate your sleep, mood, track P&L - and insights will appear.
            </Text>
          </View>
        ) : (
          <View style={{ paddingHorizontal: 20, paddingBottom: 32 }}>
            {insights.map((insight, index) => {
              const conf = getConfStyle(insight.confidence);
              return (
                <Animated.View
                  key={insight.id}
                  entering={FadeInDown.delay(index * 80).duration(400)}
                  style={{ marginBottom: 14 }}
                >
                  <View style={{ 
                    backgroundColor: tc.surface, 
                    borderWidth: 1, 
                    borderColor: tc.cardBorder, 
                    borderRadius: 16, 
                    padding: 20 
                  }}>
                    {/* Header */}
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text style={{ fontSize: 18, marginRight: 8 }}>{insight.icon}</Text>
                        <Text style={{ color: tc.textMuted, fontSize: 10, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase' }}>
                          {insight.category}
                        </Text>
                      </View>
                      <Text style={{ color: conf.color, fontSize: 10, fontWeight: '700' }}>
                        {conf.text}
                      </Text>
                    </View>
                    
                    {/* Title */}
                    <Text style={{ color: tc.text, fontSize: 17, fontWeight: '800', marginBottom: 6 }}>
                      {insight.title}
                    </Text>
                    
                    {/* Description */}
                    <Text style={{ color: tc.textSecondary, fontSize: 13, lineHeight: 20 }}>
                      {insight.description}
                    </Text>
                    
                    {/* Sample size */}
                    <Text style={{ color: tc.textMuted, fontSize: 11, marginTop: 10 }}>
                      📊 Based on {insight.sampleSize} data points
                    </Text>
                  </View>
                </Animated.View>
              );
            })}

            {/* Trading Guardian Suggestion - only after behavior insights */}
            {insights.some(i => ['revenge_cost', 'fomo_cost', 'stop_loss_moved'].includes(i.id)) && (
              <Animated.View entering={FadeInDown.delay(insights.length * 80 + 100)}>
                <View style={{ 
                  backgroundColor: `${tc.accent}08`, 
                  borderWidth: 1, 
                  borderColor: `${tc.accent}25`, 
                  borderRadius: 16, 
                  padding: 20,
                  marginTop: 8,
                }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                    <Text style={{ fontSize: 18, marginRight: 8 }}>🛡️</Text>
                    <Text style={{ color: tc.accent, fontSize: 10, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase' }}>
                      Trading Guardian
                    </Text>
                  </View>
                  <Text style={{ color: tc.textSecondary, fontSize: 13, lineHeight: 20 }}>
                    See these patterns? Trading Guardian locks your settings so you physically can't break your rules. Make discipline automatic.
                  </Text>
                  <Text style={{ color: tc.accent, fontSize: 12, fontWeight: '700', marginTop: 8 }}>
                    Learn more →
                  </Text>
                </View>
              </Animated.View>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
