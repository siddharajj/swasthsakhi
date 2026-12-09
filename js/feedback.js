// Swasth Sakhi: Privacy-Safe User Testing & Meaningful-Value Feedback Module ($0)
// Collects ONLY task usability & product-meaningfulness feedback plus non-identifying context
// (current view, screen width, language code). NEVER attaches user names, ages, conditions, or lab numbers.

import { clampString, scrubDirectIdentifiers } from './security.js';

// Paste your Google Form `formResponse` URL and `entry.<id>` mappings here once created
// (see USER_TESTING_PLAYBOOK.md for the 2-minute setup).
export const FEEDBACK_CONFIG = {
  googleFormActionUrl: '', // e.g. 'https://docs.google.com/forms/d/e/YOUR_FORM_ID/formResponse'
  googleFormShareUrl: '', // Optional fallback link if user prefers opening Google Form in a new tab
  entries: {
    meaningfulness: '', // e.g. 'entry.111111111'
    actionIntent: '', // e.g. 'entry.222222222'
    taskArea: '', // e.g. 'entry.333333333'
    comment: '', // e.g. 'entry.444444444'
    contextMeta: '' // e.g. 'entry.555555555'
  }
};

export const TESTER_TASKS = [
  {
    id: 'task_home',
    title: 'Task 1: 20-Second First Impression',
    prompt: 'Read the Home Page briefly. Is it immediately clear who this is for, why it exists, and whether you can trust its privacy?'
  },
  {
    id: 'task_plan',
    title: 'Task 2: Build a Plan (or Try Demo)',
    prompt: 'Tap "Start Health Profile" (or "Try Live Demo"). Notice any step where you hesitate, feel unsure, or feel overwhelmed.'
  },
  {
    id: 'task_action',
    title: 'Task 3: Language & Real Action',
    prompt: 'Switch to Hindi or another Indian language, or open one test card / scan a report. Would you actually use or bookmark this?'
  }
];

export const MEANINGFULNESS_OPTIONS = [
  { id: 'very_meaningful', label: '🌟 Very meaningful, I would actually use this' },
  { id: 'somewhat_useful', label: '👍 Somewhat useful for my family' },
  { id: 'interesting_not_for_me', label: '🤷 Interesting, but probably wouldn’t use' },
  { id: 'not_useful', label: '👎 Not useful right now' }
];

export const ACTION_INTENT_OPTIONS = [
  { id: 'yes_book', label: 'Yes, makes me likely to check or book a test' },
  { id: 'maybe_later', label: 'Maybe later / helpful reference' },
  { id: 'already_doing', label: 'I already track these elsewhere' },
  { id: 'no_change', label: 'No, wouldn’t change what I do' }
];

export const TASK_AREA_OPTIONS = [
  { id: 'home_story', label: '1. Home Page & First Impression' },
  { id: 'profile_wizard', label: '2. 4-Step Health Profile Questions' },
  { id: 'dashboard_plan', label: '3. Health Dashboard & Test Cards' },
  { id: 'scan_lab_ai', label: '4. Report Scan, Lab Check & Sakhi AI' },
  { id: 'language_nav', label: '5. Language Switching / Mobile Layout' },
  { id: 'general', label: 'General / Overall Idea' }
];

const LOCAL_FEEDBACK_LOG_KEY = 'swasthsakhi_feedback_log_v1';

export function buildNonPiiContextTag({ mode, activeTab, lang, viewportWidth }) {
  const viewTag = mode === 'dashboard' ? `dashboard:${activeTab || 'plan'}` : mode || 'landing';
  const widthNum = Number(viewportWidth) || 0;
  const deviceTag = widthNum > 0 ? (widthNum < 640 ? `mobile-${widthNum}px` : `desktop-${widthNum}px`) : 'unknown-vw';
  const safeLang = clampString(lang || 'en', 12);
  return `${viewTag} | ${deviceTag} | lang:${safeLang}`;
}

export function sanitizeFeedbackPayload(raw) {
  const meaningfulnessObj =
    MEANINGFULNESS_OPTIONS.find((o) => o.id === raw?.meaningfulness) || MEANINGFULNESS_OPTIONS[0];
  const actionObj =
    ACTION_INTENT_OPTIONS.find((o) => o.id === raw?.actionIntent) || ACTION_INTENT_OPTIONS[0];
  const areaObj =
    TASK_AREA_OPTIONS.find((o) => o.id === raw?.taskArea) || TASK_AREA_OPTIONS[5];

  const cleanComment = clampString(scrubDirectIdentifiers(raw?.comment || ''), 800);
  const cleanContext = clampString(raw?.contextMeta || '', 80);

  return {
    createdAt: new Date().toISOString(),
    meaningfulness: meaningfulnessObj.label,
    actionIntent: actionObj.label,
    taskArea: areaObj.label,
    comment: cleanComment,
    contextMeta: cleanContext
  };
}

export function formatFeedbackSummaryText(payload) {
  return [
    `Swasth Sakhi User Feedback`,
    `• Meaningful: ${payload.meaningfulness}`,
    `• Action Intent: ${payload.actionIntent}`,
    `• Area: ${payload.taskArea}`,
    payload.comment ? `• Notes: ${payload.comment}` : `• Notes: (none)`,
    `• Context (no PII): ${payload.contextMeta}`
  ].join('\n');
}

export function loadLocalFeedbackLog() {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(LOCAL_FEEDBACK_LOG_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch (_) {
    return [];
  }
}

export function exportFeedbackCsv(list = loadLocalFeedbackLog()) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const header = ['Timestamp', 'Meaningfulness', 'ActionIntent', 'TaskArea', 'Comment', 'Context'].join(',');
  const rows = list.map((r) =>
    [r.createdAt, r.meaningfulness, r.actionIntent, r.taskArea, r.comment, r.contextMeta].map(esc).join(',')
  );
  return [header, ...rows].join('\n');
}

export function saveFeedbackLocally(payload) {
  try {
    if (typeof localStorage === 'undefined') return;
    const list = loadLocalFeedbackLog();
    const next = [payload, ...list].slice(0, 50);
    localStorage.setItem(LOCAL_FEEDBACK_LOG_KEY, JSON.stringify(next));
  } catch (_) {}
}

export function isGoogleFormConfigured() {
  return Boolean(
    FEEDBACK_CONFIG.googleFormActionUrl &&
      FEEDBACK_CONFIG.googleFormActionUrl.startsWith('https://docs.google.com/forms/') &&
      FEEDBACK_CONFIG.entries.meaningfulness &&
      FEEDBACK_CONFIG.entries.comment
  );
}

export async function submitFeedbackToGoogleForm(payload) {
  saveFeedbackLocally(payload);

  if (!isGoogleFormConfigured()) {
    return {
      ok: true,
      mode: 'local_fallback',
      summaryText: formatFeedbackSummaryText(payload)
    };
  }

  const formBody = new URLSearchParams();
  const e = FEEDBACK_CONFIG.entries;
  if (e.meaningfulness) formBody.append(e.meaningfulness, payload.meaningfulness);
  if (e.actionIntent) formBody.append(e.actionIntent, payload.actionIntent);
  if (e.taskArea) formBody.append(e.taskArea, payload.taskArea);
  if (e.comment) formBody.append(e.comment, payload.comment || '(no comment)');
  if (e.contextMeta) formBody.append(e.contextMeta, payload.contextMeta);

  await fetch(FEEDBACK_CONFIG.googleFormActionUrl, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
    body: formBody.toString()
  });

  return {
    ok: true,
    mode: 'google_form',
    summaryText: formatFeedbackSummaryText(payload)
  };
}
