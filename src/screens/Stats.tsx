import { useEffect, useState } from 'react'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, subMonths, addMonths } from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { motion } from 'framer-motion'
import { getOverviewStats, getDailyPnL, getCumulativePnL, getGradeDistribution, getWeekdayStats, getCalendarData } from '@/lib/stats'
import { gradeColor } from '@/lib/grading'
import { useAppStore } from '@/stores/appStore'
import type { DayStat, GradeDistribution, WeekdayStat, Grade } from '@/types'

type Period = 'week' | 'month' | '30d' | '90d' | 'all'
const PERIODS: { k: Period; l: string }[] = [
  { k: 'week', l: '1W' }, { k: 'month', l: '1M' },
  { k: '30d', l: '30D' }, { k: '90d', l: '90D' }, { k: 'all', l: 'All' },
]

export function Stats() {
  const { refreshKey } = useAppStore()
  const [period, setPeriod] = useState<Period>('30d')
  const [overview, setOverview] = useState<any>(null)
  const [dailyPnL, setDailyPnL] = useState<DayStat[]>([])
  const [cumPnL, setCumPnL] = useState<{ date: string; cumPnL: number }[]>([])
  const [grades, setGrades] = useState<GradeDistribution[]>([])
  const [weekdays, setWeekdays] = useState<WeekdayStat[]>([])
  const [calMonth, setCalMonth] = useState(new Date())
  const [calData, setCalData] = useState<Map<string, { pnl: number; grade: string | null }>>(new Map())

  useEffect(() => { load() }, [refreshKey, period])
  useEffect(() => { loadCal() }, [calMonth, refreshKey])

  const load = async () => {
    const days = period === 'week' ? 7 : period === 'month' ? 30 : period === '30d' ? 30 : period === '90d' ? 90 : 365
    const [o, d, c, g, w] = await Promise.all([
      getOverviewStats(period), getDailyPnL(days), getCumulativePnL(days), getGradeDistribution(), getWeekdayStats()
    ])
    setOverview(o); setDailyPnL(d); setCumPnL(c); setGrades(g); setWeekdays(w)
  }
  const loadCal = async () => {
    const data = await getCalendarData(calMonth.getFullYear(), calMonth.getMonth() + 1)
    setCalData(data)
  }

  // Compute additional TopStep-style metrics
  const winDays = dailyPnL.filter(d => d.pnl > 0).length
  const lossDays = dailyPnL.filter(d => d.pnl < 0).length
  const totalDays = dailyPnL.length
  const bestDay = dailyPnL.length > 0 ? Math.max(...dailyPnL.map(d => d.pnl)) : 0
  const worstDay = dailyPnL.length > 0 ? Math.min(...dailyPnL.map(d => d.pnl)) : 0
  const totalPnL = overview?.totalPnL ?? 0
  const bestDayPct = totalPnL > 0 && bestDay > 0 ? ((bestDay / totalPnL) * 100).toFixed(0) : '0'
  const avgWin = winDays > 0 ? (dailyPnL.filter(d => d.pnl > 0).reduce((s, d) => s + d.pnl, 0) / winDays) : 0
  const avgLoss = lossDays > 0 ? (dailyPnL.filter(d => d.pnl < 0).reduce((s, d) => s + d.pnl, 0) / lossDays) : 0
  const profitFactor = Math.abs(avgLoss) > 0 ? (avgWin / Math.abs(avgLoss)) : 0

  return (
    <div className="py-8 animate-reveal">
      {/* Header + Period */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-white">Performance</h1>
        <div className="flex rounded-md overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.06)' }}>
          {PERIODS.map(p => (
            <button key={p.k} onClick={() => setPeriod(p.k)}
              className={`px-3 py-1.5 text-[11px] font-bold transition-all ${
                period === p.k ? 'bg-sky-500/15 text-sky-300' : 'text-white/25 hover:text-white/50 bg-white/[0.01]'
              }`}>{p.l}</button>
          ))}
        </div>
      </div>

      {/* ═══ KEY METRICS (TopStep style — prominent numbers) ═══ */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <MetricCard label="Total P&L" value={`${totalPnL >= 0 ? '+' : ''}$${Math.abs(totalPnL).toFixed(0)}`} type={totalPnL >= 0 ? 'win' : 'loss'} large />
        <MetricCard label="Win Rate" value={`${overview?.winRate?.toFixed(0) ?? 0}%`} type={(overview?.winRate ?? 0) >= 50 ? 'win' : 'loss'} large />
        <MetricCard label="Profit Factor" value={profitFactor > 0 ? profitFactor.toFixed(2) : '—'} type={profitFactor >= 1 ? 'win' : 'loss'} large />
      </div>

      <div className="grid grid-cols-4 gap-3 mb-6">
        <MetricCard label="Avg Win" value={`+$${avgWin.toFixed(0)}`} type="win" />
        <MetricCard label="Avg Loss" value={`-$${Math.abs(avgLoss).toFixed(0)}`} type="loss" />
        <MetricCard label="Best Day" value={`+$${bestDay.toFixed(0)}`} type="win" sub={`${bestDayPct}% of total`} />
        <MetricCard label="Worst Day" value={`-$${Math.abs(worstDay).toFixed(0)}`} type="loss" />
      </div>

      <div className="grid grid-cols-4 gap-3 mb-8">
        <MetricCard label="Total Trades" value={`${overview?.totalEntries ?? 0}`} type="neutral" />
        <MetricCard label="Win Days" value={`${winDays}`} type="win" />
        <MetricCard label="Loss Days" value={`${lossDays}`} type="loss" />
        <MetricCard label="Avg P&L/Day" value={`${(overview?.avgPnL ?? 0) >= 0 ? '+' : ''}$${Math.abs(overview?.avgPnL ?? 0).toFixed(0)}`} type={(overview?.avgPnL ?? 0) >= 0 ? 'win' : 'loss'} />
      </div>

      {/* ═══ DAILY NET P&L CHART ═══ */}
      <div className="glass-card p-5 mb-6">
        <div className="flex items-center justify-between mb-4">
          <p className="text-[10px] font-semibold uppercase tracking-[2px] text-white/30">Net Daily P&L</p>
          <p className="text-[10px] text-white/20">{dailyPnL.length} days</p>
        </div>
        {dailyPnL.length === 0 ? (
          <div className="h-[160px] flex items-center justify-center">
            <p className="text-white/15 text-sm">No data yet</p>
          </div>
        ) : (
          <div className="flex items-center gap-[2px] h-[160px]">
            {dailyPnL.slice(-50).map((d, i) => {
              const maxAbs = Math.max(...dailyPnL.slice(-50).map(x => Math.abs(x.pnl)), 100)
              const h = (Math.abs(d.pnl) / maxAbs) * 70
              const isWin = d.pnl >= 0
              return (
                <div key={d.date} className="flex-1 flex flex-col items-center justify-center h-full relative group cursor-default">
                  {/* Tooltip */}
                  <div className="absolute -top-1 left-1/2 -translate-x-1/2 hidden group-hover:block z-20">
                    <div className="px-2 py-1 rounded-md text-[10px] font-mono whitespace-nowrap"
                      style={{ background: 'rgba(14,14,18,0.95)', border: '1px solid rgba(255,255,255,0.1)' }}>
                      <span className="text-white/50">{format(new Date(d.date), 'MMM d')}</span>
                      <span className={`ml-1.5 font-bold ${isWin ? 'text-emerald-400' : 'text-red-400'}`}>
                        {isWin ? '+' : ''}${d.pnl.toFixed(0)}
                      </span>
                    </div>
                  </div>
                  {/* Bar */}
                  <div className="w-full flex flex-col items-center justify-end h-[70px] relative">
                    {isWin ? (
                      <div className="w-full absolute bottom-0 rounded-t-sm transition-all group-hover:opacity-100 opacity-80"
                        style={{ height: `${Math.max(h, 2)}px`, background: 'linear-gradient(to top, #10b981, rgba(16,185,129,0.5))' }} />
                    ) : (
                      <div className="w-full absolute top-0 rounded-b-sm transition-all group-hover:opacity-100 opacity-80"
                        style={{ height: `${Math.max(h, 2)}px`, background: 'linear-gradient(to bottom, #ef4444, rgba(239,68,68,0.5))' }} />
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* ═══ EQUITY CURVE (cumulative P&L) ═══ */}
      {cumPnL.length > 0 && (
        <div className="glass-card p-5 mb-6">
          <div className="flex items-center justify-between mb-4">
            <p className="text-[10px] font-semibold uppercase tracking-[2px] text-white/30">Equity Curve</p>
            <p className={`text-[11px] font-mono font-semibold ${
              (cumPnL[cumPnL.length - 1]?.cumPnL ?? 0) >= 0 ? 'text-emerald-400' : 'text-red-400'
            }`}>
              {(cumPnL[cumPnL.length - 1]?.cumPnL ?? 0) >= 0 ? '+' : ''}${(cumPnL[cumPnL.length - 1]?.cumPnL ?? 0).toFixed(0)}
            </p>
          </div>
          <div className="relative h-[120px]">
            <svg width="100%" height="100%" viewBox={`0 0 ${cumPnL.length * 10} 100`} preserveAspectRatio="none" className="overflow-visible">
              {(() => {
                const values = cumPnL.map(d => d.cumPnL)
                const max = Math.max(...values, 0)
                const min = Math.min(...values, 0)
                const range = max - min || 1
                const points = values.map((v, i) => {
                  const x = (i / Math.max(values.length - 1, 1)) * (cumPnL.length * 10)
                  const y = 90 - ((v - min) / range) * 80
                  return `${x},${y}`
                }).join(' ')
                const isPositive = values[values.length - 1] >= 0
                return (
                  <>
                    {/* Zero line */}
                    <line x1="0" y1={90 - ((0 - min) / range) * 80} x2={cumPnL.length * 10} y2={90 - ((0 - min) / range) * 80}
                      stroke="rgba(255,255,255,0.06)" strokeWidth="0.5" strokeDasharray="4,4" />
                    {/* Line */}
                    <polyline points={points} fill="none"
                      stroke={isPositive ? '#10b981' : '#ef4444'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </>
                )
              })()}
            </svg>
          </div>
        </div>
      )}

      {/* ═══ TWO COLUMNS: Grade + Weekday ═══ */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        {/* Grade Distribution */}
        <div className="glass-card p-5">
          <p className="text-[10px] font-semibold uppercase tracking-[2px] text-white/30 mb-4">Discipline Grade</p>
          {grades.length === 0 ? (
            <p className="text-white/15 text-sm text-center py-8">No grades yet</p>
          ) : (
            <div className="space-y-2.5">
              {grades.map(g => (
                <div key={g.grade} className="flex items-center gap-2.5">
                  <span className="text-[11px] font-mono font-bold w-5" style={{ color: gradeColor(g.grade as Grade) }}>{g.grade}</span>
                  <div className="flex-1 h-[6px] rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.04)' }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${g.percentage}%` }}
                      transition={{ duration: 0.6, delay: 0.1 }}
                      className="h-full rounded-full"
                      style={{ background: gradeColor(g.grade as Grade), opacity: 0.8 }}
                    />
                  </div>
                  <span className="text-[10px] font-mono text-white/25 w-5 text-right">{g.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Most Profitable Day of Week */}
        <div className="glass-card p-5">
          <p className="text-[10px] font-semibold uppercase tracking-[2px] text-white/30 mb-4">Performance by Day</p>
          {weekdays.every(d => d.count === 0) ? (
            <p className="text-white/15 text-sm text-center py-8">No data yet</p>
          ) : (
            <div className="flex items-end justify-between gap-2 h-[120px] pt-4">
              {weekdays.map(d => {
                const maxAbs = Math.max(...weekdays.map(x => Math.abs(x.avgPnL)), 50)
                const h = maxAbs > 0 ? (Math.abs(d.avgPnL) / maxAbs) * 50 : 0
                const isPos = d.avgPnL >= 0
                return (
                  <div key={d.day} className="flex flex-col items-center justify-end flex-1 h-full">
                    {d.count > 0 && (
                      <span className={`text-[9px] font-mono font-bold mb-1 ${isPos ? 'text-emerald-400' : 'text-red-400'}`}>
                        {isPos ? '+' : ''}{Math.round(d.avgPnL)}
                      </span>
                    )}
                    <div
                      className="w-full rounded-sm min-h-[2px]"
                      style={{
                        height: `${Math.max(h, 2)}px`,
                        background: isPos
                          ? 'linear-gradient(to top, #10b981, rgba(16,185,129,0.4))'
                          : 'linear-gradient(to bottom, #ef4444, rgba(239,68,68,0.4))',
                        opacity: 0.8,
                      }}
                    />
                    <span className="text-[10px] text-white/30 mt-2 font-medium">{d.day}</span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* ═══ CALENDAR (TopStep style) ═══ */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-4">
          <button onClick={() => setCalMonth(subMonths(calMonth, 1))} className="p-1.5 rounded-md hover:bg-white/[0.04] transition-colors">
            <ChevronLeft size={14} className="text-white/30" />
          </button>
          <span className="text-[12px] font-semibold text-white/60">{format(calMonth, 'MMMM yyyy')}</span>
          <button onClick={() => setCalMonth(addMonths(calMonth, 1))} className="p-1.5 rounded-md hover:bg-white/[0.04] transition-colors">
            <ChevronRight size={14} className="text-white/30" />
          </button>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 gap-1 mb-1">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
            <div key={i} className="text-center text-[9px] font-semibold text-white/20 py-1">{d}</div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: getDay(startOfMonth(calMonth)) }).map((_, i) => <div key={`e${i}`} />)}
          {eachDayOfInterval({ start: startOfMonth(calMonth), end: endOfMonth(calMonth) }).map(day => {
            const ds = format(day, 'yyyy-MM-dd')
            const data = calData.get(ds)
            const today = ds === format(new Date(), 'yyyy-MM-dd')
            const getBg = () => {
              if (!data) return 'transparent'
              if (data.pnl > 500) return 'rgba(16, 185, 129, 0.5)'
              if (data.pnl > 0) return 'rgba(16, 185, 129, 0.25)'
              if (data.pnl > -500) return 'rgba(239, 68, 68, 0.25)'
              return 'rgba(239, 68, 68, 0.5)'
            }
            return (
              <div key={ds} className="aspect-square flex items-center justify-center relative group cursor-default"
                style={{
                  background: getBg(),
                  borderRadius: '6px',
                  border: today ? '1px solid rgba(14,165,233,0.4)' : '1px solid transparent',
                }}>
                <span className={`text-[10px] font-medium ${data ? 'text-white' : 'text-white/20'}`}>
                  {format(day, 'd')}
                </span>
                {/* Hover tooltip */}
                {data && (
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 hidden group-hover:block z-20">
                    <div className="px-2 py-1 rounded text-[9px] font-mono whitespace-nowrap"
                      style={{ background: 'rgba(14,14,18,0.95)', border: '1px solid rgba(255,255,255,0.1)' }}>
                      <span className={data.pnl >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                        {data.pnl >= 0 ? '+' : ''}${data.pnl.toFixed(0)}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center gap-4 mt-4">
          <Legend color="rgba(16,185,129,0.5)" label="Big Win" />
          <Legend color="rgba(16,185,129,0.25)" label="Win" />
          <Legend color="rgba(239,68,68,0.25)" label="Loss" />
          <Legend color="rgba(239,68,68,0.5)" label="Big Loss" />
        </div>
      </div>
    </div>
  )
}

// ─── Sub-components ───

function MetricCard({ label, value, type, large, sub }: { label: string; value: string; type: 'win' | 'loss' | 'neutral'; large?: boolean; sub?: string }) {
  const colorClass = type === 'win' ? 'text-emerald-400' : type === 'loss' ? 'text-red-400' : 'text-white'
  const glowStyle = type === 'win'
    ? { textShadow: '0 0 12px rgba(16,185,129,0.3)' }
    : type === 'loss'
    ? { textShadow: '0 0 12px rgba(239,68,68,0.3)' }
    : {}

  return (
    <div className="glass-card p-4">
      <p className="text-[9px] font-semibold uppercase tracking-[2px] text-white/25 mb-1.5">{label}</p>
      <p className={`font-mono font-bold ${colorClass} ${large ? 'text-xl' : 'text-base'}`} style={glowStyle}>
        {value}
      </p>
      {sub && <p className="text-[9px] text-white/20 mt-0.5">{sub}</p>}
    </div>
  )
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="w-2.5 h-2.5 rounded-sm" style={{ background: color }} />
      <span className="text-[9px] text-white/25 font-medium">{label}</span>
    </div>
  )
}
