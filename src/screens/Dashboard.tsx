import { useEffect, useState } from 'react'
import { format } from 'date-fns'
import { Flame, TrendingUp, Target, Activity, Plus } from 'lucide-react'
import { motion } from 'framer-motion'
import { getEntryByDate, getEntryCount, getStreak } from '@/lib/entries'
import { getOverviewStats } from '@/lib/stats'
import { gradeColor } from '@/lib/grading'
import { useAppStore } from '@/stores/appStore'
import type { JournalEntry } from '@/types'

export function Dashboard() {
  const { refreshKey, setShowLogSession } = useAppStore()
  const [todayEntry, setTodayEntry] = useState<JournalEntry | undefined>()
  const [streak, setStreak] = useState({ current_streak: 0, longest_streak: 0 })
  const [stats, setStats] = useState<any>(null)
  const [entryCount, setEntryCount] = useState(0)

  useEffect(() => { load() }, [refreshKey])

  const load = async () => {
    const today = format(new Date(), 'yyyy-MM-dd')
    const [entry, s, overview, count] = await Promise.all([
      getEntryByDate(today),
      getStreak(),
      getOverviewStats('week'),
      getEntryCount(),
    ])
    setTodayEntry(entry)
    if (s) setStreak(s)
    setStats(overview)
    setEntryCount(count)
  }

  const now = new Date()
  const h = now.getHours()
  const dayOfWeek = now.getDay()
  const getMarketStatus = () => {
    if (dayOfWeek === 0 || dayOfWeek === 6) return { label: 'Markets Closed', sub: 'Weekend', color: 'text-zinc-500' }
    const t = h * 60 + now.getMinutes()
    if (t < 240) return { label: 'Closed', sub: 'Pre-market at 4 AM', color: 'text-zinc-500' }
    if (t < 570) return { label: 'Pre-Market', sub: 'Regular at 9:30 AM', color: 'text-accent' }
    if (t < 960) return { label: 'Market Open', sub: 'Regular hours', color: 'text-win' }
    if (t < 1200) return { label: 'After Hours', sub: 'Extended session', color: 'text-accent' }
    return { label: 'Closed', sub: 'See you tomorrow', color: 'text-zinc-500' }
  }
  const market = getMarketStatus()

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-zinc-500 text-sm">{format(now, 'EEEE, MMMM d, yyyy')}</p>
        <h1 className="text-2xl font-bold text-white mt-1">Good {h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening'}.</h1>
      </motion.div>

      {/* Streak */}
      {streak.current_streak > 0 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="flex items-center gap-2 bg-primary/8 border border-primary/20 rounded-xl px-4 py-2.5 w-fit"
        >
          <Flame size={16} className="text-primary" />
          <span className="text-primary text-sm font-semibold">{streak.current_streak} day streak</span>
          <span className="text-zinc-500 text-xs ml-1">Best: {streak.longest_streak}</span>
        </motion.div>
      )}

      {/* Log Session CTA */}
      <motion.button
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        onClick={() => setShowLogSession(true)}
        className="w-full p-6 rounded-2xl border-2 border-primary/30 bg-primary/5 hover:bg-primary/10 hover:border-primary/50 transition-all group"
      >
        <div className="flex items-center justify-center gap-3">
          <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Plus size={24} className="text-primary" />
          </div>
          <div className="text-left">
            <p className="text-white text-lg font-bold">Log Session</p>
            <p className="text-zinc-500 text-sm">Takes 30 seconds or less</p>
          </div>
        </div>
      </motion.button>

      {/* Today's Entry (if exists) */}
      {todayEntry && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="p-4 rounded-xl border border-white/5 bg-surface-100"
        >
          <p className="text-xs text-zinc-500 font-semibold uppercase tracking-wider mb-2">Today's Entry</p>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {todayEntry.grade && (
                <span className="text-lg font-mono font-bold" style={{ color: gradeColor(todayEntry.grade) }}>
                  {todayEntry.grade}
                </span>
              )}
              {todayEntry.mood_rating && (
                <span className="text-lg">{['😫','😟','😐','🙂','😄'][todayEntry.mood_rating - 1]}</span>
              )}
            </div>
            {todayEntry.net_pnl != null && (
              <span className={`text-xl font-mono font-bold ${todayEntry.net_pnl >= 0 ? 'text-win' : 'text-loss'}`}>
                {todayEntry.net_pnl >= 0 ? '+' : ''}{todayEntry.net_pnl.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })}
              </span>
            )}
          </div>
          {todayEntry.trade_count != null && (
            <p className="text-xs text-zinc-500 mt-2">
              {todayEntry.trade_count} trades • {todayEntry.followed_plan === 'yes' ? '✓ Rules followed' : todayEntry.followed_plan === 'mostly' ? '~ Mostly followed' : '✗ Rules broken'}
            </p>
          )}
        </motion.div>
      )}

      {/* Quick Stats */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="grid grid-cols-4 gap-3"
      >
        <StatCard icon={<TrendingUp size={14} />} label="Week P&L"
          value={stats ? `${stats.totalPnL >= 0 ? '+' : ''}$${Math.abs(stats.totalPnL).toFixed(0)}` : '--'}
          color={stats?.totalPnL >= 0 ? 'text-win' : 'text-loss'} />
        <StatCard icon={<Target size={14} />} label="Win Rate"
          value={stats ? `${stats.winRate.toFixed(0)}%` : '--'}
          color={stats?.winRate >= 50 ? 'text-win' : 'text-loss'} />
        <StatCard icon={<Activity size={14} />} label="Entries" value={entryCount.toString()} color="text-white" />
        <StatCard icon={<Flame size={14} />} label="Market" value={market.label} color={market.color} sub={market.sub} />
      </motion.div>
    </div>
  )
}

function StatCard({ icon, label, value, color, sub }: { icon: React.ReactNode; label: string; value: string; color: string; sub?: string }) {
  return (
    <div className="p-3 rounded-xl border border-white/5 bg-surface-100">
      <div className="flex items-center gap-1.5 mb-1">
        <span className="text-zinc-500">{icon}</span>
        <span className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">{label}</span>
      </div>
      <p className={`text-lg font-mono font-bold ${color}`}>{value}</p>
      {sub && <p className="text-[10px] text-zinc-600 mt-0.5">{sub}</p>}
    </div>
  )
}
