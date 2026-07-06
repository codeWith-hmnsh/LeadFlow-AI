import { CRMRecord } from '@/types/crm';

/**
 * Normalizes phone numbers, extracting country code and clean mobile number.
 * Handles multiple numbers by returning extras for crm_note.
 */
export function normalizePhone(rawPhone?: string): {
  countryCode: string;
  mobile: string;
  extraPhones: string[];
} {
  if (!rawPhone) return { countryCode: '+91', mobile: '', extraPhones: [] };

  const str = rawPhone.toString().trim();
  if (!str) return { countryCode: '+91', mobile: '', extraPhones: [] };

  // Split by common separators (comma, slash, semicolon, pipe, 'or', 'and')
  const parts = str.split(/[,/;|]|\s+or\s+|\s+and\s+/i).map(p => p.trim()).filter(Boolean);
  
  if (parts.length === 0) return { countryCode: '+91', mobile: '', extraPhones: [] };

  const firstPart = parts[0];
  const extraPhones = parts.slice(1);

  // Extract country code if present (e.g., +91, +1, 0091, 91-)
  let countryCode = '+91';
  let mobile = firstPart;

  const ccRegex = /^(\+\d{1,4}|00\d{1,4})\s*[-.]?\s*(\d+)/;
  const match = firstPart.match(ccRegex);

  if (match) {
    countryCode = match[1].startsWith('00') ? '+' + match[1].slice(2) : match[1];
    mobile = match[2];
  } else {
    // Check if starts with 91 and has 12 digits total (common Indian format without +)
    const cleanDigits = firstPart.replace(/\D/g, '');
    if (cleanDigits.length === 12 && cleanDigits.startsWith('91')) {
      countryCode = '+91';
      mobile = cleanDigits.slice(2);
    } else if (cleanDigits.length > 10 && firstPart.startsWith('+')) {
      // General fallback for other country codes
      countryCode = '+' + cleanDigits.slice(0, cleanDigits.length - 10);
      mobile = cleanDigits.slice(-10);
    } else {
      mobile = cleanDigits;
    }
  }

  // Remove any remaining non-digit characters from mobile
  mobile = mobile.replace(/\D/g, '');

  return { countryCode, mobile, extraPhones };
}

/**
 * Normalizes emails, extracting the primary email and returning extras for crm_note.
 */
export function normalizeEmail(rawEmail?: string): {
  primaryEmail: string;
  extraEmails: string[];
} {
  if (!rawEmail) return { primaryEmail: '', extraEmails: [] };

  const str = rawEmail.toString().trim();
  if (!str) return { primaryEmail: '', extraEmails: [] };

  // Split by comma, semicolon, space, or slash
  const parts = str.split(/[,/;\s]+/).map(p => p.trim()).filter(Boolean);
  
  const validEmails: string[] = [];
  const extraTexts: string[] = [];

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  for (const part of parts) {
    if (emailRegex.test(part)) {
      validEmails.push(part.toLowerCase());
    } else if (part.includes('@')) {
      validEmails.push(part.toLowerCase());
    } else {
      extraTexts.push(part);
    }
  }

  if (validEmails.length === 0) return { primaryEmail: '', extraEmails: extraTexts };

  return {
    primaryEmail: validEmails[0],
    extraEmails: [...validEmails.slice(1), ...extraTexts],
  };
}

/**
 * Normalizes created_at date strings to ensure `new Date(created_at)` works in JS.
 * Supports ISO strings, Excel serial numbers, DD/MM/YYYY, MM/DD/YYYY, and timestamps.
 */
export function normalizeDate(rawDate?: string | number): string {
  if (!rawDate) return new Date().toISOString().replace('T', ' ').slice(0, 19);

  // If Excel serial number (e.g. 45000)
  if (typeof rawDate === 'number' || (typeof rawDate === 'string' && /^\d{5}(\.\d+)?$/.test(rawDate.trim()))) {
    const serial = Number(rawDate);
    // Excel base date is Dec 30, 1899
    const date = new Date(Math.round((serial - 25569) * 86400 * 1000));
    if (!isNaN(date.getTime())) {
      return date.toISOString().replace('T', ' ').slice(0, 19);
    }
  }

  const str = rawDate.toString().trim();
  
  // Try direct JS Date parsing first
  let date = new Date(str);
  if (!isNaN(date.getTime())) {
    return date.toISOString().replace('T', ' ').slice(0, 19);
  }

  // Try checking for DD/MM/YYYY or DD-MM-YYYY HH:MM:SS
  const ddmmyyyyMatch = str.match(/^(\d{1,2})[\/\.-](\d{1,2})[\/\.-](\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
  if (ddmmyyyyMatch) {
    const day = parseInt(ddmmyyyyMatch[1], 10);
    const month = parseInt(ddmmyyyyMatch[2], 10) - 1; // 0-indexed
    const year = parseInt(ddmmyyyyMatch[3], 10);
    const hour = ddmmyyyyMatch[4] ? parseInt(ddmmyyyyMatch[4], 10) : 12;
    const minute = ddmmyyyyMatch[5] ? parseInt(ddmmyyyyMatch[5], 10) : 0;
    const second = ddmmyyyyMatch[6] ? parseInt(ddmmyyyyMatch[6], 10) : 0;

    date = new Date(year, month, day, hour, minute, second);
    if (!isNaN(date.getTime())) {
      return date.toISOString().replace('T', ' ').slice(0, 19);
    }
  }

  // Fallback to current timestamp if unparseable
  return new Date().toISOString().replace('T', ' ').slice(0, 19);
}

/**
 * Applies full normalization to a CRMRecord before validation.
 */
export function normalizeCRMRecord(record: Record<string, any>): CRMRecord {
  const { countryCode, mobile, extraPhones } = normalizePhone(record.mobile_without_country_code || record.mobile || record.phone);
  const { primaryEmail, extraEmails } = normalizeEmail(record.email);
  const created_at = normalizeDate(record.created_at || record.date || record.timestamp);

  let crm_note = (record.crm_note || record.note || record.remarks || '').toString().trim();

  // Append extra emails and phones to crm_note as per Rule 5 & 4
  const extras: string[] = [];
  if (extraPhones.length > 0) {
    extras.push(`Extra Phone(s): ${extraPhones.join(', ')}`);
  }
  if (extraEmails.length > 0) {
    extras.push(`Extra Email(s): ${extraEmails.join(', ')}`);
  }

  if (extras.length > 0) {
    crm_note = crm_note ? `${crm_note} | ${extras.join(' | ')}` : extras.join(' | ');
  }

  return {
    created_at,
    name: (record.name || record.full_name || record.customer_name || '').toString().trim(),
    email: primaryEmail,
    country_code: countryCode || (record.country_code || '+91').toString().trim(),
    mobile_without_country_code: mobile,
    company: (record.company || record.organization || record.builder || '').toString().trim(),
    city: (record.city || '').toString().trim(),
    state: (record.state || '').toString().trim(),
    country: (record.country || 'India').toString().trim(),
    lead_owner: (record.lead_owner || record.owner || '').toString().trim(),
    crm_status: record.crm_status as any,
    crm_note,
    data_source: (record.data_source || record.source || '') as any,
    possession_time: (record.possession_time || record.possession || '').toString().trim(),
    description: (record.description || record.details || '').toString().trim(),
  };
}
