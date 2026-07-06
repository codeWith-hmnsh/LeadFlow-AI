export type CRMStatus = 
  | 'GOOD_LEAD_FOLLOW_UP' 
  | 'DID_NOT_CONNECT' 
  | 'BAD_LEAD' 
  | 'SALE_DONE';

export type DataSource = 
  | 'leads_on_demand' 
  | 'meridian_tower' 
  | 'eden_park' 
  | 'varah_swamy' 
  | 'sarjapur_plots' 
  | '';

export interface CRMRecord {
  created_at: string;
  name?: string;
  email?: string;
  country_code?: string;
  mobile_without_country_code?: string;
  company?: string;
  city?: string;
  state?: string;
  country?: string;
  lead_owner?: string;
  crm_status?: CRMStatus;
  crm_note?: string;
  data_source?: DataSource;
  possession_time?: string;
  description?: string;
}

export interface SkippedRecord {
  rowNumber: number;
  rawRecord: Record<string, any>;
  reason: string;
}

export interface ImportResult {
  imported: CRMRecord[];
  skipped: SkippedRecord[];
  totalProcessed: number;
  processingTimeMs: number;
}

export interface HeaderMapping {
  [rawHeader: string]: {
    targetField: keyof CRMRecord | 'ignore';
    confidence: number;
    reasoning?: string;
  };
}

export interface BatchProgress {
  currentBatch: number;
  totalBatches: number;
  processedRows: number;
  totalRows: number;
  importedCount: number;
  skippedCount: number;
  status: 'idle' | 'analyzing_headers' | 'processing_batches' | 'completed' | 'error' | 'retrying';
  currentSpeedRowsPerSec?: number;
  errorMessage?: string;
}

export interface SampleCSV {
  id: string;
  name: string;
  description: string;
  filename: string;
  csvContent: string;
}
