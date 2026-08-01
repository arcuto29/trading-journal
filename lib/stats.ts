import { getDatabase } from './database';
import { format, subDays, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns';
import type { Grade, DayStats } from '@/types/journal';

export interface OverviewStats {
  totalEntries: number;
  totalPnL: number;
  winRate: number;
  avgPnL: number;
  bestDay: number;
  worstDay: number;
  avgTradesPerDay: number;
  currentStreak: number;
}

export interface GradeDistribution {
  grade: string;
  count: number;
  percentage: number;
}

export interface WeekdayStats {
  day: string;
  avgPnL: number;
  count: number;
}

export async function getOverviewStats(period?: 'week' | 'month' | '30days' | '90days' | 'all'): Promise<OverviewStats> {
  const db = await getDatabase();
  let dateFilter = '';
  const params: any[] = [];
  
  if (period && period !== 'all') {
    const now = new Date();
    let fromDate: string;
    
    switch (period) {
      case 'week':
        fromDate = format(startOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd');
        break;
      case 'month':
        fromDate = format(startOfMonth(now), 'yyyy-MM-dd');
        break;
      case '30days':
        fromDate = format(subDays(now, 30), 'yyyy-MM-dd');
        break;
      case '90days':
        fromDate = format(subDays(now, 90), 'yyyy-MM-dd');
        break;
      default:
        fromDate = '';
    }
    
    if (fromDate) {
      dateFilter = ' WHERE date >= ?';
      params.push(fromDate);
    }
  }
  
  const stats = await db.getFirstAsync<any>(
    `SELECT 
      COUNT(*) as total_entries,
      COALESCE(SUM(net_pnl), 0) as total_pnl,
      COALESCE(AVG(net_pnl), 0) as avg_pnl,
      COALESCE(MAX(net_pnl), 0) as best_day,
      COALESCE(MIN(net_pnl), 0) as worst_day,
      COALESCE(AVG(trade_count), 0) as avg_trades,
      COUNT(CASE WHEN net_pnl > 0 THEN 1 END) as win_days,
      COUNT(CASE WHEN net_pnl IS NOT NULL THEN 1 END) as total_days_with_pnl
    FROM entries${dateFilter}`,
    params
  );

  const streakRow = await db.getFirstAsync<any>('SELECT current_streak FROM streaks LIMIT 1');

  const totalDaysWithPnl = stats?.total_days_with_pnl ?? 0;
  const winDays = stats?.win_days ?? 0;

  return {
    totalEntries: stats?.total_entries ?? 0,
    totalPnL: stats?.total_pnl ?? 0,
    winRate: totalDaysWithPnl > 0 ? (winDays / totalDaysWithPnl) * 100 : 0,
    avgPnL: stats?.avg_pnl ?? 0,
    bestDay: stats?.best_day ?? 0,
    worstDay: stats?.worst_day ?? 0,
    avgTradesPerDay: stats?.avg_trades ?? 0,
    currentStreak: streakRow?.current_streak ?? 0,
  };
}

export async function getGradeDistribution(): Promise<GradeDistribution[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{ grade: string; count: number }>(
    `SELECT grade, COUNT(*) as count FROM entries 
     WHERE grade IS NOT NULL 
     GROUP BY grade 
     ORDER BY grade`
  );
  
  const total = rows.reduce((sum, r) => sum + r.count, 0);
  
  return rows.map(r => ({
    grade: r.grade,
    count: r.count,
    percentage: total > 0 ? (r.count / total) * 100 : 0,
  }));
}

export async function getWeekdayStats(): Promise<WeekdayStats[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{ day_of_week: string; avg_pnl: number; count: number }>(
    `SELECT day_of_week, AVG(net_pnl) as avg_pnl, COUNT(*) as count 
     FROM entries 
     WHERE net_pnl IS NOT NULL AND day_of_week IS NOT NULL
     GROUP BY day_of_week`
  );
  
  const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  return dayOrder.map(day => {
    const row = rows.find(r => r.day_of_week === day);
    return {
      day: day.substring(0, 3),
      avgPnL: row?.avg_pnl ?? 0,
      count: row?.count ?? 0,
    };
  });
}

export async function getDailyPnL(days: number = 30): Promise<DayStats[]> {
  const db = await getDatabase();
  const fromDate = format(subDays(new Date(), days), 'yyyy-MM-dd');
  
  const rows = await db.getAllAsync<any>(
    `SELECT date, net_pnl, grade, trade_count, followed_plan 
     FROM entries 
     WHERE date >= ? AND net_pnl IS NOT NULL
     ORDER BY date ASC`,
    [fromDate]
  );
  
  return rows.map(row => ({
    date: row.date,
    pnl: row.net_pnl,
    grade: row.grade,
    tradeCount: row.trade_count ?? 0,
    rulesFollowed: row.followed_plan === 'yes',
  }));
}

export async function getCumulativePnL(days: number = 90): Promise<{ date: string; cumPnL: number }[]> {
  const dailyData = await getDailyPnL(days);
  let cumulative = 0;
  
  return dailyData.map(day => {
    cumulative += day.pnl;
    return { date: day.date, cumPnL: cumulative };
  });
}

export async function getCalendarData(year: number, month: number): Promise<Map<string, { pnl: number; grade?: Grade }>> {
  const db = await getDatabase();
  const startDate = format(new Date(year, month - 1, 1), 'yyyy-MM-dd');
  const endDate = format(new Date(year, month, 0), 'yyyy-MM-dd');
  
  const rows = await db.getAllAsync<any>(
    `SELECT date, net_pnl, grade FROM entries 
     WHERE date >= ? AND date <= ?
     ORDER BY date`,
    [startDate, endDate]
  );
  
  const map = new Map<string, { pnl: number; grade?: Grade }>();
  for (const row of rows) {
    map.set(row.date, { pnl: row.net_pnl ?? 0, grade: row.grade });
  }
  return map;
}
