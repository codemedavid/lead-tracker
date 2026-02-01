import { create } from 'zustand';
import type { Payment } from '../types';
import { db } from '../lib/db';

interface PaymentState {
  payments: Payment[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  fetchPayments: () => Promise<void>;
  fetchPaymentsByLead: (leadId: string) => Promise<Payment[]>;
  addPayment: (payment: Omit<Payment, 'id' | 'created_at' | 'updated_at'>) => Promise<Payment>;
  updatePayment: (id: string, updates: Partial<Payment>) => Promise<void>;
  deletePayment: (id: string) => Promise<void>;
  getTotalRevenue: () => number;
  getPendingAmount: () => number;
  getOverdueAmount: () => number;
}

export const usePaymentStore = create<PaymentState>((set, get) => ({
  payments: [],
  isLoading: false,
  error: null,

  fetchPayments: async () => {
    set({ isLoading: true, error: null });
    try {
      const payments = await db.payments.toArray();
      set({ payments, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  fetchPaymentsByLead: async (leadId: string) => {
    return db.payments.filter(p => p.lead_id === leadId).toArray();
  },

  addPayment: async (paymentData) => {
    const now = new Date();
    const newPayment: Payment = {
      ...paymentData,
      id: crypto.randomUUID(),
      created_at: now,
      updated_at: now,
    };
    await db.payments.add(newPayment);
    set((state) => ({ payments: [...state.payments, newPayment] }));
    return newPayment;
  },

  updatePayment: async (id, updates) => {
    const now = new Date();
    await db.payments.update(id, { ...updates, updated_at: now });
    set((state) => ({
      payments: state.payments.map((p) =>
        p.id === id ? { ...p, ...updates, updated_at: now } : p
      ),
    }));
  },

  deletePayment: async (id) => {
    await db.payments.delete(id);
    set((state) => ({
      payments: state.payments.filter((p) => p.id !== id),
    }));
  },

  getTotalRevenue: () => {
    return get().payments
      .filter(p => p.status === 'paid')
      .reduce((sum, p) => sum + p.amount, 0);
  },

  getPendingAmount: () => {
    return get().payments
      .filter(p => p.status === 'pending' || p.status === 'partial')
      .reduce((sum, p) => sum + p.amount, 0);
  },

  getOverdueAmount: () => {
    const now = new Date();
    return get().payments
      .filter(p => p.status === 'overdue' || (p.status === 'pending' && p.due_date && p.due_date < now))
      .reduce((sum, p) => sum + p.amount, 0);
  },
}));
