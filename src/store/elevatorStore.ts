import { create } from 'zustand';
import { elevatorComponents, safetyChainLinks, faultScenarios, type ElevatorComponent, type SafetyChainLink, type FaultScenario, type ComponentCategory } from '@/data/elevatorComponents';

interface ElevatorState {
  // Selection
  selectedComponentId: string | null;
  hoveredComponentId: string | null;
  
  // Filters
  visibleCategories: ComponentCategory[];
  searchQuery: string;
  
  // View mode
  viewMode: 'physical' | 'schematic' | 'logical';
  
  // Safety chain
  safetyChain: SafetyChainLink[];
  
  // Active fault scenario
  activeFaultId: string | null;
  
  // Elevator state
  elevatorStatus: {
    floor: number;
    direction: 'up' | 'down' | 'idle';
    speed: number;
    doorState: 'open' | 'closed' | 'opening' | 'closing';
    safetyChainOk: boolean;
    errorCodes: string[];
  };
  
  // Info panel
  infoPanelOpen: boolean;
  
  // Actions
  selectComponent: (id: string | null) => void;
  hoverComponent: (id: string | null) => void;
  toggleCategory: (cat: ComponentCategory) => void;
  setSearchQuery: (q: string) => void;
  setViewMode: (mode: 'physical' | 'schematic' | 'logical') => void;
  activateFault: (id: string | null) => void;
  toggleSafetyChainLink: (linkId: string) => void;
  setInfoPanelOpen: (open: boolean) => void;
  getSelectedComponent: () => ElevatorComponent | undefined;
  getActiveFault: () => FaultScenario | undefined;
  getFilteredComponents: () => ElevatorComponent[];
}

const allCategories: ComponentCategory[] = ['mechanical', 'electrical', 'safety', 'door', 'drive', 'control', 'cabin', 'shaft'];

export const useElevatorStore = create<ElevatorState>((set, get) => ({
  selectedComponentId: null,
  hoveredComponentId: null,
  visibleCategories: [...allCategories],
  searchQuery: '',
  viewMode: 'physical',
  safetyChain: [...safetyChainLinks],
  activeFaultId: null,
  elevatorStatus: {
    floor: 0,
    direction: 'idle',
    speed: 0,
    doorState: 'closed',
    safetyChainOk: true,
    errorCodes: [],
  },
  infoPanelOpen: false,

  selectComponent: (id) => set({ selectedComponentId: id, infoPanelOpen: id !== null }),
  hoverComponent: (id) => set({ hoveredComponentId: id }),
  toggleCategory: (cat) => set((state) => ({
    visibleCategories: state.visibleCategories.includes(cat)
      ? state.visibleCategories.filter(c => c !== cat)
      : [...state.visibleCategories, cat],
  })),
  setSearchQuery: (q) => set({ searchQuery: q }),
  setViewMode: (mode) => set({ viewMode: mode }),
  activateFault: (id) => {
    if (id) {
      const fault = faultScenarios.find(f => f.id === id);
      if (fault) {
        const newChain = safetyChainLinks.map(link => ({
          ...link,
          isActive: !fault.affectedComponents.includes(link.componentId),
        }));
        set({
          activeFaultId: id,
          safetyChain: newChain,
          elevatorStatus: {
            ...get().elevatorStatus,
            safetyChainOk: newChain.every(l => l.isActive),
            errorCodes: [fault.name],
          },
        });
      }
    } else {
      set({
        activeFaultId: null,
        safetyChain: safetyChainLinks.map(l => ({ ...l, isActive: true })),
        elevatorStatus: { ...get().elevatorStatus, safetyChainOk: true, errorCodes: [] },
      });
    }
  },
  toggleSafetyChainLink: (linkId) => set((state) => {
    const newChain = state.safetyChain.map(l =>
      l.id === linkId ? { ...l, isActive: !l.isActive } : l
    );
    return {
      safetyChain: newChain,
      elevatorStatus: {
        ...state.elevatorStatus,
        safetyChainOk: newChain.every(l => l.isActive),
      },
    };
  }),
  setInfoPanelOpen: (open) => set({ infoPanelOpen: open }),
  getSelectedComponent: () => elevatorComponents.find(c => c.id === get().selectedComponentId),
  getActiveFault: () => faultScenarios.find(f => f.id === get().activeFaultId),
  getFilteredComponents: () => {
    const { visibleCategories, searchQuery } = get();
    return elevatorComponents.filter(c => {
      if (!visibleCategories.includes(c.category)) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return c.name.toLowerCase().includes(q) || c.nameEn.toLowerCase().includes(q);
      }
      return true;
    });
  },
}));
