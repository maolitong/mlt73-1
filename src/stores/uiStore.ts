import { create } from 'zustand';
import type { MeasurementType, Measurement } from '@/types';

type SidePanelTab = 'info' | 'atoms' | 'measurements' | 'settings';

interface UIState {
  sidePanelOpen: boolean;
  sidePanelTab: SidePanelTab;
  measurementMode: MeasurementType | null;
  measurements: Measurement[];
  measurementAtomBuffer: number[];
  hoveredAtomId: number | null;

  setSidePanelOpen: (open: boolean) => void;
  toggleSidePanel: () => void;
  setSidePanelTab: (tab: SidePanelTab) => void;
  setMeasurementMode: (mode: MeasurementType | null) => void;
  addMeasurement: (measurement: Measurement) => void;
  removeMeasurement: (id: string) => void;
  clearMeasurements: () => void;
  addAtomToMeasurement: (atomId: number) => void;
  clearMeasurementBuffer: () => void;
  setHoveredAtomId: (id: number | null) => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidePanelOpen: true,
  sidePanelTab: 'info',
  measurementMode: null,
  measurements: [],
  measurementAtomBuffer: [],
  hoveredAtomId: null,

  setSidePanelOpen: (open) => set({ sidePanelOpen: open }),
  toggleSidePanel: () => set((state) => ({ sidePanelOpen: !state.sidePanelOpen })),
  setSidePanelTab: (tab) => set({ sidePanelTab: tab }),

  setMeasurementMode: (mode) => set({
    measurementMode: mode,
    measurementAtomBuffer: [],
  }),

  addMeasurement: (measurement) => set((state) => ({
    measurements: [...state.measurements, measurement],
  })),

  removeMeasurement: (id) => set((state) => ({
    measurements: state.measurements.filter(m => m.id !== id),
  })),

  clearMeasurements: () => set({ measurements: [] }),

  addAtomToMeasurement: (atomId) => set((state) => {
    if (state.measurementAtomBuffer.includes(atomId)) {
      return {
        measurementAtomBuffer: state.measurementAtomBuffer.filter(id => id !== atomId),
      };
    }
    return {
      measurementAtomBuffer: [...state.measurementAtomBuffer, atomId],
    };
  }),

  clearMeasurementBuffer: () => set({ measurementAtomBuffer: [] }),

  setHoveredAtomId: (id) => set({ hoveredAtomId: id }),
}));
