import { useEffect, useState } from 'react';
import { X, Phone, MessageCircle, Calendar, Tag, Edit, Trash2, Plus, CreditCard, History } from 'lucide-react';
import type { Lead, Payment, Activity } from '../types';
import { CURRENCY_SYMBOL, LEAD_SOURCES, TAG_COLORS } from '../types';
import { usePaymentStore } from '../stores/paymentStore';
import { PaymentForm } from './PaymentForm';

interface LeadDetailSidebarProps {
  lead: Lead | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (lead: Lead) => void;
  onDelete: (id: string) => void;
}

export function LeadDetailSidebar({ lead, isOpen, onClose, onEdit, onDelete }: LeadDetailSidebarProps) {
  const { fetchPaymentsByLead } = usePaymentStore();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [activities] = useState<Activity[]>([]); // Mock activities
  const [isPaymentFormOpen, setIsPaymentFormOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'details' | 'payments' | 'activity'>('details');

  useEffect(() => {
    if (lead) {
      fetchPaymentsByLead(lead.id).then(setPayments);
    }
  }, [lead, fetchPaymentsByLead]);

  if (!isOpen || !lead) return null;

  const totalPaid = payments
    .filter(p => p.status === 'paid')
    .reduce((sum, p) => sum + p.amount, 0);

  const sourceInfo = LEAD_SOURCES.find(s => s.value === lead.source);

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/30 z-40 lg:hidden"
        onClick={onClose}
      />
      
      {/* Sidebar */}
      <div className="fixed right-0 top-0 h-full w-full sm:w-[480px] bg-white dark:bg-gray-800 shadow-2xl z-50 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-slate-800 dark:text-white">
            Lead Details
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onEdit(lead)}
              className="p-2 text-slate-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-50 dark:hover:bg-gray-700 rounded-lg transition-colors"
              title="Edit Lead"
            >
              <Edit size={18} />
            </button>
            <button
              onClick={() => onDelete(lead.id)}
              className="p-2 text-slate-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-50 dark:hover:bg-gray-700 rounded-lg transition-colors"
              title="Delete Lead"
            >
              <Trash2 size={18} />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 dark:text-gray-400 hover:text-slate-600 dark:hover:text-gray-200"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Lead Name & Status */}
        <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border-b border-slate-200 dark:border-gray-700">
          <h3 className="text-xl font-bold text-slate-800 dark:text-white">
            {lead.name}
          </h3>
          <div className="flex items-center gap-2 mt-2">
            <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full capitalize">
              {lead.status.replace('_', ' ')}
            </span>
            {sourceInfo && (
              <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-gray-400">
                <MessageCircle size={12} />
                {sourceInfo.label}
              </span>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200 dark:border-gray-700">
          {(['details', 'payments', 'activity'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-3 text-sm font-medium capitalize transition-colors ${
                activeTab === tab
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-slate-500 dark:text-gray-400 hover:text-slate-700 dark:hover:text-gray-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {activeTab === 'details' && (
            <div className="space-y-6">
              {/* Contact Info */}
              <section>
                <h4 className="text-sm font-semibold text-slate-800 dark:text-white mb-3 flex items-center gap-2">
                  <Phone size={16} className="text-slate-400" />
                  Contact Information
                </h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 bg-slate-50 dark:bg-gray-700 rounded-lg">
                    <span className="text-sm text-slate-500 dark:text-gray-400">Phone</span>
                    <a href={`tel:${lead.phone}`} className="text-sm font-medium text-blue-600 hover:underline">
                      {lead.phone}
                    </a>
                  </div>
                  {lead.email && (
                    <div className="flex justify-between items-center p-3 bg-slate-50 dark:bg-gray-700 rounded-lg">
                      <span className="text-sm text-slate-500 dark:text-gray-400">Email</span>
                      <a href={`mailto:${lead.email}`} className="text-sm font-medium text-blue-600  hover:underline">
                        {lead.email}
                      </a>
                    </div>
                  )}
                  {lead.messenger_id && (
                    <div className="flex justify-between items-center p-3 bg-slate-50 dark:bg-gray-700 rounded-lg">
                      <span className="text-sm text-slate-500 dark:text-gray-400">Messenger</span>
                      <span className="text-sm font-medium text-slate-800 dark:text-white">
                        {lead.messenger_id}
                      </span>
                    </div>
                  )}
                </div>
              </section>

              {/* Project Value */}
              <section>
                <h4 className="text-sm font-semibold text-slate-800 dark:text-white mb-3 flex items-center gap-2">
                  <CreditCard size={16} className="text-slate-400" />
                  Project Value
                </h4>
                <div className="p-4 bg-green-50 rounded-lg">
                  <p className="text-2xl font-bold text-green-700">
                    {CURRENCY_SYMBOL}{lead.project_value.toLocaleString('en-PH')}
                  </p>
                  <p className="text-sm text-green-600 mt-1">
                    Total Value
                  </p>
                </div>
              </section>

              {/* Tags */}
              {lead.tags.length > 0 && (
                <section>
                  <h4 className="text-sm font-semibold text-slate-800 dark:text-white mb-3 flex items-center gap-2">
                    <Tag size={16} className="text-slate-400" />
                    Tags
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {lead.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-3 py-1 rounded-full text-xs font-medium"
                        style={{
                          backgroundColor: `${TAG_COLORS[tag] || '#6b7280'}20`,
                          color: TAG_COLORS[tag] || '#6b7280',
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </section>
              )}

              {/* Notes */}
              {lead.notes && (
                <section>
                  <h4 className="text-sm font-semibold text-slate-800 dark:text-white mb-3">
                    Notes
                  </h4>
                  <p className="text-sm text-slate-600 dark:text-gray-300 whitespace-pre-wrap">
                    {lead.notes}
                  </p>
                </section>
              )}

              {/* Created Date */}
              <section>
                <h4 className="text-sm font-semibold text-slate-800 dark:text-white mb-3 flex items-center gap-2">
                  <Calendar size={16} className="text-slate-400" />
                  Timeline
                </h4>
                <p className="text-sm text-slate-500 dark:text-gray-400">
                  Created on {new Date(lead.created_at).toLocaleDateString('en-PH', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </section>
            </div>
          )}

          {activeTab === 'payments' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500 dark:text-gray-400">Total Paid</p>
                  <p className="text-xl font-bold text-green-600 ">
                    {CURRENCY_SYMBOL}{totalPaid.toLocaleString('en-PH')}
                  </p>
                </div>
                <button
                  onClick={() => setIsPaymentFormOpen(true)}
                  className="flex items-center gap-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors"
                >
                  <Plus size={16} />
                  Add Payment
                </button>
              </div>

              {payments.length === 0 ? (
                <div className="text-center py-8 text-slate-400">
                  <CreditCard size={48} className="mx-auto mb-3 opacity-50" />
                  <p>No payments recorded</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {payments.map((payment) => (
                    <div
                      key={payment.id}
                      className="p-4 bg-slate-50 dark:bg-gray-700 rounded-lg border border-slate-200 dark:border-gray-700"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-semibold text-slate-800 dark:text-white">
                            {CURRENCY_SYMBOL}{payment.amount.toLocaleString('en-PH')}
                          </p>
                          <p className="text-sm text-slate-500 dark:text-gray-400 capitalize">
                            {payment.method?.replace('_', ' ')}
                          </p>
                        </div>
                        <span
                          className={`px-2 py-1 text-xs font-medium rounded-full capitalize ${
                            payment.status === 'paid'
                              ? 'bg-green-100 text-green-700'
                              : payment.status === 'pending'
                              ? 'bg-yellow-100 text-yellow-700'
                              : payment.status === 'overdue'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-gray-100 text-gray-700 bg-slate-100 dark:bg-gray-700 text-slate-500 dark:text-gray-400'
                          }`}
                        >
                          {payment.status}
                        </span>
                      </div>
                      {payment.due_date && (
                        <p className="text-xs text-slate-500 dark:text-gray-400 mt-2">
                          Due: {new Date(payment.due_date).toLocaleDateString('en-PH')}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'activity' && (
            <div className="space-y-4">
              {activities.length === 0 ? (
                <div className="text-center py-8 text-slate-400">
                  <History size={48} className="mx-auto mb-3 opacity-50" />
                  <p>No activity recorded yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {activities.map((activity) => (
                    <div
                      key={activity.id}
                      className="flex gap-3 p-3 bg-slate-50 dark:bg-gray-700 rounded-lg"
                    >
                      <div className="w-2 h-2 mt-2 rounded-full bg-blue-500" />
                      <div>
                        <p className="text-sm text-slate-800 dark:text-white">
                          {activity.description}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-gray-400">
                          {new Date(activity.created_at).toLocaleString('en-PH')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <PaymentForm
        leadId={lead.id}
        isOpen={isPaymentFormOpen}
        onClose={() => setIsPaymentFormOpen(false)}
        onSuccess={() => fetchPaymentsByLead(lead.id).then(setPayments)}
      />
    </>
  );
}
