import { useState, useEffect, useMemo } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { LoginModal } from './components/LoginModal';
import { SignupModal } from './components/SignupModal';
import { OfflineBanner } from './components/OfflineBanner';

import { KanbanBoard } from './components/KanbanBoard';
import { DashboardV2 } from './components/DashboardV2';
import { ProcessTimeline } from './components/ProcessTimeline';
import { AddLeadModal } from './components/AddLeadModal';
import { AdvancedFilters, type FilterState } from './components/AdvancedFilters';
import { DataImportExport } from './components/DataImportExport';
import { KeyboardShortcutsHelp } from './components/KeyboardShortcutsHelp';
import { useKeyboardShortcuts, getAppShortcuts } from './hooks/useKeyboardShortcuts';
import { useUIStore, useLeadStore } from './stores/leadStore';
import { setupNetworkListeners } from './lib/db';
import useAuthStore from './stores/authStore';
import { syncService } from './lib/syncService';

type ViewType = 'dashboard' | 'kanban' | 'leads' | 'settings';

function App() {
  const [isAddLeadModalOpen, setIsAddLeadModalOpen] = useState(false);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [isImportExportOpen, setIsImportExportOpen] = useState(false);
  const [isShortcutsHelpOpen, setIsShortcutsHelpOpen] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSignupModal, setShowSignupModal] = useState(false);
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    sources: [],
    statuses: [],
    tags: [],
    assignee: null,
    minValue: null,
    maxValue: null,
    dateFrom: null,
    dateTo: null,
  });
  
  const { setSearchQuery, darkMode, toggleDarkMode } = useUIStore();
  const { leads, fetchLeads } = useLeadStore();
  
  const { initialize, isAuthenticated, isLoading: authLoading, user } = useAuthStore();

  // Initialize authentication
  useEffect(() => {
    const initAuth = async () => {
      try {
        await initialize();
      } catch (error) {
        console.error('Failed to initialize auth:', error);
      }
    };
    initAuth();
  }, [initialize]);

  // Start background sync when authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      syncService.startBackgroundSync(5);
    } else {
      syncService.stopBackgroundSync();
    }
  }, [isAuthenticated, user]);

  // Setup network listeners
  useEffect(() => {
    const cleanup = setupNetworkListeners(
      () => console.log('App is online'),
      () => console.log('App is offline')
    );
    return cleanup;
  }, []);

  // Show login modal if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      setTimeout(() => setShowLoginModal(true), 0);
    }
  }, [authLoading, isAuthenticated]);

  // Keyboard shortcuts
  const shortcuts = useMemo(() => getAppShortcuts({
    onNewLead: () => setIsAddLeadModalOpen(true),
    onSearch: () => (document.querySelector('input[type="text"]') as HTMLInputElement | null)?.focus(),
    onToggleSidebar: () => setSidebarOpen(!sidebarOpen),
    onToggleDarkMode: () => toggleDarkMode(),
    onExport: () => setIsImportExportOpen(true),
  }), [sidebarOpen, toggleDarkMode]);

  useKeyboardShortcuts([
    ...shortcuts,
    {
      key: '?',
      action: () => setIsShortcutsHelpOpen(true),
      description: 'Show keyboard shortcuts',
    },
    {
      key: 'f',
      ctrl: true,
      action: () => setIsFiltersOpen(true),
      description: 'Open filters',
    },
  ]);

  // Filter leads
  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        const matchesSearch = 
          lead.name.toLowerCase().includes(searchLower) ||
          lead.phone.toLowerCase().includes(searchLower) ||
          lead.email?.toLowerCase().includes(searchLower) ||
          lead.messenger_id?.toLowerCase().includes(searchLower) ||
          lead.notes?.toLowerCase().includes(searchLower);
        if (!matchesSearch) return false;
      }
      if (filters.sources.length > 0 && !filters.sources.includes(lead.source)) return false;
      if (filters.statuses.length > 0 && !filters.statuses.includes(lead.status)) return false;
      if (filters.tags.length > 0 && !filters.tags.some(tag => lead.tags.includes(tag))) return false;
      if (filters.minValue !== null && lead.project_value < filters.minValue) return false;
      if (filters.maxValue !== null && lead.project_value > filters.maxValue) return false;
      if (filters.dateFrom && new Date(lead.created_at) < new Date(filters.dateFrom)) return false;
      if (filters.dateTo) {
        const toDate = new Date(filters.dateTo);
        toDate.setHours(23, 59, 59);
        if (new Date(lead.created_at) > toDate) return false;
      }
      return true;
    });
  }, [leads, filters]);

  const getPageTitle = () => {
    switch (currentView) {
      case 'dashboard': return 'Dashboard';
      case 'kanban': return 'Pipeline Board';
      case 'leads': return 'All Leads';
      case 'settings': return 'Settings';
      default: return 'Dashboard';
    }
  };

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <div className="flex h-full">
            <div className="flex-1 overflow-y-auto">
              <DashboardV2 
                onAddLead={() => setIsAddLeadModalOpen(true)}
                onViewLead={(id) => console.log('View lead:', id)}
              />
            </div>
            <div className="w-80 border-l border-slate-200 bg-white p-4 overflow-y-auto hidden xl:block">
              <ProcessTimeline currentStep="workshop" />
            </div>
          </div>
        );
      case 'kanban':
        return <KanbanBoard leads={filteredLeads} />;
      case 'leads':
        return (
          <div className="p-6">
            <h2 className="text-2xl font-bold text-slate-800">All Leads</h2>
            <p className="text-slate-500 mt-2">Showing {filteredLeads.length} of {leads.length} leads</p>
          </div>
        );
      case 'settings':
        return (
          <div className="p-6">
            <h2 className="text-2xl font-bold text-slate-800">Settings</h2>
            <p className="text-slate-500 mt-2">Settings page coming soon...</p>
          </div>
        );
      default:
        return <KanbanBoard leads={filteredLeads} />;
    }
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mx-auto mb-4"></div>
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex h-screen ${darkMode ? 'dark' : ''}`}>
      <OfflineBanner />
      <div className="flex flex-1 overflow-hidden bg-slate-50 dark:bg-gray-900 pt-10">
        <Sidebar 
          onAddLead={() => setIsAddLeadModalOpen(true)} 
          currentView={currentView}
          onViewChange={setCurrentView}
        />
        
        <div className="flex-1 flex flex-col bg-slate-50 dark:bg-gray-900 overflow-hidden">
          <Header 
            pageTitle={getPageTitle()}
            onSearchChange={setSearchQuery}
            searchQuery={filters.search}
            leads={leads}
            onToggleFilters={() => setIsFiltersOpen(true)}
            onToggleDarkMode={toggleDarkMode}
            isDarkMode={darkMode}
            onOpenImportExport={() => setIsImportExportOpen(true)}
          />
          
          {/* Active Filters Bar */}
          {(filters.sources.length > 0 || filters.statuses.length > 0 || filters.tags.length > 0) && (
            <div className="px-4 py-2 bg-blue-50 border-b border-blue-100 flex items-center gap-2 overflow-x-auto">
              <span className="text-sm text-blue-700 font-medium whitespace-nowrap">Active filters:</span>
              {filters.sources.map(s => (
                <span key={s} className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full capitalize">{s}</span>
              ))}
              {filters.statuses.map(s => (
                <span key={s} className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs rounded-full capitalize">{s.replace('_', ' ')}</span>
              ))}
              {filters.tags.map(t => (
                <span key={t} className="px-2 py-0.5 bg-slate-100 text-slate-700 text-xs rounded-full capitalize">{t}</span>
              ))}
              <button
                onClick={() => setFilters({ search: filters.search, sources: [], statuses: [], tags: [], assignee: null, minValue: null, maxValue: null, dateFrom: null, dateTo: null })}
                className="ml-auto text-xs text-blue-600 hover:text-blue-700 whitespace-nowrap"
              >
                Clear all
              </button>
            </div>
          )}

          <main className="flex-1 overflow-auto">
            {renderContent()}
          </main>
        </div>
      </div>

      <AddLeadModal isOpen={isAddLeadModalOpen} onClose={() => setIsAddLeadModalOpen(false)} />
      <AdvancedFilters isOpen={isFiltersOpen} onClose={() => setIsFiltersOpen(false)} filters={filters} onFiltersChange={setFilters} />
      <DataImportExport leads={leads} isOpen={isImportExportOpen} onClose={() => setIsImportExportOpen(false)} onImportComplete={fetchLeads} />
      <KeyboardShortcutsHelp isOpen={isShortcutsHelpOpen} onClose={() => setIsShortcutsHelpOpen(false)} shortcuts={shortcuts} />
      
      {/* Authentication Modals */}
      <LoginModal 
        isOpen={showLoginModal} 
        onClose={() => setShowLoginModal(false)}
        onShowSignup={() => {
          setShowLoginModal(false);
          setShowSignupModal(true);
        }}
      />
      <SignupModal 
        isOpen={showSignupModal} 
        onClose={() => {
          setShowSignupModal(false);
          setShowLoginModal(true);
        }}
      />
    </div>
  );
}

export default App;
