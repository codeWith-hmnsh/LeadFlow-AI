'use client';

import React from 'react';
import { Sparkles, CheckCircle2, AlertTriangle, ArrowRight, Play, RefreshCw, ShieldCheck } from 'lucide-react';
import { HeaderMapping, CRMRecord } from '@/types/crm';
import { GradientButton } from '@/components/ui/gradient-button';

interface MappingPanelProps {
  mapping: HeaderMapping;
  onUpdateMapping: (rawHeader: string, targetField: keyof CRMRecord | 'ignore') => void;
  onStartImport: () => void;
  onBack: () => void;
  totalRows: number;
}

const CRM_FIELDS: { key: keyof CRMRecord | 'ignore'; label: string; description: string }[] = [
  { key: 'name', label: 'Name', description: 'Lead full name or customer name' },
  { key: 'email', label: 'Primary Email', description: 'Primary contact email' },
  { key: 'mobile_without_country_code', label: 'Mobile Number', description: 'Contact phone without country code' },
  { key: 'country_code', label: 'Country Code', description: 'Telephone country code (e.g., +91)' },
  { key: 'company', label: 'Company / Builder', description: 'Organization, Builder, or Project name' },
  { key: 'city', label: 'City', description: 'City name' },
  { key: 'state', label: 'State', description: 'State or province' },
  { key: 'country', label: 'Country', description: 'Country name' },
  { key: 'lead_owner', label: 'Lead Owner', description: 'Assigned agent email or name' },
  { key: 'crm_status', label: 'CRM Status', description: 'Lead qualification status' },
  { key: 'crm_note', label: 'CRM Note / Remarks', description: 'Notes, remarks, or extra numbers/emails' },
  { key: 'data_source', label: 'Data Source', description: 'Lead source or campaign' },
  { key: 'possession_time', label: 'Possession Time', description: 'Property possession timeline' },
  { key: 'description', label: 'Description', description: 'Additional details or requirements' },
  { key: 'created_at', label: 'Created At (Date)', description: 'Lead creation timestamp' },
  { key: 'ignore', label: '-- Ignore Column --', description: 'Do not import this column' },
];

export function MappingPanel({
  mapping,
  onUpdateMapping,
  onStartImport,
  onBack,
  totalRows,
}: MappingPanelProps) {
  const mappedCount = Object.values(mapping).filter((m) => m.targetField !== 'ignore').length;
  const ignoredCount = Object.values(mapping).filter((m) => m.targetField === 'ignore').length;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Banner - Sleek Monochrome */}
      <div className="bg-neutral-950/90 border border-neutral-800 rounded-xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-md bg-neutral-900 border border-neutral-800 text-xs font-semibold text-neutral-300">
              <Sparkles className="w-3.5 h-3.5 text-white animate-spin" style={{ animationDuration: '4s' }} />
              <span>Phase 1 Complete • AI Schema Intelligence</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Gemini Column Header Mapping
            </h2>
            <p className="text-sm text-neutral-400 max-w-xl">
              Gemini AI analyzed your headers and sample rows to automatically map them to GrowEasy CRM fields. Review or adjust the mapping below before starting batch extraction.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
            <button
              onClick={onBack}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 transition-colors text-center text-neutral-300 hover:text-white cursor-pointer"
            >
              ← Back to Preview
            </button>
            <GradientButton
              onClick={onStartImport}
              className="px-6 py-3.5 text-xs sm:text-sm"
            >
              <span className="flex items-center justify-center space-x-2">
                <Play className="w-4 h-4 fill-white" />
                <span>Start AI Batch Extraction ({totalRows.toLocaleString()} rows)</span>
              </span>
            </GradientButton>
          </div>
        </div>

        {/* Stats bar */}
        <div className="mt-6 pt-6 border-t border-neutral-800 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-medium text-neutral-300">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span><strong>{mappedCount}</strong> Fields Mapped</span>
          </div>
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span><strong>{ignoredCount}</strong> Ignored Columns</span>
          </div>
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-neutral-400" />
            <span>Two-Phase Optimization</span>
          </div>
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-white" />
            <span>Ready for Phase 2</span>
          </div>
        </div>
      </div>

      {/* Mapping Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Object.entries(mapping).map(([rawHeader, info]) => {
          const isIgnored = info.targetField === 'ignore';
          const confidenceColor =
            info.confidence >= 85
              ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800'
              : info.confidence >= 60
              ? 'bg-amber-950/80 text-amber-300 border-amber-800'
              : 'bg-rose-950/80 text-rose-300 border-rose-800';

          return (
            <div
              key={rawHeader}
              className={`bg-neutral-950/80 border rounded-xl p-4 shadow-sm transition-all flex flex-col justify-between ${
                isIgnored
                  ? 'border-neutral-800/60 opacity-50 bg-neutral-900/30'
                  : 'border-neutral-800 hover:border-neutral-600'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="font-mono text-sm font-bold text-white truncate" title={rawHeader}>
                    {rawHeader}
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase tracking-wider shrink-0 ${confidenceColor}`}>
                    {info.confidence}% Conf.
                  </span>
                </div>

                <div className="flex items-center space-x-2 text-neutral-400">
                  <ArrowRight className="w-4 h-4 shrink-0 text-neutral-400" />
                  <div className="w-full">
                    <select
                      value={info.targetField}
                      onChange={(e) => onUpdateMapping(rawHeader, e.target.value as any)}
                      className={`w-full px-3 py-2 rounded-xl text-xs font-bold border focus:outline-none focus:border-neutral-500 transition-colors ${
                        isIgnored
                          ? 'bg-neutral-900 text-neutral-500 border-neutral-800'
                          : 'bg-neutral-900 text-white border-neutral-700'
                      }`}
                    >
                      {CRM_FIELDS.map((f) => (
                        <option key={f.key} value={f.key}>
                          {f.label} ({f.key})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {info.reasoning && (
                  <p className="text-[11px] text-neutral-400 leading-normal bg-neutral-900/60 p-2.5 rounded-lg border border-neutral-800/80 italic">
                    "{info.reasoning}"
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

