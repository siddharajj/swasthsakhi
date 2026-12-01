import { LIFE_PHASES, TESTS_MASTER, buildPersonalizedPlan } from '../js/clinicalData.js';
import { analyzeReportValues, parseLabReportText } from '../js/analyzerEngine.js';
import { searchTestsFuzzy, computeDefaultNextDueDate, getUnifiedTestCatalog } from '../js/testCatalogSearch.js';
import { extractMedicationsFromText } from '../js/medicationsEngine.js';
import { generateSakhiReply } from '../js/sakhiAi.js';
import { INDIAN_LANGUAGES, tUI } from '../js/i18n.js';
import { generateThreeWordKey, normalizeThreeWordKey } from '../js/vault.js';
import { HERO_STATS, SCREENING_GAP_BARS } from '../js/statsData.js';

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
assert(SCREENING_GAP_BARS.length === 4, 'Screening gap chart dataset check');

print(`ALL ${passed} AUTOMATED TESTS PASSED SUCCESSFULLY!`);
