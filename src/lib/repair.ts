import { CRMRecord, CRMStatus, DataSource, SkippedRecord } from '@/types/crm';
import { normalizeCRMRecord } from './normalize';
import { validateAndCheckSkip } from '@/schemas/crmSchema';

/**
 * Repairs fuzzy or slight typos in CRM status values returned by AI.
 * Rule 1: Allowed values are ONLY:
 * - GOOD_LEAD_FOLLOW_UP
 * - DID_NOT_CONNECT
 * - BAD_LEAD
 * - SALE_DONE
 */
export function repairCRMStatus(val?: string): CRMStatus | undefined {
  if (!val) return undefined;
  const str = val.toString().trim().toUpperCase().replace(/[\s-]+/g, '_');

  if (['GOOD_LEAD_FOLLOW_UP', 'DID_NOT_CONNECT', 'BAD_LEAD', 'SALE_DONE'].includes(str)) {
    return str as CRMStatus;
  }

  // Fuzzy matching - check negatives and bad leads first
  if (str.includes('BAD') || str.includes('NOT_INTERESTED') || str.includes('NOT INTERESTED') || str.includes('JUNK') || str.includes('FAKE') || str.includes('REJECTED')) {
    return 'BAD_LEAD';
  }
  if (str.includes('DID_NOT') || str.includes('BUSY') || str.includes('NO_ANSWER') || str.includes('UNREACHABLE') || str.includes('CALL_BACK') || str.includes('MISSED')) {
    return 'DID_NOT_CONNECT';
  }
  if (str.includes('SALE') || str.includes('CLOSED') || str.includes('WON') || str.includes('PAID') || str.includes('DONE') || str.includes('ONBOARD')) {
    return 'SALE_DONE';
  }
  if (str.includes('GOOD') || str.includes('FOLLOW') || (str.includes('INTERESTED') && !str.includes('NOT')) || str.includes('DEMO') || str.includes('HOT')) {
    return 'GOOD_LEAD_FOLLOW_UP';
  }

  // If cannot be repaired confidently, default to GOOD_LEAD_FOLLOW_UP or leave undefined
  return 'GOOD_LEAD_FOLLOW_UP';
}

/**
 * Repairs fuzzy or slight typos in Data Source values returned by AI.
 * Rule 2: Allowed values are ONLY:
 * - leads_on_demand
 * - meridian_tower
 * - eden_park
 * - varah_swamy
 * - sarjapur_plots
 * If none match confidently, leave it blank.
 */
export function repairDataSource(val?: string): DataSource {
  if (!val) return '';
  const str = val.toString().trim().toLowerCase().replace(/[\s-]+/g, '_');

  const allowed = ['leads_on_demand', 'meridian_tower', 'eden_park', 'varah_swamy', 'sarjapur_plots'];
  if (allowed.includes(str)) {
    return str as DataSource;
  }

  // Fuzzy matching
  if (str.includes('demand')) return 'leads_on_demand';
  if (str.includes('meridian')) return 'meridian_tower';
  if (str.includes('eden')) return 'eden_park';
  if (str.includes('varah') || str.includes('swamy')) return 'varah_swamy';
  if (str.includes('sarjapur') || str.includes('plots')) return 'sarjapur_plots';

  // If none match confidently, leave it blank as per assignment instruction #2
  return '';
}

/**
 * Repairs, normalizes, and validates a batch of AI-extracted records.
 */
export function processAndRepairRecords(
  rawRecords: any[],
  startRowIndex: number = 0
): {
  imported: CRMRecord[];
  skipped: SkippedRecord[];
} {
  const imported: CRMRecord[] = [];
  const skipped: SkippedRecord[] = [];

  rawRecords.forEach((raw, idx) => {
    const rowNumber = startRowIndex + idx + 1;

    try {
      // Step 1: Repair Enum values
      const repairedRaw = {
        ...raw,
        crm_status: repairCRMStatus(raw.crm_status || raw.status || raw.lead_status),
        data_source: repairDataSource(raw.data_source || raw.source),
      };

      // Step 2: Apply phone, email, date normalization and crm_note merging
      const normalized = normalizeCRMRecord(repairedRaw);

      // Step 3: Validate and check skip rules (Rule 7: skip if neither email nor mobile)
      const validationResult = validateAndCheckSkip(normalized);

      if (validationResult.shouldSkip || !validationResult.isValid || !validationResult.cleanedRecord) {
        skipped.push({
          rowNumber,
          rawRecord: raw,
          reason: validationResult.skipReason || 'Invalid record format or missing primary contact info',
        });
      } else {
        imported.push(validationResult.cleanedRecord);
      }
    } catch (err: any) {
      skipped.push({
        rowNumber,
        rawRecord: raw,
        reason: `Processing error: ${err.message || 'Unknown error during normalization'}`,
      });
    }
  });

  return { imported, skipped };
}
