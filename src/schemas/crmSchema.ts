import { z } from 'zod';

export const crmStatusSchema = z.enum([
  'GOOD_LEAD_FOLLOW_UP',
  'DID_NOT_CONNECT',
  'BAD_LEAD',
  'SALE_DONE',
]);

export const dataSourceSchema = z.enum([
  'leads_on_demand',
  'meridian_tower',
  'eden_park',
  'varah_swamy',
  'sarjapur_plots',
  '',
]).optional().default('');

export const crmRecordSchema = z.object({
  created_at: z.string().refine((val) => {
    if (!val) return false;
    const date = new Date(val);
    return !isNaN(date.getTime());
  }, { message: "Invalid date string; must be convertible via new Date(created_at)" }),
  name: z.string().optional().default(''),
  email: z.string().email().optional().or(z.literal('')).default(''),
  country_code: z.string().optional().default('+91'),
  mobile_without_country_code: z.string().optional().default(''),
  company: z.string().optional().default(''),
  city: z.string().optional().default(''),
  state: z.string().optional().default(''),
  country: z.string().optional().default('India'),
  lead_owner: z.string().optional().default(''),
  crm_status: crmStatusSchema.optional(),
  crm_note: z.string().optional().default(''),
  data_source: dataSourceSchema,
  possession_time: z.string().optional().default(''),
  description: z.string().optional().default(''),
});

export type ValidatedCRMRecord = z.infer<typeof crmRecordSchema>;

export function validateAndCheckSkip(record: Record<string, any>): {
  isValid: boolean;
  shouldSkip: boolean;
  skipReason?: string;
  cleanedRecord?: ValidatedCRMRecord;
} {
  const email = (record.email || '').toString().trim();
  const mobile = (record.mobile_without_country_code || record.mobile || record.phone || '').toString().trim();

  // Rule 7: Skip Invalid Records if neither email nor mobile number exists
  if (!email && !mobile) {
    return {
      isValid: false,
      shouldSkip: true,
      skipReason: 'Missing both Primary Email and Mobile Number',
    };
  }

  // Attempt schema validation
  const parseResult = crmRecordSchema.safeParse(record);
  if (!parseResult.success) {
    const errorMessages = parseResult.error.issues.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
    return {
      isValid: false,
      shouldSkip: true,
      skipReason: `Validation failed: ${errorMessages}`,
    };
  }

  return {
    isValid: true,
    shouldSkip: false,
    cleanedRecord: parseResult.data,
  };
}
