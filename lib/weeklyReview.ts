import { format, startOfWeek, endOfWeek, subWeeks } from 'date-fns';
import { getDatabase } from './database';
import { calculateGrade } from './grading';
import type { Grade } from '@/types/journal';

export interface WeeklyReviewData {
  weekStart: string;
  weekEnd: string;
  netPnL: number;
  totalTrades: number;
  winRate: number;
  bestDay: { date: string; pnl: number };
  worstDay: { date: string; pnl: number };
  avgMood: number;
  avgSleep: number;
  rulesFollowedPct: number;
  totalEntries: number;
  mostCommonViolation: string;
  weekGrade: Grade;
  aiFocus: string;
  comparedToLastWeek: {
    pnlChange: number;
    winRateChange: number;
    better: boolean;
  } | null;
}

export async function generateWeeklyReview(weekOffset: number = 0): Promise<WeeklyReviewData | null> {
  const db = await getDatabase();
  const now = new Date();
  const targetWeek = weekOffset === 0 ? now : subWeeks(now, weekOffset);
  
  const weekStart = format(startOfWeek(targetWeek, { weekStartsOn: 1 }), 'yyyy-MM-dd');
  const weekEnd = format(endOfWeek(targetWeek, { weekStartsOn: 1 }), 'yyyy-MM-dd');
  
  const entries = await db.getAllAsync<any>(
    `SELECT * FROM entries WHERE date >= ? AND date <= ? ORDER BY date`,
    [weekStart, weekEnd]
  );

  if (entries.length === 0) return null;

  // Net P&L
  const netPnL = entries.reduce((sum: number, e: any) => sum + (e.net_pnl ?? 0), 0);
  
  // Total trades
  const totalTrades = entries.reduce((sum: number, e: any) => sum + (e.trade_count ?? 0), 0);
  
  // Win rate
  const daysWithPnl = entries.filter((e: any) => e.net_pnl != null);
  const winDays = daysWithPnl.filter((e: any) => e.net_pnl > 0).length;
  const winRate = daysWithPnl.length > 0 ? (winDays / daysWithPnl.length) * 100 : 0;
  
  // Best/worst day
  const sortedByPnl = [...daysWithPnl].sort((a: any, b: any) => b.net_pnl - a.net_pnl);
  const bestDay = sortedByPnl[0] ? { date: sortedByPnl[0].date, pnl: sortedByPnl[0].net_pnl } : { date: '', pnl: 0 };
  const worstDay = sortedByPnl[sortedByPnl.length - 1] ? { date: sortedByPnl[sortedByPnl.length - 1].date, pnl: sortedByPnl[sortedByPnl.length - 1].net_pnl } : { date: '', pnl: 0 };
  
  // Average mood & sleep
  const moodEntries = entries.filter((e: any) => e.mood_rating != null);
  const avgMood = moodEntries.length > 0 ? moodEntries.reduce((s: number, e: any) => s + e.mood_rating, 0) / moodEntries.length : 0;
  
  const sleepEntries = entries.filter((e: any) => e.sleep_rating != null);
  const avgSleep = sleepEntries.length > 0 ? sleepEntries.reduce((s: number, e: any) => s + e.sleep_rating, 0) / sleepEntries.length : 0;
  
  // Rules followed %
  const planEntries = entries.filter((e: any) => e.followed_plan != null);
  const followedCount = planEntries.filter((e: any) => e.followed_plan === 'yes').length;
  const rulesFollowedPct = planEntries.length > 0 ? (followedCount / planEntries.length) * 100 : 0;
  
  // Most common violation
  const violations: Record<string, number> = { revenge: 0, overtrade: 0, fomo: 0, stopLoss: 0 };
  entries.forEach((e: any) => {
    if (e.revenge_trade) violations.revenge++;
    if (e.overtrade) violations.overtrade++;
    if (e.fomo) violations.fomo++;
    if (e.moved_stop_loss) violations.stopLoss++;
  });
  const maxViolation = Object.entries(violations).sort((a, b) => b[1] - a[1])[0];
  const violationLabels: Record<string, string> = {
    revenge: 'Revenge Trading',
    overtrade: 'Overtrading',
    fomo: 'FOMO',
    stopLoss: 'Moving Stop Loss',
  };
  const mostCommonViolation = maxViolation[1] > 0 ? violationLabels[maxViolation[0]] : 'None';
  
  // Week grade (average of all daily grades)
  const gradeValues: Record<string, number> = { 'A+': 8, 'A': 7, 'A-': 6, 'B+': 5, 'B': 4, 'C': 3, 'D': 2, 'F': 1 };
  const gradeEntries = entries.filter((e: any) => e.grade != null);
  let weekGrade: Grade = 'B';
  if (gradeEntries.length > 0) {
    const avgGradeVal = gradeEntries.reduce((s: number, e: any) => s + (gradeValues[e.grade] ?? 4), 0) / gradeEntries.length;
    if (avgGradeVal >= 7.5) weekGrade = 'A+';
    else if (avgGradeVal >= 6.5) weekGrade = 'A';
    else if (avgGradeVal >= 5.5) weekGrade = 'A-';
    else if (avgGradeVal >= 4.5) weekGrade = 'B+';
    else if (avgGradeVal >= 3.5) weekGrade = 'B';
    else if (avgGradeVal >= 2.5) weekGrade = 'C';
    else if (avgGradeVal >= 1.5) weekGrade = 'D';
    else weekGrade = 'F';
  }
  
  // AI Focus suggestion
  let aiFocus = 'Keep journaling consistently.';
  if (mostCommonViolation !== 'None') {
    aiFocus = `Focus on eliminating ${mostCommonViolation.toLowerCase()}. It was your biggest weakness this week.`;
  } else if (winRate < 50) {
    aiFocus = 'Focus on trade selection. Quality setups only.';
  } else if (rulesFollowedPct < 80) {
    aiFocus = 'Discipline was inconsistent. Write your rules down and read them before each session.';
  } else {
    aiFocus = 'Great week! Maintain this consistency. Don\'t change what\'s working.';
  }

  // Compare to last week
  let comparedToLastWeek = null;
  const prevWeekStart = format(startOfWeek(subWeeks(targetWeek, 1), { weekStartsOn: 1 }), 'yyyy-MM-dd');
  const prevWeekEnd = format(endOfWeek(subWeeks(targetWeek, 1), { weekStartsOn: 1 }), 'yyyy-MM-dd');
  const prevEntries = await db.getAllAsync<any>(
    `SELECT * FROM entries WHERE date >= ? AND date <= ?`,
    [prevWeekStart, prevWeekEnd]
  );
  
  if (prevEntries.length > 0) {
    const prevNetPnL = prevEntries.reduce((s: number, e: any) => s + (e.net_pnl ?? 0), 0);
    const prevWithPnl = prevEntries.filter((e: any) => e.net_pnl != null);
    const prevWins = prevWithPnl.filter((e: any) => e.net_pnl > 0).length;
    const prevWinRate = prevWithPnl.length > 0 ? (prevWins / prevWithPnl.length) * 100 : 0;
    
    comparedToLastWeek = {
      pnlChange: netPnL - prevNetPnL,
      winRateChange: winRate - prevWinRate,
      better: netPnL > prevNetPnL,
    };
  }

  return {
    weekStart,
    weekEnd,
    netPnL,
    totalTrades,
    winRate,
    bestDay,
    worstDay,
    avgMood,
    avgSleep,
    rulesFollowedPct,
    totalEntries: entries.length,
    mostCommonViolation,
    weekGrade,
    aiFocus,
    comparedToLastWeek,
  };
}
