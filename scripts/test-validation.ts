import { normalizePhone, normalizeEmail, normalizeCRMRecord } from '../src/lib/normalize';
import { repairCRMStatus, repairDataSource, processAndRepairRecords } from '../src/lib/repair';
import { validateAndCheckSkip } from '../src/schemas/crmSchema';

console.log('🧪 Starting GrowEasy AI Importer Verification Tests...\n');

let passed = 0;
let failed = 0;

function assert(condition: boolean, testName: string, details?: any) {
  if (condition) {
    console.log(`✅ [PASS] ${testName}`);
    passed++;
  } else {
    console.error(`❌ [FAIL] ${testName}`, details || '');
    failed++;
  }
}

// Test 1: Phone Normalization & Multi-phone splitting
const phoneTest = normalizePhone('+91 9876543210 / 9876543211');
assert(
  phoneTest.countryCode === '+91' && phoneTest.mobile === '9876543210' && phoneTest.extraPhones[0] === '9876543211',
  'Phone normalization extracts country code, primary number, and extra numbers',
  phoneTest
);

// Test 2: Email Normalization & Multi-email splitting
const emailTest = normalizeEmail('john.doe@example.com, john.work@example.com');
assert(
  emailTest.primaryEmail === 'john.doe@example.com' && emailTest.extraEmails[0] === 'john.work@example.com',
  'Email normalization extracts primary email and extra emails',
  emailTest
);

// Test 3: CRM Status Repair (Fuzzy Matching)
assert(repairCRMStatus('Good Lead') === 'GOOD_LEAD_FOLLOW_UP', 'Fuzzy matches "Good Lead" -> GOOD_LEAD_FOLLOW_UP');
assert(repairCRMStatus('Closed Deal') === 'SALE_DONE', 'Fuzzy matches "Closed Deal" -> SALE_DONE');
assert(repairCRMStatus('No Answer') === 'DID_NOT_CONNECT', 'Fuzzy matches "No Answer" -> DID_NOT_CONNECT');
assert(repairCRMStatus('Not Interested') === 'BAD_LEAD', 'Fuzzy matches "Not Interested" -> BAD_LEAD');

// Test 4: Data Source Repair
assert(repairDataSource('Facebook Ads') === '', 'Leaves unknown data source blank as per Rule 2');
assert(repairDataSource('meridian tower') === 'meridian_tower', 'Matches "meridian tower" -> meridian_tower');

// Test 5: Skip Rule (Neither email nor mobile)
const skipTest = validateAndCheckSkip({
  created_at: '2026-05-13 10:00:00',
  name: 'No Contact Client',
  company: 'GrowEasy',
});
assert(skipTest.shouldSkip === true && (skipTest.skipReason?.includes('Missing both') ?? false), 'Skips record lacking both email and mobile', skipTest);

// Test 6: Full Record Processing & Normalization
const rawBatch = [
  {
    created_at: '2026-05-13 14:20:48',
    name: 'John Doe',
    email: 'john.doe@example.com / john.alt@example.com',
    phone: '9876543210, 9876543211',
    company: 'GrowEasy',
    status: 'Good Lead',
    source: 'leads_on_demand',
    note: 'Initial inquiry',
  },
  {
    created_at: '2026-05-13 14:25:30',
    name: 'Invalid Lead Without Contact',
    company: 'Unknown',
    status: 'Bad Lead',
  },
];

const batchResult = processAndRepairRecords(rawBatch, 0);
assert(batchResult.imported.length === 1, 'Correctly imports 1 valid record from batch');
assert(batchResult.skipped.length === 1, 'Correctly skips 1 invalid record from batch');
assert(
  (batchResult.imported[0].crm_note || '').includes('Extra Phone(s)') && (batchResult.imported[0].crm_note || '').includes('Extra Email(s)'),
  'Correctly appends extra phones and emails to crm_note in imported record',
  batchResult.imported[0]
);

console.log(`\n🏁 Test Summary: ${passed} Passed, ${failed} Failed.`);
if (failed > 0) {
  process.exit(1);
}
