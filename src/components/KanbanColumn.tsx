import { useDroppable } from '@dnd-kit/core';
import type { Lead, PipelineStage } from '../types';
import { LeadCard } from './LeadCard';

interface KanbanColumnProps {
  stage: PipelineStage;
  leads: Lead[];
  onLeadClick?: (lead: Lead) => void;
}

export function KanbanColumn({ stage, leads, onLeadClick }: KanbanColumnProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: stage.id,
  });

  return (
    <div className="flex flex-col h-full min-w-[280px] max-w-[280px]">
      <div
        className="flex items-center justify-between p-3 rounded-t-lg border-t-4"
        style={{ borderTopColor: stage.color }}
      >
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-slate-800 dark:text-white text-sm">
            {stage.name}
          </h3>
          <span className="bg-slate-200 dark:bg-gray-700 text-slate-700 dark:text-gray-300 text-xs px-2 py-0.5 rounded-full">
            {leads.length}
          </span>
        </div>
      </div>

      <div
        ref={setNodeRef}
        className={`flex-1 p-3 bg-slate-50 dark:bg-gray-900 rounded-b-lg overflow-y-auto transition-colors ${
          isOver ? 'bg-blue-50' : ''
        }`}
        style={{ maxHeight: 'calc(100vh - 200px)' }}
      >
        <div className="space-y-3">
          {leads.map((lead) => (
            <div key={lead.id} onClick={() => onLeadClick?.(lead)}>
              <LeadCard lead={lead} />
            </div>
          ))}
        </div>

        {leads.length === 0 && (
          <div className="text-center py-8 text-slate-500 dark:text-gray-400 text-sm">
            No leads
          </div>
        )}
      </div>
    </div>
  );
}
