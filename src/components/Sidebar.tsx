import { useState } from 'react';
import {
  LayoutDashboard,
  Kanban,
  Users,
  Settings,
  Plus,
  Menu,
  X,
  LogOut,
} from 'lucide-react';
import useAuthStore from '../stores/authStore';

type ViewType = 'dashboard' | 'kanban' | 'leads' | 'settings';

interface SidebarProps {
  onAddLead: () => void;
  currentView?: ViewType;
  onViewChange?: (view: ViewType) => void;
}

const menuItems: { id: ViewType; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'kanban', label: 'Pipeline', icon: Kanban },
  { id: 'leads', label: 'All Leads', icon: Users },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ onAddLead, currentView = 'dashboard', onViewChange }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const user = useAuthStore((state) => state.user);
  const signOut = useAuthStore((state) => state.signOut);

  const handleLogout = () => {
    if (confirm('Are you sure you want to sign out?')) {
      signOut();
    }
  };

  return (
    <>
      {/* Mobile Overlay */}
      {!isCollapsed && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsCollapsed(true)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 bg-white dark:bg-gray-800 border-r border-slate-200 dark:border-gray-700 flex flex-col transition-all duration-300 ${
          isCollapsed ? '-translate-x-full lg:translate-x-0 lg:w-20' : 'w-64'
        }`}
      >
        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {/* Add Lead Button */}
          <div className="mb-6">
            <button
              onClick={onAddLead}
              className={`w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-medium py-3 px-4 rounded-xl transition-all shadow-md hover:shadow-lg ${
                isCollapsed ? 'px-2' : ''
              }`}
            >
              <Plus size={20} />
              {!isCollapsed && <span>Add Lead</span>}
            </button>
          </div>

          {/* Menu Items */}
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => onViewChange?.(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-slate-600 dark:text-gray-400 hover:bg-slate-100 dark:hover:bg-gray-700 hover:text-slate-900 dark:hover:text-white'
                } ${isCollapsed ? 'justify-center' : ''}`}
              >
                <Icon size={20} />
                {!isCollapsed && <span className="font-medium">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        {!isCollapsed && (
          <div className="p-4 border-t border-slate-200 dark:border-gray-700 space-y-3">
            {/* User Info */}
            <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-slate-50 dark:bg-gray-700/50">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm font-medium">
                {user?.email?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-slate-800 dark:text-white truncate">
                  {user?.email?.split('@')[0] || 'User'}
                </div>
                <div className="text-xs text-slate-500 dark:text-gray-400 truncate">
                  {user?.email || ''}
                </div>
              </div>
            </div>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-slate-600 dark:text-gray-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-gray-700 dark:hover:text-red-400 transition-colors"
            >
              <LogOut size={20} />
              <span className="font-medium">Sign Out</span>
            </button>
          </div>
        )}

        {/* Collapse Toggle */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-20 w-6 h-6 bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 dark:text-gray-500 dark:hover:text-gray-300 shadow-sm hidden lg:flex"
        >
          {isCollapsed ? <Menu size={12} /> : <X size={12} />}
        </button>
      </aside>

      {/* Mobile Toggle Button */}
      {isCollapsed && (
        <button
          onClick={() => setIsCollapsed(false)}
          className="fixed top-4 left-4 z-30 lg:hidden p-2 bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 text-slate-600 dark:text-gray-300 rounded-lg shadow-md"
        >
          <Menu size={20} />
        </button>
      )}
    </>
  );
}
