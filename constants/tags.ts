export const DEFAULT_TAGS = [
  'Scalp',
  'Swing',
  'Breakout',
  'Reversal',
  'News play',
  'Trend follow',
  'Mean reversion',
  'Revenge',
  'FOMO',
  'Oversize',
  'Perfect execution',
  'Reduced size',
  'Skipped',
] as const;

export type DefaultTag = typeof DEFAULT_TAGS[number];
