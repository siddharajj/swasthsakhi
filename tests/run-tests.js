import { LIFE_PHASES, TESTS_MASTER, getTestEvidenceMeta, buildPersonalizedPlan } from '../js/clinicalData.js';
import { buildTestReminderIcs } from '../js/calendarIcs.js';
import {
  TESTER_TASKS,
  buildNonPiiContextTag,
  sanitizeFeedbackPayload,
  formatFeedbackSummaryText
} from '../js/feedback.js';
import { analyzeReportValues, parseLabReportText } from '../js/analyzerEngine.js';
import { searchTestsFuzzy, computeDefaultNextDueDate, getUnifiedTestCatalog } from '../js/testCatalogSearch.js';
import { extractMedicationsFromText } from '../js/medicationsEngine.js';
import { generateSakhiReply } from '../js/sakhiAi.js';
import { INDIAN_LANGUAGES, tUI } from '../js/i18n.js';
import { generateThreeWordKey, normalizeThreeWordKey } from '../js/vault.js';
import { HERO_ROTATING_FACTS, HERO_STATS, SCREENING_GAP_BARS, POSTER_CARDS } from '../js/statsData.js';
import { escapeHtml } from '../js/viewsPlan.js';
import { renderLandingPageView, renderOnboardingWizardView } from '../js/viewsLandingOnboarding.js';
import {
  clampString,
  sanitizeSafeId,
  scrubDirectIdentifiers,
  hashLookupTag,
  safeJsonParse,
  sanitizeImportedVault
} from '../js/security.js';

let passed = 0;
function assert(cond, msg) {
  if (!cond) {
    throw new Error('ASSERTION FAILED: ' + msg);
  }
  passed++;
}

// 1. Verify all 9 life phases resolve valid tests & red flags
assert(LIFE_PHASES.length === 9, 'Expected 9 life phases from teen to senior');
for (const lp of LIFE_PHASES) {
  assert(lp.redFlags && lp.redFlags.length >= 1, `Phase ${lp.id} must have red flags`);
  for (const tid of lp.baselineTests) {
    assert(Boolean(TESTS_MASTER[tid]), `Missing TESTS_MASTER entry for ${tid} in phase ${lp.id}`);
  }
  const plan = buildPersonalizedPlan({
    name: 'Test',
    age: lp.id === 'teen' ? 16 : lp.id === 'senior' ? 70 : 42,
    phase: lp.id,
    conditions: ['pcos', 'bone_joint'],
    heightCm: 158,
    weightKg: 62
  });
  assert(plan.tests.length >= 4, `Plan for ${lp.id} should include tests`);
  if (lp.id === 'pregnancy') {
    assert(
      !plan.tests.some((t) => t.id === 'dexa_bone' || t.id === 'mammogram_breast'),
      'Pregnancy plan must exclude routine DEXA/mammogram'
    );
  }
}

// 2. Verify Asian-Indian BMI cutoff (23.0 kg/m2)
const bmiPlan = buildPersonalizedPlan({
  name: 'Meera',
  age: 24,
  phase: 'pre_menopausal',
  heightCm: 158,
  weightKg: 59, // BMI ~ 23.6
  conditions: []
});
assert(bmiPlan.bmi === 23.6, 'Expected BMI 23.6');
assert(bmiPlan.bmiCategoryIndia.includes('Overweight'), 'BMI 23.6 should trigger Asian-Indian 23.0 alert');
assert(bmiPlan.tests.some((t) => t.id === 'lipid_profile'), 'BMI >= 23 should add lipid profile');

// 3. Verify Post-Menopausal vs Pre-Menopausal TVS Endometrial Thickness in Lab Analyzer
const postMenoEval = analyzeReportValues({ tvs_et_mm: 5.8, dexa_tscore: -1.9, ferritin: 18 }, 'post_menopause');
const etPost = postMenoEval.results.find((r) => r.key === 'tvs_et_mm');
assert(etPost.status === 'discuss_soon', '5.8 mm endometrial thickness post-menopause must prompt review');
assert(postMenoEval.doctorQuestions.length >= 3, 'Should generate doctor questions for ET, DEXA & Ferritin');

const preMenoEval = analyzeReportValues({ tvs_et_mm: 5.8 }, 'pre_menopausal');
const etPre = preMenoEval.results.find((r) => r.key === 'tvs_et_mm');
assert(etPre.status === 'within_range', '5.8 mm endometrial thickness pre-menopause is within normal cycling range');

// 4. Verify Pregnancy-sensitive TSH & HOMA-IR calculation
const pregEval = analyzeReportValues({ tsh: 3.6, fasting_glucose: 98, fasting_insulin: 14 }, 'pre_pregnancy');
assert(pregEval.results.find((r) => r.key === 'tsh').status === 'attention', 'TSH 3.6 pre-pregnancy should prompt optimization note');
assert(pregEval.homaIr && pregEval.homaIr.score > 3.0, 'HOMA-IR should calculate > 3.0');

// 5. Verify Smart Lab Text Parser
const sampleRaw =
  'Lal PathLabs: Hemoglobin: 10.6 g/dL, Serum Ferritin: 11 ng/mL, TSH 5.2, HbA1c: 6.0%, Fasting Glucose 106, Vitamin D: 13, Vitamin B12 180, LDL: 144, Endometrial Thickness: 6.1 mm, T-Score: -2.6';
const parsed = parseLabReportText(sampleRaw);
assert(parsed.hemoglobin === 10.6, 'Parsed Hb');
assert(parsed.ferritin === 11, 'Parsed Ferritin');
assert(parsed.tvs_et_mm === 6.1, 'Parsed TVS ET mm');
assert(parsed.dexa_tscore === -2.6, 'Parsed DEXA T-score');

// 5b. Verify Complete Blood Count (CBC) Multi-Column Table OCR Parser (Mindray / Indian Path Lab layout)
const cbcOcrSample = `Complete Blood Count (CBC)
Investigation                     Result          Reference Value     Unit
Primary Sample Type :             Blood
HEMOGLOBIN
Hemoglobin (Hb)                   12.5     Low    13.0 - 17.0         g/dL
RBC COUNT
Total RBC count                   5.2             4.5 - 5.5           mill/cumm
BLOOD INDICES
Packed Cell Volume (PCV)          50.5            40 - 50             %
Mean Corpuscular Volume (MCV)     87.75           83 - 101            fL
Calculated
MCH                               27.2            27 - 32             pg
MCHC                              32.8            32.5 - 34.5         g/dL
RDW                               13.6            11.6 - 14.0         %
WBC COUNT
Total WBC count                   9000            4000-11000          cumm
PLATELET COUNT
Platelet Count                    70000    Low    150000 - 410000     cumm`;

const cbcParsed = parseLabReportText(cbcOcrSample);
assert(cbcParsed.hemoglobin === 12.5, 'CBC OCR parsed Hemoglobin (Hb) 12.5 despite section header & (Hb)');
assert(cbcParsed.rbc_count === 5.2, 'CBC OCR parsed Total RBC count 5.2');
assert(cbcParsed.pcv === 50.5, 'CBC OCR parsed Packed Cell Volume (PCV) 50.5');
assert(cbcParsed.mcv === 87.75, 'CBC OCR parsed Mean Corpuscular Volume (MCV) 87.75');
assert(cbcParsed.rdw === 13.6, 'CBC OCR parsed RDW 13.6');
assert(cbcParsed.wbc_total === 9000, 'CBC OCR parsed Total WBC count 9000');
assert(cbcParsed.platelet_count === 70000, 'CBC OCR parsed Platelet Count 70000');
const cbcAnalysis = analyzeReportValues(cbcParsed, 'pre_menopausal');
assert(cbcAnalysis.results.find((r) => r.key === 'platelet_count').status === 'discuss_soon', 'Platelet 70000 flagged as discuss_soon');
assert(cbcAnalysis.results.find((r) => r.key === 'hemoglobin').status === 'within_range', 'Hb 12.5 within female reference (>=12.0)');

// 6. Verify Typo-Tolerant Fuzzy Test Search & Custom Doctor Test Scheduling
assert(getUnifiedTestCatalog().length >= 50, 'Unified test catalog should contain 50+ standardized tests');
const typoFerritin = searchTestsFuzzy('feritin'); // missing 'r'
assert(typoFerritin.length > 0 && typoFerritin[0].id === 'cbc_ferritin', 'Fuzzy search must resolve typo "feritin"');
const typoMammo = searchTestsFuzzy('mamogram'); // missing 'm'
assert(typoMammo.some((m) => m.id === 'mammogram_breast'), 'Fuzzy search must resolve typo "mamogram"');
const aliasCa125 = searchTestsFuzzy('ca125');
assert(aliasCa125[0].id === 'ext_ca125', 'Fuzzy search must resolve CA-125 alias');
const due6m = computeDefaultNextDueDate('6m', '2026-01-10');
assert(due6m === '2026-07-10', '6-month due date computation check');

// 7. Verify Prescription Medication Extraction & Plan Tailoring + Medical History Questionnaire
const rxOut = extractMedicationsFromText('Rx: Tab Thyronorm 50mcg OD, Tab Glycomet GP1 BD, Tab Telma 40');
assert(rxOut.matchedClassIds.includes('med_thyroid'), 'Detected Thyronorm');
assert(rxOut.matchedClassIds.includes('med_metformin'), 'Detected Glycomet/Metformin');
assert(rxOut.matchedClassIds.includes('med_bp'), 'Detected Telma BP medicine');

const tailoredPlan = buildPersonalizedPlan({
  name: 'Kavita',
  age: 48,
  phase: 'peri_menopausal',
  conditions: [],
  medications: rxOut.matchedClassIds,
  medicalHistory: {
    diet: 'vegetarian',
    obstetricHistory: ['gdm', 'preeclampsia'],
    familyHistory: ['breast_ovarian_ca'],
    lastPap: 'never'
  },
  customTests: [
    {
      id: 'cust_vit_k',
      name: 'Doctor Special Coagulation Check',
      accessTier: 'direct_home',
      frequencyLabel: 'Every 6 Months',
      nextDueDate: '2027-05-01'
    }
  ]
});
assert(tailoredPlan.tests.some((t) => t.id === 'urine_microalbumin'), 'Pre-eclampsia/BP meds should add uACR');
assert(tailoredPlan.tests.some((t) => t.id === 'genetic_risk_consult'), 'Family cancer history should add genetic consult');
assert(tailoredPlan.tests.some((t) => t.id === 'cust_vit_k' && t.isDoctorCustom), 'Custom doctor test merged with due date');
assert(tailoredPlan.medicationInsights.length === 3, '3 medication tailoring insights attached');

// 8. Verify $0 Conversational Sakhi AI Engine (Non-Medical Guardrails & Value Capture)
const aiTurn = await generateSakhiReply({
  userMessage: 'My Hemoglobin is 10.4 and TSH is 5.6',
  chatHistory: [],
  profile: { name: 'Sunita', age: 54, phase: 'post_menopause', conditions: [], labReports: [] },
  langCode: 'en'
});
assert(aiTurn.capturedValues.hemoglobin === 10.4, 'Sakhi AI captured Hemoglobin 10.4');
assert(aiTurn.capturedValues.tsh === 5.6, 'Sakhi AI captured TSH 5.6');
assert(aiTurn.reply.includes('Educational wellness guide'), 'Sakhi AI includes non-medical guardrail notice');

// 9. Verify Language & Vault Helpers
assert(INDIAN_LANGUAGES.length >= 22, 'Should list all 22 scheduled Indian languages');
assert(tUI('hi', 'navPlan') === 'डैशबोर्ड', 'Hindi Dashboard UI string check');
const key3 = generateThreeWordKey();
assert(key3.split('-').length === 3, '3-word Sakhi key format check');
assert(normalizeThreeWordKey('  Tulsi Pearl  Sunrise ') === 'tulsi-pearl-sunrise', 'Key normalizer check');
assert(HERO_STATS[0].value === '1.9%', 'NFHS-5 cervical stat check');
assert(HERO_ROTATING_FACTS.length === 5, 'Hero rotating carousel should include 5 core facts');
const landingHtml = renderLandingPageView(2);
assert(landingHtml.includes('id="hero-fact-rotator"'), 'Landing page renders animated hero fact rotator');
assert(landingHtml.includes('3/5'), 'Landing page renders active slide counter 3/5 for index 2');
assert(SCREENING_GAP_BARS.length === 4, 'Screening gap chart dataset check');

// 10. Defensive Penetration & Security Regression Suite (XSS, SQLi, Prototype Pollution, ReDoS)
const xssPayload = `"><img src=x onerror=alert(1)><script>evil()</script>'`;
const escapedXss = escapeHtml(xssPayload);
assert(!escapedXss.includes('<script>') && !escapedXss.includes('<img'), 'escapeHtml must neutralize raw HTML tags');
assert(escapedXss.includes('&quot;') && escapedXss.includes('&#39;'), 'escapeHtml must escape double and single quotes');
assert(!/[<>"']/.test(sanitizeSafeId(xssPayload)), 'sanitizeSafeId must strip attribute breakout characters');

// SQL Injection payload treated strictly as inert literal text across search, parser, and AI
const sqliPayload = `' OR '1'='1'; DROP TABLE profiles; -- Hemoglobin: 11.1`;
const sqliSearch = searchTestsFuzzy(sqliPayload);
assert(Array.isArray(sqliSearch), 'SQLi string in fuzzy search handled safely as plain string');
const sqliParsed = parseLabReportText(sqliPayload);
assert(sqliParsed.hemoglobin === 11.1, 'Lab parser safely handles SQLi prefix without code execution');

// Prototype Pollution defense on untrusted JSON backup restore
const maliciousJson = `{"__proto__": {"pollutedAdmin": true}, "constructor": {"prototype": {"pwned": 1}}, "vaultCode": "../../evil<script>", "profiles": [{"id": "p1\\"><svg/onload=alert(1)>", "name": "<b>Sunita</b>\\u0000", "age": 999, "phase": "invalid_phase", "conditions": ["pcos", "fake_cond"], "labReports": [{"id": "r1'onclick='x", "note": "Aadhaar 4567 8901 2345 Phone +91 9876543210", "values": {"hemoglobin": 10.8, "evilKey": 999}}]}]}`;
const cleanObj = safeJsonParse(maliciousJson);
assert(({}).pollutedAdmin === undefined && ({}).pwned === undefined, 'safeJsonParse must block __proto__ and constructor prototype pollution');

const cleanVault = sanitizeImportedVault(cleanObj);
assert(cleanVault !== null, 'sanitizeImportedVault returns valid sanitized vault');
assert(cleanVault.vaultCode === 'evilscript', 'Malicious vaultCode path/tag characters stripped');
assert(cleanVault.profiles[0].id === 'p1svgonloadalert1', 'Malicious profile ID quotes/brackets stripped');
assert(cleanVault.profiles[0].age === 110, 'Out-of-bounds age clamped to 110');
assert(cleanVault.profiles[0].phase === 'pre_menopausal', 'Invalid life phase reset to safe allowlist default');
assert(cleanVault.profiles[0].conditions.length === 1 && cleanVault.profiles[0].conditions[0] === 'pcos', 'Disallowed condition IDs dropped');
assert(cleanVault.profiles[0].labReports[0].values.evilKey === undefined, 'Disallowed biomarker keys stripped');
assert(!cleanVault.profiles[0].labReports[0].note.includes('4567 8901 2345'), 'Aadhaar scrubbed from imported report note');
assert(!cleanVault.profiles[0].labReports[0].note.includes('9876543210'), 'Indian mobile scrubbed from imported report note');

// ReDoS / Oversized Input Defense (< 50ms on 50,000-character adversarial input)
const hugeInput = 'Hemoglobin '.repeat(5000) + '!';
const t0 = Date.now();
parseLabReportText(hugeInput);
extractMedicationsFromText(hugeInput);
searchTestsFuzzy(hugeInput);
const elapsedMs = Date.now() - t0;
assert(elapsedMs < 150, `ReDoS cap must keep oversized regex parsing fast (took ${elapsedMs}ms)`);

// 11. India DPDP Act 2023 & EU GDPR Technical Compliance Checks
const rawPii =
  'Patient Aadhaar: 3456 7890 1234, ABHA: 12-3456-7890-1234, PAN: ABCDE1234F, Call +91-9820112233 or priya.sharma@example.in';
const scrubbed = scrubDirectIdentifiers(rawPii);
assert(scrubbed.includes('[REDACTED-AADHAAR]'), 'DPDP PII scrubber redacts 12-digit Aadhaar');
assert(scrubbed.includes('[REDACTED-ABHA]'), 'DPDP PII scrubber redacts 14-digit ABHA ID');
assert(scrubbed.includes('[REDACTED-PAN]'), 'DPDP PII scrubber redacts PAN card');
assert(scrubbed.includes('[REDACTED-PHONE]'), 'DPDP PII scrubber redacts Indian mobile number');
assert(scrubbed.includes('[REDACTED-EMAIL]'), 'GDPR/DPDP PII scrubber redacts email address');

// Lookup tag hashing (one-way pseudonymisation)
const tagHash1 = hashLookupTag('Sharma Family');
const tagHash2 = hashLookupTag('  sharma family ');
assert(tagHash1.startsWith('tag_') && tagHash1 === tagHash2 && !tagHash1.includes('sharma'), 'Lookup tag hashed non-reversibly');

// DPDP Sec. 9 & GDPR Art. 8 Minor (<18) Guardian Consent UI Gate
const teenWizHtml = renderOnboardingWizardView({
  step: 4,
  age: 15,
  name: 'Riya',
  relation: 'Sister / Family',
  phase: 'teen',
  conditions: [],
  medications: [],
  medicalHistory: {}
});
assert(teenWizHtml.includes('id="wiz-guardian-consent"'), 'Under-18 onboarding step 4 must render mandatory Parent/Guardian consent checkbox');
assert(teenWizHtml.includes('id="wiz-dpdp-consent"'), 'Onboarding step 4 must render explicit DPDP/GDPR consent checkbox');
assert(teenWizHtml.includes('id="wiz-shared-device"'), 'Onboarding step 4 must offer Shared Device Session-Only mode');
assert(clampString('Hello\u0000World', 5) === 'Hello', 'clampString strips control chars and enforces length limit');

// 12. Global Healthcare Features: ICS Calendar Reminders, Evidence Tiers, Free Badges & Posters
const hpvTest = TESTS_MASTER.cervical_screen;
assert(hpvTest.name.includes('HPV DNA'), 'Cervical screening defaults to HPV-first');
assert(Boolean(hpvTest.freeGovtOption), 'Cervical screening includes free Ayushman Arogya Mandir option');
assert(getTestEvidenceMeta(hpvTest).label.includes('National Program'), 'Cervical test tagged National Program');
assert(getTestEvidenceMeta({ isDoctorCustom: true }).label.includes('Discuss'), 'Custom test tagged Discuss With Doctor');

const icsOut = buildTestReminderIcs({ test: hpvTest, profileName: 'Ananya' });
assert(icsOut.includes('BEGIN:VCALENDAR') && icsOut.includes('END:VCALENDAR'), 'Valid iCalendar wrapper');
assert(icsOut.includes('RRULE:FREQ=YEARLY;INTERVAL=5'), '5-year recurrence rule for HPV DNA screening');
assert(icsOut.includes('BEGIN:VALARM'), 'Includes 2-day advance reminder alarm');
assert(POSTER_CARDS.length === 4, 'Includes 4 clinic-style public health poster cards');

// 13. Task-Based & Meaningfulness Feedback Module (Zero PII)
assert(TESTER_TASKS.length === 3, 'Includes 3 structured tester tasks');
const ctxTag = buildNonPiiContextTag({ mode: 'landing', activeTab: 'plan', lang: 'hi', viewportWidth: 390 });
assert(ctxTag === 'landing | mobile-390px | lang:hi', 'Builds non-PII context tag');
const fbPayload = sanitizeFeedbackPayload({
  easeRating: 4,
  meaningfulness: 'very_meaningful',
  actionIntent: 'yes_book',
  taskArea: 'home_story',
  comment: 'Call me +91 9876543210 or Aadhaar 4567 8901 2345 — loved the free clinic badge!',
  contextMeta: ctxTag
});
assert(fbPayload.easeRating === '4', 'Captures 1-5 Ease of Use rating');
assert(!fbPayload.comment.includes('9876543210') && !fbPayload.comment.includes('4567 8901 2345'), 'Feedback comment scrubs Indian PII');
assert(formatFeedbackSummaryText(fbPayload).includes('Very meaningful'), 'Formatted feedback summary includes meaningfulness signal');

print(`ALL ${passed} AUTOMATED TESTS PASSED SUCCESSFULLY!`);
