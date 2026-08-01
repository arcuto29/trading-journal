import { useEffect, useState } from 'react'
import { format } from 'date-fns'
import { Flame, TrendingUp, Target, Activity, Plus } from 'lucide-react'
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
      getEntryByDate(today), getStreak(), getOverviewStats('week'), getEntryCount(),
    ])
    setTodayEntry(entry)
    if (s) setStreak(s)
    setStats(overview)
    setEntryCount(count)
  }

  const now = new Date()
  const h = now.getHours()

  return (
    <div className="py-10 stagger">
      {/* Header */}
      <div className="animate-reveal mb-8">
        <p className="section-label mb-2">{format(now, 'EEEE, MMMM d, yyyy')}</p>
        <h1 className="text-3xl font-bold text-white leading-tight">
          Good {h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening'}.
        </h1>
        {streak.current_streak > 0 && (
          <div className="flex items-center gap-2 mt-3">
            <Flame size={13} className="text-amber-400" />
            <span className="text-sm font-semibold text-amber-400">{streak.current_streak} day streak</span>
            <span className="text-xs text-white/20 ml-1">Best: {streak.longest_streak}</span>
          </div>
        )}
      </div>

      {/* Log Session CTA */}
      <div className="animate-reveal mb-8">
        <button
          onClick={() => setShowLogSession(true)}
          className="w-full glow-card p-7 text-left press-scale cursor-pointer group"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform"
              style={{ background: 'rgba(14,165,233,0.08)', border: '1px solid rgba(14,165,233,0.2)' }}>
              <Plus size={20} className="text-sky-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white mb-0.5">Log Session</h2>
              <p className="text-[13px] text-white/35">30 seconds. Three steps. Done.</p>
            </div>
          </div>
        </button>
      </div>

      {/* Today's Entry */}
      {todayEntry && (
        <div className="animate-reveal mb-8">
          <p className="section-label mb-3">Today</p>
          <div className="glass-card p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {todayEntry.grade && (
                  <span className="text-2xl stat-value" style={{ color: gradeColor(todayEntry.grade), textShadow: `0 0 12px ${gradeColor(todayEntry.grade)}40` }}>
                    {todayEntry.grade}
                  </span>
                )}
                {todayEntry.followed_plan && (
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded ${
                    todayEntry.followed_plan === 'yes' ? 'bg-emerald-500/10 text-emerald-400' :
                    todayEntry.followed_plan === 'mostly' ? 'bg-sky-500/10 text-sky-400' :
                    'bg-red-500/10 text-red-400'
                  }`}>
                    {todayEntry.followed_plan === 'yes' ? 'Rules followed' : todayEntry.followed_plan === 'mostly' ? 'Mostly followed' : 'Rules broken'}
                  </span>
                )}
              </div>
              {todayEntry.net_pnl != null && (
                <span className={`text-2xl stat-value ${todayEntry.net_pnl >= 0 ? 'stat-win' : 'stat-loss'}`}>
                  {todayEntry.net_pnl >= 0 ? '+' : ''}${Math.abs(todayEntry.net_pnl).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </span>
              )}
            </div>
            {todayEntry.trade_count != null && (
              <p className="text-[11px] text-white/25 mt-3 font-medium">
                {todayEntry.trade_count} trade{todayEntry.trade_count !== 1 ? 's' : ''}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="animate-reveal">
        <p className="section-label mb-3">This Week</p>
        <div className="grid grid-cols-4 gap-3">
          <StatTile
            icon={<TrendingUp size={13} />}
            label="P&L"
            value={stats ? `${stats.totalPnL >= 0 ? '+' : '-'}$${Math.abs(stats.totalPnL).toFixed(0)}` : '—'}
            positive={stats?.totalPnL >= 0}
          />
          <StatTile
            icon={<Target size={13} />}
            label="Win Rate"
            value={stats ? `${stats.winRate.toFixed(0)}%` : '—'}
            positive={stats?.winRate >= 50}
          />
          <StatTile
            icon={<Activity size={13} />}
            label="Entries"
            value={entryCount.toString()}
          />
          <StatTile
            icon={<Flame size={13} />}
            label="Streak"
            value={streak.current_streak.toString()}
            accent
          />
        </div>
      </div>
    </div>
  )
}

function StatTile({ icon, label, value, positive, accent }: {
  icon: React.ReactNode; label: string; value: string; positive?: boolean; accent?: boolean
}) {
  return (
    <div className="glass-card p-4">
      <div className="flex items-center gap-1.5 mb-2">
        <span className="text-white/25">{icon}</span>
        <span className="text-[9px] font-semibold uppercase tracking-[2px] text-white/25">{label}</span>
      </div>
      <p className={`text-xl stat-value ${
        accent ? 'text-amber-400' :
        positive === true ? 'stat-win' :
        positive === false ? 'stat-loss' :
        'text-white'
      }`}>
        {value}
      </p>
    </div>
  )
}
