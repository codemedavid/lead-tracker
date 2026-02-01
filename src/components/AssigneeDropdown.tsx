import { useEffect, useState } from 'react';
import { User, Check, ChevronDown } from 'lucide-react';

import { useTeamStore } from '../stores/teamStore';

interface AssigneeDropdownProps {
  currentAssigneeId?: string;
  onAssign: (memberId: string | undefined) => void;
  size?: 'sm' | 'md';
}

export function AssigneeDropdown({ currentAssigneeId, onAssign, size = 'md' }: AssigneeDropdownProps) {
  const { members, fetchMembers } = useTeamStore();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const activeMembers = members.filter((m) => m.is_active);
  const currentAssignee = activeMembers.find((m) => m.id === currentAssigneeId);

  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-2 text-sm',
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 bg-slate-100 dark:bg-gray-700 hover:bg-slate-200 dark:hover:bg-gray-600 text-slate-700 dark:text-gray-300 rounded-lg transition-colors ${sizeClasses[size]}`}
      >
        {currentAssignee ? (
          <>
            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs">
              {currentAssignee.name.charAt(0).toUpperCase()}
            </div>
            <span className="max-w-[100px] truncate">{currentAssignee.name}</span>
          </>
        ) : (
          <>
            <User size={14} />
            <span>Unassigned</span>
          </>
        )}
        <ChevronDown size={14} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 mt-1 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-slate-200 dark:border-gray-700 z-20 py-1">
            <button
              onClick={() => {
                onAssign(undefined);
                setIsOpen(false);
              }}
              className={`w-full flex items-center gap-2 px-3 py-2 hover:bg-slate-50 dark:hover:bg-gray-700 transition-colors ${
                !currentAssigneeId ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600' : 'text-slate-700 dark:text-gray-300'
              }`}
            >
              <User size={16} />
              <span>Unassigned</span>
              {!currentAssigneeId && <Check size={14} className="ml-auto" />}
            </button>
            
            <div className="border-t border-slate-100 dark:border-gray-700 my-1" />
            
            {activeMembers.map((member) => (
              <button
                key={member.id}
                onClick={() => {
                  onAssign(member.id);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center gap-2 px-3 py-2 hover:bg-slate-50 dark:hover:bg-gray-700 transition-colors ${
                  currentAssigneeId === member.id ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600' : 'text-slate-700 dark:text-gray-300'
                }`}
              >
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs">
                  {member.name.charAt(0).toUpperCase()}
                </div>
                <span className="truncate">{member.name}</span>
                {currentAssigneeId === member.id && <Check size={14} className="ml-auto" />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
