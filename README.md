# 🌸 Swasth Sakhi: Women's Preventive Health, Screening Plan & Awareness Hub (India)

A responsive, zero-cost ($0), privacy-first Progressive Web App (PWA) built to close the preventive health and cancer screening gap for women in India, spanning **adolescence (13–19)** through **reproductive years, pregnancy, postpartum, perimenopause, menopause, post-menopause, and senior years (65+)**.

🌐 **Live Web App:** https://siddharajj.github.io/swasthsakhi/

---

## Why Swasth Sakhi?
- **98.1%** of Indian women aged 30–49 have *never* had cervical cancer screening, and **99.1%** have never had a clinical breast exam (*NFHS-5, MoHFW India*).
- **57.0%** of women (15–49) and **59.1%** of teenage girls in India live with anemia.
- Indian women reach natural menopause **4–5 years earlier** (~46.2 years) than Western clinical defaults (51–52 years), requiring earlier bone density (DEXA), cardiometabolic, and endometrial awareness.

## Key Capabilities

1. **Clear Mission & 4-Step Clinical Profile Intake**
   - Explains *why* preventive screening matters for Indian women & families, *who* it serves (self, mothers, sisters, teens, elders), and *what* to do next.
   - Captures medically relevant signals across **body metrics (Asian-Indian BMI 23 cutoff), diet, menstrual/post-menopausal spotting history, obstetric milestones (past Gestational Diabetes, Pre-eclampsia, Hysterectomy), family cancer/cardiac/fracture history, and current medications**.

2. **Bento Health Care Dashboard + Custom Doctor-Ordered Test Scheduler**
   - Covers **9 life stages** and **10 condition overlays** with real Indian access badges (`🏠 Home / Walk-In NABL Lab. No GP Needed`, `🏥 Clinic / Imaging Center`, `📋 Doctor Rx Mandatory / PC-PNDT Form F`).
   - **Typo-Tolerant Diagnostic Search & Custom Test Adder**: Search 50+ standardized tests & 120+ Indian aliases/misspellings (or add any custom doctor-prescribed test) with **Recommended Frequency** and **Next Test Due Date** tracking.

3. **Zero-Retention Report & Prescription Scanner (`$0`)**
   - Snap a camera photo, select an image, or read a PDF lab report or doctor prescription.
   - **Strict Zero-Document-Storage Privacy**: Uploaded PDFs and photos are **never saved or stored** anywhere, Swasth Sakhi extracts only the needed test numbers or active medication names in transient memory and immediately deletes the document.
   - Recognizes common Indian prescription medicines (*Thyronorm/Eltroxin, Glycomet/Metformin, Telma/Amlokind, Atorva/Rosuvas, Pan-40/Omez, Shelcal, Orofer*, etc.) to tailor nutrient and organ monitoring checks.

4. **Conversational Multilingual Sakhi AI (`$0` Free Tier Only)**
   - Converses in the user's preferred language across **22 scheduled Indian languages** to collect test results step-by-step, explain lab markers in plain non-medical words, and prepare polite **Questions for Your Doctor**.
   - Runs at **$0 cost** out of the box via a built-in local companion & browser OCR, with optional 1-click connection to **Google Gemini API Free Tier** (`gemini-3.5-flash-lite` / `gemini-4-hydrogen` with `store: false`).

5. **Hardened Security, India DPDP Act 2023 & GDPR Compliance**
   - Strict **Content Security Policy (CSP)**, `no-referrer` isolation, magic-byte file verification, prototype-pollution-safe JSON parsing, and ReDoS caps.
   - **Automatic PII Scrubber** redacts Aadhaar, ABHA ID, PAN, Indian mobile numbers, and emails; **DPDP Sec. 9 / GDPR Art. 8** parent/guardian consent gate for under-18 teen profiles; **AES-256-GCM** encrypted backups; and 1-click **Right to Erasure** (`SECURITY.md`).

---

## Disclaimer
Swasth Sakhi and Sakhi AI are educational preventive health organizers and report-literacy companions. They do **not** provide medical diagnosis, prescribe or modify medications, or replace consultation with a qualified Gynecologist or Physician.
