# USAF Memorandum For Record (MFR) Generator
### AFH 33-337 (The Tongue and Quill) Military Correspondence Platform

A modern static web application and serverless AI engine designed to draft, structure, and format official Department of the Air Force Memorandums For Record (MFRs) strictly conforming to **AFH 33-337 (The Tongue and Quill)** standards.

---

## 🌟 Key Features

1. **Multi-Model AI Engine**:
   - Supports **OpenAI** (GPT-4o, GPT-4o-mini, o3-mini, GPT-4.5)
   - Supports **Anthropic Claude** (Claude 3.7 Sonnet, Claude 3.5 Sonnet, Claude 3.5 Haiku)
   - Supports **Google Gemini** (Gemini 2.0 Flash, Gemini 2.0 Pro, Gemini 1.5 Pro)
   - Supports **OpenRouter** (Unified multi-model API)
   - Supports **Groq** (Ultra-fast Llama 3.3 70B inference)
   - Supports **Custom / Local / Ollama** (`http://localhost:11434/v1` or self-hosted models)

2. **Dual Connection Architecture**:
   - **Direct Browser Connection**: Calls AI providers directly from the browser. Your API keys are kept strictly in client-side `localStorage` and never transmitted to third-party backends.
   - **Serverless Function Proxy**: Deployable via `/api/generate` (Vercel, Netlify, Node, Cloudflare Workers) to bypass browser CORS restrictions and enterprise network blocks.

3. **Strict AFH 33-337 Tongue & Quill Compliance**:
   - **Acronym Preservation Guard**: Protects military acronyms (`C1C`, `C4C`, `AFCWI`, `UFAC`, `Sq/CC`, `MPF`, `AMI`, `AMT`, `NMF`, `DSN`) from LLM hallucinations or unauthorized expansions.
   - **Letterhead Header & Dual Seals**: Center-aligned department and unit lines with proportional Left and Right military crests (DAF Seal, USAFA Cadet Wing Crest, CS07 Emblem, USSF Seal, DoD Seal, or custom user upload).
   - **Numbered Paragraphs & Subparagraphs**: Paragraph 1 (PURPOSE), middle logical groupings with uppercase bold leads (`PROCEDURES:`, `RESPONSIBILITIES:`, `AUTHORIZATIONS:`), and indented subparagraphs (`a.`, `b.`, `c.`).
   - **DoD CAC Digital Signature Blocks**: Automatic generation of CAC timestamp blocks (`Digitally signed by FIRST.M.LAST... Date: YYYY.MM.DD HH:MM:SS -06'00'`) or wet signature lines.
   - **Running Footer & Motto**: Official blue motto and page counter (`Page X of Y`).

4. **Multi-Format Exporting**:
   - **PDF Document**: Pixel-perfect US Letter (8.5" x 11") military memo download.
   - **Microsoft Word (.docx)**: Fully formatted, editable `.docx` file matching military margins, tables, and styles.
   - **Native Print & PDF**: Formatted print styling for `Ctrl+P` / Save to PDF.
   - **Clipboard Formatter**: One-click formatted text for emails (MS Outlook / Teams).
   - **Project File Backup (.mfr.json)**: Save and restore document drafts and configurations.

5. **Preloaded Template Library**:
   - Cadet Squadron 07 Bedrest & Meal Procurement Policy (from official records)
   - Dormitory Inspection & Discrepancy Standards
   - Delegation of Commander Authority Memo
   - Blank MFR Canvas

6. **Privacy & Redaction**:
   - Optional client-side PII redactor that masks emails, phone numbers, and SSNs before sending data to AI providers.

---

## 📁 Repository Structure

```
MFR_Tool/
├── archive/                   # Archived legacy Python / ReportLab files & test data
│   ├── mfr.py
│   ├── mfr_lib.py
│   └── testing_files/
├── api/                       # Serverless API routes
│   └── generate.ts            # Vercel / Netlify serverless AI proxy function
├── public/                    # Static assets & military seals
│   └── seals/
│       ├── DAF_Stamp.png
│       └── CS07_Stamp.png
├── src/
│   ├── components/            # UI & Modal components
│   │   ├── ApiSettingsModal.tsx
│   │   ├── DocumentPreview.tsx
│   │   ├── DraftEditor.tsx
│   │   ├── EditorPanel.tsx
│   │   ├── ExportModal.tsx
│   │   ├── Header.tsx
│   │   ├── LetterheadEditor.tsx
│   │   ├── ParagraphsEditor.tsx
│   │   ├── PresetModal.tsx
│   │   └── SignersEditor.tsx
│   ├── services/
│   │   ├── ai/                # Multi-provider AI callers, prompts, & parsers
│   │   ├── export/            # PDF, Word (.docx), JSON, and clipboard exporters
│   │   └── presets/           # Pre-configured templates & military seals
│   ├── types/                 # TypeScript models
│   ├── utils/                 # Storage, formatters, and helpers
│   ├── App.tsx                # Main application view
│   ├── main.tsx               # Entry point
│   └── index.css              # Tailwind and AFH 33-337 print stylesheets
├── package.json
├── tsconfig.json
├── tailwind.config.js
├── vite.config.ts
└── vercel.json
```

---

## 🚀 Quick Start (Local Development)

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Local Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Build for Production
```bash
npm run build
```
The compiled static website will be generated in the `dist/` directory, ready to be hosted on any static web host or CDN.

---

## ☁️ Deployment Options

- **Vercel**: Push this repository to GitHub and import it into Vercel. Both static pages and `/api/generate` will deploy automatically.
- **GitHub Pages / Cloudflare Pages / Netlify**: Deploy the `dist/` folder. Users can use direct client-side mode with their own API keys.
