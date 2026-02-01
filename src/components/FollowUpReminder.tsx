import { useState, useEffect } from 'react';
import { Bell, Clock, X, Check, Calendar, AlertTriangle } from 'lucide-react';
import type { Lead } from '../types';

interface Reminder {
  id: string;
  leadId: string;
  leadName: string;
  message: string;
  dueDate: Date;
  type: 'follow_up' | 'payment' | 'meeting';
  isRead: boolean;
}

interface FollowUpReminderProps {
  leads: Lead[];
}

export function FollowUpReminder({ leads }: FollowUpReminderProps) {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  

  // Generate reminders based on lead data
  useEffect(() => {
    const newReminders: Reminder[] = [];
    const now = new Date();

    leads.forEach((lead) => {
      // Check for stale leads (no activity in 7 days)
      const lastUpdate = new Date(lead.updated_at);
      const daysSinceUpdate = Math.floor((now.getTime() - lastUpdate.getTime()) / (1000 * 60 * 60 * 24));

      if (daysSinceUpdate >= 7 && lead.status !== 'closed_won' && lead.status !== 'closed_lost') {
        newReminders.push({
          id: `stale-${lead.id}`,
          leadId: lead.id,
          leadName: lead.name,
          message: `No activity for ${daysSinceUpdate} days`,
          dueDate: lastUpdate,
          type: 'follow_up',
          isRead: false,
        });
      }

      // Check for new leads (follow up within 24 hours)
      const created = new Date(lead.created_at);
      const hoursSinceCreated = Math.floor((now.getTime() - created.getTime()) / (1000 * 60 * 60));

      if (hoursSinceCreated <= 24 && lead.status === 'new') {
        newReminders.push({
          id: `new-${lead.id}`,
          leadId: lead.id,
          leadName: lead.name,
          message: 'New lead - Follow up within 24 hours',
          dueDate: new Date(created.getTime() + 24 * 60 * 60 * 1000),
          type: 'follow_up',
          isRead: false,
        });
      }
    });

    setTimeout(() => {
      setReminders(newReminders.sort((a, b) => b.dueDate.getTime() - a.dueDate.getTime()));
    }, 0);
  }, [leads]);

  const markAsRead = (id: string) => {
    setReminders(prev => 
      prev.map(r => r.id === id ? { ...r, isRead: true } : r)
    );
  };

  const dismissReminder = (id: string) => {
    setReminders(prev => prev.filter(r => r.id !== id));
  };

  const unreadCount = reminders.filter(r => !r.isRead).length;

  return (
    <>
      {/* Bell Icon with Badge */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Reminder Panel */}
      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 top-12 w-80 bg-white rounded-xl shadow-2xl border border-slate-200 z-50 overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-slate-200">
              <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                <Bell size={18} className="text-yellow-500" />
                Reminders
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto">
              {reminders.length === 0 ? (
                <div className="p-8 text-center text-slate-500">
                  <Check size={32} className="mx-auto mb-2 text-green-500" />
                  <p>All caught up!</p>
                  <p className="text-sm mt-1">No reminders at the moment</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {reminders.map((reminder) => (
                    <div
                      key={reminder.id}
                      className={`p-4 hover:bg-slate-50 transition-colors ${
                        !reminder.isRead ? 'bg-blue-50/50' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            {reminder.type === 'follow_up' && (
                              <Clock size={14} className="text-blue-500" />
                            )}
                            {reminder.type === 'payment' && (
                              <AlertTriangle size={14} className="text-red-500" />
                            )}
                            <span className="font-medium text-sm text-slate-800 truncate">
                              {reminder.leadName}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600">
                            {reminder.message}
                          </p>
                          <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                            <Calendar size={12} />
                            {new Date(reminder.dueDate).toLocaleDateString('en-PH', {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          {!reminder.isRead && (
                            <button
                              onClick={() => markAsRead(reminder.id)}
                              className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-lg"
                              title="Mark as read"
                            >
                              <Check size={14} />
                            </button>
                          )}
                          <button
                            onClick={() => dismissReminder(reminder.id)}
                            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg"
                            title="Dismiss"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {reminders.length > 0 && (
              <div className="p-3 border-t border-slate-200 bg-slate-50">
                <button
                  onClick={() => setReminders([])}
                  className="w-full text-xs text-slate-500 hover:text-slate-700"
                >
                  Clear all reminders
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}
