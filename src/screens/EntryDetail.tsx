import { useEffect, useState } from 'react'
import { X, Trash2 } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { motion } from 'framer-motion'
import { getEntryById, deleteEntry } from '@/lib/entries'
import { gradeColor } from '@/lib/grading'
import { useAppStore } from '@/stores/appStore'
import type { JournalEntry } from '@/types'
import toast from 'react-hot-toast'

const MOOD = ['😫','😟','😐','🙂','😄']
const SLEEP = ['😴','🥱','😑','😊','⚡']
const CONF = ['😰','😕','🤔','💪','🔥']

export function EntryDetail() {
  const { selectedEntryId, setSelectedEntryId, refresh } = useAppStore()
  const [entry, setEntry] = useState<JournalEntry | null>(null)

  useEffect(() => {
    if (selectedEntryId) getEntryById(selectedEntryId).then(e => setEntry(e ?? null))
  }, [selectedEntryId])

  const handleDelete = async () => {
    if (!selectedEntryId) return
    if (!confirm('Delete this entry? This cannot be undone.')) return
    await deleteEntry(selectedEntryId)
    toast.success('Entry deleted')
    refresh()
    setSelectedEntryId(null)
  }

  if (!entry) return null

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="bg-surface-100 border border-white/8 rounded-2xl w-[600px] max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-white/5">
          <h2 className="text-sm font-semibold text-white">{format(parseISO(entry.date), 'EEEE, MMMM d, yyyy')}</h2>
          <div className="flex items-center gap-2">
            <button onClick={handleDelete} className="p-1.5 rounded hover:bg-loss/10 text-zinc-500 hover:text-loss transition-colors"><Trash2 size={14} /></button>
            <button onClick={() => setSelectedEntryId(null)} className="p-1.5 rounded hover:bg-white/5 text-zinc-500 hover:text-white transition-colors"><X size={16} /></button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {/* Hero */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-surface-200/50 border border-white/5">
            <div className="flex items-center gap-3">
              {entry.grade && <span className="text-2xl font-mono font-bold" style={{ color: gradeColor(entry.grade) }}>{entry.grade}</span>}
              {entry.mood_rating && <span className="text-2xl">{MOOD[entry.mood_rating - 1]}</span>}
            </div>
            {entry.net_pnl != null && (
              <span className={`text-2xl font-mono font-bold ${entry.net_pnl >= 0 ? 'text-win' : 'text-loss'}`}>
                {entry.net_pnl >= 0 ? '+' : ''}{entry.net_pnl.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })}
              </span>
            )}
          </div>

          {/* Stats row */}
          <div className="flex gap-4 text-xs text-zinc-500">
            {entry.trade_count != null && <span>{entry.trade_count} trades</span>}
            {entry.market_session && <span>• {entry.market_session}</span>}
            {entry.day_of_week && <span>• {entry.day_of_week}</span>}
          </div>

          {/* Pre-session */}
          {(entry.sleep_rating || entry.confidence_rating || entry.has_plan) && (
            <Section title="Pre-Session" color="text-primary">
              <div className="grid grid-cols-3 gap-3">
                {entry.sleep_rating && <Chip label="Sleep" value={`${SLEEP[entry.sleep_rating-1]} ${entry.sleep_rating}/5`} />}
                {entry.mood_rating && <Chip label="Mood" value={`${MOOD[entry.mood_rating-1]} ${entry.mood_rating}/5`} />}
                {entry.confidence_rating && <Chip label="Confidence" value={`${CONF[entry.confidence_rating-1]} ${entry.confidence_rating}/5`} />}
                {entry.has_plan && <Chip label="Plan" value={entry.has_plan === 'yes' ? '✅ Yes' : entry.has_plan === 'sort-of' ? '🤷 Sort of' : '❌ No'} />}
                {entry.max_trades && <Chip label="Max Trades" value={String(entry.max_trades)} />}
                {entry.max_loss && <Chip label="Max Loss" value={`$${entry.max_loss}`} />}
              </div>
            </Section>
          )}

          {/* Violations */}
          {(entry.revenge_trade || entry.overtrade || entry.fomo || entry.moved_stop_loss) && (
            <Section title="Violations" color="text-loss">
              <div className="flex flex-wrap gap-2">
                {entry.revenge_trade === 1 && <Badge label="😤 Revenge Trade" color="loss" />}
                {entry.overtrade === 1 && <Badge label="⚡ Overtraded" color="orange" />}
                {entry.fomo === 1 && <Badge label="😱 FOMO" color="amber" />}
                {entry.moved_stop_loss === 1 && <Badge label="🚫 Moved Stop" color="loss" />}
              </div>
            </Section>
          )}

          {/* Plan status */}
          {entry.followed_plan && (
            <div className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border ${
              entry.followed_plan === 'yes' ? 'bg-win/5 border-win/20' :
              entry.followed_plan === 'mostly' ? 'bg-primary/5 border-primary/20' : 'bg-loss/5 border-loss/20'
            }`}>
              <span className="text-base">{entry.followed_plan === 'yes' ? '✅' : entry.followed_plan === 'mostly' ? '🔶' : '❌'}</span>
              <span className={`text-sm font-semibold ${
                entry.followed_plan === 'yes' ? 'text-win' : entry.followed_plan === 'mostly' ? 'text-primary' : 'text-loss'
              }`}>{entry.followed_plan === 'yes' ? 'Followed Plan' : entry.followed_plan === 'mostly' ? 'Mostly Followed' : 'Did Not Follow Plan'}</span>
            </div>
          )}

          {/* Reflections */}
          {(entry.best_decision || entry.biggest_mistake || entry.rule_break_trigger || entry.improve_tomorrow) && (
            <Section title="Reflections" color="text-win">
              <div className="space-y-3">
                {entry.best_decision && <Reflection emoji="🎯" label="Best Decision" text={entry.best_decision} />}
                {entry.biggest_mistake && <Reflection emoji="⚠️" label="Biggest Mistake" text={entry.biggest_mistake} />}
                {entry.rule_break_trigger && <Reflection emoji="🔍" label="Rule Break Trigger" text={entry.rule_break_trigger} />}
                {entry.improve_tomorrow && <Reflection emoji="📈" label="Improve Tomorrow" text={entry.improve_tomorrow} />}
              </div>
            </Section>
          )}

          {/* Tags */}
          {entry.tags && entry.tags.length > 0 && (
            <Section title="Tags" color="text-zinc-400">
              <div className="flex flex-wrap gap-1.5">
                {entry.tags.map(t => (
                  <span key={t} className="px-2.5 py-1 rounded-md bg-primary/10 border border-primary/20 text-primary text-xs font-medium">{t}</span>
                ))}
              </div>
            </Section>
          )}
        </div>
      </motion.div>
    </div>
  )
}

function Section({ title, color, children }: { title: string; color: string; children: React.ReactNode }) {
  return (
    <div>
      <p className={`text-[10px] font-bold uppercase tracking-wider mb-2 ${color}`}>{title}</p>
      {children}
    </div>
  )
}

function Chip({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-surface-200 rounded-lg px-3 py-2">
      <p className="text-[10px] text-zinc-500">{label}</p>
      <p className="text-sm text-white font-medium mt-0.5">{value}</p>
    </div>
  )
}

function Badge({ label, color }: { label: string; color: string }) {
  const cls = color === 'loss' ? 'bg-loss/15 text-loss' : color === 'orange' ? 'bg-orange-500/15 text-orange-400' : 'bg-amber-500/15 text-amber-400'
  return <span className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${cls}`}>{label}</span>
}

function Reflection({ emoji, label, text }: { emoji: string; label: string; text: string }) {
  return (
    <div>
      <p className="text-[11px] text-zinc-500 font-medium mb-0.5">{emoji} {label}</p>
      <p className="text-sm text-zinc-200 leading-relaxed pl-5">{text}</p>
    </div>
  )
}
