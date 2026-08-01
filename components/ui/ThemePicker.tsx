import React from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/lib/ThemeContext';
import { getAllThemes, type AppTheme } from '@/lib/themes';

export function ThemePicker() {
  const { themeId, setThemeId, theme } = useTheme();
  const allThemes = getAllThemes();

  const handleSelect = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setThemeId(id);
  };

  return (
    <View>
      <Text className="text-xs font-inter-bold uppercase tracking-wider mb-3"
        style={{ color: theme.colors.textMuted }}>
        Theme
      </Text>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingRight: 20 }}
      >
        {allThemes.map((t) => {
          const isActive = themeId === t.id;
          return (
            <Pressable
              key={t.id}
              onPress={() => handleSelect(t.id)}
              className="mr-3 active:opacity-80"
              style={{ width: 110 }}
            >
              <View
                className="rounded-2xl p-3 border-2 items-center"
                style={{
                  backgroundColor: t.colors.background,
                  borderColor: isActive ? t.colors.primary : t.colors.cardBorder,
                }}
              >
                {/* Color preview circles */}
                <View className="flex-row mb-2">
                  <View
                    className="w-5 h-5 rounded-full mr-1"
                    style={{ backgroundColor: t.colors.primary }}
                  />
                  <View
                    className="w-5 h-5 rounded-full mr-1"
                    style={{ backgroundColor: t.colors.accent }}
                  />
                  <View
                    className="w-5 h-5 rounded-full"
                    style={{ backgroundColor: t.colors.surface }}
                  />
                </View>
                
                {/* Theme preview bar */}
                <View 
                  className="w-full h-8 rounded-lg mb-2 overflow-hidden"
                  style={{ backgroundColor: t.colors.surface }}
                >
                  <View 
                    className="h-full rounded-lg"
                    style={{ 
                      width: '60%',
                      backgroundColor: t.colors.primary,
                      opacity: 0.3,
                    }}
                  />
                </View>

                <Text className="text-xs font-inter-bold" style={{ color: t.colors.text }}>
                  {t.preview} {t.name}
                </Text>
                
                {isActive && (
                  <View className="absolute top-2 right-2">
                    <Ionicons name="checkmark-circle" size={16} color={t.colors.primary} />
                  </View>
                )}
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
