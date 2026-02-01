import { Search, Filter, Download, Moon, Sun, LogOut } from 'lucide-react';
import { FollowUpReminder } from './FollowUpReminder';
import { SyncStatusIndicator } from './SyncStatusIndicator';
import type { Lead } from '../types';
import useAuthStore from '../stores/authStore';

interface HeaderProps {
  pageTitle?: string;
  onSearchChange?: (query: string) => void;
  searchQuery?: string;
  leads?: Lead[];
  onToggleFilters?: () => void;
  onOpenImportExport?: () => void;
  onToggleDarkMode?: () => void;
  isDarkMode?: boolean;
}

export function Header({ 
  pageTitle = 'Dashboard',
  onSearchChange,
  searchQuery = '',
  leads = [],
  onToggleFilters,
  onOpenImportExport,
  onToggleDarkMode,
  isDarkMode = false,
}: HeaderProps) {
  const user = useAuthStore((state) => state.user);
  const signOut = useAuthStore((state) => state.signOut);

  return (
    <header className="bg-white dark:bg-gray-800 border-b border-slate-200 dark:border-gray-700 px-4 py-3">
      <div className="flex items-center justify-between gap-4">
        {/* Left: Page Title */}
        <div className="hidden md:flex items-center gap-3 min-w-fit">
          <h1 className="text-xl font-semibold text-slate-800 dark:text-white">{pageTitle}</h1>
        </div>

        {/* Center: Search */}
        <div className="flex-1 max-w-xl">
          <div className="relative">
            <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange?.(e.target.value)}
              placeholder="Search leads... (Ctrl+K)"
              className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-slate-50 dark:bg-gray-700 text-slate-800 dark:text-white text-sm"
            />
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Filter Button */}
          <button
            onClick={onToggleFilters}
            className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-700 rounded-xl transition-colors"
            title="Advanced Filters (Ctrl+F)"
          >
            <Filter size={20} />
          </button>

          {/* Export Button */}
          <button
            onClick={onOpenImportExport}
            className="hidden sm:flex p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-700 rounded-xl transition-colors"
            title="Import/Export (Ctrl+Shift+E)"
          >
            <Download size={20} />
          </button>

          {/* Sync Status Indicator */}
          <SyncStatusIndicator />

          {/* Dark Mode Toggle */}
          <button
            onClick={onToggleDarkMode}
            className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-700 rounded-xl transition-colors"
            title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {/* Reminders */}
          {leads.length > 0 && <FollowUpReminder leads={leads} />}

          {/* Logout Button */}
          <button
            onClick={() => {
              if (confirm('Are you sure you want to sign out?')) {
                signOut();
              }
            }}
            className="hidden sm:flex p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 dark:text-gray-400 dark:hover:text-red-400 dark:hover:bg-gray-700 rounded-xl transition-colors"
            title="Sign Out"
          >
            <LogOut size={20} />
          </button>

          {/* User Avatar */}
          <button className="ml-1 flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl hover:bg-slate-100 dark:hover:bg-gray-700 transition-colors">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm font-medium">
              {user?.email?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="hidden lg:block text-left">
              <div className="text-sm font-medium text-slate-800 dark:text-white">{user?.email?.split('@')[0] || 'User'}</div>
            </div>
          </button>
        </div>
      </div>
    </header>
  );
}
