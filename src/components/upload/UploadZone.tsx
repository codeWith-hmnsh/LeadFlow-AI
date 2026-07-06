'use client';

import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, FileSpreadsheet, Sparkles, CheckCircle2 } from 'lucide-react';
import { SAMPLE_CSVS } from '@/lib/constants';
import { SampleCSV } from '@/types/crm';
import { GradientButton } from '@/components/ui/gradient-button';

interface UploadZoneProps {
  onFileSelect: (file: File) => void;
  onSampleSelect: (sample: SampleCSV) => void;
  isProcessing?: boolean;
}

export function UploadZone({ onFileSelect, onSampleSelect, isProcessing = false }: UploadZoneProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onFileSelect(acceptedFiles[0]);
      }
    },
    [onFileSelect]
  );

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.ms-excel': ['.csv'],
    },
    maxFiles: 1,
    disabled: isProcessing,
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Hero Header */}
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-lg bg-neutral-900 border border-neutral-700 text-neutral-300 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5 text-white" />
          <span>Intelligent Schema Mapping Engine</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
          Import Any CRM Lead Export <br className="hidden sm:inline" />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-neutral-300 to-neutral-500">
            Powered by Gemini AI
          </span>
        </h1>
        <p className="text-sm sm:text-base text-neutral-400">
          Upload any CSV spreadsheet regardless of column headers, layouts, or messy structures. Our two-phase AI engine maps columns and normalizes data automatically.
        </p>
      </div>

      {/* Drag and Drop Box - Sleek & Sharp */}
      <div
        {...getRootProps()}
        className={`relative border border-dashed rounded-xl p-8 sm:p-12 text-center transition-all cursor-pointer group overflow-hidden ${
          isDragActive
            ? 'border-white bg-neutral-900/80 scale-[0.99]'
            : isDragReject
            ? 'border-rose-500 bg-rose-950/30'
            : 'border-neutral-800 hover:border-neutral-500 bg-neutral-950/80 backdrop-blur-md shadow-xl'
        }`}
      >
        <input {...getInputProps()} />

        <div className="flex flex-col items-center justify-center space-y-4">
          <div
            className={`w-14 h-14 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 shadow-lg ${
              isDragActive
                ? 'bg-white text-black shadow-white/20'
                : 'bg-neutral-900 border border-neutral-800 text-white'
            }`}
          >
            <UploadCloud className="w-7 h-7" />
          </div>

          <div className="space-y-1">
            <p className="text-lg font-bold text-white">
              {isDragActive ? (
                'Drop your CSV spreadsheet right here...'
              ) : (
                <span>
                  Drag & drop your CSV file here, or{' '}
                  <span className="text-white underline decoration-neutral-500 underline-offset-4 hover:decoration-white transition-colors">
                    browse files
                  </span>
                </span>
              )}
            </p>
            <p className="text-xs text-neutral-400">
              Supports Facebook Lead Ads, Google Ads, Excel exports, Real Estate spreadsheets, and marketing agency reports (.csv)
            </p>
          </div>

          <div className="pt-2 flex flex-wrap justify-center gap-2 text-xs font-medium text-neutral-400">
            <span className="inline-flex items-center gap-1 bg-neutral-900 px-2.5 py-1 rounded-md border border-neutral-800">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Auto-detects custom columns
            </span>
            <span className="inline-flex items-center gap-1 bg-neutral-900 px-2.5 py-1 rounded-md border border-neutral-800">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Cleans multi-phone & email fields
            </span>
            <span className="inline-flex items-center gap-1 bg-neutral-900 px-2.5 py-1 rounded-md border border-neutral-800">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Maps to GrowEasy CRM JSON
            </span>
          </div>
        </div>
      </div>

      {/* Try with Built-In Sample Datasets */}
      <div className="space-y-4 pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <FileSpreadsheet className="w-4 h-4 text-white" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-300">
              Or Try With Built-In Test Datasets (1-Click Evaluation)
            </h3>
          </div>
          <span className="text-xs text-neutral-500 font-medium hidden sm:inline">
            No file required • Ready to test
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {SAMPLE_CSVS.map((sample) => (
            <div
              key={sample.id}
              onClick={() => !isProcessing && onSampleSelect(sample)}
              className="group relative bg-neutral-950/80 border border-neutral-800 rounded-xl p-5 hover:border-neutral-600 transition-all cursor-pointer shadow-md flex flex-col justify-between"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-neutral-900 border border-neutral-800 text-neutral-300 font-mono">
                    {sample.filename}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-white group-hover:text-neutral-200 transition-colors">
                  {sample.name}
                </h4>
                <p className="text-xs text-neutral-400 line-clamp-2 leading-relaxed">
                  {sample.description}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-neutral-800/80">
                <GradientButton
                  variant="variant"
                  className="w-full py-2.5 px-4 text-xs font-semibold"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!isProcessing) onSampleSelect(sample);
                  }}
                >
                  <span>Load Sample Dataset ➔</span>
                </GradientButton>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

