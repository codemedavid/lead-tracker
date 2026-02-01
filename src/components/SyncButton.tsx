import { useState } from 'react';
import { syncService } from '../lib/syncService';
import { RefreshCw } from 'lucide-react';
import { useSyncStatus } from '../hooks/useSyncStatus';

interface SyncButtonProps {
  showLabel?: boolean;
}

export function SyncButton({ showLabel = false }: SyncButtonProps) {
  const [isSyncing, setIsSyncing] = useState(false);
  const syncStatus = useSyncStatus();

  const handleSync = async () => {
    if (!syncStatus.isOnline) return;
    setIsSyncing(true);
    await syncService.sync();
    setIsSyncing(false);
  };

  return (
    <button
      onClick={handleSync}
      disabled={isSyncing || !syncStatus.isOnline}
      className={`flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${showLabel ? 'text-sm font-medium' : ''}`}
      title="Sync Now"
    >
      {isSyncing ? (
        <RefreshCw className="animate-spin" size={16} />
      ) : (
        <RefreshCw size={16} />
      )}
      {showLabel && <span>Sync Now</span>}
    </button>
  );
}