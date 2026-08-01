import { format, startOfWeek, endOfWeek, subWeeks } from 'date-fns'
import { db } from './db'
import type { Grade } from '@/types'

export interface WeeklyReview {
  weekStart: string
  weekEnd: string
  netPnL: number
  totalTrades: number
  winRate: number
  bestDay: { date: string; pnl: number }
  worstDay: { date: string; pnl: number }
  rulesFollowedPct: number
  totalEntries: number
  mostCommonViolation: string
  weekGrade: Grade
  focus: string
  vsLastWeek: { pnlChange: number; better: boolean } | null
}

export async function generateWeeklyReview(weekOffset: number = 0): Promise<WeeklyReview | null> {
  const now = new Date()
  const target = weekOffset === 0 ? now : subWeeks(now, weekOffset)
  const ws = format(startOfWeek(target, { weekStartsOn: 1 }), 'yyyy-MM-dd')
  const we = format(endOfWeek(target, { weekStartsOn: 1 }), 'yyyy-MM-dd')

  const entries = await db.all<any>('SELECT * FROM entries WHERE date >= ? AND date <= ? ORDER BY date', ws, we)
  if (entries.length === 0) return null

  const netPnL = entries.reduce((s: number, e: any) => s + (e.net_pnl ?? 0), 0)
  const totalTrades = entries.reduce((s: number, e: any) => s + (e.trade_count ?? 0), 0)
  
  const withPnl = entries.filter((e: any) => e.net_pnl != null)
  const wins = withPnl.filter((e: any) => e.net_pnl > 0).length
  const winRate = withPnl.length > 0 ? (wins / withPnl.length) * 100 : 0

  const sorted = [...withPnl].sort((a: any, b: any) => b.net_pnl - a.net_pnl)
  const bestDay = sorted[0] ? { date: sorted[0].date, pnl: sorted[0].net_pnl } : { date: '', pnl: 0 }
  const worstDay = sorted[sorted.length - 1] ? { date: sorted[sorted.length - 1].date, pnl: sorted[sorted.length - 1].net_pnl } : { date: '', pnl: 0 }

  const withPlan = entries.filter((e: any) => e.followed_plan != null)
  const followed = withPlan.filter((e: any) => e.followed_plan === 'yes').length
  const rulesFollowedPct = withPlan.length > 0 ? (followed / withPlan.length) * 100 : 0

  // Violations
  const v: Record<string, number> = { revenge: 0, overtrade: 0, fomo: 0, movedStop: 0 }
  entries.forEach((e: any) => {
    if (e.revenge_trade) v.revenge++
    if (e.overtrade) v.overtrade++
    if (e.fomo) v.fomo++
    if (e.moved_stop_loss) v.movedStop++
  })
  const labels: Record<string, string> = { revenge: 'Revenge Trading', overtrade: 'Overtrading', fomo: 'FOMO', movedStop: 'Moving Stops' }
  const topV = Object.entries(v).sort((a, b) => b[1] - a[1])[0]
  const mostCommonViolation = topV[1] > 0 ? labels[topV[0]] : 'None'

  // Grade
  const gradeVals: Record<string, number> = { 'A+': 8, 'A': 7, 'A-': 6, 'B+': 5, 'B': 4, 'C': 3, 'D': 2, 'F': 1 }
  const graded = entries.filter((e: any) => e.grade)
  let weekGrade: Grade = 'B'
  if (graded.length > 0) {
    const avg = graded.reduce((s: number, e: any) => s + (gradeVals[e.grade] ?? 4), 0) / graded.length
    if (avg >= 7.5) weekGrade = 'A+'
    else if (avg >= 6.5) weekGrade = 'A'
    else if (avg >= 5.5) weekGrade = 'A-'
    else if (avg >= 4.5) weekGrade = 'B+'
    else if (avg >= 3.5) weekGrade = 'B'
    else if (avg >= 2.5) weekGrade = 'C'
    else if (avg >= 1.5) weekGrade = 'D'
    else weekGrade = 'F'
  }

  // Focus suggestion
  let focus = 'Maintain consistency.'
  if (mostCommonViolation !== 'None') focus = `Eliminate ${mostCommonViolation.toLowerCase()}. It was your biggest weakness.`
  else if (winRate < 50) focus = 'Trade selection. Quality setups only.'
  else if (rulesFollowedPct < 80) focus = 'Discipline. Write rules down and read before every session.'
  else focus = 'Keep doing what you\'re doing. Don\'t change what works.'

  // Compare to last week
  let vsLastWeek = null
  const prevWs = format(startOfWeek(subWeeks(target, 1), { weekStartsOn: 1 }), 'yyyy-MM-dd')
  const prevWe = format(endOfWeek(subWeeks(target, 1), { weekStartsOn: 1 }), 'yyyy-MM-dd')
  const prevEntries = await db.all<any>('SELECT * FROM entries WHERE date >= ? AND date <= ?', prevWs, prevWe)
  if (prevEntries.length > 0) {
    const prevPnL = prevEntries.reduce((s: number, e: any) => s + (e.net_pnl ?? 0), 0)
    vsLastWeek = { pnlChange: netPnL - prevPnL, better: netPnL > prevPnL }
  }

  return {
    weekStart: ws, weekEnd: we, netPnL, totalTrades, winRate,
    bestDay, worstDay, rulesFollowedPct, totalEntries: entries.length,
    mostCommonViolation, weekGrade, focus, vsLastWeek,
  }
}
