# USAF Memorandum For Record (MFR) Generator
### AFH 33-337 (The Tongue and Quill) Military Correspondence Platform

A modern static web application designed to draft, structure, and format official Department of the Air Force Memorandums For Record (MFRs) strictly conforming to **AFH 33-337 (The Tongue and Quill)** standards.

---

## 🌟 Key Features

1. **Multi-Model AI Engine**:
   - Supports **OpenAI** (GPT-4o, GPT-4o-mini, o3-mini, GPT-4.5)
   - Supports **Anthropic Claude** (Claude 3.7 Sonnet, Claude 3.5 Sonnet, Claude 3.5 Haiku)
   - Supports **Google Gemini** (Gemini 2.0 Flash, Gemini 2.0 Pro, Gemini 1.5 Pro)
   - Supports **OpenRouter** (Unified multi-model API)
   - Supports **Groq** (Ultra-fast Llama 3.3 70B inference)
   - Supports **Custom / Local / Ollama** (`http://localhost:11434/v1` or self-hosted models)

2. **100% Static & Direct Browser Execution**:
   - Calls AI providers directly from the browser without needing a backend server.
   - API keys are cached securely in browser cookies (`SameSite=Strict`) and `localStorage`.

3. **Strict AFH 33-337 Tongue & Quill Compliance**:
   - **Interactive Live Preview**: Direct in-place editing on the live 8.5" &times; 11" sheet with real-time state synchronization.
   - **Acronym Preservation Guard**: Protects military acronyms (`C1C`, `C4C`, `AFCWI`, `UFAC`, `Sq/CC`, `MPF`, `AMI`, `AMT`, `NMF`, `DSN`) from LLM hallucinations or unauthorized expansions.
   - **Department Letterhead & Seals**: Center-aligned department and unit lines with proportional Left and Right military crests (DAF Seal, USAFA Cadet Wing Crest, USSF Seal, DoD Seal, or custom user upload).
   - **Numbered Paragraphs & Subparagraphs**: Paragraph 1 (PURPOSE), logical groupings with uppercase bold leads (`PROCEDURES:`, `RESPONSIBILITIES:`, `AUTHORIZATIONS:`), and indented subparagraphs (`a.`, `b.`, `c.`).
   - **DoD CAC Digital Signature Blocks**: Automatic generation of CAC timestamp blocks (`Digitally signed by FIRST.M.LAST... Date: YYYY.MM.DD HH:MM:SS -06'00'`) or wet signature lines.
   - **Running Footer & Motto**: Official blue motto and page counter (`Page X of Y`).

4. **Multi-Format Exporting**:
   - **PDF Document**: Pixel-perfect US Letter (8.5" x 11") military memo download.
   - **Microsoft Word (.docx)**: Fully formatted, editable `.docx` file matching military margins, tables, and styles.
   - **Native Print & PDF**: Formatted print styling for `Ctrl+P` / Save to PDF.
   - **Clipboard Formatter**: One-click formatted text for emails (MS Outlook / Teams).
   - **Project File Backup (.mfr.json)**: Save and restore document drafts and configurations.

---

## 🚀 Deploying to GitHub Pages

Deploying this static site to GitHub Pages is as simple as running one command:

### 1. Build and Deploy
```bash
npm run deploy
```
This automatically compiles the production build and pushes the static assets to the `gh-pages` branch on your GitHub repository.

### 2. Configure GitHub Pages (One-Time Setup)
1. Go to your repository on [GitHub.com](https://github.com).
2. Click **Settings** > **Pages** (on the left sidebar).
3. Under **Build and deployment** > **Source**, select **Deploy from a branch**.
4. Set the branch to **`gh-pages`** and folder to **`/(root)`**, then click **Save**.

Your site will be live at:
```
https://<your-username>.github.io/<repo-name>/
```

---

## 💻 Local Development

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Build for Production
```bash
npm run build
```
The compiled static website will be generated in `dist/`.
