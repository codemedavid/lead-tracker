import { useState } from 'react';
import { X } from 'lucide-react';
import type { LeadSource, LeadStatus, LeadScore } from '../types';
import { LEAD_SOURCES, CURRENCY_SYMBOL } from '../types';
import { useLeadStore } from '../stores/leadStore';

interface AddLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AddLeadModal({ isOpen, onClose }: AddLeadModalProps) {
  const { addLead } = useLeadStore();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    messenger_id: '',
    source: 'messenger' as LeadSource,
    notes: '',
    project_value: '',
    tags: [] as string[],
    score: 'medium' as LeadScore,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await addLead({
        ...formData,
        project_value: parseFloat(formData.project_value) || 0,
        status: 'new' as LeadStatus,
        currency: 'PHP',
        is_deleted: false,
        score: formData.score,
      });
      onClose();
      setFormData({
        name: '',
        phone: '',
        email: '',
        messenger_id: '',
        source: 'messenger',
        notes: '',
        project_value: '',
        tags: [],
        score: 'medium',
      });
    } catch (error) {
      console.error('Failed to add lead:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-slate-800 dark:text-white">
            Add New Lead
          </h2>
          <button
            onClick={onClose}
            className="text-slate-500 dark:text-gray-400 hover:text-slate-700 dark:hover:text-gray-200"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-600 dark:text-gray-300 mb-1">
              Name *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-800 text-slate-800 dark:text-white"
              placeholder="John Doe"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-600 dark:text-gray-300 mb-1">
              Phone Number *
            </label>
            <input
              type="tel"
              required
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-800 text-slate-800 dark:text-white"
              placeholder="+63 912 345 6789"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-600 dark:text-gray-300 mb-1">
              Email
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-800 text-slate-800 dark:text-white"
              placeholder="john@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-600 dark:text-gray-300 mb-1">
              Messenger ID / Username
            </label>
            <input
              type="text"
              value={formData.messenger_id}
              onChange={(e) => setFormData({ ...formData, messenger_id: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-800 text-slate-800 dark:text-white"
              placeholder="@username"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-600 dark:text-gray-300 mb-1">
              Source
            </label>
            <select
              value={formData.source}
              onChange={(e) => setFormData({ ...formData, source: e.target.value as LeadSource })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-800 text-slate-800 dark:text-white"
            >
              {LEAD_SOURCES.map((source) => (
                <option key={source.value} value={source.value}>
                  {source.label}
                </option>
              ))}
            </select>
          </div>

          <div className="relative">
            <label className="block text-sm font-medium text-slate-600 dark:text-gray-300 mb-1">
              Project Value ({CURRENCY_SYMBOL})
            </label>
            <input
              type="number"
              value={formData.project_value}
              onChange={(e) => setFormData({ ...formData, project_value: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-800 text-slate-800 dark:text-white pl-8"
              placeholder="50000"
            />
            <span className="absolute left-3 top-9 text-gray-500">{CURRENCY_SYMBOL}</span>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-600 dark:text-gray-300 mb-1">
              Lead Score (Probability)
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['high', 'medium', 'low'] as LeadScore[]).map((score) => (
                <button
                  key={score}
                  type="button"
                  onClick={() => setFormData({ ...formData, score })}
                  className={`px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${
                    formData.score === score
                      ? score === 'high'
                        ? 'border-green-500 bg-green-100 text-green-700'
                        : score === 'medium'
                        ? 'border-yellow-500 bg-yellow-100 text-yellow-700'
                        : 'border-red-500 bg-red-100 text-red-700'
                      : 'border-slate-200 dark:border-gray-700 text-slate-600 dark:text-gray-300 hover:bg-slate-50 dark:hover:bg-gray-700'
                  }`}
                >
                  {score.charAt(0).toUpperCase() + score.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-600 dark:text-gray-300 mb-1">
              Notes
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 border border-slate-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-800 text-slate-800 dark:text-white"
              placeholder="Initial inquiry details..."
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-slate-200 dark:border-gray-700 text-slate-600 dark:text-gray-300 rounded-lg hover:bg-slate-50 dark:hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Adding...' : 'Add Lead'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
