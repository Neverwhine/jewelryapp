import { create } from 'zustand';
import { JewelryDesign, Material, JewelryCategory } from '@/types';
import { designAPI } from '@/services/api/designAPI';

interface DesignStore {
  designs: JewelryDesign[];
  currentDesign: JewelryDesign | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  fetchDesigns: (userId: string) => Promise<void>;
  createDesign: (design: Partial<JewelryDesign>) => Promise<void>;
  updateDesign: (id: string, updates: Partial<JewelryDesign>) => Promise<void>;
  deleteDesign: (id: string) => Promise<void>;
  setCurrentDesign: (design: JewelryDesign | null) => void;
  addMaterial: (designId: string, material: Material) => void;
  removeMaterial: (designId: string, materialId: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useDesignStore = create<DesignStore>((set, get) => ({
  designs: [],
  currentDesign: null,
  isLoading: false,
  error: null,

  fetchDesigns: async (userId: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await designAPI.getDesigns(userId);
      set({
        designs: response.data,
        isLoading: false,
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch designs',
        isLoading: false,
      });
    }
  },

  createDesign: async (designData: Partial<JewelryDesign>) => {
    set({ isLoading: true, error: null });
    try {
      const response = await designAPI.createDesign(designData);
      const newDesign = response.data;
      set((state) => ({
        designs: [...state.designs, newDesign],
        currentDesign: newDesign,
        isLoading: false,
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to create design',
        isLoading: false,
      });
    }
  },

  updateDesign: async (id: string, updates: Partial<JewelryDesign>) => {
    set({ isLoading: true, error: null });
    try {
      const response = await designAPI.updateDesign(id, updates);
      const updatedDesign = response.data;
      set((state) => ({
        designs: state.designs.map((design) =>
          design.id === id ? updatedDesign : design
        ),
        currentDesign: state.currentDesign?.id === id ? updatedDesign : state.currentDesign,
        isLoading: false,
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to update design',
        isLoading: false,
      });
    }
  },

  deleteDesign: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      await designAPI.deleteDesign(id);
      set((state) => ({
        designs: state.designs.filter((design) => design.id !== id),
        currentDesign: state.currentDesign?.id === id ? null : state.currentDesign,
        isLoading: false,
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to delete design',
        isLoading: false,
      });
    }
  },

  setCurrentDesign: (design: JewelryDesign | null) => {
    set({ currentDesign: design });
  },

  addMaterial: (designId: string, material: Material) => {
    set((state) => ({
      designs: state.designs.map((design) =>
        design.id === designId
          ? { ...design, materials: [...design.materials, material] }
          : design
      ),
      currentDesign: state.currentDesign?.id === designId
        ? { ...state.currentDesign, materials: [...state.currentDesign.materials, material] }
        : state.currentDesign,
    }));
  },

  removeMaterial: (designId: string, materialId: string) => {
    set((state) => ({
      designs: state.designs.map((design) =>
        design.id === designId
          ? { ...design, materials: design.materials.filter((m) => m.id !== materialId) }
          : design
      ),
      currentDesign: state.currentDesign?.id === designId
        ? {
            ...state.currentDesign,
            materials: state.currentDesign.materials.filter((m) => m.id !== materialId),
          }
        : state.currentDesign,
    }));
  },

  setLoading: (isLoading: boolean) => {
    set({ isLoading });
  },

  setError: (error: string | null) => {
    set({ error });
  },

  clearError: () => {
    set({ error: null });
  },
}));
