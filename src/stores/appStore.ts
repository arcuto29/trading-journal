import { create } from 'zustand'

type Screen = 'dashboard' | 'journal' | 'insights' | 'stats' | 'risk' | 'settings'
type Theme = 'horizon' | 'midnight' | 'arctic' | 'ember' | 'phantom' | 'terminal'

interface AppState {
  screen: Screen
  setScreen: (s: Screen) => void
  showLogSession: boolean
  setShowLogSession: (v: boolean) => void
  selectedEntryId: string | null
  setSelectedEntryId: (id: string | null) => void
  refreshKey: number
  refresh: () => void
  theme: Theme
  setTheme: (t: Theme) => void
}

export const useAppStore = create<AppState>((set) => ({
  screen: 'dashboard',
  setScreen: (s) => set({ screen: s }),
  showLogSession: false,
  setShowLogSession: (v) => set({ showLogSession: v }),
  selectedEntryId: null,
  setSelectedEntryId: (id) => set({ selectedEntryId: id }),
  refreshKey: 0,
  refresh: () => set((s) => ({ refreshKey: s.refreshKey + 1 })),
  theme: (localStorage.getItem('rewind-theme') as Theme) || 'horizon',
  setTheme: (t) => {
    localStorage.setItem('rewind-theme', t)
    document.documentElement.setAttribute('data-theme', t)
    set({ theme: t })
  },
}))
