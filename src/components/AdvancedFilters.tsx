import { useState } from 'react';
import { X, Filter, Calendar, Tag, Phone } from 'lucide-react';
import type { LeadSource, LeadStatus } from '../types';
import { LEAD_SOURCES, PIPELINE_STAGES, CURRENCY_SYMBOL } from '../types';

interface FilterState {
  search: string;
  sources: LeadSource[];
  statuses: LeadStatus[];
  tags: string[];
  assignee: string | null;
  minValue: number | null;
  maxValue: number | null;
  dateFrom: string | null;
  dateTo: string | null;
}

interface AdvancedFiltersProps {
  isOpen: boolean;
  onClose: () => void;
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  
}

const COMMON_TAGS = ['hot', 'warm', 'cold', 'vip', 'urgent', 'follow_up', 'new', 'qualified'];

export function AdvancedFilters({ 
  isOpen, 
  onClose, 
  filters, 
  onFiltersChange
}: AdvancedFiltersProps) {
  const [localFilters, setLocalFilters] = useState<FilterState>(filters);

  if (!isOpen) return null;

  const toggleArrayFilter = <T extends string>(
    key: keyof FilterState,
    value: T
  ) => {
    const current = (localFilters[key] as T[]) || [];
    const updated = current.includes(value)
      ? current.filter(v => v !== value)
      : [...current, value];
    setLocalFilters({ ...localFilters, [key]: updated });
  };

  const applyFilters = () => {
    onFiltersChange(localFilters);
    onClose();
  };

  const clearFilters = () => {
    const empty: FilterState = {
      search: '',
      sources: [],
      statuses: [],
      tags: [],
      assignee: null,
      minValue: null,
      maxValue: null,
      dateFrom: null,
      dateTo: null,
    };
    setLocalFilters(empty);
    onFiltersChange(empty);
  };

  const hasActiveFilters = 
    localFilters.sources.length > 0 ||
    localFilters.statuses.length > 0 ||
    localFilters.tags.length > 0 ||
    localFilters.minValue !== null ||
    localFilters.maxValue !== null ||
    localFilters.dateFrom !== null ||
    localFilters.dateTo !== null;

  return (
    <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-gray-700">
          <div className="flex items-center gap-2">
            <Filter size={20} className="text-blue-500" />
            <h2 className="text-lg font-semibold text-slate-800 dark:text-white">
              Advanced Filters
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 dark:text-gray-400 hover:text-slate-600 dark:hover:text-gray-200 rounded-lg hover:bg-slate-50 dark:hover:bg-gray-700"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Source Filter */}
          <div>
            <h3 className="text-sm font-medium text-slate-800 dark:text-white mb-3 flex items-center gap-2">
              <Phone size={16} className="text-gray-400" />
              Lead Source
            </h3>
            <div className="flex flex-wrap gap-2">
              {LEAD_SOURCES.map((source) => (
                <button
                  key={source.value}
                  onClick={() => toggleArrayFilter('sources', source.value)}
                  className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                    localFilters.sources.includes(source.value)
                      ? 'bg-blue-100 text-blue-700 border-2 border-blue-500'
                      : 'bg-slate-100 dark:bg-gray-700 text-slate-700 dark:text-gray-300 border-2 border-transparent hover:bg-slate-200 dark:hover:bg-gray-600'
                  }`}
                >
                  {source.label}
                </button>
              ))}
            </div>
          </div>

          {/* Status Filter */}
          <div>
            <h3 className="text-sm font-medium text-slate-800 dark:text-white mb-3">
              Pipeline Status
            </h3>
            <div className="flex flex-wrap gap-2">
              {PIPELINE_STAGES.map((stage) => (
                <button
                  key={stage.id}
                  onClick={() => toggleArrayFilter('statuses', stage.id)}
                  className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                    localFilters.statuses.includes(stage.id)
                      ? 'text-white border-2'
                      : 'bg-slate-100 dark:bg-gray-700 text-slate-700 dark:text-gray-300 border-2 border-transparent hover:bg-slate-200 dark:hover:bg-gray-600'
                  }`}
                  style={{
                    backgroundColor: localFilters.statuses.includes(stage.id) ? stage.color : undefined,
                    borderColor: localFilters.statuses.includes(stage.id) ? stage.color : undefined,
                  }}
                >
                  {stage.name}
                </button>
              ))}
            </div>
          </div>

          {/* Tags Filter */}
          <div>
            <h3 className="text-sm font-medium text-slate-800 dark:text-white mb-3 flex items-center gap-2">
              <Tag size={16} className="text-gray-400" />
              Tags
            </h3>
            <div className="flex flex-wrap gap-2">
              {COMMON_TAGS.map((tag) => (
                <button
                  key={tag}
                  onClick={() => toggleArrayFilter('tags', tag)}
                  className={`px-3 py-1.5 rounded-full text-sm capitalize transition-colors ${
                    localFilters.tags.includes(tag)
                      ? 'bg-purple-100 text-purple-700 border-2 border-purple-500'
                      : 'bg-slate-100 dark:bg-gray-700 text-slate-700 dark:text-gray-300 border-2 border-transparent hover:bg-slate-200 dark:hover:bg-gray-600'
                  }`}
                >
                  {tag.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* Value Range */}
          <div>
            <h3 className="text-sm font-medium text-slate-800 dark:text-white mb-3">
              Project Value Range ({CURRENCY_SYMBOL})
            </h3>
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                  {CURRENCY_SYMBOL}
                </span>
                <input
                  type="number"
                  placeholder="Min"
                  value={localFilters.minValue || ''}
                  onChange={(e) => setLocalFilters({ 
                    ...localFilters, 
                    minValue: e.target.value ? parseFloat(e.target.value) : null 
                  })}
                  className="w-full pl-8 pr-3 py-2 border border-slate-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-slate-800 dark:text-white"
                />
              </div>
              <span className="text-gray-400">to</span>
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                  {CURRENCY_SYMBOL}
                </span>
                <input
                  type="number"
                  placeholder="Max"
                  value={localFilters.maxValue || ''}
                  onChange={(e) => setLocalFilters({ 
                    ...localFilters, 
                    maxValue: e.target.value ? parseFloat(e.target.value) : null 
                  })}
                  className="w-full pl-8 pr-3 py-2 border border-slate-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-slate-800 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Date Range */}
          <div>
            <h3 className="text-sm font-medium text-slate-800 dark:text-white mb-3 flex items-center gap-2">
              <Calendar size={16} className="text-gray-400" />
              Date Created
            </h3>
            <div className="flex items-center gap-3">
              <input
                type="date"
                value={localFilters.dateFrom || ''}
                onChange={(e) => setLocalFilters({ 
                  ...localFilters, 
                  dateFrom: e.target.value || null 
                })}
                className="flex-1 px-3 py-2 border border-slate-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-slate-800 dark:text-white"
              />
              <span className="text-gray-400">to</span>
              <input
                type="date"
                value={localFilters.dateTo || ''}
                onChange={(e) => setLocalFilters({ 
                  ...localFilters, 
                  dateTo: e.target.value || null 
                })}
                className="flex-1 px-3 py-2 border border-slate-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-slate-800 dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-4 border-t border-slate-200 dark:border-gray-700 bg-slate-50 dark:bg-gray-900">
          <button
            onClick={clearFilters}
            disabled={!hasActiveFilters}
            className="px-4 py-2 text-sm text-red-600 hover:text-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Clear All Filters
          </button>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 dark:border-gray-700 text-slate-600 dark:text-gray-300 rounded-lg hover:bg-slate-50 dark:hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={applyFilters}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              Apply Filters
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export type { FilterState };
