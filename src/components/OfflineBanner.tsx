import { useSyncStatus } from '../hooks/useSyncStatus';
import { WifiOff } from 'lucide-react';

export function OfflineBanner() {
  const syncStatus = useSyncStatus();

  if (syncStatus.isOnline) {
    return null;
  }

  return (
    <div className="fixed top-0 left-0 right-0 bg-slate-800 text-white py-2 px-4 flex items-center justify-center gap-2 z-40">
      <WifiOff size={16} />
      <span className="text-sm font-medium">
        You're offline. Changes will sync when connection is restored.
      </span>
    </div>
  );
}