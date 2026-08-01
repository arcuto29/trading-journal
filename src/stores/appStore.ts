import { create } from 'zustand'

type Screen = 'dashboard' | 'journal' | 'insights' | 'stats' | 'risk' | 'settings'

interface AppState {
  screen: Screen
  setScreen: (s: Screen) => void
  showLogSession: boolean
  setShowLogSession: (v: boolean) => void
  selectedEntryId: string | null
  setSelectedEntryId: (id: string | null) => void
  refreshKey: number
  refresh: () => void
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
}))
