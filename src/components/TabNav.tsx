import { LayoutDashboard, BookOpen, Lightbulb, BarChart3, Shield, Settings, Plus } from 'lucide-react'
import { useAppStore } from '@/stores/appStore'

const TABS = [
  { id: 'dashboard' as const, icon: LayoutDashboard, label: 'Today' },
  { id: 'journal' as const, icon: BookOpen, label: 'Journal' },
  { id: 'stats' as const, icon: BarChart3, label: 'Stats' },
  { id: 'risk' as const, icon: Shield, label: 'Risk' },
  { id: 'insights' as const, icon: Lightbulb, label: 'Insights' },
  { id: 'settings' as const, icon: Settings, label: 'Settings' },
]

export function TabNav() {
  const { screen, setScreen, setShowLogSession } = useAppStore()

  return (
    <div className="flex items-center justify-between px-8 py-2 border-b border-white/[0.04] relative z-10">
      {/* Tabs */}
      <nav className="flex items-center gap-6">
        {TABS.map((tab) => {
          const isActive = screen === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => setScreen(tab.id)}
              className={`flex items-center gap-2 py-2 text-[13px] transition-all relative ${
                isActive ? 'tab-active' : 'tab-inactive'
              }`}
            >
              <tab.icon size={14} style={{ opacity: isActive ? 1 : 0.4 }} />
              {tab.label}
            </button>
          )
        })}
      </nav>

      {/* Log Session Button */}
      <button
        onClick={() => setShowLogSession(true)}
        className="btn-primary flex items-center gap-2 px-4 py-2 text-[13px] press-scale"
      >
        <Plus size={14} strokeWidth={2.5} />
        Log Session
      </button>
    </div>
  )
}
