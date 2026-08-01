import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { getEntries, getEntryCount } from '@/lib/entries'
import { generateInsights, type Insight } from '@/lib/insights'
import { useAppStore } from '@/stores/appStore'

export function Insights() {
  const { refreshKey } = useAppStore()
  const [count, setCount] = useState(0)
  const [insights, setInsights] = useState<Insight[]>([])

  useEffect(() => { load() }, [refreshKey])

  const load = async () => {
    const c = await getEntryCount()
    setCount(c)
    if (c >= 3) {
      const entries = await getEntries({ limit: 500 })
      setInsights(generateInsights(entries))
    }
  }

  const confStyle = (c: string) => {
    switch (c) {
      case 'strong': return { label: '● Strong Signal', cls: 'text-win' }
      case 'moderate': return { label: '● Moderate', cls: 'text-primary' }
      default: return { label: '● Emerging', cls: 'text-amber-400' }
    }
  }

  const typeColor = (type: string) => {
    switch (type) {
      case 'positive': return 'border-l-emerald-500/60'
      case 'warning': return 'border-l-red-400/60'
      default: return 'border-l-sky-400/60'
    }
  }

  if (count < 3) {
    return (
      <div className="p-6 h-full flex items-center justify-center">
        <div className="text-center max-w-sm">
          <div className="w-14 h-14 rounded-xl flex items-center justify-center mb-4" style={{ background: 'rgba(14,165,233,0.08)', border: '1px solid rgba(14,165,233,0.2)' }}>
            <span className="text-sky-400 text-lg font-bold">AI</span>
          </div>
          <h2 className="text-xl font-bold text-white mb-2">AI Insights Unlock at 5 Entries</h2>
          <p className="text-sm text-zinc-500 leading-relaxed mb-4">
            You have {count} entr{count === 1 ? 'y' : 'ies'}. Keep journaling and we'll discover
            patterns in your data you can't see yourself.
          </p>
          <div className="w-full h-2 bg-surface-200 rounded-full overflow-hidden">
            <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${(count / 5) * 100}%` }} />
          </div>
          <p className="text-xs text-primary font-semibold mt-2">{5 - count} more to unlock</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 overflow-y-auto h-full">
      <div className="mb-5">
        <h1 className="text-xl font-bold text-white">Insights</h1>
        <p className="text-sm text-zinc-500 mt-1">{insights.length} patterns from {count} entries</p>
      </div>

      {insights.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-3" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <span className="text-white/40 text-xs font-bold">...</span>
          </div>
          <p className="text-zinc-400 font-semibold">Analyzing your data...</p>
          <p className="text-zinc-600 text-sm mt-1">Add more varied data (sleep, mood, P&L) to unlock insights.</p>
        </div>
      ) : (
        <div className="space-y-4 max-w-2xl">
          {insights.map((insight, i) => {
            const conf = confStyle(insight.confidence)
            return (
              <motion.div key={insight.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className={`p-5 rounded-xl border border-white/5 bg-surface-100 hover:border-white/8 transition-colors border-l-[3px] ${typeColor((insight as any).type || 'neutral')}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">{insight.category}</span>
                  </div>
                  <span className={`text-[10px] font-semibold ${conf.cls}`}>{conf.label}</span>
                </div>
                <h3 className="text-base font-bold text-white mb-1.5">{insight.title}</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{insight.description}</p>
                <p className="text-[10px] text-zinc-600 mt-3">Based on {insight.sampleSize} data points</p>
              </motion.div>
            )
          })}

          {/* Trading Guardian subtle promo */}
          {insights.some(i => ['revenge_cost','fomo_cost','stop_moved'].includes(i.id)) && (
            <div className="p-5 rounded-xl border border-accent/20 bg-accent/5 mt-6">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-accent">Sentinel</span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-accent">Trading Guardian</span>
              </div>
              <p className="text-sm text-zinc-400 leading-relaxed">
                See these patterns? Trading Guardian locks your settings so you physically can't break your rules. Make discipline automatic.
              </p>
              <p className="text-xs text-accent font-semibold mt-2 cursor-pointer hover:underline">Learn more →</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
