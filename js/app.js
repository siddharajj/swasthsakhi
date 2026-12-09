// Swasth Sakhi: Main User Journey, Scanner Vault, Custom Test Scheduler & Sakhi AI Controller
import {
  LIFE_PHASES,
  TESTS_MASTER,
  ACCESS_TIERS_META,
  getTestEvidenceMeta,
  buildPersonalizedPlan
} from './clinicalData.js';
import { buildTestReminderIcs } from './calendarIcs.js';
import {
  TESTER_TASKS,
  EASE_RATING_OPTIONS,
  MEANINGFULNESS_OPTIONS,
  ACTION_INTENT_OPTIONS,
  TASK_AREA_OPTIONS,
  FEEDBACK_CONFIG,
  isGoogleFormConfigured,
  buildNonPiiContextTag,
  sanitizeFeedbackPayload,
  loadLocalFeedbackLog,
  exportFeedbackCsv,
  submitFeedbackToGoogleForm
} from './feedback.js';
import { HERO_ROTATING_FACTS, SHAREABLE_CARDS } from './statsData.js';
import { parseLabReportText, analyzeReportValues } from './analyzerEngine.js';
import { extractMedicationsFromText } from './medicationsEngine.js';
import {
  FREQUENCY_OPTIONS,
  getUnifiedTestCatalog,
  searchTestsFuzzy,
  computeDefaultNextDueDate
} from './testCatalogSearch.js';
import {
  readFileAsDataUrl,
  normalizeImageInMemory,
  extractTextFromPdfClientSide,
  extractTextFromImageOcrClientSide
} from './docStore.js';
import {
  loadAiConfig,
  saveAiConfig,
  isGeminiFreeActive,
  scanDocumentWithZeroCostEngine,
  getInitialSakhiGreeting,
  generateSakhiReply
} from './sakhiAi.js';
import { INDIAN_LANGUAGES, tUI, applyLanguagePreference } from './i18n.js';
import {
  loadUserVaultOrNull,
  createDemoSessionVault,
  saveVault,
  loadUIPrefs,
  saveUIPrefs,
  generateThreeWordKey,
  suggestPhaseForAge,
  createPersonalVaultFromOnboarding,
  signInExistingVault,
  upgradeVaultWithSakhiKey,
  clearActiveSessionToLanding,
  listSavedVaultSummaries
} from './vault.js';
import {
  renderLandingPageView,
  renderOnboardingWizardView
} from './viewsLandingOnboarding.js';
import {
  escapeHtml,
  renderCareDashboardView,
  renderChecklistTimelineView,
  renderAccountAndProfilesSheet,
  renderSignInSheet,
  renderProfileEditorSheet
} from './viewsPlan.js';
import {
  renderLabAnalyzerView,
  renderStatsAwarenessView
} from './viewsAnalyzerStats.js';
import {
  renderReportsAndRxVaultView,
  renderAddDoctorTestSheet,
  renderTestSuggestionRows,
  renderSakhiAiChatSheet,
  renderFreeAiSettingsSheet,
  renderMedicationsEditorSheet
} from './viewsDocsAndAi.js';
import {
  MAX_BACKUP_BYTES,
  MAX_TEXT_PASTE_CHARS,
  MAX_CHAT_CHARS,
  clampString,
  scrubDirectIdentifiers,
  safeJsonParse,
  sanitizeImportedVault,
  validateScanFileMagicBytes,
  isEncryptedVaultEnvelope,
  encryptVaultWithPassphrase,
  decryptVaultWithPassphrase,
  wipeAllLocalHealthData
} from './security.js';

const existingUserVault = loadUserVaultOrNull();

function defaultWizardState() {
  return {
    step: 1,
    relation: 'Self',
    name: '',
    age: 34,
    phase: 'pre_menopausal',
    heightCm: '',
    weightKg: '',
    conditions: [],
    medications: [],
    rxPaste: '',
    threeWordCode: '',
    medicalHistory: {
      diet: 'vegetarian',
      tobaccoBetel: false,
      menstrualPattern: 'regular',
      pmbHistory: 'no',
      obstetricHistory: [],
      familyHistory: [],
      lastPap: 'never',
      hpvVaccinated: 'no'
    }
  };
}

const state = {
  mode: existingUserVault ? 'dashboard' : 'landing', // 'landing' | 'onboarding' | 'dashboard'
  vault: existingUserVault || null,
  prefs: loadUIPrefs(),
  activeTab: 'plan', // 'plan' | 'checklist' | 'vault_docs' | 'analyzer' | 'stats'
  dashBatchTab: 'all',
  openRedFlagIdx: 0,
  checklistFilter: 'all',
  checklistMode: 'timeline',
  hideBioInputs: false,
  loadedReportId: null,
  draftLabValues: null,
  scanningBusy: false,
  scanningStatus: '',
  lastScanBanner: '',
  chatByProfile: {},
  guidedStepByProfile: {},
  aiBusy: false,
  heroFactIdx: 0,
  wizard: defaultWizardState()
};

function getActiveProfile() {
  if (!state.vault || !state.vault.profiles || !state.vault.profiles.length) return null;
  return (
    state.vault.profiles.find((p) => p.id === state.vault.activeProfileId) ||
    state.vault.profiles[0]
  );
}

async function refreshActiveProfileDocs() {
  // Zero-retention mode: no uploaded documents are stored anywhere.
}

function getWorkspaceTabs(lang, pendingCount) {
  return [
    {
      id: 'plan',
      label: lang === 'en' ? 'Dashboard' : tUI(lang, 'navPlan'),
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>`
    },
    {
      id: 'checklist',
      label: lang === 'en' ? 'Schedule' : tUI(lang, 'navChecklist'),
      badge: pendingCount > 0 ? pendingCount : null,
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="m9 14 2 2 4-4"/><path d="M8 2v4"/><path d="M16 2v4"/></svg>`
    },
    {
      id: 'vault_docs',
      label: lang === 'en' ? 'Scan Rx/Lab' : tUI(lang, 'navVault'),
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M12 18v-6"/><path d="M9 15h6"/></svg>`
    },
    {
      id: 'analyzer',
      label: lang === 'en' ? 'Lab Check' : tUI(lang, 'navAnalyzer'),
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M10 2v7.31"/><path d="M14 9.3V1.99"/><path d="M8.5 2h7"/><path d="M14 9.3a6.5 6.5 0 1 1-4 0"/><path d="M5.52 16h12.96"/></svg>`
    },
    {
      id: 'stats',
      label: lang === 'en' ? 'Data & Gap' : tUI(lang, 'navStats'),
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 3v18h18"/><rect x="7" y="10" width="3" height="8" rx="1"/><rect x="12" y="6" width="3" height="12" rx="1"/><rect x="17" y="13" width="3" height="5" rx="1"/></svg>`
    }
  ];
}

function showToast(msg) {
  const el = document.getElementById('app-toast');
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    el.hidden = true;
  }, 2800);
}

function openSheet(innerHtml) {
  const backdrop = document.getElementById('sheet-backdrop');
  if (!backdrop) return;
  backdrop.innerHTML = `<div class="bottom-sheet">${innerHtml}</div>`;
  backdrop.hidden = false;
  if (state.prefs.lang && state.prefs.lang !== 'en') {
    applyLanguagePreference(state.prefs.lang, { forceRetranslate: true });
  }
}

function closeSheet() {
  const backdrop = document.getElementById('sheet-backdrop');
  if (!backdrop) return;
  backdrop.hidden = true;
  backdrop.innerHTML = '';
}

function shareOrCopyText(text, toastSuccess = 'Copied to clipboard!') {
  const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
  if (navigator.share) {
    navigator.share({ text }).catch(() => {
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    });
    return;
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast(toastSuccess)).catch(() => {});
  }
  window.open(waUrl, '_blank', 'noopener,noreferrer');
}

function copyPlainText(text, label = 'Copied!') {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast(label));
  } else {
    showToast(label);
  }
}

function syncFontAndLangAttributes() {
  document.documentElement.setAttribute('data-font', state.prefs.largeText ? 'large' : 'normal');
  applyLanguagePreference(state.prefs.lang || 'en');
}

function ensureChatHistory(profile) {
  if (!state.chatByProfile[profile.id]) {
    state.chatByProfile[profile.id] = [
      {
        role: 'assistant',
        text: getInitialSakhiGreeting(profile, state.prefs.lang || 'en')
      }
    ];
  }
  return state.chatByProfile[profile.id];
}

function openSakhiChatModal() {
  const profile = getActiveProfile();
  if (!profile) return;
  const msgs = ensureChatHistory(profile);
  openSheet(renderSakhiAiChatSheet(profile, msgs, state.aiBusy));
  const scroller = document.getElementById('sakhi-chat-scroll');
  if (scroller) scroller.scrollTop = scroller.scrollHeight;
}

function renderChrome() {
  const demoSlot = document.getElementById('demo-banner-slot');
  const header = document.getElementById('app-header');
  const safety = document.getElementById('safety-strip');
  const bottomNav = document.getElementById('bottom-nav');

  const lang = state.prefs.lang || 'en';
  const langObj = INDIAN_LANGUAGES.find((l) => l.code === lang) || INDIAN_LANGUAGES[0];

  if (state.mode === 'dashboard' && state.vault && state.vault.isDemo) {
    const profile = getActiveProfile();
    demoSlot.hidden = false;
    demoSlot.innerHTML = `
      <div class="demo-banner-wrap">
        <div class="container demo-banner-inner">
          <div class="demo-switch-group">
            <span>✨ <strong>Demo Preview:</strong></span>
            ${state.vault.profiles
              .map(
                (p) => `
                <button type="button" class="demo-person-chip ${p.id === profile.id ? 'active' : ''}" data-action="select-profile" data-profile-id="${escapeHtml(p.id)}">
                  ${escapeHtml(p.name)} (${escapeHtml(p.age)})
                </button>
              `
              )
              .join('')}
          </div>
          <div style="display:flex;gap:8px;align-items:center;">
            <button type="button" class="demo-person-chip active" data-action="start-onboarding">
              Build Your Own Plan →
            </button>
            <button type="button" class="demo-person-chip" data-action="go-landing">
              Exit Demo
            </button>
          </div>
        </div>
      </div>
    `;
  } else {
    demoSlot.hidden = true;
    demoSlot.innerHTML = '';
  }

  if (state.mode !== 'dashboard' || !state.vault) {
    const savedCount = listSavedVaultSummaries().length;
    header.innerHTML = `
      <div class="container header-row">
        <button type="button" class="brand-btn" data-action="go-landing">
          <div class="brand-logo" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 3c-3 4-7 6.5-7 11a7 7 0 0 0 14 0c0-4.5-4-7-7-11z"/></svg>
          </div>
          <span class="brand-title notranslate" translate="no">Swasth Sakhi</span>
        </button>

        <div class="header-actions">
          <button type="button" class="header-pill notranslate ${state.prefs.largeText ? 'active-toggle' : ''}" translate="no" data-action="toggle-large-text" title="Larger text">
            A+
          </button>
          <button type="button" class="header-pill notranslate" translate="no" data-action="open-lang-sheet">
            🌐 <span class="lang-label-text">${escapeHtml(langObj.native)}</span>
          </button>
          <button type="button" class="header-pill" style="background:var(--teal-50);color:var(--teal-700);border-color:#99f6e4;font-weight:750;" data-action="open-feedback-sheet">
            💬 <span class="hide-on-mobile">Feedback</span>
          </button>
          <button type="button" class="header-pill" data-action="open-signin-sheet">
            🔑 <span>${savedCount > 0 ? 'Saved' : 'Sign In'}</span>
          </button>
          ${
            state.mode === 'landing'
              ? `<button type="button" class="btn btn-primary btn-sm hide-on-mobile" data-action="start-onboarding">Build Plan →</button>`
              : ''
          }
        </div>
      </div>
    `;
    bottomNav.hidden = true;
    bottomNav.innerHTML = '';
  } else {
    const profile = getActiveProfile();
    const plan = buildPersonalizedPlan(profile);
    const pendingCount = plan.tests.filter(
      (t) => !(profile.completedTests && profile.completedTests[t.id])
    ).length;
    const phaseObj = LIFE_PHASES.find((lp) => lp.id === profile.phase) || LIFE_PHASES[1];
    const tabs = getWorkspaceTabs(lang, pendingCount);

    header.innerHTML = `
      <div class="container header-row">
        <button type="button" class="brand-btn dashboard-mode-brand" data-action="go-landing" title="Back to Home Story">
          <div class="brand-logo" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 3c-3 4-7 6.5-7 11a7 7 0 0 0 14 0c0-4.5-4-7-7-11z"/></svg>
          </div>
          <span class="brand-title notranslate" translate="no">Swasth Sakhi</span>
        </button>

        <nav class="desktop-nav" aria-label="Workspace Views">
          ${tabs
            .map(
              (it) => `
              <button type="button" class="desktop-nav-btn ${state.activeTab === it.id ? 'active' : ''}" data-action="go-tab" data-tab="${it.id}">
                ${it.svg}
                <span>${escapeHtml(it.label)}</span>
                ${it.badge ? `<span class="nav-count-pill">${it.badge}</span>` : ''}
              </button>
            `
            )
            .join('')}
        </nav>

        <div class="header-actions">
          <button type="button" class="header-pill" style="background:var(--teal-50);color:var(--teal-700);border-color:#99f6e4;font-weight:750;" data-action="open-sakhi-chat" title="Chat with Sakhi AI">
            💬 <span class="hide-on-mobile">Sakhi AI</span>
          </button>
          <button type="button" class="header-pill profile-trigger-pill" data-action="open-account-sheet">
            <span>${phaseObj.icon}</span>
            <span class="profile-trigger-name">${escapeHtml(profile.name)}</span>
            <span style="opacity:0.65;">▾</span>
          </button>
          <button type="button" class="header-pill notranslate ${state.prefs.largeText ? 'active-toggle' : ''}" translate="no" data-action="toggle-large-text" title="Larger text">
            A+
          </button>
          <button type="button" class="header-pill notranslate" translate="no" data-action="open-lang-sheet">
            🌐 <span class="lang-label-text">${escapeHtml(langObj.native)}</span>
          </button>
        </div>
      </div>
    `;

    bottomNav.hidden = false;
    bottomNav.innerHTML = tabs
      .map(
        (it) => `
        <button type="button" class="nav-item ${state.activeTab === it.id ? 'active' : ''}" data-action="go-tab" data-tab="${it.id}">
          ${it.badge ? `<span class="nav-badge">${it.badge}</span>` : ''}
          ${it.svg}
          <span>${escapeHtml(it.label)}</span>
        </button>
      `
      )
      .join('');
  }

  const hasPersonalVault = Boolean(state.vault && !state.vault.isDemo);
  safety.innerHTML = `
    <span>🛡️ ${escapeHtml(tUI(lang, 'safetyNotice'))}</span>
    <span style="display:inline-flex;align-items:center;gap:10px;flex-shrink:0;">
      ${
        hasPersonalVault
          ? `<button type="button" style="background:none;border:none;color:var(--red-700);font-weight:750;font-size:0.73rem;cursor:pointer;" data-action="wipe-local-data">🧹 Clear My Data</button>`
          : ''
      }
      <button type="button" style="background:none;border:none;color:var(--teal-700);font-weight:750;font-size:0.73rem;cursor:pointer;" data-action="open-feedback-sheet">💬 Feedback</button>
      <button type="button" style="background:none;border:none;color:var(--plum-800);font-weight:750;font-size:0.73rem;cursor:pointer;" data-action="open-disclaimer-sheet">Privacy, DPDP &amp; GDPR</button>
    </span>
  `;
}

let reducedMotionHeroTimer = null;

function scheduleReducedMotionHeroFallback() {
  clearTimeout(reducedMotionHeroTimer);
  if (
    state.mode === 'landing' &&
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    reducedMotionHeroTimer = setTimeout(() => {
      setHeroFactSlide(state.heroFactIdx + 1);
    }, 5600);
  }
}

function setHeroFactSlide(targetIdx) {
  const total = HERO_ROTATING_FACTS.length;
  if (!total) return;
  const nextIdx = ((Number(targetIdx) || 0) % total + total) % total;
  state.heroFactIdx = nextIdx;

  const rotator = document.getElementById('hero-fact-rotator');
  if (!rotator) return;

  const slides = rotator.querySelectorAll('.hero-fact-slide');
  slides.forEach((sl, idx) => {
    const active = idx === nextIdx;
    sl.classList.toggle('is-active', active);
    sl.setAttribute('aria-hidden', active ? 'false' : 'true');
  });

  const segBtns = rotator.querySelectorAll('.hero-seg-btn');
  segBtns.forEach((btn, idx) => {
    btn.classList.remove('is-active', 'is-past');
    if (idx < nextIdx) {
      btn.classList.add('is-past');
    } else if (idx === nextIdx) {
      // Force reflow so CSS progress animation restarts cleanly from 0%
      void btn.offsetWidth;
      btn.classList.add('is-active');
    }
  });

  const counter = document.getElementById('hero-slide-counter');
  if (counter) {
    counter.textContent = `${nextIdx + 1}/${total}`;
  }

  scheduleReducedMotionHeroFallback();
}

function renderViewport() {
  const viewport = document.getElementById('app-viewport');
  clearTimeout(reducedMotionHeroTimer);

  if (state.mode === 'landing') {
    viewport.innerHTML = renderLandingPageView(state.heroFactIdx);
    scheduleReducedMotionHeroFallback();
  } else if (state.mode === 'onboarding') {
    viewport.innerHTML = renderOnboardingWizardView(state.wizard);
  } else {
    const profile = getActiveProfile();
    if (!profile) {
      state.mode = 'landing';
      viewport.innerHTML = renderLandingPageView(state.heroFactIdx);
      scheduleReducedMotionHeroFallback();
    } else if (state.activeTab === 'plan') {
      viewport.innerHTML = renderCareDashboardView(profile, state);
    } else if (state.activeTab === 'checklist') {
      viewport.innerHTML = renderChecklistTimelineView(profile, state);
    } else if (state.activeTab === 'vault_docs') {
      viewport.innerHTML = renderReportsAndRxVaultView(profile, state);
    } else if (state.activeTab === 'analyzer') {
      if (!state.draftLabValues) {
        const firstRep = (profile.labReports || [])[0];
        state.draftLabValues = firstRep ? { ...firstRep.values } : {};
      }
      viewport.innerHTML = renderLabAnalyzerView(profile, state.draftLabValues, state);
    } else if (state.activeTab === 'stats') {
      viewport.innerHTML = renderStatsAwarenessView();
    }
  }

  if (state.prefs.lang && state.prefs.lang !== 'en') {
    applyLanguagePreference(state.prefs.lang, { forceRetranslate: true });
  }
}

function renderAll(scrollTop = false) {
  renderChrome();
  renderViewport();
  if (scrollTop) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function openLanguageSheet() {
  const current = state.prefs.lang || 'en';
  openSheet(`
    <div class="notranslate" translate="no">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <div>
          <div class="eyebrow">All 22 Scheduled Indian Languages</div>
          <h2 class="h2">Choose Language / अपनी भाषा चुनें</h2>
        </div>
        <button type="button" class="btn btn-outline btn-sm" data-action="close-sheet">✕</button>
      </div>
      <p class="body-xs" style="margin-bottom:12px;">
        Select your preferred script below, each option always keeps its own script and English name so you can switch back anytime.
      </p>
      <div class="grid-2 grid-2-responsive" style="gap:8px;">
        ${INDIAN_LANGUAGES.map(
          (l) => `
            <button type="button" class="SelectableChip notranslate ${current === l.code ? 'selected' : ''}" translate="no" style="text-align:left;display:flex;justify-content:space-between;align-items:center;gap:8px;" data-action="choose-lang" data-lang="${l.code}">
              <span style="font-size:0.86rem;font-weight:800;">${escapeHtml(l.native)}</span>
              <span style="font-size:0.72rem;opacity:0.78;font-weight:600;">${escapeHtml(l.english)}</span>
            </button>
          `
        ).join('')}
      </div>
    </div>
  `);
}

function openTestDetailSheet(testId) {
  const profile = getActiveProfile();
  const plan = profile ? buildPersonalizedPlan(profile) : null;
  const t =
    (plan && plan.tests.find((item) => item.id === testId)) ||
    TESTS_MASTER[testId] ||
    getUnifiedTestCatalog().find((item) => item.id === testId);
  if (!t) return;

  const isDone = Boolean(profile && profile.completedTests && profile.completedTests[t.id]);
  const tier = ACCESS_TIERS_META[t.accessTier] || ACCESS_TIERS_META.diagnostic_center;
  const evidence = getTestEvidenceMeta(t);
  const isCustom = Boolean(profile && (profile.customTests || []).some((ct) => ct.id === t.id));

  openSheet(`
    <div class="stack" style="gap:14px;">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
        <div>
          <div class="badge-row" style="margin-top:0;">
            <span class="badge ${tier.badgeClass}">${tier.label}</span>
            <span class="badge badge-evidence">${escapeHtml(evidence.shortBadge)}</span>
            ${t.freeGovtOption ? `<span class="badge badge-free-govt">₹0 Free Near You</span>` : ''}
          </div>
          <h2 class="h2" style="margin-top:6px;">${escapeHtml(t.name)}</h2>
        </div>
        <button type="button" class="btn btn-outline btn-sm" data-action="close-sheet">✕</button>
      </div>

      <div class="badge-row">
        <span class="badge badge-rose">India Cost: ${escapeHtml(t.inrRange || 'Varies')}</span>
        <span class="badge badge-clinic">${escapeHtml(t.frequency)}</span>
        ${t.nextDueDate ? `<span class="badge badge-rx">📅 Next Due: ${escapeHtml(t.nextDueDate)}</span>` : ''}
      </div>

      ${
        t.freeGovtOption
          ? `<div style="background:#f0fdf4;border:1px solid #86efac;border-radius:12px;padding:11px 14px;font-size:0.8rem;color:#166534;">
               <strong>🏛️ Free Public Option:</strong> ${escapeHtml(t.freeGovtOption)}
             </div>`
          : ''
      }

      <div style="background:var(--teal-50);border:1px solid #99f6e4;border-radius:14px;padding:14px;">
        <div class="h3" style="color:#134e4a;">📍 Where &amp; How in India</div>
        <p class="body-sm" style="color:#115e59;margin-top:4px;">${escapeHtml(t.whereInIndia)}</p>
      </div>

      <div style="background:var(--bg-canvas);border-radius:14px;padding:14px;">
        <div class="h3">💡 Why It Matters</div>
        <p class="body-sm" style="margin-top:4px;">${escapeHtml(t.whyItMatters)}</p>
        <div style="margin-top:10px;padding-top:10px;border-top:1px dashed var(--border-strong);font-size:0.8rem;color:var(--text-secondary);">
          <strong>⏰ Preparation:</strong> ${escapeHtml(t.prepNote)}
        </div>
      </div>

      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" class="btn btn-primary" style="flex:1;" data-action="toggle-test-done-sheet" data-test-id="${escapeHtml(t.id)}">
          ${isDone ? '✓ Marked Completed (Click to Undo)' : '☑️ Mark Check as Completed'}
        </button>
        <button type="button" class="btn btn-outline" data-action="download-test-ics" data-test-id="${escapeHtml(t.id)}">
          📅 Add to Calendar (.ics)
        </button>
        ${
          isCustom
            ? `<button type="button" class="btn btn-outline" style="color:var(--red-700);" data-action="remove-custom-test" data-test-id="${escapeHtml(t.id)}">
                 Remove
               </button>`
            : ''
        }
      </div>
    </div>
  `);
}

function openDoctorPrepSheet() {
  const profile = getActiveProfile();
  if (!profile) return;
  const plan = buildPersonalizedPlan(profile);
  const latestRep = (profile.labReports || [])[0];
  const analysis = latestRep ? analyzeReportValues(latestRep.values, profile.phase) : { doctorQuestions: [] };
  const pending = plan.tests.filter((t) => !(profile.completedTests && profile.completedTests[t.id]));

  const summaryText = [
    `🌸 Swasth Sakhi Clinic Visit Summary, ${profile.name} (Age ${profile.age}, ${plan.phase.label})`,
    plan.activeConditions.length
      ? `History: ${plan.activeConditions.map((c) => c.label).join(', ')}`
      : 'History: Routine preventive screening',
    plan.medicationInsights.length
      ? `Current Medicines: ${plan.medicationInsights.map((m) => m.label).join(', ')}`
      : '',
    pending.length
      ? `\nUpcoming Screenings (${pending.length}):\n` +
        pending.slice(0, 7).map((t) => `• ${t.name}${t.nextDueDate ? ' (Due ' + t.nextDueDate + ')' : ''}`).join('\n')
      : '\nAll scheduled annual screenings marked complete!',
    analysis.doctorQuestions.length
      ? `\nQuestions for Doctor:\n` + analysis.doctorQuestions.map((q) => `• ${q}`).join('\n')
      : ''
  ]
    .filter(Boolean)
    .join('\n');

  openSheet(`
    <div class="stack" style="gap:12px;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <h2 class="h2">👩‍⚕️ Doctor Visit Summary Sheet</h2>
        <button type="button" class="btn btn-outline btn-sm" data-action="close-sheet">✕</button>
      </div>
      <p class="body-xs">Show this summary at your appointment or share it on WhatsApp beforehand:</p>
      <pre style="white-space:pre-wrap;background:var(--bg-canvas);padding:14px;border-radius:12px;border:1px solid var(--border-soft);font-family:inherit;font-size:0.8rem;color:var(--text-main);">${escapeHtml(summaryText)}</pre>
      <div style="display:flex;gap:8px;">
        <button type="button" class="btn btn-whatsapp" style="flex:1;" id="share-doc-summary-btn">📲 Send on WhatsApp</button>
        <button type="button" class="btn btn-outline" id="copy-doc-summary-btn">📋 Copy</button>
      </div>
    </div>
  `);

  document.getElementById('share-doc-summary-btn')?.addEventListener('click', () => shareOrCopyText(summaryText));
  document.getElementById('copy-doc-summary-btn')?.addEventListener('click', () => copyPlainText(summaryText, 'Doctor summary copied!'));
}

function openFeedbackSheet() {
  const defaultArea =
    state.mode === 'landing'
      ? 'home_story'
      : state.mode === 'onboarding'
      ? 'profile_wizard'
      : state.activeTab === 'vault_docs' || state.activeTab === 'analyzer'
      ? 'scan_lab_ai'
      : 'dashboard_plan';
  const contextTag = buildNonPiiContextTag({
    mode: state.mode,
    activeTab: state.activeTab,
    lang: state.prefs.lang || 'en',
    viewportWidth: typeof window !== 'undefined' ? window.innerWidth : 0
  });

  openSheet(`
    <form id="user-feedback-form" class="stack" style="gap:13px;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <div>
          <div class="eyebrow">20-Second Family &amp; Friends Test</div>
          <h2 class="h2">💬 Share Quick Feedback</h2>
        </div>
        <button type="button" class="btn btn-outline btn-sm" data-action="close-sheet">✕</button>
      </div>

      <details style="background:var(--bg-subtle);border:1px solid var(--border-soft);border-radius:12px;padding:10px 12px;">
        <summary style="font-size:0.8rem;font-weight:800;color:var(--plum-900);cursor:pointer;">
          🧪 Testing for the first time? Tap to see 3 quick tasks (5 min)
        </summary>
        <ol style="margin-top:8px;padding-left:18px;display:flex;flex-direction:column;gap:6px;font-size:0.77rem;color:var(--text-secondary);">
          ${TESTER_TASKS.map(
            (t) => `<li><strong>${escapeHtml(t.title)}:</strong> ${escapeHtml(t.prompt)}</li>`
          ).join('')}
        </ol>
      </details>

      <div class="field-group">
        <label class="field-label">1. How easy was it to understand and navigate the app?</label>
        <div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;" id="fb-ease-group">
          ${EASE_RATING_OPTIONS.map(
            (opt, idx) => `
            <button type="button" class="choice-tile ${idx === 4 ? 'selected' : ''}" style="padding:8px 4px;text-align:center;font-size:0.74rem;font-weight:750;" data-action="pick-fb-chip" data-group="fb-ease-group" data-val="${escapeHtml(opt.val)}">
              ${escapeHtml(opt.label)}
            </button>
          `
          ).join('')}
        </div>
      </div>

      <div class="field-group">
        <label class="field-label">2. How meaningful or useful is Swasth Sakhi for you or your family?</label>
        <div class="stack" style="gap:6px;" id="fb-meaning-group">
          ${MEANINGFULNESS_OPTIONS.map(
            (opt, idx) => `
            <button type="button" class="choice-tile ${idx === 0 ? 'selected' : ''}" style="padding:9px 12px;font-size:0.82rem;font-weight:700;" data-action="pick-fb-chip" data-group="fb-meaning-group" data-val="${escapeHtml(opt.id)}">
              ${escapeHtml(opt.label)}
            </button>
          `
          ).join('')}
        </div>
      </div>

      <div class="grid-2 grid-2-responsive">
        <div class="field-group">
          <label class="field-label" for="fb-action-intent">3. Would this change what you check next?</label>
          <select id="fb-action-intent" class="select">
            ${ACTION_INTENT_OPTIONS.map(
              (o) => `<option value="${escapeHtml(o.id)}">${escapeHtml(o.label)}</option>`
            ).join('')}
          </select>
        </div>
        <div class="field-group">
          <label class="field-label" for="fb-task-area">4. Which task or page?</label>
          <select id="fb-task-area" class="select">
            ${TASK_AREA_OPTIONS.map(
              (o) => `<option value="${escapeHtml(o.id)}" ${o.id === defaultArea ? 'selected' : ''}>${escapeHtml(o.label)}</option>`
            ).join('')}
          </select>
        </div>
      </div>

      <div class="field-group">
        <label class="field-label" for="fb-comment">5. Where did you pause, feel confused, or what would make it truly helpful?</label>
        <textarea id="fb-comment" class="textarea" rows="3" placeholder="e.g. 'Home page was clear, but I got stuck on Step 2...' or 'Loved the free clinic badge!'"></textarea>
      </div>

      <input type="hidden" id="fb-context-meta" value="${escapeHtml(contextTag)}" />

      <div style="background:var(--teal-50);border:1px solid #99f6e4;border-radius:10px;padding:8px 11px;font-size:0.74rem;color:#115e59;">
        🛡️ <strong>Zero Health Data Included:</strong> Your name, age, medicines, and lab values are <strong>never</strong> attached (only your notes + <code>${escapeHtml(contextTag)}</code>).
      </div>

      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button type="submit" class="btn btn-primary" style="flex:1;">
          ${isGoogleFormConfigured() ? '📤 Submit Feedback' : '📤 Save & Copy Feedback'}
        </button>
        ${
          FEEDBACK_CONFIG.googleFormShareUrl
            ? `<a class="btn btn-outline" href="${escapeHtml(FEEDBACK_CONFIG.googleFormShareUrl)}" target="_blank" rel="noopener noreferrer">Open Google Form ↗</a>`
            : ''
        }
        ${
          loadLocalFeedbackLog().length
            ? `<button type="button" class="btn btn-outline btn-sm" data-action="export-feedback-csv">📥 Export CSV (${loadLocalFeedbackLog().length})</button>`
            : ''
        }
      </div>
    </form>
  `);
}

function openDisclaimerSheet() {
  const hasPersonalVault = Boolean(state.vault && !state.vault.isDemo);
  openSheet(`
    <div class="stack" style="gap:12px;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <div>
          <div class="eyebrow">Safety, India DPDP Act 2023 &amp; EU GDPR</div>
          <h2 class="h2">🛡️ Privacy, Data Rights &amp; Disclaimer</h2>
        </div>
        <button type="button" class="btn btn-outline btn-sm" data-action="close-sheet">✕</button>
      </div>

      <p class="body-xs" style="color:var(--text-main);">
        <strong>1. Non-Medical Wellness Guide &amp; India PC-PNDT Compliance:</strong> Swasth Sakhi and Sakhi AI are educational screening organizers informed by FOGSI, ICMR, NP-NCD, WHO, and IMS guidelines. They never diagnose illnesses, prescribe or alter medication dosages, or replace a Gynecologist or Physician. Antenatal ultrasound guidance strictly follows India PC-PNDT Act Form F clinical rules.
      </p>

      <div style="background:var(--bg-canvas);padding:11px 13px;border-radius:12px;border:1px solid var(--border-soft);" class="stack">
        <div class="body-xs" style="color:var(--text-main);">
          <strong>2. Local-First Architecture &amp; Zero Document Storage (GDPR Art. 5 &amp; 25 / DPDP Sec. 8):</strong>
          Swasth Sakhi operates with zero backend database, zero analytics trackers, and zero advertising cookies. Uploaded PDFs, photos, and camera scans are processed purely in transient browser memory and immediately deleted.
        </div>
        <div class="body-xs" style="color:var(--text-main);margin-top:6px;">
          <strong>3. Automatic Indian &amp; Global PII Redaction:</strong>
          Direct identifiers (12-digit Aadhaar, 14-digit ABHA Health ID, PAN, Indian mobile numbers, and emails) are automatically scrubbed from notes and before any optional external AI prompts.
        </div>
        <div class="body-xs" style="color:var(--text-main);margin-top:6px;">
          <strong>4. Children &amp; Teen Safeguards (DPDP Sec. 9 &amp; GDPR Art. 8):</strong>
          Profiles under age 18 require explicit parent or lawful guardian affirmation, with zero behavioral tracking or targeted profiling.
        </div>
        <div class="body-xs" style="color:var(--text-main);margin-top:6px;">
          <strong>5. Optional Cross-Border Services (DPDP Sec. 16 &amp; GDPR Art. 49):</strong>
          Google Translate loads only if you switch away from English. Optional BYOK Gemini Free-Tier calls run only with your explicit opt-in and <code>store: false</code>.
        </div>
      </div>

      <div style="background:var(--teal-50);padding:11px 13px;border-radius:12px;border:1px solid #99f6e4;">
        <div style="font-size:0.8rem;font-weight:800;color:#134e4a;margin-bottom:6px;">Your Data Principal &amp; GDPR Rights (Access, Portability &amp; Erasure)</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${
            hasPersonalVault
              ? `
            <button type="button" class="btn btn-outline btn-sm" data-action="export-vault-encrypted">🔒 Encrypted Export (AES-256)</button>
            <button type="button" class="btn btn-outline btn-sm" data-action="export-vault-json">⬇️ Portable JSON (Art. 20)</button>
          `
              : ''
          }
          <button type="button" class="btn btn-outline btn-sm" style="color:var(--red-700);border-color:#fecdd3;background:#fff;" data-action="wipe-local-data">
            🗑️ Withdraw Consent &amp; Erase All Local Data
          </button>
        </div>
      </div>

      <p class="body-xs">
        <strong>Grievance &amp; Privacy Contact (DPDP Sec. 13):</strong> Because no personal data is transmitted to or held by Swasth Sakhi servers, you exercise instant access, correction, and erasure directly above. For privacy or security inquiries, open an issue or security advisory on the official Swasth Sakhi GitHub repository.
      </p>
    </div>
  `);
}

let pendingEncryptedEnvelope = null;

function openEncryptBackupSheet() {
  if (!state.vault || state.vault.isDemo) {
    showToast('Create a personal plan first before exporting');
    return;
  }
  const defaultPass = !state.vault.isGuest && state.vault.vaultCode ? state.vault.vaultCode : '';
  openSheet(`
    <form id="encrypt-backup-form" class="stack" style="gap:12px;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div class="eyebrow">AES-256-GCM + PBKDF2 Authenticated Encryption</div>
          <h2 class="h2">🔒 Download Encrypted Health Backup</h2>
        </div>
        <button type="button" class="btn btn-outline btn-sm" data-action="close-sheet">✕</button>
      </div>
      <p class="body-xs">
        Encrypts your family health profiles in your browser using 256-bit AES-GCM before saving the file, so it stays unreadable on cloud drives, email, or WhatsApp.
      </p>
      <div class="field-group">
        <label class="field-label" for="enc-backup-pass">Backup Passphrase (4+ characters or 3-Word Key)</label>
        <input type="password" id="enc-backup-pass" class="input notranslate" translate="no" autocomplete="new-password" minlength="4" required placeholder="Enter a strong passphrase or 3-word key" value="${escapeHtml(defaultPass)}" />
      </div>
      <button type="submit" class="btn btn-primary btn-block">🔒 Encrypt &amp; Download Backup</button>
    </form>
  `);
}

function openDecryptBackupSheet(envelope) {
  pendingEncryptedEnvelope = envelope;
  openSheet(`
    <form id="decrypt-backup-form" class="stack" style="gap:12px;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div class="eyebrow">Encrypted Swasth Sakhi Backup</div>
          <h2 class="h2">🔓 Unlock AES-256 Backup</h2>
        </div>
        <button type="button" class="btn btn-outline btn-sm" data-action="close-sheet">✕</button>
      </div>
      <p class="body-xs">Enter the passphrase or 3-Word Sakhi Key used when this backup was encrypted:</p>
      <div class="field-group">
        <label class="field-label" for="dec-backup-pass">Backup Passphrase</label>
        <input type="password" id="dec-backup-pass" class="input notranslate" translate="no" autocomplete="off" required placeholder="Enter passphrase…" />
      </div>
      <button type="submit" class="btn btn-primary btn-block">🔓 Decrypt &amp; Restore Plan</button>
    </form>
  `);
}

async function handleSendSakhiPrompt(rawText) {
  const profile = getActiveProfile();
  const safePrompt = clampString(rawText, MAX_CHAT_CHARS);
  if (!profile || !safePrompt || state.aiBusy) return;

  const msgs = ensureChatHistory(profile);
  msgs.push({ role: 'user', text: safePrompt });
  state.aiBusy = true;
  openSakhiChatModal();

  const out = await generateSakhiReply({
    userMessage: safePrompt,
    chatHistory: msgs,
    profile,
    langCode: state.prefs.lang || 'en',
    guidedStepKey: state.guidedStepByProfile[profile.id] || null
  });

  state.guidedStepByProfile[profile.id] = out.nextGuidedKey || null;

  // Persist any biomarkers conversationally shared by the user!
  if (out.capturedValues && Object.keys(out.capturedValues).length) {
    if (!profile.labReports || !profile.labReports.length) {
      profile.labReports = [
        {
          id: 'rep_' + Date.now(),
          date: new Date().toISOString().slice(0, 10),
          note: 'Logged via Sakhi AI Chat',
          values: { ...out.capturedValues }
        }
      ];
    } else {
      profile.labReports[0].values = {
        ...profile.labReports[0].values,
        ...out.capturedValues
      };
    }
    state.draftLabValues = { ...profile.labReports[0].values };
    saveVault(state.vault);
  }

  // Persist any medications mentioned in chat
  if (out.matchedMedIds && out.matchedMedIds.length) {
    const medSet = new Set([...(profile.medications || []), ...out.matchedMedIds]);
    profile.medications = Array.from(medSet);
    saveVault(state.vault);
  }

  msgs.push({ role: 'assistant', text: out.reply });
  state.aiBusy = false;
  openSakhiChatModal();
  renderChrome();
}

// Global Click Delegation
document.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) {
    if (e.target.id === 'sheet-backdrop') closeSheet();
    return;
  }

  const action = btn.getAttribute('data-action');
  const profile = getActiveProfile();

  switch (action) {
    case 'pick-hero-fact': {
      setHeroFactSlide(Number(btn.getAttribute('data-fact-idx')) || 0);
      break;
    }
    case 'prev-hero-fact': {
      setHeroFactSlide(state.heroFactIdx - 1);
      break;
    }
    case 'next-hero-fact': {
      setHeroFactSlide(state.heroFactIdx + 1);
      break;
    }
    case 'print-page': {
      window.print();
      break;
    }
    case 'download-test-ics': {
      const tid = btn.getAttribute('data-test-id');
      if (!profile || !tid) break;
      const plan = buildPersonalizedPlan(profile);
      const targetTest =
        plan.tests.find((item) => item.id === tid) ||
        TESTS_MASTER[tid] ||
        getUnifiedTestCatalog().find((item) => item.id === tid);
      if (!targetTest) break;
      const icsText = buildTestReminderIcs({ test: targetTest, profileName: profile.name });
      const blob = new Blob([icsText], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `swasthsakhi-${targetTest.id}.ics`;
      a.click();
      URL.revokeObjectURL(url);
      showToast(`📅 Saved calendar reminder for ${targetTest.name}`);
      break;
    }
    case 'go-landing': {
      closeSheet();
      clearActiveSessionToLanding();
      state.mode = 'landing';
      renderAll(true);
      break;
    }
    case 'enter-demo-mode': {
      closeSheet();
      state.vault = createDemoSessionVault();
      state.mode = 'dashboard';
      state.activeTab = 'plan';
      state.dashBatchTab = 'all';
      state.draftLabValues = null;
      await refreshActiveProfileDocs();
      renderAll(true);
      showToast('Viewing Live Demo: Maa (56) & Ananya (31)');
      break;
    }
    case 'start-onboarding': {
      closeSheet();
      state.wizard = defaultWizardState();
      state.mode = 'onboarding';
      renderAll(true);
      break;
    }
    case 'open-signin-sheet': {
      openSheet(renderSignInSheet(listSavedVaultSummaries()));
      break;
    }
    case 'open-account-sheet': {
      if (state.vault) {
        openSheet(renderAccountAndProfilesSheet(state.vault, listSavedVaultSummaries()));
      }
      break;
    }

    // --- 4-Step Clinical Intake Wizard ---
    case 'wiz-pick-relation': {
      const rel = btn.getAttribute('data-relation') || 'Self';
      const nameEl = document.getElementById('wiz-name');
      const ageEl = document.getElementById('wiz-age');
      if (nameEl) state.wizard.name = nameEl.value;
      if (ageEl && ageEl.value) state.wizard.age = Number(ageEl.value);
      else if (rel === 'Mother') state.wizard.age = 54;
      else if (rel === 'Self') state.wizard.age = 34;
      else state.wizard.age = 22;
      state.wizard.relation = rel;
      renderViewport();
      break;
    }
    case 'wiz-cancel': {
      state.mode = 'landing';
      renderAll(true);
      break;
    }
    case 'wiz-next-1': {
      const nameVal = clampString(document.getElementById('wiz-name')?.value || '', 60);
      const ageVal = Number(document.getElementById('wiz-age')?.value) || 34;
      state.wizard.name = nameVal || (state.wizard.relation === 'Mother' ? 'Maa' : 'My Plan');
      state.wizard.age = Math.max(12, Math.min(105, ageVal));
      state.wizard.heightCm = Number(document.getElementById('wiz-height')?.value) || '';
      state.wizard.weightKg = Number(document.getElementById('wiz-weight')?.value) || '';
      state.wizard.medicalHistory.diet = document.getElementById('wiz-diet')?.value || 'vegetarian';
      state.wizard.medicalHistory.tobaccoBetel = document.getElementById('wiz-tobacco')?.value === 'yes';
      state.wizard.phase = suggestPhaseForAge(state.wizard.age, state.wizard.relation);
      state.wizard.step = 2;
      renderAll(true);
      break;
    }
    case 'wiz-pick-phase': {
      state.wizard.phase = btn.getAttribute('data-phase') || 'pre_menopausal';
      renderViewport();
      break;
    }
    case 'wiz-toggle-obs': {
      const oid = btn.getAttribute('data-obs-id');
      const set = new Set(state.wizard.medicalHistory.obstetricHistory || []);
      if (set.has(oid)) set.delete(oid);
      else set.add(oid);
      state.wizard.medicalHistory.obstetricHistory = Array.from(set);
      btn.classList.toggle('selected');
      break;
    }
    case 'wiz-next-2': {
      const pmbEl = document.getElementById('wiz-pmb');
      const cycEl = document.getElementById('wiz-cycle');
      if (pmbEl) state.wizard.medicalHistory.pmbHistory = pmbEl.value;
      if (cycEl) state.wizard.medicalHistory.menstrualPattern = cycEl.value;
      state.wizard.medicalHistory.lastPap = document.getElementById('wiz-last-pap')?.value || 'never';
      state.wizard.medicalHistory.hpvVaccinated = document.getElementById('wiz-hpv-vax')?.value || 'no';
      state.wizard.step = 3;
      renderAll(true);
      break;
    }
    case 'wiz-toggle-cond': {
      const cid = btn.getAttribute('data-cond-id');
      const set = new Set(state.wizard.conditions || []);
      if (set.has(cid)) set.delete(cid);
      else set.add(cid);
      state.wizard.conditions = Array.from(set);
      btn.classList.toggle('selected');
      break;
    }
    case 'wiz-toggle-fam': {
      const fid = btn.getAttribute('data-fam-id');
      const set = new Set(state.wizard.medicalHistory.familyHistory || []);
      if (set.has(fid)) set.delete(fid);
      else set.add(fid);
      state.wizard.medicalHistory.familyHistory = Array.from(set);
      btn.classList.toggle('selected');
      break;
    }
    case 'wiz-next-3': {
      state.wizard.step = 4;
      renderAll(true);
      break;
    }
    case 'wiz-toggle-med': {
      const mid = btn.getAttribute('data-med-id');
      const set = new Set(state.wizard.medications || []);
      if (set.has(mid)) set.delete(mid);
      else set.add(mid);
      state.wizard.medications = Array.from(set);
      btn.classList.toggle('selected');
      break;
    }
    case 'wiz-prev': {
      state.wizard.step = Number(btn.getAttribute('data-target')) || 1;
      renderAll(true);
      break;
    }
    case 'wiz-roll-key': {
      const inp = document.getElementById('wiz-sakhi-key');
      const key = generateThreeWordKey();
      state.wizard.threeWordCode = key;
      if (inp) inp.value = key;
      break;
    }

    // --- Custom Doctor Test Adder & Scheduler ---
    case 'open-add-doctor-test': {
      openSheet(renderAddDoctorTestSheet('', null));
      break;
    }
    case 'pick-suggested-test': {
      const cid = btn.getAttribute('data-catalog-id');
      const found = getUnifiedTestCatalog().find((item) => item.id === cid);
      if (found) {
        openSheet(renderAddDoctorTestSheet(found.name, found));
      }
      break;
    }
    case 'pick-custom-typed-test': {
      const inp = document.getElementById('custom-test-search');
      const typedName = inp ? inp.value.trim() : 'Doctor Ordered Test';
      const hidden = document.getElementById('picked-catalog-id');
      if (hidden) hidden.value = '__custom__';
      btn.classList.add('selected');
      showToast(`Selected custom test: ${typedName}`);
      break;
    }
    case 'quick-due-offset': {
      const days = Number(btn.getAttribute('data-days')) || 30;
      const d = new Date();
      d.setDate(d.getDate() + days);
      const dueInp = document.getElementById('custom-test-due');
      if (dueInp) dueInp.value = d.toISOString().slice(0, 10);
      break;
    }
    case 'remove-custom-test': {
      if (!profile) break;
      const tid = btn.getAttribute('data-test-id');
      profile.customTests = (profile.customTests || []).filter((ct) => ct.id !== tid);
      saveVault(state.vault);
      closeSheet();
      renderAll(false);
      showToast('Removed custom doctor test');
      break;
    }

    // --- Sakhi AI & $0 Settings & Meds Editor ---
    case 'open-sakhi-chat': {
      openSakhiChatModal();
      break;
    }
    case 'sakhi-quick-prompt': {
      const prompt = btn.getAttribute('data-prompt') || '';
      await handleSendSakhiPrompt(prompt);
      break;
    }
    case 'open-ai-settings-sheet': {
      openSheet(renderFreeAiSettingsSheet());
      break;
    }
    case 'open-meds-editor-sheet': {
      if (profile) openSheet(renderMedicationsEditorSheet(profile));
      break;
    }
    case 'open-report-in-analyzer': {
      if (!profile) break;
      const rid = btn.getAttribute('data-report-id');
      const found = (profile.labReports || []).find((r) => r.id === rid);
      if (found) {
        state.loadedReportId = found.id;
        state.draftLabValues = { ...found.values };
      }
      state.activeTab = 'analyzer';
      renderAll(true);
      break;
    }

    // --- Standard Workspace Controls ---
    case 'go-tab': {
      state.activeTab = btn.getAttribute('data-tab') || 'plan';
      if (state.activeTab === 'vault_docs') {
        await refreshActiveProfileDocs();
      }
      renderAll(true);
      break;
    }
    case 'set-dash-batch': {
      state.dashBatchTab = btn.getAttribute('data-batch') || 'all';
      renderViewport();
      break;
    }
    case 'toggle-rf-item': {
      const idx = Number(btn.getAttribute('data-rf-idx'));
      state.openRedFlagIdx = state.openRedFlagIdx === idx ? -1 : idx;
      renderViewport();
      break;
    }
    case 'toggle-large-text': {
      state.prefs.largeText = !state.prefs.largeText;
      saveUIPrefs(state.prefs);
      syncFontAndLangAttributes();
      renderChrome();
      showToast(state.prefs.largeText ? 'Larger Text ON' : 'Standard Text Size');
      break;
    }
    case 'open-lang-sheet': {
      openLanguageSheet();
      break;
    }
    case 'choose-lang': {
      const code = btn.getAttribute('data-lang') || 'en';
      state.prefs.lang = code;
      saveUIPrefs(state.prefs);
      closeSheet();
      syncFontAndLangAttributes();
      renderAll(false);
      const langObj = INDIAN_LANGUAGES.find((l) => l.code === code);
      showToast(`Language: ${langObj ? langObj.native : code}`);
      break;
    }
    case 'close-sheet': {
      closeSheet();
      break;
    }
    case 'open-disclaimer-sheet': {
      openDisclaimerSheet();
      break;
    }
    case 'open-feedback-sheet': {
      openFeedbackSheet();
      break;
    }
    case 'export-feedback-csv': {
      const list = loadLocalFeedbackLog();
      if (!list.length) {
        showToast('No local feedback entries saved yet');
        break;
      }
      const csv = exportFeedbackCsv(list);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `swasthsakhi-feedback-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      showToast(`📥 Exported ${list.length} feedback response(s) to CSV`);
      break;
    }
    case 'pick-fb-chip': {
      const grpId = btn.getAttribute('data-group');
      const grp = grpId ? document.getElementById(grpId) : null;
      if (grp) {
        grp.querySelectorAll('.choice-tile').forEach((el) => el.classList.remove('selected'));
      }
      btn.classList.add('selected');
      break;
    }
    case 'select-profile': {
      const pid = btn.getAttribute('data-profile-id');
      if (state.vault && pid && state.vault.profiles.some((p) => p.id === pid)) {
        state.vault.activeProfileId = pid;
        state.draftLabValues = null;
        state.loadedReportId = null;
        state.dashBatchTab = 'all';
        saveVault(state.vault);
        closeSheet();
        await refreshActiveProfileDocs();
        renderAll(true);
        showToast(`Viewing ${getActiveProfile().name}`);
      }
      break;
    }
    case 'open-test-detail': {
      openTestDetailSheet(btn.getAttribute('data-test-id'));
      break;
    }
    case 'toggle-test-done':
    case 'toggle-test-done-sheet': {
      if (!profile) break;
      const tid = btn.getAttribute('data-test-id');
      if (!tid) break;
      if (!profile.completedTests) profile.completedTests = {};
      if (profile.completedTests[tid]) {
        delete profile.completedTests[tid];
        showToast('Marked as pending');
      } else {
        const today = new Date().toISOString().slice(0, 10);
        profile.completedTests[tid] = today;
        // If custom recurring test, automatically roll next due date forward!
        const customEntry = (profile.customTests || []).find((ct) => ct.id === tid);
        if (customEntry && customEntry.freqId && customEntry.freqId !== 'once') {
          customEntry.nextDueDate = computeDefaultNextDueDate(customEntry.freqId, today);
          showToast(`✓ Done! Next due rolled to ${customEntry.nextDueDate}`);
        } else {
          showToast('✓ Marked complete!');
        }
      }
      saveVault(state.vault);
      if (action === 'toggle-test-done-sheet') closeSheet();
      renderAll(false);
      break;
    }
    case 'set-checklist-filter': {
      state.checklistFilter = btn.getAttribute('data-filter') || 'all';
      renderViewport();
      break;
    }
    case 'set-checklist-mode': {
      state.checklistMode = btn.getAttribute('data-mode') || 'timeline';
      renderViewport();
      break;
    }
    case 'doctor-prep-sheet': {
      openDoctorPrepSheet();
      break;
    }
    case 'open-edit-profile': {
      if (profile) openSheet(renderProfileEditorSheet(profile, false));
      break;
    }
    case 'edit-specific-profile': {
      const pid = btn.getAttribute('data-profile-id');
      const target = state.vault?.profiles.find((p) => p.id === pid) || profile;
      if (target) openSheet(renderProfileEditorSheet(target, false));
      break;
    }
    case 'add-new-profile': {
      const fresh = {
        id: 'prof_' + Date.now(),
        name: '',
        relation: 'Mother',
        age: 54,
        heightCm: '',
        weightKg: '',
        phase: 'post_menopause',
        conditions: [],
        medications: [],
        customTests: [],
        completedTests: {},
        labReports: []
      };
      openSheet(renderProfileEditorSheet(fresh, true));
      break;
    }
    case 'toggle-form-cond': {
      btn.classList.toggle('selected');
      break;
    }
    case 'delete-profile': {
      const pid = btn.getAttribute('data-profile-id');
      if (!state.vault || state.vault.profiles.length <= 1) {
        showToast('Keep at least one profile active');
        break;
      }
      state.vault.profiles = state.vault.profiles.filter((p) => p.id !== pid);
      state.vault.activeProfileId = state.vault.profiles[0].id;
      state.draftLabValues = null;
      saveVault(state.vault);
      closeSheet();
      await refreshActiveProfileDocs();
      renderAll(true);
      showToast('Profile removed');
      break;
    }
    case 'share-care-plan': {
      if (!profile) break;
      const plan = buildPersonalizedPlan(profile);
      const homeList = plan.batches.morning_fasting_home.map((t) => `  • ${t.name}`).join('\n');
      const clinicList = [
        ...plan.batches.imaging_clinic_visit,
        ...plan.batches.specialist_obgyn
      ]
        .map((t) => `  • ${t.name}`)
        .join('\n');
      const msg =
        `🌸 *${profile.name}’s Annual Women’s Health Plan (${plan.phase.label})*\n` +
        `Est. Bundled India Cost: ${plan.estimatedBundledInr}\n\n` +
        (homeList ? `🏠 *Morning Home Blood Draw (No GP Needed):*\n${homeList}\n\n` : '') +
        (clinicList ? `🏥 *Clinic & Imaging Checks:*\n${clinicList}\n\n` : '') +
        `Created privately on *Swasth Sakhi*.`;
      shareOrCopyText(msg, 'Care plan copied!');
      break;
    }
    case 'toggle-bio-inputs': {
      state.hideBioInputs = !state.hideBioInputs;
      renderViewport();
      break;
    }
    case 'load-sample-paste': {
      const ta = document.getElementById('paste-lab-textarea');
      if (ta) {
        ta.value =
          'Dr Lal PathLabs Summary, Hemoglobin: 10.9 g/dL | Serum Ferritin: 12 ng/mL | TSH: 5.3 uIU/mL | HbA1c: 5.9 % | Fasting Glucose: 104 mg/dL | Vitamin D: 14 ng/mL | Vitamin B12: 182 pg/mL | LDL Cholesterol: 142 mg/dL | TVS USG Endometrial Thickness: 5.8 mm | DEXA T-Score: -1.9';
      }
      break;
    }
    case 'parse-pasted-report': {
      const ta = document.getElementById('paste-lab-textarea');
      const parsed = parseLabReportText(ta ? String(ta.value).slice(0, MAX_TEXT_PASTE_CHARS) : '');
      const count = Object.keys(parsed).length;
      if (!count) {
        showToast('No lab numbers detected, click "Try Demo Paste" to see format');
        break;
      }
      state.draftLabValues = { ...(state.draftLabValues || {}), ...parsed };
      renderViewport();
      showToast(`✨ Extracted ${count} biomarkers!`);
      break;
    }
    case 'save-lab-report': {
      if (!profile) break;
      const cleanVals = {};
      for (const [k, v] of Object.entries(state.draftLabValues || {})) {
        if (v !== '' && v !== null && v !== undefined && !Number.isNaN(Number(v))) {
          cleanVals[k] = Number(v);
        }
      }
      if (!Object.keys(cleanVals).length) {
        showToast('Enter at least one biomarker value first');
        break;
      }
      const noteInput = document.getElementById('report-save-note');
      const cleanNote = noteInput && noteInput.value.trim()
        ? clampString(scrubDirectIdentifiers(noteInput.value), 90)
        : 'Saved Health Check';
      const newRep = {
        id: 'rep_' + Date.now(),
        date: new Date().toISOString().slice(0, 10),
        note: cleanNote,
        values: cleanVals
      };
      if (!profile.labReports) profile.labReports = [];
      profile.labReports.unshift(newRep);
      state.loadedReportId = newRep.id;
      saveVault(state.vault);
      renderViewport();
      showToast('💾 Report saved!');
      break;
    }
    case 'load-saved-report': {
      if (!profile) break;
      const rid = btn.getAttribute('data-report-id');
      const found = (profile.labReports || []).find((r) => r.id === rid);
      if (found) {
        state.loadedReportId = found.id;
        state.draftLabValues = { ...found.values };
        renderViewport();
        showToast(`Loaded report from ${found.date}`);
      }
      break;
    }
    case 'share-doctor-questions': {
      if (!profile) break;
      const analysis = analyzeReportValues(state.draftLabValues || {}, profile.phase);
      const txt =
        `👩‍⚕️ *Questions for Doctor (${profile.name}, Age ${profile.age})*\n\n` +
        analysis.doctorQuestions.map((q, i) => `${i + 1}. ${q}`).join('\n');
      shareOrCopyText(txt, 'Questions copied!');
      break;
    }
    case 'share-awareness-card': {
      const cid = btn.getAttribute('data-card-id');
      const card = SHAREABLE_CARDS.find((c) => c.id === cid);
      if (card) shareOrCopyText(card.whatsappText, 'Awareness message copied!');
      break;
    }
    case 'copy-awareness-card': {
      const cid = btn.getAttribute('data-card-id');
      const card = SHAREABLE_CARDS.find((c) => c.id === cid);
      if (card) copyPlainText(card.whatsappText, 'Copied awareness message!');
      break;
    }
    case 'roll-three-words': {
      const inp = document.getElementById('sakhi-three-words');
      if (inp) inp.value = generateThreeWordKey();
      break;
    }
    case 'quick-open-saved': {
      const code = btn.getAttribute('data-code');
      const opened = signInExistingVault({ threeWordCode: code });
      if (opened) {
        state.vault = opened;
        state.mode = 'dashboard';
        state.activeTab = 'plan';
        state.draftLabValues = null;
        closeSheet();
        await refreshActiveProfileDocs();
        renderAll(true);
        showToast('Opened saved health plan');
      }
      break;
    }
    case 'export-vault-json': {
      if (!state.vault || state.vault.isDemo) {
        showToast('Create a personal plan first before exporting');
        break;
      }
      const blob = new Blob([JSON.stringify(state.vault, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `swasthsakhi-${state.vault.vaultCode}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Downloaded portable JSON backup');
      break;
    }
    case 'export-vault-encrypted': {
      openEncryptBackupSheet();
      break;
    }
    case 'wipe-local-data': {
      wipeAllLocalHealthData();
      pendingEncryptedEnvelope = null;
      state.vault = null;
      state.chatByProfile = {};
      state.guidedStepByProfile = {};
      state.draftLabValues = null;
      state.loadedReportId = null;
      state.prefs = loadUIPrefs();
      state.mode = 'landing';
      closeSheet();
      syncFontAndLangAttributes();
      renderAll(true);
      showToast('🗑️ All local health data & keys permanently erased from this device');
      break;
    }
  }
});

// Live Input Handlers (Biomarkers + Fuzzy Custom Test Search + Minor Age Guardian Check)
document.addEventListener('input', (e) => {
  if (e.target.id === 'prof-age') {
    const gWrap = document.getElementById('prof-guardian-wrap');
    if (gWrap) {
      gWrap.style.display = Number(e.target.value) < 18 ? '' : 'none';
    }
    return;
  }
  if (e.target.classList.contains('bio-input')) {
    const key = e.target.getAttribute('data-bio-key');
    if (!state.draftLabValues) state.draftLabValues = {};
    state.draftLabValues[key] = e.target.value;
    const activeId = e.target.id;
    const valBefore = e.target.value;
    renderViewport();
    const refocused = document.getElementById(activeId);
    if (refocused) {
      refocused.focus();
      refocused.value = valBefore;
    }
  } else if (e.target.id === 'custom-test-search') {
    const q = clampString(e.target.value, 120);
    const hidden = document.getElementById('picked-catalog-id');
    if (hidden) hidden.value = '';
    const box = document.getElementById('custom-test-suggestions');
    if (box) {
      const matches = searchTestsFuzzy(q, 6);
      box.innerHTML = renderTestSuggestionRows(q, matches, '');
    }
  }
});

document.addEventListener('change', async (e) => {
  // Auto-update Next Due Date when Frequency dropdown changes in Add Doctor Test Modal
  if (e.target.id === 'custom-test-freq') {
    const dueEl = document.getElementById('custom-test-due');
    if (dueEl) dueEl.value = computeDefaultNextDueDate(e.target.value);
    return;
  }

  // Ephemeral Camera / Image / PDF Scanner Handler (Extracts data & immediately deletes file!)
  if (e.target.classList.contains('doc-scan-input') && e.target.files && e.target.files[0]) {
    const inputEl = e.target;
    const file = inputEl.files[0];
    const docType = inputEl.getAttribute('data-scan-role') || 'lab_report';
    const profile = getActiveProfile();
    if (!profile) {
      inputEl.value = '';
      return;
    }

    // Verify genuine PDF / Image magic bytes & 15 MB size cap before parsing
    const magicCheck = await validateScanFileMagicBytes(file);
    if (!magicCheck.ok) {
      inputEl.value = '';
      showToast(magicCheck.reason);
      return;
    }

    state.scanningBusy = true;
    state.lastScanBanner = '';
    state.scanningStatus = isGeminiFreeActive()
      ? 'Extracting values via Gemini Free Tier (store: false) & discarding file…'
      : 'Extracting values in memory ($0) & discarding file…';
    renderViewport();

    let rawDataUrl = null;
    let finalDataUrl = null;
    let base64Data = null;

    try {
      rawDataUrl = await readFileAsDataUrl(file);
      finalDataUrl = rawDataUrl;
      let mimeType = magicCheck.detectedMime;
      let fallbackText = '';

      if (mimeType === 'application/pdf') {
        if (!isGeminiFreeActive()) {
          const ab = await file.arrayBuffer();
          fallbackText = await extractTextFromPdfClientSide(ab);
        }
      } else {
        const normImg = await normalizeImageInMemory(rawDataUrl, 1600);
        finalDataUrl = normImg.dataUrl;
        mimeType = normImg.mimeType;
        if (!isGeminiFreeActive()) {
          state.scanningStatus = 'Running free browser OCR in memory…';
          renderViewport();
          fallbackText = await extractTextFromImageOcrClientSide(finalDataUrl);
        }
      }

      base64Data = finalDataUrl.includes(',') ? finalDataUrl.split(',')[1] : '';
      const scanOut = await scanDocumentWithZeroCostEngine({
        docType,
        mimeType,
        base64Data,
        fallbackRawText: fallbackText
      });

      if (docType === 'prescription') {
        const mergedMeds = new Set([...(profile.medications || []), ...(scanOut.matchedMedClassIds || [])]);
        profile.medications = Array.from(mergedMeds);
        if (scanOut.detectedRxLines && scanOut.detectedRxLines.length) {
          const cleanRxLines = scanOut.detectedRxLines.map((ln) => clampString(scrubDirectIdentifiers(ln), 80));
          const notesSet = new Set([...(profile.customMedNotes || []), ...cleanRxLines]);
          profile.customMedNotes = Array.from(notesSet).filter(Boolean).slice(0, 15);
        }
        saveVault(state.vault);
        state.lastScanBanner = `${scanOut.summary} Original prescription file was immediately deleted from memory.`;
        showToast('💊 Extracted prescription info & deleted file!');
      } else {
        const extractedCount = Object.keys(scanOut.values || {}).length;
        if (extractedCount > 0) {
          const newRep = {
            id: 'rep_' + Date.now(),
            date: new Date().toISOString().slice(0, 10),
            note: 'Scanned Lab Report (file discarded)',
            values: scanOut.values
          };
          if (!profile.labReports) profile.labReports = [];
          profile.labReports.unshift(newRep);
          state.draftLabValues = { ...scanOut.values };
          saveVault(state.vault);
          state.lastScanBanner = `Extracted ${extractedCount} test marker(s) into Lab Check. Original document was immediately deleted from memory.`;
          showToast(`✨ Extracted ${extractedCount} markers & deleted file!`);
        } else {
          state.lastScanBanner = `${scanOut.summary} (Original document deleted immediately.)`;
          showToast('🗑️ File discarded. No standard markers detected');
        }
      }
    } catch (_) {
      showToast('Could not read file, uploaded document discarded');
    } finally {
      // Strictly wipe file input and all in-memory byte references immediately
      rawDataUrl = null;
      finalDataUrl = null;
      base64Data = null;
      inputEl.value = '';
      state.scanningBusy = false;
      state.scanningStatus = '';
      renderAll(false);
    }
    return;
  }

  // Backup JSON / Encrypted JSON Restore (Prototype-Pollution & Allowlist Schema Protected)
  if (e.target.id === 'import-vault-input' && e.target.files && e.target.files[0]) {
    const file = e.target.files[0];
    e.target.value = '';
    if (file.size > MAX_BACKUP_BYTES) {
      showToast('Backup file exceeds 1 MB safe limit');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const rawParsed = safeJsonParse(String(reader.result));
        if (isEncryptedVaultEnvelope(rawParsed)) {
          openDecryptBackupSheet(rawParsed);
          return;
        }
        const sanitized = sanitizeImportedVault(rawParsed);
        if (sanitized) {
          sanitized.vaultCode = sanitized.vaultCode || generateThreeWordKey();
          saveVault(sanitized);
          state.vault = sanitized;
          state.mode = 'dashboard';
          state.activeTab = 'plan';
          state.draftLabValues = null;
          closeSheet();
          await refreshActiveProfileDocs();
          renderAll(true);
          showToast('Restored health plan from backup!');
        } else {
          showToast('Invalid backup file schema');
        }
      } catch (_) {
        showToast('Could not parse backup JSON');
      }
    };
    reader.readAsText(file);
  }
});

// Form Submissions
document.addEventListener('submit', async (e) => {
  if (e.target.id === 'encrypt-backup-form') {
    e.preventDefault();
    if (!state.vault || state.vault.isDemo) return;
    const pass = document.getElementById('enc-backup-pass')?.value || '';
    try {
      const envelope = await encryptVaultWithPassphrase(state.vault, pass);
      const blob = new Blob([JSON.stringify(envelope, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `swasthsakhi-${state.vault.vaultCode}.enc.json`;
      a.click();
      URL.revokeObjectURL(url);
      closeSheet();
      showToast('🔒 Downloaded AES-256 encrypted backup!');
    } catch (err) {
      showToast(err.message || 'Could not encrypt backup');
    }
  } else if (e.target.id === 'decrypt-backup-form') {
    e.preventDefault();
    if (!pendingEncryptedEnvelope) return;
    const pass = document.getElementById('dec-backup-pass')?.value || '';
    try {
      const decryptedRaw = await decryptVaultWithPassphrase(pendingEncryptedEnvelope, pass);
      const sanitized = sanitizeImportedVault(decryptedRaw);
      if (!sanitized) {
        showToast('Decrypted file did not match Swasth Sakhi format');
        return;
      }
      pendingEncryptedEnvelope = null;
      saveVault(sanitized);
      state.vault = sanitized;
      state.mode = 'dashboard';
      state.activeTab = 'plan';
      state.draftLabValues = null;
      closeSheet();
      await refreshActiveProfileDocs();
      renderAll(true);
      showToast('🔓 Decrypted & restored health plan!');
    } catch (_) {
      showToast('Incorrect passphrase or corrupted encrypted backup');
    }
  } else if (e.target.id === 'wiz-finish-form') {
    e.preventDefault();
    const dpdpConsent = Boolean(document.getElementById('wiz-dpdp-consent')?.checked);
    if (!dpdpConsent) {
      showToast('Please confirm local health data consent to build your plan');
      return;
    }
    const isMinor = Number(state.wizard.age) < 18;
    const guardianConsent = isMinor ? Boolean(document.getElementById('wiz-guardian-consent')?.checked) : true;
    if (isMinor && !guardianConsent) {
      showToast('Parent or lawful guardian consent is required for under-18 profiles');
      return;
    }

    const rxPaste = scrubDirectIdentifiers(document.getElementById('wiz-rx-paste')?.value || '');
    const threeWordCode = clampString(document.getElementById('wiz-sakhi-key')?.value || '', 64);
    const rxParsed = extractMedicationsFromText(rxPaste);
    const mergedMeds = Array.from(new Set([...(state.wizard.medications || []), ...rxParsed.matchedClassIds]));

    // Map family cancer history or vegetarian diet to conditions where helpful
    const condSet = new Set(state.wizard.conditions || []);
    if (state.wizard.medicalHistory.diet === 'vegetarian') condSet.add('vegetarian');
    if (
      state.wizard.medicalHistory.familyHistory.includes('breast_ovarian_ca') ||
      state.wizard.medicalHistory.familyHistory.includes('uterine_cervical_ca')
    ) {
      condSet.add('family_cancer');
    }

    const newProfile = {
      id: 'prof_' + Date.now(),
      name: clampString(state.wizard.name || 'My Plan', 60),
      relation: clampString(state.wizard.relation || 'Self', 40),
      age: Number(state.wizard.age) || 34,
      guardianAffirmed: guardianConsent,
      phase: state.wizard.phase || 'pre_menopausal',
      heightCm: Number(state.wizard.heightCm) || null,
      weightKg: Number(state.wizard.weightKg) || null,
      conditions: Array.from(condSet),
      medications: mergedMeds,
      customMedNotes: rxParsed.detectedRxLines.map((n) => clampString(scrubDirectIdentifiers(n), 80)),
      medicalHistory: { ...state.wizard.medicalHistory },
      customTests: [],
      completedTests: {},
      labReports: []
    };

    const sessionOnlyDevice = Boolean(document.getElementById('wiz-shared-device')?.checked);
    state.vault = createPersonalVaultFromOnboarding(newProfile, {
      threeWordCode,
      guardianAffirmed: isMinor && guardianConsent,
      sessionOnlyDevice
    });
    state.mode = 'dashboard';
    state.activeTab = 'plan';
    state.dashBatchTab = 'all';
    state.draftLabValues = null;
    await refreshActiveProfileDocs();
    renderAll(true);
    showToast(`✨ Built ${newProfile.name}’s Tailored Health Dashboard!`);
  } else if (e.target.id === 'add-doctor-test-form') {
    e.preventDefault();
    const profile = getActiveProfile();
    if (!profile) return;

    const searchName = clampString(document.getElementById('custom-test-search')?.value || '', 110);
    if (!searchName) {
      showToast('Please enter or select a test name');
      return;
    }

    const pickedId = document.getElementById('picked-catalog-id')?.value || '';
    const freqId = document.getElementById('custom-test-freq')?.value || '12m';
    const freqObj = FREQUENCY_OPTIONS.find((f) => f.id === freqId) || FREQUENCY_OPTIONS[4];
    const nextDueDate = document.getElementById('custom-test-due')?.value || computeDefaultNextDueDate(freqId);
    const accessTier = document.getElementById('custom-test-tier')?.value || 'diagnostic_center';

    const catalogMatch =
      (pickedId && pickedId !== '__custom__' && getUnifiedTestCatalog().find((c) => c.id === pickedId)) ||
      getUnifiedTestCatalog().find((c) => c.name.toLowerCase() === searchName.toLowerCase());

    const customEntry = {
      id: catalogMatch ? catalogMatch.id : 'cust_' + Date.now(),
      name: catalogMatch ? catalogMatch.name : searchName,
      category: catalogMatch ? catalogMatch.category : 'blood',
      accessTier: catalogMatch ? catalogMatch.accessTier : accessTier,
      freqId,
      frequencyLabel: freqObj.label,
      nextDueDate,
      inrRange: catalogMatch ? catalogMatch.inrRange : 'Doctor Prescribed',
      whereInIndia: catalogMatch
        ? catalogMatch.whereInIndia
        : 'NABL pathology lab or diagnostic center per your doctor’s requisition.',
      whyItMatters: catalogMatch
        ? catalogMatch.whyItMatters
        : 'Custom test added based on your doctor’s recommendation.',
      prepNote: catalogMatch
        ? catalogMatch.prepNote
        : 'Follow fasting or timing instructions specified on your prescription.'
    };

    if (!profile.customTests) profile.customTests = [];
    // Replace if already present, else prepend
    profile.customTests = [
      customEntry,
      ...profile.customTests.filter((ct) => ct.id !== customEntry.id)
    ];

    saveVault(state.vault);
    closeSheet();
    state.activeTab = 'plan';
    state.dashBatchTab = 'all';
    renderAll(false);
    showToast(`✓ Added "${customEntry.name}" (Next due: ${nextDueDate})`);
  } else if (e.target.id === 'sakhi-chat-form') {
    e.preventDefault();
    const inp = document.getElementById('sakhi-chat-input');
    const txt = inp ? inp.value : '';
    if (inp) inp.value = '';
    await handleSendSakhiPrompt(txt);
  } else if (e.target.id === 'free-ai-settings-form') {
    e.preventDefault();
    const provider = document.getElementById('ai-provider-select')?.value || 'local_free';
    const model = document.getElementById('ai-model-select')?.value || 'gemini-3.5-flash-lite';
    const apiKey = clampString(document.getElementById('ai-free-key')?.value || '', 200);
    const sessionOnlyKey = Boolean(document.getElementById('ai-session-only')?.checked);
    const crossBorderConsent = Boolean(document.getElementById('ai-crossborder-consent')?.checked);

    if (provider === 'gemini_free' && apiKey && !crossBorderConsent) {
      showToast('Please tick External AI Consent to use Gemini API, or select Local Companion');
      return;
    }

    saveAiConfig({ provider, model, apiKey, sessionOnlyKey, crossBorderConsent });
    closeSheet();
    renderAll(false);
    showToast(
      provider === 'gemini_free' && apiKey && crossBorderConsent
        ? '⚡ $0 Gemini Free Tier enabled!'
        : '🌱 Using Built-in $0 Local Companion'
    );
  } else if (e.target.id === 'user-feedback-form') {
    e.preventDefault();
    const easeRating =
      document.querySelector('#fb-ease-group .choice-tile.selected')?.getAttribute('data-val') || '5';
    const pickedMeaning =
      document.querySelector('#fb-meaning-group .choice-tile.selected')?.getAttribute('data-val') ||
      'very_meaningful';
    const actionIntent = document.getElementById('fb-action-intent')?.value || 'yes_book';
    const taskArea = document.getElementById('fb-task-area')?.value || 'general';
    const comment = document.getElementById('fb-comment')?.value || '';
    const contextMeta = document.getElementById('fb-context-meta')?.value || '';

    const payload = sanitizeFeedbackPayload({
      easeRating,
      meaningfulness: pickedMeaning,
      actionIntent,
      taskArea,
      comment,
      contextMeta
    });

    try {
      const res = await submitFeedbackToGoogleForm(payload);
      if (res.mode === 'google_form') {
        closeSheet();
        showToast('🙏 Thank you! Feedback sent directly to the team sheet.');
      } else {
        copyPlainText(res.summaryText, '🙏 Feedback saved & copied! Paste to WhatsApp or Google Form.');
        openSheet(`
          <div class="stack" style="gap:12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <h2 class="h2">🙏 Thank You for Testing!</h2>
              <button type="button" class="btn btn-outline btn-sm" data-action="close-sheet">✕</button>
            </div>
            <p class="body-sm">Your feedback is copied to your clipboard (zero personal health data included). Share it back on WhatsApp or paste into the feedback sheet:</p>
            <pre style="white-space:pre-wrap;background:var(--bg-canvas);padding:12px;border-radius:12px;border:1px solid var(--border-soft);font-family:inherit;font-size:0.78rem;">${escapeHtml(res.summaryText)}</pre>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn btn-whatsapp" style="flex:1;" id="fb-wa-share-btn">📲 Send on WhatsApp</button>
              <button type="button" class="btn btn-outline" data-action="close-sheet">Done</button>
            </div>
          </div>
        `);
        document.getElementById('fb-wa-share-btn')?.addEventListener('click', () => shareOrCopyText(res.summaryText));
      }
    } catch (_) {
      showToast('Could not send right now. Please try again or copy your note.');
    }
  } else if (e.target.id === 'meds-editor-form') {
    e.preventDefault();
    const profile = getActiveProfile();
    if (!profile) return;
    const pasted = scrubDirectIdentifiers(document.getElementById('meds-paste-box')?.value || '');
    const rxParsed = extractMedicationsFromText(pasted);
    const chipIds = Array.from(
      e.target.querySelectorAll('#meds-editor-chips .SelectableChip.selected')
    ).map((el) => el.getAttribute('data-med-id'));

    profile.medications = Array.from(new Set([...chipIds, ...rxParsed.matchedClassIds]));
    if (rxParsed.detectedRxLines.length) {
      const cleanLines = rxParsed.detectedRxLines.map((n) => clampString(scrubDirectIdentifiers(n), 80));
      profile.customMedNotes = Array.from(new Set([...(profile.customMedNotes || []), ...cleanLines])).slice(0, 15);
    }
    saveVault(state.vault);
    closeSheet();
    renderAll(false);
    showToast('💊 Updated medications & tailored screening checks!');
  } else if (e.target.id === 'signin-existing-form') {
    e.preventDefault();
    const code = clampString(document.getElementById('signin-code')?.value || '', 64);
    const alias = clampString(document.getElementById('signin-alias')?.value || '', 80);
    const found = signInExistingVault({ threeWordCode: code, contactAlias: alias });
    if (found) {
      state.vault = found;
      state.mode = 'dashboard';
      state.activeTab = 'plan';
      state.draftLabValues = null;
      closeSheet();
      await refreshActiveProfileDocs();
      renderAll(true);
      showToast('Welcome back!');
    } else {
      showToast('No matching saved plan on this device. Try Restore File or Build Plan');
    }
  } else if (e.target.id === 'profile-editor-form') {
    e.preventDefault();
    if (!state.vault) return;
    const form = e.target;
    const pid = form.getAttribute('data-profile-id');
    const isNew = form.getAttribute('data-is-new') === '1';
    const ageNum = Math.max(11, Math.min(105, Number(document.getElementById('prof-age').value) || 35));
    const guardianChecked = Boolean(document.getElementById('prof-guardian-consent')?.checked);

    if (ageNum < 18 && !guardianChecked) {
      showToast('Parent or lawful guardian consent is required for under-18 profiles');
      return;
    }

    const selectedConds = Array.from(
      form.querySelectorAll('#prof-conditions-chips .SelectableChip.selected')
    ).map((el) => el.getAttribute('data-cond-id'));

    const updated = {
      id: pid,
      name: clampString(document.getElementById('prof-name').value || 'Family Member', 60),
      relation: clampString(document.getElementById('prof-relation').value, 40),
      age: ageNum,
      guardianAffirmed: ageNum < 18 ? guardianChecked : true,
      phase: document.getElementById('prof-phase').value,
      heightCm: Number(document.getElementById('prof-height').value) || null,
      weightKg: Number(document.getElementById('prof-weight').value) || null,
      conditions: selectedConds
    };

    if (isNew) {
      updated.medications = [];
      updated.customTests = [];
      updated.completedTests = {};
      updated.labReports = [];
      state.vault.profiles.push(updated);
    } else {
      const idx = state.vault.profiles.findIndex((p) => p.id === pid);
      if (idx >= 0) {
        state.vault.profiles[idx] = {
          ...state.vault.profiles[idx],
          ...updated
        };
      }
    }

    state.vault.activeProfileId = updated.id;
    state.draftLabValues = null;
    saveVault(state.vault);
    closeSheet();
    state.activeTab = 'plan';
    await refreshActiveProfileDocs();
    renderAll(true);
    showToast(`Updated ${updated.name}’s Dashboard`);
  } else if (e.target.id === 'sakhi-login-form') {
    e.preventDefault();
    if (!state.vault) return;
    const words = clampString(document.getElementById('sakhi-three-words')?.value || '', 64);
    const alias = clampString(document.getElementById('sakhi-contact-alias')?.value || '', 80);
    const { vault, mode } = upgradeVaultWithSakhiKey(state.vault, {
      threeWordCode: words,
      contactAlias: alias
    });
    state.vault = vault;
    state.draftLabValues = null;
    closeSheet();
    renderAll(false);
    showToast(
      mode === 'switched'
        ? `🔑 Switched to ${vault.vaultCode}`
        : `🔑 Saved with 3-Word Key: ${vault.vaultCode}`
    );
  }
});

// Auto-advance Hero Fact Carousel in exact sync with CSS story progress bar + mobile touch swipe
document.addEventListener('animationend', (e) => {
  if (e.animationName === 'heroSegProgress' && state.mode === 'landing') {
    setHeroFactSlide(state.heroFactIdx + 1);
  }
});

let heroTouchStartX = null;
document.addEventListener(
  'touchstart',
  (e) => {
    if (e.target.closest && e.target.closest('#hero-fact-rotator') && e.touches.length === 1) {
      heroTouchStartX = e.touches[0].clientX;
    } else {
      heroTouchStartX = null;
    }
  },
  { passive: true }
);
document.addEventListener(
  'touchend',
  (e) => {
    if (heroTouchStartX === null || !e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - heroTouchStartX;
    heroTouchStartX = null;
    if (Math.abs(dx) > 42 && state.mode === 'landing') {
      setHeroFactSlide(dx < 0 ? state.heroFactIdx + 1 : state.heroFactIdx - 1);
    }
  },
  { passive: true }
);

// Shared-device idle auto-lock: locks named 3-Word Key sessions after 15 minutes of inactivity
let idleTimer = null;
function resetIdleLockTimer() {
  clearTimeout(idleTimer);
  if (state.mode === 'dashboard' && state.vault && !state.vault.isDemo && !state.vault.isGuest) {
    idleTimer = setTimeout(() => {
      clearActiveSessionToLanding();
      state.mode = 'landing';
      closeSheet();
      renderAll(true);
      showToast('🔒 Session locked after inactivity to protect family privacy');
    }, 15 * 60 * 1000);
  }
}
['click', 'keydown', 'touchstart'].forEach((evt) =>
  document.addEventListener(evt, resetIdleLockTimer, { passive: true })
);

// Register Offline PWA Service Worker (moved out of index.html so strict CSP blocks inline scripts)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {});
  });
}

syncFontAndLangAttributes();
refreshActiveProfileDocs().then(() => {
  renderAll(false);
  resetIdleLockTimer();
});
