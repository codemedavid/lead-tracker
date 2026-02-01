# Lead Tracker Enhancement - Sales & Project Management

## Overview
Enhance the Pipeline Lead Tracker with comprehensive sales team management, editable lead details, seamless project management, and robust payment tracking with delivery status monitoring.

## Tech Stack
- Electron + React + TypeScript
- Zustand for state management
- IndexedDB (Dexie.js) for local storage
- Tailwind CSS with dark/light mode support

## Features

### 1. Editable Lead Details
- **Inline Edit Mode:** Click any field in lead detail sidebar to edit
- **Edit Lead Modal:** Full form to edit all lead information
- **Fields Editable:**
  - Name, Phone, Email, Messenger ID
  - Source, Tags, Notes
  - Project Value, Currency
  - Lead Score (High/Medium/Low)
  - Status (pipeline stage)
- **Save/Cancel:** Explicit save button or auto-save on blur
- **Validation:** Phone format, email validation
- **Activity Log:** Track all changes with timestamp

### 2. Sales Team Assignment System
- **Team Members Management:**
  - Add sales closers (name, email, avatar, role)
  - Roles: Admin, Manager, Sales Closer
  - Activate/deactivate team members
  - View assigned leads per team member
  
- **Lead Assignment:**
  - Assign lead to sales closer from lead detail
  - Assign from Kanban board (dropdown on card)
  - Bulk assign multiple leads
  - Filter "My Leads" view by assignee
  - Show assignee avatar on lead cards
  - Unassigned leads queue
  
- **Assignment Tracking:**
  - Assignment history log
  - Date/time of assignment
  - Previous assignee tracking
  - Notifications for new assignments

### 3. Seamless Project Management
- **Project Creation:**
  - Create project from lead detail
  - Auto-link to lead
  - Project name, description, deadline
  
- **Project Status Tracking:**
  - Planning → In Progress → Review → Complete → Delivered
  - Progress percentage (0-100%)
  - Milestone tracking with due dates
  - Task checklist within project
  
- **Project Dashboard:**
  - List view of all projects
  - Filter by status, assignee, deadline
  - Sort by priority, deadline, progress
  - Project detail view with timeline
  
- **Project-Leads Integration:**
  - View linked projects in lead detail
  - Quick project status from lead card
  - Project count per lead

### 4. Payment Tracking with Delivery Status
- **Payment Structure:**
  - Initial Payment (deposit/down payment)
  - Milestone Payments
  - Final Payment
  - Track payment dates and amounts
  
- **Payment Status Types:**
  - **No Payment:** No payments received
  - **Initial Paid:** Initial/deposit paid, project not started
  - **Processing + Paid:** Project in progress, payments ongoing
  - **Delivered + Incomplete:** Project delivered, final payment pending
  - **Fully Paid:** All payments complete
  - **Overdue:** Payment past due date
  
- **Payment Dashboard Views:**
  - **Clients Who Paid Initial:**
    - Show all leads with initial payment
    - Filter by project status (not started, in progress)
    - Total initial payments collected
    
  - **Incomplete Payments:**
    - Project delivered but final payment pending
    - Overdue payments
    - Days since delivery without full payment
    - Amount still owed per client
    
  - **Payment Summary Cards:**
    - Total Revenue (all paid)
    - Outstanding Amount (to be collected)
    - Overdue Amount
    - Initial Payments This Month
    - Completed Payments This Month

### 5. Payment & Delivery Tracking Views

#### View: Initial Paid Clients
```
┌─────────────────────────────────────────────────────────────┐
│ CLIENTS WITH INITIAL PAYMENT                                │
├─────────────────────────────────────────────────────────────┤
│ Name          │ Project Status │ Initial │ Total  │ Date   │
│ Juan Dela Cruz│ In Progress    │ ₱10,000 │ ₱50,000│ Jan 15 │
│ Maria Santos  │ Not Started    │ ₱5,000  │ ₱25,000│ Jan 20 │
└─────────────────────────────────────────────────────────────┘
Total Initial Collected: ₱15,000
```

#### View: Incomplete Payments (Delivered but Not Fully Paid)
```
┌─────────────────────────────────────────────────────────────┐
│ DELIVERED - PAYMENT PENDING                                 │
├─────────────────────────────────────────────────────────────┤
│ Name          │ Delivered │ Total   │ Paid    │ Balance  │
│ Pedro Reyes   │ Jan 10    │ ₱100,000│ ₱70,000 │ ₱30,000  │
│ Ana Lim       │ Jan 12    │ ₱50,000 │ ₱40,000 │ ₱10,000  │
└─────────────────────────────────────────────────────────────┘
Total Outstanding: ₱40,000
```

#### View: Overdue Payments
```
┌─────────────────────────────────────────────────────────────┐
│ OVERDUE PAYMENTS                                            │
├─────────────────────────────────────────────────────────────┤
│ Name          │ Due Date │ Days Overdue │ Amount │ Status  │
│ John Doe      │ Jan 1    │ 15 days      │ ₱20,000│ Urgent  │
│ Jane Smith    │ Jan 5    │ 11 days      │ ₱15,000│ Warning │
└─────────────────────────────────────────────────────────────┘
```

### 6. New Components to Create

#### EditLeadModal
- Full edit form for all lead fields
- Similar to AddLeadModal but pre-filled
- Save/Cancel buttons
- Validation

#### TeamMemberManager
- List of team members
- Add/Edit/Deactivate
- Avatar upload
- Role assignment

#### AssigneeDropdown
- Dropdown to select assignee
- Show avatar + name
- Filter by active members
- "Unassign" option

#### ProjectManager
- Project list view
- Create/Edit project modal
- Milestone tracker
- Task checklist

#### PaymentTrackerDashboard
- Tabbed view: All/Initial Paid/Incomplete/Overdue
- Filter and search
- Summary cards
- Export to CSV

#### PaymentStatusBadge
- Visual indicator of payment status
- Color coded: Green (paid), Yellow (partial), Red (overdue)
- Tooltip with payment details

## Tasks

- [ ] Create EditLeadModal component with all editable fields
- [ ] Update LeadDetailSidebar with edit button and inline edit capability
- [ ] Create TeamMember type and store (add to types/index.ts and stores/)
- [ ] Create TeamMemberManager component for adding/editing sales team
- [ ] Update Lead type to include assignee_id
- [ ] Create AssigneeDropdown component for selecting sales closer
- [ ] Update LeadCard to show assignee avatar
- [ ] Add "My Leads" filter view
- [ ] Create Project type with milestones and tasks
- [ ] Create ProjectStore for project management
- [ ] Create ProjectManager component with list and detail views
- [ ] Create ProjectModal for adding/editing projects
- [ ] Update LeadDetailSidebar with Projects tab
- [ ] Update Payment type to track initial, milestone, final payments
- [ ] Create PaymentStatus enum: no_payment, initial_paid, processing_paid, delivered_incomplete, fully_paid, overdue
- [ ] Create PaymentTrackerDashboard with filtered views
- [ ] Create PaymentStatusBadge component
- [ ] Add Payment Views to sidebar navigation
- [ ] Create "Clients with Initial Payment" view with table
- [ ] Create "Delivered - Payment Pending" view with table
- [ ] Create "Overdue Payments" view with table
- [ ] Add summary cards for payment tracking
- [ ] Update Activity logging for payment changes
- [ ] Test all components in both light and dark mode
- [ ] Verify all data persists to IndexedDB
- [ ] Build and verify no TypeScript errors
