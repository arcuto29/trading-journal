import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppTheme, getTheme, DEFAULT_THEME_ID } from './themes';

interface ThemeContextType {
  theme: AppTheme;
  themeId: string;
  setThemeId: (id: string) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: getTheme(DEFAULT_THEME_ID),
  themeId: DEFAULT_THEME_ID,
  setThemeId: () => {},
});

const THEME_STORAGE_KEY = '@trading_journal_theme';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeId, setThemeIdState] = useState(DEFAULT_THEME_ID);
  const [theme, setTheme] = useState(getTheme(DEFAULT_THEME_ID));

  useEffect(() => {
    // Load saved theme on mount
    loadSavedTheme();
  }, []);

  const loadSavedTheme = async () => {
    try {
      const saved = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (saved) {
        setThemeIdState(saved);
        setTheme(getTheme(saved));
      }
    } catch (e) {
      // Fallback to default
    }
  };

  const setThemeId = async (id: string) => {
    setThemeIdState(id);
    setTheme(getTheme(id));
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, id);
    } catch (e) {
      // Silently fail
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, themeId, setThemeId }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextType {
  return useContext(ThemeContext);
}
