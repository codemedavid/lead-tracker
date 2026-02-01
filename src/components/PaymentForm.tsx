import { useState } from 'react';
import { X, Calendar, CreditCard } from 'lucide-react';
import type { PaymentStatus } from '../types';
import { CURRENCY_SYMBOL } from '../types';
import { usePaymentStore } from '../stores/paymentStore';

interface PaymentFormProps {
  leadId: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const PAYMENT_METHODS = [
  { value: 'gcash', label: 'GCash', color: '#0066FF' },
  { value: 'maya', label: 'Maya', color: '#00D632' },
  { value: 'bank_transfer', label: 'Bank Transfer', color: '#8B5CF6' },
  { value: 'cash', label: 'Cash', color: '#10B981' },
  { value: 'check', label: 'Check', color: '#F59E0B' },
];

const PAYMENT_STATUSES: { value: PaymentStatus; label: string; color: string }[] = [
  { value: 'pending', label: 'Pending', color: '#F59E0B' },
  { value: 'partial', label: 'Partial', color: '#3B82F6' },
  { value: 'paid', label: 'Paid', color: '#10B981' },
  { value: 'overdue', label: 'Overdue', color: '#EF4444' },
  { value: 'refunded', label: 'Refunded', color: '#6B7280' },
];

export function PaymentForm({ leadId, isOpen, onClose, onSuccess }: PaymentFormProps) {
  const { addPayment } = usePaymentStore();
  const [formData, setFormData] = useState({
    amount: '',
    method: 'gcash' as const,
    status: 'pending' as PaymentStatus,
    due_date: '',
    notes: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await addPayment({
        lead_id: leadId,
        amount: parseFloat(formData.amount) || 0,
        currency: 'PHP',
        status: formData.status,
        schedule: 'lump_sum',
        method: formData.method,
        due_date: formData.due_date ? new Date(formData.due_date) : undefined,
        notes: formData.notes,
        is_deleted: false,
      });
      onSuccess?.();
      onClose();
      setFormData({
        amount: '',
        method: 'gcash',
        status: 'pending',
        due_date: '',
        notes: '',
      });
    } catch (error) {
      console.error('Failed to add payment:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between p-4 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <CreditCard size={20} className="text-blue-500" />
            <h2 className="text-lg font-semibold text-slate-800">
              Add Payment
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* Amount */}
          <div className="relative">
            <label className="block text-sm font-medium text-slate-600 mb-1">
              Amount ({CURRENCY_SYMBOL}) *
            </label>
            <input
              type="number"
              required
              min="0"
              step="0.01"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              className="w-full px-3 py-2 pl-8 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-slate-800"
              placeholder="10000"
            />
            <span className="absolute left-3 top-9 text-slate-500">{CURRENCY_SYMBOL}</span>
          </div>

          {/* Payment Method */}
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">
              Payment Method
            </label>
            <div className="grid grid-cols-2 gap-2">
              {PAYMENT_METHODS.map((method) => (
                <button
                  key={method.value}
                  type="button"
                  onClick={() => setFormData({ ...formData, method: method.value as typeof formData.method })}
                  className={`px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${
                    formData.method === method.value
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {method.label}
                </button>
              ))}
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">
              Status
            </label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as PaymentStatus })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-slate-800"
            >
              {PAYMENT_STATUSES.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </div>

          {/* Due Date */}
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">
              <span className="flex items-center gap-1">
                <Calendar size={14} />
                Due Date
              </span>
            </label>
            <input
              type="date"
              value={formData.due_date}
              onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-slate-800"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">
              Notes
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={2}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-slate-800"
              placeholder="Payment details..."
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !formData.amount}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Adding...' : 'Add Payment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
