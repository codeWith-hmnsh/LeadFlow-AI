'use client';

import React from 'react';
import { CheckCircle2, AlertTriangle, Clock, Layers, Sparkles, ShieldCheck } from 'lucide-react';
import { ImportResult } from '@/types/crm';

interface SummaryCardsProps {
  result: ImportResult;
  filename: string;
}

export function SummaryCards({ result, filename }: SummaryCardsProps) {
  const timeSec = (result.processingTimeMs / 1000).toFixed(1);
  const successRate = result.totalProcessed > 0
    ? Math.round((result.imported.length / result.totalProcessed) * 100)
    : 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Hero Achievement Banner - Clean & Sharp */}
      <div className="bg-neutral-950/90 border border-neutral-800 rounded-xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-md bg-emerald-950/80 text-emerald-300 border border-emerald-800 text-xs font-bold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>AI Extraction & Schema Mapping Successful</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Import Summary for <span className="text-neutral-300 underline decoration-neutral-600 font-mono">{filename}</span>
          </h2>
          <p className="text-sm text-neutral-400 max-w-xl">
            Processed via two-phase Gemini AI engine. All valid leads have been cleaned, normalized, and converted into standard GrowEasy CRM format.
          </p>
        </div>

        <div className="flex items-center space-x-4 bg-neutral-900/60 backdrop-blur-md px-6 py-4 rounded-xl border border-neutral-800 shrink-0 self-stretch md:self-auto justify-center">
          <div className="text-center">
            <span className="text-3xl sm:text-4xl font-black text-emerald-400 font-mono">
              {successRate}%
            </span>
            <p className="text-xs font-bold uppercase tracking-wider text-neutral-400 mt-1">Success Rate</p>
          </div>
        </div>
      </div>

      {/* 4 Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Processed */}
        <div className="bg-neutral-950/80 border border-neutral-800 rounded-xl p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">Total Processed</span>
            <div className="p-2 rounded-xl bg-neutral-900 text-white border border-neutral-800">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl sm:text-3xl font-black text-white font-mono">
              {result.totalProcessed.toLocaleString()}
            </span>
            <span className="text-xs font-semibold text-neutral-400">records</span>
          </div>
        </div>

        {/* Successfully Imported */}
        <div className="bg-neutral-950/80 border border-emerald-800/80 rounded-xl p-5 shadow-sm space-y-3 bg-gradient-to-br from-emerald-950/20 to-transparent">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Successfully Imported</span>
            <div className="p-2 rounded-xl bg-emerald-950 text-emerald-300 border border-emerald-800">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl sm:text-3xl font-black text-emerald-400 font-mono">
              {result.imported.length.toLocaleString()}
            </span>
            <span className="text-xs font-semibold text-emerald-400/70">CRM Leads</span>
          </div>
        </div>

        {/* Skipped Records */}
        <div className="bg-neutral-950/80 border border-amber-800/80 rounded-xl p-5 shadow-sm space-y-3 bg-gradient-to-br from-amber-950/20 to-transparent">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400">Skipped Records</span>
            <div className="p-2 rounded-xl bg-amber-950 text-amber-300 border border-amber-800">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl sm:text-3xl font-black text-amber-400 font-mono">
              {result.skipped.length.toLocaleString()}
            </span>
            <span className="text-xs font-semibold text-amber-400/70">missing/invalid</span>
          </div>
        </div>

        {/* Processing Time */}
        <div className="bg-neutral-950/80 border border-neutral-800 rounded-xl p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">Processing Time</span>
            <div className="p-2 rounded-xl bg-neutral-900 text-white border border-neutral-800">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl sm:text-3xl font-black text-white font-mono">
              {timeSec}
            </span>
            <span className="text-xs font-semibold text-neutral-400">seconds</span>
          </div>
        </div>
      </div>
    </div>
  );
}
