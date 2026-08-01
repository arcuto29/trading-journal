import { Minus, Square, X } from 'lucide-react'

export function TitleBar() {
  return (
    <div
      className="h-8 flex items-center justify-between px-4 bg-surface border-b border-white/5 shrink-0"
      style={{ WebkitAppRegion: 'drag' } as any}
    >
      <span className="text-[11px] font-semibold text-primary tracking-wider uppercase">
        Trading Journal <span className="text-zinc-500 ml-1">by Priisma</span>
      </span>
      <div className="flex items-center gap-1" style={{ WebkitAppRegion: 'no-drag' } as any}>
        <button
          onClick={() => window.electronAPI.minimize()}
          className="w-7 h-7 flex items-center justify-center rounded hover:bg-white/5 text-zinc-500 hover:text-zinc-300 transition-colors"
        >
          <Minus size={14} />
        </button>
        <button
          onClick={() => window.electronAPI.maximize()}
          className="w-7 h-7 flex items-center justify-center rounded hover:bg-white/5 text-zinc-500 hover:text-zinc-300 transition-colors"
        >
          <Square size={11} />
        </button>
        <button
          onClick={() => window.electronAPI.close()}
          className="w-7 h-7 flex items-center justify-center rounded hover:bg-red-500/20 text-zinc-500 hover:text-red-400 transition-colors"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  )
}
