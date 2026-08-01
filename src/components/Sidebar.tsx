import { LayoutDashboard, BookOpen, Lightbulb, BarChart3, Settings, Plus } from 'lucide-react'
import { useAppStore } from '@/stores/appStore'
import { motion } from 'framer-motion'

const NAV_ITEMS = [
  { id: 'dashboard' as const, icon: LayoutDashboard, label: 'Today' },
  { id: 'journal' as const, icon: BookOpen, label: 'Journal' },
  { id: 'insights' as const, icon: Lightbulb, label: 'Insights' },
  { id: 'stats' as const, icon: BarChart3, label: 'Stats' },
  { id: 'settings' as const, icon: Settings, label: 'Settings' },
]

export function Sidebar() {
  const { screen, setScreen, setShowLogSession } = useAppStore()

  return (
    <aside className="w-[200px] h-full flex flex-col border-r border-white/5 bg-surface-50 shrink-0">
      {/* Log Session Button */}
      <div className="p-3">
        <button
          onClick={() => setShowLogSession(true)}
          className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl bg-primary/10 border border-primary/30 text-primary text-sm font-semibold hover:bg-primary/20 transition-all active:scale-[0.97]"
        >
          <Plus size={16} />
          Log Session
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-1 space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const isActive = screen === item.id
          return (
            <button
              key={item.id}
              onClick={() => setScreen(item.id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all relative ${
                isActive
                  ? 'text-white'
                  : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/3'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="sidebar-active"
                  className="absolute inset-0 bg-white/5 rounded-lg border border-white/8"
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              )}
              <item.icon size={16} className="relative z-10" />
              <span className="relative z-10">{item.label}</span>
            </button>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-white/5">
        <p className="text-[10px] text-zinc-600 text-center">
          v1.0.0 — All data local
        </p>
      </div>
    </aside>
  )
}
