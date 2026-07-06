'use client';

import React, { useState, useMemo } from 'react';
import { Download, Search, Filter, CheckCircle2, AlertTriangle, FileJson, FileSpreadsheet, RefreshCw } from 'lucide-react';
import { ImportResult, CRMRecord, CRMStatus } from '@/types/crm';
import Papa from 'papaparse';
import { GradientButton } from '@/components/ui/gradient-button';

interface ResultTableProps {
  result: ImportResult;
  onReset: () => void;
}

export function ResultTable({ result, onReset }: ResultTableProps) {
  const [activeTab, setActiveTab] = useState<'imported' | 'skipped'>('imported');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredImported = useMemo(() => {
    return result.imported.filter((rec) => {
      const matchesSearch =
        (rec.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (rec.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (rec.company || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (rec.crm_note || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (rec.mobile_without_country_code || '').includes(searchTerm);

      const matchesStatus = statusFilter === 'all' || rec.crm_status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [result.imported, searchTerm, statusFilter]);

  const filteredSkipped = useMemo(() => {
    return result.skipped.filter((rec) => {
      return (
        rec.reason.toLowerCase().includes(searchTerm.toLowerCase()) ||
        JSON.stringify(rec.rawRecord).toLowerCase().includes(searchTerm.toLowerCase())
      );
    });
  }, [result.skipped, searchTerm]);

  const downloadJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(result.imported, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', 'groweasy_imported_leads.json');
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const downloadCSV = () => {
    const csv = Papa.unparse(result.imported);
    const dataStr = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', 'groweasy_imported_leads.csv');
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const downloadSkippedCSV = () => {
    const skippedRows = result.skipped.map((s) => ({
      Row_Number: s.rowNumber,
      Failure_Reason: s.reason,
      Raw_Record_Data: JSON.stringify(s.rawRecord),
    }));
    const csv = Papa.unparse(skippedRows);
    const dataStr = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', 'groweasy_skipped_records.csv');
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const getStatusBadge = (status?: CRMStatus) => {
    switch (status) {
      case 'GOOD_LEAD_FOLLOW_UP':
        return (
          <span className="px-2.5 py-1 rounded text-xs font-extrabold bg-neutral-900 text-neutral-200 border border-neutral-700 uppercase tracking-wider">
            Good Lead / Follow Up
          </span>
        );
      case 'SALE_DONE':
        return (
          <span className="px-2.5 py-1 rounded text-xs font-extrabold bg-emerald-950/80 text-emerald-300 border border-emerald-800 uppercase tracking-wider">
            Sale Done
          </span>
        );
      case 'DID_NOT_CONNECT':
        return (
          <span className="px-2.5 py-1 rounded text-xs font-extrabold bg-amber-950/80 text-amber-300 border border-amber-800 uppercase tracking-wider">
            Did Not Connect
          </span>
        );
      case 'BAD_LEAD':
        return (
          <span className="px-2.5 py-1 rounded text-xs font-extrabold bg-rose-950/80 text-rose-300 border border-rose-800 uppercase tracking-wider">
            Bad Lead
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded text-xs font-bold bg-neutral-900 text-neutral-300 border border-neutral-800">
            {status || 'GOOD_LEAD_FOLLOW_UP'}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Control Bar & Export Buttons */}
      <div className="bg-neutral-950/80 border border-neutral-800 rounded-xl p-4 sm:p-6 shadow-sm flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        {/* Tab switcher */}
        <div className="flex items-center space-x-2 bg-neutral-900 p-1 rounded-lg self-start sm:self-auto border border-neutral-800">
          <button
            onClick={() => setActiveTab('imported')}
            className={`px-4 py-2 rounded-md text-xs sm:text-sm font-bold transition-all flex items-center space-x-2 cursor-pointer ${
              activeTab === 'imported'
                ? 'bg-neutral-800 text-white shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Imported Leads ({result.imported.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('skipped')}
            className={`px-4 py-2 rounded-md text-xs sm:text-sm font-bold transition-all flex items-center space-x-2 cursor-pointer ${
              activeTab === 'skipped'
                ? 'bg-neutral-800 text-amber-400 shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span>Skipped Records ({result.skipped.length})</span>
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 justify-end">
          {activeTab === 'imported' ? (
            <>
              <button
                onClick={downloadJSON}
                disabled={result.imported.length === 0}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-neutral-900 border border-neutral-700 text-white hover:bg-neutral-800 transition-colors flex items-center space-x-1.5 disabled:opacity-50 cursor-pointer"
              >
                <FileJson className="w-4 h-4" />
                <span>Download CRM JSON</span>
              </button>
              <button
                onClick={downloadCSV}
                disabled={result.imported.length === 0}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-neutral-900 border border-neutral-700 text-white hover:bg-neutral-800 transition-colors flex items-center space-x-1.5 disabled:opacity-50 cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Download CRM CSV</span>
              </button>
            </>
          ) : (
            <button
              onClick={downloadSkippedCSV}
              disabled={result.skipped.length === 0}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-950/80 border border-amber-800 text-amber-300 hover:bg-amber-900 transition-colors flex items-center space-x-1.5 disabled:opacity-50 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Download Skipped Report (.csv)</span>
            </button>
          )}

          <GradientButton
            onClick={onReset}
            className="px-5 py-2.5 text-xs font-bold"
          >
            <span className="flex items-center space-x-1.5">
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Import Another File</span>
            </span>
          </GradientButton>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-neutral-950/80 border border-neutral-800 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-neutral-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={activeTab === 'imported' ? "Search leads by name, email, company..." : "Search skipped reasons or data..."}
            className="w-full pl-10 pr-4 py-2 bg-neutral-900 border border-neutral-800 rounded-xl text-xs sm:text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-neutral-500"
          />
        </div>

        {activeTab === 'imported' && (
          <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
            <Filter className="w-4 h-4 text-neutral-400 shrink-0" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-xl text-xs sm:text-sm font-medium text-white focus:outline-none focus:border-neutral-500"
            >
              <option value="all">All CRM Statuses ({result.imported.length})</option>
              <option value="GOOD_LEAD_FOLLOW_UP">Good Lead / Follow Up</option>
              <option value="SALE_DONE">Sale Done</option>
              <option value="DID_NOT_CONNECT">Did Not Connect</option>
              <option value="BAD_LEAD">Bad Lead</option>
            </select>
          </div>
        )}
      </div>

      {/* Table Section */}
      <div className="bg-neutral-950/80 border border-neutral-800 rounded-xl overflow-hidden shadow-sm">
        {activeTab === 'imported' ? (
          <div className="max-h-[600px] overflow-auto relative">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead className="sticky top-0 z-20 bg-neutral-900 shadow-sm">
                <tr>
                  <th className="px-4 py-3 font-bold text-neutral-400 border-b border-neutral-800 text-center">#</th>
                  <th className="px-4 py-3 font-bold text-white border-b border-neutral-800">Lead Name</th>
                  <th className="px-4 py-3 font-bold text-white border-b border-neutral-800">Primary Email</th>
                  <th className="px-4 py-3 font-bold text-white border-b border-neutral-800">Mobile Number</th>
                  <th className="px-4 py-3 font-bold text-white border-b border-neutral-800">Company</th>
                  <th className="px-4 py-3 font-bold text-white border-b border-neutral-800">CRM Status</th>
                  <th className="px-4 py-3 font-bold text-white border-b border-neutral-800 min-w-[200px]">CRM Note / Remarks</th>
                  <th className="px-4 py-3 font-bold text-white border-b border-neutral-800">Source</th>
                  <th className="px-4 py-3 font-bold text-white border-b border-neutral-800">Created At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/60">
                {filteredImported.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-6 py-12 text-center text-neutral-500 italic">
                      No imported leads match your search or filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredImported.map((lead, idx) => (
                    <tr key={idx} className="hover:bg-neutral-900/60 transition-colors group">
                      <td className="px-4 py-3 font-mono text-neutral-500 text-center bg-neutral-900/40">{idx + 1}</td>
                      <td className="px-4 py-3 font-bold text-white whitespace-nowrap">{lead.name || '—'}</td>
                      <td className="px-4 py-3 font-mono text-neutral-300">{lead.email || '—'}</td>
                      <td className="px-4 py-3 font-mono text-neutral-300 whitespace-nowrap">
                        {lead.mobile_without_country_code ? `${lead.country_code || '+91'} ${lead.mobile_without_country_code}` : '—'}
                      </td>
                      <td className="px-4 py-3 text-neutral-300 whitespace-nowrap">{lead.company || '—'}</td>
                      <td className="px-4 py-3 whitespace-nowrap">{getStatusBadge(lead.crm_status)}</td>
                      <td className="px-4 py-3 text-neutral-400 max-w-sm">
                        {lead.crm_note ? (
                          <div className="line-clamp-2 hover:line-clamp-none transition-all bg-neutral-900/60 p-1.5 rounded-lg border border-neutral-800 text-xs">
                            {lead.crm_note}
                          </div>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs font-mono text-neutral-300 whitespace-nowrap">{lead.data_source || '—'}</td>
                      <td className="px-4 py-3 text-xs font-mono text-neutral-500 whitespace-nowrap">{lead.created_at}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="max-h-[600px] overflow-auto relative">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead className="sticky top-0 z-20 bg-amber-50 dark:bg-amber-950/80 shadow-sm">
                <tr>
                  <th className="px-4 py-3 font-bold text-amber-900 dark:text-amber-200 border-b border-amber-200 dark:border-amber-800/60 text-center w-16">Row #</th>
                  <th className="px-4 py-3 font-bold text-amber-900 dark:text-amber-200 border-b border-amber-200 dark:border-amber-800/60 min-w-[250px]">Failure Reason (Rule Violated)</th>
                  <th className="px-4 py-3 font-bold text-amber-900 dark:text-amber-200 border-b border-amber-200 dark:border-amber-800/60">Raw CSV Row Data</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {filteredSkipped.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-6 py-12 text-center text-slate-400 italic">
                      No skipped records match your search criteria.
                    </td>
                  </tr>
                ) : (
                  filteredSkipped.map((skip, idx) => (
                    <tr key={idx} className="hover:bg-amber-50/30 dark:hover:bg-amber-950/20 transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-amber-700 dark:text-amber-400 text-center bg-amber-50/20 dark:bg-amber-950/10">
                        {skip.rowNumber}
                      </td>
                      <td className="px-4 py-3 font-bold text-rose-600 dark:text-rose-400 flex items-center space-x-2">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>{skip.reason}</span>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-400 bg-slate-50/50 dark:bg-slate-950/40 p-2 rounded max-w-xl break-all">
                        {JSON.stringify(skip.rawRecord)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
