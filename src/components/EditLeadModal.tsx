import { useState, useEffect } from 'react';
import { X, Save, User, Phone, Mail, MessageCircle, DollarSign, Tag, FileText } from 'lucide-react';
import type { Lead, LeadSource, LeadStatus, LeadScore } from '../types';
import { LEAD_SOURCES, CURRENCY_SYMBOL, PIPELINE_STAGES } from '../types';
import { useLeadStore } from '../stores/leadStore';
import { logLeadActivity } from '../stores/activityStore';

interface EditLeadModalProps {
  lead: Lead | null;
  isOpen: boolean;
  onClose: () => void;
}

const TAG_OPTIONS = ['hot', 'warm', 'cold', 'vip', 'urgent', 'follow_up', 'new', 'qualified', 'follow_up_needed'];

export function EditLeadModal({ lead, isOpen, onClose }: EditLeadModalProps) {
  const { editLead: updateLead } = useLeadStore();
  const [formData, setFormData] = useState<Partial<Lead>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (lead) {
      setFormData({ ...lead });
    }
  }, [lead]);

  if (!isOpen || !lead) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const updates: Partial<Lead> = {};
      
      // Track changes for activity log
      if (formData.name !== lead.name) {
        updates.name = formData.name;
        await logLeadActivity(lead.id, 'updated', `Name changed from "${lead.name}" to "${formData.name}"`);
      }
      if (formData.phone !== lead.phone) {
        updates.phone = formData.phone;
        await logLeadActivity(lead.id, 'updated', `Phone updated`);
      }
      if (formData.email !== lead.email) {
        updates.email = formData.email;
        await logLeadActivity(lead.id, 'updated', `Email updated`);
      }
      if (formData.messenger_id !== lead.messenger_id) {
        updates.messenger_id = formData.messenger_id;
        await logLeadActivity(lead.id, 'updated', `Messenger ID updated`);
      }
      if (formData.source !== lead.source) {
        updates.source = formData.source;
        await logLeadActivity(lead.id, 'updated', `Source changed to ${formData.source}`);
      }
      if (formData.status !== lead.status) {
        updates.status = formData.status;
        await logLeadActivity(lead.id, 'status_changed', `Status changed from ${lead.status} to ${formData.status}`);
      }
      if (formData.score !== lead.score) {
        updates.score = formData.score;
        await logLeadActivity(lead.id, 'updated', `Lead score updated to ${formData.score}`);
      }
      if (formData.project_value !== lead.project_value) {
        updates.project_value = formData.project_value;
        await logLeadActivity(lead.id, 'updated', `Project value updated to ${CURRENCY_SYMBOL}${formData.project_value}`);
      }
      if (JSON.stringify(formData.tags) !== JSON.stringify(lead.tags)) {
        updates.tags = formData.tags;
        await logLeadActivity(lead.id, 'updated', `Tags updated`);
      }
      if (formData.notes !== lead.notes) {
        updates.notes = formData.notes;
        await logLeadActivity(lead.id, 'note_added', 'Notes updated');
      }

      if (Object.keys(updates).length > 0) {
        await updateLead(lead.id, updates);
      }
      
      onClose();
    } catch (error) {
      console.error('Failed to update lead:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleTag = (tag: string) => {
    const currentTags = formData.tags || [];
    const newTags = currentTags.includes(tag)
      ? currentTags.filter(t => t !== tag)
      : [...currentTags, tag];
    setFormData({ ...formData, tags: newTags });
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-gray-700">
          <div className="flex items-center gap-2">
            <User size={20} className="text-blue-500" />
            <h2 className="text-lg font-semibold text-slate-800 dark:text-white">Edit Lead</h2>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-gray-300">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-1">Name *</label>
            <input
              type="text"
              required
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-slate-800 dark:text-white"
            />
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-1 flex items-center gap-1">
              <Phone size={14} /> Phone *
            </label>
            <input
              type="tel"
              required
              value={formData.phone || ''}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-slate-800 dark:text-white"
              placeholder="+63 912 345 6789"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-1 flex items-center gap-1">
              <Mail size={14} /> Email
            </label>
            <input
              type="email"
              value={formData.email || ''}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-slate-800 dark:text-white"
            />
          </div>

          {/* Messenger ID */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-1 flex items-center gap-1">
              <MessageCircle size={14} /> Messenger ID
            </label>
            <input
              type="text"
              value={formData.messenger_id || ''}
              onChange={(e) => setFormData({ ...formData, messenger_id: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-slate-800 dark:text-white"
              placeholder="@username"
            />
          </div>

          {/* Source */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-1">Source</label>
            <select
              value={formData.source}
              onChange={(e) => setFormData({ ...formData, source: e.target.value as LeadSource })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-slate-800 dark:text-white"
            >
              {LEAD_SOURCES.map((source) => (
                <option key={source.value} value={source.value}>{source.label}</option>
              ))}
            </select>
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-1">Pipeline Status</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as LeadStatus })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-slate-800 dark:text-white"
            >
              {PIPELINE_STAGES.map((stage) => (
                <option key={stage.id} value={stage.id}>{stage.name}</option>
              ))}
            </select>
          </div>

          {/* Score */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-1">Lead Score</label>
            <div className="grid grid-cols-3 gap-2">
              {(['high', 'medium', 'low'] as LeadScore[]).map((score) => (
                <button
                  key={score}
                  type="button"
                  onClick={() => setFormData({ ...formData, score })}
                  className={`px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${
                    formData.score === score
                      ? score === 'high' ? 'border-green-500 bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                        : score === 'medium' ? 'border-yellow-500 bg-yellow-50 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                        : 'border-red-500 bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                      : 'border-slate-200 dark:border-gray-600 text-slate-700 dark:text-gray-300 hover:bg-slate-50 dark:hover:bg-gray-700'
                  }`}
                >
                  {score.charAt(0).toUpperCase() + score.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Project Value */}
          <div className="relative">
            <label className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-1 flex items-center gap-1">
              <DollarSign size={14} /> Project Value ({CURRENCY_SYMBOL})
            </label>
            <input
              type="number"
              value={formData.project_value || ''}
              onChange={(e) => setFormData({ ...formData, project_value: parseFloat(e.target.value) || 0 })}
              className="w-full px-3 py-2 pl-8 border border-slate-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-slate-800 dark:text-white"
            />
            <span className="absolute left-3 top-9 text-slate-500">{CURRENCY_SYMBOL}</span>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-1 flex items-center gap-1">
              <Tag size={14} /> Tags
            </label>
            <div className="flex flex-wrap gap-2">
              {TAG_OPTIONS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    (formData.tags || []).includes(tag)
                      ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border border-blue-300'
                      : 'bg-slate-100 text-slate-600 dark:bg-gray-700 dark:text-gray-400 border border-transparent hover:bg-slate-200'
                  }`}
                >
                  {tag.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-1 flex items-center gap-1">
              <FileText size={14} /> Notes
            </label>
            <textarea
              value={formData.notes || ''}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 border border-slate-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-slate-800 dark:text-white"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-slate-200 dark:border-gray-600 text-slate-700 dark:text-gray-300 rounded-lg hover:bg-slate-50 dark:hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Save size={16} />
              {isSubmitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
