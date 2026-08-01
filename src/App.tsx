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
  const { screen, showLogSession, selectedEntryId, theme } = useAppStore()

  // Apply theme on mount
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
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
