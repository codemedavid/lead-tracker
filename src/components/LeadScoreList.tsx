import { useState } from 'react';
import { ArrowRight, Building2 } from 'lucide-react';
import type { Lead, LeadScore } from '../types';
import { CURRENCY_SYMBOL } from '../types';

interface LeadScoreListProps {
  leads: Lead[];
  onViewLead: (leadId: string) => void;
}

const tabs: { id: LeadScore; label: string; color: string }[] = [
  { id: 'high', label: 'High', color: '#10B981' },
  { id: 'medium', label: 'Medium', color: '#F59E0B' },
  { id: 'low', label: 'Low', color: '#EF4444' },
];

export function LeadScoreList({ leads, onViewLead }: LeadScoreListProps) {
  const [activeTab, setActiveTab] = useState<LeadScore>('high');
  
  const filteredLeads = leads
    .filter(l => l.score === activeTab && !l.is_deleted)
    .slice(0, 5);

  return (
    <div>
      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-gray-700">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-3 text-sm font-medium transition-colors relative ${
              activeTab === tab.id
                ? 'text-slate-800 dark:text-white'
                : 'text-slate-500 dark:text-gray-400 hover:text-slate-700 dark:hover:text-gray-200'
            }`}
          >
            <span 
              className="flex items-center justify-center gap-2"
            >
              <span 
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: tab.color }}
              />
              {tab.label}
            </span>
            {activeTab === tab.id && (
              <span 
                className="absolute bottom-0 left-0 right-0 h-0.5"
                style={{ backgroundColor: tab.color }}
              />
            )}
          </button>
        ))}
      </div>

      {/* Lead List */}
      <div className="divide-y divide-slate-100 dark:divide-gray-700">
        {filteredLeads.length === 0 ? (
          <div className="p-6 text-center text-slate-500 dark:text-gray-400">
            No {activeTab} probability leads
          </div>
        ) : (
          filteredLeads.map((lead) => (
            <div
              key={lead.id}
              onClick={() => onViewLead(lead.id)}
              className="flex items-center gap-3 p-4 hover:bg-slate-50 dark:hover:bg-gray-700 cursor-pointer transition-colors group"
            >
              {/* Avatar */}
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 dark:from-gray-700 dark:to-gray-600 flex items-center justify-center flex-shrink-0">
                <Building2 size={20} className="text-slate-400" />
              </div>
              
              {/* Info */}
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-slate-800 dark:text-white truncate">
                  {lead.name}
                </h4>
                <p className="text-sm text-slate-500 dark:text-gray-400">
                  {CURRENCY_SYMBOL}{lead.project_value.toLocaleString('en-PH')}
                </p>
              </div>

              {/* Arrow */}
              <ArrowRight 
                size={16} 
                className="text-slate-300 dark:text-gray-600 group-hover:text-slate-500 dark:group-hover:text-gray-400 transition-colors"
              />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
