import { useEffect, useState } from 'react';
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import type { Lead, LeadStatus } from '../types';
import { PIPELINE_STAGES } from '../types';
import { useLeadStore } from '../stores/leadStore';
import { KanbanColumn } from './KanbanColumn';
import { LeadCard } from './LeadCard';
import { LeadDetailSidebar } from './LeadDetailSidebar';

interface KanbanBoardProps {
  leads?: Lead[];
}

export function KanbanBoard({ leads: propLeads }: KanbanBoardProps) {
  const { leads: storeLeads, fetchLeads, moveLead, isLoading, removeLead } = useLeadStore();
  const leads = propLeads || storeLeads;
  const [activeLead, setActiveLead] = useState<Lead | null>(null);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleLeadClick = (lead: Lead) => {
    setSelectedLead(lead);
    setIsSidebarOpen(true);
  };

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const lead = leads.find((l) => l.id === active.id);
    if (lead) {
      setActiveLead(lead);
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveLead(null);

    if (!over) return;

    const leadId = active.id as string;
    const newStatus = over.id as LeadStatus;

    const lead = leads.find((l) => l.id === leadId);
    if (!lead || lead.status === newStatus) return;

    // Check if newStatus is a valid stage
    const isValidStage = PIPELINE_STAGES.some((s) => s.id === newStatus);
    if (!isValidStage) return;

    await moveLead(leadId, newStatus);
  };

  const getLeadsByStage = (stageId: LeadStatus) => {
    const leadList = propLeads || storeLeads;
    return leadList.filter((lead) => lead.status === stageId && !lead.is_deleted);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <>
      <div className="h-full overflow-x-auto">
        <DndContext
          sensors={sensors}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-4 h-full min-w-max p-4">
            {PIPELINE_STAGES.map((stage) => (
              <KanbanColumn
                key={stage.id}
                stage={stage}
                leads={getLeadsByStage(stage.id)}
                onLeadClick={handleLeadClick}
              />
            ))}
          </div>

          <DragOverlay>
            {activeLead ? <LeadCard lead={activeLead} /> : null}
          </DragOverlay>
        </DndContext>
      </div>

      <LeadDetailSidebar
        lead={selectedLead}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onEdit={(lead) => console.log('Edit lead:', lead)}
        onDelete={(id) => {
          removeLead(id);
          setIsSidebarOpen(false);
        }}
      />
    </>
  );
}
