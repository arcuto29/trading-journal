import { Toaster } from 'react-hot-toast'
import { useAppStore } from './stores/appStore'
import { TitleBar } from './components/TitleBar'
import { Sidebar } from './components/Sidebar'
import { Dashboard } from './screens/Dashboard'
import { Journal } from './screens/Journal'
import { Insights } from './screens/Insights'
import { Stats } from './screens/Stats'
import { Settings } from './screens/Settings'
import { LogSessionModal } from './screens/LogSession'
import { EntryDetail } from './screens/EntryDetail'

export function App() {
  const { screen, showLogSession, selectedEntryId } = useAppStore()

  const renderScreen = () => {
    switch (screen) {
      case 'dashboard': return <Dashboard />
      case 'journal': return <Journal />
      case 'insights': return <Insights />
      case 'stats': return <Stats />
      case 'settings': return <Settings />
    }
  }

  return (
    <div className="h-screen flex flex-col bg-surface select-none overflow-hidden">
      <TitleBar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto">
          {renderScreen()}
        </main>
      </div>

      {showLogSession && <LogSessionModal />}
      {selectedEntryId && <EntryDetail />}
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: { background: '#18181f', color: '#e4e4e7', border: '1px solid rgba(255,255,255,0.08)' },
        }}
      />
    </div>
  )
}
