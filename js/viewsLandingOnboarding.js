// Swasth Sakhi: First-Page Story + 4-Step Clinical Profile Questionnaire
import { LIFE_PHASES, CONDITIONS_CATALOG } from './clinicalData.js';
import { MEDICATION_CLASSES } from './medicationsEngine.js';
import { HERO_ROTATING_FACTS, HERO_STATS, SCREENING_GAP_BARS } from './statsData.js';
import { escapeHtml } from './viewsPlan.js';

export function renderLandingPageView(activeFactIdx = 0) {
  const totalFacts = HERO_ROTATING_FACTS.length;
  const safeIdx = ((Number(activeFactIdx) || 0) % totalFacts + totalFacts) % totalFacts;

  const segButtonsHtml = HERO_ROTATING_FACTS.map((f, idx) => {
    const stateCls = idx === safeIdx ? 'is-active' : idx < safeIdx ? 'is-past' : '';
    return `
      <button
        type="button"
        class="hero-seg-btn ${stateCls}"
        data-action="pick-hero-fact"
        data-fact-idx="${idx}"
        aria-label="Show fact ${idx + 1}: ${escapeHtml(f.statPill)}"
      >
        <span class="hero-seg-track"><span class="hero-seg-fill"></span></span>
      </button>
    `;
  }).join('');

  const slidesHtml = HERO_ROTATING_FACTS.map((f, idx) => {
    const isActive = idx === safeIdx;
    const headingTag = idx === 0 ? 'h1' : 'div';
    const headingRole = idx === 0 ? '' : ' role="heading" aria-level="1"';
    return `
      <div class="hero-fact-slide ${isActive ? 'is-active' : ''}" data-slide-idx="${idx}" aria-hidden="${isActive ? 'false' : 'true'}">
        <div class="hero-slide-meta">
          <span class="hero-slide-kicker">${escapeHtml(f.kicker)}</span>
          <span class="hero-slide-pill">${escapeHtml(f.statPill)}</span>
        </div>
        <${headingTag} class="hero-headline"${headingRole}>
          ${escapeHtml(f.headline)}
        </${headingTag}>
        <p class="hero-lead">
          ${escapeHtml(f.sublead)}
        </p>
      </div>
    `;
  }).join('');
  const gapBarsHtml = SCREENING_GAP_BARS.map(
    (item) => `
      <div style="margin-top:12px;">
        <div style="display:flex;justify-content:space-between;font-size:0.82rem;font-weight:700;margin-bottom:4px;gap:8px;">
          <span>${escapeHtml(item.label)}</span>
          <span style="color:var(--plum-800);flex-shrink:0;">India: ${item.screenedPct}% <span style="color:var(--text-muted);font-weight:500;">(Goal ${item.targetPct}%)</span></span>
        </div>
        <div class="progress-track" style="height:10px;background:#f4e6e9;">
          <div class="progress-fill" style="width:${Math.max(2.5, item.screenedPct)}%"></div>
        </div>
      </div>
    `
  ).join('');

  return `
    <div class="stack" style="gap:28px;">
      <!-- HERO SECTION -->
      <section class="landing-hero">
        <div>
          <div class="hero-fact-rotator" id="hero-fact-rotator" aria-roledescription="carousel" aria-label="Key Indian women's preventive health facts">
            <div class="hero-rotator-controls">
              <div class="hero-seg-group" role="tablist" aria-label="Choose health fact">
                ${segButtonsHtml}
              </div>
              <div class="hero-nav-Cluster">
                <button type="button" class="hero-arrow-btn" data-action="prev-hero-fact" aria-label="Previous fact">‹</button>
                <span class="hero-slide-counter" id="hero-slide-counter">${safeIdx + 1}/${totalFacts}</span>
                <button type="button" class="hero-arrow-btn" data-action="next-hero-fact" aria-label="Next fact">›</button>
              </div>
            </div>

            <div class="hero-slides-stage" aria-live="polite">
              ${slidesHtml}
            </div>
          </div>

          <p class="body-sm" style="margin-top:12px;font-weight:650;color:var(--plum-900);">
            Swasth Sakhi brings scattered lab tests, prescriptions, and age-wise checkups into one clear, private care plan for yourself or the women in your family.
          </p>
          <div class="hero-cta-row">
            <button type="button" class="btn btn-primary btn-lg" data-action="start-onboarding">
              Start Health Profile →
            </button>
            <button type="button" class="btn btn-secondary btn-lg" data-action="enter-demo-mode">
              Try Live Demo (Maa &amp; Ananya)
            </button>
          </div>
          <div class="body-xs" style="margin-top:14px;">
            ✓ Free ($0) &amp; no login required &nbsp;•&nbsp; ✓ Reads lab reports &amp; prescriptions &nbsp;•&nbsp; ✓ 22 Indian languages
          </div>
        </div>

        <div class="hero-image-card">
          <img src="./assets/hero-women.jpg" alt="Three generations of Indian women smiling together" />
          <div class="hero-image-caption">
            <span>Personalised from Teenage (13+) to Senior Years (65+)</span>
            <span class="badge badge-home">FOGSI &amp; ICMR Aligned</span>
          </div>
        </div>
      </section>

      <!-- CORE PILLARS: WHY WE BUILT THIS • WHO THIS IS FOR • WHAT TO DO NEXT -->
      <section class="how-grid">
        <div class="card" style="border-top:4px solid var(--plum-800);">
          <div class="eyebrow">1. Why We Built This</div>
          <h2 class="h2" style="margin-top:4px;">Designed for Indian Biology &amp; Real Lab Access</h2>
          <p class="body-sm" style="margin-top:8px;">
            Most health apps copy Western clinical timelines, assuming menopause happens at 51 or 52, using BMI 25 cutoffs, and expecting a GP referral before every routine blood test.
          </p>
          <p class="body-xs" style="margin-top:8px;">
            Indian women’s biology and healthcare work differently: natural menopause arrives closer to <strong>46.2 years</strong>, metabolic risk rises from <strong>BMI 23</strong>, and vegetarian diets make low Ferritin and B12 common. Swasth Sakhi aligns checks to Indian guidelines and clearly separates walk-in home blood draws from clinic scans.
          </p>
        </div>

        <div class="card" style="border-top:4px solid var(--rose-600);">
          <div class="eyebrow">2. Who This Is For</div>
          <h2 class="h2" style="margin-top:4px;">Women &amp; Families Across Every Stage</h2>
          <ul style="margin-top:10px;padding-left:16px;display:flex;flex-direction:column;gap:7px;font-size:0.83rem;color:var(--text-secondary);">
            <li><strong>Sons &amp; Daughters</strong> keeping track of yearly checkups, bone and heart scans, and prescriptions for Moms, Aunts, and Grandmothers (45 to 80+).</li>
            <li><strong>Women in their 20s to 40s</strong> tracking menstrual health, PCOS, thyroid, pregnancy planning, antenatal care, or perimenopause.</li>
            <li><strong>Teens &amp; Parents (13 to 19)</strong> catching low iron or B12 early and planning timely HPV vaccination (<em>Cervavac</em>).</li>
          </ul>
        </div>

        <div class="card card-subtle" style="border-top:4px solid var(--teal-600);display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
          <div>
            <div class="eyebrow" style="color:var(--teal-700);">3. What To Do Next</div>
            <h2 class="h2" style="margin-top:4px;">Three Simple Steps</h2>
            <ol style="margin-top:10px;padding-left:18px;display:flex;flex-direction:column;gap:7px;font-size:0.83rem;color:var(--text-main);">
              <li><strong>Answer a 2-minute health profile:</strong> Share age, life stage, cycle or pregnancy history, and family risk.</li>
              <li><strong>Scan prescriptions &amp; reports:</strong> Take a photo or select a PDF to pull out medicines and test numbers (the file is deleted right after).</li>
              <li><strong>Follow your yearly plan:</strong> Track due dates and ask Sakhi AI to explain your lab results in simple words.</li>
            </ol>
          </div>
          <button type="button" class="btn btn-primary btn-block" data-action="start-onboarding">
            Begin Step 1: Build Profile →
          </button>
        </div>
      </section>

      <!-- 4 BIG SCANNABLE NUMBERS -->
      <section>
        <div style="margin-bottom:12px;">
          <div class="eyebrow">The Numbers Behind the Gap</div>
          <h2 class="h2">What India’s National Health Data Shows</h2>
        </div>
        <div class="stat-grid-4">
          ${HERO_STATS.map(
            (s) => `
            <div class="stat-box">
              <div class="stat-number">${escapeHtml(s.value)}</div>
              <div class="stat-caption">${escapeHtml(s.label)}</div>
              <div class="body-xs" style="margin-top:4px;">${escapeHtml(s.sub)}</div>
              <div class="stat-source">${escapeHtml(s.source)}</div>
            </div>
          `
          ).join('')}
        </div>
      </section>

      <!-- 2 VISUAL INSIGHT CARDS -->
      <section class="stats-two-col">
        <div class="card">
          <div class="eyebrow">Preventive Screening Deficit</div>
          <h3 class="h2" style="margin-top:2px;">Actual Screening vs. Recommended Targets</h3>
          <p class="body-sm" style="margin-top:4px;">
            Cervical cell changes, early breast lumps, and bone thinning are far easier to treat when caught early, yet routine screening in India stays below 2%.
          </p>
          <div style="margin-top:8px;">${gapBarsHtml}</div>
        </div>

        <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
          <div>
            <div class="eyebrow">Symptom + Screening Awareness</div>
            <h3 class="h2" style="margin-top:2px;">Why Post-Menopausal Spotting &amp; Bone Scans Need Early Attention</h3>
            <p class="body-sm" style="margin-top:6px;">
              Annual blood work alone does not catch every condition. Knowing key warning signs, such as <strong>any bleeding 12 months or more after menopause</strong>, helps families act promptly without panic.
            </p>
            <div class="grid-2" style="margin-top:14px;">
              <div style="background:var(--teal-50);padding:12px;border-radius:12px;border:1px solid #99f6e4;">
                <div style="font-size:1.25rem;font-weight:900;color:var(--teal-700);">75% – 90%</div>
                <div class="body-xs" style="margin-top:2px;color:#115e59;">Of post-menopausal bleeding cases turn out <strong>benign</strong> (such as simple endometrial thickening)</div>
              </div>
              <div style="background:var(--rose-50);padding:12px;border-radius:12px;border:1px solid #fecdd3;">
                <div style="font-size:1.25rem;font-weight:900;color:var(--plum-800);">10% – 25%</div>
                <div class="body-xs" style="margin-top:2px;color:var(--plum-900);">Involve uterine or cervical cancer that a timely <strong>TVS Ultrasound</strong> helps catch early</div>
              </div>
            </div>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" style="flex:1;" data-action="start-onboarding">
              Create Personalised Plan →
            </button>
            <button type="button" class="btn btn-outline" data-action="enter-demo-mode">
              Try Demo First
            </button>
          </div>
        </div>
      </section>
    </div>
  `;
}

export function renderOnboardingWizardView(wizard) {
  const step = wizard.step || 1;
  const totalSteps = 4;
  const pct = Math.round((step / totalSteps) * 100);
  const mh = wizard.medicalHistory || {};

  let stepContent = '';

  if (step === 1) {
    const relChoices = [
      { id: 'Self', icon: '🙋‍♀️', title: 'For Myself', sub: 'Personal screening, lab & prescription plan' },
      { id: 'Mother', icon: '💐', title: 'For My Mother / MIL', sub: 'Menopause, bone, heart & symptom care' },
      { id: 'Sister / Family', icon: '👭', title: 'Sister / Daughter / Family', sub: 'Teenage, reproductive or antenatal plan' }
    ];

    stepContent = `
      <div class="stack" style="gap:18px;">
        <div>
          <h1 class="h1">1. Basics, Body Metrics &amp; Diet</h1>
          <p class="body-sm" style="margin-top:4px;">Asian-Indian BMI thresholds (23+) and everyday diet help tailor iron, Vitamin B12, and blood sugar checks.</p>
        </div>

        <div class="relation-grid">
          ${relChoices
            .map(
              (rc) => `
              <button type="button" class="choice-tile ${wizard.relation === rc.id ? 'selected' : ''}" data-action="wiz-pick-relation" data-relation="${escapeHtml(rc.id)}">
                <div style="font-size:1.45rem;">${rc.icon}</div>
                <div class="h3" style="margin-top:5px;">${escapeHtml(rc.title)}</div>
                <div class="body-xs" style="margin-top:2px;">${escapeHtml(rc.sub)}</div>
              </button>
            `
            )
            .join('')}
        </div>

        <div class="grid-2 grid-2-responsive">
          <div class="field-group">
            <label class="field-label" for="wiz-name">Her Name or Nickname</label>
            <input type="text" id="wiz-name" class="input" placeholder="${wizard.relation === 'Mother' ? 'e.g. Maa, Sunita' : 'e.g. Priya, Didi'}" value="${escapeHtml(wizard.name)}" />
          </div>
          <div class="field-group">
            <label class="field-label" for="wiz-age">Current Age (Years)</label>
            <input type="number" id="wiz-age" class="input" min="12" max="105" placeholder="e.g. 54" value="${escapeHtml(wizard.age)}" />
          </div>
        </div>

        <div class="grid-2 grid-2-responsive">
          <div class="field-group">
            <label class="field-label" for="wiz-height">Height in cm (Optional)</label>
            <input type="number" id="wiz-height" class="input" min="110" max="210" placeholder="e.g. 158" value="${escapeHtml(wizard.heightCm || '')}" />
          </div>
          <div class="field-group">
            <label class="field-label" for="wiz-weight">Weight in kg (Optional)</label>
            <input type="number" id="wiz-weight" class="input" min="25" max="180" placeholder="e.g. 62" value="${escapeHtml(wizard.weightKg || '')}" />
          </div>
        </div>

        <div class="grid-2 grid-2-responsive">
          <div class="field-group">
            <label class="field-label" for="wiz-diet">Dietary Pattern (Impacts B12 &amp; Iron)</label>
            <select id="wiz-diet" class="select">
              <option value="vegetarian" ${mh.diet === 'vegetarian' ? 'selected' : ''}>Vegetarian / Lacto-Vegetarian</option>
              <option value="eggetarian" ${mh.diet === 'eggetarian' ? 'selected' : ''}>Eggetarian</option>
              <option value="non_veg" ${mh.diet === 'non_veg' ? 'selected' : ''}>Mixed / Non-Vegetarian</option>
            </select>
          </div>
          <div class="field-group">
            <label class="field-label" for="wiz-tobacco">Tobacco / Betel Nut (Paan/Supari) Exposure</label>
            <select id="wiz-tobacco" class="select">
              <option value="no" ${!mh.tobaccoBetel ? 'selected' : ''}>None</option>
              <option value="yes" ${mh.tobaccoBetel ? 'selected' : ''}>Yes (Current or Past, adds Oral Check)</option>
            </select>
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;padding-top:8px;">
          <button type="button" class="btn btn-outline" data-action="wiz-cancel">← Back</button>
          <button type="button" class="btn btn-primary" data-action="wiz-next-1">Next: Gynaec &amp; Life Stage →</button>
        </div>
      </div>
    `;
  } else if (step === 2) {
    const isPostMenoPhase = ['menopause', 'post_menopause', 'senior'].includes(wizard.phase);
    const obsSet = new Set(mh.obstetricHistory || []);

    stepContent = `
      <div class="stack" style="gap:16px;">
        <div>
          <h1 class="h1">2. Life Stage, Cycle &amp; Obstetric History</h1>
          <p class="body-sm" style="margin-top:4px;">Reproductive milestones strongly influence bone, thyroid, heart, and uterine health later in life.</p>
        </div>

        <div class="field-group">
          <label class="field-label">Current Phase of Life (Suggested for age ${escapeHtml(wizard.age)})</label>
          <div class="phase-grid">
            ${LIFE_PHASES.map(
              (lp) => `
                <button type="button" class="choice-tile ${wizard.phase === lp.id ? 'selected' : ''}" data-action="wiz-pick-phase" data-phase="${lp.id}">
                  <div style="font-size:1.3rem;">${lp.icon}</div>
                  <div style="font-size:0.83rem;font-weight:800;margin-top:4px;color:var(--text-main);">${escapeHtml(lp.label)}</div>
                  <div class="body-xs" style="margin-top:2px;">${escapeHtml(lp.ageHint)}</div>
                </button>
              `
            ).join('')}
          </div>
        </div>

        ${
          isPostMenoPhase
            ? `
          <div class="field-group">
            <label class="field-label" for="wiz-pmb">Any vaginal spotting or bleeding 12+ months after periods stopped?</label>
            <select id="wiz-pmb" class="select">
              <option value="no" ${mh.pmbHistory === 'no' || !mh.pmbHistory ? 'selected' : ''}>No post-menopausal spotting</option>
              <option value="yes_evaluated" ${mh.pmbHistory === 'yes_evaluated' ? 'selected' : ''}>Yes, evaluated by a Gynecologist (keep follow-up active)</option>
              <option value="yes_unchecked" ${mh.pmbHistory === 'yes_unchecked' ? 'selected' : ''}>Yes, not yet checked (high priority)</option>
            </select>
          </div>
        `
            : wizard.phase !== 'pregnancy'
            ? `
          <div class="field-group">
            <label class="field-label" for="wiz-cycle">Menstrual Cycle Pattern (Last 6 Months)</label>
            <select id="wiz-cycle" class="select">
              <option value="regular" ${mh.menstrualPattern === 'regular' ? 'selected' : ''}>Regular (24–35 days, moderate flow)</option>
              <option value="irregular_long" ${mh.menstrualPattern === 'irregular_long' ? 'selected' : ''}>Irregular or delayed (over 35 days apart or skipped months)</option>
              <option value="heavy_clots" ${mh.menstrualPattern === 'heavy_clots' ? 'selected' : ''}>Heavy bleeding, large clots, or lasting over 7 days</option>
              <option value="intermenstrual_spotting" ${mh.menstrualPattern === 'intermenstrual_spotting' ? 'selected' : ''}>Spotting between periods or after intercourse</option>
            </select>
          </div>
        `
            : ''
        }

        <div class="field-group">
          <label class="field-label">Past Pregnancy &amp; Pelvic Surgery History (Select any that apply)</label>
          <div class="chip-grid" id="wiz-obs-chips">
            ${[
              { id: 'gdm', label: 'Past Gestational Diabetes (Pregnancy Sugar)' },
              { id: 'preeclampsia', label: 'Past Pre-eclampsia / High BP in Pregnancy' },
              { id: 'multiparity', label: '3 or More Childbirths' },
              { id: 'hysterectomy', label: 'Prior Hysterectomy (Uterus Removed)' }
            ]
              .map(
                (o) => `
                <button type="button" class="SelectableChip ${obsSet.has(o.id) ? 'selected' : ''}" data-action="wiz-toggle-obs" data-obs-id="${o.id}">
                  ${escapeHtml(o.label)}
                </button>
              `
              )
              .join('')}
          </div>
        </div>

        <div class="grid-2 grid-2-responsive">
          <div class="field-group">
            <label class="field-label" for="wiz-last-pap">Last Cervical Screen (Pap / HPV)</label>
            <select id="wiz-last-pap" class="select">
              <option value="never" ${mh.lastPap === 'never' ? 'selected' : ''}>Never had one / Unsure</option>
              <option value="within_3y" ${mh.lastPap === 'within_3y' ? 'selected' : ''}>Within the last 3 years</option>
              <option value="over_3y" ${mh.lastPap === 'over_3y' ? 'selected' : ''}>More than 3–5 years ago</option>
            </select>
          </div>
          <div class="field-group">
            <label class="field-label" for="wiz-hpv-vax">HPV Vaccine (Cervavac / Gardasil)</label>
            <select id="wiz-hpv-vax" class="select">
              <option value="no" ${mh.hpvVaccinated === 'no' ? 'selected' : ''}>Not vaccinated / Unsure</option>
              <option value="yes" ${mh.hpvVaccinated === 'yes' ? 'selected' : ''}>Completed HPV vaccine doses</option>
            </select>
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;padding-top:8px;">
          <button type="button" class="btn btn-outline" data-action="wiz-prev" data-target="1">← Back</button>
          <button type="button" class="btn btn-primary" data-action="wiz-next-2">Next: Medical &amp; Family History →</button>
        </div>
      </div>
    `;
  } else if (step === 3) {
    const selectedSet = new Set(wizard.conditions || []);
    const famSet = new Set(mh.familyHistory || []);

    stepContent = `
      <div class="stack" style="gap:16px;">
        <div>
          <h1 class="h1">3. Medical Conditions &amp; Family Risk</h1>
          <p class="body-sm" style="margin-top:4px;">Select any known diagnoses for ${escapeHtml(wizard.name || 'her')}, along with close blood-relative history (mother, sister, father, aunt).</p>
        </div>

        <div class="field-group">
          <label class="field-label">Personal Medical History (Tap all that apply)</label>
          <div class="chip-grid">
            ${CONDITIONS_CATALOG.filter((c) => c.id !== 'vegetarian' && c.id !== 'family_cancer')
              .map(
                (c) => `
                <button type="button" class="SelectableChip ${selectedSet.has(c.id) ? 'selected' : ''}" data-action="wiz-toggle-cond" data-cond-id="${c.id}">
                  ${escapeHtml(c.label)}
                </button>
              `
              )
              .join('')}
          </div>
        </div>

        <div class="field-group">
          <label class="field-label">Close Family History (Mother, Sister, Grandmother, Father)</label>
          <div class="chip-grid">
            ${[
              { id: 'breast_ovarian_ca', label: 'Breast or Ovarian Cancer' },
              { id: 'uterine_cervical_ca', label: 'Uterine / Endometrial / Colon Cancer' },
              { id: 'early_heart', label: 'Early Heart Attack / Stroke (under 55)' },
              { id: 'diabetes', label: 'Type 2 Diabetes in Parents/Siblings' },
              { id: 'osteoporosis_fracture', label: 'Hip or Spine Fracture in Elder Parent' }
            ]
              .map(
                (f) => `
                <button type="button" class="SelectableChip ${famSet.has(f.id) ? 'selected' : ''}" data-action="wiz-toggle-fam" data-fam-id="${f.id}">
                  ${escapeHtml(f.label)}
                </button>
              `
              )
              .join('')}
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;padding-top:8px;">
          <button type="button" class="btn btn-outline" data-action="wiz-prev" data-target="2">← Back</button>
          <button type="button" class="btn btn-primary" data-action="wiz-next-3">Next: Current Medications →</button>
        </div>
      </div>
    `;
  } else {
    const medSet = new Set(wizard.medications || []);
    stepContent = `
      <form id="wiz-finish-form" class="stack" style="gap:16px;">
        <div>
          <h1 class="h1">4. Current Medications &amp; Save Option</h1>
          <p class="body-sm" style="margin-top:4px;">
            Regular medicines (like Metformin, Thyronorm, BP tablets, or acidity PPIs) often benefit from specific vitamin, kidney, or liver checks. You can also scan prescriptions on the next screen.
          </p>
        </div>

        <div class="field-group">
          <label class="field-label">Regular Medicines or Supplements Taken Currently (Optional)</label>
          <div class="chip-grid">
            ${MEDICATION_CLASSES.map(
              (m) => `
                <button type="button" class="SelectableChip ${medSet.has(m.id) ? 'selected' : ''}" data-action="wiz-toggle-med" data-med-id="${m.id}">
                  💊 ${escapeHtml(m.label)}
                </button>
              `
            ).join('')}
          </div>
        </div>

        <div class="field-group">
          <label class="field-label" for="wiz-rx-paste">Or Paste Medicine Names from a Prescription (Optional)</label>
          <input type="text" id="wiz-rx-paste" class="input" placeholder="e.g. Tab Thyronorm 50mcg, Glycomet GP1, Shelcal 500" value="${escapeHtml(wizard.rxPaste || '')}" />
        </div>

        <div style="background:var(--bg-canvas);padding:14px;border-radius:14px;border:1px solid var(--border-soft);">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div>
              <div style="font-size:0.82rem;font-weight:750;">Optional: Claim a 3-Word Sakhi Key</div>
              <div class="body-xs">Easy 3-word passphrase to switch or encrypt backups (or leave blank to stay login-free).</div>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" data-action="wiz-roll-key">🎲 Pick 3 Words</button>
          </div>
          <input type="text" id="wiz-sakhi-key" class="input notranslate" translate="no" autocomplete="off" style="margin-top:8px;" placeholder="Leave blank for login-free, or e.g. tulsi-pearl-sunrise" value="${escapeHtml(wizard.threeWordCode || '')}" />
        </div>

        ${
          Number(wizard.age) < 18
            ? `
          <div style="background:var(--rose-50);padding:12px 14px;border-radius:12px;border:1px solid #fecdd3;">
            <label style="display:flex;align-items:flex-start;gap:9px;font-size:0.8rem;color:var(--plum-900);cursor:pointer;">
              <input type="checkbox" id="wiz-guardian-consent" required style="margin-top:3px;" />
              <span><strong>Parent / Lawful Guardian Consent (India DPDP Act Sec. 9 &amp; GDPR Art. 8):</strong> Because this profile is for someone under 18 (age ${escapeHtml(wizard.age)}), I confirm I am her parent or lawful guardian creating or authorizing this local wellness plan. Zero tracking or ads are used.</span>
            </label>
          </div>
        `
            : ''
        }

        <div style="background:var(--teal-50);padding:12px 14px;border-radius:12px;border:1px solid #99f6e4;" class="stack">
          <label style="display:flex;align-items:flex-start;gap:9px;font-size:0.79rem;color:#134e4a;cursor:pointer;">
            <input type="checkbox" id="wiz-dpdp-consent" required checked style="margin-top:3px;" />
            <span><strong>Privacy &amp; Explicit Health Data Consent (DPDP Act &amp; GDPR Art. 9):</strong> I consent to processing these health details <strong>strictly on my own device</strong> to generate an educational screening schedule. Uploaded reports are never stored, no data is sent to any Swasth Sakhi server, and I can export or erase all data in one click anytime.</span>
          </label>
          <label style="display:flex;align-items:flex-start;gap:9px;font-size:0.77rem;color:#134e4a;cursor:pointer;padding-top:6px;border-top:1px dashed #99f6e4;">
            <input type="checkbox" id="wiz-shared-device" style="margin-top:2px;" />
            <span><strong>Shared Device Mode (Session Only):</strong> Keep this plan in temporary session memory only and automatically erase it when I close this browser tab.</span>
          </label>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;padding-top:6px;">
          <button type="button" class="btn btn-outline" data-action="wiz-prev" data-target="3">← Back</button>
          <button type="submit" class="btn btn-primary btn-lg">Generate Tailored Dashboard →</button>
        </div>
      </form>
    `;
  }

  return `
    <div class="wizard-wrap">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <span class="eyebrow">Step ${step} of ${totalSteps} • Clinical Profile Intake</span>
        <span class="body-xs">${pct}%</span>
      </div>
      <div class="progress-track" style="margin-bottom:18px;">
        <div class="progress-fill" style="width:${pct}%"></div>
      </div>
      <div class="wizard-card">
        ${stepContent}
      </div>
    </div>
  `;
}
