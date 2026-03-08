import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { CycleEntry, UserState, View, DiaryEntry } from '../types';

interface LunaStore extends UserState {
  currentView: View;
  vaultKey: CryptoKey | null;
  user: { uid: string; email?: string; emailVerified?: boolean; recoveryPhrase?: string } | null;
  
  setPin: (hash: string) => void;
  unlock: (key: CryptoKey) => void;
  lock: () => void;
  setView: (view: View) => void;
  addCycleEntry: (entry: CycleEntry) => void;
  removeCycleEntry: (id: string) => void;
  setThemeHue: (hue: number) => void;
  setIrritableMode: (enabled: boolean) => void;
  setDarkMode: (enabled: boolean) => void;
  addDiaryEntry: (entry: DiaryEntry) => void;
  removeDiaryEntry: (id: string) => void;
  updateDiaryEntry: (id: string, updates: Partial<DiaryEntry>) => void;
  setUser: (user: { uid: string; email?: string; emailVerified?: boolean; recoveryPhrase?: string } | null) => void;
  importData: (data: { cycleEntries: CycleEntry[], diaryEntries: DiaryEntry[] }) => void;
}

export const useStore = create<LunaStore>()(
  persist(
    (set) => ({
      cycleEntries: [],
      isLocked: true,
      hasPin: false,
      pinHash: undefined,
      currentView: 'home',
      vaultKey: null,
      themeHue: 20, // Default to a tropical coral
      isIrritableMode: false,
      isDarkMode: false,
      diaryEntries: [],
      user: null,

      setPin: (hash) => set({ pinHash: hash, hasPin: true }),
      unlock: (key) => set({ isLocked: false, vaultKey: key }),
      lock: () => set({ isLocked: true, vaultKey: null }),
      setView: (view) => set({ currentView: view }),
      addCycleEntry: (entry) => set((state) => ({ 
        cycleEntries: [...state.cycleEntries, entry].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      })),
      removeCycleEntry: (id) => set((state) => ({
        cycleEntries: state.cycleEntries.filter(e => e.id !== id)
      })),
      setThemeHue: (hue) => set({ themeHue: hue }),
      setIrritableMode: (enabled) => set({ isIrritableMode: enabled }),
      setDarkMode: (enabled) => set({ isDarkMode: enabled }),
      addDiaryEntry: (entry) => set((state) => ({
        diaryEntries: [entry, ...state.diaryEntries]
      })),
      removeDiaryEntry: (id) => set((state) => ({
        diaryEntries: state.diaryEntries.filter(e => e.id !== id)
      })),
      updateDiaryEntry: (id, updates) => set((state) => ({
        diaryEntries: state.diaryEntries.map(e => e.id === id ? { ...e, ...updates } : e)
      })),
      setUser: (user) => set({ user }),
      importData: (data) => set({ 
        cycleEntries: data.cycleEntries, 
        diaryEntries: data.diaryEntries 
      }),
    }),
    {
      name: 'luna-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        cycleEntries: state.cycleEntries,
        hasPin: state.hasPin,
        pinHash: state.pinHash,
        currentView: state.currentView,
        themeHue: state.themeHue,
        isIrritableMode: state.isIrritableMode,
        isDarkMode: state.isDarkMode,
        diaryEntries: state.diaryEntries,
      }),
    }
  )
);
