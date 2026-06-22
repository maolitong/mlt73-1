import { create } from 'zustand';
import type { RenderMode, ColorScheme } from '@/types';

interface RendererState {
  mode: RenderMode;
  colorScheme: ColorScheme;
  showBonds: boolean;
  showLabels: boolean;
  showHydrogens: boolean;
  bondRadius: number;
  atomScale: number;
  backgroundColor: string;
  showAxes: boolean;
  showGrid: boolean;
  rotationSpeed: number;
  autoRotate: boolean;

  setMode: (mode: RenderMode) => void;
  setColorScheme: (scheme: ColorScheme) => void;
  setShowBonds: (show: boolean) => void;
  setShowLabels: (show: boolean) => void;
  setShowHydrogens: (show: boolean) => void;
  setBondRadius: (radius: number) => void;
  setAtomScale: (scale: number) => void;
  setBackgroundColor: (color: string) => void;
  setShowAxes: (show: boolean) => void;
  setShowGrid: (show: boolean) => void;
  setRotationSpeed: (speed: number) => void;
  setAutoRotate: (auto: boolean) => void;
  resetSettings: () => void;
}

const DEFAULT_SETTINGS = {
  mode: 'ball-stick' as RenderMode,
  colorScheme: 'element' as ColorScheme,
  showBonds: true,
  showLabels: false,
  showHydrogens: true,
  bondRadius: 0.15,
  atomScale: 1.0,
  backgroundColor: '#0a0e1a',
  showAxes: false,
  showGrid: false,
  rotationSpeed: 1.0,
  autoRotate: false,
};

export const useRendererStore = create<RendererState>((set) => ({
  ...DEFAULT_SETTINGS,

  setMode: (mode) => set({ mode }),
  setColorScheme: (colorScheme) => set({ colorScheme }),
  setShowBonds: (showBonds) => set({ showBonds }),
  setShowLabels: (showLabels) => set({ showLabels }),
  setShowHydrogens: (showHydrogens) => set({ showHydrogens }),
  setBondRadius: (bondRadius) => set({ bondRadius }),
  setAtomScale: (atomScale) => set({ atomScale }),
  setBackgroundColor: (backgroundColor) => set({ backgroundColor }),
  setShowAxes: (showAxes) => set({ showAxes }),
  setShowGrid: (showGrid) => set({ showGrid }),
  setRotationSpeed: (rotationSpeed) => set({ rotationSpeed }),
  setAutoRotate: (autoRotate) => set({ autoRotate }),

  resetSettings: () => set(DEFAULT_SETTINGS),
}));
