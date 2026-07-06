'use client';

import React from 'react';
import { Table, FileText, Columns, Layers, Sparkles, RefreshCw, ArrowRight } from 'lucide-react';
import { GradientButton } from '@/components/ui/gradient-button';

interface PreviewTableProps {
  filename: string;
  headers: string[];
  rows: Record<string, any>[];
  fileSize?: string;
  onConfirm: () => void;
  onReset: () => void;
  isAnalyzing: boolean;
}

export function PreviewTable({
  filename,
  headers,
  rows,
  fileSize = 'In-Memory',
  onConfirm,
  onReset,
  isAnalyzing,
}: PreviewTableProps) {
  const displayRows = rows.slice(0, 10); // Show top 10 rows in preview

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Top Banner & Stats - Clean & Sharp */}
      <div className="bg-neutral-950/80 border border-neutral-800 rounded-xl p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3.5">
          <div className="w-12 h-12 rounded-xl bg-neutral-900 border border-neutral-700 flex items-center justify-center text-white shrink-0">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold text-white font-mono break-all">
                {filename}
              </h2>
              <span className="px-2 py-0.5 rounded text-xs font-semibold bg-emerald-950/80 text-emerald-300 border border-emerald-800">
                Parsed Successfully
              </span>
            </div>
            <p className="text-xs text-neutral-400 mt-0.5">
              Reviewing raw data before sending to Gemini AI for schema mapping
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3 self-stretch sm:self-auto justify-end">
          <button
            onClick={onReset}
            disabled={isAnalyzing}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold text-neutral-300 hover:text-white hover:bg-neutral-900 border border-neutral-800 hover:border-neutral-700 transition-colors flex items-center space-x-1.5 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Change File</span>
          </button>

          <GradientButton
            onClick={onConfirm}
            disabled={isAnalyzing}
            className="px-6 py-3 text-xs sm:text-sm"
          >
            {isAnalyzing ? (
              <span className="flex items-center space-x-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>AI Understanding Columns...</span>
              </span>
            ) : (
              <span className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 animate-pulse" />
                <span>Confirm & Start AI Mapping</span>
                <ArrowRight className="w-4 h-4" />
              </span>
            )}
          </GradientButton>
        </div>
      </div>

      {/* Dataset Metrics */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-neutral-950/60 border border-neutral-800 rounded-xl p-4 flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-neutral-900 text-white border border-neutral-800">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Total Rows</p>
            <p className="text-xl font-extrabold text-white mt-0.5">{rows.length.toLocaleString()}</p>
          </div>
        </div>

        <div className="bg-neutral-950/60 border border-neutral-800 rounded-xl p-4 flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-neutral-900 text-white border border-neutral-800">
            <Columns className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Columns Detected</p>
            <p className="text-xl font-extrabold text-white mt-0.5">{headers.length}</p>
          </div>
        </div>

        <div className="bg-neutral-950/60 border border-neutral-800 rounded-xl p-4 flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-neutral-900 text-white border border-neutral-800">
            <Table className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">File Size</p>
            <p className="text-xl font-extrabold text-white mt-0.5">{fileSize}</p>
          </div>
        </div>
      </div>

      {/* Sticky Table Preview */}
      <div className="bg-neutral-950/80 border border-neutral-800 rounded-xl overflow-hidden shadow-sm">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950/40">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Raw CSV Data Preview (Showing top {displayRows.length} of {rows.length} rows)
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400 italic">
            No AI processing has happened yet
          </span>
        </div>

        <div className="max-h-[480px] overflow-auto relative">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead className="sticky top-0 z-20 bg-slate-100 dark:bg-slate-950 shadow-sm">
              <tr>
                <th className="px-4 py-3 font-bold text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 w-12 text-center">
                  #
                </th>
                {headers.map((header) => (
                  <th
                    key={header}
                    className="px-4 py-3 font-bold text-slate-800 dark:text-slate-200 border-b border-slate-200 dark:border-slate-800 whitespace-nowrap"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {displayRows.map((row, idx) => (
                <tr
                  key={idx}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors group"
                >
                  <td className="px-4 py-2.5 font-mono text-slate-400 dark:text-slate-500 text-center bg-slate-50/30 dark:bg-slate-950/20">
                    {idx + 1}
                  </td>
                  {headers.map((header) => (
                    <td
                      key={`${idx}-${header}`}
                      className="px-4 py-2.5 text-slate-700 dark:text-slate-300 whitespace-nowrap max-w-xs truncate"
                      title={row[header] !== undefined && row[header] !== null ? String(row[header]) : ''}
                    >
                      {row[header] !== undefined && row[header] !== null && String(row[header]).trim() !== '' ? (
                        String(row[header])
                      ) : (
                        <span className="text-slate-400 dark:text-slate-600 italic">empty</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
