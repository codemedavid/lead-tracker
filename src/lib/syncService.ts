import { supabase } from './supabase';
import { db } from './db';

export type SyncTable = 'leads' | 'projects' | 'payments' | 'activities' | 'teamMembers';

interface SyncQueueItem {
  id: string;
  table: string;
  record_id: string;
  operation: 'insert' | 'update' | 'delete';
  data: unknown;
  created_at: Date;
  retry_count: number;
  error?: string;
}

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error' | 'offline';

export interface SyncProgress {
  total: number;
  completed: number;
  percentage: number;
  currentTable: SyncTable;
  currentOperation: 'pull' | 'push';
}

export interface SyncError {
  table: SyncTable;
  operation: 'insert' | 'update' | 'delete';
  recordId: string;
  message: string;
  timestamp: Date;
}

class SyncService {
  private isSyncing = false;
  private syncStatus: SyncStatus = 'idle';
  private syncProgress: SyncProgress | null = null;
  private syncErrors: SyncError[] = [];
  private syncInterval: number | null = null;
  private listeners: Set<(status: SyncStatus, progress: SyncProgress | null, errors: SyncError[]) => void> = new Set();
  private syncStats = {
    lastSyncTime: Date.now(),
    pendingItems: 0,
    totalSyncs: 0,
  };

  constructor() {
    this.initNetworkListeners();
  }

  private initNetworkListeners() {
    window.addEventListener('online', () => {
      this.syncStatus = 'synced';
      this.notifyListeners();
      this.sync();
    });

    window.addEventListener('offline', () => {
      this.syncStatus = 'offline';
      this.notifyListeners();
    });

    if (navigator.onLine) {
      this.syncStatus = 'synced';
    } else {
      this.syncStatus = 'offline';
    }
  }

  subscribe(listener: (status: SyncStatus, progress: SyncProgress | null, errors: SyncError[]) => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach(listener => {
      listener(this.syncStatus, this.syncProgress, this.syncErrors);
    });
  }

  getStatus() {
    return {
      status: this.syncStatus,
      progress: this.syncProgress,
      errors: this.syncErrors,
      pendingItems: this.syncStats.pendingItems,
      lastSyncTime: this.syncStats.lastSyncTime,
      isOnline: navigator.onLine,
    };
  }

  async getPendingItemsCount(): Promise<number> {
    const pendingItems = await db.syncQueue.toArray();
    this.syncStats.pendingItems = pendingItems.length;
    return pendingItems.length;
  }

  async startBackgroundSync(intervalMinutes = 5) {
    this.stopBackgroundSync();
    this.syncInterval = window.setInterval(() => {
      if (navigator.onLine && !this.isSyncing) {
        this.sync();
      }
    }, intervalMinutes * 60 * 1000);
  }

  stopBackgroundSync() {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
  }

  async sync(): Promise<void> {
    if (this.isSyncing) {
      console.log('Sync already in progress');
      return;
    }

    if (!navigator.onLine) {
      this.syncStatus = 'offline';
      this.notifyListeners();
      return;
    }

    this.isSyncing = true;
    this.syncStatus = 'syncing';
    this.syncErrors = [];
    this.notifyListeners();

    try {
      await this.pullFromSupabase();
      await this.pushToSupabase();
      await this.pullFromSupabase();

      this.syncStatus = 'synced';
      this.syncStats.lastSyncTime = Date.now();
      this.syncStats.totalSyncs++;
    } catch (error) {
      console.error('Sync error:', error);
      this.syncStatus = 'error';
      this.syncErrors.push({
        table: 'leads',
        operation: 'insert',
        recordId: 'global',
        message: error instanceof Error ? error.message : 'Unknown sync error',
        timestamp: new Date(),
      });
    } finally {
      this.isSyncing = false;
      this.syncProgress = null;
      await this.getPendingItemsCount();
      this.notifyListeners();
    }
  }

  private async pullFromSupabase(): Promise<void> {
    const tables: SyncTable[] = ['leads', 'projects', 'payments', 'activities', 'teamMembers'];
    const total = tables.length;

    for (let i = 0; i < tables.length; i++) {
      const table = tables[i];
      this.syncProgress = {
        total,
        completed: i,
        percentage: Math.round((i / total) * 100),
        currentTable: table,
        currentOperation: 'pull',
      };
      this.notifyListeners();

      await this.pullTable(table);
    }

    this.syncProgress = {
      total,
      completed: total,
      percentage: 100,
      currentTable: 'leads',
      currentOperation: 'pull',
    };
    this.notifyListeners();
  }

  private async pullTable(table: SyncTable): Promise<void> {
    const tableName = this.getSupabaseTableName(table);
    const { data, error } = await supabase
      .from(tableName)
      .select('*')
      .order('updated_at', { ascending: false });

    if (error) {
      console.error(`Error pulling ${table}:`, error);
      throw error;
    }

    if (!data || data.length === 0) {
      console.log(`No data to pull from ${tableName}`);
      return;
    }

    console.log(`Pulling ${data.length} records from ${tableName}`);

    for (const record of data) {
      const localRecord = await db[table].get(record.id);

      if (!localRecord) {
        console.log(`Adding new record to ${table}:`, record.id);
        await db[table].add(record);
      } else {
        const updatedRecord = localRecord as { updated_at: string | number | Date };
        if (new Date(record.updated_at as string | number | Date) > new Date(updatedRecord.updated_at)) {
          console.log(`Updating record in ${table}:`, record.id);
          await db[table].update(record.id, record);
        }
      }
    }
    console.log(`Successfully pulled ${data.length} records from ${tableName}`);
  }

  private async pushToSupabase(): Promise<void> {
    const tablesToProcess: SyncTable[] = ['leads', 'projects', 'payments', 'activities', 'teamMembers'];
    const total = tablesToProcess.length;

    for (let i = 0; i < tablesToProcess.length; i++) {
      const table = tablesToProcess[i];
      this.syncProgress = {
        total,
        completed: i,
        percentage: Math.round((i / total) * 100),
        currentTable: table,
        currentOperation: 'push',
      };
      this.notifyListeners();

      await this.pushTable(table);
    }

    this.syncProgress = {
      total,
      completed: total,
      percentage: 100,
      currentTable: 'leads',
      currentOperation: 'push',
    };
    this.notifyListeners();
  }

  private async pushTable(table: SyncTable): Promise<void> {
    const tableName = this.getSupabaseTableName(table);
    const syncQueueItems = await db.syncQueue
      .where('table')
      .equals(tableName)
      .sortBy('created_at');

    const BATCH_SIZE = 100;
    
    for (let i = 0; i < syncQueueItems.length; i += BATCH_SIZE) {
      const batch = syncQueueItems.slice(i, i + BATCH_SIZE);
      
    for (const queueItem of batch) {
      try {
        await this.processSyncItem(tableName, queueItem);
        await db.syncQueue.delete(queueItem.id);
      } catch (error) {
        let errorMessage = 'Unknown sync error';

        if (error instanceof Error) {
          errorMessage = error.message;
        } else if (typeof error === 'object' && error !== null) {
          errorMessage = JSON.stringify(error);
        } else if (typeof error === 'string') {
          errorMessage = error;
        }

        console.error(`Error processing sync item ${queueItem.id}:`, error);
        queueItem.retry_count = (queueItem.retry_count || 0) + 1;

        if (queueItem.retry_count < 3) {
          const updatedQueueItem = { ...queueItem, error: errorMessage };
          await db.syncQueue.put(updatedQueueItem);
        } else {
          await db.syncQueue.delete(queueItem.id);
          this.syncErrors.push({
            table,
            operation: queueItem.operation,
            recordId: queueItem.record_id,
            message: errorMessage,
            timestamp: new Date(),
          });
        }
      }
    }
    }
  }

  private async processSyncItem(tableName: string, queueItem: SyncQueueItem): Promise<void> {
    const { data: remoteRecord, error: getError } = await supabase
      .from(tableName)
      .select('*')
      .eq('id', queueItem.record_id)
      .maybeSingle();

    const localData = queueItem.data as Record<string, unknown>;

    if (queueItem.operation === 'insert') {
      if (!remoteRecord || getError) {
        console.log(`Inserting record to ${tableName}:`, queueItem.record_id);
        const { error: insertError } = await supabase
          .from(tableName)
          .insert(localData);
        if (insertError) throw insertError;
        console.log(`Successfully inserted ${tableName} record:`, queueItem.record_id);
      } else {
        console.log(`Record already exists in ${tableName}:`, queueItem.record_id);
      }
    } else if (queueItem.operation === 'update') {
      if (remoteRecord) {
        const remoteUpdated = new Date(remoteRecord.updated_at);
        const localUpdated = new Date(localData.updated_at as string | number | Date);

        if (localUpdated > remoteUpdated) {
          console.log(`Updating record in ${tableName}:`, queueItem.record_id);
          const { error: updateError } = await supabase
            .from(tableName)
            .update(localData)
            .eq('id', queueItem.record_id);
          if (updateError) throw updateError;
          console.log(`Successfully updated ${tableName} record:`, queueItem.record_id);
        }
      } else {
        console.log(`Remote record not found for update in ${tableName}, treating as insert:`, queueItem.record_id);
        const { error: insertError } = await supabase
          .from(tableName)
          .insert(localData);
        if (insertError) throw insertError;
        console.log(`Successfully inserted (was update) ${tableName} record:`, queueItem.record_id);
      }
    } else if (queueItem.operation === 'delete') {
      if (localData.is_deleted) {
        const { error: softDeleteError } = await supabase
          .from(tableName)
          .update({ is_deleted: true })
          .eq('id', queueItem.record_id);
        if (softDeleteError) throw softDeleteError;
      }
    }
  }

  private getSupabaseTableName(table: SyncTable): string {
    const nameMap: Record<SyncTable, string> = {
      leads: 'leads',
      projects: 'projects',
      payments: 'payments',
      activities: 'activities',
      teamMembers: 'team_members',
    };
    return nameMap[table];
  }

  async retryFailedSyncs(): Promise<void> {
    const queueItems = await db.syncQueue.toArray();
    const failedItems = queueItems.filter(item => item.retry_count > 0);

    for (const item of failedItems) {
      item.retry_count = 0;
      item.error = undefined;
      await db.syncQueue.put(item);
    }

    await this.sync();
  }

  async clearQueue(): Promise<void> {
    await db.syncQueue.clear();
    this.syncStats.pendingItems = 0;
    this.syncErrors = [];
    this.notifyListeners();
  }

  async clearUserQueue(userId: string): Promise<void> {
    const userLeads = await db.leads.where('user_id').equals(userId).toArray();
    const leadIds = userLeads.map(l => l.id);
    
    const queueItems = await db.syncQueue.toArray();
    const userQueueItems = queueItems.filter(item => 
      leadIds.includes(item.record_id) && item.table !== 'teamMembers'
    );
    
    for (const item of userQueueItems) {
      await db.syncQueue.delete(item.id);
    }
    
    this.syncStats.pendingItems = (await this.getPendingItemsCount());
    this.notifyListeners();
  }
}

export const syncService = new SyncService();