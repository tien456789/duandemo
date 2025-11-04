import { ISystemState } from '@/store/interface/system.interface'
import { StateCreator } from 'zustand'

export const SystemSlice: StateCreator<ISystemState> = (set, get) => ({
  theme: 'dark',
  setTheme(theme) {
    set({ theme })
  },
  language: 'vi',
  setLanguage(language) {
    set({ language })
  },
})
