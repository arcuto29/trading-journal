import { useEffect } from 'react'
import { Toaster } from 'react-hot-toast'
import { useAppStore } from './stores/appStore'
import { TitleBar } from './components/TitleBar'
import { TabNav } from './components/TabNav'
import { Dashboard } from './screens/Dashboard'
import { Journal } from './screens/Journal'
import { Insights } from './screens/Insights'
import { Stats } from './screens/Stats'
import { Risk } from './screens/Risk'
import { Settings } from './screens/Settings'
import { LogSessionModal } from './screens/LogSession'
import { EntryDetail } from './screens/EntryDetail'
import { AnimatedBackground } from './components/AnimatedBackground'

export function App() {
  const { screen, showLogSession, selectedEntryId, theme, setShowLogSession, setScreen } = useAppStore()

  // Apply theme on mount
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [])

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 'n': e.preventDefault(); setShowLogSession(true); break
          case '1': e.preventDefault(); setScreen('dashboard'); break
          case '2': e.preventDefault(); setScreen('journal'); break
          case '3': e.preventDefault(); setScreen('stats'); break
          case '4': e.preventDefault(); setScreen('risk'); break
          case '5': e.preventDefault(); setScreen('insights'); break
          case '6': e.preventDefault(); setScreen('settings'); break
        }
      }
      if (e.key === 'Escape') {
        setShowLogSession(false)
        useAppStore.getState().setSelectedEntryId(null)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const renderScreen = () => {
    switch (screen) {
      case 'dashboard': return <Dashboard />
      case 'journal': return <Journal />
      case 'insights': return <Insights />
      case 'stats': return <Stats />
      case 'risk': return <Risk />
      case 'settings': return <Settings />
    }
  }

  return (
    <div className="h-screen flex flex-col select-none overflow-hidden relative" style={{ background: '#09090b' }}>
      {/* Animated background layers */}
      <AnimatedBackground />

      {/* App content */}
      <div className="relative z-10 flex flex-col h-full">
        <TitleBar />
        <TabNav />
        <main className="flex-1 overflow-y-auto">
          <div className={`mx-auto px-8 ${screen === 'risk' ? 'max-w-[1200px]' : 'max-w-[900px]'}`}>
            {renderScreen()}
          </div>
        </main>
      </div>

      {showLogSession && <LogSessionModal />}
      {selectedEntryId && <EntryDetail />}
      <Toaster
        position="bottom-center"
        toastOptions={{
          style: {
            background: 'rgba(14, 14, 18, 0.92)',
            backdropFilter: 'blur(12px)',
            color: '#fafafa',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '10px',
            fontSize: '13px',
            fontWeight: 500,
          },
        }}
      />
    </div>
  )
}
