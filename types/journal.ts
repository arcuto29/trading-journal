export type Grade = 'A+' | 'A' | 'A-' | 'B+' | 'B' | 'C' | 'D' | 'F';

export type FollowPlan = 'yes' | 'mostly' | 'no';
export type HasPlan = 'yes' | 'sort-of' | 'no';

export interface PreSession {
  sleepRating: number; // 1-5
  moodRating: number; // 1-5
  confidenceRating: number; // 1-5
  hasPlan: HasPlan;
  maxTrades: number;
  maxLoss: number;
}

export interface PostSession {
  tradeCount: number;
  netPnL: number;
  followedPlan: FollowPlan;
  revengeTrade: boolean;
  overtrade: boolean;
  fomo: boolean;
  movedStopLoss: boolean;
}

export interface Reflection {
  bestDecision: string;
  biggestMistake: string;
  ruleBreakTrigger: string;
  improveTomorrow: string;
}

export interface JournalEntry {
  id: string;
  date: string; // ISO date string
  createdAt: string;
  updatedAt: string;
  
  // Pre-session
  sleepRating?: number;
  moodRating?: number;
  confidenceRating?: number;
  hasPlan?: HasPlan;
  maxTrades?: number;
  maxLoss?: number;
  
  // Post-session
  tradeCount?: number;
  netPnL?: number;
  followedPlan?: FollowPlan;
  revengeTrade?: boolean;
  overtrade?: boolean;
  fomo?: boolean;
  movedStopLoss?: boolean;
  
  // Reflection
  bestDecision?: string;
  biggestMistake?: string;
  ruleBreakTrigger?: string;
  improveTomorrow?: string;
  
  // Extras
  voiceNotePath?: string;
  screenshots?: string[]; // file paths
  tags?: string[];
  
  // Auto-generated
  grade?: Grade;
  marketSession?: 'pre-market' | 'regular' | 'after-hours';
  dayOfWeek?: string;
}

export interface Tag {
  id: string;
  name: string;
  isDefault: boolean;
  createdAt: string;
}

export interface Achievement {
  id: string;
  key: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: string;
}

export interface WeeklyReview {
  id: string;
  weekStart: string;
  weekEnd: string;
  netPnL: number;
  totalTrades: number;
  winRate: number;
  bestDay: string;
  worstDay: string;
  avgMood: number;
  avgSleep: number;
  rulesFollowedPct: number;
  mostCommonViolation: string;
  weekGrade: Grade;
  aiFocus: string;
  userReflection?: string;
  createdAt: string;
}

export interface DayStats {
  date: string;
  pnl: number;
  grade?: Grade;
  tradeCount: number;
  rulesFollowed: boolean;
}
