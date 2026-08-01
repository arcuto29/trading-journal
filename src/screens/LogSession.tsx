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

  // Notes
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
      toast.success('Session logged')
      refresh()
      setShowLogSession(false)
    } catch (e) {
      toast.error('Failed to save')
    } finally {
      setSaving(false)
    }
  }

  const TOTAL_STEPS = 3
  const steps = ['Session', 'Notes', 'Tags']

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.2 }}
        className="w-[520px] max-h-[80vh] flex flex-col shadow-2xl overflow-hidden"
        style={{
          background: 'rgba(12, 12, 16, 0.92)',
          backdropFilter: 'blur(24px)',
          border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: '16px',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-white/[0.04]">
          <div className="flex items-center gap-2">
            {steps.map((s, i) => (
              <button key={i} onClick={() => setStep(i)} className="flex items-center gap-1.5">
                <div className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === step ? 'w-5 bg-sky-400' : i < step ? 'w-2 bg-sky-400/40' : 'w-2 bg-white/10'
                }`} />
              </button>
            ))}
            <span className="text-[11px] text-white/25 ml-2 font-medium">{steps[step]}</span>
          </div>
          <button onClick={() => setShowLogSession(false)} className="text-white/30 hover:text-white/60 transition-colors p-1">
            <X size={16} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.12 }}>
              {step === 0 && (
                <div className="space-y-4">
                  <NumberField label="Trades" value={tradeCount} onChange={setTradeCount} min={0} max={50} />
                  <InputField label="P&L" prefix="$" value={pnl} onChange={setPnl} placeholder="0" allowNeg />
                  <SegmentField label="Followed rules" options={[{v:'yes',l:'Yes'},{v:'mostly',l:'Mostly'},{v:'no',l:'No'}]} value={followedPlan} onChange={setFollowedPlan} />
                  <div className="pt-2 space-y-1.5">
                    <p className="text-[10px] font-semibold uppercase tracking-[2px] text-white/25 mb-2">Violations</p>
                    <ToggleRow label="Revenge trade" value={revenge} onChange={setRevenge} />
                    <ToggleRow label="Overtrade" value={overtrade} onChange={setOvertrade} />
                    <ToggleRow label="FOMO entry" value={fomo} onChange={setFomo} />
                    <ToggleRow label="Moved stop loss" value={movedStop} onChange={setMovedStop} />
                  </div>
                </div>
              )}
              {step === 1 && (
                <div className="space-y-4">
                  <TextArea label="Best trade / decision" value={bestDecision} onChange={setBestDecision} placeholder="Shorted NQ at resistance, held to target" />
                  <TextArea label="Worst trade / mistake" value={biggestMistake} onChange={setBiggestMistake} placeholder="Sized up after 2 winners" />
                  <TextArea label="What caused any rule break" value={ruleBreakTrigger} onChange={setRuleBreakTrigger} placeholder="Frustration after stopping out twice" />
                  <TextArea label="Tomorrow's focus" value={improveTomorrow} onChange={setImproveTomorrow} placeholder="Only A+ setups, max 3 trades" />
                </div>
              )}
              {step === 2 && (
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[2px] text-white/25 mb-3">Session type</p>
                  <div className="flex flex-wrap gap-1.5">
                    {tags.map(tag => (
                      <button key={tag.id} onClick={() => setSelectedTags(s => s.includes(tag.id) ? s.filter(x => x !== tag.id) : [...s, tag.id])}
                        className={`px-3 py-1.5 rounded-md text-[12px] font-medium border transition-all ${
                          selectedTags.includes(tag.id)
                            ? 'bg-sky-500/10 border-sky-500/30 text-sky-300'
                            : 'bg-white/[0.02] border-white/[0.06] text-white/40 hover:text-white/60 hover:border-white/10'
                        }`}>{tag.name}</button>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-5 py-3 border-t border-white/[0.04]">
          {step > 0 ? (
            <button onClick={() => setStep(step - 1)} className="flex items-center gap-1 text-[12px] text-white/30 hover:text-white/60 transition-colors font-medium">
              <ChevronLeft size={12} /> Back
            </button>
          ) : <div />}
          {step < TOTAL_STEPS - 1 ? (
            <button onClick={() => setStep(step + 1)} className="btn-primary flex items-center gap-1 px-4 py-2 text-[12px] press-scale">
              Next <ChevronRight size={12} />
            </button>
          ) : (
            <button onClick={handleSave} disabled={saving}
              className="flex items-center gap-1.5 px-4 py-2 rounded-[10px] text-[12px] font-bold text-white transition-all press-scale disabled:opacity-40"
              style={{ background: 'linear-gradient(135deg, #10b981, #059669)', boxShadow: '0 2px 12px rgba(16,185,129,0.3)' }}>
              <Check size={12} /> {saving ? 'Saving...' : 'Save'}
            </button>
          )}
        </div>
      </motion.div>
    </div>
  )
}

// ─── Sub-components (neutral, clinical, fast) ───

function SegmentField({ label, options, value, onChange }: { label: string; options: { v: string; l: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-[2px] text-white/25 mb-2">{label}</p>
      <div className="flex rounded-lg overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.06)' }}>
        {options.map(o => (
          <button key={o.v} onClick={() => onChange(o.v)}
            className={`flex-1 py-2 text-[12px] font-semibold transition-all ${
              value === o.v ? 'bg-sky-500/15 text-sky-300' : 'bg-white/[0.02] text-white/30 hover:text-white/50'
            }`}>{o.l}</button>
        ))}
      </div>
    </div>
  )
}

function NumberField({ label, value, onChange, min, max }: { label: string; value: number; onChange: (v: number) => void; min: number; max: number }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-[2px] text-white/25 mb-2">{label}</p>
      <div className="flex items-center gap-3">
        <button onClick={() => onChange(Math.max(min, value - 1))} className="w-8 h-8 rounded-md bg-white/[0.03] border border-white/[0.06] text-white/50 font-bold text-sm hover:bg-white/[0.06] transition-colors">−</button>
        <span className="text-xl font-mono font-bold text-white w-8 text-center">{value}</span>
        <button onClick={() => onChange(Math.min(max, value + 1))} className="w-8 h-8 rounded-md bg-white/[0.03] border border-white/[0.06] text-white/50 font-bold text-sm hover:bg-white/[0.06] transition-colors">+</button>
      </div>
    </div>
  )
}

function InputField({ label, prefix, value, onChange, placeholder, allowNeg }: { label: string; prefix?: string; value: string; onChange: (v: string) => void; placeholder?: string; allowNeg?: boolean }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-[2px] text-white/25 mb-2">{label}</p>
      <div className="flex items-center rounded-md px-3 py-2" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
        {prefix && <span className="text-white/25 font-mono text-sm mr-1">{prefix}</span>}
        <input value={value} onChange={e => {
          const v = e.target.value
          if (v === '' || v === '-' || (allowNeg ? /^-?\d*\.?\d*$/ : /^\d*\.?\d*$/).test(v)) onChange(v)
        }} placeholder={placeholder} className="flex-1 bg-transparent text-white font-mono text-sm outline-none placeholder:text-white/15" />
      </div>
    </div>
  )
}

function ToggleRow({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!value)}
      className="w-full flex items-center justify-between px-3 py-2.5 rounded-md transition-all"
      style={{
        background: value ? 'rgba(239, 68, 68, 0.06)' : 'rgba(255,255,255,0.015)',
        border: `1px solid ${value ? 'rgba(239, 68, 68, 0.2)' : 'rgba(255,255,255,0.04)'}`,
      }}>
      <span className={`text-[12px] font-medium ${value ? 'text-red-300' : 'text-white/35'}`}>{label}</span>
      <div className={`w-4 h-4 rounded-full flex items-center justify-center transition-all ${value ? 'bg-red-500/80' : 'bg-white/8'}`}>
        {value && <span className="text-white text-[9px] font-bold">✓</span>}
      </div>
    </button>
  )
}

function TextArea({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-[2px] text-white/25 mb-2">{label}</p>
      <textarea value={value} onChange={e => onChange(e.target.value.slice(0, 200))} placeholder={placeholder} rows={2}
        className="w-full rounded-md px-3 py-2 text-[12px] text-white/80 outline-none resize-none placeholder:text-white/15 transition-colors"
        style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}
      />
    </div>
  )
}
