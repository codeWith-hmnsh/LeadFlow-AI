'use client';

import React from 'react';
import { Sparkles, Activity, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { BatchProgress } from '@/types/crm';

interface ImportProgressProps {
  progress: BatchProgress;
  onCancel?: () => void;
}

export function ImportProgress({ progress }: ImportProgressProps) {
  const percentage = progress.totalRows > 0 
    ? Math.min(100, Math.round((progress.processedRows / progress.totalRows) * 100))
    : 0;

  return (
    <div className="max-w-2xl mx-auto bg-neutral-950/90 border border-neutral-800 rounded-xl p-6 sm:p-8 shadow-xl space-y-6 animate-in fade-in zoom-in-95 duration-300">
      <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-neutral-900 border border-neutral-700 flex items-center justify-center text-white shrink-0">
            {progress.status === 'retrying' ? (
              <RefreshCw className="w-5 h-5 animate-spin text-amber-400" />
            ) : progress.status === 'completed' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            ) : (
              <Sparkles className="w-5 h-5 text-white animate-pulse" />
            )}
          </div>
          <div>
            <h3 className="text-base font-bold text-white">
              {progress.status === 'analyzing_headers' && 'Phase 1: Analyzing Headers...'}
              {progress.status === 'processing_batches' && `Phase 2: Extracting Batch ${progress.currentBatch} of ${progress.totalBatches}`}
              {progress.status === 'retrying' && `Retrying Batch ${progress.currentBatch} (Rate limit / Timeout)...`}
              {progress.status === 'completed' && 'Extraction Complete! Preparing Dashboard...'}
              {progress.status === 'error' && 'Extraction Stalled'}
            </h3>
            <p className="text-xs text-neutral-400">
              {progress.processedRows} of {progress.totalRows.toLocaleString()} rows processed • AI Batch Engine Active
            </p>
          </div>
        </div>
        <span className="text-2xl font-black font-mono text-white">
          {percentage}%
        </span>
      </div>

      {/* Progress Bar Container */}
      <div className="space-y-2">
        <div className="w-full h-4 bg-neutral-900 rounded-full overflow-hidden p-0.5 border border-neutral-800 shadow-inner">
          <div
            className="h-full bg-gradient-to-r from-neutral-500 via-neutral-300 to-white rounded-full transition-all duration-500 relative overflow-hidden"
            style={{ width: `${percentage}%` }}
          >
            <div className="absolute inset-0 animate-shimmer" />
          </div>
        </div>
        <div className="flex justify-between text-xs font-semibold text-neutral-400">
          <span>Batch {progress.currentBatch} / {progress.totalBatches}</span>
          {progress.currentSpeedRowsPerSec && progress.currentSpeedRowsPerSec > 0 ? (
            <span>Speed: ~{Math.round(progress.currentSpeedRowsPerSec)} rows/sec</span>
          ) : (
            <span>Processing via Google Gemini...</span>
          )}
        </div>
      </div>

      {/* Real-time stats pills */}
      <div className="grid grid-cols-2 gap-3 pt-2">
        <div className="bg-emerald-950/40 border border-emerald-800/80 rounded-xl p-3 flex items-center justify-between">
          <span className="text-xs font-bold text-emerald-300">Successfully Imported</span>
          <span className="text-lg font-black text-emerald-400 font-mono">
            {progress.importedCount.toLocaleString()}
          </span>
        </div>

        <div className="bg-amber-950/40 border border-amber-800/80 rounded-xl p-3 flex items-center justify-between">
          <span className="text-xs font-bold text-amber-300">Skipped (Invalid/Missing)</span>
          <span className="text-lg font-black text-amber-400 font-mono">
            {progress.skippedCount.toLocaleString()}
          </span>
        </div>
      </div>

      {progress.errorMessage && (
        <div className="p-3 bg-rose-950/60 border border-rose-800 rounded-xl text-xs text-rose-300 flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
          <span>{progress.errorMessage}</span>
        </div>
      )}
    </div>
  );
}
