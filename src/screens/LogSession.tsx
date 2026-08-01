import { useState, useEffect } from 'react'
import { X, ChevronLeft, ChevronRight, Check } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { createEntry, getTags } from '@/lib/entries'
import { useAppStore } from '@/stores/appStore'
import toast from 'react-hot-toast'
import type { Tag } from '@/types'

export function LogSessionModal() {
  const { setShowLogSession, refresh } = useAppStore()
  const [step, setStep] = useState(0)
  const [tags, setTags] = useState<Tag[]>([])
  const [saving, setSaving] = useState(false)

  // Session
  const [tradeCount, setTradeCount] = useState(0)
  const [pnl, setPnl] = useState('')
  const [followedPlan, setFollowedPlan] = useState('')
  const [revenge, setRevenge] = useState(false)
  const [overtrade, setOvertrade] = useState(false)
  const [fomo, setFomo] = useState(false)
  const [movedStop, setMovedStop] = useState(false)

  // Reflection
  const [bestDecision, setBestDecision] = useState('')
  const [biggestMistake, setBiggestMistake] = useState('')
  const [ruleBreakTrigger, setRuleBreakTrigger] = useState('')
  const [improveTomorrow, setImproveTomorrow] = useState('')

  // Tags
  const [selectedTags, setSelectedTags] = useState<string[]>([])

  useEffect(() => { getTags().then(setTags) }, [])

  const handleSave = async () => {
    setSaving(true)
    try {
      await createEntry({
        trade_count: tradeCount || null,
        net_pnl: pnl ? parseFloat(pnl) : null,
        followed_plan: followedPlan as any || null,
        revenge_trade: revenge ? 1 : 0,
        overtrade: overtrade ? 1 : 0,
        fomo: fomo ? 1 : 0,
        moved_stop_loss: movedStop ? 1 : 0,
        best_decision: bestDecision || null,
        biggest_mistake: biggestMistake || null,
        rule_break_trigger: ruleBreakTrigger || null,
        improve_tomorrow: improveTomorrow || null,
        tagIds: selectedTags,
      })
      toast.success('Entry saved!')
      refresh()
      setShowLogSession(false)
    } catch (e) {
      toast.error('Failed to save')
    } finally {
      setSaving(false)
    }
  }

  const TOTAL_STEPS = 3
  const steps = ['Session', 'Reflection', 'Tags']

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-surface-100 border border-white/8 rounded-2xl w-[560px] max-h-[85vh] flex flex-col shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-white/5">
          <div className="flex items-center gap-3">
            {steps.map((_, i) => (
              <div key={i} className={`h-1.5 rounded-full transition-all ${
                i === step ? 'w-6 bg-primary' : i < step ? 'w-3 bg-primary/50' : 'w-3 bg-zinc-700'
              }`} />
            ))}
          </div>
          <button onClick={() => setShowLogSession(false)} className="text-zinc-500 hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.15 }}>
              {step === 0 && (
                <div className="space-y-5">
                  <div>
                    <p className="text-xs text-primary font-bold uppercase tracking-wider mb-1">Session</p>
                    <h2 className="text-xl font-bold text-white">How Did It Go?</h2>
                    <p className="text-sm text-zinc-500 mt-0.5">Be honest. This data is for you.</p>
                  </div>
                  <NumberField label="Trades taken" value={tradeCount} onChange={setTradeCount} min={0} max={50} />
                  <InputField label="Net P&L" prefix="$" value={pnl} onChange={setPnl} placeholder="+500 or -200" allowNeg />
                  <SegmentField label="Followed your rules?" options={[{v:'yes',l:'Yes'},{v:'mostly',l:'Mostly'},{v:'no',l:'No'}]} value={followedPlan} onChange={setFollowedPlan} />
                  <p className="text-sm text-zinc-400 font-medium pt-1">Did any of these happen?</p>
                  <ToggleRow label="Revenge traded?" value={revenge} onChange={setRevenge} />
                  <ToggleRow label="Overtraded?" value={overtrade} onChange={setOvertrade} />
                  <ToggleRow label="FOMO?" value={fomo} onChange={setFomo} />
                  <ToggleRow label="Moved/removed a stop?" value={movedStop} onChange={setMovedStop} />
                </div>
              )}
              {step === 1 && (
                <div className="space-y-5">
                  <div>
                    <p className="text-xs text-accent font-bold uppercase tracking-wider mb-1">Reflection</p>
                    <h2 className="text-xl font-bold text-white">Quick Thoughts</h2>
                    <p className="text-sm text-zinc-500 mt-0.5">Optional. Keep it short.</p>
                  </div>
                  <TextArea label="🎯 Best decision today?" value={bestDecision} onChange={setBestDecision} placeholder="e.g. Cut my loss early on NQ short" />
                  <TextArea label="⚠️ Biggest mistake?" value={biggestMistake} onChange={setBiggestMistake} placeholder="e.g. Sized up after win streak" />
                  <TextArea label="🔍 What triggered any rule break?" value={ruleBreakTrigger} onChange={setRuleBreakTrigger} placeholder="e.g. Frustrated after 2 losses" />
                  <TextArea label="📈 One thing to improve tomorrow?" value={improveTomorrow} onChange={setImproveTomorrow} placeholder="e.g. Wait for A+ setups only" />
                </div>
              )}
              {step === 2 && (
                <div className="space-y-5">
                  <div>
                    <p className="text-xs text-amber-400 font-bold uppercase tracking-wider mb-1">Tags</p>
                    <h2 className="text-xl font-bold text-white">Categorize This Session</h2>
                    <p className="text-sm text-zinc-500 mt-0.5">Optional. Helps with filtering later.</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {tags.map(tag => (
                      <button key={tag.id} onClick={() => setSelectedTags(s => s.includes(tag.id) ? s.filter(x => x !== tag.id) : [...s, tag.id])}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                          selectedTags.includes(tag.id) ? 'bg-primary/15 border-primary/40 text-primary' : 'bg-surface-200 border-white/5 text-zinc-400 hover:text-white'
                        }`}>{tag.name}</button>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-5 py-3 border-t border-white/5">
          {step > 0 ? (
            <button onClick={() => setStep(step - 1)} className="flex items-center gap-1 text-sm text-zinc-400 hover:text-white transition-colors">
              <ChevronLeft size={14} /> Back
            </button>
          ) : <div />}
          {step < TOTAL_STEPS - 1 ? (
            <button onClick={() => setStep(step + 1)}
              className="flex items-center gap-1 px-4 py-2 bg-primary text-surface text-sm font-bold rounded-lg hover:bg-primary-500 transition-colors">
              Next <ChevronRight size={14} />
            </button>
          ) : (
            <button onClick={handleSave} disabled={saving}
              className="flex items-center gap-1.5 px-4 py-2 bg-win text-white text-sm font-bold rounded-lg hover:bg-win/90 transition-colors disabled:opacity-50">
              <Check size={14} /> {saving ? 'Saving...' : 'Save Entry'}
            </button>
          )}
        </div>
      </motion.div>
    </div>
  )
}

// --- Sub-components ---
function SegmentField({ label, options, value, onChange }: { label: string; options: { v: string; l: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <p className="text-sm text-zinc-300 font-medium mb-2">{label}</p>
      <div className="flex rounded-lg overflow-hidden border border-white/5">
        {options.map(o => (
          <button key={o.v} onClick={() => onChange(o.v)}
            className={`flex-1 py-2 text-sm font-medium transition-all ${
              value === o.v ? 'bg-primary text-surface' : 'bg-surface-200 text-zinc-400 hover:text-white'
            }`}>{o.l}</button>
        ))}
      </div>
    </div>
  )
}

function NumberField({ label, value, onChange, min, max }: { label: string; value: number; onChange: (v: number) => void; min: number; max: number }) {
  return (
    <div>
      <p className="text-sm text-zinc-300 font-medium mb-2">{label}</p>
      <div className="flex items-center gap-3">
        <button onClick={() => onChange(Math.max(min, value - 1))} className="w-9 h-9 rounded-lg bg-surface-200 border border-white/5 text-white font-bold hover:bg-surface-300 transition-colors">-</button>
        <span className="text-xl font-mono font-bold text-white w-10 text-center">{value}</span>
        <button onClick={() => onChange(Math.min(max, value + 1))} className="w-9 h-9 rounded-lg bg-surface-200 border border-white/5 text-white font-bold hover:bg-surface-300 transition-colors">+</button>
      </div>
    </div>
  )
}

function InputField({ label, prefix, value, onChange, placeholder, allowNeg }: { label: string; prefix?: string; value: string; onChange: (v: string) => void; placeholder?: string; allowNeg?: boolean }) {
  return (
    <div>
      <p className="text-sm text-zinc-300 font-medium mb-2">{label}</p>
      <div className="flex items-center bg-surface-200 border border-white/5 rounded-lg px-3 py-2">
        {prefix && <span className="text-zinc-500 font-mono mr-1">{prefix}</span>}
        <input value={value} onChange={e => {
          const v = e.target.value
          if (v === '' || v === '-' || (allowNeg ? /^-?\d*\.?\d*$/ : /^\d*\.?\d*$/).test(v)) onChange(v)
        }} placeholder={placeholder} className="flex-1 bg-transparent text-white font-mono outline-none placeholder:text-zinc-600" />
      </div>
    </div>
  )
}

function ToggleRow({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!value)}
      className={`w-full flex items-center justify-between px-4 py-3 rounded-lg border transition-all ${
        value ? 'bg-loss/10 border-loss/40' : 'bg-surface-200 border-white/5 hover:border-white/10'
      }`}>
      <span className={`text-sm font-medium ${value ? 'text-white' : 'text-zinc-400'}`}>{label}</span>
      <div className={`w-5 h-5 rounded-full flex items-center justify-center ${value ? 'bg-loss' : 'bg-zinc-700'}`}>
        {value && <span className="text-white text-xs font-bold">!</span>}
      </div>
    </button>
  )
}

function TextArea({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div>
      <p className="text-sm text-zinc-300 font-medium mb-2">{label}</p>
      <textarea value={value} onChange={e => onChange(e.target.value.slice(0, 200))} placeholder={placeholder} rows={2}
        className="w-full bg-surface-200 border border-white/5 rounded-lg px-3 py-2 text-sm text-white outline-none resize-none placeholder:text-zinc-600 focus:border-white/20 transition-colors" />
      <p className="text-[10px] text-zinc-600 text-right mt-0.5">{value.length}/200</p>
    </div>
  )
}
