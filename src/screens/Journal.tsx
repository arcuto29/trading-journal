import { useEffect, useState } from 'react'
import { format, parseISO } from 'date-fns'
import { Search, Filter } from 'lucide-react'
import { motion } from 'framer-motion'
import { getEntries } from '@/lib/entries'
import { gradeColor } from '@/lib/grading'
import { useAppStore } from '@/stores/appStore'
import type { JournalEntry } from '@/types'

const MOOD = ['😫','😟','😐','🙂','😄']

type FilterKey = 'all'|'wins'|'losses'|'revenge'|'fomo'|'overtrade'|'disciplined'
const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'wins', label: '💚 Wins' },
  { key: 'losses', label: '🔴 Losses' },
  { key: 'disciplined', label: '✅ Disciplined' },
  { key: 'revenge', label: '😤 Revenge' },
  { key: 'fomo', label: '😱 FOMO' },
  { key: 'overtrade', label: '⚡ Overtrade' },
]

export function Journal() {
  const { refreshKey, setSelectedEntryId } = useAppStore()
  const [entries, setEntries] = useState<JournalEntry[]>([])
  const [filter, setFilter] = useState<FilterKey>('all')
  const [search, setSearch] = useState('')

  useEffect(() => { load() }, [refreshKey, filter])

  const load = async () => {
    const opts: any = { limit: 200 }
    if (filter === 'wins') opts.profitable = true
    else if (filter === 'losses') opts.profitable = false
    else if (filter === 'revenge') opts.revenge = true
    else if (filter === 'fomo') opts.fomo = true
    else if (filter === 'overtrade') opts.overtrade = true
    else if (filter === 'disciplined') opts.gradeFilter = ['A+','A','A-']
    setEntries(await getEntries(opts))
  }

  const filtered = search
    ? entries.filter(e =>
        e.best_decision?.toLowerCase().includes(search.toLowerCase()) ||
        e.biggest_mistake?.toLowerCase().includes(search.toLowerCase()) ||
        e.improve_tomorrow?.toLowerCase().includes(search.toLowerCase()) ||
        e.date.includes(search)
      )
    : entries

  return (
    <div className="p-6 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-white">Journal</h1>
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-surface-100 border border-white/5 rounded-lg px-3 py-1.5 gap-2">
            <Search size={13} className="text-zinc-500" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search..." className="bg-transparent text-sm text-white outline-none w-40 placeholder:text-zinc-600" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-1.5 mb-4 flex-wrap">
        {FILTERS.map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
              filter === f.key
                ? 'bg-primary/12 border-primary/40 text-primary'
                : 'bg-surface-100 border-white/5 text-zinc-500 hover:text-zinc-300 hover:border-white/10'
            }`}>{f.label}</button>
        ))}
      </div>

      {/* Count */}
      <p className="text-[11px] text-zinc-600 mb-2 font-medium">{filtered.length} entries</p>

      {/* List */}
      <div className="flex-1 overflow-y-auto space-y-2 pr-1">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <p className="text-4xl mb-3">📔</p>
            <p className="text-zinc-400 font-semibold">No entries yet</p>
            <p className="text-zinc-600 text-sm mt-1">Click "Log Session" to create your first entry</p>
          </div>
        ) : filtered.map((entry, i) => (
          <motion.button
            key={entry.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(i * 0.03, 0.3) }}
            onClick={() => setSelectedEntryId(entry.id)}
            className="w-full text-left p-4 rounded-xl border border-white/5 bg-surface-100 hover:bg-surface-200 hover:border-white/8 transition-all group"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-white">{format(parseISO(entry.date), 'EEE, MMM d')}</span>
                {entry.mood_rating && <span className="text-sm">{MOOD[entry.mood_rating - 1]}</span>}
              </div>
              {entry.grade && (
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded" style={{ color: gradeColor(entry.grade), background: `${gradeColor(entry.grade)}15` }}>
                  {entry.grade}
                </span>
              )}
            </div>
            <div className="flex items-center justify-between">
              {entry.net_pnl != null ? (
                <span className={`text-lg font-mono font-bold ${entry.net_pnl >= 0 ? 'text-win' : 'text-loss'}`}>
                  {entry.net_pnl >= 0 ? '+' : ''}{entry.net_pnl.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })}
                </span>
              ) : <span className="text-sm text-zinc-600">No P&L</span>}
              <div className="flex items-center gap-1.5">
                {entry.trade_count != null && <span className="text-[11px] text-zinc-500">{entry.trade_count} trades</span>}
                {entry.revenge_trade === 1 && <span className="text-[10px] px-1.5 py-0.5 rounded bg-loss/10 text-loss font-semibold">Revenge</span>}
                {entry.fomo === 1 && <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 font-semibold">FOMO</span>}
              </div>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  )
}
