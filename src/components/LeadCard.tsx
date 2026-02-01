import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import type { Lead } from '../types';
import { TAG_COLORS, LEAD_SOURCES, CURRENCY_SYMBOL } from '../types';
import { MessageCircle, Phone, Mail, User, Tag } from 'lucide-react';
import { QuickActions } from './QuickActions';

interface LeadCardProps {
  lead: Lead;
}

export function LeadCard({ lead }: LeadCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: lead.id,
    data: { lead },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.5 : 1,
  };

  const sourceIcon = LEAD_SOURCES.find((s) => s.value === lead.source);

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm border border-slate-200 dark:border-gray-700 cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow cursor-pointer"
    >
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-semibold text-slate-800 dark:text-white text-sm">
          {lead.name}
        </h3>
        {sourceIcon && (
          <span className="text-slate-500 dark:text-gray-400" title={sourceIcon.label}>
            {lead.source === 'messenger' && <MessageCircle size={16} />}
            {lead.source === 'whatsapp' && <Phone size={16} />}
            {lead.source === 'referral' && <User size={16} />}
            {lead.source === 'website' && <Mail size={16} />}
          </span>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex items-center text-xs text-slate-500 dark:text-gray-400">
          <Phone size={12} className="mr-1" />
          {lead.phone}
        </div>

        {lead.project_value > 0 && (
          <div className="flex items-center justify-between">
            <div className="text-xs font-medium text-green-600">
              {CURRENCY_SYMBOL}{lead.project_value.toLocaleString('en-PH')}
            </div>
            <QuickActions lead={lead} size="sm" />
          </div>
        )}

        {lead.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {lead.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                style={{
                  backgroundColor: `${TAG_COLORS[tag] || '#6b7280'}20`,
                  color: TAG_COLORS[tag] || '#6b7280',
                }}
              >
                <Tag size={10} className="mr-1" />
                {tag}
              </span>
            ))}
          </div>
        )}

        {lead.assignee_id && (
          <div className="flex items-center mt-2">
            <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs">
              {lead.assignee_id.charAt(0).toUpperCase()}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
