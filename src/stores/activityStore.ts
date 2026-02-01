import { create } from 'zustand';
import type { Activity } from '../types';
import { db } from '../lib/db';

interface ActivityState {
  activities: Activity[];
  isLoading: boolean;
  
  fetchActivities: (leadId?: string) => Promise<void>;
  addActivity: (activity: Omit<Activity, 'id' | 'created_at'>) => Promise<Activity>;
  getActivitiesByLead: (leadId: string) => Activity[];
}

export const useActivityStore = create<ActivityState>((set, get) => ({
  activities: [],
  isLoading: false,

  fetchActivities: async (leadId?: string) => {
    let query = db.activities.orderBy('created_at').reverse();
    if (leadId) {
      query = db.activities.where('lead_id').equals(leadId).reverse();
    }
    const activities = await query.toArray();
    set({ activities });
  },

  addActivity: async (activityData) => {
    const newActivity: Activity = {
      ...activityData,
      id: crypto.randomUUID(),
      created_at: new Date(),
    };
    await db.activities.add(newActivity);
    set((state) => ({ 
      activities: [newActivity, ...state.activities] 
    }));
    return newActivity;
  },

  getActivitiesByLead: (leadId: string) => {
    return get().activities.filter(a => a.lead_id === leadId);
  },
}));

// Helper function to log lead activities
export async function logLeadActivity(
  leadId: string,
  type: Activity['type'],
  description: string,
  metadata?: Record<string, unknown>
) {
  const { addActivity } = useActivityStore.getState();
  return addActivity({
    lead_id: leadId,
    type,
    description,
    metadata,
    is_deleted: false,
  });
}
