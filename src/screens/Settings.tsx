import { Download, Upload, Shield, Info, Zap, Flame, Trophy, FileText, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { getStreak, getEntryCount, resetAllData } from '@/lib/entries'
import { doExport } from '@/lib/export'
import { useAppStore } from '@/stores/appStore'
import { ImportModal } from '@/components/ImportModal'
import toast from 'react-hot-toast'

const THEMES = [
  { id: 'horizon', name: 'Horizon', desc: 'Sky blue + amber', preview: ['#0ea5e9', '#f59e0b'] },
  { id: 'midnight', name: 'Midnight', desc: 'Red + blue, pure black', preview: ['#ef4444', '#3b82f6'] },
  { id: 'arctic', name: 'Arctic', desc: 'Cyan, cold + clinical', preview: ['#22d3ee', '#e2e8f0'] },
  { id: 'ember', name: 'Ember', desc: 'Orange + gold, aggressive', preview: ['#f97316', '#eab308'] },
  { id: 'phantom', name: 'Phantom', desc: 'Purple + pink, moody', preview: ['#a855f7', '#ec4899'] },
  { id: 'terminal', name: 'Terminal', desc: 'Green, hacker mode', preview: ['#22c55e', '#84cc16'] },
] as const

export function Settings() {
  const { refreshKey, theme, setTheme, refresh } = useAppStore()
  const [streak, setStreak] = useState({ current_streak: 0, longest_streak: 0 })
  const [count, setCount] = useState(0)
  const [showImport, setShowImport] = useState(false)

  useEffect(() => {
    getStreak().then(s => { if (s) setStreak(s) })
    getEntryCount().then(setCount)
  }, [refreshKey])

  const handleExport = async (type: 'csv' | 'json') => {
    const ok = await doExport(type)
    if (ok) toast.success(`Exported as ${type.toUpperCase()}`)
  }

  return (
    <div className="p-6 overflow-y-auto h-full max-w-2xl">
      <h1 className="text-xl font-bold text-white mb-6">Settings</h1>

      {/* Streak Card */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        className="p-5 rounded-xl border border-white/5 bg-surface-100 mb-5">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <Flame size={20} className="text-amber-400" />
            <p className="text-2xl font-mono font-bold text-white mt-1">{streak.current_streak}</p>
            <p className="text-[10px] text-zinc-500 font-semibold uppercase">Current</p>
          </div>
          <div>
            <Trophy size={20} className="text-sky-400" />
            <p className="text-2xl font-mono font-bold text-white mt-1">{streak.longest_streak}</p>
            <p className="text-[10px] text-zinc-500 font-semibold uppercase">Longest</p>
          </div>
          <div>
            <FileText size={20} className="text-white/40" />
            <p className="text-2xl font-mono font-bold text-white mt-1">{count}</p>
            <p className="text-[10px] text-zinc-500 font-semibold uppercase">Entries</p>
          </div>
        </div>
      </motion.div>

      {/* Theme Picker */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
        className="mb-6">
        <p className="text-[10px] font-semibold uppercase tracking-[2px] text-white/25 mb-3">Theme</p>
        <div className="grid grid-cols-3 gap-2">
          {THEMES.map((t) => (
            <button
              key={t.id}
              onClick={() => setTheme(t.id as any)}
              className={`p-3 rounded-xl border transition-all text-left press-scale ${
                theme === t.id
                  ? 'border-[var(--primary)] bg-[var(--primary)]/5'
                  : 'border-white/[0.04] bg-white/[0.01] hover:border-white/[0.08]'
              }`}
            >
              <div className="flex items-center gap-1.5 mb-2">
                <div className="w-3 h-3 rounded-full" style={{ background: t.preview[0] }} />
                <div className="w-3 h-3 rounded-full" style={{ background: t.preview[1] }} />
              </div>
              <p className={`text-[11px] font-semibold ${theme === t.id ? 'text-white' : 'text-white/50'}`}>{t.name}</p>
              <p className="text-[9px] text-white/20 mt-0.5">{t.desc}</p>
            </button>
          ))}
        </div>
      </motion.div>

      {/* Export */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
        className="mb-5">
        <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider mb-3">Data</p>
        <div className="flex gap-3 flex-wrap">
          <button onClick={() => setShowImport(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-surface-100 border border-white/5 text-sm text-zinc-300 font-medium hover:bg-surface-200 hover:border-white/10 transition-all">
            <Upload size={14} /> Import CSV
          </button>
          <button onClick={() => handleExport('csv')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-surface-100 border border-white/5 text-sm text-zinc-300 font-medium hover:bg-surface-200 hover:border-white/10 transition-all">
            <Download size={14} /> Export CSV
          </button>
          <button onClick={() => handleExport('json')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-surface-100 border border-white/5 text-sm text-zinc-300 font-medium hover:bg-surface-200 hover:border-white/10 transition-all">
            <Download size={14} /> Export JSON
          </button>
        </div>
      </motion.div>

      {/* Trading Guardian */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="p-4 rounded-xl border border-accent/20 bg-accent/5 mb-5 cursor-pointer hover:border-accent/30 transition-colors">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-accent/20 flex items-center justify-center"><Shield size={18} className="text-accent" /></div>
          <div className="flex-1">
            <p className="text-sm font-bold text-white">Connect Trading Guardian</p>
            <p className="text-[11px] text-zinc-500">Auto-fill entries from your desktop discipline app</p>
          </div>
          <Zap size={14} className="text-accent" />
        </div>
      </motion.div>

      {/* About */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider mb-3">About</p>
        <div className="space-y-2">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-surface-100 border border-white/5">
            <Info size={14} className="text-zinc-500" />
            <div className="flex-1">
              <p className="text-sm font-bold text-white font-medium">Rewind by Priisma</p>
              <p className="text-[11px] text-zinc-500">Version 1.0.0</p>
            </div>
          </div>
          <div className="p-3 rounded-lg bg-surface-100 border border-white/5">
            <p className="text-[11px] text-zinc-500 leading-relaxed">
              Your data stays on your device. Always. No cloud. No tracking. No account needed. 
              This app will never collect, transmit, or sell your data.
            </p>
          </div>
        </div>
      </motion.div>

      {/* Reset */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="mt-6 mb-8">
        <button
          onClick={async () => {
            if (!confirm('Delete ALL journal data? This cannot be undone.')) return
            if (!confirm('Are you sure? Every entry, stat, and streak will be permanently erased.')) return
            await resetAllData()
            refresh()
            toast.success('All data cleared')
          }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-red-500/20 text-sm text-red-400/70 font-medium hover:bg-red-500/5 hover:border-red-500/30 transition-all"
        >
          <Trash2 size={14} /> Reset All Data
        </button>
      </motion.div>
    </div>
  )
}
