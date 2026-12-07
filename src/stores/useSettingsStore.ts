import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useAudioStore } from './useAudioStore';
import { setTapeWarmthEnabled } from '@/lib/audioAnalyser';

export type AuraIntensity = 'subtle' | 'vibrant' | 'max';
export type AtmospherePreviewMode = 'auto' | 'dawn' | 'day' | 'sunset' | 'night' | 'rain' | 'snow';

export interface NotchHudMessage {
  icon: 'volume' | 'sun' | 'globe' | 'check' | 'lock';
  text: string;
  value?: number;
}

export interface SettingsState {
  _hasHydrated: boolean;
  language: 'tr' | 'en';
  activeWallpaperId: string;
  isDarkMode: boolean;
  soundEnabled: boolean;
  bubblesEnabled: boolean;
  brightness: number;
  volume: number;
  auraIntensity: AuraIntensity;
  tapeWarmth: boolean;
  audioReactiveAmbience: boolean;
  dynamicAtmosphereEnabled: boolean;
  weatherCityId: string;
  atmospherePreview: AtmospherePreviewMode;
  dynamicNotchEnabled: boolean;
  stageManagerEnabled: boolean;
  notchHudMessage: NotchHudMessage | null;
  setHasHydrated: (val: boolean) => void;
  setLanguage: (lang: 'tr' | 'en') => void;
  toggleLanguage: () => void;
  setWallpaper: (id: string) => void;
  toggleDarkMode: () => void;
  toggleSound: () => void;
  toggleBubbles: () => void;
  toggleAudioReactiveAmbience: () => void;
  setAudioReactiveAmbience: (val: boolean) => void;
  toggleDynamicAtmosphere: () => void;
  setDynamicAtmosphere: (val: boolean) => void;
  setWeatherCityId: (id: string) => void;
  setAtmospherePreview: (mode: AtmospherePreviewMode) => void;
  toggleDynamicNotch: () => void;
  setDynamicNotch: (val: boolean) => void;
  toggleStageManager: () => void;
  setStageManager: (val: boolean) => void;
  setNotchHudMessage: (msg: NotchHudMessage | null) => void;
  setBrightness: (val: number) => void;
  setVolume: (val: number) => void;
  setAuraIntensity: (val: AuraIntensity) => void;
  toggleTapeWarmth: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      _hasHydrated: false,
      language: 'tr',
      activeWallpaperId: 'korumtas-grid',
      isDarkMode: false,
      soundEnabled: true,
      bubblesEnabled: true,
      brightness: 100,
      volume: 80,
      auraIntensity: 'vibrant',
      tapeWarmth: false,
      audioReactiveAmbience: true,
      dynamicAtmosphereEnabled: true,
      weatherCityId: 'eskisehir',
      atmospherePreview: 'auto',
      dynamicNotchEnabled: true,
      stageManagerEnabled: false,
      notchHudMessage: null,
      setHasHydrated: (val: boolean) => set({ _hasHydrated: val }),
      setLanguage: (lang: 'tr' | 'en') => {
        if (typeof document !== 'undefined') {
          document.documentElement.lang = lang;
        }
        set({
          language: lang,
          notchHudMessage: { icon: 'globe', text: lang === 'tr' ? 'Türkçe' : 'English' },
        });
      },
      toggleLanguage: () =>
        set((state) => {
          const next = state.language === 'tr' ? 'en' : 'tr';
          if (typeof document !== 'undefined') {
            document.documentElement.lang = next;
          }
          return {
            language: next,
            notchHudMessage: { icon: 'globe', text: next === 'tr' ? 'Türkçe' : 'English' },
          };
        }),
      setWallpaper: (id: string) => set({ activeWallpaperId: id }),
      toggleDarkMode: () =>
        set((state) => {
          const next = !state.isDarkMode;
          if (typeof document !== 'undefined') {
            document.documentElement.classList.toggle('dark', next);
          }
          return { isDarkMode: next };
        }),
      toggleSound: () => set((state) => ({ soundEnabled: !state.soundEnabled })),
      toggleBubbles: () => set((state) => ({ bubblesEnabled: !state.bubblesEnabled })),
      toggleAudioReactiveAmbience: () => set((state) => ({ audioReactiveAmbience: !state.audioReactiveAmbience })),
      setAudioReactiveAmbience: (val: boolean) => set({ audioReactiveAmbience: val }),
      toggleDynamicAtmosphere: () => set((state) => ({ dynamicAtmosphereEnabled: !state.dynamicAtmosphereEnabled })),
      setDynamicAtmosphere: (val: boolean) => set({ dynamicAtmosphereEnabled: val }),
      setWeatherCityId: (id: string) => set({ weatherCityId: id }),
      setAtmospherePreview: (mode: AtmospherePreviewMode) => set({ atmospherePreview: mode }),
      toggleDynamicNotch: () => set((state) => ({ dynamicNotchEnabled: !state.dynamicNotchEnabled })),
      setDynamicNotch: (val: boolean) => set({ dynamicNotchEnabled: val }),
      toggleStageManager: () => set((state) => ({ stageManagerEnabled: !state.stageManagerEnabled })),
      setStageManager: (val: boolean) => set({ stageManagerEnabled: val }),
      setNotchHudMessage: (msg: NotchHudMessage | null) => set({ notchHudMessage: msg }),
      setBrightness: (val: number) =>
        set({
          brightness: val,
          notchHudMessage: { icon: 'sun', text: `${val}%`, value: val },
        }),
      setVolume: (val: number) => {
        const clamped = Math.max(0, Math.min(100, val));
        useAudioStore.getState().setVolume(clamped / 100);
        set({
          volume: clamped,
          notchHudMessage: { icon: 'volume', text: `${clamped}%`, value: clamped },
        });
      },
      setAuraIntensity: (val: AuraIntensity) => set({ auraIntensity: val }),
      toggleTapeWarmth: () =>
        set((state) => {
          const next = !state.tapeWarmth;
          setTapeWarmthEnabled(next);
          return { tapeWarmth: next };
        }),
    }),
    {
      name: 'korumtas-os-settings',
      partialize: (state) => {
        // Exclude transient HUD message and hydration flag from localStorage
        const { notchHudMessage, _hasHydrated, ...persisted } = state;
        return persisted;
      },
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
        if (state) {
          if (state.activeWallpaperId === 'gucduck-blue') {
            state.setWallpaper('korumtas-grid');
          }
          useAudioStore.getState().setVolume(state.volume / 100);
          setTapeWarmthEnabled(state.tapeWarmth);
          if (typeof document !== 'undefined') {
            document.documentElement.classList.toggle('dark', state.isDarkMode);
            document.documentElement.lang = state.language;
          }
        }
      },
    }
  )
);
