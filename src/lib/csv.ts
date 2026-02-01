import type { Lead, LeadSource, LeadStatus } from '../types';
import { CURRENCY_SYMBOL } from '../types';

// Convert leads to CSV format
export function exportLeadsToCSV(leads: Lead[]): string {
  const headers = [
    'ID',
    'Name',
    'Phone',
    'Email',
    'Messenger ID',
    'Source',
    'Status',
    'Tags',
    'Project Value',
    'Currency',
    'Notes',
    'Created At',
    'Updated At',
  ];

  const rows = leads.map((lead) => [
    lead.id,
    lead.name,
    lead.phone,
    lead.email || '',
    lead.messenger_id || '',
    lead.source,
    lead.status,
    lead.tags.join(', '),
    lead.project_value.toString(),
    lead.currency,
    (lead.notes || '').replace(/\n/g, ' '),
    lead.created_at.toISOString(),
    lead.updated_at.toISOString(),
  ]);

  // Add BOM for Excel to recognize UTF-8
  const BOM = '\uFEFF';
  const csv = BOM + [headers.join(','), ...rows.map(row => 
    row.map(cell => {
      // Escape cells containing commas, quotes, or newlines
      const cellStr = String(cell);
      if (cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n')) {
        return `"${cellStr.replace(/"/g, '""')}"`;
      }
      return cellStr;
    }).join(',')
  )].join('\n');

  return csv;
}

// Download CSV file
export function downloadCSV(csv: string, filename: string) {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Parse CSV to leads
export function parseCSVToLeads(csvText: string): Partial<Lead>[] {
  const lines = csvText.trim().split('\n');
  if (lines.length < 2) return [];

  const headers = parseCSVLine(lines[0]);
  const leads: Partial<Lead>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    const lead: Partial<Lead> = {};

    headers.forEach((header, index) => {
      const value = values[index]?.trim();
      if (!value) return;

      switch (header.toLowerCase()) {
        case 'name':
          lead.name = value;
          break;
        case 'phone':
          lead.phone = value;
          break;
        case 'email':
          lead.email = value;
          break;
        case 'messenger id':
        case 'messenger_id':
          lead.messenger_id = value;
          break;
        case 'source':
          if (['messenger', 'whatsapp', 'referral', 'website', 'other'].includes(value)) {
            lead.source = value as LeadSource;
          }
          break;
        case 'status':
          if (['new', 'contacted', 'qualified', 'proposal', 'negotiation', 'closed_won', 'closed_lost', 'on_hold'].includes(value)) {
            lead.status = value as LeadStatus;
          }
          break;
        case 'tags':
          lead.tags = value.split(',').map(t => t.trim()).filter(Boolean);
          break;
        case 'project value':
        case 'project_value': {
          // Remove currency symbol and commas
          const numericValue = value.replace(/[₱$,]/g, '');
          lead.project_value = parseFloat(numericValue) || 0;
          break;
        }
        case 'notes':
          lead.notes = value;
          break;
      }
    });

    // Set defaults
    if (!lead.source) lead.source = 'other';
    if (!lead.status) lead.status = 'new';
    if (!lead.tags) lead.tags = [];
    if (!lead.currency) lead.currency = 'PHP';
    lead.is_deleted = false;

    leads.push(lead);
  }

  return leads;
}

// Parse a CSV line handling quoted values
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        current += '"';
        i++; // Skip next quote
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }

  result.push(current);
  return result;
}

// Generate CSV template for import
export function generateCSVTemplate(): string {
  const headers = ['Name', 'Phone', 'Email', 'Messenger ID', 'Source', 'Status', 'Tags', 'Project Value', 'Notes'];
  const example = [
    'Juan Dela Cruz',
    '+63 912 345 6789',
    'juan@email.com',
    '@juandc',
    'messenger',
    'new',
    'hot, vip',
    '50000',
    'Interested in web design services',
  ];

  return [headers.join(','), example.join(',')].join('\n');
}

// Export summary report
export function generateSummaryReport(leads: Lead[]): string {
  const totalLeads = leads.length;
  const totalValue = leads.reduce((sum, l) => sum + l.project_value, 0);
  const avgValue = totalLeads > 0 ? totalValue / totalLeads : 0;
  
  const byStatus = leads.reduce((acc, lead) => {
    acc[lead.status] = (acc[lead.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const bySource = leads.reduce((acc, lead) => {
    acc[lead.source] = (acc[lead.source] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const lines = [
    'LEAD TRACKER SUMMARY REPORT',
    `Generated: ${new Date().toLocaleString('en-PH')}`,
    '',
    'OVERVIEW',
    `Total Leads,${totalLeads}`,
    `Total Value,${CURRENCY_SYMBOL}${totalValue.toLocaleString('en-PH')}`,
    `Average Value,${CURRENCY_SYMBOL}${avgValue.toLocaleString('en-PH')}`,
    '',
    'BY STATUS',
    ...Object.entries(byStatus).map(([status, count]) => `${status},${count}`),
    '',
    'BY SOURCE',
    ...Object.entries(bySource).map(([source, count]) => `${source},${count}`),
  ];

  return lines.join('\n');
}
