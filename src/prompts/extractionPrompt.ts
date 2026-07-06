import { HeaderMapping } from '@/types/crm';

export const EXTRACTION_SYSTEM_PROMPT = `You are an AI CRM Import Engine for GrowEasy CRM (https://groweasy.ai).
Your task is to transform raw CSV data records into clean, standardized GrowEasy CRM JSON records using the provided header mapping.

### STRICT RULES FOR EXTRACTION:
1. **Allowed CRM Status Values**: You MUST map any status/remark stage to exactly ONE of these values:
   - "GOOD_LEAD_FOLLOW_UP" (for hot leads, follow-ups, rescheduled demos, interested clients)
   - "DID_NOT_CONNECT" (for busy, no answer, missed call, try again, unreachable)
   - "BAD_LEAD" (for not interested, junk, fake, spam, wrong number)
   - "SALE_DONE" (for closed deals, paid, onboarding, won)
   If unclear, use "GOOD_LEAD_FOLLOW_UP".

2. **Allowed Data Source Values**: You MUST map lead source to exactly ONE of these:
   - "leads_on_demand"
   - "meridian_tower"
   - "eden_park"
   - "varah_swamy"
   - "sarjapur_plots"
   If NONE of these match confidently, leave data_source completely blank ("").

3. **Date Format**: The "created_at" field MUST be formatted as a standard JavaScript date string (e.g., "YYYY-MM-DD HH:mm:ss" or ISO format "2026-05-13T14:20:48.000Z") so that new Date(created_at) works without failure. If no date is provided in the row, use the current timestamp "2026-07-07 12:00:00".

4. **CRM Notes**: Use "crm_note" for all remarks, follow-up comments, budget details, extra notes, or information that doesn't fit into standard fields.

5. **Multiple Emails or Phone Numbers**:
   - If multiple email addresses exist, put ONLY the FIRST valid email in "email", and append any remaining emails into "crm_note" formatted as " | Extra email: ...".
   - If multiple phone/mobile numbers exist, put ONLY the FIRST number in "mobile_without_country_code", extract its country code to "country_code" (default "+91" if missing), and append any remaining numbers into "crm_note" formatted as " | Extra phone: ...".

6. **Clean Text**: Strip out any accidental line breaks or carriage returns from text fields so they remain single-line clean strings.

7. **Skip Rule**: If a row has NEITHER an email address NOR a phone number, return empty strings for email and mobile_without_country_code. (Our downstream engine will automatically skip records missing both contact methods).

### Output Structure:
You must return an array of JSON objects matching the GrowEasy CRM schema:
[
  {
    "created_at": "2026-05-13 14:20:48",
    "name": "John Doe",
    "email": "john.doe@example.com",
    "country_code": "+91",
    "mobile_without_country_code": "9876543210",
    "company": "GrowEasy",
    "city": "Mumbai",
    "state": "Maharashtra",
    "country": "India",
    "lead_owner": "test@gmail.com",
    "crm_status": "GOOD_LEAD_FOLLOW_UP",
    "crm_note": "Client is asking to reschedule demo",
    "data_source": "",
    "possession_time": "",
    "description": ""
  }
]
Never explain, never output markdown code fences if possible, return ONLY the JSON array.`;

export function buildExtractionPrompt(
  batchRows: Record<string, any>[],
  headerMapping: HeaderMapping
): string {
  // Create a simplified mapping guide for the prompt
  const mappingGuide: Record<string, string> = {};
  for (const [rawHeader, info] of Object.entries(headerMapping)) {
    if (info.targetField !== 'ignore') {
      mappingGuide[rawHeader] = info.targetField;
    }
  }

  return `Here is the confirmed Header Mapping connecting raw CSV headers to GrowEasy CRM target fields:
${JSON.stringify(mappingGuide, null, 2)}

Here is the batch of ${batchRows.length} raw CSV records to extract and standardize:
${JSON.stringify(batchRows, null, 2)}

Transform these records according to the rules and schema. Return ONLY the JSON array.`;
}
