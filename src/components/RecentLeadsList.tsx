import type { Lead } from '../types';

interface RecentLeadsListProps {
  leads: Lead[];
  onViewLead: (leadId: string) => void;
}

export function RecentLeadsList({ leads, onViewLead }: RecentLeadsListProps) {
  const recentLeads = [...leads]
    .filter(l => !l.is_deleted)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5);

  return (
    <div className="divide-y divide-slate-100 dark:divide-gray-700">
      {/* Header */}
      <div className="flex items-center px-4 py-2 text-xs font-medium text-slate-500 dark:text-gray-400">
        <span className="flex-1">Client name</span>
        <span>Added on</span>
      </div>

      {/* Leads */}
      {recentLeads.length === 0 ? (
        <div className="p-6 text-center text-slate-500 dark:text-gray-400">
          No leads yet
        </div>
      ) : (
        recentLeads.map((lead) => (
          <div
            key={lead.id}
            onClick={() => onViewLead(lead.id)}
            className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
          >
            {/* Avatar */}
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center flex-shrink-0">
              <span className="text-white text-xs font-medium">
                {lead.name.charAt(0).toUpperCase()}
              </span>
            </div>

            {/* Name */}
            <span className="flex-1 font-medium text-slate-800 dark:text-white truncate">
              {lead.name}
            </span>

            {/* Date */}
            <span className="text-sm text-slate-500 dark:text-gray-400">
              {new Date(lead.created_at).toLocaleDateString('en-PH', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
              })}
            </span>
          </div>
        ))
      )}
    </div>
  );
}
