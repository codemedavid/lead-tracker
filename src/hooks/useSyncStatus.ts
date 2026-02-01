import { useEffect, useState } from 'react';
import { syncService } from '../lib/syncService';

export function useSyncStatus() {
  const [syncInfo, setSyncInfo] = useState(() => syncService.getStatus());

  useEffect(() => {
    const updateStatus = () => setSyncInfo(syncService.getStatus());
    const unsubscribe = syncService.subscribe(updateStatus);
    updateStatus();
    return unsubscribe;
  }, []);

  return syncInfo;
}