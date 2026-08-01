/**
 * Premium Theme System - matching Trading Guardian's theme approach
 * Multiple visually distinct dark themes that feel premium and unique
 */

export interface AppTheme {
  id: string;
  name: string;
  description: string;
  preview: string; // emoji or color hint
  colors: {
    primary: string;
    primaryDark: string;
    primaryLight: string;
    accent: string;
    accentDark: string;
    success: string;
    successLight: string;
    loss: string;
    lossLight: string;
    background: string;
    backgroundSecondary: string;
    card: string;
    cardBorder: string;
    surface: string;
    surfaceLight: string;
    text: string;
    textSecondary: string;
    textMuted: string;
    tabBar: string;
    tabBarBorder: string;
    gradientStart: string;
    gradientEnd: string;
  };
}

export const THEMES: Record<string, AppTheme> = {
  nebula: {
    id: 'nebula',
    name: 'Nebula',
    description: 'Cyan & purple. The signature Priisma look.',
    preview: '🌌',
    colors: {
      primary: '#22d3ee',
      primaryDark: '#0891b2',
      primaryLight: '#67e8f9',
      accent: '#a78bfa',
      accentDark: '#7c3aed',
      success: '#10b981',
      successLight: '#34d399',
      loss: '#ef4444',
      lossLight: '#f87171',
      background: '#0a0a0f',
      backgroundSecondary: '#0f0f18',
      card: 'rgba(255,255,255,0.03)',
      cardBorder: 'rgba(255,255,255,0.08)',
      surface: '#18181b',
      surfaceLight: '#27272a',
      text: '#e4e4e7',
      textSecondary: '#a1a1aa',
      textMuted: '#71717a',
      tabBar: '#0a0a0f',
      tabBarBorder: 'rgba(255,255,255,0.05)',
      gradientStart: '#22d3ee',
      gradientEnd: '#a78bfa',
    },
  },
  midnight: {
    id: 'midnight',
    name: 'Midnight',
    description: 'Deep blue. Clean and focused.',
    preview: '🌑',
    colors: {
      primary: '#3b82f6',
      primaryDark: '#1d4ed8',
      primaryLight: '#60a5fa',
      accent: '#6366f1',
      accentDark: '#4f46e5',
      success: '#10b981',
      successLight: '#34d399',
      loss: '#ef4444',
      lossLight: '#f87171',
      background: '#080b14',
      backgroundSecondary: '#0c1120',
      card: 'rgba(59,130,246,0.04)',
      cardBorder: 'rgba(59,130,246,0.12)',
      surface: '#111827',
      surfaceLight: '#1f2937',
      text: '#f1f5f9',
      textSecondary: '#94a3b8',
      textMuted: '#64748b',
      tabBar: '#080b14',
      tabBarBorder: 'rgba(59,130,246,0.1)',
      gradientStart: '#3b82f6',
      gradientEnd: '#6366f1',
    },
  },
  ember: {
    id: 'ember',
    name: 'Ember',
    description: 'Warm orange & gold. High energy.',
    preview: '🔥',
    colors: {
      primary: '#f59e0b',
      primaryDark: '#d97706',
      primaryLight: '#fbbf24',
      accent: '#f97316',
      accentDark: '#ea580c',
      success: '#22c55e',
      successLight: '#4ade80',
      loss: '#ef4444',
      lossLight: '#f87171',
      background: '#0c0a08',
      backgroundSecondary: '#120f0a',
      card: 'rgba(245,158,11,0.04)',
      cardBorder: 'rgba(245,158,11,0.12)',
      surface: '#1c1917',
      surfaceLight: '#292524',
      text: '#fef3c7',
      textSecondary: '#d6d3d1',
      textMuted: '#78716c',
      tabBar: '#0c0a08',
      tabBarBorder: 'rgba(245,158,11,0.1)',
      gradientStart: '#f59e0b',
      gradientEnd: '#f97316',
    },
  },
  matrix: {
    id: 'matrix',
    name: 'Matrix',
    description: 'Terminal green. For the hackers.',
    preview: '💚',
    colors: {
      primary: '#22c55e',
      primaryDark: '#16a34a',
      primaryLight: '#4ade80',
      accent: '#10b981',
      accentDark: '#059669',
      success: '#22c55e',
      successLight: '#4ade80',
      loss: '#ef4444',
      lossLight: '#f87171',
      background: '#050a05',
      backgroundSecondary: '#081208',
      card: 'rgba(34,197,94,0.04)',
      cardBorder: 'rgba(34,197,94,0.1)',
      surface: '#0a1a0a',
      surfaceLight: '#132613',
      text: '#dcfce7',
      textSecondary: '#86efac',
      textMuted: '#4ade80',
      tabBar: '#050a05',
      tabBarBorder: 'rgba(34,197,94,0.08)',
      gradientStart: '#22c55e',
      gradientEnd: '#10b981',
    },
  },
  ocean: {
    id: 'ocean',
    name: 'Ocean',
    description: 'Teal & sea green. Calm and collected.',
    preview: '🌊',
    colors: {
      primary: '#14b8a6',
      primaryDark: '#0d9488',
      primaryLight: '#2dd4bf',
      accent: '#06b6d4',
      accentDark: '#0891b2',
      success: '#10b981',
      successLight: '#34d399',
      loss: '#f43f5e',
      lossLight: '#fb7185',
      background: '#050d0d',
      backgroundSecondary: '#081414',
      card: 'rgba(20,184,166,0.04)',
      cardBorder: 'rgba(20,184,166,0.1)',
      surface: '#0f1d1d',
      surfaceLight: '#1a2e2e',
      text: '#ccfbf1',
      textSecondary: '#99f6e4',
      textMuted: '#5eead4',
      tabBar: '#050d0d',
      tabBarBorder: 'rgba(20,184,166,0.08)',
      gradientStart: '#14b8a6',
      gradientEnd: '#06b6d4',
    },
  },
  royal: {
    id: 'royal',
    name: 'Royal',
    description: 'Rich purple & gold. Luxurious.',
    preview: '👑',
    colors: {
      primary: '#a855f7',
      primaryDark: '#9333ea',
      primaryLight: '#c084fc',
      accent: '#eab308',
      accentDark: '#ca8a04',
      success: '#10b981',
      successLight: '#34d399',
      loss: '#ef4444',
      lossLight: '#f87171',
      background: '#0a0610',
      backgroundSecondary: '#0f0a18',
      card: 'rgba(168,85,247,0.04)',
      cardBorder: 'rgba(168,85,247,0.12)',
      surface: '#1a0f2e',
      surfaceLight: '#2a1f3e',
      text: '#f3e8ff',
      textSecondary: '#d8b4fe',
      textMuted: '#a78bfa',
      tabBar: '#0a0610',
      tabBarBorder: 'rgba(168,85,247,0.08)',
      gradientStart: '#a855f7',
      gradientEnd: '#eab308',
    },
  },
  stealth: {
    id: 'stealth',
    name: 'Stealth',
    description: 'Monochrome. Minimal distraction.',
    preview: '⚫',
    colors: {
      primary: '#e4e4e7',
      primaryDark: '#a1a1aa',
      primaryLight: '#f4f4f5',
      accent: '#71717a',
      accentDark: '#52525b',
      success: '#10b981',
      successLight: '#34d399',
      loss: '#ef4444',
      lossLight: '#f87171',
      background: '#09090b',
      backgroundSecondary: '#0f0f11',
      card: 'rgba(255,255,255,0.03)',
      cardBorder: 'rgba(255,255,255,0.06)',
      surface: '#18181b',
      surfaceLight: '#27272a',
      text: '#fafafa',
      textSecondary: '#a1a1aa',
      textMuted: '#52525b',
      tabBar: '#09090b',
      tabBarBorder: 'rgba(255,255,255,0.04)',
      gradientStart: '#e4e4e7',
      gradientEnd: '#71717a',
    },
  },
  bloodmoon: {
    id: 'bloodmoon',
    name: 'Blood Moon',
    description: 'Dark red. Aggressive edge.',
    preview: '🔴',
    colors: {
      primary: '#dc2626',
      primaryDark: '#b91c1c',
      primaryLight: '#f87171',
      accent: '#f97316',
      accentDark: '#ea580c',
      success: '#22c55e',
      successLight: '#4ade80',
      loss: '#ef4444',
      lossLight: '#f87171',
      background: '#0a0505',
      backgroundSecondary: '#120808',
      card: 'rgba(220,38,38,0.04)',
      cardBorder: 'rgba(220,38,38,0.12)',
      surface: '#1c0f0f',
      surfaceLight: '#2d1515',
      text: '#fef2f2',
      textSecondary: '#fca5a5',
      textMuted: '#f87171',
      tabBar: '#0a0505',
      tabBarBorder: 'rgba(220,38,38,0.08)',
      gradientStart: '#dc2626',
      gradientEnd: '#f97316',
    },
  },
};

export const DEFAULT_THEME_ID = 'nebula';

export function getTheme(id: string): AppTheme {
  return THEMES[id] || THEMES[DEFAULT_THEME_ID];
}

export function getAllThemes(): AppTheme[] {
  return Object.values(THEMES);
}
