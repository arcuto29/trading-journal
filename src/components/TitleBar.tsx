import { Minus, Square, X } from 'lucide-react'

export function TitleBar() {
  return (
    <div
      className="h-9 flex items-center justify-between px-5 shrink-0 relative z-10"
      style={{ WebkitAppRegion: 'drag' } as any}
    >
      {/* Brand */}
      <div className="flex items-center gap-2">
        <span className="gradient-text text-[11px] font-bold tracking-[2px] uppercase">
          Rewind
        </span>
        <span className="text-[10px] text-white/20 font-medium">by Priisma</span>
      </div>

      {/* Window Controls */}
      <div className="flex items-center gap-0.5" style={{ WebkitAppRegion: 'no-drag' } as any}>
        <button
          onClick={() => window.electronAPI.minimize()}
          className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-white/[0.04] text-white/30 hover:text-white/60 transition-colors"
        >
          <Minus size={12} />
        </button>
        <button
          onClick={() => window.electronAPI.maximize()}
          className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-white/[0.04] text-white/30 hover:text-white/60 transition-colors"
        >
          <Square size={9} />
        </button>
        <button
          onClick={() => window.electronAPI.close()}
          className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-red-500/10 text-white/30 hover:text-red-400 transition-colors"
        >
          <X size={13} />
        </button>
      </div>
    </div>
  )
}
