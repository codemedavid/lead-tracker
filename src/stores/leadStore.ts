import { create } from 'zustand';
import type { Lead, LeadStatus, LeadSource } from '../types';
import { createLead, updateLead, deleteLead, getLeads, getLeadsByStatus } from '../lib/db';

interface LeadState {
  leads: Lead[];
  isLoading: boolean;
  error: string | null;
  selectedLead: Lead | null;
  
  // Actions
  fetchLeads: () => Promise<void>;
  fetchLeadsByStatus: (status: LeadStatus) => Promise<Lead[]>;
  addLead: (lead: Omit<Lead, 'id' | 'created_at' | 'updated_at'>) => Promise<Lead>;
  editLead: (id: string, updates: Partial<Lead>) => Promise<void>;
  removeLead: (id: string) => Promise<void>;
  moveLead: (id: string, newStatus: LeadStatus) => Promise<void>;
  setSelectedLead: (lead: Lead | null) => void;
  getLeadsByStage: (stageId: LeadStatus) => Lead[];
}

export const useLeadStore = create<LeadState>((set, get) => ({
  leads: [],
  isLoading: false,
  error: null,
  selectedLead: null,

  fetchLeads: async () => {
    set({ isLoading: true, error: null });
    try {
      const leads = await getLeads();
      set({ leads, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  fetchLeadsByStatus: async (status: LeadStatus) => {
    return getLeadsByStatus(status);
  },

  addLead: async (leadData) => {
    const newLead = await createLead(leadData);
    set((state) => ({ leads: [...state.leads, newLead] }));
    return newLead;
  },

  editLead: async (id, updates) => {
    await updateLead(id, updates);
    set((state) => ({
      leads: state.leads.map((lead) =>
        lead.id === id ? { ...lead, ...updates, updated_at: new Date() } : lead
      ),
    }));
  },

  removeLead: async (id) => {
    await deleteLead(id);
    set((state) => ({
      leads: state.leads.filter((lead) => lead.id !== id),
    }));
  },

  moveLead: async (id, newStatus) => {
    await updateLead(id, { status: newStatus });
    set((state) => ({
      leads: state.leads.map((lead) =>
        lead.id === id ? { ...lead, status: newStatus, updated_at: new Date() } : lead
      ),
    }));
  },

  setSelectedLead: (lead) => set({ selectedLead: lead }),

  getLeadsByStage: (stageId) => {
    return get().leads.filter((lead) => lead.status === stageId && !lead.is_deleted);
  },
}));

// UI State Store
interface UIState {
  sidebarOpen: boolean;
  darkMode: boolean;
  searchQuery: string;
  selectedSource: LeadSource | 'all';
  selectedAssignee: string | 'all';
  
  toggleSidebar: () => void;
  toggleDarkMode: () => void;
  setSearchQuery: (query: string) => void;
  setSelectedSource: (source: LeadSource | 'all') => void;
  setSelectedAssignee: (assignee: string | 'all') => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  darkMode: localStorage.getItem('darkMode') === 'true',
  searchQuery: '',
  selectedSource: 'all',
  selectedAssignee: 'all',

  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  toggleDarkMode: () =>
    set((state) => {
      const newDarkMode = !state.darkMode;
      localStorage.setItem('darkMode', String(newDarkMode));
      return { darkMode: newDarkMode };
    }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setSelectedSource: (source) => set({ selectedSource: source }),
  setSelectedAssignee: (assignee) => set({ selectedAssignee: assignee }),
}));
