// Swasth Sakhi: Prescription Reader & Medication-Aware Tailoring Engine
// Recognizes common Indian prescription brand names & generic molecules,
// highlights strictly non-medical nutrient/timing/monitoring considerations,
// and links relevant monitoring checks into the user's personalised care plan.
// Never tells a user to start, stop, or alter any doctor-prescribed medication.

export const MEDICATION_CLASSES = [
  {
    id: 'med_thyroid',
    label: 'Levothyroxine (Thyronorm / Eltroxin / Lethyrox)',
    patterns: [/\bthyronorm\b/i, /\beltroxin\b/i, /\blevothyroxine\b/i, /\blethyrox\b/i, /\bthyrox\b/i],
    addedTests: ['tsh_screen', 'lipid_profile', 'vit_d'],
    wellnessNote:
      'Thyroid tablets absorb best first thing in the morning with plain water (30–45 mins before tea/breakfast), kept at least 4 hours apart from Iron or Calcium supplements.',
    monitoringWhy: 'Tracks TSH every 6–12 months (or 6 weeks after a doctor changes strength).'
  },
  {
    id: 'med_metformin',
    label: 'Metformin (Glycomet / Glucophage / Obimet / Gluconorm)',
    patterns: [/\bmetformin\b/i, /\bglycomet\b/i, /\bglucophage\b/i, /\bobimet\b/i, /\bgluconorm\b/i, /\bistamet\b/i, /\bgalvus\s*met\b/i],
    addedTests: ['hba1c_fbs', 'vit_b12', 'lft_kft'],
    wellnessNote:
      'Long-term Metformin use can gradually reduce intestinal Vitamin B12 absorption, checking Serum B12 annually helps prevent hidden fatigue or tingling feet.',
    monitoringWhy: 'Adds annual Vitamin B12 + HbA1c + Kidney eGFR monitoring.'
  },
  {
    id: 'med_other_diabetes',
    label: 'Other Diabetes Medicines (Glimestar / Jardiance / Dapagliflozin / Insulin)',
    patterns: [/\bglimepiride\b/i, /\bglimestar\b/i, /\bamaryl\b/i, /\bdapagliflozin\b/i, /\bempagliflozin\b/i, /\bjardiance\b/i, /\bforxiga\b/i, /\bsitagliptin\b/i, /\bjanuvia\b/i, /\bvildagliptin\b/i],
    addedTests: ['hba1c_fbs', 'urine_microalbumin', 'urine_routine', 'lft_kft', 'eye_dental'],
    wellnessNote:
      'Certain SGLT2 sugar medicines clear excess glucose via urine, good hydration and hygiene help avoid urinary/yeast irritation.',
    monitoringWhy: 'Adds HbA1c, Urine Routine + Microalbumin (uACR), Kidney panel, and annual Retinal check.'
  },
  {
    id: 'med_bp',
    label: 'Blood Pressure Medicines (Telma / Amlokind / Stamlo / Losar / Concor)',
    patterns: [/\btelma\b/i, /\btelmisartan\b/i, /\bamlodipine\b/i, /\bamlokind\b/i, /\bstamlo\b/i, /\blosartan\b/i, /\blosar\b/i, /\bolmesartan\b/i, /\bolmezest\b/i, /\bbisoprolol\b/i, /\bconcor\b/i, /\bmetoprolol\b/i, /\bmetolar\b/i, /\bcilacar\b/i, /\bcilnidipine\b/i],
    addedTests: ['bp_cardiac', 'lft_kft', 'urine_microalbumin'],
    wellnessNote:
      'Keep a calm home upper-arm BP log and check Kidney/Electrolytes (Sodium, Potassium, Creatinine) yearly with your physician.',
    monitoringWhy: 'Adds annual Kidney/Electrolyte panel, Urine Microalbumin, and ECG.'
  },
  {
    id: 'med_statin',
    label: 'Cholesterol Statins (Atorva / Rosuvas / Lipitor / Storvas)',
    patterns: [/\batorva\b/i, /\batorvastatin\b/i, /\brosuvas\b/i, /\brosuvastatin\b/i, /\bstorvas\b/i, /\btonact\b/i, /\bcrestor\b/i],
    addedTests: ['lipid_profile', 'lft_kft', 'hba1c_fbs'],
    wellnessNote:
      'Statins protect heart arteries; doctors periodically check Lipid targets alongside baseline Liver Enzymes (SGPT/SGOT) and HbA1c.',
    monitoringWhy: 'Adds annual Lipid Profile, Liver Function (LFT), and HbA1c.'
  },
  {
    id: 'med_ppi',
    label: 'Regular Acidity / PPI Tablets (Pan-40 / Pantocid / Omez / Razo)',
    patterns: [/\bpan[\s\-]?40\b/i, /\bpantocid\b/i, /\bpantoprazole\b/i, /\bomez\b/i, /\bomeprazole\b/i, /\brazo\b/i, /\brabeprazole\b/i, /\bsompraz\b/i, /\besomeprazole\b/i],
    addedTests: ['vit_b12', 'cbc_ferritin', 'dexa_bone'],
    wellnessNote:
      'Stomach acid helps unlock Vitamin B12, Iron, Magnesium, and Calcium from food, long-term daily PPI use makes checking these stores with your doctor helpful.',
    monitoringWhy: 'Flags Vitamin B12, Ferritin, and bone health (DEXA if midlife+) review.'
  },
  {
    id: 'med_hormone_ocp',
    label: 'Hormonal / Cycle / Menopause Therapy (Duphaston / Krimson / Yasmin / Susten / HRT)',
    patterns: [/\bduphaston\b/i, /\bdydrogesterone\b/i, /\bkrimson\b/i, /\byasmin\b/i, /\bnovelon\b/i, /\bovral\b/i, /\bsusten\b/i, /\bprogesterone\b/i, /\bprimolut\b/i, /\bnorethisterone\b/i, /\bevalon\b/i, /\bpremarin\b/i, /\bestradiol\b/i],
    addedTests: ['bp_cardiac', 'lipid_profile', 'lft_kft', 'cbe_breast'],
    wellnessNote:
      'While on hormonal or menopausal therapy, keep routine blood pressure, breast, and scheduled gynecologist reviews up to date.',
    monitoringWhy: 'Ensures BP, Lipid, Liver, and breast checkups stay on schedule.'
  },
  {
    id: 'med_iron',
    label: 'Iron & Folic Acid Supplements (Orofer-XT / Autrin / Livogen / Dexorange)',
    patterns: [/\borofer\b/i, /\bautrin\b/i, /\blivogen\b/i, /\bdexorange\b/i, /\bferrous\b/i, /\bferium\b/i, /\bhefer\b/i, /\bfolvite\b/i],
    addedTests: ['cbc_ferritin'],
    wellnessNote:
      'Take iron away from chai/coffee and away from calcium tablets (Shelcal) so absorption isn’t blocked; recheck CBC + Ferritin after 8–12 weeks as advised by your doctor.',
    monitoringWhy: 'Tracks CBC + Serum Ferritin response.'
  },
  {
    id: 'med_calcium_vitd',
    label: 'Calcium & Vitamin D3 (Shelcal / Cipcal / Gemcal / Uprise-D3 / Arachitol)',
    patterns: [/\bshelcal\b/i, /\bcipcal\b/i, /\bgemcal\b/i, /\buprise[\s\-]?d3\b/i, /\barachitol\b/i, /\bcalcirol\b/i, /\bcholecalciferol\b/i, /\btayo\b/i],
    addedTests: ['vit_d', 'calcium_phos_pth'],
    wellnessNote:
      'Take calcium with meals (or after dinner for citrate/carbonate per label) and avoid continuing high-dose weekly 60,000 IU Vitamin D sachets indefinitely without rechecking 25-OH Vitamin D.',
    monitoringWhy: 'Monitors 25-OH Vitamin D & Serum Calcium.'
  },
  {
    id: 'med_blood_thinner',
    label: 'Antiplatelet / Blood Thinners (Ecosprin / Clopilet / Acitrom / Eliquis)',
    patterns: [/\becosprin\b/i, /\baspirin\b/i, /\bclopidogrel\b/i, /\bclopilet\b/i, /\bdeplatt\b/i, /\bacitrom\b/i, /\bwarfarin\b/i, /\beliquis\b/i, /\bapixaban\b/i],
    addedTests: ['cbc_ferritin', 'lft_kft'],
    wellnessNote:
      'Always mention blood thinners before any dental work, biopsy, or surgery, and report any unusual bruising, dark stools, or heavy bleeding promptly.',
    monitoringWhy: 'Monitors Hemoglobin/Platelets (CBC) and Kidney function.'
  }
];

export function extractMedicationsFromText(rawText) {
  const text = String(rawText || '').slice(0, 12000);
  const matchedIds = new Set();

  for (const med of MEDICATION_CLASSES) {
    if (med.patterns.some((rx) => rx.test(text))) {
      matchedIds.add(med.id);
    }
  }

  // Also extract raw Rx lines starting with Tab / Cap / Syp / Inj for custom medication display
  const rawLines = [];
  const lineRx = /\b(?:tab\.?|cap\.?|syp\.?|inj\.?|sachet)\s+([a-z0-9\-\s]{3,32})/gi;
  let m;
  while ((m = lineRx.exec(text)) !== null) {
    const cleaned = m[0].replace(/\s+/g, ' ').trim();
    if (cleaned && rawLines.length < 12 && !rawLines.includes(cleaned)) {
      rawLines.push(cleaned);
    }
  }

  return {
    matchedClassIds: Array.from(matchedIds),
    detectedRxLines: rawLines
  };
}

export function getMedicationInsightsForProfile(profile) {
  const medIds = profile?.medications || [];
  return medIds
    .map((id) => MEDICATION_CLASSES.find((m) => m.id === id))
    .filter(Boolean);
}
