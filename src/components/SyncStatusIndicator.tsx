import { useState, useMemo } from 'react';
import { syncService } from '../lib/syncService';
import { RefreshCw, Wifi, WifiOff, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useSyncStatus } from '../hooks/useSyncStatus';

export function SyncStatusIndicator() {
  const [showPanel, setShowPanel] = useState(false);
  const syncStatus = useSyncStatus();

  const getIcon = () => {
    switch (syncStatus.status) {
      case 'syncing':
        return <RefreshCw className="animate-spin" size={16} />;
      case 'synced':
        return <CheckCircle2 size={16} />;
      case 'offline':
        return <WifiOff size={16} />;
      case 'error':
        return <AlertTriangle size={16} />;
      default:
        return <Wifi size={16} />;
    }
  };

  const getColorClass = () => {
    switch (syncStatus.status) {
      case 'syncing':
        return 'text-blue-600';
      case 'synced':
        return 'text-emerald-600';
      case 'offline':
        return 'text-slate-500';
      case 'error':
        return 'text-red-600';
      default:
        return 'text-slate-600';
    }
  };

  const getBadgeColorClass = () => {
    if (syncStatus.pendingItems === 0) return 'hidden';
    return 'bg-red-500';
  };

  const getStatusText = () => {
    switch (syncStatus.status) {
      case 'syncing':
        return 'Syncing...';
      case 'synced':
        return 'Synced';
      case 'offline':
        return 'Offline';
      case 'error':
        return 'Error';
      default:
        return 'Idle';
    }
  };

  return (
    <>
      <div className="relative">
        <button
          onClick={() => setShowPanel(!showPanel)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 transition-colors"
          title={getStatusText()}
        >
          <div className={getColorClass()}>
            {getIcon()}
          </div>
          <span className="text-xs font-medium text-slate-600">{getStatusText()}</span>
          {syncStatus.pendingItems > 0 && (
            <span className={`absolute -top-1 -right-1 w-5 h-5 ${getBadgeColorClass()} rounded-full flex items-center justify-center`}>
              <span className="text-xs text-white font-bold">
                {syncStatus.pendingItems > 9 ? '9+' : syncStatus.pendingItems}
              </span>
            </span>
          )}
        </button>

        {showPanel && <SyncStatusPanel onClose={() => setShowPanel(false)} />}
      </div>
    </>
  );
}

interface SyncStatusPanelProps {
  onClose: () => void;
}

function SyncStatusPanel({ onClose }: SyncStatusPanelProps) {
  const syncStatus = useSyncStatus();
  const [isManualSyncing, setIsManualSyncing] = useState(false);

  const handleSyncNow = async () => {
    setIsManualSyncing(true);
    await syncService.sync();
    setIsManualSyncing(false);
  };

  const formatLastSyncTime = useMemo(() => {
    return (timestamp: number) => {
      const now = Date.now();
      const diff = now - timestamp;
      const minutes = Math.floor(diff / 60000);
      const hours = Math.floor(diff / 3600000);
      const days = Math.floor(diff / 86400000);

      if (minutes < 1) return 'Just now';
      if (minutes < 60) return `${minutes}m ago`;
      if (hours < 24) return `${hours}h ago`;
      if (days < 7) return `${days}d ago`;
      return new Date(timestamp).toLocaleDateString();
    };
  }, []);

  return (
    <div className="absolute right-0 top-12 w-80 bg-white rounded-lg shadow-xl border border-slate-200 z-50">
      <div className="p-4 border-b border-slate-200">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-slate-800">Sync Status</h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition-colors"
          >
            ×
          </button>
        </div>

        {syncStatus.progress && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">{syncStatus.progress.currentTable}</span>
              <span className="text-slate-800 font-medium">{syncStatus.progress.percentage}%</span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all"
                style={{ width: `${syncStatus.progress.percentage}%` }}
              />
            </div>
          </div>
        )}

        {!syncStatus.progress && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Status</span>
              <span className="text-slate-800 font-medium capitalize">{syncStatus.status}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Pending Changes</span>
              <span className="text-slate-800 font-medium">
                {syncStatus.pendingItems} {syncStatus.pendingItems === 1 ? 'item' : 'items'}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Last Sync</span>
              <span className="text-slate-800 font-medium">
                {formatLastSyncTime(syncStatus.lastSyncTime)}
              </span>
            </div>
          </div>
        )}
      </div>

      {syncStatus.errors.length > 0 && (
        <div className="p-4 border-b border-slate-200 bg-red-50">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle size={16} className="text-red-600" />
            <span className="font-medium text-red-700 text-sm">Sync Errors</span>
          </div>
          <div className="space-y-1 max-h-32 overflow-y-auto">
            {syncStatus.errors.slice(0, 3).map((error, index) => (
              <div key={index} className="text-xs text-red-600">
                {error.table}: {error.message}
              </div>
            ))}
            {syncStatus.errors.length > 3 && (
              <div className="text-xs text-slate-600">
                + {syncStatus.errors.length - 3} more errors
              </div>
            )}
          </div>
        </div>
      )}

      <div className="p-3 flex gap-2">
        <button
          onClick={handleSyncNow}
          disabled={isManualSyncing || !syncStatus.isOnline}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
        >
          {isManualSyncing ? (
            <>
              <RefreshCw className="animate-spin" size={16} />
              Syncing...
            </>
          ) : (
            <>
              <RefreshCw size={16} />
              Sync Now
            </>
          )}
        </button>
        {syncStatus.errors.length > 0 && (
          <button
            onClick={async () => {
              await syncService.retryFailedSyncs();
            }}
            disabled={isManualSyncing}
            className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors disabled:opacity-50 text-sm font-medium"
          >
            Retry
          </button>
        )}
      </div>
    </div>
  );
}