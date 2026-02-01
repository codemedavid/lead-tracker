# Supabase Backend Integration with Offline Sync

## Overview
Integrate Supabase as backend database with automatic real-time sync from local IndexedDB (Dexie.js). Users authenticate with Supabase Auth, data is isolated per user using RLS policies. App works offline first, syncs automatically when online with detailed sync status UI.

## Requirements

### Sync Strategy
- **Conflict Resolution:** Last write wins (based on `updated_at` timestamp)
- **Sync Trigger:** Automatic real-time when network status changes
- **Authentication:** Required (Supabase Auth with JWT)
- **Feature Scope:** Complete backend sync (Leads, Projects, Payments, Activities, TeamMembers)
- **Sync UI:** Detailed indicators (pending count, sync percentage, success/error messages)

### Architecture
- Local: IndexedDB via Dexie.js (existing)
- Remote: Supabase PostgreSQL
- Auth: Supabase Auth (row-level security)
- Sync: Bidirectional with queue-based conflict resolution
- Real-time: Background sync on network changes

---

## Tasks

### Phase 1: Supabase Setup & Configuration

- [ ] Install `@supabase/supabase-js` package
- [ ] Create `.env.local` file with Supabase credentials
- [ ] Add NEXT_PUBLIC_SUPABASE_URL to environment
- [ ] Add NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY to environment
- [ ] Create Supabase client singleton in `src/lib/supabase.ts`
- [ ] Configure Supabase client with auth persistence
- [ ] Add environment variable loading (Vite support)
- [ ] Test Supabase connection

### Phase 2: Supabase Database Schema

- [ ] Create `leads` table in Supabase (matching local schema)
- [ ] Create `projects` table in Supabase
- [ ] Create `payments` table in Supabase
- [ ] Create `team_members` table in Supabase
- [ ] Create `activities` table in Supabase
- [ ] Add `user_id` column to all tables for RLS
- [ ] Add `is_deleted` (soft delete) to all tables
- [ ] Add `created_at`, `updated_at` timestamps to all tables
- [ ] Create indexes on: user_id, status, lead_id
- [ ] Add PostgreSQL trigger to auto-update `updated_at`
- [ ] Create foreign key constraints (projects.lead_id, payments.lead_id, etc.)
- [ ] Enable Row Level Security (RLS) on all tables

### Phase 3: Authentication System

- [ ] Create `authStore.ts` using Zustand for auth state
- [ ] Implement `signUp` function (email + password)
- [ ] Implement `signIn` function (email + password)
- [ ] Implement `signOut` function
- [ ] Implement `resetPassword` function
- [ ] Create Auth context or store methods
- [ ] Add session persistence check (local storage)
- [ ] Implement auth state change listeners
- [ ] Create LoginModal component (email, password, login button, signup link)
- [ ] Create SignupModal component (email, password, confirm password, signup button)
- [ ] Add forgot password flow
- [ ] Protect app routes - redirect to login if not authenticated
- [ ] Add loading state during authentication check

### Phase 4: Supabase RLS Policies

- [ ] Create RLS policy for inserts (users can insert their own records)
- [ ] Create RLS policy for selects (users can only see their own records)
- [ ] Create RLS policy for updates (users can only update their own records)
- [ ] Create RLS policy for deletes (users can only delete their own records)
- [ ] Test RLS policies ensure data isolation between users
- [ ] Add admin role policies (if needed)

### Phase 5: Sync Service Core

- [ ] Create `SyncService` class in `src/lib/syncService.ts`
- [ ] Implement network status monitoring (enhance existing)
- [ ] Implement `pushToSupabase()` - upload pending changes from sync queue
- [ ] Implement `pullFromSupabase()` - download latest data from Supabase
- [ ] Implement `sync()` - orchestrate pull then push then pull
- [ ] Add conflict resolution: last write wins (compare updated_at)
- [ ] Add batch operations (bulk insert/update) for efficiency
- [ ] Implement retry logic with exponential backoff
- [ ] Add sync status tracking (syncing, synced, error, offline)
- [ ] Add sync progress tracking (percentage complete)
- [ ] Implement queue prioritization (inserts > updates > deletes)
- [ ] Add sync cancellation support for logout

### Phase 6: Enhanced IndexedDB Integration

- [ ] Update `createLead()` to track sync status (synced_at, sync_status)
- [ ] Update `updateLead()` to add to sync queue
- [ ] Update `deleteLead()` to queue soft delete
- [ ] Implement similar sync tracking for projects (create/update/delete functions)
- [ ] Implement sync tracking for payments (create/update/delete functions)
- [ ] Implement sync tracking for activities
- [ ] Implement sync tracking for team_members
- [ ] Add `sync_status` field to local records ('synced', 'pending', 'error')
- [ ] Add `sync_error` field to store error messages
- [ ] Update sync queue schema to include retry delay timestamp

### Phase 7: Background Sync Logic

- [ ] Create sync manager that runs on window online event
- [ ] Add interval-based sync polling (every 5 minutes when online)
- [ ] Implement sync queue processor (background worker)
- [ ] Add auto-retry for failed sync items (with backoff)
- [ ] Log sync events to local activities table
- [ ] Handle sync interrupt on logout (clear user's queue)
- [ ] Implement sync initialization check on app startup

### Phase 8: Sync UI Components

- [ ] Create `SyncStatusIndicator` component (top right corner)
  - Show current status: syncing (spinner), synced (check), offline (wifi off), error (warning)
  - Show pending sync count badge
  - Click to show detailed sync status
- [ ] Create `SyncStatusPanel` component (modal/dropdown)
  - Display sync progress bar or percentage
  - List pending items (count per table: leads: 3, projects: 1)
  - Show last sync timestamp
  - Show recent sync errors with messages
  - Add "Sync Now" button for manual trigger
  - Add "Clear Queue" button for failed items
- [ ] Create `SyncButton` component (header/sidebar integration)
  - Manual sync trigger button
  - Disabled when syncing or offline
- [ ] Add offline banner indicator (top of app)
  - "You're offline. Changes will sync when connection is restored."
  - Auto-hide when back online

### Phase 9: App Integration

- [ ] Update `App.tsx` to initialize auth state
- [ ] Add LoginModal to app (render if not authenticated)
- [ ] Add SyncStatusIndicator to Header component
- [ ] Add SyncStatusPanel to App.tsx as conditional modal
- [ ] Register network listeners on app mount
- [ ] Start background sync manager on successful auth
- [ ] Stop sync manager and clear queue on logout
- [ ] Add user profile display in sidebar (email, name, avatar)
- [ ] Add logout button in sidebar

### Phase 10: Error Handling & Recovery

- [ ] Implement sync error logging (store in activities)
- [ ] Add error notification toasts for sync failures
- [ ] Implement "Retry failed sync" action
- [ ] Add "Reset local data" action (emergency recovery)
- [ ] Handle auth token refresh failures
- [ ] Handle network timeout errors
- [ ] Handle Supabase rate limit errors (429)
- [ ] Add user guidance for common sync issues

### Phase 11: Data Initialization

- [ ] Implement "push existing data" capability
  - When user first syncs, push all local data to Supabase
  - Respect user_id assignment
- [ ] Implement handle first-time sync (empty Supabase vs full local DB)
- [ ] Add conflict resolution for initial sync
- [ ] Add data migration script to populate sync queue if needed

### Phase 12: Cleanup & Optimization

- [ ] Clean up expired sync queue items (older than 30 days, synced)
- [ ] Implement sync queue pagination for large datasets
- [ ] Optimize batch operations (max 100 records per batch)
- [ ] Add sync performance metrics (average sync time)
- [ ] Add local data size tracking (IndexedDB usage)

### Phase 13: Testing

- [ ] Test auth flow (signup, login, logout)
- [ ] Test offline mode (updates while offline)
- [ ] Test sync on reconnect
- [ ] Test conflict resolution (edit same record offline/online)
- [ ] Test RLS policies (ensure user isolation)
- [ ] Test retry logic (disconnect during sync)
- [ ] Test sync error recovery
- [ ] Test concurrent sync operations
- [ ] Test with large datasets (100+ records)
- [ ] Test auth token refresh
- [ ] Test logout clears sync queue correctly

### Phase 14: Documentation

- [ ] Document API usage in code comments
- [ ] Add environment variables reference in README
- [ ] Document sync architecture in README
- [ ] Add troubleshooting guide for sync issues
- [ ] Update existing README with Supabase integration notes

---

## Supabase Schema Reference

### Leads Table
```sql
CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  messenger_id TEXT,
  source TEXT NOT NULL CHECK (source IN ('messenger', 'whatsapp', 'referral', 'website', 'other')),
  tags TEXT[] DEFAULT '{}',
  notes TEXT,
  status TEXT NOT NULL CHECK (status IN ('new', 'contacted', 'qualified', 'proposal', 'negotiation', 'closed_won', 'closed_lost', 'on_hold')),
  assignee_id UUID REFERENCES team_members(id),
  project_value NUMERIC DEFAULT 0,
  currency TEXT DEFAULT 'PHP',
  score TEXT CHECK (score IN ('high', 'medium', 'low')),
  is_deleted BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  synced_at TIMESTAMPTZ
);
```

### Projects Table
```sql
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  status TEXT CHECK (status IN ('planning', 'in_progress', 'review', 'complete', 'cancelled')),
  priority TEXT CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  start_date DATE,
  deadline DATE,
  progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  milestones JSONB DEFAULT '[]',
  is_deleted BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Payments Table
```sql
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  amount NUMERIC NOT NULL,
  currency TEXT NOT NULL,
  status TEXT CHECK (status IN ('pending', 'partial', 'paid', 'overdue', 'refunded')),
  schedule TEXT CHECK (schedule IN ('lump_sum', 'milestone', 'recurring')),
  due_date DATE,
  paid_date DATE,
  method TEXT,
  notes TEXT,
  receipt_url TEXT,
  is_deleted BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Team Members Table
```sql
CREATE TABLE team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  name TEXT NOT NULL,
  email TEXT,
  avatar TEXT,
  role TEXT CHECK (role IN ('admin', 'manager', 'sales')),
  is_active BOOLEAN DEFAULT TRUE,
  is_deleted BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Activities Table
```sql
CREATE TABLE activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
  type TEXT CHECK (type IN ('created', 'updated', 'status_changed', 'assigned', 'note_added', 'call', 'payment', 'sync')),
  description TEXT NOT NULL,
  metadata JSONB,
  created_by TEXT,
  is_deleted BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### RLS Policies (Template)
```sql
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own leads"
  ON leads FOR SELECT
  USING (auth.uid() = user_id AND is_deleted = FALSE);

CREATE POLICY "Users can insert own leads"
  ON leads FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own leads"
  ON leads FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own leads"
  ON leads FOR DELETE
  USING (auth.uid() = user_id);
```

---

## Files to Create/Modify

### New Files
- `src/lib/supabase.ts` - Supabase client
- `src/lib/syncService.ts` - Sync orchestration
- `src/stores/authStore.ts` - Auth state management
- `src/components/LoginModal.tsx` - Login form
- `src/components/SignupModal.tsx` - Signup form
- `src/components/SyncStatusIndicator.tsx` - Sync status pill
- `src/components/SyncStatusPanel.tsx` - Detailed sync panel
- `src/components/SyncButton.tsx` - Manual sync trigger
- `src/components/OfflineBanner.tsx` - Offline notification
- `.env.local` - Environment variables

### Modified Files
- `src/lib/db.ts` - Add sync tracking to CRUD
- `src/App.tsx` - Auth integration, sync manager init
- `src/components/Header.tsx` - Add SyncStatusIndicator
- `src/components/Sidebar.tsx` - Add user profile, logout
- `package.json` - Add @supabase/supabase-js
- `README.md` - Update documentation

---

## Success Criteria

✅ Users can sign up/login with email/password
✅ Data is isolated per user (RLS)
✅ Offline mode works - all CRUD operations functional
✅ Automatic sync when network becomes available
✅ No data loss during sync (with retry on failures)
✅ Conflict resolution works (last write wins)
✅ Detailed sync UI shows pending items, errors, progress
✅ Sync queue processes efficiently (batched operations)
✅ Logout clears user's sync queue
✅ First-time sync pushes all existing data to Supabase
✅ App recovers from sync errors gracefully
