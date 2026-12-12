import type { LanguageCode } from '../../shared/types/contract'

export interface UiCopy {
  brandSubtitle: string
  navExplain: string
  navCompare: string
  settingsBtn: string
  settingsAria: string
  settingsTitle: string
  settingsSubtitle: string
  settingsSimpleDesc: string
  settingsPrivacyDesc: string
  settingsAiTitle: string
  settingsEnterKeyBtn: string
  settingsDoneBtn: string
  disclaimerLead: string
  disclaimerBody: string
  apiKeyMissing: string
  apiKeyOptional: string
  apiKeyHintBefore: string
  apiKeyHintAfter: string
  // Landing live demo
  demoTitle: string
  demoSubtitle: string
  demoVacBadge: string
  demoPaperHeader: string
  demoMarginOriginal: string
  demoMarginMarked: string
  demoStampText: string
  demoBtnExplain: string
  demoBtnOriginal: string
  demoBtnHint: string
  demoLegendObligation: string
  demoLegendMoney: string
  demoLegendRisk: string
  demoOutputTitle: string
  demoPlaceholderTitle: string
  demoPlaceholderBody: string
  demoStatLockin: string
  demoStatPenalty: string
  demoStatPassport: string
  demoPointObligationLead: string
  demoPointObligationBody: string
  demoPointMoneyLead: string
  demoPointMoneyBody: string
  demoPointRiskTitle: string
  demoPointRiskBody: string
  // Upload panel
  uploadTitle: string
  uploadSubtitle: string
  languageLabel: string
  simpleModeLabel: string
  dropzoneTitle: string
  dropzoneSubtitle: string
  chooseFilesBtn: string
  takePhotoBtn: string
  readyToRead: (count: number) => string
  changeFilesBtn: string
  explainDocBtn: string
  noFileTitle: string
  noFileSubtitle: string
  samplePdfBtn: string
  samplePhotoBtn: string
  sampleCompareBtn: string
  saveConsentLanding: string
  saveConsentWorkspace: string
  explainAnotherBtn: string
  // Loading skeleton
  loadingHandNote: string
  loadingSteps: string[]
  loadingHelp: string
  // Paper viewer
  tabText: string
  tabOriginal: string
  pageShort: (n: number) => string
  pageHeading: (n: number, total: number) => string
  stampHigh: (n: number) => string
  stampMedium: (n: number) => string
  stampLow: string
  legendDeadlineMoney: string
  legendRisk: string
  legendObligation: string
  legendChat: string
  paperTapHint: string
  extraQuotesTitle: string
  extraQuotesSubtitle: string
  openNewTab: string
  // Analysis panel
  mobileTabExplanation: string
  mobileTabDocument: string
  tabOverview: string
  tabRisks: string
  tabFacts: string
  tabChecklist: string
  tabAsk: string
  tileDeadlines: string
  tileAmounts: string
  moneyLedgerTitle: string
  seeAllDetails: string
  noRisksFound: string
  readInLanguage: string
  readAloudStart: string
  readAloudPause: string
  readAloudResume: string
  stopAudioAria: string
  summaryShortTitle: string
  summaryNormalTitle: string
  translatingLabel: string
  riskSectionTitle: (n: number) => string
  riskMarginNote: string
  riskHigh: string
  riskMedium: string
  riskLow: string
  askBeforeSigning: string
  deadlinesTitle: (n: number) => string
  deadlinesMarginNote: string
  noDeadlines: string
  saveToCalendarBtn: string
  downloadIcsBtn: string
  amountsTitle: (n: number) => string
  amountsMarginNote: string
  catPay: string
  catDeduction: string
  catPenalty: string
  catBenefit: string
  catOther: string
  obligationsTitle: (n: number) => string
  obligationsMarginNote: string
  consequencesTitle: (n: number) => string
  ifPrefix: string
  checklistTitle: string
  checklistProgress: (done: number, total: number) => string
  priorityBadge: string
  doneBadge: string
  proTitle: string
  proLandingBody: string
  proBullets: string[]
  // Quote pill
  locateInDoc: string
  // Chat
  chatTitle: string
  chatMarginNote: string
  chatSubtitle: string
  chatSheetSubtitle: string
  quickQuestionsLabel: string
  chatEmptyTitle: string
  chatEmptyBody: string
  chatNotFoundTitle: string
  chatWhoToAskLead: string
  chatWhoToAskBody: string
  chatVerifiedLabel: string
  chatChecking: string
  chatPlaceholder: string
  chatSendBtn: string
  mobileChatBtn: string
  // Compare
  compareTitle: string
  compareSubtitle: string
  trySampleBtn: string
  version1Title: string
  version2Title: string
  uploadVersion1: string
  uploadVersion2: string
  uploadSubHint: string
  compareBtn: string
  comparingBtn: string
  clearBtn: string
  verdictWorse: string
  verdictBetter: string
  verdictMixed: string
  verdictFormatting: string
  newRisksTitle: string
  recommendedActionLead: string
  changesListTitle: (n: number) => string
  impactBetter: string
  impactWorse: string
  impactNeutral: string
  version1Label: string
  version2Label: string
  // Footer
  footerTitle: string
  footerSubtitle: string
  footerVacNote: string
  deleteAllBtn: string
  deletedNotice: string
}

const EN_COPY: UiCopy = {
  brandSubtitle: 'Employment contract explainer',
  navExplain: 'Explain document',
  navCompare: 'Compare two versions',
  settingsBtn: 'Settings',
  settingsAria: 'Open settings',
  settingsTitle: 'SignSafe settings',
  settingsSubtitle: 'Language, reading comfort, privacy, and AI connection',
  settingsSimpleDesc: 'Shorter sentences and larger spacing for easier reading.',
  settingsPrivacyDesc: 'Off by default. Documents are never stored on our server.',
  settingsAiTitle: 'Gemini AI connection',
  settingsEnterKeyBtn: 'Enter API key',
  settingsDoneBtn: 'Done',
  disclaimerLead: 'Not legal, financial, or medical advice.',
  disclaimerBody:
    'SignSafe helps you read documents in plain words with AI — always verify with a lawyer, legal aid, or labor office before signing.',
  apiKeyMissing: 'Server Gemini API key is not set.',
  apiKeyOptional: 'Optional Gemini API key:',
  apiKeyHintBefore: 'Get a free key from',
  apiKeyHintAfter: 'and paste it here (kept in memory only).',
  demoTitle: 'Understand your employment contract before you sign',
  demoSubtitle:
    'Your document is shown like paper with key clauses marked in highlighter. Try it on one real-style contract clause below.',
  demoVacBadge: 'Clear speech across languages · Vāc',
  demoPaperHeader: 'Sample contract clause (page 3)',
  demoMarginOriginal: 'original text',
  demoMarginMarked: 'highlighted',
  demoStampText: 'High risk · check first',
  demoBtnExplain: 'Explain',
  demoBtnOriginal: 'Show original text',
  demoBtnHint: 'Click to see it turned into plain words.',
  demoLegendObligation: 'Obligation',
  demoLegendMoney: 'Penalty & deadline',
  demoLegendRisk: 'High risk',
  demoOutputTitle: 'What this means in plain words',
  demoPlaceholderTitle: 'Plain-language explanation appears here',
  demoPlaceholderBody:
    'Click Explain on the left to see how SignSafe highlights deadlines, penalties, and risky terms directly on the document and explains them clearly.',
  demoStatLockin: 'Lock-in',
  demoStatPenalty: 'Exit penalty',
  demoStatPassport: 'Passport hold',
  demoPointObligationLead: 'Obligation:',
  demoPointObligationBody: 'You are locked into a full 24-month contract until 14 January 2029.',
  demoPointMoneyLead: 'Penalty & deadline:',
  demoPointMoneyBody: 'If you leave early, you must pay USD 3,750 within 14 days.',
  demoPointRiskTitle: 'High risk — Passport withholding',
  demoPointRiskBody:
    'You are asked to hand over your original passport to HR within 48 hours. Your passport is your personal ID — do not accept this clause without legal advice.',
  uploadTitle: 'Upload a contract PDF or photo of printed pages',
  uploadSubtitle: 'Supports multi-page PDFs (up to 4 MB) or up to 6 photos of printed pages.',
  languageLabel: 'Explain in:',
  simpleModeLabel: 'Simple mode (short sentences)',
  dropzoneTitle: 'Drop a PDF or photo here, or choose a file below',
  dropzoneSubtitle:
    'Files are never saved on our server. Use a fictional sample if you just want to try.',
  chooseFilesBtn: 'Choose PDF or photo',
  takePhotoBtn: 'Take photo',
  readyToRead: (count) => `Ready to read (${count} ${count === 1 ? 'file' : 'files'})`,
  changeFilesBtn: 'Change files',
  explainDocBtn: 'Explain this document',
  noFileTitle: 'No contract handy right now?',
  noFileSubtitle: 'Test with our safe fictional sample documents (zero real personal data).',
  samplePdfBtn: 'Try with a sample document (3-page PDF)',
  samplePhotoBtn: 'Try printed page photo (JPG)',
  sampleCompareBtn: 'Compare two sample versions',
  saveConsentLanding:
    'Keep my analysis in this browser until I delete it (off by default; never stored on server)',
  saveConsentWorkspace: 'Keep in this browser until deleted',
  explainAnotherBtn: 'Explain another document',
  loadingHandNote: 'reading now',
  loadingSteps: [
    'Opening document and checking text clarity...',
    'Reading page 1 of 3...',
    'Reading page 2 of 3...',
    'Reading page 3 of 3...',
    'Highlighting deadlines, amounts, and risky terms...'
  ],
  loadingHelp:
    'Every deadline, money amount, and risky clause is being checked against the exact lines in your document. This usually takes 8–15 seconds for 3 pages.',
  tabText: 'Text',
  tabOriginal: 'Original photo / PDF',
  pageShort: (n) => `P.${n}`,
  pageHeading: (n, total) => (total > 1 ? `Page ${n} of ${total}` : 'Document text'),
  stampHigh: (n) => `High risk · ${n} flags`,
  stampMedium: (n) => `Review · ${n} flags`,
  stampLow: 'Low risk',
  legendDeadlineMoney: 'Deadlines & money',
  legendRisk: 'Risky terms',
  legendObligation: 'Obligations',
  legendChat: 'Q&A quotes',
  paperTapHint: 'Click any highlighted line to jump to its explanation.',
  extraQuotesTitle: 'Additional lines quoted from document',
  extraQuotesSubtitle: 'Exact lines referenced by the analysis.',
  openNewTab: 'Open in new tab',
  mobileTabExplanation: 'Explanation',
  mobileTabDocument: 'Document',
  tabOverview: 'Overview',
  tabRisks: 'Risks',
  tabFacts: 'Dates & pay',
  tabChecklist: 'Checklist',
  tabAsk: 'Ask AI',
  tileDeadlines: 'Deadlines',
  tileAmounts: 'Amounts',
  moneyLedgerTitle: 'Key money ledger',
  seeAllDetails: 'See all details',
  noRisksFound: 'No unusual or high-risk terms were flagged in this document.',
  readInLanguage: 'Read explanation in',
  readAloudStart: 'Read summary aloud',
  readAloudPause: 'Pause audio',
  readAloudResume: 'Resume audio',
  stopAudioAria: 'Stop reading aloud',
  summaryShortTitle: 'Simple summary (short sentences)',
  summaryNormalTitle: 'Plain-language summary',
  translatingLabel: 'Updating language...',
  riskSectionTitle: (n) => `Unusual or risky terms (${n})`,
  riskMarginNote: 'pink highlight',
  riskHigh: 'High risk',
  riskMedium: 'Medium risk',
  riskLow: 'Low risk',
  askBeforeSigning: 'Ask before signing:',
  deadlinesTitle: (n) => `Deadlines and key dates (${n})`,
  deadlinesMarginNote: 'yellow highlight',
  noDeadlines: 'No specific deadlines were found in this document.',
  saveToCalendarBtn: 'Save to calendar',
  downloadIcsBtn: 'Download .ics',
  amountsTitle: (n) => `Pay, deductions, and penalties (${n})`,
  amountsMarginNote: 'check figures',
  catPay: 'Pay',
  catDeduction: 'Deduction',
  catPenalty: 'Penalty',
  catBenefit: 'Benefit',
  catOther: 'Other',
  obligationsTitle: (n) => `What you must do (${n})`,
  obligationsMarginNote: 'blue highlight',
  consequencesTitle: (n) => `What happens if you don't (${n})`,
  ifPrefix: 'If:',
  checklistTitle: 'Your next steps',
  checklistProgress: (done, total) => `${done} of ${total} done`,
  priorityBadge: 'Priority',
  doneBadge: 'Done',
  proTitle: 'When to talk to a professional',
  proLandingBody:
    'SignSafe helps you understand agreements calmly, but it is not legal advice. Contact a labor lawyer, legal aid office, or migrant worker protection agency (such as BP2MI / Ministry of Manpower / Labor Commissioner) if a contract asks to hold your passport, charges heavy recruitment deductions, or imposes large resignation penalties.',
  proBullets: [
    'You are asked to hand over your original passport, ID, or school certificates.',
    'There is a large resignation penalty or unexplained recruitment fee deduction.',
    'Overtime pay, injury insurance, or termination rules feel one-sided.',
    'Contact a labor lawyer, legal aid (LBH), or migrant worker agency (BP2MI / Ministry of Manpower) before signing.'
  ],
  locateInDoc: 'Show in document',
  chatTitle: 'Q&A notes from this document',
  chatMarginNote: 'quotes only',
  chatSubtitle:
    "Every answer quotes the exact line in your document. If it isn't written there, SignSafe tells you honestly.",
  chatSheetSubtitle: 'Answered strictly from your document',
  quickQuestionsLabel: 'Quick questions',
  chatEmptyTitle: 'No questions yet.',
  chatEmptyBody:
    'Type any question below or tap a quick question above — such as passport rules, resignation fees, or something you suspect is missing.',
  chatNotFoundTitle: "The document doesn't mention this",
  chatWhoToAskLead: 'Who to ask instead:',
  chatWhoToAskBody:
    'ask your HR contact, licensed recruitment agency, local labor office, or migrant worker protection agency — and request the answer in writing before you sign.',
  chatVerifiedLabel: 'Found in document',
  chatChecking: 'Checking exact lines in your document...',
  chatPlaceholder: 'Ask a question about this contract...',
  chatSendBtn: 'Ask',
  mobileChatBtn: 'Ask about this document',
  compareTitle: 'Compare two versions of a contract',
  compareSubtitle:
    'Upload your initial offer and revised final contract to spot changes to salary, deductions, overtime, or resignation penalties.',
  trySampleBtn: 'Try with a sample document',
  version1Title: 'Version 1 — Original / draft',
  version2Title: 'Version 2 — Revised / final',
  uploadVersion1: 'Upload version 1',
  uploadVersion2: 'Upload version 2',
  uploadSubHint: 'PDF or photo of printed page',
  compareBtn: 'Compare two versions',
  comparingBtn: 'Comparing clauses...',
  clearBtn: 'Clear',
  verdictWorse: 'Version 2 is worse for the worker',
  verdictBetter: 'Version 2 is better for the worker',
  verdictMixed: 'Mixed changes — review carefully',
  verdictFormatting: 'Minor formatting changes',
  newRisksTitle: 'New risks introduced in version 2',
  recommendedActionLead: 'Recommended next step:',
  changesListTitle: (n) => `Clause-by-clause changes (${n})`,
  impactBetter: 'Better for you',
  impactWorse: 'Worse for you',
  impactNeutral: 'Neutral',
  version1Label: 'Version 1 (original)',
  version2Label: 'Version 2 (revised)',
  footerTitle: 'SignSafe · Employment contract explainer',
  footerSubtitle:
    'Documents are processed without server storage. Not legal, financial, or medical advice.',
  footerVacNote:
    'Inspired by Vāc (वाच्) — the shared Indian–Javanese symbol of clear speech, language, and truthful communication.',
  deleteAllBtn: 'Delete all my data',
  deletedNotice: 'All document data and Q&A history have been deleted from this browser.'
}

const ID_COPY: UiCopy = {
  brandSubtitle: 'Penjelas kontrak kerja',
  navExplain: 'Jelaskan dokumen',
  navCompare: 'Bandingkan dua versi',
  settingsBtn: 'Pengaturan',
  settingsAria: 'Buka pengaturan',
  settingsTitle: 'Pengaturan SignSafe',
  settingsSubtitle: 'Bahasa, kenyamanan baca, privasi, dan koneksi AI',
  settingsSimpleDesc: 'Kalimat lebih pendek dan jarak huruf lebih lega.',
  settingsPrivacyDesc: 'Mati secara bawaan. Dokumen tidak pernah disimpan di server.',
  settingsAiTitle: 'Koneksi Gemini AI',
  settingsEnterKeyBtn: 'Masukkan kunci API',
  settingsDoneBtn: 'Selesai',
  disclaimerLead: 'Bukan nasihat hukum, keuangan, atau medis.',
  disclaimerBody:
    'SignSafe membantu memahami isi dokumen dengan AI — pastikan kembali ke pengacara, LBH, Disnaker, atau BP2MI sebelum tanda tangan.',
  apiKeyMissing: 'Kunci API Gemini belum terpasang di server.',
  apiKeyOptional: 'Kunci API Gemini opsional:',
  apiKeyHintBefore: 'Ambil kunci gratis di',
  apiKeyHintAfter: 'dan tempel di sini (hanya disimpan di memori sementara).',
  demoTitle: 'Pahami kontrak kerja sebelum tanda tangan',
  demoSubtitle:
    'Dokumen asli ditampilkan seperti kertas dan bagian pentingnya dicoret stabilo. Coba lihat cara kerjanya pada satu pasal kontrak di bawah ini.',
  demoVacBadge: 'Suara jernih lintas bahasa · Dewi Vāc',
  demoPaperHeader: 'Contoh pasal kontrak kerja (halaman 3)',
  demoMarginOriginal: 'teks asli',
  demoMarginMarked: 'sudah ditandai',
  demoStampText: 'Risiko tinggi · cek dulu',
  demoBtnExplain: 'Jelaskan',
  demoBtnOriginal: 'Lihat teks asli',
  demoBtnHint: 'Tekan tombol untuk melihat versi bahasa sehari-hari.',
  demoLegendObligation: 'Kewajiban durasi',
  demoLegendMoney: 'Denda & tenggat',
  demoLegendRisk: 'Risiko tinggi',
  demoOutputTitle: 'Artinya dalam bahasa sehari-hari',
  demoPlaceholderTitle: 'Penjelasan muncul di sini',
  demoPlaceholderBody:
    'Klik tombol Jelaskan di samping untuk melihat bagaimana SignSafe menandai tenggat, nominal uang, dan pasal berisiko dengan stabilo lalu menerjemahkannya ke bahasa sehari-hari.',
  demoStatLockin: 'Masa ikatan',
  demoStatPenalty: 'Denda resign',
  demoStatPassport: 'Tahan paspor',
  demoPointObligationLead: 'Kewajiban:',
  demoPointObligationBody: 'Kamu terikat kerja selama 24 bulan penuh sampai 14 Januari 2029.',
  demoPointMoneyLead: 'Uang & tenggat:',
  demoPointMoneyBody: 'Kalau berhenti lebih awal, kamu harus bayar denda USD 3.750 dalam 14 hari.',
  demoPointRiskTitle: 'Risiko tinggi — Penahanan paspor',
  demoPointRiskBody:
    'Kamu diminta menyerahkan paspor asli ke HR dalam 48 jam. Paspor adalah milik pribadi — jangan setujui klausul ini tanpa kepastian hukum.',
  uploadTitle: 'Unggah kontrak atau foto halaman cetak',
  uploadSubtitle: 'Mendukung PDF beberapa halaman (maksimal 4 MB) atau hingga 6 foto kertas cetak.',
  languageLabel: 'Bahasa penjelasan:',
  simpleModeLabel: 'Mode kalimat pendek',
  dropzoneTitle: 'Tarik file PDF atau foto ke kotak ini, atau pilih lewat tombol di bawah',
  dropzoneSubtitle:
    'Dokumen tidak disimpan di server. Gunakan dokumen contoh bila hanya ingin mencoba.',
  chooseFilesBtn: 'Pilih PDF atau foto',
  takePhotoBtn: 'Ambil foto halaman',
  readyToRead: (count) => `Siap dibaca (${count} file)`,
  changeFilesBtn: 'Ganti file',
  explainDocBtn: 'Jelaskan dokumen ini',
  noFileTitle: 'Belum ada file kontrak di HP atau laptop?',
  noFileSubtitle: 'Coba langsung dengan dokumen fiktif yang aman (bukan data pribadi asli).',
  samplePdfBtn: 'Coba dengan dokumen contoh (PDF 3 halaman)',
  samplePhotoBtn: 'Coba foto halaman cetak (JPG)',
  sampleCompareBtn: 'Bandingkan dua versi contoh',
  saveConsentLanding:
    'Simpan sementara di peramban ini agar tidak hilang saat dimuat ulang (mati secara bawaan, bisa dihapus kapan saja)',
  saveConsentWorkspace: 'Simpan sementara di peramban ini',
  explainAnotherBtn: 'Jelaskan dokumen lain',
  loadingHandNote: 'sedang dibaca',
  loadingSteps: [
    'Membuka dokumen dan memeriksa kejernihan teks...',
    'Membaca halaman 1 dari 3...',
    'Membaca halaman 2 dari 3...',
    'Membaca halaman 3 dari 3...',
    'Menandai tenggat, nominal uang, dan pasal berisiko...'
  ],
  loadingHelp:
    'Setiap tenggat, angka uang, dan pasal berisiko sedang dicocokkan langsung dengan baris aslinya. Biasanya butuh 8–15 detik untuk dokumen 3 halaman.',
  tabText: 'Teks',
  tabOriginal: 'Foto asli',
  pageShort: (n) => `Hal ${n}`,
  pageHeading: (n, total) => (total > 1 ? `Halaman ${n} dari ${total}` : 'Teks dokumen'),
  stampHigh: (n) => `Risiko tinggi · ${n} pasal`,
  stampMedium: (n) => `Perlu dicek · ${n} pasal`,
  stampLow: 'Risiko rendah',
  legendDeadlineMoney: 'Tenggat & uang',
  legendRisk: 'Risiko',
  legendObligation: 'Kewajiban',
  legendChat: 'Kutipan tanya jawab',
  paperTapHint: 'Ketuk teks yang distabilo untuk membuka penjelasannya.',
  extraQuotesTitle: 'Kutipan tambahan dari dokumen',
  extraQuotesSubtitle: 'Bagian ini dirangkum dari baris asli yang dirujuk analisis.',
  openNewTab: 'Buka di tab baru',
  mobileTabExplanation: 'Penjelasan',
  mobileTabDocument: 'Dokumen asli',
  tabOverview: 'Ringkasan',
  tabRisks: 'Risiko',
  tabFacts: 'Tanggal & uang',
  tabChecklist: 'Langkah',
  tabAsk: 'Tanya AI',
  tileDeadlines: 'Tenggat',
  tileAmounts: 'Nominal',
  moneyLedgerTitle: 'Ringkasan angka utama',
  seeAllDetails: 'Lihat semua',
  noRisksFound: 'Tidak ditemukan pasal berisiko tinggi pada dokumen ini.',
  readInLanguage: 'Baca penjelasan dalam bahasa',
  readAloudStart: 'Bacakan ringkasan',
  readAloudPause: 'Jeda suara',
  readAloudResume: 'Lanjutkan suara',
  stopAudioAria: 'Hentikan suara',
  summaryShortTitle: 'Ringkasan kalimat pendek',
  summaryNormalTitle: 'Ringkasan singkat',
  translatingLabel: 'Menerjemahkan...',
  riskSectionTitle: (n) => `Pasal yang perlu diwaspadai (${n})`,
  riskMarginNote: 'stabilo merah muda',
  riskHigh: 'Risiko tinggi',
  riskMedium: 'Risiko sedang',
  riskLow: 'Risiko rendah',
  askBeforeSigning: 'Tanyakan sebelum tanda tangan:',
  deadlinesTitle: (n) => `Tenggat dan tanggal penting (${n})`,
  deadlinesMarginNote: 'stabilo kuning',
  noDeadlines: 'Tidak ada tanggal batas waktu khusus yang tertulis di dokumen ini.',
  saveToCalendarBtn: 'Simpan ke kalender',
  downloadIcsBtn: 'Unduh file .ics',
  amountsTitle: (n) => `Uang, gaji, dan potongan (${n})`,
  amountsMarginNote: 'cek angkanya',
  catPay: 'Gaji',
  catDeduction: 'Potongan',
  catPenalty: 'Denda',
  catBenefit: 'Tunjangan',
  catOther: 'Lainnya',
  obligationsTitle: (n) => `Kewajiban kamu (${n})`,
  obligationsMarginNote: 'stabilo biru',
  consequencesTitle: (n) => `Akibat jika ada aturan yang dilanggar (${n})`,
  ifPrefix: 'Jika:',
  checklistTitle: 'Langkah yang perlu dilakukan',
  checklistProgress: (done, total) => `${done} dari ${total} selesai`,
  priorityBadge: 'Prioritas utama',
  doneBadge: 'Selesai',
  proTitle: 'Kapan perlu bertanya ke profesional',
  proLandingBody:
    'SignSafe membantu kamu membaca isi perjanjian dengan lebih tenang, tetapi tidak menggantikan nasihat hukum resmi. Hubungi BP2MI, Disnaker, LBH, atau pengacara ketenagakerjaan jika kontrakmu meminta penahanan paspor/ijazah asli, mengenakan denda berhenti kerja yang besar, atau memotong gaji tanpa rincian yang sah.',
  proBullets: [
    'Jika kamu diminta menyerahkan paspor asli, KTP, atau ijazah asli.',
    'Jika ada denda berhenti kerja atau potongan biaya agen yang besar dan tidak rinci.',
    'Jika hak lembur, asuransi kerja, atau cara pemutusan kontrak terasa berat sebelah.',
    'Hubungi BP2MI (Call Center 0800-1000), Disnaker setempat, LBH, atau pengacara ketenagakerjaan sebelum menandatangani kontrak.'
  ],
  locateInDoc: 'Lihat di dokumen',
  chatTitle: 'Catatan tanya jawab',
  chatMarginNote: 'khusus dari isi dokumen',
  chatSubtitle:
    'Setiap jawaban merujuk baris asli di dokumen. Jika tidak ada di teks, aplikasi akan mengatakannya secara jujur.',
  chatSheetSubtitle: 'Dijawab khusus dari isi dokumen',
  quickQuestionsLabel: 'Pertanyaan cepat',
  chatEmptyTitle: 'Belum ada pertanyaan.',
  chatEmptyBody:
    'Ketik pertanyaanmu di bawah atau pilih salah satu pertanyaan cepat di atas — misalnya soal paspor, denda berhenti kerja, atau hal yang kamu curigai belum tertulis.',
  chatNotFoundTitle: 'Dokumen ini tidak menyebutkan hal itu',
  chatWhoToAskLead: 'Siapa yang bisa ditanya:',
  chatWhoToAskBody:
    'tanyakan langsung ke bagian HR perusahaan, agen penyalur resmi, Disnaker, atau BP2MI — dan minta jawabannya tertulis sebelum kamu menandatangani kontrak.',
  chatVerifiedLabel: 'Ditemukan di dokumen',
  chatChecking: 'Memeriksa baris asli di dokumen...',
  chatPlaceholder: 'Tanya isi kontrak ini...',
  chatSendBtn: 'Tanyakan',
  mobileChatBtn: 'Tanya isi dokumen',
  compareTitle: 'Bandingkan dua versi kontrak',
  compareSubtitle:
    'Unggah draf awal dan versi final sebelum tanda tangan untuk melihat pasal mana yang berubah — terutama gaji, potongan, lembur, atau denda.',
  trySampleBtn: 'Coba dengan dokumen contoh',
  version1Title: 'Versi 1 — Draf awal',
  version2Title: 'Versi 2 — Kontrak revisi',
  uploadVersion1: 'Unggah versi 1',
  uploadVersion2: 'Unggah versi 2',
  uploadSubHint: 'PDF atau foto halaman cetak',
  compareBtn: 'Bandingkan dua versi',
  comparingBtn: 'Membandingkan pasal...',
  clearBtn: 'Kosongkan',
  verdictWorse: 'Versi 2 lebih merugikan pekerja',
  verdictBetter: 'Versi 2 lebih menguntungkan pekerja',
  verdictMixed: 'Ada perubahan baik dan buruk',
  verdictFormatting: 'Perubahan format ringan',
  newRisksTitle: 'Risiko baru di versi 2',
  recommendedActionLead: 'Langkah yang disarankan:',
  changesListTitle: (n) => `Daftar perubahan per pasal (${n})`,
  impactBetter: 'Lebih menguntungkan',
  impactWorse: 'Lebih merugikan',
  impactNeutral: 'Netral',
  version1Label: 'Versi 1 (draf awal)',
  version2Label: 'Versi 2 (revisi)',
  footerTitle: 'SignSafe · Penjelas kontrak kerja',
  footerSubtitle:
    'Dokumen diproses tanpa disimpan di server. Bukan nasihat hukum, keuangan, atau medis.',
  footerVacNote:
    'Terinspirasi dari Dewi Vāc (वाच्) — simbol bahasa, suara, dan pesan yang jernih dalam tradisi India dan Nusantara.',
  deleteAllBtn: 'Hapus semua data saya',
  deletedNotice: 'Semua data dokumen dan riwayat tanya jawab sudah dihapus dari peramban ini.'
}

const HI_COPY: UiCopy = {
  brandSubtitle: 'नौकरी के कॉन्ट्रैक्ट को सरल भाषा में समझें',
  navExplain: 'दस्तावेज़ समझें',
  navCompare: 'दो वर्ज़न की तुलना',
  settingsBtn: 'सेटिंग्स',
  settingsAria: 'सेटिंग्स खोलें',
  settingsTitle: 'SignSafe सेटिंग्स',
  settingsSubtitle: 'भाषा, पढ़ने की सुविधा, गोपनीयता और AI कनेक्शन',
  settingsSimpleDesc: 'आसान पढ़ाई के लिए छोटे वाक्य और बड़ा टेक्स्ट।',
  settingsPrivacyDesc: 'डिफ़ॉल्ट रूप से बंद। दस्तावेज़ कभी सर्वर पर सेव नहीं होते।',
  settingsAiTitle: 'Gemini AI कनेक्शन',
  settingsEnterKeyBtn: 'API कुंजी डालें',
  settingsDoneBtn: 'पूरा हुआ',
  disclaimerLead: 'यह कानूनी, वित्तीय या मेडिकल सलाह नहीं है।',
  disclaimerBody:
    'SignSafe AI की मदद से दस्तावेज़ को सरल शब्दों में समझाता है — साइन करने से पहले वकील, लीगल एड या लेबर ऑफिस से ज़रूर जांच कराएं।',
  apiKeyMissing: 'सर्वर पर Gemini API कुंजी सेट नहीं है।',
  apiKeyOptional: 'वैकल्पिक Gemini API कुंजी:',
  apiKeyHintBefore: 'मुफ़्त कुंजी प्राप्त करें',
  apiKeyHintAfter: 'से और यहाँ पेस्ट करें (केवल अस्थायी मेमोरी में रहेगी)।',
  demoTitle: 'साइन करने से पहले अपने नौकरी के कॉन्ट्रैक्ट को समझें',
  demoSubtitle:
    'आपका दस्तावेज़ कागज़ की तरह दिखता है और ज़रूरी शर्तों पर हाइलाइटर लगा होता है। नीचे एक उदाहरण पर इसे आज़माएं।',
  demoVacBadge: 'हर भाषा में स्पष्ट वाणी · देवी वाच्',
  demoPaperHeader: 'कॉन्ट्रैक्ट की उदाहरण शर्त (पेज 3)',
  demoMarginOriginal: 'मूल पाठ',
  demoMarginMarked: 'हाइलाइट किया गया',
  demoStampText: 'उच्च जोखिम · पहले जांचें',
  demoBtnExplain: 'सरल भाषा में समझें',
  demoBtnOriginal: 'मूल पाठ देखें',
  demoBtnHint: 'सरल हिन्दी में अर्थ देखने के लिए बटन दबाएं।',
  demoLegendObligation: 'ज़िम्मेदारी',
  demoLegendMoney: 'जुर्माना व समयसीमा',
  demoLegendRisk: 'उच्च जोखिम',
  demoOutputTitle: 'सरल हिन्दी में इसका अर्थ',
  demoPlaceholderTitle: 'सरल व्याख्या यहाँ दिखेगी',
  demoPlaceholderBody:
    'बाईं ओर "सरल भाषा में समझें" दबाएं और देखें कि SignSafe कैसे समयसीमा, जुर्माने और जोखिम भरी शर्तों को हाइलाइट करके आसान शब्दों में समझाता है।',
  demoStatLockin: 'कॉन्ट्रैक्ट अवधि',
  demoStatPenalty: 'जल्दी छोड़ने पर जुर्माना',
  demoStatPassport: 'पासपोर्ट जमा',
  demoPointObligationLead: 'ज़िम्मेदारी:',
  demoPointObligationBody: 'आप 14 जनवरी 2029 तक पूरे 24 महीने काम करने के लिए बाध्य हैं।',
  demoPointMoneyLead: 'जुर्माना और समयसीमा:',
  demoPointMoneyBody: 'यदि आप समय से पहले नौकरी छोड़ते हैं, तो 14 दिनों में USD 3,750 देने होंगे।',
  demoPointRiskTitle: 'उच्च जोखिम — पासपोर्ट जमा कराना',
  demoPointRiskBody:
    'पहुंचने के 48 घंटे के भीतर आपको अपना असली पासपोर्ट HR को देने को कहा गया है। पासपोर्ट आपकी निजी पहचान है — कानूनी सलाह के बिना इस शर्त को स्वीकार न करें।',
  uploadTitle: 'कॉन्ट्रैक्ट PDF या छपे हुए पेज की फोटो अपलोड करें',
  uploadSubtitle: 'कई पेजों वाली PDF (अधिकतम 4 MB) या छपे हुए पेज की 6 फोटो तक अपलोड करें।',
  languageLabel: 'व्याख्या की भाषा:',
  simpleModeLabel: 'सरल मोड (छोटे वाक्य)',
  dropzoneTitle: 'PDF या फोटो यहाँ छोड़ें, या नीचे से फ़ाइल चुनें',
  dropzoneSubtitle: 'फ़ाइलें सर्वर पर सेव नहीं होतीं। केवल देखने के लिए नमूना दस्तावेज़ आज़माएं।',
  chooseFilesBtn: 'PDF या फोटो चुनें',
  takePhotoBtn: 'फोटो खींचें',
  readyToRead: (count) => `पढ़ने के लिए तैयार (${count} फ़ाइल)`,
  changeFilesBtn: 'फ़ाइल बदलें',
  explainDocBtn: 'इस दस्तावेज़ को समझाएं',
  noFileTitle: 'अभी आपके पास कॉन्ट्रैक्ट फ़ाइल नहीं है?',
  noFileSubtitle: 'हमारे सुरक्षित काल्पनिक नमूना दस्तावेज़ों के साथ आज़माएं।',
  samplePdfBtn: 'नमूना दस्तावेज़ आज़माएं (3-पेज PDF)',
  samplePhotoBtn: 'छपे पेज की फोटो आज़माएं (JPG)',
  sampleCompareBtn: 'दो नमूना वर्ज़न की तुलना करें',
  saveConsentLanding:
    'जब तक मैं न हटाऊं, विश्लेषण को इस ब्राउज़र में सहेजें (डिफ़ॉल्ट रूप से बंद; सर्वर पर सेव नहीं)',
  saveConsentWorkspace: 'हटाने तक ब्राउज़र में सहेजें',
  explainAnotherBtn: 'दूसरा दस्तावेज़ समझाएं',
  loadingHandNote: 'पढ़ा जा रहा है',
  loadingSteps: [
    'दस्तावेज़ खोला जा रहा है और स्पष्टता जांची जा रही है...',
    'पेज 1 / 3 पढ़ा जा रहा है...',
    'पेज 2 / 3 पढ़ा जा रहा है...',
    'पेज 3 / 3 पढ़ा जा रहा है...',
    'तारीखें, पैसे और जोखिम भरी शर्तें हाइलाइट की जा रही हैं...'
  ],
  loadingHelp:
    'हर तारीख, रकम और जोखिम भरी शर्त को मूल दस्तावेज़ की लाइनों से मिलाया जा रहा है। 3 पेजों में आमतौर पर 8–15 सेकंड लगते हैं।',
  tabText: 'टेक्स्ट',
  tabOriginal: 'असली फोटो / PDF',
  pageShort: (n) => `पेज ${n}`,
  pageHeading: (n, total) => (total > 1 ? `पेज ${n} / ${total}` : 'दस्तावेज़ का पाठ'),
  stampHigh: (n) => `उच्च जोखिम · ${n} चेतावनी`,
  stampMedium: (n) => `जांचें · ${n} बिंदु`,
  stampLow: 'कम जोखिम',
  legendDeadlineMoney: 'तारीखें व पैसे',
  legendRisk: 'जोखिम भरी शर्तें',
  legendObligation: 'ज़िम्मेदारियाँ',
  legendChat: 'सवाल-जवाब उद्धरण',
  paperTapHint: 'व्याख्या देखने के लिए किसी भी हाइलाइट लाइन पर क्लिक करें।',
  extraQuotesTitle: 'दस्तावेज़ से अतिरिक्त पंक्तियाँ',
  extraQuotesSubtitle: 'विश्लेषण में उपयोग की गई सटीक पंक्तियाँ।',
  openNewTab: 'नए टैब में खोलें',
  mobileTabExplanation: 'व्याख्या',
  mobileTabDocument: 'दस्तावेज़',
  tabOverview: 'सारांश',
  tabRisks: 'जोखिम',
  tabFacts: 'तारीखें व पैसे',
  tabChecklist: 'चेकलिस्ट',
  tabAsk: 'AI से पूछें',
  tileDeadlines: 'तारीखें',
  tileAmounts: 'रकम',
  moneyLedgerTitle: 'मुख्य पैसों का हिसाब',
  seeAllDetails: 'पूरा विवरण देखें',
  noRisksFound: 'इस दस्तावेज़ में कोई असामान्य या उच्च जोखिम वाली शर्त नहीं मिली।',
  readInLanguage: 'व्याख्या इस भाषा में पढ़ें',
  readAloudStart: 'सारांश सुनें',
  readAloudPause: 'रोकें',
  readAloudResume: 'फिर शुरू करें',
  stopAudioAria: 'ऑडियो बंद करें',
  summaryShortTitle: 'सरल सारांश (छोटे वाक्य)',
  summaryNormalTitle: 'सरल भाषा में सारांश',
  translatingLabel: 'भाषा बदली जा रही है...',
  riskSectionTitle: (n) => `असामान्य या जोखिम भरी शर्तें (${n})`,
  riskMarginNote: 'गुलाबी हाइलाइट',
  riskHigh: 'उच्च जोखिम',
  riskMedium: 'मध्यम जोखिम',
  riskLow: 'कम जोखिम',
  askBeforeSigning: 'साइन करने से पहले यह पूछें:',
  deadlinesTitle: (n) => `ज़रूरी तारीखें और समयसीमा (${n})`,
  deadlinesMarginNote: 'पीला हाइलाइट',
  noDeadlines: 'इस दस्तावेज़ में कोई विशेष समयसीमा नहीं मिली।',
  saveToCalendarBtn: 'कैलेंडर में जोड़ें',
  downloadIcsBtn: '.ics डाउनलोड करें',
  amountsTitle: (n) => `वेतन, कटौती और जुर्माना (${n})`,
  amountsMarginNote: 'रकम जांचें',
  catPay: 'वेतन',
  catDeduction: 'कटौती',
  catPenalty: 'जुर्माना',
  catBenefit: 'भत्ता',
  catOther: 'अन्य',
  obligationsTitle: (n) => `आपकी ज़िम्मेदारियाँ (${n})`,
  obligationsMarginNote: 'नीला हाइलाइट',
  consequencesTitle: (n) => `नियम टूटने पर क्या होगा (${n})`,
  ifPrefix: 'यदि:',
  checklistTitle: 'आपके अगले कदम',
  checklistProgress: (done, total) => `${total} में से ${done} पूरे`,
  priorityBadge: 'प्राथमिकता',
  doneBadge: 'पूरा हुआ',
  proTitle: 'विशेषज्ञ से कब सलाह लें',
  proLandingBody:
    'SignSafe आपको कॉन्ट्रैक्ट को शांति से समझने में मदद करता है, लेकिन यह कानूनी सलाह नहीं है। यदि कॉन्ट्रैक्ट में पासपोर्ट जमा करने, भारी रिक्रूटमेंट कटौती या बड़े जुर्माने की शर्त हो, तो वकील, लीगल एड या लेबर ऑफिस से संपर्क करें।',
  proBullets: [
    'यदि आपसे असली पासपोर्ट, पहचान पत्र या प्रमाणपत्र जमा करने को कहा जाए।',
    'यदि जल्दी नौकरी छोड़ने पर बड़ा जुर्माना या अस्पष्ट एजेंट शुल्क काटा जाए।',
    'यदि ओवरटाइम, बीमा या नौकरी से निकालने के नियम एकतरफा लगें।',
    'साइन करने से पहले लेबर वकील, लीगल एड या श्रम विभाग से ज़रूर सलाह लें।'
  ],
  locateInDoc: 'दस्तावेज़ में देखें',
  chatTitle: 'इस दस्तावेज़ से सवाल-जवाब',
  chatMarginNote: 'केवल दस्तावेज़ से',
  chatSubtitle:
    'हर जवाब दस्तावेज़ की सटीक लाइन का हवाला देता है। जो बात इसमें नहीं लिखी, उसे SignSafe साफ़ बताता है।',
  chatSheetSubtitle: 'केवल आपके दस्तावेज़ के आधार पर उत्तर',
  quickQuestionsLabel: 'जल्दी पूछें',
  chatEmptyTitle: 'अभी कोई सवाल नहीं पूछा गया।',
  chatEmptyBody:
    'नीचे कोई भी सवाल लिखें या ऊपर से चुनें — जैसे पासपोर्ट नियम, जुर्माना या कोई छूटी हुई सुविधा।',
  chatNotFoundTitle: 'दस्तावेज़ में इसका उल्लेख नहीं है',
  chatWhoToAskLead: 'किससे पूछें:',
  chatWhoToAskBody:
    'अपने HR, लाइसेंस प्राप्त एजेंसी या लेबर ऑफिस से पूछें — और साइन करने से पहले जवाब लिखित में लें।',
  chatVerifiedLabel: 'दस्तावेज़ में मिला',
  chatChecking: 'दस्तावेज़ की सटीक पंक्तियाँ जांची जा रही हैं...',
  chatPlaceholder: 'इस कॉन्ट्रैक्ट के बारे में सवाल पूछें...',
  chatSendBtn: 'पूछें',
  mobileChatBtn: 'दस्तावेज़ के बारे में पूछें',
  compareTitle: 'कॉन्ट्रैक्ट के दो वर्ज़न की तुलना करें',
  compareSubtitle:
    'वेतन, कटौती, ओवरटाइम या जुर्माने में छिपे बदलाव पकड़ने के लिए पहला ड्राफ्ट और अंतिम कॉन्ट्रैक्ट अपलोड करें।',
  trySampleBtn: 'नमूना दस्तावेज़ आज़माएं',
  version1Title: 'वर्ज़न 1 — पहला ड्राफ्ट',
  version2Title: 'वर्ज़न 2 — संशोधित / अंतिम',
  uploadVersion1: 'वर्ज़न 1 अपलोड करें',
  uploadVersion2: 'वर्ज़न 2 अपलोड करें',
  uploadSubHint: 'PDF या छपे पेज की फोटो',
  compareBtn: 'दो वर्ज़न की तुलना करें',
  comparingBtn: 'शर्तों की तुलना हो रही है...',
  clearBtn: 'साफ़ करें',
  verdictWorse: 'वर्ज़न 2 कर्मचारी के लिए ज़्यादा नुकसानदायक है',
  verdictBetter: 'वर्ज़न 2 कर्मचारी के लिए बेहतर है',
  verdictMixed: 'मिले-जुले बदलाव — ध्यान से जांचें',
  verdictFormatting: 'मामूली फ़ॉर्मेट बदलाव',
  newRisksTitle: 'वर्ज़न 2 में जुड़े नए जोखिम',
  recommendedActionLead: 'अगला सुझाव:',
  changesListTitle: (n) => `धारा-दर-धारा बदलाव (${n})`,
  impactBetter: 'आपके लिए बेहतर',
  impactWorse: 'आपके लिए नुकसानदायक',
  impactNeutral: 'सामान्य',
  version1Label: 'वर्ज़न 1 (मूल)',
  version2Label: 'वर्ज़न 2 (संशोधित)',
  footerTitle: 'SignSafe · नौकरी कॉन्ट्रैक्ट गाइड',
  footerSubtitle: 'दस्तावेज़ सर्वर पर सेव नहीं होते। यह कानूनी, वित्तीय या मेडिकल सलाह नहीं है।',
  footerVacNote: 'देवी वाच् (वाच्) से प्रेरित — भारत और जावा में स्पष्ट वाणी और सत्य संवाद का साझा प्रतीक।',
  deleteAllBtn: 'मेरा सारा डेटा हटाएं',
  deletedNotice: 'इस ब्राउज़र से आपका सारा दस्तावेज़ डेटा और चैट इतिहास हटा दिया गया है।'
}

const JV_COPY: UiCopy = {
  brandSubtitle: 'Panjelasan kontrak kerja nganggo basa padinan',
  navExplain: 'Jelasna dokumen',
  navCompare: 'Bandingna rong versi',
  settingsBtn: 'Setelan',
  settingsAria: 'Bukak setelan',
  settingsTitle: 'Setelan SignSafe',
  settingsSubtitle: 'Basa, kenyamanan maca, privasi, lan sambungan AI',
  settingsSimpleDesc: 'Ukara luwih cekak lan huruf luwih lega supaya gampang diwaca.',
  settingsPrivacyDesc: 'Mati kanthi gawan. Dokumen ora tau disimpen ing server.',
  settingsAiTitle: 'Sambungan Gemini AI',
  settingsEnterKeyBtn: 'Lebokna kunci API',
  settingsDoneBtn: 'Rampung',
  disclaimerLead: 'Dudu nasihat hukum, keuangan, utawa medis.',
  disclaimerBody:
    'SignSafe mbantu mangerteni isi dokumen nganggo AI — tetep takon menyang pengacara, LBH, Disnaker, utawa BP2MI sadurunge tanda tangan.',
  apiKeyMissing: 'Kunci API Gemini durung dipasang ing server.',
  apiKeyOptional: 'Kunci API Gemini opsional:',
  apiKeyHintBefore: 'Jupuk kunci gratis saka',
  apiKeyHintAfter: 'lan tempel ing kene (mung disimpen sauntara ing memori).',
  demoTitle: 'Mangertenana kontrak kerjamu sadurunge tanda tangan',
  demoSubtitle:
    'Dokumen asli ditampilake kaya kertas lan bagean penting dicoret stabilo. Coba delengen carane ing siji pasal kontrak iki.',
  demoVacBadge: 'Swara cetha lintas basa · Dewi Vāc',
  demoPaperHeader: 'Conto pasal kontrak kerja (kaca 3)',
  demoMarginOriginal: 'teks asli',
  demoMarginMarked: 'wis ditandhani',
  demoStampText: 'Risiko dhuwur · priksa dhisik',
  demoBtnExplain: 'Jelasna',
  demoBtnOriginal: 'Deleng teks asli',
  demoBtnHint: 'Pencet tombol iki supaya diowahi dadi basa padinan.',
  demoLegendObligation: 'Kewajiban',
  demoLegendMoney: 'Denda & tanggal',
  demoLegendRisk: 'Risiko dhuwur',
  demoOutputTitle: 'Tegese ing basa Jawa padinan',
  demoPlaceholderTitle: 'Panjelasan bakal metu ing kene',
  demoPlaceholderBody:
    'Klik tombol Jelasna ing sisih kiwa kanggo ndeleng kepiye SignSafe nandhani tanggal penting, denda, lan pasal sing mbebayani nganggo stabilo.',
  demoStatLockin: 'Suwene kontrak',
  demoStatPenalty: 'Denda metu',
  demoStatPassport: 'Paspor ditahan',
  demoPointObligationLead: 'Kewajiban:',
  demoPointObligationBody: 'Kowe kudu kerja genep 24 wulan nganti 14 Januari 2029.',
  demoPointMoneyLead: 'Denda lan tenggat:',
  demoPointMoneyBody: 'Yen metu luwih dhisik, kowe kudu mbayar denda USD 3.750 sajrone 14 dina.',
  demoPointRiskTitle: 'Risiko dhuwur — Paspor ditahan',
  demoPointRiskBody:
    'Kowe dijaluk masrahake paspor asli menyang HR sajrone 48 jam. Paspor iku duwekmu dhewe — aja langsung sarujuk tanpa takon ahli hukum.',
  uploadTitle: 'Unggah kontrak PDF utawa foto kertas cetak',
  uploadSubtitle: 'Bisa PDF pirang-pirang kaca (maksimal 4 MB) utawa nganti 6 foto kertas cetak.',
  languageLabel: 'Basa panjelasan:',
  simpleModeLabel: 'Mode ukara cekak',
  dropzoneTitle: 'Seret file PDF utawa foto mrene, utawa pilih liwat tombol ing ngisor',
  dropzoneSubtitle: 'Dokumen ora disimpen ing server. Gunakna dokumen conto yen mung arep nyoba.',
  chooseFilesBtn: 'Pilih PDF utawa foto',
  takePhotoBtn: 'Jupuk foto',
  readyToRead: (count) => `Siap diwaca (${count} file)`,
  changeFilesBtn: 'Ganti file',
  explainDocBtn: 'Jelasna dokumen iki',
  noFileTitle: 'Durung duwe file kontrak saiki?',
  noFileSubtitle: 'Coba langsung nganggo dokumen conto fiktif sing aman.',
  samplePdfBtn: 'Coba dokumen conto (PDF 3 kaca)',
  samplePhotoBtn: 'Coba foto kertas cetak (JPG)',
  sampleCompareBtn: 'Bandingna rong versi conto',
  saveConsentLanding:
    'Simpen sauntara ing browser iki nganti dakbusak (mati kanthi gawan; ora disimpen ing server)',
  saveConsentWorkspace: 'Simpen sauntara ing browser iki',
  explainAnotherBtn: 'Jelasna dokumen liyane',
  loadingHandNote: 'lagi diwaca',
  loadingSteps: [
    'Mbukak dokumen lan mriksa cethane tulisan...',
    'Maca kaca 1 saka 3...',
    'Maca kaca 2 saka 3...',
    'Maca kaca 3 saka 3...',
    'Nandhani tenggat, dhuwit, lan pasal sing mbebayani...'
  ],
  loadingHelp:
    'Saben tanggal, nominal dhuwit, lan pasal berisiko dicocogake langsung karo baris asline. Biasane butuh 8–15 detik.',
  tabText: 'Teks',
  tabOriginal: 'Foto / PDF asli',
  pageShort: (n) => `Kaca ${n}`,
  pageHeading: (n, total) => (total > 1 ? `Kaca ${n} saka ${total}` : 'Teks dokumen'),
  stampHigh: (n) => `Risiko dhuwur · ${n} pasal`,
  stampMedium: (n) => `Priksa dhisik · ${n} pasal`,
  stampLow: 'Risiko cilik',
  legendDeadlineMoney: 'Tenggat & dhuwit',
  legendRisk: 'Pasal berisiko',
  legendObligation: 'Kewajiban',
  legendChat: 'Kutipan takon-jawab',
  paperTapHint: 'Tutul tulisan sing distabilo kanggo mbukak panjelasane.',
  extraQuotesTitle: 'Kutipan tambahan saka dokumen',
  extraQuotesSubtitle: 'Baris asli sing dirujuk dening analisis.',
  openNewTab: 'Bukak ing tab anyar',
  mobileTabExplanation: 'Panjelasan',
  mobileTabDocument: 'Dokumen',
  tabOverview: 'Ringkesan',
  tabRisks: 'Risiko',
  tabFacts: 'Tanggal & dhuwit',
  tabChecklist: 'Langkah',
  tabAsk: 'Takon AI',
  tileDeadlines: 'Tenggat',
  tileAmounts: 'Nominal',
  moneyLedgerTitle: 'Ringkesan angka dhuwit',
  seeAllDetails: 'Deleng kabeh',
  noRisksFound: 'Ora ana pasal sing mbebayani banget ing dokumen iki.',
  readInLanguage: 'Waca panjelasan nganggo basa',
  readAloudStart: 'Wacakna ringkesan',
  readAloudPause: 'Mandheg sedhela',
  readAloudResume: 'Terusna swara',
  stopAudioAria: 'Mateni swara',
  summaryShortTitle: 'Ringkesan ukara cekak',
  summaryNormalTitle: 'Ringkesan basa padinan',
  translatingLabel: 'Ngganti basa...',
  riskSectionTitle: (n) => `Pasal sing kudu diwaspadai (${n})`,
  riskMarginNote: 'stabilo jambon',
  riskHigh: 'Risiko dhuwur',
  riskMedium: 'Risiko sedhengan',
  riskLow: 'Risiko cilik',
  askBeforeSigning: 'Takokna sadurunge tanda tangan:',
  deadlinesTitle: (n) => `Tenggat lan tanggal penting (${n})`,
  deadlinesMarginNote: 'stabilo kuning',
  noDeadlines: 'Ora ana tenggat khusus sing katulis ing dokumen iki.',
  saveToCalendarBtn: 'Simpen menyang kalender',
  downloadIcsBtn: 'Undhuh file .ics',
  amountsTitle: (n) => `Gaji, potongan, lan denda (${n})`,
  amountsMarginNote: 'priksa angkane',
  catPay: 'Gaji',
  catDeduction: 'Potongan',
  catPenalty: 'Denda',
  catBenefit: 'Tunjangan',
  catOther: 'Liyane',
  obligationsTitle: (n) => `Kewajibanmu (${n})`,
  obligationsMarginNote: 'stabilo biru',
  consequencesTitle: (n) => `Akibate yen dilanggar (${n})`,
  ifPrefix: 'Yen:',
  checklistTitle: 'Langkah sabanjure',
  checklistProgress: (done, total) => `${done} saka ${total} rampung`,
  priorityBadge: 'Penting banget',
  doneBadge: 'Rampung',
  proTitle: 'Kapan kudu takon ahli',
  proLandingBody:
    'SignSafe mbantu kowe maca kontrak kanthi tenang, nanging dudu nasihat hukum resmi. Hubungi BP2MI, Disnaker, LBH, utawa pengacara yen kontrak njaluk paspor asli utawa ana denda gedhe.',
  proBullets: [
    'Yen kowe dijaluk masrahake paspor asli, KTP, utawa ijazah asli.',
    'Yen ana denda metu gedhe utawa potongan agen sing ora cetha.',
    'Yen aturan lembur, asuransi, utawa PHK krasa berat sebelah.',
    'Hubungi BP2MI (0800-1000), Disnaker, LBH, utawa pengacara sadurunge tanda tangan.'
  ],
  locateInDoc: 'Deleng ing dokumen',
  chatTitle: 'Cathetan takon-jawab',
  chatMarginNote: 'mung saka dokumen',
  chatSubtitle:
    'Saben wangsulan nganggo kutipan asli saka dokumen. Yen ora katulis, aplikasi bakal blaka.',
  chatSheetSubtitle: 'Dijawab khusus saka isi dokumen',
  quickQuestionsLabel: 'Pitakon cepet',
  chatEmptyTitle: 'Durung ana pitakon.',
  chatEmptyBody:
    'Tulis pitakonmu ing ngisor utawa pilih pitakon cepet ing ndhuwur — upamane bab paspor, denda, utawa aturan liyane.',
  chatNotFoundTitle: 'Dokumen iki ora nyebutake babagan kuwi',
  chatWhoToAskLead: 'Sapa sing bisa ditakoni:',
  chatWhoToAskBody:
    'takon langsung menyang HR perusahaan, agen resmi, Disnaker, utawa BP2MI — lan jaluk wangsulan tinulis sadurunge tanda tangan.',
  chatVerifiedLabel: 'Ketemu ing dokumen',
  chatChecking: 'Lagi mriksa baris asli ing dokumen...',
  chatPlaceholder: 'Takon bab isi kontrak iki...',
  chatSendBtn: 'Takon',
  mobileChatBtn: 'Takon isi dokumen',
  compareTitle: 'Bandingna rong versi kontrak',
  compareSubtitle:
    'Unggah draf wiwitan lan kontrak pungkasan kanggo ndeleng owah-owahan ing gaji, potongan, lembur, utawa denda.',
  trySampleBtn: 'Coba dokumen conto',
  version1Title: 'Versi 1 — Draf wiwitan',
  version2Title: 'Versi 2 — Kontrak revisi',
  uploadVersion1: 'Unggah versi 1',
  uploadVersion2: 'Unggah versi 2',
  uploadSubHint: 'PDF utawa foto kertas cetak',
  compareBtn: 'Bandingna rong versi',
  comparingBtn: 'Lagi mbandingake pasal...',
  clearBtn: 'Resikna',
  verdictWorse: 'Versi 2 luwih ngrungokake / ngrungokake pekerja (luwih abot)',
  verdictBetter: 'Versi 2 luwih becik kanggo pekerja',
  verdictMixed: 'Ana sing luwih becik lan ana sing luwih abot',
  verdictFormatting: 'Owah-owahan format cilik',
  newRisksTitle: 'Risiko anyar ing versi 2',
  recommendedActionLead: 'Langkah sing disaranake:',
  changesListTitle: (n) => `Daftar owah-owahan saben pasal (${n})`,
  impactBetter: 'Luwih becik',
  impactWorse: 'Luwih abot',
  impactNeutral: 'Biasa wae',
  version1Label: 'Versi 1 (asli)',
  version2Label: 'Versi 2 (revisi)',
  footerTitle: 'SignSafe · Panjelasan kontrak kerja',
  footerSubtitle: 'Dokumen ora disimpen ing server. Dudu nasihat hukum, keuangan, utawa medis.',
  footerVacNote: 'Diilhami saka Dewi Vāc (वाच्) — lambang swara lan basa sing cetha ing tradisi India lan Jawa.',
  deleteAllBtn: 'Busak kabeh dataku',
  deletedNotice: 'Kabeh data dokumen lan riwayat takon-jawab wis dibusak saka browser iki.'
}

// Fix minor phrasing typo in JV verdictWorse cleanly
JV_COPY.verdictWorse = 'Versi 2 luwih ngrugikake pekerja'

export function getUiCopy(lang: LanguageCode): UiCopy {
  switch (lang) {
    case 'id':
      return ID_COPY
    case 'hi':
      return HI_COPY
    case 'jv':
      return JV_COPY
    default:
      return EN_COPY
  }
}

export function formatActionableErrorLocalized(rawMessage: string, lang: LanguageCode): string {
  const lower = (rawMessage || '').toLowerCase()

  if (
    lower.includes('high demand') ||
    lower.includes('unavailable') ||
    lower.includes('overloaded') ||
    lower.includes('temporarily')
  ) {
    if (lang === 'id') return 'Server AI sedang padat sementara. Tunggu 10–15 detik lalu klik tombol ulang.'
    if (lang === 'hi') return 'AI सर्वर पर अभी अधिक लोड है। 10–15 सेकंड रुककर फिर से कोशिश करें।'
    if (lang === 'jv') return 'Server AI lagi rame sauntara. Enteni 10–15 detik banjur coba maneh.'
    return 'The AI service is temporarily busy due to high demand. Wait 10–15 seconds and try again.'
  }
  if (lower.includes('api key') || lower.includes('gemini_api_key')) {
    if (lang === 'id') return 'Kunci API Gemini belum terpasang. Masukkan kunci dari Google AI Studio di tombol Pengaturan kanan atas, lalu coba lagi.'
    if (lang === 'hi') return 'Gemini API कुंजी सेट नहीं है। ऊपर दाईं ओर सेटिंग्स में Google AI Studio की कुंजी डालें और फिर प्रयास करें।'
    if (lang === 'jv') return 'Kunci API Gemini durung dipasang. Lebokna kunci saka Google AI Studio ing Setelan pojok tengen ndhuwur.'
    return 'Gemini API key is not set. Add a free key from Google AI Studio in Settings at the top right, then try again.'
  }
  if (lower.includes('larger than 4 mb') || lower.includes('payload') || lower.includes('413')) {
    if (lang === 'id') return 'Ukuran dokumen melebihi 4 MB. Perkecil ukuran PDF atau unggah foto satu per satu per halaman.'
    if (lang === 'hi') return 'फ़ाइल 4 MB से बड़ी है। PDF छोटा करें या हर पेज की अलग फोटो अपलोड करें।'
    if (lang === 'jv') return 'Ukuran file luwih saka 4 MB. Cilikna PDF utawa unggah foto siji-siji saben kaca.'
    return 'File is larger than 4 MB. Compress the PDF or upload photos of individual pages.'
  }
  if (lower.includes('unsupported file') || lower.includes('mime')) {
    if (lang === 'id') return 'Format file belum didukung. Unggah file PDF atau foto JPG, PNG, atau WebP.'
    if (lang === 'hi') return 'यह फ़ाइल प्रकार समर्थित नहीं है। कृपया PDF या JPG, PNG, WebP फोटो अपलोड करें।'
    if (lang === 'jv') return 'Format file durung didhukung. Unggah PDF utawa foto JPG, PNG, utawa WebP.'
    return 'Unsupported file type. Upload a PDF or a JPG, PNG, or WebP photo.'
  }
  if (lower.includes('image') || lower.includes('vision') || lower.includes('blur')) {
    if (lang === 'id') return 'Foto sulit dibaca atau terlalu gelap. Ambil ulang dengan cahaya lebih terang dan pastikan seluruh teks terlihat jelas.'
    if (lang === 'hi') return 'फोटो धुंधली या बहुत अंधेरी है। तेज़ रोशनी में साफ़ फोटो दोबारा लें।'
    if (lang === 'jv') return 'Foto angel diwaca utawa peteng. Jupuk ulang ing papan sing luwih padhang.'
    return 'Photo is too dark or blurry. Retake it in brighter light and make sure all text is sharp.'
  }
  if (lower.includes('quota') || lower.includes('429') || lower.includes('rate')) {
    if (lang === 'id') return 'Batas permintaan API sementara penuh. Tunggu sekitar 30 detik lalu coba lagi.'
    if (lang === 'hi') return 'API सीमा अस्थायी रूप से पूरी हो गई है। 30 सेकंड रुककर दोबारा प्रयास करें।'
    if (lang === 'jv') return 'Watesan panjaluk API lagi kebak. Enteni 30 detik banjur coba maneh.'
    return 'API rate limit reached. Wait about 30 seconds and try again.'
  }
  if (lower.includes('parse') || lower.includes('empty')) {
    if (lang === 'id') return 'Hasil pembacaan belum lengkap. Pastikan halaman dokumen tidak terpotong, lalu klik "Jelaskan dokumen ini" sekali lagi.'
    if (lang === 'hi') return 'दस्तावेज़ पूरी तरह पढ़ा नहीं जा सका। जांचें कि पेज कटा न हो और फिर कोशिश करें।'
    if (lang === 'jv') return 'Asil maca durung pepak. Priksa supaya kaca ora kepotong banjur klik maneh.'
    return 'Could not read the full document cleanly. Make sure pages are not cut off, then click "Explain this document" again.'
  }

  if (lang === 'id') return `${rawMessage || 'Dokumen gagal dibaca.'} Pastikan koneksi internet stabil dan seluruh tulisan di dokumen terlihat jelas.`
  if (lang === 'hi') return `${rawMessage || 'दस्तावेज़ पढ़ा नहीं जा सका।'} इंटरनेट कनेक्शन जांचें और सुनिश्चित करें कि पाठ साफ़ दिख रहा है।`
  if (lang === 'jv') return `${rawMessage || 'Dokumen gagal diwaca.'} Priksa sambungan internet lan cethane tulisan.`
  return `${rawMessage || 'Could not read the document.'} Check your internet connection and make sure the document text is clearly visible.`
}
