// Swasth Sakhi: Comprehensive Diagnostic Test Catalog & Typo-Tolerant Fuzzy Search
// Lets users search 100+ blood, urine, hormone, cardiac, cancer & imaging tests
// (even with common Indian abbreviations, colloquial terms, or spelling typos),
// OR add any custom doctor-prescribed test with a Frequency + Next Due Date schedule.

import { TESTS_MASTER } from './clinicalData.js';

export const FREQUENCY_OPTIONS = [
  { id: 'once', label: 'One-Time / Follow-Up Check', months: 0 },
  { id: '1m', label: 'Monthly (Every 1 Month)', months: 1 },
  { id: '3m', label: 'Quarterly (Every 3 Months)', months: 3 },
  { id: '6m', label: 'Every 6 Months (Twice a Year)', months: 6 },
  { id: '12m', label: 'Yearly (Every 12 Months)', months: 12 },
  { id: '24m', label: 'Every 2 Years', months: 24 },
  { id: '36m', label: 'Every 3 Years', months: 36 },
  { id: '60m', label: 'Every 5 Years', months: 60 }
];

// Additional doctor-ordered tests beyond routine preventive TESTS_MASTER
export const EXTENDED_DOCTOR_TESTS = [
  {
    id: 'ext_amh',
    name: 'Anti-Müllerian Hormone (AMH)',
    aliases: ['amh', 'egg count', 'ovarian reserve', 'anti mullerian', 'fertility blood test'],
    category: 'blood',
    accessTier: 'direct_home',
    inrRange: '₹1,400 – ₹2,200',
    defaultFreq: '12m',
    whereInIndia: 'Direct home sample collection or NABL lab. Can be drawn on any day of the menstrual cycle.',
    whyItMatters: 'Estimates ovarian follicle reserve when planning pregnancy, IVF, or evaluating PCOS.',
    prepNote: 'No fasting required; cycle-day independent.'
  },
  {
    id: 'ext_ca125',
    name: 'CA-125 Serum Marker',
    aliases: ['ca 125', 'ca125', 'ca-125', 'ovarian marker', 'endometriosis marker', 'ovary blood test'],
    category: 'blood',
    accessTier: 'direct_home',
    inrRange: '₹900 – ₹1,500',
    defaultFreq: '6m',
    whereInIndia: 'NABL pathology lab or home collection (always interpret alongside pelvic ultrasound with your Gynecologist).',
    whyItMatters: 'Ordered by doctors to monitor ovarian cysts, endometriosis, fibroids, or pelvic masses.',
    prepNote: 'Avoid drawing during active menstrual bleeding days, as menses naturally elevates CA-125.'
  },
  {
    id: 'ext_crp_esr',
    name: 'CRP (C-Reactive Protein) & ESR Inflammation Panel',
    aliases: ['crp', 'hs-crp', 'hscrp', 'esr', 'inflammation test', 'infection marker', 'sedimentation rate'],
    category: 'blood',
    accessTier: 'direct_home',
    inrRange: '₹400 – ₹800',
    defaultFreq: '6m',
    whereInIndia: 'Direct walk-in or morning home blood collection.',
    whyItMatters: 'Measures systemic inflammation, autoimmune flare activity, or cardiac hs-CRP risk.',
    prepNote: 'No strict fasting required unless bundled with lipids.'
  },
  {
    id: 'ext_ana_ra',
    name: 'Autoimmune Joint Panel (ANA, RA Factor, Anti-CCP)',
    aliases: ['ana', 'antinuclear antibody', 'ra factor', 'rheumatoid', 'anti ccp', 'joint pain blood test', 'lupus'],
    category: 'blood',
    accessTier: 'direct_home',
    inrRange: '₹1,200 – ₹2,500',
    defaultFreq: '12m',
    whereInIndia: 'NABL pathology lab (ask for ANA by IFA method if specified by your rheumatologist/physician).',
    whyItMatters: 'Autoimmune conditions (lupus, rheumatoid arthritis, Sjögren’s) affect women 3–9× more often than men.',
    prepNote: 'No fasting required.'
  },
  {
    id: 'ext_iron_tibc',
    name: 'Complete Iron Studies (Serum Iron, TIBC, Transferrin Saturation)',
    aliases: ['iron studies', 'tibc', 'serum iron', 'transferrin', 'fe panel', 'anaemia profile', 'anemia panel'],
    category: 'blood',
    accessTier: 'direct_home',
    inrRange: '₹550 – ₹950',
    defaultFreq: '6m',
    whereInIndia: 'Morning home sample collection or walk-in pathology lab.',
    whyItMatters: 'Distinguishes true iron-deficiency anemia from chronic inflammation anemia or thalassemia trait.',
    prepNote: 'Morning fasting draw preferred; pause iron tablets 24 hours prior if advised by doctor.'
  },
  {
    id: 'ext_folate',
    name: 'Serum Folate (Folic Acid / Vitamin B9)',
    aliases: ['folate', 'folic acid test', 'vit b9', 'vitamin b9', 'serum folic'],
    category: 'blood',
    accessTier: 'direct_home',
    inrRange: '₹650 – ₹1,100',
    defaultFreq: '12m',
    whereInIndia: 'Direct home sample collection or walk-in NABL lab.',
    whyItMatters: 'Works alongside Vitamin B12 and Iron to build healthy red blood cells and support pre-pregnancy neural development.',
    prepNote: 'Overnight fast gives the most accurate serum folate reading.'
  },
  {
    id: 'ext_homocysteine',
    name: 'Serum Homocysteine',
    aliases: ['homocysteine', 'homocystine', 'hcy', 'clot marker', 'vascular risk'],
    category: 'blood',
    accessTier: 'direct_home',
    inrRange: '₹850 – ₹1,400',
    defaultFreq: '12m',
    whereInIndia: 'Morning fasting home phlebotomy or walk-in NABL lab.',
    whyItMatters: 'Frequently elevated in Indian vegetarian diets with low B12/folate; linked to vascular risk and recurrent pregnancy loss workups.',
    prepNote: '8–10 hour overnight fast recommended.'
  },
  {
    id: 'ext_prolactin',
    name: 'Serum Prolactin (Pooled / Morning)',
    aliases: ['prolactin', 'prl', 'milk hormone', 'pituitary hormone'],
    category: 'blood',
    accessTier: 'direct_home',
    inrRange: '₹450 – ₹700',
    defaultFreq: '6m',
    whereInIndia: 'Morning sample at lab or home 2–3 hours after waking.',
    whyItMatters: 'Evaluates missed periods, PCOS look-alikes, headaches, or fertility concerns.',
    prepNote: 'Draw in a calm state 2 hours after waking; avoid strenuous exercise or breast exam the night before.'
  },
  {
    id: 'ext_estradiol_fsh',
    name: 'FSH & Estradiol (E2) Hormonal Check',
    aliases: ['fsh', 'estradiol', 'e2', 'estrogen test', 'menopause blood test', 'ovarian function'],
    category: 'blood',
    accessTier: 'direct_home',
    inrRange: '₹800 – ₹1,400',
    defaultFreq: '12m',
    whereInIndia: 'Direct home collection or NABL lab.',
    whyItMatters: 'Ordered when evaluating premature ovarian insufficiency (early menopause <40) or fertility cycle Day 2–3.',
    prepNote: 'If menstruating, usually drawn on Day 2 or Day 3 of cycle.'
  },
  {
    id: 'ext_progesterone',
    name: 'Day-21 Serum Progesterone (Ovulation Check)',
    aliases: ['progesterone', 'day 21 test', 'luteal test', 'ovulation blood test'],
    category: 'blood',
    accessTier: 'direct_home',
    inrRange: '₹500 – ₹800',
    defaultFreq: 'once',
    whereInIndia: 'Direct home sample or walk-in NABL lab.',
    whyItMatters: 'Confirms whether ovulation occurred (~7 days before expected next period).',
    prepNote: 'Timed ~7 days before your next expected period (Day 21 in a 28-day cycle).'
  },
  {
    id: 'ext_dheas_17ohp',
    name: 'DHEAS & Free Testosterone (Adrenal / Androgen Panel)',
    aliases: ['dheas', 'dhea', 'testosterone', 'androgen', 'facial hair test', 'hirsutism', '17-ohp'],
    category: 'blood',
    accessTier: 'direct_home',
    inrRange: '₹1,100 – ₹1,900',
    defaultFreq: '12m',
    whereInIndia: 'Morning home sample or NABL pathology lab.',
    whyItMatters: 'Evaluates excess androgen symptoms (chin hair, persistent adult acne, scalp hair thinning) in PCOS or adrenal conditions.',
    prepNote: 'Morning sample preferred.'
  },
  {
    id: 'ext_cortisol',
    name: '8 AM Fasting Serum Cortisol',
    aliases: ['cortisol', 'stress hormone', 'morning cortisol', 'adrenal test'],
    category: 'blood',
    accessTier: 'direct_home',
    inrRange: '₹550 – ₹850',
    defaultFreq: 'once',
    whereInIndia: 'Morning 8 AM home phlebotomy or lab draw.',
    whyItMatters: 'Checks adrenal gland hormone rhythm when ordered by an endocrinologist.',
    prepNote: 'Must be drawn strictly around 8:00 AM (unless a midnight/suppression test was specified).'
  },
  {
    id: 'ext_magnesium',
    name: 'Serum Magnesium & Electrolytes (Na, K, Cl)',
    aliases: ['magnesium', 'mg test', 'electrolytes', 'sodium potassium', 'leg cramps test'],
    category: 'blood',
    accessTier: 'direct_home',
    inrRange: '₹450 – ₹800',
    defaultFreq: '6m',
    whereInIndia: 'Direct home collection or walk-in lab.',
    whyItMatters: 'Important for women on BP diuretics, long-term acidity PPIs (Pantoprazole/Omeprazole), or experiencing muscle cramps/palpitations.',
    prepNote: 'No special prep.'
  },
  {
    id: 'ext_uric_acid',
    name: 'Serum Uric Acid',
    aliases: ['uric acid', 'urate', 'gout test', 'heel pain test'],
    category: 'blood',
    accessTier: 'direct_home',
    inrRange: '₹200 – ₹350',
    defaultFreq: '12m',
    whereInIndia: 'Direct home blood collection or any pathology lab.',
    whyItMatters: 'Uric acid levels rise naturally after menopause when estrogen’s uricosuric effect drops, contributing to joint/heel aches and metabolic risk.',
    prepNote: 'Morning fasting draw preferred.'
  },
  {
    id: 'ext_urine_culture',
    name: 'Urine Culture & Antibiotic Sensitivity',
    aliases: ['urine culture', 'urine c/s', 'uti test', 'culture sensitivity', 'burning urine test'],
    category: 'blood',
    accessTier: 'direct_home',
    inrRange: '₹550 – ₹900',
    defaultFreq: 'once',
    whereInIndia: 'Sterile sample pickup at home or lab drop-off.',
    whyItMatters: 'Identifies the exact bacteria causing recurrent UTIs before starting targeted antibiotics.',
    prepNote: 'Collect mid-stream first morning urine in a sterile sealed cup BEFORE taking any antibiotic dose.'
  },
  {
    id: 'ext_usg_abdomen',
    name: 'Ultrasound Whole Abdomen & Pelvis (USG W/A)',
    aliases: ['usg abdomen', 'ultrasound abdomen', 'sonography stomach', 'fatty liver scan', 'gallstone scan', 'kub ultrasound'],
    category: 'imaging',
    accessTier: 'diagnostic_center',
    inrRange: '₹1,100 – ₹2,200',
    defaultFreq: '12m',
    whereInIndia: 'Diagnostic radiology/imaging center (carry doctor note & photo ID).',
    whyItMatters: 'Visualizes fatty liver, gallstones (very common in Indian women 35+), kidneys, uterus, and ovaries in one scan.',
    prepNote: '6–8 hours fasting ( prevents gallbladder contraction) + drink 3–4 glasses of water 45 mins prior for a full bladder.'
  },
  {
    id: 'ext_sonomammo',
    name: 'Bilateral Breast Ultrasound (Sono-Mammography)',
    aliases: ['sonomammography', 'sono mammogram', 'breast ultrasound', 'usg breast', 'breast lump scan'],
    category: 'imaging',
    accessTier: 'diagnostic_center',
    inrRange: '₹1,200 – ₹2,400',
    defaultFreq: '12m',
    whereInIndia: 'Radiology center or women’s imaging clinic (radiation-free ultrasound ideal for women <40 or dense breasts).',
    whyItMatters: 'Differentiates benign fluid cysts or fibroadenomas from solid breast lesions without X-ray radiation.',
    prepNote: 'No fasting or special prep; wear a comfortable two-piece outfit.'
  },
  {
    id: 'ext_2d_echo',
    name: '2D Echocardiogram (Heart Ultrasound) / TMT',
    aliases: ['2d echo', 'echocardiogram', 'heart scan', 'tmt', 'treadmill test', 'stress echo', 'cardiac check'],
    category: 'imaging',
    accessTier: 'diagnostic_center',
    inrRange: '₹1,500 – ₹3,000',
    defaultFreq: '24m',
    whereInIndia: 'Cardiology clinic or diagnostic center (ask for female echo technician).',
    whyItMatters: 'Evaluates heart valve function, pumping fraction (LVEF), and post-menopausal / hypertensive cardiac strain.',
    prepNote: 'Wear walking shoes if TMT is included; carry prior ECGs.'
  },
  {
    id: 'ext_colposcopy',
    name: 'Colposcopy (Magnified Cervical Evaluation)',
    aliases: ['colposcopy', 'cervix biopsy', 'abnormal pap follow up', 'hpv positive check'],
    category: 'cervical_gynec',
    accessTier: 'rx_mandatory',
    inrRange: '₹2,000 – ₹4,500',
    defaultFreq: 'once',
    whereInIndia: 'Gynecologist / Preventive Oncology OPD.',
    whyItMatters: 'Painless magnified look at the cervix ordered when a Pap smear or HPV DNA screen needs closer confirmation.',
    prepNote: 'Schedule on non-period days; avoid vaginal creams/intercourse 48 hrs prior.'
  },
  {
    id: 'ext_endometrial_biopsy',
    name: 'Endometrial Sampling / Hysteroscopy Evaluation',
    aliases: ['endometrial biopsy', 'pipelle', 'hysteroscopy', 'd&c', 'uterus lining biopsy', 'uterine polyp check'],
    category: 'cervical_gynec',
    accessTier: 'rx_mandatory',
    inrRange: '₹3,000 – ₹12,000',
    defaultFreq: 'once',
    whereInIndia: 'Gynecologist clinic (office Pipelle) or day-care hospital unit (Hysteroscopy).',
    whyItMatters: 'Provides definitive tissue confirmation (benign hyperplasia/polyp vs. atypical cells) when post-menopausal bleeding or thickened endometrium is found.',
    prepNote: 'Follow your Gynecologist’s specific pre-procedure instructions and carry prior TVS scans.'
  },
  {
    id: 'ext_fibroscan',
    name: 'Liver FibroScan (Elastography)',
    aliases: ['fibroscan', 'liver stiffness', 'fatty liver grade', 'masld', 'nafld scan'],
    category: 'imaging',
    accessTier: 'diagnostic_center',
    inrRange: '₹1,800 – ₹3,500',
    defaultFreq: '24m',
    whereInIndia: 'Gastroenterology clinic or diagnostic center.',
    whyItMatters: 'Quantifies liver fat (CAP) and stiffness non-invasively in metabolic syndrome, PCOS, or diabetes.',
    prepNote: '3–4 hours fasting prior to scan.'
  },
  {
    id: 'ext_audiometry',
    name: 'Pure-Tone Audiometry (Hearing Check)',
    aliases: ['hearing test', 'audiometry', 'ear check', 'tinnitus test'],
    category: 'clinical_exam',
    accessTier: 'diagnostic_center',
    inrRange: '₹500 – ₹1,000',
    defaultFreq: '24m',
    whereInIndia: 'ENT / Audiology clinic.',
    whyItMatters: 'Early hearing preservation in 60+ seniors strongly supports balance, social engagement, and cognitive sharpness.',
    prepNote: 'No special preparation.'
  }
];

// Build unified searchable index across TESTS_MASTER + EXTENDED_DOCTOR_TESTS
const MASTER_ALIASES = {
  cbc_ferritin: ['cbc', 'complete blood count', 'hb', 'haemoglobin', 'hemoglobin', 'ferritin', 'feritin', 'hemogram', 'blood count'],
  tsh_screen: ['tsh', 'thyroid', 'thiroid', 't3 t4', 'ft3 ft4', 'thyroid profile'],
  thyroid_full_tpo: ['anti tpo', 'tpo antibodies', 'hashimoto', 'autoimmune thyroid'],
  hba1c_fbs: ['hba1c', 'a1c', '3 month sugar', 'fasting sugar', 'fbs', 'blood glucose', 'diabetes test', 'glycosylated'],
  fasting_insulin: ['fasting insulin', 'homa ir', 'insulin resistance', 'serum insulin'],
  lipid_profile: ['lipid', 'cholesterol', 'ldl', 'hdl', 'triglycerides', 'heart fat test'],
  vit_d: ['vitamin d', 'vit d', 'vit d3', '25 oh d', 'cholecalciferol'],
  vit_b12: ['vitamin b12', 'vit b12', 'cobalamin', 'mecobalamin', 'nerve vitamin'],
  lft_kft: ['lft', 'kft', 'rft', 'liver function', 'kidney function', 'creatinine', 'sgpt', 'sgot', 'egfr', 'urea'],
  calcium_phos_pth: ['calcium', 'serum calcium', 'phosphorus', 'alkaline phosphatase', 'pth'],
  urine_routine: ['urine routine', 'urinalysis', 'urine r/m', 'urine microscopy', 'pee test'],
  urine_microalbumin: ['microalbumin', 'uacr', 'acr', 'urine protein creatinine', 'kidney sugar leak'],
  hormone_panel_pcos: ['lh fsh', 'pcos panel', 'pcod test', 'hormone panel'],
  hplc_thalassemia: ['thalassemia', 'thalassaemia', 'hplc', 'hb electrophoresis', 'sickle cell'],
  rubella_igg: ['rubella', 'german measles', 'torch'],
  blood_group_rh: ['blood group', 'abo rh', 'rh typing'],
  sti_viral_panel: ['hbsag', 'hepatitis b', 'hepatitis c', 'vdrl', 'hiv', 'viral markers'],
  gdm_ogtt: ['ogtt', 'gtt', 'dipsi', 'glucose tolerance', 'pregnancy sugar test'],
  cervical_screen: ['pap smear', 'pap test', 'hpv dna', 'lbc', 'liquid based cytology', 'cervix test', 'cervical cancer'],
  cbe_breast: ['breast exam', 'cbe', 'clinical breast'],
  mammogram_breast: ['mammogram', 'mammography', 'mamogram', 'breast xray', '3d tomosynthesis'],
  dexa_bone: ['dexa', 'dxa', 'bmd', 'bone density', 'osteoporosis scan', 'bone mineral'],
  pelvic_tvs_usg: ['tvs', 'transvaginal', 'pelvic ultrasound', 'usg pelvis', 'uterus scan', 'endometrial thickness'],
  bp_cardiac: ['ecg', 'ekg', 'electrocardiogram', 'blood pressure'],
  hpv_vaccine: ['cervavac', 'gardasil', 'hpv vaccine', 'cervical vaccine'],
  eye_dental: ['eye check', 'glaucoma', 'retina', 'fundus', 'dental scaling']
};

export function getUnifiedTestCatalog() {
  const list = [];
  for (const t of Object.values(TESTS_MASTER)) {
    list.push({
      id: t.id,
      name: t.name,
      aliases: MASTER_ALIASES[t.id] || [],
      category: t.category,
      accessTier: t.accessTier,
      inrRange: t.inrRange,
      defaultFreq: '12m',
      whereInIndia: t.whereInIndia,
      whyItMatters: t.whyItMatters,
      prepNote: t.prepNote,
      isMaster: true
    });
  }
  for (const ext of EXTENDED_DOCTOR_TESTS) {
    list.push({ ...ext, isMaster: false });
  }
  return list;
}

// Lightweight Levenshtein edit distance for typo tolerance ("feritin" -> "ferritin", "mamogram" -> "mammogram")
function editDistance(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  if (Math.abs(a.length - b.length) > 4) return 9;

  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  const curr = new Array(b.length + 1);

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
  }
  return prev[b.length];
}

function norm(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function searchTestsFuzzy(query, limit = 7) {
  const catalog = getUnifiedTestCatalog();
  const q = norm(String(query || '').slice(0, 120));
  if (!q) return catalog.slice(0, limit);

  const qTokens = q.split(' ').filter(Boolean);
  const scored = [];

  for (const item of catalog) {
    const nameNorm = norm(item.name);
    const aliasList = (item.aliases || []).map(norm);
    const allWords = (nameNorm + ' ' + aliasList.join(' ')).split(' ').filter(Boolean);

    let score = 0;

    // Exact or prefix match on alias or name
    if (nameNorm === q || aliasList.includes(q)) score += 120;
    else if (nameNorm.startsWith(q) || aliasList.some((al) => al.startsWith(q))) score += 90;
    else if (nameNorm.includes(q) || aliasList.some((al) => al.includes(q))) score += 70;

    // Token-level typo-tolerant matching
    for (const qt of qTokens) {
      if (qt.length < 2) continue;
      let bestTokenScore = 0;
      for (const w of allWords) {
        if (w === qt) {
          bestTokenScore = Math.max(bestTokenScore, 40);
        } else if (w.startsWith(qt) || (qt.length >= 4 && w.includes(qt))) {
          bestTokenScore = Math.max(bestTokenScore, 28);
        } else if (qt.length >= 4 && w.length >= 4) {
          const dist = editDistance(qt, w);
          const allowed = qt.length >= 7 ? 2 : 1;
          if (dist <= allowed) {
            bestTokenScore = Math.max(bestTokenScore, 24 - dist * 5);
          }
        }
      }
      score += bestTokenScore;
    }

    if (score > 0) {
      scored.push({ item, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.item);
}

export function computeDefaultNextDueDate(freqId, fromDateStr = null) {
  const opt = FREQUENCY_OPTIONS.find((f) => f.id === freqId) || FREQUENCY_OPTIONS[3];
  let base;
  if (fromDateStr && /^\d{4}-\d{2}-\d{2}$/.test(fromDateStr)) {
    const [y, m, d] = fromDateStr.split('-').map(Number);
    base = new Date(Date.UTC(y, m - 1, d));
  } else {
    const now = new Date();
    base = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  }
  if (opt.months === 0) {
    base.setUTCDate(base.getUTCDate() + 14);
  } else {
    base.setUTCMonth(base.getUTCMonth() + opt.months);
  }
  return base.toISOString().slice(0, 10);
}
