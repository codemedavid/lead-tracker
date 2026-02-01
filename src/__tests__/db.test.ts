import { describe, it, expect, beforeEach } from 'vitest';
import { db, createLead, updateLead, deleteLead, getLeads, getLeadsByStatus } from '../lib/db';

describe('Database Operations - Leads', () => {
  beforeEach(async () => {
    await db.leads.clear();
    await db.syncQueue.clear();
  });

  it('should create a lead with auto-generated id', async () => {
    const lead = await createLead({
      name: 'John Doe',
      phone: '1234567890',
      email: 'john@example.com',
      source: 'website',
      tags: [],
      notes: '',
      status: 'new',
      project_value: 10000,
      currency: 'PHP',
      score: 'medium',
      is_deleted: false,
    });

    expect(lead.id).toBeDefined();
    expect(typeof lead.id).toBe('string');
    expect(lead.name).toBe('John Doe');
  });

  it('should add lead to sync queue with insert operation', async () => {
    const lead = await createLead({
      name: 'Jane Doe',
      phone: '0987654321',
      email: 'jane@example.com',
      source: 'referral',
      tags: ['hot'],
      notes: 'Test note',
      status: 'contacted',
      project_value: 25000,
      currency: 'PHP',
      score: 'high',
      is_deleted: false,
    });

    const queueItems = await db.syncQueue
      .where('table')
      .equals('leads')
      .toArray();

    expect(queueItems.length).toBe(1);
    expect(queueItems[0].operation).toBe('insert');
    expect(queueItems[0].record_id).toBe(lead.id);
  });

  it('should set sync_status to pending on create', async () => {
    const lead = await createLead({
      name: 'Bob Smith',
      phone: '5551234567',
      email: 'bob@example.com',
      source: 'messenger',
      tags: ['warm'],
      notes: '',
      status: 'qualified',
      project_value: 15000,
      currency: 'PHP',
      score: 'medium',
      is_deleted: false,
    });

    expect(lead.sync_status).toBe('pending');
  });

  it('should set timestamps on create', async () => {
    const beforeCreate = Date.now();

    const lead = await createLead({
      name: 'Alice Johnson',
      phone: '5559876543',
      email: 'alice@example.com',
      source: 'whatsapp',
      tags: [],
      notes: '',
      status: 'new',
      project_value: 5000,
      currency: 'PHP',
      score: 'low',
      is_deleted: false,
    });

    const afterCreate = Date.now();

    expect(lead.created_at instanceof Date).toBe(true);
    expect(lead.updated_at instanceof Date).toBe(true);
    expect(lead.created_at.getTime()).toBeGreaterThanOrEqual(beforeCreate);
    expect(lead.created_at.getTime()).toBeLessThanOrEqual(afterCreate);
  });

  it('should update lead and update sync queue', async () => {
    const lead = await createLead({
      name: 'Charlie Brown',
      phone: '5551112233',
      email: 'charlie@example.com',
      source: 'website',
      tags: [],
      notes: '',
      status: 'new',
      project_value: 8000,
      currency: 'PHP',
      score: 'low',
      is_deleted: false,
    });

    await updateLead(lead.id, { name: 'Charlie Updated', status: 'contacted' });

    const updatedLead = await db.leads.get(lead.id);
    expect(updatedLead?.name).toBe('Charlie Updated');
    expect(updatedLead?.status).toBe('contacted');

    const queueItems = await db.syncQueue
      .where('table')
      .equals('leads')
      .toArray();

    expect(queueItems.length).toBe(2);
    expect(queueItems[1].operation).toBe('update');
  });

  it('should soft delete lead', async () => {
    const lead = await createLead({
      name: 'David Wilson',
      phone: '5554445566',
      email: 'david@example.com',
      source: 'other',
      tags: [],
      notes: '',
      status: 'new',
      project_value: 1000,
      currency: 'PHP',
      score: 'low',
      is_deleted: false,
    });

    await deleteLead(lead.id);

    const deletedLead = await db.leads.get(lead.id);
    expect(deletedLead?.is_deleted).toBe(true);

    const allLeads = await getLeads();
    expect(allLeads.find(l => l.id === lead.id)).toBeUndefined();
  });

  it('should get only non-deleted leads', async () => {
    await createLead({
      name: 'Lead 1',
      phone: '1112223333',
      source: 'website',
      tags: [],
      notes: '',
      status: 'new',
      project_value: 5000,
      currency: 'PHP',
      score: 'low',
      is_deleted: false,
    });

    const lead2 = await createLead({
      name: 'Lead 2',
      phone: '2223334444',
      source: 'referral',
      tags: [],
      notes: '',
      status: 'new',
      project_value: 5000,
      currency: 'PHP',
      score: 'low',
      is_deleted: false,
    });

    await deleteLead(lead2.id);

    const leads = await getLeads();
    expect(leads.length).toBe(1);
    expect(leads[0].name).toBe('Lead 1');
  });

  it('should get leads by status', async () => {
    await createLead({
      name: 'New Lead',
      phone: '1111111111',
      source: 'website',
      tags: [],
      notes: '',
      status: 'new',
      project_value: 5000,
      currency: 'PHP',
      score: 'low',
      is_deleted: false,
    });

    await createLead({
      name: 'Contacted Lead',
      phone: '2222222222',
      source: 'referral',
      tags: [],
      notes: '',
      status: 'contacted',
      project_value: 5000,
      currency: 'PHP',
      score: 'low',
      is_deleted: false,
    });

    await createLead({
      name: 'Another New Lead',
      phone: '3333333333',
      source: 'messenger',
      tags: [],
      notes: '',
      status: 'new',
      project_value: 5000,
      currency: 'PHP',
      score: 'low',
      is_deleted: false,
    });

    const newLeads = await getLeadsByStatus('new');
    expect(newLeads.length).toBe(2);
    expect(newLeads.every((l: { status: string }) => l.status === 'new')).toBe(true);

    const contactedLeads = await getLeadsByStatus('contacted');
    expect(contactedLeads.length).toBe(1);
    expect(contactedLeads[0].name).toBe('Contacted Lead');
  });
});
