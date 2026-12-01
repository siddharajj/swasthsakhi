# Security, Privacy & Regulatory Compliance Policy

**Swasth Sakhi** is engineered with a zero-server, local-first security and privacy architecture tailored for sensitive women's preventive health data under **India's Digital Personal Data Protection (DPDP) Act, 2023**, **IT (SPDI) Rules, 2011**, **PC-PNDT Act, 1994**, and the **EU General Data Protection Regulation (GDPR)**.

## 1. Threat Model & Cyber Defense Controls

- **Zero SQL / Backend Attack Surface**: Pure static client-side ES Module PWA with zero SQL/NoSQL database and zero server-side code execution, eliminating SQL injection (`SQLi`), SSRF, and server-side RCE vectors.
- **Strict Content Security Policy (CSP) & Referrer Isolation**: Enforced in `index.html` with `default-src 'self'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, zero inline `<script>` blocks, zero `'unsafe-eval'`, and `<meta name="referrer" content="no-referrer">`.
- **DOM & Stored/Imported XSS Prevention**: Every dynamic value rendered in HTML text or `data-*` attributes passes through `escapeHtml()`, backed by strict allowlist schema sanitization (`sanitizeImportedVault`) on `.json` restores.
- **Prototype Pollution & JSON Bomb Protection**: `safeJsonParse()` strips `__proto__`, `constructor`, and `prototype` keys and enforces a 1 MB restore payload ceiling.
- **ReDoS & Resource Exhaustion Caps**: Regex parsers enforce strict input length caps (`12,000` characters for reports, `1,500` for chat, `120` for fuzzy search) before matching.
- **File Upload Magic-Byte Validation & Zero Retention**: `validateScanFileMagicBytes()` inspects raw binary headers (`%PDF-`, JPEG, PNG, WebP) and enforces a 15 MB cap before reading bytes in transient memory. Uploaded files and pixel buffers are immediately wiped (`canvas.width = 0`, `input.value = ''`).
- **Prompt Injection Defense**: Untrusted user prompts and scanned clinical text are wrapped in `<untrusted_user_input>` delimiters with explicit non-medical system instructions.

## 2. India DPDP Act 2023 & EU GDPR Controls

- **Explicit Informed Consent (DPDP Sec. 5 & 6; GDPR Art. 6, 7 & Art. 9)**: Required before creating a personal health profile, available across all 22 Eighth Schedule Indian languages.
- **Children & Teen Protection (DPDP Sec. 9; GDPR Art. 8)**: Profiles under age 18 require explicit parent or lawful guardian affirmation, with zero tracking, behavioral monitoring, or advertising.
- **Automatic Direct-Identifier Redaction (Data Minimisation, GDPR Art. 5(1)(c))**: Automatically scrubs 12-digit Aadhaar numbers, 14-digit ABHA Health IDs, PAN numbers, Indian mobile numbers, and email addresses from notes and before optional external AI requests.
- **AES-256-GCM Portable Encrypted Backups (GDPR Art. 20 & Art. 32; DPDP Sec. 8(5))**: Native Web Crypto `PBKDF2-SHA256` (120,000 iterations) + `AES-256-GCM` authenticated encryption for portable family backups.
- **Instant Right to Erasure & Session Hygiene (GDPR Art. 17; DPDP Sec. 12(3))**: One-click `Withdraw Consent & Erase All Local Data` wipes all `localStorage` and `sessionStorage` keys; optional API keys default to `sessionStorage`; named 3-Word Key sessions auto-lock after 15 minutes of inactivity.

## 3. Reporting a Vulnerability

If you discover a security or privacy issue, please open a private security advisory on the official GitHub repository rather than posting exploit details in a public issue.
