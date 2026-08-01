export type Grade = 'A+' | 'A' | 'A-' | 'B+' | 'B' | 'C' | 'D' | 'F'
export type FollowPlan = 'yes' | 'mostly' | 'no'
export type HasPlan = 'yes' | 'sort-of' | 'no'
export type MarketSession = 'pre-market' | 'regular' | 'after-hours'

export interface JournalEntry {
  id: string
  date: string
  created_at: string
  updated_at: string
  sleep_rating: number | null
  mood_rating: number | null
  confidence_rating: number | null
  has_plan: HasPlan | null
  max_trades: number | null
  max_loss: number | null
  trade_count: number | null
  net_pnl: number | null
  followed_plan: FollowPlan | null
  revenge_trade: number
  overtrade: number
  fomo: number
  moved_stop_loss: number
  best_decision: string | null
  biggest_mistake: string | null
  rule_break_trigger: string | null
  improve_tomorrow: string | null
  voice_note_path: string | null
  grade: Grade | null
  market_session: MarketSession | null
  day_of_week: string | null
  tags?: string[]
}

export interface Tag {
  id: string
  name: string
  is_default: number
  created_at: string
}

export interface StreakData {
  current_streak: number
  longest_streak: number
  last_entry_date: string | null
}

export interface DayStat {
  date: string
  pnl: number
  grade: Grade | null
  trade_count: number
}

export interface GradeDistribution {
  grade: string
  count: number
  percentage: number
}

export interface WeekdayStat {
  day: string
  avgPnL: number
  count: number
}

declare global {
  interface Window {
    electronAPI: {
      minimize: () => void
      maximize: () => void
      close: () => void
      dbRun: (sql: string, ...params: any[]) => Promise<any>
      dbGet: (sql: string, ...params: any[]) => Promise<any>
      dbAll: (sql: string, ...params: any[]) => Promise<any[]>
      saveDialog: (options: any) => Promise<any>
      writeFile: (path: string, data: string) => Promise<boolean>
    }
  }
}
