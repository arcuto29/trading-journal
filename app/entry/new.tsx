import React, { useState, useEffect } from 'react';
import { View, Text, Pressable, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { PreSessionCard } from '@/components/journal/PreSessionCard';
import { PostSessionCard } from '@/components/journal/PostSessionCard';
import { ReflectionCard } from '@/components/journal/ReflectionCard';
import { ExtrasCard } from '@/components/journal/ExtrasCard';
import { createEntry } from '@/lib/entries';
import { updateStreak } from '@/lib/streaks';
import { getAllTags } from '@/lib/tags';
import { useTheme } from '@/lib/ThemeContext';
import type { Tag } from '@/types/journal';

const TOTAL_STEPS = 4;

export default function NewEntryScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const tc = theme.colors;
  const [currentStep, setCurrentStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [availableTags, setAvailableTags] = useState<Tag[]>([]);
  
  const progressWidth = useSharedValue(25);

  const [preSession, setPreSession] = useState({
    sleepRating: 0,
    moodRating: 0,
    confidenceRating: 0,
    hasPlan: '',
    maxTrades: 5,
    maxLoss: '',
  });

  const [postSession, setPostSession] = useState({
    tradeCount: 0,
    netPnL: '',
    followedPlan: '',
    revengeTrade: false,
    overtrade: false,
    fomo: false,
    movedStopLoss: false,
  });

  const [reflection, setReflection] = useState({
    bestDecision: '',
    biggestMistake: '',
    ruleBreakTrigger: '',
    improveTomorrow: '',
  });

  const [extras, setExtras] = useState({
    screenshots: [] as string[],
    selectedTags: [] as string[],
  });

  useEffect(() => { loadTags(); }, []);

  useEffect(() => {
    progressWidth.value = withSpring(((currentStep + 1) / TOTAL_STEPS) * 100, { damping: 20 });
  }, [currentStep]);

  const loadTags = async () => {
    const tags = await getAllTags();
    setAvailableTags(tags);
  };

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progressWidth.value}%`,
  }));

  const goNext = () => {
    if (currentStep < TOTAL_STEPS - 1) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setCurrentStep(currentStep + 1);
    }
  };

  const goPrev = () => {
    if (currentStep > 0) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    try {
      await createEntry({
        sleepRating: preSession.sleepRating || undefined,
        moodRating: preSession.moodRating || undefined,
        confidenceRating: preSession.confidenceRating || undefined,
        hasPlan: preSession.hasPlan || undefined,
        maxTrades: preSession.maxTrades || undefined,
        maxLoss: preSession.maxLoss ? parseFloat(preSession.maxLoss) : undefined,
        tradeCount: postSession.tradeCount || undefined,
        netPnL: postSession.netPnL ? parseFloat(postSession.netPnL) : undefined,
        followedPlan: postSession.followedPlan || undefined,
        revengeTrade: postSession.revengeTrade,
        overtrade: postSession.overtrade,
        fomo: postSession.fomo,
        movedStopLoss: postSession.movedStopLoss,
        bestDecision: reflection.bestDecision || undefined,
        biggestMistake: reflection.biggestMistake || undefined,
        ruleBreakTrigger: reflection.ruleBreakTrigger || undefined,
        improveTomorrow: reflection.improveTomorrow || undefined,
        screenshots: extras.screenshots.length > 0 ? extras.screenshots : undefined,
        tags: extras.selectedTags.length > 0 ? extras.selectedTags : undefined,
      });
      
      await updateStreak();
      router.back();
    } catch (error) {
      Alert.alert('Error', 'Failed to save entry. Please try again.');
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const hasData = preSession.sleepRating > 0 || preSession.moodRating > 0 || 
                    postSession.netPnL !== '' || postSession.tradeCount > 0;
    
    if (hasData) {
      Alert.alert(
        'Discard Entry?',
        'You have unsaved data. Are you sure?',
        [
          { text: 'Keep Editing', style: 'cancel' },
          { text: 'Discard', style: 'destructive', onPress: () => router.back() },
        ]
      );
    } else {
      router.back();
    }
  };

  const stepLabels = ['Pre-Session', 'Post-Session', 'Reflection', 'Extras'];

  const renderCard = () => {
    switch (currentStep) {
      case 0: return <PreSessionCard data={preSession} onChange={setPreSession} />;
      case 1: return <PostSessionCard data={postSession} onChange={setPostSession} />;
      case 2: return <ReflectionCard data={reflection} onChange={setReflection} />;
      case 3: return <ExtrasCard data={extras} onChange={setExtras} availableTags={availableTags} />;
      default: return null;
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tc.background }}>
      {/* Top Bar */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 12 }}>
        <Pressable onPress={handleClose} style={{ padding: 8 }}>
          <Ionicons name="close" size={24} color={tc.textSecondary} />
        </Pressable>
        
        {/* Step Dots */}
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          {stepLabels.map((_, index) => (
            <View 
              key={index}
              style={{
                width: index === currentStep ? 20 : 8,
                height: 8,
                borderRadius: 4,
                marginHorizontal: 3,
                backgroundColor: index === currentStep ? tc.primary : index < currentStep ? `${tc.primary}60` : tc.surfaceLight,
              }}
            />
          ))}
        </View>

        <Pressable
          onPress={currentStep < TOTAL_STEPS - 1 ? goNext : undefined}
          style={{ padding: 8 }}
        >
          <Text style={{ color: tc.primary, fontSize: 13, fontWeight: '700' }}>
            {currentStep < TOTAL_STEPS - 1 ? 'Skip' : ''}
          </Text>
        </Pressable>
      </View>

      {/* Progress Bar */}
      <View style={{ paddingHorizontal: 20, marginBottom: 8 }}>
        <View style={{ height: 3, backgroundColor: tc.surfaceLight, borderRadius: 2, overflow: 'hidden' }}>
          <Animated.View
            style={[{ height: '100%', backgroundColor: tc.primary, borderRadius: 2 }, progressStyle]}
          />
        </View>
      </View>

      {/* Card Content */}
      <View style={{ flex: 1, paddingHorizontal: 20 }}>
        {renderCard()}
      </View>

      {/* Bottom Navigation */}
      <View style={{ paddingHorizontal: 20, paddingBottom: 16, paddingTop: 8, borderTopWidth: 1, borderTopColor: tc.cardBorder }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          {currentStep > 0 ? (
            <Pressable
              onPress={goPrev}
              style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 12 }}
            >
              <Ionicons name="chevron-back" size={18} color={tc.textSecondary} />
              <Text style={{ color: tc.textSecondary, fontSize: 14, fontWeight: '700', marginLeft: 4 }}>Back</Text>
            </Pressable>
          ) : (
            <View />
          )}

          {currentStep < TOTAL_STEPS - 1 ? (
            <Pressable
              onPress={goNext}
              style={{ 
                flexDirection: 'row', 
                alignItems: 'center', 
                backgroundColor: tc.primary, 
                paddingVertical: 14, 
                paddingHorizontal: 24, 
                borderRadius: 14,
                shadowColor: tc.primary,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 6,
              }}
            >
              <Text style={{ color: tc.background, fontSize: 14, fontWeight: '800', marginRight: 4 }}>Next</Text>
              <Ionicons name="chevron-forward" size={18} color={tc.background} />
            </Pressable>
          ) : (
            <Pressable
              onPress={handleSave}
              disabled={saving}
              style={{ 
                flexDirection: 'row', 
                alignItems: 'center', 
                backgroundColor: tc.success, 
                paddingVertical: 14, 
                paddingHorizontal: 24, 
                borderRadius: 14,
                opacity: saving ? 0.5 : 1,
                shadowColor: tc.success,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 6,
              }}
            >
              <Ionicons name="checkmark-circle" size={18} color="#fff" />
              <Text style={{ color: '#fff', fontSize: 14, fontWeight: '800', marginLeft: 6 }}>
                {saving ? 'Saving...' : 'Save Entry'}
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}
