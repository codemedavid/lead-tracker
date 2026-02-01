import { useState, useRef } from 'react';
import { X, Download, Upload, FileSpreadsheet, CheckCircle, AlertCircle } from 'lucide-react';
import type { Lead } from '../types';
import { exportLeadsToCSV, downloadCSV, parseCSVToLeads, generateCSVTemplate, generateSummaryReport } from '../lib/csv';
import { createLead } from '../lib/db';
import { logLeadActivity } from '../stores/activityStore';

interface DataImportExportProps {
  leads: Lead[];
  isOpen: boolean;
  onClose: () => void;
  onImportComplete?: () => void;
}

export function DataImportExport({ leads, isOpen, onClose, onImportComplete }: DataImportExportProps) {
  const [activeTab, setActiveTab] = useState<'export' | 'import'>('export');
  const [isImporting, setIsImporting] = useState(false);
  const [importResult, setImportResult] = useState<{ success: number; errors: string[] } | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleExportCSV = () => {
    const csv = exportLeadsToCSV(leads);
    const filename = `leads_${new Date().toISOString().split('T')[0]}.csv`;
    downloadCSV(csv, filename);
  };

  const handleExportReport = () => {
    const report = generateSummaryReport(leads);
    const filename = `lead_report_${new Date().toISOString().split('T')[0]}.csv`;
    downloadCSV(report, filename);
  };

  const handleDownloadTemplate = () => {
    const template = generateCSVTemplate();
    downloadCSV(template, 'lead_import_template.csv');
  };

  const processImport = async (file: File) => {
    setIsImporting(true);
    setImportResult(null);

    try {
      const text = await file.text();
      const importedLeads = parseCSVToLeads(text);
      
      const errors: string[] = [];
      let success = 0;

      for (const leadData of importedLeads) {
        try {
          if (!leadData.name || !leadData.phone) {
            errors.push(`Skipping row: Name and Phone are required`);
            continue;
          }

          const newLead = await createLead(leadData as Omit<Lead, 'id' | 'created_at' | 'updated_at'>);
          await logLeadActivity(newLead.id, 'created', 'Lead imported from CSV');
          success++;
        } catch (error) {
          errors.push(`Error importing ${leadData.name}: ${(error as Error).message}`);
        }
      }

      setImportResult({ success, errors });
      if (success > 0) {
        onImportComplete?.();
      }
    } catch (error) {
      setImportResult({ success: 0, errors: [`Failed to parse CSV: ${(error as Error).message}`] });
    } finally {
      setIsImporting(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImport(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    
    const file = e.dataTransfer.files[0];
    if (file && file.type === 'text/csv') {
      processImport(file);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <FileSpreadsheet size={20} className="text-green-500" />
            <h2 className="text-lg font-semibold text-slate-800">
              Data Import / Export
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200">
          <button
            onClick={() => setActiveTab('export')}
            className={`flex-1 py-3 text-sm font-medium transition-colors ${
              activeTab === 'export'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Export Data
          </button>
          <button
            onClick={() => setActiveTab('import')}
            className={`flex-1 py-3 text-sm font-medium transition-colors ${
              activeTab === 'import'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Import Data
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'export' ? (
            <div className="space-y-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-medium text-slate-800 mb-1">
                  Export Leads
                </h3>
                <p className="text-sm text-slate-600">
                  Download all {leads.length} leads as a CSV file with ₱ formatting.
                </p>
              </div>

              <button
                onClick={handleExportCSV}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                <Download size={18} />
                Download Leads CSV
              </button>

              <div className="border-t border-slate-200 pt-4">
                <h3 className="font-medium text-slate-800 mb-2">
                  Summary Report
                </h3>
                <p className="text-sm text-slate-500 mb-3">
                  Generate a summary report with statistics and breakdowns.
                </p>
                <button
                  onClick={handleExportReport}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-lg transition-colors"
                >
                  <FileSpreadsheet size={18} />
                  Download Report
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {!importResult ? (
                <>
                  <div className="bg-yellow-50 p-4 rounded-lg">
                    <h3 className="font-medium text-slate-800 mb-1">
                      Import Leads from CSV
                    </h3>
                    <p className="text-sm text-slate-600">
                      Upload a CSV file with lead data. Download the template for the correct format.
                    </p>
                  </div>

                  <button
                    onClick={handleDownloadTemplate}
                    className="text-sm text-blue-600 hover:text-blue-700 underline"
                  >
                    Download CSV Template
                  </button>

                  <div
                    onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                      dragOver
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    <Upload size={32} className="mx-auto mb-3 text-slate-400" />
                    <p className="text-sm text-slate-600">
                      Drag & drop CSV file here, or click to browse
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".csv"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                  </div>

                  {isImporting && (
                    <div className="flex items-center justify-center gap-2 text-slate-500">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500" />
                      Importing leads...
                    </div>
                  )}
                </>
              ) : (
                <div className="space-y-4">
                  <div className={`p-4 rounded-lg ${
                    importResult.success > 0 
                      ? 'bg-green-50' 
                      : 'bg-red-50'
                  }`}>
                    <div className="flex items-center gap-2 mb-2">
                      {importResult.success > 0 ? (
                        <CheckCircle size={20} className="text-green-600" />
                      ) : (
                        <AlertCircle size={20} className="text-red-600" />
                      )}
                      <span className={`font-medium ${
                        importResult.success > 0 
                          ? 'text-slate-800' 
                          : 'text-red-800'
                      }`}>
                        Import {importResult.success > 0 ? 'Complete' : 'Failed'}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600">
                      Successfully imported {importResult.success} leads.
                    </p>
                    {importResult.errors.length > 0 && (
                      <div className="mt-3">
                        <p className="text-sm font-medium text-red-600 mb-1">
                          Errors ({importResult.errors.length}):
                        </p>
                        <ul className="text-xs text-red-600 space-y-1 max-h-32 overflow-y-auto">
                          {importResult.errors.map((error, i) => (
                            <li key={i}>• {error}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => setImportResult(null)}
                    className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                  >
                    Import More
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
