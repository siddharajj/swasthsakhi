// Swasth Sakhi: Client-Side Security, Privacy, GDPR & India DPDP Act Hardening Module
// Protects against DOM XSS, JSON Restore Prototype Pollution, ReDoS / Oversized Inputs,
// Malformed File Uploads (magic-byte verification), Direct-Identifier PII Leaks,
// Unencrypted Backup Exposure (AES-256-GCM), and Shared-Device Data Exposure.

import { LIFE_PHASES, CONDITIONS_CATALOG } from './clinicalData.js';
import { MEDICATION_CLASSES } from './medicationsEngine.js';
import { BIOMARKERS_SPEC } from './analyzerEngine.js';

export const MAX_BACKUP_BYTES = 1024 * 1024; // 1 MB max JSON restore size
export const MAX_SCAN_FILE_BYTES = 15 * 1024 * 1024; // 15 MB max ephemeral scan size
export const MAX_TEXT_PASTE_CHARS = 12000; // ReDoS & memory cap for pasted text
export const MAX_SEARCH_CHARS = 120;
export const MAX_CHAT_CHARS = 1500;

const VALID_PHASE_IDS = new Set(LIFE_PHASES.map((p) => p.id));
const VALID_COND_IDS = new Set(CONDITIONS_CATALOG.map((c) => c.id));
const VALID_MED_IDS = new Set(MEDICATION_CLASSES.map((m) => m.id));
const VALID_BIOMARKER_KEYS = new Set(BIOMARKERS_SPEC.map((b) => b.key));
const VALID_ACCESS_TIERS = new Set(['direct_home', 'diagnostic_center', 'rx_mandatory']);

export function clampString(val, maxLen = 120) {
  return String(val ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

export function sanitizeSafeId(rawId, fallbackPrefix = 'id') {
  const cleaned = String(rawId ?? '').replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 64);
  return cleaned || `${fallbackPrefix}_${Date.now()}`;
}

export function sanitizeDateIso(rawDate) {
  const s = String(rawDate ?? '').trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : new Date().toISOString().slice(0, 10);
}

// Redacts Indian & global direct identifiers (Aadhaar, ABHA ID, PAN, Mobile, Email)
// before external AI calls or persistent text notes (GDPR Art. 5(1)(c) & India DPDP Act).
export function scrubDirectIdentifiers(rawText) {
  let s = String(rawText ?? '').slice(0, MAX_TEXT_PASTE_CHARS);
  // 1. ABHA 14-digit Health ID (XX-XXXX-XXXX-XXXX)
  s = s.replace(/\b\d{2}-\d{4}-\d{4}-\d{4}\b/g, '[REDACTED-ABHA]');
  // 2. Indian Aadhaar 12-digit format (starts 2-9, grouped 4-4-4 or contiguous)
  s = s.replace(/\b[2-9]\d{3}[\s-]\d{4}[\s-]\d{4}\b/g, '[REDACTED-AADHAAR]');
  s = s.replace(/\b[2-9]\d{11}\b/g, '[REDACTED-AADHAAR]');
  // 3. Indian PAN Card (5 letters, 4 digits, 1 letter)
  s = s.replace(/\b[A-Z]{5}\d{4}[A-Z]\b/g, '[REDACTED-PAN]');
  // 4. Email addresses
  s = s.replace(/[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g, '[REDACTED-EMAIL]');
  // 5. Indian Mobile Numbers (+91 prefix + 10 digits, or contiguous 10-digit mobile starting 6-9)
  s = s.replace(/\+91[\s\-]?[6-9]\d{4}[\s\-]?\d{5}\b/g, '[REDACTED-PHONE]');
  s = s.replace(/\b[6-9]\d{9}\b/g, '[REDACTED-PHONE]');
  return s;
}

// Deterministic non-reversible client-side hash for optional lookup tags so raw phone/email
// is never stored in localStorage.
export function hashLookupTag(rawTag) {
  const norm = String(rawTag ?? '').trim().toLowerCase().replace(/\s+/g, '');
  if (!norm) return '';
  let h1 = 0xdeadbeef ^ norm.length;
  let h2 = 0x41c6ce57 ^ norm.length;
  for (let i = 0; i < norm.length; i++) {
    const ch = norm.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 'tag_' + (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
}

// Parse JSON while stripping __proto__, constructor, and prototype keys to block Prototype Pollution
export function safeJsonParse(rawString) {
  if (typeof rawString !== 'string' || rawString.length > MAX_BACKUP_BYTES) {
    throw new Error('Payload exceeds maximum safe size');
  }
  return JSON.parse(rawString, (key, value) => {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
      return undefined;
    }
    return value;
  });
}

// Strict allowlist schema validator for imported .json backup files
export function sanitizeImportedVault(rawObj) {
  if (!rawObj || typeof rawObj !== 'object' || !Array.isArray(rawObj.profiles) || !rawObj.profiles.length) {
    return null;
  }

  const sanitizedProfiles = rawObj.profiles.slice(0, 20).map((p, idx) => {
    const safeId = sanitizeSafeId(p?.id, `prof_${idx}`);
    const ageNum = Math.max(10, Math.min(110, Math.round(Number(p?.age) || 35)));
    const phase = VALID_PHASE_IDS.has(p?.phase) ? p.phase : 'pre_menopausal';
    const heightCm = p?.heightCm ? Math.max(90, Math.min(230, Number(p.heightCm) || 158)) : null;
    const weightKg = p?.weightKg ? Math.max(20, Math.min(220, Number(p.weightKg) || 60)) : null;

    const conditions = Array.isArray(p?.conditions)
      ? p.conditions.filter((c) => VALID_COND_IDS.has(c)).slice(0, 15)
      : [];
    const medications = Array.isArray(p?.medications)
      ? p.medications.filter((m) => VALID_MED_IDS.has(m)).slice(0, 15)
      : [];
    const customMedNotes = Array.isArray(p?.customMedNotes)
      ? p.customMedNotes
          .slice(0, 15)
          .map((n) => clampString(scrubDirectIdentifiers(n), 80))
          .filter(Boolean)
      : [];

    const completedTests = {};
    if (p?.completedTests && typeof p.completedTests === 'object') {
      for (const [k, v] of Object.entries(p.completedTests).slice(0, 80)) {
        const cleanKey = sanitizeSafeId(k, 'test');
        completedTests[cleanKey] = sanitizeDateIso(v);
      }
    }

    const customTests = Array.isArray(p?.customTests)
      ? p.customTests.slice(0, 30).map((ct, cIdx) => ({
          id: sanitizeSafeId(ct?.id, `cust_${cIdx}`),
          name: clampString(ct?.name || 'Doctor Ordered Test', 110),
          category: clampString(ct?.category || 'blood', 30),
          accessTier: VALID_ACCESS_TIERS.has(ct?.accessTier) ? ct.accessTier : 'diagnostic_center',
          freqId: clampString(ct?.freqId || '12m', 12),
          frequencyLabel: clampString(ct?.frequencyLabel || 'As advised by doctor', 60),
          nextDueDate: ct?.nextDueDate ? sanitizeDateIso(ct.nextDueDate) : null,
          inrRange: clampString(ct?.inrRange || 'Varies', 40),
          whereInIndia: clampString(ct?.whereInIndia || 'NABL lab or clinic', 240),
          whyItMatters: clampString(ct?.whyItMatters || 'Doctor recommended check', 240),
          prepNote: clampString(ct?.prepNote || 'Follow prescription instructions', 240)
        }))
      : [];

    const labReports = Array.isArray(p?.labReports)
      ? p.labReports.slice(0, 40).map((rep, rIdx) => {
          const cleanVals = {};
          if (rep?.values && typeof rep.values === 'object') {
            for (const [bk, bv] of Object.entries(rep.values)) {
              if (VALID_BIOMARKER_KEYS.has(bk)) {
                const n = Number(bv);
                if (Number.isFinite(n) && n >= -20 && n <= 2000000) {
                  cleanVals[bk] = +n.toFixed(3);
                }
              }
            }
          }
          return {
            id: sanitizeSafeId(rep?.id, `rep_${rIdx}`),
            date: sanitizeDateIso(rep?.date),
            note: clampString(scrubDirectIdentifiers(rep?.note || 'Saved Health Check'), 90),
            values: cleanVals
          };
        })
      : [];

    const rawMh = p?.medicalHistory && typeof p.medicalHistory === 'object' ? p.medicalHistory : {};
    const medicalHistory = {
      diet: ['vegetarian', 'eggetarian', 'non_veg'].includes(rawMh.diet) ? rawMh.diet : 'vegetarian',
      tobaccoBetel: Boolean(rawMh.tobaccoBetel),
      menstrualPattern: clampString(rawMh.menstrualPattern || 'regular', 40),
      pmbHistory: clampString(rawMh.pmbHistory || 'no', 30),
      obstetricHistory: Array.isArray(rawMh.obstetricHistory)
        ? rawMh.obstetricHistory.slice(0, 8).map((x) => clampString(x, 30))
        : [],
      familyHistory: Array.isArray(rawMh.familyHistory)
        ? rawMh.familyHistory.slice(0, 8).map((x) => clampString(x, 40))
        : [],
      lastPap: ['never', 'within_3y', 'over_3y'].includes(rawMh.lastPap) ? rawMh.lastPap : 'never',
      hpvVaccinated: rawMh.hpvVaccinated === 'yes' ? 'yes' : 'no'
    };

    return {
      id: safeId,
      name: clampString(p?.name || 'Family Member', 60),
      relation: clampString(p?.relation || 'Self', 40),
      age: ageNum,
      guardianAffirmed: ageNum < 18 ? Boolean(p?.guardianAffirmed) : true,
      phase,
      heightCm,
      weightKg,
      conditions,
      medications,
      customMedNotes,
      medicalHistory,
      customTests,
      completedTests,
      labReports
    };
  });

  const activeId = sanitizedProfiles.some((p) => p.id === rawObj.activeProfileId)
    ? rawObj.activeProfileId
    : sanitizedProfiles[0].id;

  const rawCode = clampString(rawObj.vaultCode || 'imported-plan', 64)
    .toLowerCase()
    .replace(/[^a-z0-9\-]/g, '');

  const rawConsent = rawObj.consentRecord && typeof rawObj.consentRecord === 'object' ? rawObj.consentRecord : null;

  return {
    vaultCode: rawCode || 'imported-plan',
    isDemo: false,
    isGuest: Boolean(rawObj.isGuest),
    lookupTagHash: clampString(rawObj.lookupTagHash || '', 64),
    createdAt: sanitizeDateIso(rawObj.createdAt),
    consentRecord: {
      policyVersion: 'dpdp-gdpr-2026.1',
      consentedAt: sanitizeDateIso(rawConsent?.consentedAt),
      localOnlyPurpose: true,
      guardianVerifiedForMinors: Boolean(rawConsent?.guardianVerifiedForMinors)
    },
    activeProfileId: activeId,
    profiles: sanitizedProfiles
  };
}

// Verify genuine PDF / Image magic bytes before passing bytes to parsers
export async function validateScanFileMagicBytes(file) {
  if (!file || typeof file.size !== 'number') {
    return { ok: false, reason: 'No file provided.' };
  }
  if (file.size <= 0 || file.size > MAX_SCAN_FILE_BYTES) {
    return { ok: false, reason: 'File must be under 15 MB.' };
  }

  const headerBuf = await file.slice(0, 12).arrayBuffer();
  const bytes = new Uint8Array(headerBuf);

  // PDF: %PDF- (25 50 44 46 2D)
  const isPdf =
    bytes.length >= 5 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d;

  // JPEG: FF D8 FF
  const isJpeg = bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  const isPng =
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47;

  // WebP: RIFF....WEBP
  const isWebp =
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50;

  if (isPdf) return { ok: true, detectedMime: 'application/pdf' };
  if (isJpeg) return { ok: true, detectedMime: 'image/jpeg' };
  if (isPng) return { ok: true, detectedMime: 'image/png' };
  if (isWebp) return { ok: true, detectedMime: 'image/webp' };

  return { ok: false, reason: 'Unsupported file format. Please select a genuine JPG, PNG, WebP, or PDF.' };
}

function bytesToBase64(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function base64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function isEncryptedVaultEnvelope(obj) {
  return Boolean(
    obj &&
      typeof obj === 'object' &&
      obj.swasthsakhiEncrypted === true &&
      obj.kdf === 'PBKDF2-SHA256' &&
      obj.cipher === 'AES-256-GCM' &&
      typeof obj.salt === 'string' &&
      typeof obj.iv === 'string' &&
      typeof obj.ciphertext === 'string'
  );
}

// Client-Side AES-256-GCM Authenticated Encryption for Portable Health Backups
export async function encryptVaultWithPassphrase(vaultObj, passphrase) {
  const pass = String(passphrase ?? '').trim();
  if (pass.length < 4) {
    throw new Error('Passphrase must be at least 4 characters.');
  }
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    throw new Error('Web Crypto is unavailable in this environment.');
  }
  const enc = new TextEncoder();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const iterations = 120000;

  const baseKey = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
  const aesKey = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt']
  );

  const plaintext = enc.encode(JSON.stringify(vaultObj));
  const cipherBuf = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aesKey, plaintext);

  return {
    swasthsakhiEncrypted: true,
    version: 1,
    kdf: 'PBKDF2-SHA256',
    iterations,
    cipher: 'AES-256-GCM',
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(cipherBuf))
  };
}

export async function decryptVaultWithPassphrase(envelope, passphrase) {
  const pass = String(passphrase ?? '').trim();
  if (!isEncryptedVaultEnvelope(envelope) || !pass) {
    throw new Error('Invalid encrypted backup or missing passphrase.');
  }
  const enc = new TextEncoder();
  const dec = new TextDecoder();
  const salt = base64ToBytes(envelope.salt);
  const iv = base64ToBytes(envelope.iv);
  const cipherBytes = base64ToBytes(envelope.ciphertext);
  const iterations = Math.min(300000, Math.max(10000, Number(envelope.iterations) || 120000));

  const baseKey = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
  const aesKey = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt']
  );

  const plainBuf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, aesKey, cipherBytes);
  return safeJsonParse(dec.decode(plainBuf));
}

// One-click complete local erasure (GDPR Art. 17 Right to Erasure & India DPDP Act Sec. 12(3))
export function wipeAllLocalHealthData() {
  try {
    if (typeof localStorage !== 'undefined') {
      const keysToDelete = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('swasthsakhi_')) keysToDelete.push(k);
      }
      keysToDelete.forEach((k) => localStorage.removeItem(k));
    }
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.clear();
    }
  } catch (_) {}
}
