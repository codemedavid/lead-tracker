export type LeadSource = 'messenger' | 'whatsapp' | 'referral' | 'website' | 'other';
export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'proposal' | 'negotiation' | 'closed_won' | 'closed_lost' | 'on_hold';
export type ProjectStatus = 'planning' | 'in_progress' | 'review' | 'complete' | 'cancelled';
export type ProjectPriority = 'low' | 'medium' | 'high' | 'urgent';
export type PaymentStatus = 'pending' | 'partial' | 'paid' | 'overdue' | 'refunded';
export type PaymentSchedule = 'lump_sum' | 'milestone' | 'recurring';

export type LeadScore = 'high' | 'medium' | 'low';
export type SyncStatus = 'synced' | 'pending' | 'error';

export interface Lead {
  id: string;
  user_id?: string;
  name: string;
  phone: string;
  email?: string;
  messenger_id?: string;
  source: LeadSource;
  tags: string[];
  notes?: string;
  status: LeadStatus;
  assignee_id?: string;
  project_value: number;
  currency: 'PHP';
  score: LeadScore;
  sync_status?: SyncStatus;
  sync_error?: string;
  created_at: Date;
  updated_at: Date;
  synced_at?: Date;
  is_deleted: boolean;
}

export interface PipelineStage {
  id: LeadStatus;
  name: string;
  order: number;
  color: string;
  wip_limit?: number;
}

export interface Project {
  id: string;
  user_id?: string;
  lead_id?: string;
  name: string;
  description?: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  start_date?: Date | string;
  deadline?: Date | string;
  progress: number;
  milestones: Milestone[];
  sync_status?: SyncStatus;
  sync_error?: string;
  created_at: Date | string;
  updated_at: Date | string;
  is_deleted: boolean;
}

export interface Milestone {
  id: string;
  name: string;
  due_date?: Date;
  completed: boolean;
}

export interface Payment {
  id: string;
  user_id?: string;
  lead_id?: string;
  project_id?: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  schedule: PaymentSchedule;
  due_date?: Date | string;
  paid_date?: Date | string;
  method?: string;
  notes?: string;
  receipt_url?: string;
  sync_status?: SyncStatus;
  sync_error?: string;
  created_at: Date | string;
  updated_at: Date | string;
  is_deleted: boolean;
}

export type TeamRole = 'admin' | 'manager' | 'sales_closer';

export interface TeamMember {
  id: string;
  user_id?: string;
  name: string;
  email?: string;
  phone?: string;
  avatar?: string;
  role: TeamRole;
  is_active: boolean;
  sync_status?: SyncStatus;
  sync_error?: string;
  created_at: Date | string;
  updated_at: Date | string;
  is_deleted: boolean;
}

export interface Activity {
  id: string;
  user_id?: string;
  lead_id?: string;
  type: 'created' | 'updated' | 'status_changed' | 'assigned' | 'note_added' | 'call' | 'payment' | 'sync';
  description: string;
  metadata?: Record<string, unknown>;
  created_by?: string;
  sync_status?: SyncStatus;
  sync_error?: string;
  created_at: Date | string;
  is_deleted: boolean;
}

export const PIPELINE_STAGES: PipelineStage[] = [
  { id: 'new', name: 'New Lead', order: 0, color: '#94a3b8' },
  { id: 'contacted', name: 'Contacted', order: 1, color: '#60a5fa' },
  { id: 'qualified', name: 'Qualified', order: 2, color: '#34d399' },
  { id: 'proposal', name: 'Proposal Sent', order: 3, color: '#fbbf24' },
  { id: 'negotiation', name: 'Negotiation', order: 4, color: '#f97316' },
  { id: 'closed_won', name: 'Closed Won', order: 5, color: '#22c55e' },
  { id: 'closed_lost', name: 'Closed Lost', order: 6, color: '#ef4444' },
  { id: 'on_hold', name: 'On Hold', order: 7, color: '#a855f7' },
];

export const LEAD_SOURCES: { value: LeadSource; label: string; icon: string }[] = [
  { value: 'messenger', label: 'Messenger', icon: 'MessageCircle' },
  { value: 'whatsapp', label: 'WhatsApp', icon: 'Phone' },
  { value: 'referral', label: 'Referral', icon: 'Users' },
  { value: 'website', label: 'Website', icon: 'Globe' },
  { value: 'other', label: 'Other', icon: 'MoreHorizontal' },
];

export const DEFAULT_CURRENCY = 'PHP' as const;
export const CURRENCY_SYMBOL = '₱' as const;

export const TAG_COLORS: Record<string, string> = {
  hot: '#ef4444',
  warm: '#f97316',
  cold: '#60a5fa',
  vip: '#a855f7',
  urgent: '#dc2626',
  follow_up: '#34d399',
};

// Payment tracking types
export type PaymentTrackingStatus = 
  | 'no_payment' 
  | 'initial_paid' 
  | 'processing_paid' 
  | 'delivered_incomplete' 
  | 'fully_paid' 
  | 'overdue';

export interface PaymentSummary {
  total_value: number;
  initial_paid: number;
  total_paid: number;
  balance: number;
  status: PaymentTrackingStatus;
  initial_paid_date?: Date;
  last_payment_date?: Date;
  expected_complete_date?: Date;
}
