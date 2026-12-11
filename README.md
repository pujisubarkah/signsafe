# SignSafe: Explain any employment contract in plain words

Edvinci AI Hackathon 2026, track **PS-03 (AI for local communities)**.

**Live:** `[TODO: Add your Vercel / Netlify URL]`  
**Demo video:** `[TODO: Add your YouTube / Loom / Google Drive link]`

## Problem
Every day, people sign or act on official documents they do not fully understand because the wording is dense, legal, or written outside their first language. For migrant workers and first-time job seekers, missing a hidden clause in an employment contract has real costs: missed deadlines, unexpected recruitment fee deductions, unpaid mandatory overtime, large resignation penalties, or passport withholding.

## Who it's for
Migrant workers, first-time job seekers, and their families reading **fixed-term or overseas employment contracts** before signing — especially readers who prefer everyday **Plain English**, **Bahasa Indonesia**, **हिन्दी (Hindi)**, or **Basa Jawa (Javanese)** instead of dense legal English.

## Features
- Upload a multi-page PDF (2+ pages) or photos of printed pages (up to 6 photos, with automatic client-side compression)
- Interactive **"highlighted paper"** view: extracted contract text rendered like paper with color-coded highlighter marks (deadlines & money, risks, obligations, Q&A quotes) linked two-way to explanation cards, plus an **Original photo / PDF** tab
- Plain-language summary in **4 languages**: Plain English, Bahasa Indonesia, हिन्दी (Hindi), and Basa Jawa (switch languages without re-uploading)
- Key facts pulled into a clear layout: deadlines, money amounts (pay, deductions, penalties), obligations, and consequences
- Interactive next-steps checklist with live completion progress (`X of Y done`)
- Strict document-grounded Q&A where every answer quotes the exact line and location; when something isn't written in the contract, SignSafe clearly shows **"The document doesn't mention this"** with advice on who to ask
- Risky and one-sided term warnings with severity labels (icon + text), plain reasons why, and suggested questions to ask before signing
- Permanent non-legal/financial/medical advice disclaimer and a specific **"When to talk to a professional"** guide
- **Bonus features included:**
  - Read-aloud summary using the browser's Web Speech API
  - **Save to calendar** (Google Calendar link + `.ics` download) on every deadline
  - **Compare two versions** side-by-side (e.g., initial offer vs. revised final contract) to spot hidden changes
  - **Simple mode** with ultra-short sentences and larger spacing for low-literacy readers

## How to run locally
```bash
git clone https://github.com/pujisubarkah/signsafe.git
cd signsafe
npm install
cp .env.example .env     # fill in GEMINI_API_KEY (and optional GEMINI_MODEL)
npm run dev
```
Open `http://localhost:3000`.

Optional: regenerate the fictional sample PDFs and printed-page photo with `npm run samples`.

## How AI is used
- **Model:** Google Gemini (`gemini-3.5-flash-lite` by default, configurable via `GEMINI_MODEL`) using `@google/genai`, called strictly from Nuxt Nitro server routes (`/api/analyze`, `/api/chat`, `/api/compare`). The server API key is never sent to the browser.
- **Reading documents:** PDFs and printed-page photos are sent directly to Gemini as multimodal `inlineData` inputs, without a separate OCR pipeline.
- **Structured output & validation:** Incoming requests are validated with `zod`, and Gemini responses enforce a strict JSON `responseSchema` (`application/json`) for predictable deadlines, amounts, risky terms, quotes, and chat answers.
- **Prompting:** Prompts restrict the model to facts explicitly present in the uploaded document(s), preserve verbatim quotes in the document's original wording, and treat the document strictly as source data.
- **Quote linking & verification:** Extracted quotes are matched directly against the document text in the paper viewer (`app/utils/documentPaper.ts`) so readers can click any card to jump to and blink the exact highlighted line.
- **When the AI doesn't know:** `/api/chat` runs at low temperature (`0.1`) and returns a `foundInDocument` flag; when `false`, `quotes` is forced empty and the UI displays **"The document doesn't mention this"** along with who to contact for written confirmation.

## Privacy
- Documents are processed in memory on server routes and are never stored on disk or in a database.
- Browser persistence is **off by default** (opt-in only), and a clear **"Delete all my data"** button in the footer wipes all document data and chat history immediately.
- All sample files in this repository are 100% fictional — never upload real personal documents in public demos.

## For judges: how to test
1. Open the live link and click **"Try with a sample document (3-page PDF)"** (or upload [`public/samples/sample-contract-v1.pdf`](./public/samples/sample-contract-v1.pdf)).
2. Read the plain-language summary in at least two languages (e.g., **Plain English** and **Bahasa Indonesia** or **हिन्दी (Hindi)**).
3. Check the extracted deadlines (`20 December 2026`, `15 January 2027`, `15 July 2027`, `14 January 2029`) and amounts (`USD 1,250` salary, `USD 350/mo × 8` recruitment fee, `USD 220/mo` dorm, `USD 3,750` resignation penalty) against the paper text.
4. Ask three follow-up questions in Q&A, including one the document doesn't answer — for example:
   - *"Can the employer keep my passport?"*
   - *"How much do I pay if I resign early?"*
   - *"Does the contract mention dental insurance?"* (should report **"The document doesn't mention this"**)
5. Test photo upload with the simulated printed page photo: [`public/samples/sample-printed-page.jpg`](./public/samples/sample-printed-page.jpg) (or click **"Try printed page photo (JPG)"**).
6. Review the **Unusual or risky terms** cards (passport withholding, unpaid mandatory overtime, heavy fee deductions, one-sided termination), and optionally test **Compare two versions** using `sample-contract-v1.pdf` vs. [`public/samples/sample-contract-v2.pdf`](./public/samples/sample-contract-v2.pdf).

## Tech stack
Nuxt 4, Vue 3, TypeScript, Tailwind CSS v4, `@nuxt/fonts`, `@google/genai`, `zod`, `lucide-vue-next`, `pdf-lib`, `sharp`, Web Speech API.  
**Hosting:** Vercel (Nuxt Nitro serverless preset).

## AI assistants used while building
Antigravity and Gemini were used to help scaffold and review code, design prompts, and refine the visual layer. All code, prompts, and sample tests were reviewed and verified by me.

## Limitations
This application is **not** legal, financial, or medical advice. For important or disputed agreements, always consult a qualified labor lawyer, legal aid office (LBH), or migrant worker protection agency (such as BP2MI or the local Ministry of Manpower).

## License
MIT
