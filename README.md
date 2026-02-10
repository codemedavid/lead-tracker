# Pipeline Lead Tracker

A desktop lead tracking application built with Electron, React, TypeScript, and Tailwind CSS. Features an offline-first architecture with Kanban-style pipeline management for tracking leads from Messenger and other sources.

## Features

- ✅ **Kanban Pipeline Board** - Drag & drop leads through customizable stages
- ✅ **Lead Management** - Add, edit, and track leads with contact details
- ✅ **Offline-First** - All data stored locally in IndexedDB using Dexie.js
- ✅ **Automatic Sync** - Bidirectional sync with Supabase when online
- ✅ **Authentication** - User accounts with email/password authentication
- ✅ **Row-Level Security** - Data isolated per user using Supabase RLS
- ✅ **Dark Mode** - Toggle between light and dark themes
- ✅ **Responsive UI** - Built with Tailwind CSS
- ✅ **Conflict Resolution** - Last-write-wins sync resolution

## Tech Stack

- **Frontend:** Electron + React 19 + TypeScript
- **Backend:** Supabase (PostgreSQL + Auth + Realtime)
- **Build Tool:** Vite + electron-vite
- **State Management:** Zustand
- **Local Database:** IndexedDB via Dexie.js
- **Styling:** Tailwind CSS v4
- **Drag & Drop:** @dnd-kit
- **Icons:** Lucide React
- **Sync Service:** Custom bidirectional sync with automatic retry

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account (free tier works)

### Environment Setup

1. Create a Supabase project at [supabase.com](https://supabase.com)

2. Get your Supabase credentials:
   - Project URL: From your Supabase dashboard → Settings → API
   - Project API Key (anon/public key): From the same page

3. Create a `.env.local` file in the project root:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

4. Run the database migrations (automatically applied via PRD):
   - Tables: leads, projects, payments, team_members, activities
   - RLS policies enabled for user data isolation
   - Indexes on user_id, status, lead_id for performance

5. Install dependencies:
```bash
npm install
```

### Running the App

```bash
# Run in development mode (Vite only, no Electron)
npm run dev

# Run Electron app in development mode
npm run electron:dev

# Build for production
npm run build
```

### First Time Setup

1. Run the app and you'll see the login modal
2. Click "Sign Up" to create your account
3. Use your email and password (min 6 characters)
4. After signup, you'll be logged in automatically
5. Start adding leads - they'll sync to Supabase automatically when online

### Sync Architecture

**Offline Mode:**
- All CRUD operations work normally using IndexedDB
- Changes are queued in syncQueue for upload
- Offline banner appears when network is unavailable

**Online Mode:**
- Automatic 5-minute polling for changes
- Immediate sync triggered on network reconnect
- Pull latest → Push pending → Pull again strategy
- Batch operations (100 records per request)

**Conflict Resolution:**
- Last write wins based on `updated_at` timestamp
- Offline changes sync when connection restored
- Automatic retry with exponential backoff (1s → 5s → 15s → 30s)

**Sync Queue:**
- Type: 'insert', 'update', 'delete' operations
- Tracks retry count and error messages
- Failed items retried up to 3 times
- Manual retry button available in sync panel

## Project Structure

```
lead-tracker/
├── electron/                 # Electron main & preload scripts
│   ├── main.ts              # Main process
│   └── preload.ts           # Preload script
├── src/
│   ├── components/          # React components
│   │   ├── KanbanBoard.tsx
│   │   ├── KanbanColumn.tsx
│   │   ├── LeadCard.tsx
│   │   ├── Sidebar.tsx
│   │   ├── Header.tsx
│   │   └── AddLeadModal.tsx
│   ├── stores/              # Zustand stores
│   │   └── leadStore.ts
│   ├── lib/                 # Utilities & database
│   │   └── db.ts            # Dexie.js IndexedDB setup
│   ├── types/               # TypeScript types
│   │   └── index.ts
│   ├── App.tsx              # Main app component
│   ├── main.tsx             # Entry point
│   └── index.css            # Tailwind CSS
├── PRD.md                   # Product Requirements Document
└── package.json
```

## Pipeline Stages

1. **New Lead** - Initial contact
2. **Contacted** - Reached out
3. **Qualified** - Assessed fit
4. **Proposal Sent** - Quote delivered
5. **Negotiation** - Terms discussion
6. **Closed Won** - Deal secured
7. **Closed Lost** - Deal lost
8. **On Hold** - Paused

## Sync Status UI

The app provides detailed sync status indicators:

**Top-Right Sync Pill:**
- 🔄 Syncing: Sync in progress with spinner
- ✓ Synced: All changes uploaded successfully
- ⚠️ Offline: Network unavailable - working offline
- ❌ Error: Sync failed - tap to view errors
- Badge shows pending count (e.g., "5" items waiting)

**Sync Panel (click on sync pill):**
- Progress bar with percentage
- List of pending items per table
- Last sync timestamp
- Recent errors with details
- "Sync Now" button for manual trigger
- "Retry" button for failed items

## Troubleshooting

**Sync not working:**
1. Check network connection (offline banner will appear)
2. Verify environment variables in `.env.local`
3. Check Sync Panel for error messages
4. Try clicking "Sync Now" for manual trigger
5. If errors persist, try "Retry" button

**Login issues:**
1. Verify Supabase URL and API key are correct
2. Check console for authentication errors
3. Ensure RLS policies are properly set up in Supabase
4. Try clearing browser local storage and restart app

**Data not appearing:**
1. Check you're logged into the correct account
2. Verify you're using the same Supabase project
3. Check RLS policies: data is user-isolated
4. Try syncing manually from Sync Panel

**First-time user:**
1. The app will push all local data to Supabase on first sync
2. Only data you create will be visible to your account
3. Other users cannot see your data due to RLS

## Data Schema

### Leads
- id, user_id, name, phone, email, messenger_id
- source, tags, notes, status, assignee_id
- project_value, currency, score
- sync_status, sync_error, created_at, updated_at, synced_at, is_deleted

### Projects
- id, user_id, lead_id, name, description
- status, priority, start_date, deadline, progress
- milestones (JSONB), sync_status, sync_error
- created_at, updated_at, is_deleted

### Payments
- id, user_id, lead_id, project_id, amount, currency
- status, schedule, due_date, paid_date, method, notes, receipt_url
- sync_status, sync_error, created_at, updated_at, is_deleted

### Team Members
- id, user_id, name, email, avatar, role, is_active
- sync_status, sync_error, created_at, updated_at, is_deleted

### Activities
- id, user_id, lead_id, type, description, metadata, created_by
- sync_status, sync_error, created_at, is_deleted

### Sync Queue
- id, table, record_id, operation, data, created_at, retry_count, error

## Keyboard Shortcuts

- `Ctrl/Cmd + K` - Focus search
- `Ctrl/Cmd + F` - Open filters
- `Ctrl/Cmd + Shift + E` - Open import/export
- `?` - Show keyboard shortcuts help

## Future Enhancements

- [ ] Real-time collaboration (Supabase Realtime)
- [ ] Messenger API integration for auto-import
- [ ] Advanced analytics dashboard
- [ ] Email notification system
- [ ] Mobile app version
- [ ] Custom pipeline stages per user
- [ ] Bulk operations (import, delete, update)

## License

MIT
# lead-tracker
