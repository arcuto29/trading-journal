import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, subMonths, addMonths } from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { getOverviewStats, getDailyPnL, getGradeDistribution, getWeekdayStats, getCalendarData } from '@/lib/stats'
import { gradeColor } from '@/lib/grading'
import { useAppStore } from '@/stores/appStore'
import type { DayStat, GradeDistribution, WeekdayStat, Grade } from '@/types'

type Period = 'week'|'month'|'30d'|'90d'|'all'
const PERIODS: { k: Period; l: string }[] = [
  { k: 'week', l: 'Week' }, { k: 'month', l: 'Month' },
  { k: '30d', l: '30D' }, { k: '90d', l: '90D' }, { k: 'all', l: 'All' },
]

export function Stats() {
  const { refreshKey } = useAppStore()
  const [period, setPeriod] = useState<Period>('30d')
  const [overview, setOverview] = useState<any>(null)
  const [dailyPnL, setDailyPnL] = useState<DayStat[]>([])
  const [grades, setGrades] = useState<GradeDistribution[]>([])
  const [weekdays, setWeekdays] = useState<WeekdayStat[]>([])
  const [calMonth, setCalMonth] = useState(new Date())
  const [calData, setCalData] = useState<Map<string, { pnl: number; grade: string | null }>>(new Map())

  useEffect(() => { load() }, [refreshKey, period])
  useEffect(() => { loadCal() }, [calMonth, refreshKey])

  const load = async () => {
    const days = period === 'week' ? 7 : period === 'month' ? 30 : period === '30d' ? 30 : period === '90d' ? 90 : 365
    const [o, d, g, w] = await Promise.all([
      getOverviewStats(period), getDailyPnL(days), getGradeDistribution(), getWeekdayStats()
    ])
    setOverview(o); setDailyPnL(d); setGrades(g); setWeekdays(w)
  }
  const loadCal = async () => {
    const data = await getCalendarData(calMonth.getFullYear(), calMonth.getMonth() + 1)
    setCalData(data)
  }

  return (
    <div className="p-6 overflow-y-auto h-full">
      <h1 className="text-xl font-bold text-white mb-4">Stats</h1>

      {/* Period selector */}
      <div className="flex gap-1 bg-surface-100 rounded-lg p-1 w-fit mb-5">
        {PERIODS.map(p => (
          <button key={p.k} onClick={() => setPeriod(p.k)}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
              period === p.k ? 'bg-primary text-surface' : 'text-zinc-500 hover:text-white'
            }`}>{p.l}</button>
        ))}
      </div>

      {/* Overview cards */}
      {overview && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-3 gap-3 mb-5">
          <OCard label="Net P&L" value={`${overview.totalPnL >= 0 ? '+' : '-'}$${Math.abs(overview.totalPnL).toFixed(0)}`} color={overview.totalPnL >= 0 ? 'text-win' : 'text-loss'} />
          <OCard label="Win Rate" value={`${overview.winRate.toFixed(0)}%`} color={overview.winRate >= 50 ? 'text-win' : 'text-loss'} />
          <OCard label="Avg P&L" value={`${overview.avgPnL >= 0 ? '+' : '-'}$${Math.abs(overview.avgPnL).toFixed(0)}`} color={overview.avgPnL >= 0 ? 'text-win' : 'text-loss'} />
          <OCard label="Best Day" value={`+$${overview.bestDay.toFixed(0)}`} color="text-win" />
          <OCard label="Worst Day" value={`-$${Math.abs(overview.worstDay).toFixed(0)}`} color="text-loss" />
          <OCard label="Entries" value={overview.totalEntries.toString()} color="text-white" />
        </motion.div>
      )}

      {/* P&L Bar Chart */}
      <div className="bg-surface-100 border border-white/5 rounded-xl p-4 mb-5">
        <p className="text-sm font-semibold text-white mb-3">Daily P&L</p>
        {dailyPnL.length === 0 ? (
          <p className="text-zinc-600 text-sm py-10 text-center">No data yet</p>
        ) : (
          <div className="flex items-end gap-[3px] h-[140px]">
            {dailyPnL.slice(-40).map((d, i) => {
              const maxAbs = Math.max(...dailyPnL.slice(-40).map(x => Math.abs(x.pnl)), 100)
              const h = (Math.abs(d.pnl) / maxAbs) * 60
              return (
                <div key={d.date} className="flex-1 flex flex-col items-center justify-end h-full relative group">
                  <div className="absolute bottom-[72px] hidden group-hover:block bg-surface-300 text-[10px] text-white px-2 py-1 rounded whitespace-nowrap z-10">
                    {format(new Date(d.date), 'MMM d')}: {d.pnl >= 0 ? '+' : ''}${d.pnl.toFixed(0)}
                  </div>
                  <div className={`w-full min-h-[3px] rounded-sm transition-all ${d.pnl >= 0 ? 'bg-win' : 'bg-loss'}`}
                    style={{ height: `${Math.max(h, 3)}px`, marginBottom: d.pnl >= 0 ? 0 : undefined, marginTop: d.pnl < 0 ? 'auto' : undefined, position: 'absolute', bottom: d.pnl >= 0 ? '50%' : undefined, top: d.pnl < 0 ? '50%' : undefined, opacity: 0.8 }} />
                </div>
              )
            })}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-5 mb-5">
        {/* Grade Distribution */}
        <div className="bg-surface-100 border border-white/5 rounded-xl p-4">
          <p className="text-sm font-semibold text-white mb-3">Grade Distribution</p>
          {grades.length === 0 ? <p className="text-zinc-600 text-sm text-center py-6">No grades yet</p> : (
            <div className="space-y-2">
              {grades.map(g => (
                <div key={g.grade} className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold w-6" style={{ color: gradeColor(g.grade as Grade) }}>{g.grade}</span>
                  <div className="flex-1 h-4 bg-surface-200 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{ width: `${g.percentage}%`, backgroundColor: gradeColor(g.grade as Grade), opacity: 0.75 }} />
                  </div>
                  <span className="text-[11px] text-zinc-500 font-mono w-6 text-right">{g.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Weekday Performance */}
        <div className="bg-surface-100 border border-white/5 rounded-xl p-4">
          <p className="text-sm font-semibold text-white mb-3">Avg P&L by Day</p>
          {weekdays.every(d => d.count === 0) ? <p className="text-zinc-600 text-sm text-center py-6">No data yet</p> : (
            <div className="flex items-end justify-between gap-2 h-[120px] px-2">
              {weekdays.map(d => {
                const maxAbs = Math.max(...weekdays.map(x => Math.abs(x.avgPnL)), 50)
                const h = (Math.abs(d.avgPnL) / maxAbs) * 45
                const isPos = d.avgPnL >= 0
                return (
                  <div key={d.day} className="flex flex-col items-center justify-end h-full flex-1">
                    <span className={`text-[9px] font-bold mb-1 ${isPos ? 'text-win' : 'text-loss'}`}>
                      {d.count > 0 ? `${isPos ? '+' : ''}${Math.round(d.avgPnL)}` : ''}
                    </span>
                    <div className={`w-full rounded-md min-h-[3px] ${isPos ? 'bg-win' : 'bg-loss'}`} style={{ height: `${Math.max(h, 3)}px`, opacity: 0.75 }} />
                    <span className="text-[10px] text-zinc-500 mt-2 font-medium">{d.day}</span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Calendar Heatmap */}
      <div className="bg-surface-100 border border-white/5 rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <button onClick={() => setCalMonth(subMonths(calMonth, 1))} className="p-1 hover:bg-white/5 rounded"><ChevronLeft size={14} className="text-zinc-400" /></button>
          <span className="text-sm font-semibold text-white">{format(calMonth, 'MMMM yyyy')}</span>
          <button onClick={() => setCalMonth(addMonths(calMonth, 1))} className="p-1 hover:bg-white/5 rounded"><ChevronRight size={14} className="text-zinc-400" /></button>
        </div>
        <div className="grid grid-cols-7 gap-1">
          {['S','M','T','W','T','F','S'].map((d,i) => <div key={i} className="text-center text-[10px] text-zinc-600 font-medium py-1">{d}</div>)}
          {Array.from({ length: getDay(startOfMonth(calMonth)) }).map((_,i) => <div key={`e${i}`} />)}
          {eachDayOfInterval({ start: startOfMonth(calMonth), end: endOfMonth(calMonth) }).map(day => {
            const ds = format(day, 'yyyy-MM-dd')
            const data = calData.get(ds)
            const today = ds === format(new Date(), 'yyyy-MM-dd')
            const bg = data ? (data.pnl > 500 ? 'bg-emerald-600' : data.pnl > 0 ? 'bg-emerald-400' : data.pnl > -500 ? 'bg-red-400' : 'bg-red-600') : ''
            return (
              <div key={ds} className={`aspect-square rounded-md flex items-center justify-center text-[10px] font-medium ${
                data ? `${bg} text-white` : 'text-zinc-600'
              } ${today ? 'ring-1 ring-primary' : ''}`}>
                {format(day, 'd')}
              </div>
            )
          })}
        </div>
        <div className="flex gap-3 justify-center mt-3 text-[10px] text-zinc-500">
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-emerald-600" />Big Win</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-emerald-400" />Win</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-red-400" />Loss</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-red-600" />Big Loss</span>
        </div>
      </div>
    </div>
  )
}

function OCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="bg-surface-200/50 border border-white/5 rounded-xl p-3">
      <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider mb-1">{label}</p>
      <p className={`text-xl font-mono font-bold ${color}`}>{value}</p>
    </div>
  )
}
