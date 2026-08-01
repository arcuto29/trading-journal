import React, { useState } from 'react';
import { View, Text, ScrollView, Image, Pressable, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import type { Tag } from '@/types/journal';

interface ExtrasData {
  screenshots: string[];
  selectedTags: string[];
}

interface ExtrasCardProps {
  data: ExtrasData;
  onChange: (data: ExtrasData) => void;
  availableTags: Tag[];
}

export function ExtrasCard({ data, onChange, availableTags }: ExtrasCardProps) {
  const pickImages = async () => {
    if (data.screenshots.length >= 5) {
      Alert.alert('Limit Reached', 'Maximum 5 screenshots per entry.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: 5 - data.screenshots.length,
      quality: 0.8,
    });

    if (!result.canceled) {
      const newScreenshots = [
        ...data.screenshots,
        ...result.assets.map((a) => a.uri),
      ].slice(0, 5);
      onChange({ ...data, screenshots: newScreenshots });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  const removeScreenshot = (index: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const newScreenshots = data.screenshots.filter((_, i) => i !== index);
    onChange({ ...data, screenshots: newScreenshots });
  };

  const toggleTag = (tagId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const isSelected = data.selectedTags.includes(tagId);
    const newTags = isSelected
      ? data.selectedTags.filter((id) => id !== tagId)
      : [...data.selectedTags, tagId];
    onChange({ ...data, selectedTags: newTags });
  };

  return (
    <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
      <View className="px-1 pb-8">
        <View className="mb-6">
          <Text className="text-amber-400 text-xs font-inter-bold uppercase tracking-wider mb-1">
            Extras
          </Text>
          <Text className="text-white text-2xl font-inter-bold">
            Add More Context
          </Text>
          <Text className="text-dark-600 text-sm mt-1">
            Screenshots and tags. All optional.
          </Text>
        </View>

        {/* Screenshots Section */}
        <View className="mb-6">
          <Text className="text-dark-900 text-base font-inter-medium mb-3">
            📸 Screenshots ({data.screenshots.length}/5)
          </Text>
          
          <View className="flex-row flex-wrap">
            {data.screenshots.map((uri, index) => (
              <View key={index} className="w-[30%] aspect-square mr-2 mb-2 rounded-xl overflow-hidden">
                <Image source={{ uri }} className="w-full h-full" />
                <Pressable
                  onPress={() => removeScreenshot(index)}
                  className="absolute top-1 right-1 w-6 h-6 bg-dark/80 rounded-full items-center justify-center"
                >
                  <Ionicons name="close" size={14} color="#fff" />
                </Pressable>
              </View>
            ))}
            
            {data.screenshots.length < 5 && (
              <Pressable
                onPress={pickImages}
                className="w-[30%] aspect-square mr-2 mb-2 rounded-xl border-2 border-dashed border-dark-400 items-center justify-center active:opacity-70"
              >
                <Ionicons name="add" size={28} color="#71717a" />
                <Text className="text-dark-600 text-xs mt-1">Add</Text>
              </Pressable>
            )}
          </View>
        </View>

        {/* Tags Section */}
        <View>
          <Text className="text-dark-900 text-base font-inter-medium mb-3">
            🏷️ Tags
          </Text>
          <View className="flex-row flex-wrap">
            {availableTags.map((tag) => {
              const isSelected = data.selectedTags.includes(tag.id);
              return (
                <Pressable
                  key={tag.id}
                  onPress={() => toggleTag(tag.id)}
                  className={`px-3 py-2 rounded-lg mr-2 mb-2 border ${
                    isSelected
                      ? 'bg-primary/20 border-primary'
                      : 'bg-dark-50 border-card'
                  }`}
                >
                  <Text
                    className={`text-sm font-inter-medium ${
                      isSelected ? 'text-primary' : 'text-dark-700'
                    }`}
                  >
                    {tag.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
