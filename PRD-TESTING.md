# Unit Testing PRD

## Overview
Comprehensive unit testing for the lead tracker application covering all database operations, sync functionality, authentication, and business logic.

## Testing Stack
- **Framework:** Vitest (built into Vite)
- **Assertion:** @vitest/expect
- **Mocking:** vi.mock (Vitest mocking)
- **Coverage:** @vitest/coverage/v8

---

## Tasks

### Phase 1: Test Setup & Configuration

- [ ] Install Vitest dependencies
- [ ] Create `vitest.config.ts` configuration file
- [ ] Update `package.json` with test scripts
- [ ] Create `__tests__` directory structure
- [ ] Setup coverage reporting
- [ ] Configure test environment variables

### Phase 2: Database Operations Tests

#### Test File: `src/lib/db.test.ts`

**Create Lead Tests**
- [ ] Test `createLead()` creates a lead with auto-generated id
- [ ] Test `createLead()` adds leads to sync queue with 'insert' operation
- [ ] Test `createLead()` includes user_id from localStorage
- [ ] Test `createLead()` sets sync_status to 'pending'
- [ ] Test `createLead()` sets created_at and updated_at timestamps
- [ ] Test `createLead()` calculates lead score correctly

**Update Lead Tests**
- [ ] Test `updateLead()` updates lead record
- [ ] Test `updateLead()` updates sync_status to 'pending'
- [ ] Test `updateLead()` adds to sync queue with 'update' operation
- [ ] Test `updateLead()` updates updated_at timestamp

**Delete Lead Tests**
- [ ] Test `deleteLead()` soft deletes (sets is_deleted to true)
- [ ] Test `deleteLead()` adds to sync queue with 'delete' operation

**Get Leads Tests**
- [ ] Test `getLeads()` returns all non-deleted leads
- [ ] Test `getLeadsByStatus()` filters by status
- [ ] Test leads with is_deleted=true are excluded

**Project Operations Tests**
- [ ] Test `createProject()` includes user_id
- [ ] Test `createProject()` creates with sync_status='pending'
- [ ] Test `updateProject()` updates and queues sync
- [ ] Test `deleteProject()` soft deletes
- [ ] Test `getProjects()` returns non-deleted projects
- [ ] Test `getProjectsByLead()` filters by lead_id

**Payment Operations Tests**
- [ ] Test `createPayment()` includes user_id
- [ ] Test `createPayment()` creates with sync_status='pending'
- [ ] Test `updatePayment()` updates and queues sync
- [ ] Test `deletePayment()` soft deletes
- [ ] Test `getPayments()` returns non-deleted payments
- [ ] Test `getPaymentsByLead()` filters by lead_id
- [ ] Test `getPaymentsByProject()` filters by project_id

**Activity Operations Tests**
- [ ] Test `createActivity()` includes user_id
- [ ] Test `createActivity()` creates with sync_status='synced'
- [ ] Test `deleteActivity()` soft deletes
- [ ] Test `getActivities()` returns non-deleted activities
- [ ] Test `getActivities(leadId)` filters by lead_id

**TeamMember Operations Tests**
- [ ] Test `createTeamMember()` includes user_id
- [ ] Test `createTeamMember()` creates with sync_status='pending'
- [ ] Test `updateTeamMember()` updates and queues sync
- [ ] Test `deleteTeamMember()` soft deletes
- [ ] Test `getTeamMembers()` returns non-deleted members
- [ ] Test `getActiveTeamMembers()` filters by is_active=true

**SyncQueue Tests**
- [ ] Test `addToSyncQueue()` adds item to queue
- [ ] Test sync queue items have correct structure
- [ ] Test multiple items can be added to queue

**Network Helpers Tests**
- [ ] Test `isOnline()` returns navigator.onLine
- [ ] Test `setupNetworkListeners()` registers listeners
- [ ] Test cleanup function removes listeners

### Phase 3: Sync Service Tests

#### Test File: `src/lib/syncService.test.ts`

**Initialization Tests**
- [ ] Test syncService is singleton
- [ ] Test initial sync status is 'idle'
- [ ] Test initial sync status has isOnline from navigator

**Pull Tests**
- [ ] Test `pullFromSupabase()` pulls all tables
- [ ] Test `pullTable()` fetches records from Supabase
- [ ] Test `pullTable()` adds new records to local DB
- [ ] Test `pullTable()` updates existing records if remote is newer
- [ ] Test `pullTable()` skips if remote is not newer
- [ ] Test `pullTable()` handles empty results
- [ ] Test `pullTable()` logs progress

**Push Tests**
- [ ] Test `pushToSupabase()` processes all tables
- [ ] Test `pushTable()` processes sync queue items
- [ ] Test `pushTable()` batches operations (max 100)
- [ ] Test `processSyncItem()` inserts new records
- [ ] Test `processSyncItem()` handles existing records on insert
- [ ] Test `processSyncItem()` updates records if local is newer
- [ ] Test `processSyncItem()` treats update as insert if remote doesn't exist
- [ ] Test `processSyncItem()` soft deletes records
- [ ] Test `processSyncItem()` removes from queue on success
- [ ] Test `processSyncItem()` retries failed items (max 3)
- [ ] Test `processSyncItem()` adds error to syncErrors after max retries
- [ ] Test `push()` logs detailed error messages

**Conflict Resolution Tests**
- [ ] Test last write wins (compare updated_at timestamps)
- [ ] Test local update wins if newer than remote
- [ ] Test remote update wins if newer than local
- [ ] Test concurrent edits don't cause data loss

**Sync Orchestration Tests**
- [ ] Test `sync()` runs pull, then push, then pull
- [ ] Test `sync()` sets sync status to 'syncing' during sync
- [ ] Test `sync()` sets sync status to 'synced' on success
- [ ] Test `sync()` sets sync status to 'error' on failure
- [ ] Test `sync()` updates progress during sync
- [ ] Test `sync()` updates lastSyncTime on success
- [ ] Test `sync()` doesn't run if already syncing

**Network Listeners Tests**
- [ ] Test sync triggers when network goes online
- [ ] Test sync status changes to 'offline' when network goes offline
- [ ] Test sync status changes to 'synced' when network goes online

**Background Sync Tests**
- [ ] Test `startBackgroundSync()` starts interval polling
- [ ] Test background sync runs every N minutes
- [ ] Test `startBackgroundSync()` doesn't run if offline
- [ ] Test `startBackgroundSync()` stops if already syncing
- [ ] Test `stopBackgroundSync()` stops polling
- [ ] Test only one background sync runs at a time

**Error Handling Tests**
- [ ] Test sync errors are logged to syncErrors array
- [ ] Test failed items are retried with exponential backoff
- [ ] Test retry count increments on each failure
- [ ] Test error messages are captured correctly
- [ ] Test sync continues after one item fails

**Status Tracking Tests**
- [ ] Test `getStatus()` returns sync status
- [ ] Test `getStatus()` includes progress
- [ ] Test `getStatus()` includes errors
- [ ] Test `getStatus()` includes pending count
- [ ] Test `getStatus()` includes lastSyncTime
- [ ] Test `getStatus()` includes isOnline
- [ ] Test `getPendingItemsCount()` counts queue items correctly

**Listener Tests**
- [ ] Test `subscribe()` registers callback
- [ ] Test `subscribe()` returns unsubscribe function
- [ ] Test listeners are notified on status change
- [ ] Test listeners are notified on progress change
- [ ] Test listeners are notified on error
- [ ] Test unsubscribe removes listener
- [ ] Test multiple listeners can be registered

**Recovery Tests**
- [ ] Test `retryFailedSyncs()` clears error flags
- [ ] Test `retryFailedSyncs()` triggers sync
- [ ] Test `clearQueue()` removes all queue items
- [ ] Test `clearUserQueue()` removes only user's items

### Phase 4: Authentication Tests

#### Test File: `src/stores/authStore.test.ts`

**State Initialization Tests**
- [ ] Test initial user is null
- [ ] Test initial session is null
- [ ] Test initial isAuthenticated is false
- [ ] Test initial isLoading is true

**Initialize Tests**
- [ ] Test `initialize()` fetches session from Supabase
- [ ] Test `initialize()` sets user and session if authenticated
- [ ] Test `initialize()` sets isAuthenticated to true if authenticated
- [ ] Test `initialize()` sets isAuthenticated to false if not authenticated
- [ ] Test `initialize()` sets isLoading to false after completion
- [ ] Test `initialize()` registers auth state change listener
- [ ] Test `initialize()` handles errors gracefully

**SignUp Tests**
- [ ] Test `signUp()` calls Supabase auth.signUp
- [ ] Test `signUp()` sets user and session on success
- [ ] Test `signUp()` sets isAuthenticated to true on success
- [ ] Test `signUp()` sets isLoading to false on success
- [ ] Test `signUp()` clears error on success
- [ ] Test `signUp()` sets error on failure
- [ ] Test `signUp()` returns error message on failure

**SignIn Tests**
- [ ] Test `signIn()` calls Supabase auth.signInWithPassword
- [ ] Test `signIn()` sets user and session on success
- [ ] Test `signIn()` sets isAuthenticated to true on success
- [ ] Test `signIn()` sets isLoading to false on success
- [ ] Test `signIn()` clears error on success
- [ ] Test `signIn()` sets error on failure
- [ ] Test `signIn()` returns error message on failure

**SignOut Tests**
- [ ] Test `signOut()` calls Supabase auth.signOut
- [ ] Test `signOut()` sets user to null
- [ ] Test `signOut()` sets session to null
- [ ] Test `signOut()` sets isAuthenticated to false

**ResetPassword Tests**
- [ ] Test `resetPassword()` calls Supabase auth.resetPasswordForEmail
- [ ] Test `resetPassword()` returns null error on success
- [ ] Test `resetPassword()` returns error message on failure

**ClearError Tests**
- [ ] Test `clearError()` sets error to null

**Auth State Change Tests**
- [ ] Test auth state change updates store on login
- [ ] Test auth state change updates store on logout
- [ ] Test auth state change updates store on token refresh

### Phase 5: Business Logic Tests

#### Test File: `src/lib/db.test.ts` (Helper functions)

**Lead Scoring Tests**
- [ ] Test lead score calculation for referral source (+3)
- [ ] Test lead score calculation for messenger source (+2)
- [ ] Test lead score calculation for website source (+2)
- [ ] Test lead score calculation for other source (+1)
- [ ] Test lead score calculation for project_value > 50000 (+3)
- [ ] Test lead score calculation for project_value > 20000 (+2)
- [ ] Test lead score calculation for project_value > 5000 (+1)
- [ ] Test lead score calculation for 'hot' tag (+3)
- [ ] Test lead score calculation for 'warm' tag (+2)
- [ ] Test lead score calculation for 'cold' tag (-1)
- [ ] Test lead score calculation for email and messenger_id (+2)
- [ ] Test lead score calculation for email OR messenger_id (+1)
- [ ] Test lead score of 'high' returned for_score >= 6
- [ ] Test lead score of 'medium' returned for_score >= 3
- [ ] Test lead score of 'low' returned for_score < 3

**GetUserId Tests**
- [ ] Test `getUserId()` parses localStorage auth token
- [ ] Test `getUserId()` returns user.id from auth token
- [ ] Test `getUserId()` returns null localStorage not available
- [ ] Test `getUserId()` returns null if auth token not found
- [ ] Test `getUserId()` returns null if parse fails

### Phase 6: Component Tests

#### Test File: `src/components/Header.test.tsx`

- [ ] Test Header renders with pageTitle
- [ ] Test Header renders sync status indicator
- [ ] Test Header shows user avatar with email initial
- [ ] Test logout button confirms before signing out
- [ ] Test Search input updates on change

#### Test File: `src/components/SyncStatusIndicator.test.tsx`

- [ ] Test renders sync status pill with correct icon
- [ ] Test shows pending count badge
- [ ] Test shows syncing icon when status is 'syncing'
- [ ] Test shows check icon when status is 'synced'
- [ ] Test shows wifi-off icon when status is 'offline'
- [ ] Test shows warning icon when status is 'error'
- [ ] Test opens SyncStatusPanel on click
- [ ] Test SyncStatusPanel shows progress bar
- [ ] Test SyncStatusPanel shows pending count
- [ ] Test SyncStatusPanel shows last sync time
- [ ] Test SyncStatusPanel shows error messages
- [ ] Test "Sync Now" button triggers manual sync
- [ ] Test "Retry" button retries failed syncs

#### Test File: `src/components/LoginModal.test.tsx`

- [ ] Test renders email and password inputs
- [ ] Test renders sign in button
- [ ] Test calls signIn on form submit
- [ ] Test redirects to signup on signup click
- [ ] Test shows error message on failure
- [ ] Test closes on X button click

#### Test File: `src/components/SignupModal.test.tsx`

- [ ] Test renders name, email, password, confirm password inputs
- [ ] Test renders create account button
- [ ] Test calls signUp on form submit
- [ ] Test validates passwords match
- [ ] Test validates password minimum length
- [ ] Test shows error message on failure
- [ ] Test closes on X button click

### Phase 7: Hook Tests

#### Test File: `src/hooks/useSyncStatus.test.ts`

- [ ] Test returns sync status from syncService
- [ ] Test updates on status change
- [ ] Test subscribes to syncService on mount
- [ ] Test unsubscribes on unmount

### Phase 8: Integration Tests

#### Sync Flow Integration Tests

- [ ] Test full sync cycle: offline create → online → sync → verify in Supabase
- [ ] Test conflict resolution: create same record on both sides
- [ ] Test sync queue cleanup after successful sync
- [ ] Test retry mechanism for failed sync
- [ ] Test multiple users don't see each other's data (RLS)

#### Auth Flow Integration Tests

- [ ] Test signup → login → create lead → sync → verify data isolation
- [ ] Test logout → login with different user → verify different data
- [ ] Test token refresh during active session

---

## Test Utilities to Create

- [ ] `src/__tests__/mocks/supabase.mock.ts` - Mock Supabase client
- [ ] `src/__tests__/mocks/db.mock.ts` - Mock IndexedDB/Dexie
- [ ] `src/__tests__/utils/authUtils.ts` - Test auth helpers
- [ ] `src/__tests__/fixtures/leads.ts` - Sample lead data
- [ ] `src/__tests__/fixtures/projects.ts` - Sample project data
- [ ] `src/__tests__/fixtures/payments.ts` - Sample payment data

---

## Expected Coverage Targets

- **Database Operations:** 95%+ coverage
- **Sync Service:** 90%+ coverage
- **Authentication:** 95%+ coverage
- **Business Logic:** 100% coverage
- **Components:** 80%+ coverage
- **Hooks:** 90%+ coverage
- **Overall:** 90%+ coverage

---

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run tests with coverage
npm test -- --coverage

# Run specific test file
npm test -- db.test.ts

# Run tests matching pattern
npm test -- --grep "createLead"
```

---

## Success Criteria

✅ All database operations tested
✅ All sync functionality tested (conflict resolution, retry logic)
✅ All authentication flows tested
✅ Business logic (lead scoring) 100% covered
✅ Critical UI components tested
✅ Tests pass on every run (no flaky tests)
✅ Coverage meets targets (90%+ overall)
✅ Tests are fast (< 5 seconds total)
✅ Tests are readable and well-documented
✅ Mocks are maintained and up-to-date
