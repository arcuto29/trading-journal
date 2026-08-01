import { db } from './db'
import { format, subDays, startOfWeek, startOfMonth } from 'date-fns'
import type { DayStat, GradeDistribution, WeekdayStat } from '@/types'

export async function getOverviewStats(period: 'week' | 'month' | '30d' | '90d' | 'all' = 'all') {
  let dateFilter = ''
  const params: any[] = []
  const now = new Date()

  if (period !== 'all') {
    let from: string
    switch (period) {
      case 'week': from = format(startOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd'); break
      case 'month': from = format(startOfMonth(now), 'yyyy-MM-dd'); break
      case '30d': from = format(subDays(now, 30), 'yyyy-MM-dd'); break
      case '90d': from = format(subDays(now, 90), 'yyyy-MM-dd'); break
    }
    dateFilter = ' WHERE date >= ?'
    params.push(from!)
  }

  const r = await db.get<any>(
    `SELECT COUNT(*) as total, COALESCE(SUM(day_pnl),0) as total_pnl,
     COALESCE(AVG(day_pnl),0) as avg_pnl, COALESCE(MAX(day_pnl),0) as best,
     COALESCE(MIN(day_pnl),0) as worst, COALESCE(AVG(day_trades),0) as avg_trades,
     COUNT(CASE WHEN day_pnl > 0 THEN 1 END) as wins,
     COUNT(CASE WHEN day_pnl IS NOT NULL THEN 1 END) as with_pnl
    FROM (
      SELECT date, SUM(net_pnl) as day_pnl, SUM(trade_count) as day_trades
      FROM entries${dateFilter}
      GROUP BY date
      HAVING day_pnl IS NOT NULL
    )`, ...params
  )

  return {
    totalEntries: r?.total ?? 0,
    totalPnL: r?.total_pnl ?? 0,
    avgPnL: r?.avg_pnl ?? 0,
    bestDay: r?.best ?? 0,
    worstDay: r?.worst ?? 0,
    avgTrades: r?.avg_trades ?? 0,
    winRate: r?.with_pnl > 0 ? (r.wins / r.with_pnl) * 100 : 0,
  }
}

export async function getDailyPnL(days: number = 30): Promise<DayStat[]> {
  const from = format(subDays(new Date(), days), 'yyyy-MM-dd')
  return db.all<DayStat>(
    `SELECT date, SUM(net_pnl) as pnl, MAX(grade) as grade, SUM(trade_count) as trade_count 
     FROM entries
     WHERE date >= ? AND net_pnl IS NOT NULL 
     GROUP BY date
     ORDER BY date ASC`, from
  )
}

export async function getGradeDistribution(): Promise<GradeDistribution[]> {
  const rows = await db.all<{ grade: string; count: number }>(
    `SELECT grade, COUNT(*) as count FROM entries WHERE grade IS NOT NULL GROUP BY grade ORDER BY grade`
  )
  const total = rows.reduce((s, r) => s + r.count, 0)
  return rows.map(r => ({ grade: r.grade, count: r.count, percentage: total > 0 ? (r.count / total) * 100 : 0 }))
}

export async function getWeekdayStats(): Promise<WeekdayStat[]> {
  const rows = await db.all<{ day_of_week: string; avg_pnl: number; count: number }>(
    `SELECT day_of_week, AVG(day_pnl) as avg_pnl, COUNT(*) as count 
     FROM (
       SELECT date, day_of_week, SUM(net_pnl) as day_pnl
       FROM entries
       WHERE net_pnl IS NOT NULL AND day_of_week IS NOT NULL
       GROUP BY date
     )
     GROUP BY day_of_week`
  )
  const order = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
  return order.map(d => {
    const r = rows.find(row => row.day_of_week === d)
    return { day: d.slice(0, 3), avgPnL: r?.avg_pnl ?? 0, count: r?.count ?? 0 }
  })
}

export async function getCalendarData(year: number, month: number) {
  const start = format(new Date(year, month - 1, 1), 'yyyy-MM-dd')
  const end = format(new Date(year, month, 0), 'yyyy-MM-dd')
  const rows = await db.all<{ date: string; total_pnl: number; total_trades: number }>(
    `SELECT date, SUM(net_pnl) as total_pnl, SUM(trade_count) as total_trades 
     FROM entries WHERE date >= ? AND date <= ? AND net_pnl IS NOT NULL
     GROUP BY date`, start, end
  )
  const map = new Map<string, { pnl: number; grade: string | null }>()
  for (const r of rows) map.set(r.date, { pnl: r.total_pnl ?? 0, grade: null })
  return map
}


export async function getCumulativePnL(days: number = 90): Promise<{ date: string; cumPnL: number }[]> {
  const daily = await getDailyPnL(days)
  let running = 0
  return daily.map(d => {
    running += d.pnl
    return { date: d.date, cumPnL: running }
  })
}
