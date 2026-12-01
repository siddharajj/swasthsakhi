// Swasth Sakhi: Ephemeral Report & Prescription Scanner View + Sakhi AI Drawer + Custom Test Modal
// Zero-Retention Architecture: Uploaded images/PDFs are extracted in memory and immediately deleted.
import { MEDICATION_CLASSES } from './medicationsEngine.js';
import { BIOMARKERS_SPEC } from './analyzerEngine.js';
import { FREQUENCY_OPTIONS, searchTestsFuzzy, computeDefaultNextDueDate } from './testCatalogSearch.js';
import { isGeminiFreeActive, loadAiConfig } from './sakhiAi.js';
import { escapeHtml } from './viewsPlan.js';

export function renderReportsAndRxVaultView(profile, uiState) {
  const activeMeds = (profile.medications || [])
    .map((id) => MEDICATION_CLASSES.find((m) => m.id === id))
    .filter(Boolean);
  const customRxLines = profile.customMedNotes || [];
  const savedReports = profile.labReports || [];
  const geminiReady = isGeminiFreeActive();

  const extractedHistoryHtml = savedReports.length
    ? `<div class="checklist-grid">` +
      savedReports
        .map((rep) => {
          const valEntries = Object.entries(rep.values || {});
          return `
            <div class="card" style="padding:14px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
              <div>
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                  <span class="badge badge-home">📊 Extracted Values Only</span>
                  <span class="body-xs">${escapeHtml(rep.date)}</span>
                </div>
                <div class="h3" style="margin-top:5px;">${escapeHtml(rep.note || 'Extracted Lab Check')}</div>
                <div class="badge-row" style="margin-top:6px;">
                  ${valEntries
                    .slice(0, 8)
                    .map(([k, v]) => {
                      const sp = BIOMARKERS_SPEC.find((b) => b.key === k);
                      const lbl = sp ? sp.label.split(' (')[0] : k;
                      const unit = sp ? ' ' + sp.unit : '';
                      return `<span class="badge badge-rose">${escapeHtml(lbl)}: <strong>${escapeHtml(v)}${escapeHtml(unit)}</strong></span>`;
                    })
                    .join('')}
                  ${valEntries.length > 8 ? `<span class="body-xs">+${valEntries.length - 8} more</span>` : ''}
                </div>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span class="body-xs">🗑️ Original document discarded</span>
                <button type="button" class="btn btn-secondary btn-sm" data-action="open-report-in-analyzer" data-report-id="${escapeHtml(rep.id)}">
                  View in Lab Check →
                </button>
              </div>
            </div>
          `;
        })
        .join('') +
      `</div>`
    : `<div class="card" style="text-align:center;padding:24px 18px;">
         <div class="h3">No Extracted Lab Results Yet</div>
         <p class="body-xs" style="margin-top:4px;">Scan a report above, Swasth Sakhi extracts only the test numbers you need and immediately deletes the uploaded file.</p>
       </div>`;

  return `
    <div class="stack">
      <div class="dash-header-bar" style="margin-bottom:2px;">
        <div>
          <div class="eyebrow">Zero-Retention Ephemeral Scanner ($0)</div>
          <h1 class="h1" style="margin-top:2px;">Scan Reports &amp; Prescriptions</h1>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" data-action="open-ai-settings-sheet">
          ⚡ ${geminiReady ? 'Gemini Free Tier: Active' : 'Boost with $0 Gemini Free Key'}
        </button>
      </div>

      <!-- Zero Document Storage Guarantee Banner -->
      <div class="card" style="padding:12px 16px;background:var(--teal-50);border-color:#99f6e4;display:flex;align-items:center;gap:10px;">
        <span style="font-size:1.25rem;">🗑️</span>
        <div class="body-xs" style="color:#115e59;">
          <strong>Strict Zero-Document-Storage Privacy:</strong> Uploaded photos, camera captures, and PDFs are <strong>never saved or stored</strong>. We extract only the needed test numbers or medication names in temporary memory and immediately delete the document.
        </div>
      </div>

      <!-- Dual Ephemeral Scanners: Lab/Scan Report vs Doctor Prescription -->
      <div class="stats-two-col">
        <!-- Card 1: Scan Lab / Ultrasound Report -->
        <div class="card card-subtle">
          <span class="badge badge-home">🧪 Lab &amp; Ultrasound Reader</span>
          <h2 class="h2" style="margin-top:6px;">Extract Test Numbers from Report</h2>
          <p class="body-xs" style="margin-top:4px;">
            Snap a camera photo, pick an image, or select a PDF report, pulls out Hemoglobin, Ferritin, TSH, HbA1c, Vit D/B12, TVS mm, etc., and discards the file immediately.
          </p>

          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;">
            <label class="btn btn-primary btn-sm" style="cursor:pointer;flex:1;">
              📷 Camera Scan
              <input type="file" accept="image/*" capture="environment" data-scan-role="lab_report" class="doc-scan-input" hidden />
            </label>
            <label class="btn btn-outline btn-sm" style="cursor:pointer;flex:1;">
              📄 Read Image / PDF
              <input type="file" accept="image/*,application/pdf" data-scan-role="lab_report" class="doc-scan-input" hidden />
            </label>
          </div>
        </div>

        <!-- Card 2: Scan Doctor Prescription -->
        <div class="card" style="background:#fffbeb;border-color:#fde68a;">
          <span class="badge badge-rx">💊 Prescription Reader</span>
          <h2 class="h2" style="margin-top:6px;">Extract Medicines from Prescription</h2>
          <p class="body-xs" style="margin-top:4px;">
            Photograph or select a prescription PDF so Swasth Sakhi identifies active medicines (to tailor nutrient &amp; organ checks) and deletes the prescription image right after.
          </p>

          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;">
            <label class="btn btn-primary btn-sm" style="cursor:pointer;flex:1;">
              📷 Snap Prescription
              <input type="file" accept="image/*" capture="environment" data-scan-role="prescription" class="doc-scan-input" hidden />
            </label>
            <label class="btn btn-outline btn-sm" style="cursor:pointer;flex:1;">
              📄 Read Rx Image / PDF
              <input type="file" accept="image/*,application/pdf" data-scan-role="prescription" class="doc-scan-input" hidden />
            </label>
          </div>
        </div>
      </div>

      ${
        uiState.scanningBusy
          ? `<div class="card" style="text-align:center;background:var(--indigo-50);border-color:#c7d2fe;">
               <div class="h3" style="color:var(--indigo-700);">⏳ ${escapeHtml(uiState.scanningStatus || 'Extracting values in memory & discarding file…')}</div>
             </div>`
          : ''
      }

      ${
        uiState.lastScanBanner
          ? `<div class="card" style="background:#f0fdf4;border-color:#bbf7d0;padding:13px 16px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
               <div style="font-size:0.84rem;font-weight:750;color:#166534;">✅ ${escapeHtml(uiState.lastScanBanner)}</div>
               ${
                 savedReports.length
                   ? `<button type="button" class="btn btn-primary btn-sm" data-action="open-report-in-analyzer" data-report-id="${escapeHtml(savedReports[0].id)}">Open Full Breakdown in Lab Check →</button>`
                   : ''
               }
             </div>`
          : ''
      }

      <!-- Active Medications & Tailored Guidance Section -->
      <div class="card">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;">
          <div>
            <div class="eyebrow">Medication-Aware Plan Tailoring</div>
            <h2 class="h2">${escapeHtml(profile.name)}’s Extracted Medications (${activeMeds.length})</h2>
          </div>
          <button type="button" class="btn btn-outline btn-sm" data-action="open-meds-editor-sheet">
            + Edit / Paste Medicines
          </button>
        </div>

        ${
          customRxLines.length
            ? `<div class="badge-row" style="margin-bottom:10px;">
                 ${customRxLines.map((l) => `<span class="badge badge-clinic">Rx: ${escapeHtml(l)}</span>`).join('')}
               </div>`
            : ''
        }

        ${
          activeMeds.length
            ? `<div class="stack" style="gap:10px;">
                 ${activeMeds
                   .map(
                     (m) => `
                     <div style="padding:12px;border-radius:12px;background:var(--bg-canvas);border:1px solid var(--border-soft);">
                       <div style="font-size:0.86rem;font-weight:800;color:var(--plum-900);">💊 ${escapeHtml(m.label)}</div>
                       <div class="body-xs" style="margin-top:3px;color:var(--text-main);">${escapeHtml(m.wellnessNote)}</div>
                       <div class="body-xs" style="margin-top:4px;color:var(--teal-700);font-weight:700;">✓ Plan Adjustment: ${escapeHtml(m.monitoringWhy)}</div>
                     </div>
                   `
                   )
                   .join('')}
               </div>`
            : `<p class="body-xs">No active medications recorded yet. Scan a prescription above or click "+ Edit / Paste Medicines" to customize monitoring around regular tablets.</p>`
        }
      </div>

      <!-- Extracted Structured Results Log (Numbers Only, Zero Stored Files) -->
      <div>
        <div style="margin-bottom:10px;">
          <div class="eyebrow">Extracted Structured Data Only (Files Deleted)</div>
          <h2 class="h2">Saved Test Result Snapshots (${savedReports.length})</h2>
        </div>
        ${extractedHistoryHtml}
      </div>
    </div>
  `;
}

export function renderAddDoctorTestSheet(searchQuery = '', selectedItem = null) {
  const matches = searchTestsFuzzy(searchQuery, 6);
  const pickedFreq = selectedItem?.defaultFreq || '6m';
  const defaultDue = computeDefaultNextDueDate(pickedFreq);

  return `
    <div class="stack" style="gap:14px;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div class="eyebrow">Doctor-Prescribed Addition</div>
          <h2 class="h2">Add a Test Recommended by Your Doctor</h2>
        </div>
        <button type="button" class="btn btn-outline btn-sm" data-action="close-sheet">✕</button>
      </div>

      <p class="body-xs">
        Search our diagnostic database (typo-tolerant, e.g. try <em>"feritin"</em>, <em>"ca125"</em>, <em>"amh"</em>, <em>"usg stomach"</em>, <em>"2d echo"</em>) or type any custom test name:
      </p>

      <div class="field-group">
        <label class="field-label" for="custom-test-search">1. Search or Type Test Name</label>
        <input
          type="text"
          id="custom-test-search"
          class="input"
          autocomplete="off"
          placeholder="Type test name or abbreviation…"
          value="${escapeHtml(selectedItem ? selectedItem.name : searchQuery)}"
        />
      </div>

      <div id="custom-test-suggestions" class="stack" style="gap:6px;max-height:195px;overflow-y:auto;">
        ${renderTestSuggestionRows(searchQuery, matches, selectedItem?.id)}
      </div>

      <form id="add-doctor-test-form" class="stack" style="gap:12px;padding-top:8px;border-top:1px solid var(--border-soft);">
        <input type="hidden" id="picked-catalog-id" value="${escapeHtml(selectedItem ? selectedItem.id : '')}" />

        <div class="grid-2 grid-2-responsive">
          <div class="field-group">
            <label class="field-label" for="custom-test-freq">2. Recommended Frequency</label>
            <select id="custom-test-freq" class="select">
              ${FREQUENCY_OPTIONS.map(
                (f) => `<option value="${f.id}" ${f.id === pickedFreq ? 'selected' : ''}>${escapeHtml(f.label)}</option>`
              ).join('')}
            </select>
          </div>
          <div class="field-group">
            <label class="field-label" for="custom-test-due">3. When Is the Next Test Due?</label>
            <input type="date" id="custom-test-due" class="input" required value="${defaultDue}" />
          </div>
        </div>

        <div class="pill-scroll">
          <span class="body-xs" style="align-self:center;font-weight:700;">Quick Due:</span>
          <button type="button" class="filter-pill" data-action="quick-due-offset" data-days="7">In 1 Week</button>
          <button type="button" class="filter-pill" data-action="quick-due-offset" data-days="30">In 1 Month</button>
          <button type="button" class="filter-pill" data-action="quick-due-offset" data-days="90">In 3 Months</button>
          <button type="button" class="filter-pill" data-action="quick-due-offset" data-days="180">In 6 Months</button>
          <button type="button" class="filter-pill" data-action="quick-due-offset" data-days="365">In 1 Year</button>
        </div>

        <div class="field-group">
          <label class="field-label" for="custom-test-tier">Where Is This Done?</label>
          <select id="custom-test-tier" class="select">
            <option value="direct_home" ${selectedItem?.accessTier === 'direct_home' ? 'selected' : ''}>🏠 Home Blood/Urine Sample or Walk-In Path Lab</option>
            <option value="diagnostic_center" ${!selectedItem || selectedItem?.accessTier === 'diagnostic_center' ? 'selected' : ''}>🏥 Diagnostic Imaging Center / Clinic</option>
            <option value="rx_mandatory" ${selectedItem?.accessTier === 'rx_mandatory' ? 'selected' : ''}>📋 Specialist / Hospital Procedure</option>
          </select>
        </div>

        <button type="submit" class="btn btn-primary btn-block">
          + Add Test &amp; Schedule Due Date
        </button>
      </form>
    </div>
  `;
}

export function renderTestSuggestionRows(rawQuery, matches, selectedId = '') {
  const trimmed = String(rawQuery || '').trim();
  const rows = matches.map(
    (m) => `
      <button
        type="button"
        class="choice-tile ${selectedId === m.id ? 'selected' : ''}"
        style="padding:9px 12px;display:flex;justify-content:space-between;align-items:center;gap:8px;"
        data-action="pick-suggested-test"
        data-catalog-id="${escapeHtml(m.id)}"
      >
        <div style="min-width:0;">
          <div style="font-size:0.82rem;font-weight:750;color:var(--text-main);">${escapeHtml(m.name)}</div>
          <div class="body-xs">${escapeHtml(m.inrRange || '')}</div>
        </div>
        <span class="badge badge-rose" style="flex-shrink:0;">Select</span>
      </button>
    `
  );

  if (trimmed.length >= 2 && !matches.some((m) => m.name.toLowerCase() === trimmed.toLowerCase())) {
    rows.push(`
      <button
        type="button"
        class="choice-tile ${selectedId === '__custom__' ? 'selected' : ''}"
        style="padding:9px 12px;border-style:dashed;border-color:var(--plum-700);background:var(--rose-50);"
        data-action="pick-custom-typed-test"
      >
        <div style="font-size:0.82rem;font-weight:800;color:var(--plum-800);">
          + Add "${escapeHtml(trimmed)}" as Custom Doctor-Ordered Test
        </div>
        <div class="body-xs">Not in standard list? Click to add with your exact spelling.</div>
      </button>
    `);
  }

  return rows.join('');
}

export function renderSakhiAiChatSheet(profile, chatMessages, aiBusy) {
  const cfg = loadAiConfig();
  const geminiActive = isGeminiFreeActive(cfg);

  const formatBubble = (txt) =>
    escapeHtml(txt)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/`([^`]+)`/g, '<code style="background:rgba(0,0,0,0.06);padding:1px 5px;border-radius:4px;">$1</code>')
      .replace(/\n/g, '<br/>');

  const bubblesHtml = chatMessages
    .map((m) => {
      const isUser = m.role === 'user';
      return `
        <div style="display:flex;justify-content:${isUser ? 'flex-end' : 'flex-start'};">
          <div style="max-width:88%;padding:11px 14px;border-radius:${isUser ? '16px 16px 4px 16px' : '16px 16px 16px 4px'};background:${
            isUser ? 'var(--plum-800)' : 'var(--bg-canvas)'
          };color:${isUser ? '#fff' : 'var(--text-main)'};border:${isUser ? 'none' : '1px solid var(--border-soft)'};font-size:0.83rem;line-height:1.5;">
            ${formatBubble(m.text)}
          </div>
        </div>
      `;
    })
    .join('');

  return `
    <div style="display:flex;flex-direction:column;height:min(76dvh, 620px);">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding-bottom:10px;border-bottom:1px solid var(--border-soft);flex-shrink:0;">
        <div>
          <div style="display:flex;align-items:center;gap:6px;">
            <span style="font-size:1.15rem;">💬</span>
            <h2 class="h2">Sakhi AI Companion</h2>
            <span class="badge badge-home">$0 Free</span>
          </div>
          <div class="body-xs">
            ${geminiActive ? '⚡ Gemini Free Tier Active' : '🌱 Built-in Free Companion'} • Non-medical literacy for ${escapeHtml(profile.name)}
          </div>
        </div>
        <div style="display:flex;gap:6px;">
          <button type="button" class="btn btn-outline btn-sm" data-action="open-ai-settings-sheet" title="Configure $0 Free Gemini Key">⚙️</button>
          <button type="button" class="btn btn-outline btn-sm" data-action="close-sheet">✕</button>
        </div>
      </div>

      <div id="sakhi-chat-scroll" style="flex:1;overflow-y:auto;padding:12px 2px;display:flex;flex-direction:column;gap:10px;">
        ${bubblesHtml}
        ${
          aiBusy
            ? `<div class="body-xs" style="color:var(--plum-800);font-weight:700;padding:4px 8px;">Sakhi is thinking…</div>`
            : ''
        }
      </div>

      <div class="pill-scroll" style="padding:6px 0;flex-shrink:0;">
        <button type="button" class="filter-pill" data-action="sakhi-quick-prompt" data-prompt="Ask me step-by-step for my test results">📋 Enter Results Step-by-Step</button>
        <button type="button" class="filter-pill" data-action="sakhi-quick-prompt" data-prompt="Explain my saved test results in simple words">🔍 Explain My Results</button>
        <button type="button" class="filter-pill" data-action="sakhi-quick-prompt" data-prompt="What questions should I ask my doctor at my next visit?">👩‍⚕️ Doctor Questions</button>
      </div>

      <form id="sakhi-chat-form" style="display:flex;gap:8px;padding-top:8px;border-top:1px solid var(--border-soft);flex-shrink:0;">
        <input
          type="text"
          id="sakhi-chat-input"
          class="input"
          autocomplete="off"
          placeholder="Type in your preferred language… e.g. Hb is 10.6, TSH is 5.1"
        />
        <button type="submit" class="btn btn-primary" style="flex-shrink:0;" ${aiBusy ? 'disabled' : ''}>Send</button>
      </form>
    </div>
  `;
}

export function renderFreeAiSettingsSheet() {
  const cfg = loadAiConfig();
  return `
    <div class="stack" style="gap:14px;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div class="eyebrow">100% Zero-Cost ($0) AI Setup</div>
          <h2 class="h2">Free-Tier AI &amp; Scanner Settings</h2>
        </div>
        <button type="button" class="btn btn-outline btn-sm" data-action="close-sheet">✕</button>
      </div>

      <p class="body-xs">
        Swasth Sakhi costs <strong>$0 forever</strong>. It works out of the box with our built-in local companion &amp; OCR, and <strong>never stores uploaded documents</strong>. Optionally add your own <strong>free</strong> Google AI Studio key for 22-language generative chat &amp; handwritten prescription/photo vision.
      </p>

      <form id="free-ai-settings-form" class="stack" style="gap:12px;">
        <div class="field-group">
          <label class="field-label" for="ai-provider-select">Assistant Mode</label>
          <select id="ai-provider-select" class="select">
            <option value="local_free" ${cfg.provider === 'local_free' ? 'selected' : ''}>Built-in Local Companion &amp; Browser OCR ($0 • No Key Needed)</option>
            <option value="gemini_free" ${cfg.provider === 'gemini_free' ? 'selected' : ''}>Google Gemini API, Free Tier ($0 Key from aistudio.google.com)</option>
          </select>
        </div>

        <div class="field-group">
          <label class="field-label" for="ai-model-select">Gemini Free-Tier Model</label>
          <select id="ai-model-select" class="select notranslate" translate="no">
            <option value="gemini-3.5-flash-lite" ${cfg.model === 'gemini-3.5-flash-lite' ? 'selected' : ''}>gemini-3.5-flash-lite (Recommended • Highest Free Quota)</option>
            <option value="gemini-4-hydrogen" ${cfg.model === 'gemini-4-hydrogen' ? 'selected' : ''}>gemini-4-hydrogen (Balanced Multimodal)</option>
          </select>
        </div>

        <div class="field-group">
          <label class="field-label" for="ai-free-key">Google AI Studio Free API Key</label>
          <input type="password" id="ai-free-key" class="input notranslate" translate="no" autocomplete="off" placeholder="AIzaSy..." value="${escapeHtml(cfg.apiKey || '')}" />
          <label style="display:flex;align-items:center;gap:6px;margin-top:6px;font-size:0.76rem;color:var(--text-secondary);cursor:pointer;">
            <input type="checkbox" id="ai-session-only" ${cfg.sessionOnlyKey !== false ? 'checked' : ''} />
            <span>Session-only key (clears automatically when you close this browser tab)</span>
          </label>
          <label style="display:flex;align-items:flex-start;gap:6px;margin-top:6px;font-size:0.75rem;color:var(--text-secondary);cursor:pointer;">
            <input type="checkbox" id="ai-crossborder-consent" ${cfg.crossBorderConsent ? 'checked' : ''} style="margin-top:2px;" />
            <span><strong>External AI Consent (DPDP / GDPR):</strong> When Gemini mode is selected, I consent to sending PII-scrubbed chat prompts or transient report scans directly from my browser to Google's Gemini API (<code>store: false</code>). Leave on Local Companion for 100% on-device processing.</span>
          </label>
        </div>

        <div style="display:flex;gap:8px;">
          <button type="submit" class="btn btn-primary" style="flex:1;">Save $0 AI Settings</button>
          <button type="button" class="btn btn-outline" data-action="open-sakhi-chat">Back to Chat</button>
        </div>
      </form>
    </div>
  `;
}

export function renderMedicationsEditorSheet(profile) {
  const medSet = new Set(profile.medications || []);
  return `
    <div class="stack" style="gap:14px;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div class="eyebrow">Prescription Customization</div>
          <h2 class="h2">Edit ${escapeHtml(profile.name)}’s Regular Medicines</h2>
        </div>
        <button type="button" class="btn btn-outline btn-sm" data-action="close-sheet">✕</button>
      </div>

      <form id="meds-editor-form" class="stack" style="gap:12px;">
        <div class="field-group">
          <label class="field-label" for="meds-paste-box">Paste Prescription Text (Auto-detects Indian brands &amp; generics)</label>
          <textarea id="meds-paste-box" class="textarea" rows="2" placeholder="e.g. Tab Thyronorm 50mcg OD, Tab Glycomet 500 BD, Tab Telma 40, Shelcal 500"></textarea>
        </div>

        <div class="field-group">
          <label class="field-label">Or Toggle Medication Groups Directly</label>
          <div class="chip-grid" id="meds-editor-chips">
            ${MEDICATION_CLASSES.map(
              (m) => `
                <button type="button" class="SelectableChip ${medSet.has(m.id) ? 'selected' : ''}" data-action="toggle-form-cond" data-med-id="${m.id}">
                  💊 ${escapeHtml(m.label)}
                </button>
              `
            ).join('')}
          </div>
        </div>

        <button type="submit" class="btn btn-primary btn-block">Save Medications &amp; Tailor Plan</button>
      </form>
    </div>
  `;
}
