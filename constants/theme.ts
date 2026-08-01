export const Colors = {
  primary: '#22d3ee',
  primaryDark: '#0891b2',
  accent: '#a78bfa',
  accentDark: '#7c3aed',
  success: '#10b981',
  successLight: '#34d399',
  loss: '#ef4444',
  lossLight: '#f87171',
  background: '#0a0a0f',
  card: 'rgba(255,255,255,0.03)',
  cardBorder: 'rgba(255,255,255,0.08)',
  text: '#e4e4e7',
  textSecondary: '#a1a1aa',
  textMuted: '#71717a',
  surface: '#18181b',
  surfaceLight: '#27272a',
} as const;

export const Fonts = {
  inter: 'Inter',
  interBold: 'Inter-Bold',
  interSemiBold: 'Inter-SemiBold',
  interMedium: 'Inter-Medium',
  mono: 'JetBrainsMono',
  monoBold: 'JetBrainsMono-Bold',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
} as const;

export const MoodEmojis = ['😫', '😟', '😐', '🙂', '😄'] as const;
export const SleepEmojis = ['😴', '🥱', '😑', '😊', '⚡'] as const;
export const ConfidenceEmojis = ['😰', '😕', '🤔', '💪', '🔥'] as const;

export const GradeColors: Record<string, string> = {
  'A+': '#10b981',
  'A': '#10b981',
  'A-': '#34d399',
  'B+': '#22d3ee',
  'B': '#22d3ee',
  'C': '#f59e0b',
  'D': '#f97316',
  'F': '#ef4444',
};
