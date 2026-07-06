'use client';

import React, { useState } from 'react';
import Papa from 'papaparse';
import { Header } from '@/components/common/Header';
import { UploadZone } from '@/components/upload/UploadZone';
import { PreviewTable } from '@/components/preview/PreviewTable';
import { MappingPanel } from '@/components/mapping/MappingPanel';
import { ImportProgress } from '@/components/progress/ImportProgress';
import { SummaryCards } from '@/components/result/SummaryCards';
import { ResultTable } from '@/components/result/ResultTable';
import { LandingHero } from '@/components/landing/LandingHero';
import { GLSLHills } from '@/components/ui/glsl-hills';
import { HeaderMapping, ImportResult, BatchProgress, SampleCSV, CRMRecord, SkippedRecord } from '@/types/crm';
import { chunkArray } from '@/lib/batch';
import { Sparkles, ShieldCheck, Zap, Database } from 'lucide-react';

type Step = 'landing' | 'upload' | 'preview' | 'mapping' | 'importing' | 'results';

export default function Home() {
  const [step, setStep] = useState<Step>('landing');
  const [apiKey, setApiKey] = useState<string>('');
  const [selectedModel, setSelectedModel] = useState<string>('gemini-2.5-flash');

  // CSV Data State
  const [filename, setFilename] = useState<string>('');
  const [fileSize, setFileSize] = useState<string>('');
  const [rawHeaders, setRawHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<Record<string, any>[]>([]);

  // Phase 1 AI Mapping State
  const [headerMapping, setHeaderMapping] = useState<HeaderMapping>({});
  const [isAnalyzingHeaders, setIsAnalyzingHeaders] = useState<boolean>(false);

  // Phase 2 Extraction State
  const [progress, setProgress] = useState<BatchProgress>({
    currentBatch: 0,
    totalBatches: 0,
    processedRows: 0,
    totalRows: 0,
    importedCount: 0,
    skippedCount: 0,
    status: 'idle',
  });
  const [importResult, setImportResult] = useState<ImportResult | null>(null);

  // Handle File Upload
  const handleFileSelect = (file: File) => {
    setFilename(file.name);
    setFileSize(`${(file.size / 1024).toFixed(1)} KB`);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.meta.fields) {
          setRawHeaders(results.meta.fields);
          setRawRows(results.data as Record<string, any>[]);
          setStep('preview');
        } else {
          alert('Failed to parse CSV headers. Please ensure it is a valid CSV spreadsheet.');
        }
      },
      error: (error) => {
        alert(`CSV Parsing Error: ${error.message}`);
      },
    });
  };

  // Handle 1-Click Sample Dataset Selection
  const handleSampleSelect = (sample: SampleCSV) => {
    setFilename(sample.filename);
    setFileSize('Built-in Dataset');

    Papa.parse(sample.csvContent, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.meta.fields) {
          setRawHeaders(results.meta.fields);
          setRawRows(results.data as Record<string, any>[]);
          setStep('preview');
        }
      },
    });
  };

  // Step 3: Start Phase 1 AI Header Mapping
  const handleStartHeaderMapping = async () => {
    setIsAnalyzingHeaders(true);
    try {
      const res = await fetch('/api/preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          headers: rawHeaders,
          sampleRows: rawRows.slice(0, 5),
          apiKey,
          model: selectedModel,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setHeaderMapping(data.mapping);
        setStep('mapping');
      } else {
        alert(`AI Header Mapping Failed: ${data.error || 'Please check your Gemini API key in settings or .env file.'}`);
      }
    } catch (err: any) {
      alert(`Network Error: ${err.message}`);
    } finally {
      setIsAnalyzingHeaders(false);
    }
  };

  // Handle User Adjusting Mapping on the board
  const handleUpdateMapping = (rawHeader: string, targetField: keyof CRMRecord | 'ignore') => {
    setHeaderMapping((prev) => ({
      ...prev,
      [rawHeader]: {
        ...prev[rawHeader],
        targetField,
        confidence: 100, // Manually verified by user
        reasoning: 'Manually assigned by user.',
      },
    }));
  };

  // Step 3.8: Start Phase 2 AI Batch Extraction
  const handleStartBatchImport = async () => {
    setStep('importing');
    const batches = chunkArray(rawRows, 25); // 25 rows per batch for optimal token usage
    const totalRows = rawRows.length;

    setProgress({
      currentBatch: 0,
      totalBatches: batches.length,
      processedRows: 0,
      totalRows,
      importedCount: 0,
      skippedCount: 0,
      status: 'processing_batches',
    });

    const allImported: CRMRecord[] = [];
    const allSkipped: SkippedRecord[] = [];
    const startTime = Date.now();

    for (let i = 0; i < batches.length; i++) {
      const batchRows = batches[i];
      const startRowIndex = i * 25;

      setProgress((prev) => ({
        ...prev,
        currentBatch: i + 1,
        status: 'processing_batches',
      }));

      try {
        const res = await fetch('/api/import', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            batchRows,
            headerMapping,
            startRowIndex,
            apiKey,
            model: selectedModel,
          }),
        });

        const data = await res.json();
        if (data.success) {
          allImported.push(...data.imported);
          allSkipped.push(...data.skipped);

          const elapsedSec = (Date.now() - startTime) / 1000;
          const currentProcessed = startRowIndex + batchRows.length;
          const speed = currentProcessed / (elapsedSec || 1);

          setProgress((prev) => ({
            ...prev,
            processedRows: currentProcessed,
            importedCount: allImported.length,
            skippedCount: allSkipped.length,
            currentSpeedRowsPerSec: speed,
          }));
        } else {
          // Record batch error and mark remaining as skipped
          setProgress((prev) => ({
            ...prev,
            status: 'retrying',
            errorMessage: `Batch ${i + 1} retry: ${data.error}`,
          }));
          await new Promise((resolve) => setTimeout(resolve, 2000)); // Pause before next
        }
      } catch (err: any) {
        setProgress((prev) => ({
          ...prev,
          errorMessage: `Batch ${i + 1} network exception: ${err.message}`,
        }));
      }

      // Small throttle to avoid hitting free tier rate limits
      if (i < batches.length - 1) {
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
    }

    const totalTimeMs = Date.now() - startTime;
    setImportResult({
      imported: allImported,
      skipped: allSkipped,
      totalProcessed: totalRows,
      processingTimeMs: totalTimeMs,
    });

    setProgress((prev) => ({
      ...prev,
      status: 'completed',
    }));

    setTimeout(() => {
      setStep('results');
    }, 1200);
  };

  const handleReset = () => {
    setStep('upload');
    setFilename('');
    setFileSize('');
    setRawHeaders([]);
    setRawRows([]);
    setHeaderMapping({});
    setImportResult(null);
  };

  const getBackHandler = () => {
    switch (step) {
      case 'upload': return () => setStep('landing');
      case 'preview': return () => setStep('upload');
      case 'mapping': return () => setStep('preview');
      case 'importing': return () => setStep('mapping');
      case 'results': return () => setStep('upload');
      default: return undefined;
    }
  };

  const getBackText = () => {
    switch (step) {
      case 'upload': return 'Back to Home';
      case 'preview': return 'Back to Upload';
      case 'mapping': return 'Back to Preview';
      case 'importing': return 'Back to Mapping';
      case 'results': return 'Back to Upload';
      default: return 'Back';
    }
  };

  if (step === 'landing') {
    return <LandingHero onLaunch={() => setStep('upload')} />;
  }

  return (
    <div className="min-h-screen flex flex-col justify-between bg-black text-white selection:bg-indigo-500 selection:text-white relative overflow-hidden">
      {/* Permanent GLSL Hills Background */}
      <div className="fixed inset-0 pointer-events-none z-0 opacity-70">
        <GLSLHills />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen justify-between w-full">
        <Header
          apiKey={apiKey}
          setApiKey={setApiKey}
          selectedModel={selectedModel}
          setSelectedModel={setSelectedModel}
          onLogoClick={() => setStep('landing')}
          onBack={getBackHandler()}
          backText={getBackText()}
        />

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          {step === 'upload' && (
            <UploadZone
              onFileSelect={handleFileSelect}
              onSampleSelect={handleSampleSelect}
            />
          )}

          {step === 'preview' && (
            <PreviewTable
              filename={filename}
              headers={rawHeaders}
              rows={rawRows}
              fileSize={fileSize}
              onConfirm={handleStartHeaderMapping}
              onReset={handleReset}
              isAnalyzing={isAnalyzingHeaders}
            />
          )}

          {step === 'mapping' && (
            <MappingPanel
              mapping={headerMapping}
              onUpdateMapping={handleUpdateMapping}
              onStartImport={handleStartBatchImport}
              onBack={() => setStep('preview')}
              totalRows={rawRows.length}
            />
          )}

          {step === 'importing' && (
            <div className="py-12">
              <ImportProgress progress={progress} />
            </div>
          )}

          {step === 'results' && importResult && (
            <div className="space-y-8">
              <SummaryCards result={importResult} filename={filename} />
              <ResultTable result={importResult} onReset={handleReset} />
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="border-t border-neutral-800/80 bg-black/95 backdrop-blur-md py-6 sm:py-8 mt-16 min-h-[80px] shadow-2xl">
          <div className="w-full px-6 sm:px-10 lg:px-16 flex flex-col xl:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-neutral-400">
            <div className="flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-3 text-center sm:text-left">
              <span className="font-black text-white text-base tracking-tight">GrowEasy AI Importer</span>
              <span className="hidden sm:inline text-neutral-600">•</span>
              <span className="text-neutral-200 font-bold bg-neutral-900 px-3 py-1 rounded-lg border border-neutral-800 text-xs tracking-wide shadow-sm">
                Software Developer Internship Submission
              </span>
              <span className="hidden lg:inline text-neutral-600">•</span>
              <span className="text-neutral-400 text-xs hidden lg:inline font-medium">
                Engineered for High-Precision CRM Lead Extraction & Auto-Repair
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <span className="flex items-center gap-1.5 bg-neutral-900/90 px-3 py-1.5 rounded-lg border border-neutral-800 text-neutral-300 text-xs font-semibold">
                <Zap className="w-3.5 h-3.5 text-amber-400" /> Two-Phase Gemini AI
              </span>
              <span className="flex items-center gap-1.5 bg-neutral-900/90 px-3 py-1.5 rounded-lg border border-neutral-800 text-neutral-300 text-xs font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Zod Type Safety
              </span>
              <span className="flex items-center gap-1.5 bg-neutral-900/90 px-3 py-1.5 rounded-lg border border-neutral-800 text-neutral-300 text-xs font-semibold">
                <Database className="w-3.5 h-3.5 text-neutral-300" /> Stateless & Scalable
              </span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
