import type { Table } from 'dexie';
import Dexie from 'dexie';
import type { Lead, Project, Payment, TeamMember, Activity } from '../types';

export class LeadTrackerDatabase extends Dexie {
  leads!: Table<Lead>;
  projects!: Table<Project>;
  payments!: Table<Payment>;
  teamMembers!: Table<TeamMember>;
  activities!: Table<Activity>;
  syncQueue!: Table<{
    id: string;
    table: string;
    record_id: string;
    operation: 'insert' | 'update' | 'delete';
    data: unknown;
    created_at: Date;
    retry_count: number;
    error?: string;
  }>;

  constructor() {
    super('LeadTrackerDB');
    this.version(2).stores({
      leads: 'id, user_id, status, assignee_id, source, sync_status, created_at, updated_at, synced_at, is_deleted',
      projects: 'id, user_id, lead_id, status, sync_status, created_at, updated_at, is_deleted',
      payments: 'id, user_id, lead_id, project_id, status, sync_status, due_date, created_at, updated_at, is_deleted',
      teamMembers: 'id, user_id, name, role, is_active, sync_status, created_at, updated_at, is_deleted',
      activities: 'id, user_id, lead_id, type, sync_status, created_at, is_deleted',
      syncQueue: 'id, table, record_id, operation, created_at, retry_count',
    });
  }
}

export const db = new LeadTrackerDatabase();

// Helper functions for CRUD operations
export async function createLead(lead: Omit<Lead, 'id' | 'created_at' | 'updated_at'>): Promise<Lead> {
  const now = new Date();
  const newLead: Lead = {
    ...lead,
    score: lead.score || calculateLeadScore(lead),
    id: crypto.randomUUID(),
    created_at: now,
    updated_at: now,
    sync_status: 'pending',
  };
  const userId = getUserId();
  if (userId) {
    (newLead as any).user_id = userId;
  }
  await db.leads.add(newLead);
  await addToSyncQueue('leads', newLead.id, 'insert', newLead);
  return newLead;
}

// Helper to get current user ID from localStorage or Supabase
function getUserId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const authData = localStorage.getItem('sb-gorfcziujaxssuoxrswa-auth-token');
    if (authData) {
      const parsed = JSON.parse(authData);
      return parsed.user?.id || null;
    }
  } catch {
    // Ignore parse errors
  }
  return null;
}

// Calculate lead score based on various factors
function calculateLeadScore(lead: Partial<Lead>): Lead['score'] {
  let score = 0;
  
  // Source weight
  if (lead.source === 'referral') score += 3;
  else if (lead.source === 'messenger') score += 2;
  else if (lead.source === 'website') score += 2;
  else score += 1;
  
  // Value weight
  if ((lead.project_value || 0) > 50000) score += 3;
  else if ((lead.project_value || 0) > 20000) score += 2;
  else if ((lead.project_value || 0) > 5000) score += 1;
  
  // Tags weight
  if (lead.tags?.includes('hot')) score += 3;
  else if (lead.tags?.includes('warm')) score += 2;
  else if (lead.tags?.includes('cold')) score -= 1;
  
  // Contact completeness
  if (lead.email && lead.messenger_id) score += 2;
  else if (lead.email || lead.messenger_id) score += 1;
  
  if (score >= 6) return 'high';
  if (score >= 3) return 'medium';
  return 'low';
}

export async function updateLead(id: string, updates: Partial<Lead>): Promise<void> {
  const now = new Date();
  await db.leads.update(id, { ...updates, updated_at: now, sync_status: 'pending' });
  const updated = await db.leads.get(id);
  if (updated) {
    await addToSyncQueue('leads', id, 'update', updated);
  }
}

export async function deleteLead(id: string): Promise<void> {
  await db.leads.update(id, { is_deleted: true, updated_at: new Date() });
  await addToSyncQueue('leads', id, 'delete', { id });
}

export async function getLeads(): Promise<Lead[]> {
  return db.leads.filter(lead => !lead.is_deleted).toArray();
}

export async function getLeadsByStatus(status: string): Promise<Lead[]> {
  return db.leads.filter(lead => lead.status === status && !lead.is_deleted).toArray();
}

export async function addToSyncQueue(
  table: string,
  recordId: string,
  operation: 'insert' | 'update' | 'delete',
  data: unknown
): Promise<void> {
  await db.syncQueue.add({
    id: crypto.randomUUID(),
    table,
    record_id: recordId,
    operation,
    data,
    created_at: new Date(),
    retry_count: 0,
  });
}

export async function createProject(project: Omit<Project, 'id' | 'created_at' | 'updated_at'>): Promise<Project> {
  const now = new Date();
  const newProject: Project = {
    ...project,
    id: crypto.randomUUID(),
    created_at: now,
    updated_at: now,
    is_deleted: false,
    sync_status: 'pending',
  };
  const userId = getUserId();
  if (userId) {
    (newProject as any).user_id = userId;
  }
  await db.projects.add(newProject);
  await addToSyncQueue('projects', newProject.id, 'insert', newProject);
  return newProject;
}

export async function updateProject(id: string, updates: Partial<Project>): Promise<void> {
  const now = new Date();
  await db.projects.update(id, { ...updates, updated_at: now, sync_status: 'pending' });
  const updated = await db.projects.get(id);
  if (updated) {
    await addToSyncQueue('projects', id, 'update', updated);
  }
}

export async function deleteProject(id: string): Promise<void> {
  await db.projects.update(id, { is_deleted: true, updated_at: new Date(), sync_status: 'pending' });
  const updated = await db.projects.get(id);
  if (updated) {
    await addToSyncQueue('projects', id, 'delete', { id });
  }
}

export async function createPayment(payment: Omit<Payment, 'id' | 'created_at' | 'updated_at'>): Promise<Payment> {
  const now = new Date();
  const newPayment: Payment = {
    ...payment,
    id: crypto.randomUUID(),
    created_at: now,
    updated_at: now,
    is_deleted: false,
    sync_status: 'pending',
  };
  const userId = getUserId();
  if (userId) {
    (newPayment as any).user_id = userId;
  }
  await db.payments.add(newPayment);
  await addToSyncQueue('payments', newPayment.id, 'insert', newPayment);
  return newPayment;
}

export async function getProjects(): Promise<Project[]> {
  return db.projects.filter(project => !project.is_deleted).toArray();
}

export async function getProjectsByLead(leadId: string): Promise<Project[]> {
  return db.projects.filter(project => project.lead_id === leadId && !project.is_deleted).toArray();
}

export async function getPayments(): Promise<Payment[]> {
  return db.payments.filter(payment => !payment.is_deleted).toArray();
}

export async function updatePayment(id: string, updates: Partial<Payment>): Promise<void> {
  const now = new Date();
  await db.payments.update(id, { ...updates, updated_at: now, sync_status: 'pending' });
  const updated = await db.payments.get(id);
  if (updated) {
    await addToSyncQueue('payments', id, 'update', updated);
  }
}

export async function deletePayment(id: string): Promise<void> {
  await db.payments.update(id, { is_deleted: true, updated_at: new Date(), sync_status: 'pending' });
  const updated = await db.payments.get(id);
  if (updated) {
    await addToSyncQueue('payments', id, 'delete', { id });
  }
}

export async function getPaymentsByLead(leadId: string): Promise<Payment[]> {
  return db.payments.filter(payment => payment.lead_id === leadId && !payment.is_deleted).toArray();
}

export async function getPaymentsByProject(projectId: string): Promise<Payment[]> {
  return db.payments.filter(payment => payment.project_id === projectId && !payment.is_deleted).toArray();
}

export async function createActivity(activity: Omit<Activity, 'id' | 'created_at'>): Promise<Activity> {
  const newActivity: Activity = {
    ...activity,
    id: crypto.randomUUID(),
    created_at: new Date(),
    is_deleted: false,
    sync_status: 'synced',
  };
  const userId = getUserId();
  if (userId) {
    (newActivity as any).user_id = userId;
  }
  await db.activities.add(newActivity);
  await addToSyncQueue('activities', newActivity.id, 'insert', newActivity);
  return newActivity;
}

export async function deleteActivity(id: string): Promise<void> {
  await db.activities.update(id, { is_deleted: true, sync_status: 'pending' });
  const updated = await db.activities.get(id);
  if (updated) {
    await addToSyncQueue('activities', id, 'delete', { id });
  }
}

export async function getActivities(leadId?: string): Promise<Activity[]> {
  return leadId
    ? db.activities.filter(activity => activity.lead_id === leadId && !activity.is_deleted).toArray()
    : db.activities.filter(activity => !activity.is_deleted).toArray();
}

export async function createTeamMember(member: Omit<TeamMember, 'id' | 'created_at' | 'updated_at'>): Promise<TeamMember> {
  const now = new Date();
  const newMember: TeamMember = {
    ...member,
    id: crypto.randomUUID(),
    created_at: now,
    updated_at: now,
    is_deleted: false,
    sync_status: 'pending',
  };
  const userId = getUserId();
  if (userId) {
    (newMember as any).user_id = userId;
  }
  await db.teamMembers.add(newMember);
  await addToSyncQueue('team_members', newMember.id, 'insert', newMember);
  return newMember;
}

export async function updateTeamMember(id: string, updates: Partial<TeamMember>): Promise<void> {
  const now = new Date();
  await db.teamMembers.update(id, { ...updates, updated_at: now, sync_status: 'pending' });
  const updated = await db.teamMembers.get(id);
  if (updated) {
    await addToSyncQueue('team_members', id, 'update', updated);
  }
}

export async function deleteTeamMember(id: string): Promise<void> {
  await db.teamMembers.update(id, { is_deleted: true, updated_at: new Date(), sync_status: 'pending' });
  const updated = await db.teamMembers.get(id);
  if (updated) {
    await addToSyncQueue('team_members', id, 'delete', { id });
  }
}

export async function getTeamMembers(): Promise<TeamMember[]> {
  return db.teamMembers.filter(member => !member.is_deleted).toArray();
}

export async function getActiveTeamMembers(): Promise<TeamMember[]> {
  return db.teamMembers.filter(member => member.is_active && !member.is_deleted).toArray();
}

// Network status
export function isOnline(): boolean {
  return navigator.onLine;
}

export function setupNetworkListeners(
  onOnline: () => void,
  onOffline: () => void
): () => void {
  window.addEventListener('online', onOnline);
  window.addEventListener('offline', onOffline);
  
  return () => {
    window.removeEventListener('online', onOnline);
    window.removeEventListener('offline', onOffline);
  };
}
