import { create } from 'zustand';
import type { TeamMember } from '../types';
import { db } from '../lib/db';

interface TeamState {
  members: TeamMember[];
  isLoading: boolean;
  
  fetchMembers: () => Promise<void>;
  addMember: (member: Omit<TeamMember, 'id' | 'created_at' | 'updated_at'>) => Promise<TeamMember>;
  updateMember: (id: string, updates: Partial<TeamMember>) => Promise<void>;
  deactivateMember: (id: string) => Promise<void>;
  getActiveMembers: () => TeamMember[];
  getMemberById: (id: string) => TeamMember | undefined;
}

export const useTeamStore = create<TeamState>((set, get) => ({
  members: [],
  isLoading: false,

  fetchMembers: async () => {
    const members = await db.teamMembers.filter(m => !m.is_deleted).toArray();
    set({ members });
  },

  addMember: async (memberData) => {
    const now = new Date();
    const newMember: TeamMember = {
      ...memberData,
      id: crypto.randomUUID(),
      created_at: now,
      updated_at: now,
    };
    await db.teamMembers.add(newMember);
    set((state) => ({ members: [...state.members, newMember] }));
    return newMember;
  },

  updateMember: async (id, updates) => {
    const now = new Date();
    await db.teamMembers.update(id, { ...updates, updated_at: now });
    set((state) => ({
      members: state.members.map((m) =>
        m.id === id ? { ...m, ...updates, updated_at: now } : m
      ),
    }));
  },

  deactivateMember: async (id) => {
    await get().updateMember(id, { is_active: false });
  },

  getActiveMembers: () => {
    return get().members.filter((m) => m.is_active);
  },

  getMemberById: (id) => {
    return get().members.find((m) => m.id === id);
  },
}));

// Initialize with sample data if empty
export async function initializeTeam() {
  const count = await db.teamMembers.count();
  if (count === 0) {
    await db.teamMembers.bulkAdd([
      {
        id: crypto.randomUUID(),
        name: 'You',
        email: 'you@example.com',
        role: 'admin',
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
        is_deleted: false,
      },
    ]);
  }
}
